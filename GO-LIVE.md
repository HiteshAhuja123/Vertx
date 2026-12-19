# VORTX Go-Live Checklist

Work top to bottom. Use a **staging** Supabase + Vercel project first, then repeat on production.

## 1. Supabase
- [ ] Run in the SQL Editor, in order: `schema.sql` (fresh project only), then `migrations/0001`, `0002`, `0003`, `0004`.
- [ ] Create the first admin: sign up normally, then in SQL Editor run
      `update public.profiles set role = 'admin' where email = '<admin email>';`
      (the SQL Editor is allowed to change `role`; the app is not).
- [ ] Auth → URL Configuration: set Site URL to the production domain and add redirect URLs.
- [ ] Auth → Providers → Email: enable email confirmation; configure custom SMTP (default sender is heavily rate-limited).
- [ ] Auth → enable leaked-password protection and set a sensible minimum password length.
- [ ] Verify RLS as a **normal user** token (not admin):
  - [ ] `update profiles set role='admin'` does nothing to `role`.
  - [ ] Cannot `select` other users' profiles, orders, addresses, payments.
  - [ ] Cannot `insert` into `orders` / `order_items` directly.
  - [ ] Cannot `select * from coupons`; `validate_coupon('WELCOME10')` works.
  - [ ] Cannot call `mark_order_paid`, `cancel_unpaid_order`, `expire_stale_orders`.
- [ ] Load real catalogue: products, variants (SKU + stock), images, categories, coupons.

## 2. Environment variables (Vercel → Settings → Environment Variables, Production)
Copy from `.env.example`. Never commit real values.

| Variable | Notes |
|---|---|
| `NEXT_PUBLIC_USE_MOCK_DATA` | `false` |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | from Supabase → API |
| `SUPABASE_SERVICE_ROLE_KEY` | server only, **never** `NEXT_PUBLIC_` |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | `rzp_test_` on staging, `rzp_live_` on production |
| `RAZORPAY_WEBHOOK_SECRET` | the secret you type when creating the webhook |
| `CRON_SECRET` | long random string |
| `RESEND_API_KEY`, `EMAIL_FROM` | verified sending domain |
| `NEXT_PUBLIC_SITE_URL` | `https://<domain>` |

`NEXT_PUBLIC_*` values are baked in at **build** time: redeploy after changing them.

## 3. Razorpay
- [ ] Account in the client's name, KYC complete, live mode activated.
- [ ] Settings → API Keys: generate live keys; enter them in Vercel yourself.
- [ ] Settings → Webhooks: URL `https://<domain>/api/razorpay/webhook`, events `payment.captured` and `order.paid`, same secret as `RAZORPAY_WEBHOOK_SECRET`.
- [ ] Enable required payment methods (cards, UPI, netbanking).
- [ ] Policy pages are live and linked (`/privacy`, `/terms`, `/refund-policy`, `/shipping-policy`); Razorpay checks these.

## 4. Email (Resend)
- [ ] Add and verify the sending domain (SPF, DKIM, DMARC DNS records).
- [ ] The `support@` inbox exists and is monitored (contact form and newsletter land there).

## 5. Vercel / domain
- [ ] Domain connected, HTTPS working, `www` redirect decided.
- [ ] `vercel.json` cron (`/api/cron/expire-orders`, every 10 min) is supported by your plan (Hobby = daily only; change the schedule or upgrade).
- [ ] `npm run build` passes locally and on Vercel.

## 6. Content
- [ ] Replace every `[BRACKET]` placeholder in `lib/business.ts` and the four policy pages; set "last updated" dates; client/lawyer reviews the wording.
- [ ] Confirm return window, shipping fee/threshold, GST wording.
- [ ] No placeholder or past dates left (pre-order dates, FAQ text).

## 7. Test in Razorpay TEST mode (staging)
Use Razorpay test cards/UPI (`success@razorpay` / `failure@razorpay`). Expose localhost with ngrok if testing the webhook locally.
- [ ] Card success → order `paid`, payment `success`, confirmation email received, stock reduced, cart cleared.
- [ ] Payment failure → can retry; order stays `pending`.
- [ ] Close the popup → order `cancelled`, stock restored.
- [ ] Pay, then close the tab before the redirect → webhook marks it `paid` and email arrives.
- [ ] Double-click Pay → only one order.
- [ ] Refresh `/profile?success=true...` → no duplicate order.
- [ ] Last-unit race: two accounts buy the final item → one succeeds, one gets "Insufficient stock".
- [ ] Coupon valid/expired/invalid; free-shipping threshold matches between cart and server total.
- [ ] COD order → confirmation email; admin marks shipped → customer gets tracking email; delivered → delivered email.
- [ ] Wait 30+ min (or call the cron route) → abandoned online order is cancelled and stock returns.
- [ ] Normal user cannot open `/admin` or call `/api/notify/order-status`.
- [ ] Contact form and newsletter deliver emails.
- [ ] Mobile (320–390 px) and iOS Safari: checkout and Razorpay popup.

## 8. Go live
- [ ] Swap to live Razorpay keys and live webhook; redeploy.
- [ ] Place one real low-value order, then refund it from the Razorpay dashboard (and mark the order cancelled in admin).
- [ ] Submit `https://<domain>/sitemap.xml` in Google Search Console.
- [ ] Add error monitoring (e.g. Sentry) and check Vercel logs for `[create-order]`, `[verify-payment]`, `[webhook]` errors after launch.

## 9. After launch (known gaps)
- Refunds/returns are manual (Razorpay dashboard + admin status); no automated refund flow yet.
- Webhook "needs manual review" cases (captured on a cancelled order, amount mismatch) are only logged: search logs for `payment needs manual review`.
- No automated test suite; lint still has pre-existing `any` errors.
- Newsletter subscribers are only recorded as emails to the support inbox (no table).
