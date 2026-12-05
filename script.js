// Supabase public browser client. Publishable key is protected by database RLS.
const SUPABASE_URL = "https://zyttmakksegefjfddhfm.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_g3T7jfwe5E73Vb7ZcOKeIA_LMyDqH8P";
const supabaseClient = window.supabase?.createClient ? window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY) : null;
// Use the deployed GitHub Pages URL for email confirmation instead of localhost.
const AUTH_REDIRECT_URL = window.location.origin + window.location.pathname;
let catalogueSource = "preview";
async function loadStoreProducts() {
  if (!supabaseClient) return;
  try {
    const result = await supabaseClient.from("products").select("id,name,description,base_price,primary_image_url,gender,product_type,categories(name),product_images(image_url,sort_order)").eq("is_active", true).order("created_at", {ascending:false});
    if (result.error) throw result.error;
    if (!result.data || result.data.length === 0) return;
    const live = result.data.map(p => ({
      id:p.id, name:p.name, category:p.categories?.name || ({men:"Men",women:"Women",kids:"Kids",home:"Home",unisex:"Men"}[p.gender] || "Women"),
      subcategory:p.product_type || "", price:Number(p.base_price), tag:"",
      image:p.primary_image_url || (p.product_images || []).sort((a,b)=>a.sort_order-b.sort_order)[0]?.image_url || "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=700&q=80",
      description:p.description || ""
    }));
    products.splice(0, products.length, ...live);
    catalogueSource = "supabase";
  } catch (e) { console.error("Supabase catalogue load failed:", e.message); }
}
const products = [
  // Preview catalogue: proposed Villupuram-friendly prices, not confirmed shop stock.
  {id:101,name:"Essential Cotton T-Shirt",category:"Men",subcategory:"Daily Wear",style:"Basic",price:149,tag:"BUDGET PICK",image:"https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=700&q=80"},
  {id:102,name:"Printed Casual T-Shirt",category:"Men",subcategory:"Daily Wear",style:"Printed",price:199,tag:"DAILY WEAR",image:"https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=700&q=80"},
  {id:103,name:"Oversized Streetwear Tee",category:"Men",subcategory:"Trending",style:"Oversized",price:249,tag:"TRENDING",image:"https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=700&q=80"},
  {id:104,name:"Premium Graphic Oversized Tee",category:"Men",subcategory:"Trending",style:"Oversized",price:349,tag:"TRENDING",image:"https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=700&q=80"},
  {id:105,name:"Everyday Casual Shirt",category:"Men",subcategory:"Daily Wear",style:"Casual",price:299,tag:"DAILY WEAR",image:"https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=700&q=80"},
  {id:106,name:"Korean Style Casual Shirt",category:"Men",subcategory:"Trending",style:"Korean Fit",price:349,tag:"TRENDING",image:"https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=700&q=80"},
  {id:107,name:"Smart Formal Shirt",category:"Men",subcategory:"Formal",style:"Formal",price:399,tag:"WORK WEAR",image:"https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=700&q=80"},
  {id:108,name:"Relaxed Baggy Jeans",category:"Men",subcategory:"Trending",style:"Baggy",price:599,tag:"TRENDING",image:"https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=700&q=80"},
  {id:109,name:"Mom Fit Denim",category:"Men",subcategory:"Trending",style:"Mom Fit",price:599,tag:"TRENDING",image:"https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=700&q=80"},
  {id:110,name:"Straight Fit Jeans",category:"Men",subcategory:"Daily Wear",style:"Straight Fit",price:549,tag:"DAILY WEAR",image:"https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=700&q=80"},
  {id:111,name:"Everyday Cargo Pants",category:"Men",subcategory:"Trending",style:"Cargo",price:599,tag:"TRENDING",image:"https://images.unsplash.com/photo-1517438476312-10d79c077509?auto=format&fit=crop&w=700&q=80"},
  {id:112,name:"Korean Fit Trousers",category:"Men",subcategory:"Trending",style:"Korean Fit",price:499,tag:"TRENDING",image:"https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=700&q=80"},
  {id:113,name:"Women's Everyday Top",category:"Women",subcategory:"Daily Wear",style:"Casual",price:149,tag:"BUDGET PICK",image:"https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=700&q=80"},
  {id:114,name:"Printed Casual Top",category:"Women",subcategory:"Daily Wear",style:"Printed",price:199,tag:"DAILY WEAR",image:"https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=700&q=80"},
  {id:115,name:"Women's Crop Top",category:"Women",subcategory:"Trending",style:"Crop Top",price:149,tag:"TRENDING",image:"https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=700&q=80"},
  {id:116,name:"Oversized Women's Tee",category:"Women",subcategory:"Trending",style:"Oversized",price:249,tag:"TRENDING",image:"https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=700&q=80"},
  {id:117,name:"Wide Leg Jeans",category:"Women",subcategory:"Trending",style:"Wide Leg",price:599,tag:"TRENDING",image:"https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=700&q=80"},
  {id:118,name:"Mom Fit Women's Jeans",category:"Women",subcategory:"Trending",style:"Mom Fit",price:599,tag:"TRENDING",image:"https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=700&q=80"},
  {id:119,name:"Women's Casual Kurti",category:"Women",subcategory:"Daily Wear",style:"Kurti",price:249,tag:"DAILY WEAR",image:"https://images.unsplash.com/photo-1583391733956-6c78276477e3?auto=format&fit=crop&w=700&q=80"},
  {id:120,name:"Everyday Designer Kurti",category:"Women",subcategory:"Daily Wear",style:"Kurti",price:399,tag:"DAILY WEAR",image:"https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=700&q=80"},
  {id:121,name:"Women's Co-ord Set",category:"Women",subcategory:"Trending",style:"Co-ord",price:599,tag:"TRENDING",image:"https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=700&q=80"},
  {id:122,name:"Casual Day Dress",category:"Women",subcategory:"Daily Wear",style:"Dress",price:399,tag:"DAILY WEAR",image:"https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=700&q=80"},
  {id:123,name:"Women's Leggings",category:"Women",subcategory:"Daily Wear",style:"Leggings",price:149,tag:"BUDGET PICK",image:"https://images.unsplash.com/photo-1506629905607-d9c297d6b2c8?auto=format&fit=crop&w=700&q=80"},
  {id:124,name:"Boys Basic T-Shirt",category:"Kids",subcategory:"Boys",style:"T-Shirt",price:99,tag:"BUDGET PICK",image:"https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=700&q=80"},
  {id:125,name:"Boys Printed T-Shirt",category:"Kids",subcategory:"Boys",style:"T-Shirt",price:149,tag:"DAILY WEAR",image:"https://images.unsplash.com/photo-1503919005314-30d93d07d823?auto=format&fit=crop&w=700&q=80"},
  {id:126,name:"Boys Casual Shirt",category:"Kids",subcategory:"Boys",style:"Shirt",price:199,tag:"DAILY WEAR",image:"https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=700&q=80"},
  {id:127,name:"Boys Denim Jeans",category:"Kids",subcategory:"Boys",style:"Jeans",price:299,tag:"DAILY WEAR",image:"https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=700&q=80"},
  {id:128,name:"Girls Casual Top",category:"Kids",subcategory:"Girls",style:"Top",price:149,tag:"DAILY WEAR",image:"https://images.unsplash.com/photo-1503919005314-30d93d07d823?auto=format&fit=crop&w=700&q=80"},
  {id:129,name:"Girls Everyday Frock",category:"Kids",subcategory:"Girls",style:"Frock",price:199,tag:"BUDGET PICK",image:"https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=700&q=80"},
  {id:130,name:"Kids Matching Set",category:"Kids",subcategory:"Trending",style:"Co-ord",price:299,tag:"TRENDING",image:"https://images.unsplash.com/photo-1503919005314-30d93d07d823?auto=format&fit=crop&w=700&q=80"},
  {id:131,name:"Kids Nightwear Set",category:"Kids",subcategory:"Daily Wear",style:"Nightwear",price:199,tag:"DAILY WEAR",image:"https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=700&q=80"},
  {id:132,name:"Daily Wear Printed Saree",category:"Women",subcategory:"Sarees",style:"Printed Saree",price:399,tag:"DAILY WEAR",image:"https://cdn.pixabay.com/photo/2015/04/22/15/08/saree-734918_1280.jpg"},
  {id:133,name:"Cotton Daily Wear Saree",category:"Women",subcategory:"Sarees",style:"Cotton Saree",price:499,tag:"DAILY WEAR",image:"https://cdn.pixabay.com/photo/2015/04/22/15/08/saree-734918_1280.jpg"},
  {id:134,name:"Sungudi Cotton Saree",category:"Women",subcategory:"Sungudi Cotton",style:"Sungudi",price:599,tag:"TRADITIONAL",image:"https://cdn.pixabay.com/photo/2015/04/22/15/08/saree-734918_1280.jpg"},
  {id:135,name:"Fancy Occasion Saree",category:"Women",subcategory:"Sarees",style:"Fancy Saree",price:699,tag:"SPECIAL PICK",image:"https://cdn.pixabay.com/photo/2015/04/22/15/08/saree-734918_1280.jpg"}
];
let activeFilter = "All";
let searchTerm = "";
let cart = [];
let wishlist = [];
let couponApplied = false;
const money = value => "₹" + value.toLocaleString("en-IN");
const $ = id => document.getElementById(id);

