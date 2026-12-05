import crypto from "node:crypto";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import Razorpay from "razorpay";
import { createClient } from "@supabase/supabase-js";

const required = ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET"];
const missing = required.filter((key) => !process.env[key]);
const app = express();
const port = Number(process.env.PORT || 10000);
const allowedOrigins = (process.env.ALLOWED_ORIGINS || "https://harish7446.github.io").split(",").map((origin) => origin.trim()).filter(Boolean);
const shippingFeePaise = Number(process.env.SHIPPING_FEE_PAISE || 0);
const freeShippingThresholdPaise = Number(process.env.FREE_SHIPPING_THRESHOLD_PAISE || 0);

if (missing.length) {
  console.error("Missing required environment variables:", missing.join(", "));
  process.exit(1);
}
if (!Number.isSafeInteger(shippingFeePaise) || shippingFeePaise < 0) throw new Error("Invalid SHIPPING_FEE_PAISE");
if (!Number.isSafeInteger(freeShippingThresholdPaise) || freeShippingThresholdPaise < 0) throw new Error("Invalid FREE_SHIPPING_THRESHOLD_PAISE");

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { autoRefreshToken: false, persistSession: false } });
const razorpay = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });

app.disable("x-powered-by");
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Origin is not allowed"));
  },
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Razorpay-Signature"]
}));
app.use("/api", rateLimit({ windowMs: 60_000, limit: 90, standardHeaders: "draft-8", legacyHeaders: false }));

// Keep the raw body for Razorpay webhook signature verification.
app.post("/api/payments/razorpay/webhook", express.raw({ type: "application/json", limit: "1mb" }), async (req, res) => {
  try {
    const signature = req.header("x-razorpay-signature") || "";
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET || "";
    if (!secret || !safeEqual(crypto.createHmac("sha256", secret).update(req.body).digest("hex"), signature)) {
      return res.status(400).json({ error: "Invalid webhook signature" });
    }
    const event = JSON.parse(req.body.toString("utf8"));
    if (event.event === "payment.captured" || event.event === "order.paid") {
      const payment = event.payload?.payment?.entity;
      const razorpayOrderId = payment?.order_id || event.payload?.order?.entity?.id;
      if (razorpayOrderId) {
        const { error } = await supabase.from("orders").update({
          payment_status: "paid", status: "confirmed", razorpay_payment_id: payment?.id || null
        }).eq("razorpay_order_id", razorpayOrderId);
        if (error) throw error;
      }
    } else if (event.event === "payment.failed") {
      const payment = event.payload?.payment?.entity;
      if (payment?.order_id) {
        const { error } = await supabase.from("orders").update({ payment_status: "failed", status: "payment_failed" })
          .eq("razorpay_order_id", payment.order_id).neq("payment_status", "paid");
        if (error) throw error;
      }
    }
    return res.json({ received: true });
  } catch (error) {
    console.error("Webhook processing failed:", error.message);
    return res.status(500).json({ error: "Webhook processing failed" });
  }
});

app.use(express.json({ limit: "32kb" }));
app.get("/health", (_req, res) => res.json({ ok: true, service: "balaji-textiles-api", version: "1.0.0" }));
app.get("/api/config", (_req, res) => res.json({ paymentsEnabled: true, razorpayKeyId: process.env.RAZORPAY_KEY_ID, currency: "INR" }));

app.get("/api/products", async (req, res) => {
  try {
    let query = supabase.from("products").select("id,sku,name,category,subcategory,description,price_paise,compare_at_paise,image_url,images,sizes,colours,stock,is_active")
      .eq("is_active", true).order("created_at", { ascending: false });
    if (req.query.category) query = query.eq("category", String(req.query.category).slice(0, 60));
    const { data, error } = await query.limit(100);
    if (error) throw error;
    res.set("Cache-Control", "public, max-age=30, stale-while-revalidate=60");
    res.json({ products: data || [] });
  } catch (error) {
    console.error("Product listing failed:", error.message);
    res.status(503).json({ error: "Products are temporarily unavailable" });
  }
});

