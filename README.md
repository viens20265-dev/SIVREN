# SIVREN storefront

Next.js App Router storefront for SIVREN’s first heavyweight tee drop in India. The existing sage runway, Instrument Sans, colour backdrops, garment imagery and gesture animations are carried over from the demo. The original demo is a separate project.

## Run locally

Use Node.js 22 and npm.

```sh
npm ci
npm test
npm run dev
```

Open http://localhost:3000. You can browse, add any colour to the bag, and review the order without secrets while payments are closed. To exercise SMS sign-in locally, set `SUPABASE_AUTH_URL` and `SUPABASE_AUTH_PUBLISHABLE_KEY` for a separate Supabase test project or local Supabase instance. Use [Supabase provider-managed test numbers](https://supabase.com/docs/guides/auth/testing-auth-flows) there. Leave `TURNSTILE_SITE_KEY` unset only for local development with a test project whose CAPTCHA is disabled. Keep production and test Supabase, SMS, and payment settings separate.

## How orders flow

1. A runway look or product page supplies the colour and size to **/bag**. The page groups matching colours and sizes and lets shoppers change quantities before checkout. The bag stays in the current browser session.
2. Sign in using a six-digit SMS code sent to an Indian mobile number. First-time and returning shoppers use the same flow. The server uses the verified phone as the order contact number. Checkout collects a name and email and offers Gwalior pickup or delivery to configured PIN codes. The server validates sellable colours and prices the items and delivery in INR. Each checkout attempt has a unique reference.
3. PostgreSQL creates the pending order and the server creates its Razorpay order. Razorpay hosts the payment fields. The client callback and signed webhook both verify against Razorpay and the stored order amount. A pending order only becomes paid after capture is verified. Webhook replays are safe.
4. The private confirmation shows the same items and fulfilment method. Customers can check the pending payment from the checkout browser by signing back in with the account that placed the order. Orders placed before phone sign-in can still use their existing browser-held access keys. Use the order reference for customer support if the browser session is unavailable.
5. Open **/admin/orders** over HTTPS with username **sivren** and the configured admin password. Review paid orders, download colour-and-size quantities, then mark processing, ready for pickup or shipped, and fulfilled. The printer CSV includes paid and processing orders with zero refund and excludes customer details. Keep a copy of each issued batch to avoid ordering the same tees twice.
6. Handle returns and refunds in Razorpay. Refund events reconcile into the dashboard. Partially refunded orders stay visible for manual review and are held out of the printer CSV and fulfilment updates.

## Configure and deploy

1. Copy **.env.example** to **.env**. Set the canonical HTTPS origin and the approved rupee price **before building**. Use the same public values at build and runtime. Confirm eligible colours, shipping fee and PIN coverage, seller and support details, pickup address, dispatch estimate, terms, privacy and returns before opening. Include the use of mobile numbers for account verification when reviewing the privacy policy.
2. Provision a managed PostgreSQL database with TLS and backups. Set **DATABASE_URL** for the trusted server database role that owns the storefront orders table or has equivalent access under its RLS configuration. Run **npm run db:migrate** before deploying the new code. The repeatable migration adds the nullable order owner field and restricts access through Supabase public Data API roles. For hosts using a build image, run migrations as a release job with the source and PostgreSQL driver.
3. Configure Razorpay capture and subscribe **/api/razorpay/webhook** to **payment.captured**, **order.paid**, and **refund.processed**. Use a separate webhook secret. Verify pickup, delivery, captured and failed payments, webhook retries, refunds and private confirmation with Razorpay test credentials on an HTTPS staging domain. The launch check requires a live key for production. Use the gateway’s [checkout integration guide](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps) and [order events](https://razorpay.com/docs/webhooks/orders).
4. Build with **npm run build**, then run **npm start**. The post-build task copies static assets into Next.js standalone output. A Dockerfile is included. Supply runtime secrets through the host and pass **NEXT_PUBLIC_SITE_URL** and **NEXT_PUBLIC_TEE_PRICE_INR** during a Docker build.
5. Enable Phone Auth with Twilio Verify in Supabase, keep phone confirmation enabled, and set **SUPABASE_AUTH_URL** and **SUPABASE_AUTH_PUBLISHABLE_KEY**. In Twilio, enable Fraud Guard and allow SMS delivery to India only. Verify the sender or template approvals applicable to your India delivery route. Use six-digit codes, Twilio Verify’s ten-minute validity, and a minimum 60-second resend interval. Enable Turnstile in Supabase, set **TURNSTILE_SITE_KEY**, and verify provider rate limits for SMS sends and code checks. Also apply host-side rate limits to `POST /api/auth`, order creation, and the admin routes. Protect `/admin/*` and `/api/admin/*` with staff-only host access and MFA. Keep personal data and codes out of logs. Review on staging with test accounts, then send and verify real SMS to approved Indian test recipients before opening. [Supabase phone sign-in](https://supabase.com/docs/guides/auth/phone-login) · [Supabase rate limits](https://supabase.com/docs/guides/auth/rate-limits) · [Twilio India SMS guidelines](https://www.twilio.com/en-us/guidelines/in/sms)
6. Approve physical samples, publish confirmed measurements, and replace the generated lookbook images with your sample photography before launch. The existing washed-black route displays **Washed Charcoal**. Confirm whether that SKU is the plain runway tee or the new bone-white chest print and publish matching imagery and copy. This is a made-to-order preorder workflow. Close the window when you hit your printer’s capacity, and have staff track batches before exporting a second time.
7. Enable **PREORDERS_OPEN=on** only after staging passes, set live credentials, and run **npm run check:launch**. The command checks whether required configuration is present. Before advertising, verify one supervised live order and reconcile it. Confirm sign-in, sign-out, session expiry, and cross-account access denial on staging. Keep account, payment, and fulfilment data out of logs, and define its retention period.

## Search and maintenance

The home, First Drop and product pages render on the server. Each product has a unique title, description, canonical URL, share image metadata, and Product JSON-LD. The Offer reflects the approved price and is added only for sellable preorder colours. **SEARCH_INDEXING=on** enables crawl and sitemap only with a valid live launch configuration. Checkout and operations are excluded. Submit **/sitemap.xml** and validate the product markup on the deployed domain. [Google product structured data](https://developers.google.com/search/docs/appearance/structured-data/merchant-listing)

- **app/runway-lookbook.jsx**, **app/runway.css**, **public/runway-models/** and **public/bag-garments/** hold the runway behaviour, styling, model cutouts and folded tee imagery. Preserve transparent WebP alpha when replacing the images.
- **app/catalog.js** holds colour presentation. Buyable colours are set via **SELLABLE_COLOURS**. Update the validation list in **lib/config.mjs** if you add slugs.
- **lib/orders.mjs** validates and prices orders, handles Razorpay and applies verified payment state. **db/schema.sql** and **app/api/admin/** handle persistence and operations.
- **npm test** checks server pricing, PIN coverage, payment verification and valid state transitions.