function renderProducts() {
  let visible = products.filter(p => (activeFilter === "All" || p.category === activeFilter || p.subcategory === activeFilter) && (p.name + " " + p.category + " " + (p.subcategory || "") + " " + (p.style || "")).toLowerCase().includes(searchTerm.toLowerCase()));
  const sort = $("sort-select").value;
  if (sort === "low") visible.sort((a,b) => a.price-b.price);
  if (sort === "high") visible.sort((a,b) => b.price-a.price);
  $("results-note").textContent = catalogueSource === "supabase" ? (searchTerm ? visible.length + " matching shop products" : "Showing " + visible.length + " products from Balaji Textile") : (searchTerm ? visible.length + " matching catalogue preview items" : "Showing " + visible.length + " catalogue preview items · sample prices, stock not confirmed");
  $("product-grid").innerHTML = visible.length ? visible.map(p => `
    <article class="product-card">
      <div class="product-image-wrap">
        <img class="product-image" src="${p.image}" alt="${p.name}" loading="lazy">
        ${p.tag ? `<span class="product-tag">${p.tag}</span>` : ""}
        <button class="wish-button ${wishlist.includes(p.id) ? "saved" : ""}" onclick="toggleWishlist(${p.id})" aria-label="Add ${p.name} to wishlist">${wishlist.includes(p.id) ? "♥" : "♡"}</button>
      </div>
      <div class="product-info"><span class="product-category">${p.category.toUpperCase()}</span><h3 class="product-name">${p.name}</h3><span class="product-price">${money(p.price)}</span>${["Men","Women","Kids"].includes(p.category) && !p.subcategory ? '<small class="product-sizes">S · M · L · XL · XXL</small>' : ""}<button class="add-button" onclick="openProduct(${p.id})">VIEW DETAILS</button></div>
    </article>`).join("") : '<div class="empty-state">No products found. Try another search or category.</div>';
}
function openProduct(id) {
  const p = products.find(item => item.id === id);
  if (!p) return;
  const hasSize = ["Men", "Women", "Kids"].includes(p.category);
  const choiceLabel = hasSize ? "Choose size" : (p.subcategory ? "Choose style" : "Choose option");
  const choiceOptions = hasSize ? (p.category === "Kids" ? ["1-2Y","3-4Y","5-6Y","7-8Y","9-10Y","11-12Y"] : ["S","M","L","XL","XXL"]).map(size => `<option value="${size}">${size}</option>`).join("") : (p.subcategory ? "<option>Classic</option><option>Printed</option><option>Border design</option>" : "<option>Standard</option>");
  $("product-detail-content").innerHTML = `
    <img class="detail-image" src="${p.image}" alt="${p.name}">
    <div class="detail-copy">
      <p class="kicker">${(p.subcategory || p.category).toUpperCase()}</p>
      <h2>${p.name}</h2>
      <strong class="detail-price">${money(p.price)}</strong>
      <p class="detail-description">A sample product listing for Balaji Textile's. Confirm the actual fabric, colour, measurements and availability with the shop before publishing.</p>
      <label class="detail-label" for="detail-choice">${choiceLabel}</label>
      <select id="detail-choice" class="detail-select">
        ${choiceOptions}
      </select>
      <button class="primary-button" onclick="addToBag(${p.id}, document.getElementById('detail-choice').value);closeProduct()">ADD TO BAG</button>
    </div>`;
  $("overlay").hidden = false;
  $("product-detail").hidden = false;
}
function closeProduct() {
  $("product-detail").hidden = true;
  if (!$("bag-panel").classList.contains("open") && !$("wishlist-panel").classList.contains("open")) $("overlay").hidden = true;
}
function addToBag(id, variant = "") {
  const product = products.find(p => p.id === id);
  const item = cart.find(p => p.id === id && (p.variant || "") === variant);
  if (item) item.quantity += 1; else cart.push({...product,variant,quantity:1});
  renderBag(); toast(product.name + " added to your bag");
}
function removeFromBag(id) { cart = cart.filter(p => p.id !== id); renderBag(); }
function renderBag() {
  const count = cart.reduce((sum,p) => sum+p.quantity,0);
  $("bag-count").textContent = count;
  if ($("dock-bag-count")) $("dock-bag-count").textContent = count;
  $("panel-count").textContent = "(" + count + ")";
  $("bag-items").innerHTML = cart.length ? cart.map(p => `<div class="bag-row"><img src="${p.image}" alt=""><div><strong>${p.name}</strong><small>${money(p.price)} × ${p.quantity}${p.variant ? " · " + p.variant : ""}</small><button onclick="removeFromBag(${p.id})">REMOVE</button></div><strong>${money(p.price*p.quantity)}</strong></div>`).join("") : '<div class="empty-state">Your bag is waiting for something good.</div>';
  $("bag-total").textContent = money(cart.reduce((sum,p) => sum+p.price*p.quantity,0));
}
function toggleWishlist(id) {
  wishlist = wishlist.includes(id) ? wishlist.filter(x => x !== id) : [...wishlist,id];
  renderProducts(); renderWishlist();
}
function renderWishlist() {
  $("wishlist-items").innerHTML = wishlist.length ? wishlist.map(id => { const p=products.find(x=>x.id===id); return `<div class="bag-row"><img src="${p.image}" alt=""><div><strong>${p.name}</strong><small>${money(p.price)}</small><button onclick="addToBag(${p.id})">ADD TO BAG</button></div><button onclick="toggleWishlist(${p.id})">REMOVE</button></div>`; }).join("") : '<div class="empty-state">Your wishlist is empty.</div>';
}
function openPanel(id) {
  closePanels();
  $("overlay").hidden = false;
  $(id).classList.add("open");
  $(id).setAttribute("aria-hidden","false");
}
function closePanels() {
  ["bag-panel","wishlist-panel"].forEach(id => { $(id).classList.remove("open"); $(id).setAttribute("aria-hidden","true"); });
  $("overlay").hidden = true;
}
let toastTimer;
function toast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("show"),2200);
}
$("filter-chips").addEventListener("click",event => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  activeFilter = button.dataset.filter;
  document.querySelectorAll(".chip").forEach(chip => chip.classList.toggle("active",chip===button));
  renderProducts();
});
$("sort-select").addEventListener("change",renderProducts);
$("search-toggle").addEventListener("click",() => { $("search-wrap").hidden = !$("search-wrap").hidden; if (!$("search-wrap").hidden) $("search-input").focus(); });
$("search-input").addEventListener("input",event => { searchTerm=event.target.value; renderProducts(); $("new-arrivals").scrollIntoView({behavior:"smooth",block:"start"}); });
$("search-clear").addEventListener("click",() => { $("search-input").value=""; searchTerm=""; renderProducts(); });
$("bag-toggle").addEventListener("click",() => openPanel("bag-panel"));
$("wishlist-toggle").addEventListener("click",() => { renderWishlist(); openPanel("wishlist-panel"); });
if ($("dock-bag")) $("dock-bag").addEventListener("click",() => openPanel("bag-panel"));
if ($("dock-wishlist")) $("dock-wishlist").addEventListener("click",() => { renderWishlist(); openPanel("wishlist-panel"); });
$("overlay").addEventListener("click",() => { closePanels(); closeProduct(); if (!$("checkout-modal").hidden) closeCheckout(); if ($("auth-modal") && !$("auth-modal").hidden) closeAuth(); });
$("product-detail-close").addEventListener("click",closeProduct);
document.querySelectorAll("[data-close]").forEach(button => button.addEventListener("click",closePanels));
$("menu-toggle").addEventListener("click",() => {
  const open = $("main-nav").classList.toggle("open");
  $("menu-toggle").setAttribute("aria-expanded",String(open));
});
document.querySelectorAll(".main-nav a").forEach(link => link.addEventListener("click",() => { $("main-nav").classList.remove("open"); $("menu-toggle").setAttribute("aria-expanded","false"); }));
function getCartSubtotal() {
  return cart.reduce((sum,p) => sum + p.price*p.quantity,0);
}
function getCouponRate(subtotal) {
  if (subtotal >= 4000) return 35;
  if (subtotal >= 2000) return 33;
  if (subtotal >= 999) return 32;
  return 30;
}
function updateCouponSummary() {
  const subtotal = getCartSubtotal();
  const rate = couponApplied ? getCouponRate(subtotal) : 0;
  const discount = Math.round(subtotal * rate / 100);
  $("checkout-subtotal").textContent = money(subtotal);
  $("coupon-discount-row").hidden = !couponApplied;
  $("coupon-discount-label").textContent = "FIRST100 discount (" + rate + "%)";
  $("coupon-discount").textContent = "−" + money(discount);
  $("shipping-coupon-row").hidden = !couponApplied;
  $("shipping-coupon-discount").textContent = couponApplied ? "50% off · amount pending" : "—";
  $("checkout-final-total").textContent = money(subtotal - discount);
  if (couponApplied) {
    $("coupon-message").textContent = "FIRST100 applied! You save " + rate + "% (" + money(discount) + ") on this order.";
    $("coupon-message").classList.add("coupon-success");
  } else {
    $("coupon-message").textContent = "FIRST100 · Get 30%–35% off based on your order value.";
    $("coupon-message").classList.remove("coupon-success");
  }
}
$("apply-coupon").addEventListener("click",() => {
  couponApplied = false;
  updateCouponSummary();
  const code = $("coupon-code").value.trim().toUpperCase();
  $("coupon-message").textContent = code === "FIRST100"
    ? "FIRST100 is awaiting shop-owner approval. No discount is active yet."
    : "Coupon not recognised. Check the code with the shop.";
  $("coupon-message").classList.remove("coupon-success");
  toast(code === "FIRST100" ? "Coupon pending owner approval" : "Please check the coupon code");
});
$("coupon-code").addEventListener("input",() => {
  if (couponApplied) {
    couponApplied = false;
    updateCouponSummary();
  }
});
function openCheckout() {
  if (!cart.length) { toast("Your bag is empty"); return; }
  closePanels();
  updateCouponSummary();
  $("checkout-result").hidden = true;
  $("checkout-form").hidden = false;
  $("checkout-modal").hidden = false;
  $("overlay").hidden = false;
}
function closeCheckout() {
  $("checkout-modal").hidden = true;
  $("overlay").hidden = true;
}
$("checkout-button").addEventListener("click",openCheckout);
$("checkout-close").addEventListener("click",closeCheckout);
$("checkout-form").addEventListener("submit",event => {
  event.preventDefault();
  if (!cart.length) { toast("Your bag is empty"); closeCheckout(); return; }
  if (!event.currentTarget.reportValidity()) return;
  const data = new FormData(event.currentTarget);
  const details = {
    name: data.get("name"), phone: data.get("phone"), pincode: data.get("pincode"),
    address: data.get("address"), city: data.get("city"), state: data.get("state")
  };
  const lines = cart.map(p => p.name + " (" + (p.variant || "Standard") + ") × " + p.quantity).join("\\n");
  const subtotal = getCartSubtotal();
  const rate = couponApplied ? getCouponRate(subtotal) : 0;
  const discount = Math.round(subtotal * rate / 100);
  const total = money(subtotal - discount);
  $("payment-order-summary").textContent = "Delivery for " + details.name + " · " + details.phone + "\\n" + details.address + ", " + details.city + ", " + details.state + " - " + details.pincode + "\\n\\nItems: " + lines + "\\nProduct subtotal: " + money(subtotal) + (couponApplied ? "\\nFIRST100 discount (" + rate + "%): -" + money(discount) : "") + "\\nAmount after discount: " + total + "\\nShipping: To be confirmed by the shop.";
  $("checkout-form").hidden = true;
  $("payment-step").hidden = false;
  $("checkout-heading").querySelector("h2").textContent = "Payment preview";
  $("checkout-heading").querySelector("p:last-child").textContent = "Review your delivery details and preferred payment method. No payment will be processed.";
});
$("back-to-details").addEventListener("click",() => {
  $("payment-step").hidden = true;
  $("checkout-form").hidden = false;
  $("checkout-heading").querySelector("h2").textContent = "Checkout preview";
  $("checkout-heading").querySelector("p:last-child").textContent = "Enter delivery details to preview your order. Nothing will be charged or sent to the shop.";
});

