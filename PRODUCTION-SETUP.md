# Balaji Textile's — production backend foundation

This branch adds the first production backend foundation. It does not activate real checkout on the existing storefront yet.

## Architecture
- Existing GitHub Pages site remains the storefront.
- Node.js + Express API is designed for Render.
- Supabase Postgres stores the live catalogue, orders and coupon reservations.
- Razorpay Standard Checkout is created server-side; the API verifies payment signatures and accepts signed webhooks.
- The Supabase service-role key and Razorpay secret must never be placed in browser JavaScript or committed to Git.

## Setup sequence
1. Create a Supabase project on the Free plan and run supabase/schema.sql in its SQL Editor.
2. Copy the project URL and service-role key into Render secret environment settings only.
3. Create a Razorpay account in the shop owner's legal/business name. Complete KYC and bank settlement onboarding. Generate test API keys first.
4. Create a Render Blueprint from this repository and render.yaml. Review the plan before applying it. Add required environment variables through the Render Dashboard.
5. Set the Razorpay webhook URL to https://YOUR-API-HOST/api/payments/razorpay/webhook, subscribe to payment.captured, payment.failed and order.paid, and set the webhook secret in Render.
6. Set ALLOWED_ORIGINS to the exact production storefront origin.
7. Add only real, owner-approved products, prices, images, variants and stock to the products table.
8. Test the complete flow using Razorpay test mode before enabling live keys.

## API
- GET /health — hosting health check
- GET /api/config — public checkout configuration
- GET /api/products — active product catalogue
- POST /api/checkout/orders — validates live products and prices, reserves FIRST100 usage and creates a Razorpay order
- POST /api/payments/razorpay/verify — verifies the provider signature and confirms captured payment
- POST /api/payments/razorpay/webhook — validates the webhook signature and updates payment status

## Environment variables
See server/.env.example. All amounts are integer paise. Shipping is deliberately set to zero until the owner confirms a real shipping fee and policy.

## Important launch blockers
- The existing storefront still contains sample product data and preview-only checkout UI. It must be connected to this API before customers can place orders.
- No real product inventory, prices, shipping fee, return policy, shop support details or owner admin account have been supplied.
- Razorpay charges transaction fees. A free hosting/database tier does not make payment processing free.
- Supabase Free projects can pause after a week of inactivity and do not include automatic backups. It is suitable for development/testing, not a reliability guarantee for a business-critical store.
- Render free web services may sleep when idle. Do not promise uninterrupted production availability on a ₹0 stack.
- Do not switch to live Razorpay keys or accept real orders until owner verification, KYC, test payments, webhook checks and end-to-end testing are complete.