const checkoutLimiter = rateLimit({ windowMs: 15 * 60_000, limit: 12, standardHeaders: "draft-8", legacyHeaders: false });
app.post("/api/checkout/orders", checkoutLimiter, async (req, res) => {
  try {
    const { items, customer, couponCode } = req.body || {};
    if (!Array.isArray(items) || items.length < 1 || items.length > 20) return res.status(400).json({ error: "Add between 1 and 20 products" });
    const cleanCustomer = validateCustomer(customer);
    if (!cleanCustomer) return res.status(400).json({ error: "Enter valid delivery details" });
    const ids = [...new Set(items.map((item) => String(item.productId || "")))];
    if (ids.some((id) => !/^[0-9a-f-]{36}$/i.test(id))) return res.status(400).json({ error: "Invalid product selection" });
    const { data: products, error: productError } = await supabase.from("products")
      .select("id,sku,name,price_paise,stock,is_active,sizes,colours").in("id", ids).eq("is_active", true);
    if (productError) throw productError;
    const productMap = new Map((products || []).map((p) => [p.id, p]));
    if (productMap.size !== ids.length) return res.status(409).json({ error: "One or more products are no longer available" });

    const orderItems = [];
    let subtotal = 0;
    for (const item of items) {
      const product = productMap.get(String(item.productId));
      const quantity = Number(item.quantity);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) return res.status(400).json({ error: "Invalid quantity" });
      const variant = String(item.variant || "").trim().slice(0, 40);
      const validVariants = [...(product.sizes || []), ...(product.colours || [])];
      if (variant && validVariants.length && !validVariants.includes(variant)) return res.status(400).json({ error: "Invalid product option" });
      if (product.stock < quantity) return res.status(409).json({ error: product.name + " has insufficient stock" });
      const lineTotal = product.price_paise * quantity;
      if (!Number.isSafeInteger(lineTotal)) return res.status(400).json({ error: "Invalid order amount" });
      subtotal += lineTotal;
      orderItems.push({ product_id: product.id, sku: product.sku, name: product.name, unit_price_paise: product.price_paise, quantity, variant });
    }
    if (!Number.isSafeInteger(subtotal) || subtotal < 100) return res.status(400).json({ error: "Order amount is invalid" });

    const normalizedCoupon = String(couponCode || "").trim().toUpperCase();
    let discountRate = 0;
    if (normalizedCoupon) {
      if (normalizedCoupon !== "FIRST100") return res.status(400).json({ error: "Invalid coupon code" });
      discountRate = subtotal >= 400000 ? 35 : subtotal >= 200000 ? 33 : subtotal >= 99900 ? 32 : 30;
    }
    const discount = Math.round(subtotal * discountRate / 100);
    const shipping = freeShippingThresholdPaise > 0 && subtotal - discount >= freeShippingThresholdPaise ? 0 : shippingFeePaise;
    const total = subtotal - discount + shipping;
    if (!Number.isSafeInteger(total) || total < 100) return res.status(400).json({ error: "Order total is invalid" });

    const orderId = crypto.randomUUID();
    const orderNumber = "BT" + Date.now().toString().slice(-8) + crypto.randomInt(1000, 9999);
    const { data: reserved, error: reserveError } = await supabase.rpc("create_pending_store_order", {
      p_id: orderId, p_order_number: orderNumber, p_customer: cleanCustomer, p_items: orderItems,
      p_subtotal_paise: subtotal, p_discount_paise: discount, p_shipping_paise: shipping,
      p_total_paise: total, p_coupon_code: normalizedCoupon || null
    });
    if (reserveError) {
      if (reserveError.message?.includes("COUPON_LIMIT_REACHED")) return res.status(409).json({ error: "The FIRST100 offer has been fully claimed" });
      throw reserveError;
    }
    if (!reserved) throw new Error("Order reservation failed");

    try {
      const paymentOrder = await razorpay.orders.create({ amount: total, currency: "INR", receipt: orderNumber, notes: { store_order_id: orderId, order_number: orderNumber } });
      const { error: updateError } = await supabase.from("orders").update({ razorpay_order_id: paymentOrder.id }).eq("id", orderId);
      if (updateError) throw updateError;
      return res.status(201).json({ orderId, orderNumber, razorpayOrderId: paymentOrder.id, amount: total, currency: "INR", subtotal, discount, shipping, couponRate: discountRate });
    } catch (paymentError) {
      await supabase.from("orders").update({ status: "payment_setup_failed" }).eq("id", orderId);
      throw paymentError;
    }
  } catch (error) {
    console.error("Checkout order creation failed:", error.message);
    res.status(500).json({ error: "Could not start checkout. Please try again." });
  }
});

app.post("/api/payments/razorpay/verify", checkoutLimiter, async (req, res) => {
  try {
    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
    if (![orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature].every((x) => typeof x === "string" && x.length < 200)) {
      return res.status(400).json({ error: "Invalid payment verification details" });
    }
    const { data: order, error } = await supabase.from("orders").select("id,order_number,razorpay_order_id,payment_status").eq("id", orderId).single();
    if (error || !order || order.razorpay_order_id !== razorpay_order_id) return res.status(400).json({ error: "Order not found" });
    const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET).update(order.razorpay_order_id + "|" + razorpay_payment_id).digest("hex");
    if (!safeEqual(expected, razorpay_signature)) return res.status(400).json({ error: "Payment signature verification failed" });
    const payment = await razorpay.payments.fetch(razorpay_payment_id);
    if (payment.order_id !== order.razorpay_order_id || !["authorized", "captured"].includes(payment.status)) {
      return res.status(409).json({ error: "Payment is not confirmed by the payment provider" });
    }
    if (payment.status === "authorized") return res.status(202).json({ verified: false, message: "Payment is authorised and awaiting capture confirmation. Please do not retry payment." });
    const { error: updateError } = await supabase.from("orders").update({ payment_status: "paid", status: "confirmed", razorpay_payment_id }).eq("id", orderId);
    if (updateError) throw updateError;
    res.json({ verified: true, orderNumber: order.order_number });
  } catch (error) {
    console.error("Payment verification failed:", error.message);
    res.status(500).json({ error: "Could not verify payment. Contact the store before retrying." });
  }
});

function validateCustomer(value) {
  if (!value || typeof value !== "object") return null;
  const name = cleanText(value.name, 80);
  const phone = String(value.phone || "").replace(/\D/g, "");
  const email = String(value.email || "").trim().slice(0, 120);
  const pincode = String(value.pincode || "").replace(/\D/g, "");
  const address = cleanText(value.address, 240);
  const city = cleanText(value.city, 80);
  const state = cleanText(value.state, 80);
  if (name.length < 2 || !/^[6-9]\d{9}$/.test(phone) || !/^\d{6}$/.test(pincode) || address.length < 8 || city.length < 2 || state.length < 2) return null;
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return { name, phone, email: email || null, pincode, address, city, state };
}
function cleanText(value, max) {
  return String(value || "").replace(/[<>\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}
function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const left = Buffer.from(a, "utf8"), right = Buffer.from(b, "utf8");
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}
app.use((error, _req, res, _next) => {
  if (error.message === "Origin is not allowed") return res.status(403).json({ error: "Origin is not allowed" });
  console.error("Unhandled request error:", error.message);
  res.status(500).json({ error: "Unexpected server error" });
});
app.listen(port, "0.0.0.0", () => console.log("Balaji Textile API listening on port", port));