loadStoreProducts().then(() => renderProducts());
renderBag();
renderWishlist();
document.querySelectorAll("[data-category], [data-nav-category]").forEach(link => {
  link.addEventListener("click", () => {
    const category = link.dataset.category || link.dataset.navCategory;
    if (!category) return;
    activeFilter = category;
    document.querySelectorAll(".chip").forEach(chip => chip.classList.toggle("active", chip.dataset.filter === category));
    renderProducts();
  });
});


// Customer authentication via Supabase Auth. No passwords are stored in this site.
let authMode = "signin";
function openAuth() {
  closePanels();
  $("checkout-modal").hidden = true;
  $("auth-modal").hidden = false;
  $("overlay").hidden = false;
  refreshAuthState();
}
function closeAuth() {
  $("auth-modal").hidden = true;
  $("overlay").hidden = true;
}
function setAuthMessage(message, isError = false) {
  $("auth-message").textContent = message;
  $("auth-message").style.color = isError ? "#b42318" : "";
}
function setAuthMode(mode) {
  authMode = mode;
  $("auth-title").textContent = mode === "signup" ? "Create your account." : "Welcome back.";
  $("auth-description").textContent = mode === "signup" ? "Join Balaji Textile & Readymades to make shopping easier." : "Sign in to access your customer account.";
  $("auth-name-field").hidden = mode !== "signup";
  $("auth-form").elements.full_name.required = mode === "signup";
  $("auth-submit").textContent = mode === "signup" ? "CREATE ACCOUNT" : "SIGN IN";
  $("auth-mode-toggle").textContent = mode === "signup" ? "ALREADY HAVE AN ACCOUNT? SIGN IN" : "CREATE A NEW ACCOUNT";
  $("auth-form").elements.password.autocomplete = mode === "signup" ? "new-password" : "current-password";
  setAuthMessage("Your password is handled by Supabase Auth, not stored in this website.");
}
async function refreshAuthState() {
  if (!supabaseClient) {
    $("auth-form").hidden = true;
    $("auth-user-label").textContent = "Account service is temporarily unavailable.";
    $("auth-signed-in").hidden = false;
    return;
  }
  const {data:{session}} = await supabaseClient.auth.getSession();
  $("auth-form").hidden = !!session;
  $("auth-signed-in").hidden = !session;
  $("auth-user-label").textContent = session ? "Signed in as " + (session.user.email || "customer") : "";
  $("account-toggle").textContent = session ? "MY ACCOUNT" : "ACCOUNT";
  if (session) { await loadAccountProfile(); await loadCustomerOrders(); }
}
async function loadAccountProfile() {
  if (!supabaseClient) return;
  const {data,error} = await supabaseClient.from("profiles").select("full_name,phone").maybeSingle();
  if (error) {
    $("profile-message").textContent = "Profile could not be loaded: " + error.message;
    return;
  }
  $("account-profile-form").elements.full_name.value = data?.full_name || "";
  $("account-profile-form").elements.phone.value = data?.phone || "";
}

const ORDER_STEPS = ["pending","confirmed","processing","shipped","out_for_delivery","delivered"];
const ORDER_LABELS = {
  pending:"Order placed", confirmed:"Confirmed", processing:"Processing",
  shipped:"Shipped", out_for_delivery:"Out for delivery", delivered:"Delivered",
  cancelled:"Cancelled", returned:"Return initiated", refunded:"Refunded"
};
function escapeOrderText(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
function formatOrderDate(value) {
  if (!value) return "Date unavailable";
  return new Date(value).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"});
}
async function loadCustomerOrders() {
  if (!supabaseClient || !$("customer-orders")) return;
  $("orders-message").textContent = "Loading your orders…";
  $("orders-refresh").disabled = true;
  try {
    const {data:{session}} = await supabaseClient.auth.getSession();
    if (!session) {
      $("orders-message").textContent = "Sign in to see your orders.";
      $("customer-orders").innerHTML = "";
      return;
    }
    const {data,error} = await supabaseClient.from("orders")
      .select("id,order_number,created_at,updated_at,order_status,payment_status,payment_method,subtotal,discount_amount,shipping_amount,total_amount,courier_name,tracking_number,order_items(product_name,size,color,quantity,unit_price,line_total),order_status_history(status,note,created_at)")
      .order("created_at",{ascending:false});
    if (error) throw error;
    if (!data?.length) {
      $("orders-message").textContent = "No orders yet. Your confirmed purchases will appear here.";
      $("customer-orders").innerHTML = "";
      return;
    }
    $("orders-message").textContent = data.length + (data.length === 1 ? " order found." : " orders found.");
    $("customer-orders").innerHTML = data.map(order => {
      const status = order.order_status || "pending";
      const history = (order.order_status_history || []).slice().sort((a,b)=>new Date(a.created_at)-new Date(b.created_at));
      const terminal = ["cancelled","returned","refunded"].includes(status);
      const timeline = terminal
        ? history.map(entry => ({...entry,label:ORDER_LABELS[entry.status] || entry.status}))
        : ORDER_STEPS.map(step => {
            const entry = history.find(item=>item.status===step);
            return {status:step,label:ORDER_LABELS[step],created_at:entry?.created_at,note:entry?.note,done:!!entry || ORDER_STEPS.indexOf(step)<=ORDER_STEPS.indexOf(status)};
          });
      const items = (order.order_items || []).map(item => `<li><span>${escapeOrderText(item.product_name)}${item.size ? " · "+escapeOrderText(item.size):""}${item.color ? " · "+escapeOrderText(item.color):""} × ${Number(item.quantity)||0}</span><strong>${money(Number(item.line_total)||0)}</strong></li>`).join("");
      const steps = timeline.map(entry => `<li class="order-step ${entry.done===false?"":"is-done"}"><span class="order-step-dot"></span><div><strong>${escapeOrderText(entry.label)}</strong>${entry.created_at ? `<small>${escapeOrderText(formatOrderDate(entry.created_at))}</small>`:""}${entry.note ? `<p>${escapeOrderText(entry.note)}</p>`:""}</div></li>`).join("");
      const tracking = order.tracking_number ? `<p class="order-tracking">Tracking: <strong>${escapeOrderText(order.courier_name || "Courier")}</strong> · ${escapeOrderText(order.tracking_number)}</p>` : "";
      return `<article class="customer-order"><div class="customer-order-head"><div><small>ORDER</small><strong>#${escapeOrderText(order.order_number || order.id.slice(0,8))}</strong><small>${escapeOrderText(formatOrderDate(order.created_at))}</small></div><span class="order-status status-${escapeOrderText(status)}">${escapeOrderText(ORDER_LABELS[status] || status)}</span></div><div class="order-items"><ul>${items || "<li>Item details unavailable</li>"}</ul></div><div class="order-total"><span>Total · ${escapeOrderText(order.payment_status || "pending")} payment</span><strong>${money(Number(order.total_amount)||0)}</strong></div>${tracking}<ol class="order-timeline">${steps}</ol></article>`;
    }).join("");
  } catch (error) {
    $("orders-message").textContent = "Unable to load orders: " + (error.message || "Please try again.");
    $("customer-orders").innerHTML = "";
  } finally {
    $("orders-refresh").disabled = false;
  }
}
$("orders-refresh").addEventListener("click",loadCustomerOrders);
$("account-profile-form").addEventListener("submit", async event => {
  event.preventDefault();
  if (!supabaseClient) return;
  const sessionResult = await supabaseClient.auth.getSession();
  const user = sessionResult.data.session?.user;
  if (!user) return;
  const form = new FormData(event.currentTarget);
  const full_name = String(form.get("full_name") || "").trim();
  const phone = String(form.get("phone") || "").trim();
  if (phone && !/^[+0-9() -]{7,20}$/.test(phone)) {
    $("profile-message").textContent = "Enter a valid phone number.";
    return;
  }
  $("profile-save").disabled = true;
  try {
    const {error} = await supabaseClient.from("profiles").upsert({id:user.id,full_name,phone,role:"customer"},{onConflict:"id"});
    if (error) throw error;
    $("profile-message").textContent = "Profile saved.";
    toast("Profile updated");
  } catch (error) {
    $("profile-message").textContent = error.message || "Unable to save profile.";
  } finally {
    $("profile-save").disabled = false;
  }
});
$("account-toggle").addEventListener("click",openAuth);
$("dock-account").addEventListener("click",openAuth);
$("auth-close").addEventListener("click",closeAuth);
$("auth-mode-toggle").addEventListener("click",() => setAuthMode(authMode === "signin" ? "signup" : "signin"));
$("auth-form").addEventListener("submit",async event => {
  event.preventDefault();
  if (!supabaseClient) return setAuthMessage("Account service is unavailable. Please try again later.",true);
  const form = new FormData(event.currentTarget);
  const email = String(form.get("email") || "").trim();
  const password = String(form.get("password") || "");
  $("auth-submit").disabled = true;
  try {
    if (authMode === "signup") {
      const fullName = String(form.get("full_name") || "").trim();
      const {data,error} = await supabaseClient.auth.signUp({email,password,options:{data:{full_name:fullName},emailRedirectTo:AUTH_REDIRECT_URL}});
      if (error) throw error;
      if (data.session) {
        setAuthMessage("Account created and signed in.");
        await refreshAuthState();
      } else {
        setAuthMessage("Account created. Check your email to confirm your address, then sign in.");
      }
    } else {
      const {error} = await supabaseClient.auth.signInWithPassword({email,password});
      if (error) throw error;
      setAuthMessage("Signed in successfully.");
      await refreshAuthState();
    }
  } catch (error) {
    setAuthMessage(error.message || "Unable to complete account request.",true);
  } finally {
    $("auth-submit").disabled = false;
  }
});
$("auth-signout").addEventListener("click",async () => {
  if (!supabaseClient) return;
  const {error} = await supabaseClient.auth.signOut();
  if (error) return setAuthMessage(error.message,true);
  setAuthMode("signin");
  await refreshAuthState();
  setAuthMessage("You have signed out.");
});
if (supabaseClient) {
  supabaseClient.auth.onAuthStateChange((_event, session) => {
    const signedIn = !!session;
    $("auth-form").hidden = signedIn;
    $("auth-signed-in").hidden = !signedIn;
    $("auth-user-label").textContent = signedIn ? "Signed in as " + (session.user.email || "customer") : "";
    $("account-toggle").textContent = signedIn ? "MY ACCOUNT" : "ACCOUNT";
    if (signedIn) { loadAccountProfile(); loadCustomerOrders(); }
  });
}
setAuthMode("signin");
refreshAuthState();
