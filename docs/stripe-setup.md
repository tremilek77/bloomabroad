# Stripe checkout: setup and go-live

The checkout is built and switched off. Nothing here takes money until `READY.checkout` is set to `true`
in `src/content/site.ts`. The client can review the whole flow now, with no payment taken, at
**`/review/checkout`** (linked from `/review`).

## What was built

| Piece | Where |
|---|---|
| Checkout page and the page after payment | `src/pages/Checkout.tsx`, `src/components/checkout/CheckoutForm.tsx` |
| Prices and the consent wording (one file, read by the site and the server) | `supabase/functions/_shared/checkout.json` |
| Starts a Stripe Checkout session | `supabase/functions/create-checkout-session` |
| Marks orders paid, sends the receipt | `supabase/functions/stripe-webhook` |
| Orders table | `supabase/migrations/20261202000000_orders.sql` |

How a payment goes: the buyer fills in the form on `/checkout` and ticks the required, unticked
"Start my assessment now" box (the brief's wording). The server works out the price itself, saves a
pending order with the consent wording and time, and returns a Stripe Checkout URL. The buyer pays on
**Stripe's own page**, so no card details ever touch this site. Stripe calls `stripe-webhook`, which
checks Stripe's signature, marks the order paid, and emails the buyer a receipt with a "Start my
assessment" button (to `bloomabroad.ai`) and the team an alert. Each order is emailed once.

## You will supply (never paste these into chat or commit them)

1. A Stripe account, with the **test** keys first.
2. `STRIPE_SECRET_KEY` (`sk_test_...`, later `sk_live_...`). Server-side only. Never put it in a
   `VITE_` variable or `.env` that the site reads: anything `VITE_` is public.
3. `STRIPE_WEBHOOK_SECRET` (`whsec_...`), shown once you create the webhook endpoint (step 4).
4. `FOUNDING_CODE`: the code you give the first 100 waitlist members.

## Steps

1. **Run the orders migration** in the Supabase SQL Editor: `supabase/migrations/20261202000000_orders.sql`.
   It is additive and safe now.
2. **Set the secrets** (from the project root):
   ```powershell
   npx supabase@latest secrets set STRIPE_SECRET_KEY=sk_test_xxx FOUNDING_CODE=yourcode
   ```
   `RESEND_API_KEY`, `NOTIFY_TO`, `NOTIFY_FROM` and `SITE_URL` are already set for `notify-waitlist` and
   are reused. Optional: `ASSESSMENT_URL` (defaults to `https://bloomabroad.ai`).
3. **Deploy both functions** from the project root:
   ```powershell
   npx supabase@latest functions deploy create-checkout-session --use-api
   npx supabase@latest functions deploy stripe-webhook --no-verify-jwt --use-api
   ```
   The first keeps JWT verification (the website calls it with the public key). The second must have it
   off: Stripe sends no JWT, and its signature is the lock.
4. **Create the Stripe webhook**: Stripe Dashboard, Developers, Webhooks, add endpoint
   `https://<project-ref>.supabase.co/functions/v1/stripe-webhook`, events
   `checkout.session.completed`, `checkout.session.async_payment_succeeded`,
   `checkout.session.expired`. Copy its signing secret and set it:
   ```powershell
   npx supabase@latest secrets set STRIPE_WEBHOOK_SECRET=whsec_xxx
   ```
5. **Test in test mode**, with `READY.checkout` set to `true` on a preview or locally. Use Stripe's test card
   `4242 4242 4242 4242`, any future date, any CVC. Check:
   - [ ] The order appears in `orders` as `pending`, then `paid`, with the consent wording and time.
   - [ ] The buyer gets the receipt, the team gets the alert, **once** (resend the event from Stripe and
         confirm no second email).
   - [ ] Leaving the form with the box unticked is refused.
   - [ ] A wrong founding code shows an error; the right one charges the founding price.
   - [ ] "Paying for someone else" saves the student's name on the order.
6. **Go live**: swap in the `sk_live_` key, create the same webhook in live mode with its own `whsec_`,
   set `READY.checkout = true`, merge.

## Decisions and things to confirm

- **Local currencies (brief question 6).** The site shows naira, shilling and cedi prices. The server
  charges euro only until you set `STRIPE_LOCAL_CURRENCIES=true`, and it refuses local-currency requests
  until then. Ask Stripe whether your account can charge NGN, KES and GHS. If it can, set that secret. If
  it cannot, set `LOCAL_PRICES_CONFIRMED = false` in `src/content/prices.ts` so the site goes back to
  "approximate" local prices and a euro-only checkout. Keep the two in step.
- **Founding price is not a Stripe coupon.** The brief suggested a 40%-off coupon with 100 uses. That
  gives €18 and €39 exactly, but in naira, shillings and cedis 40% off would not equal the founding
  prices on the page (for example 40% off KSh 4,200 is KSh 2,520, not KSh 2,500). So the server charges
  the founding price from `checkout.json` when the code matches, and counts the 100 places in the
  `orders` table. If you would rather use a Stripe coupon, say so.
- **Terms and the 14-day right to cancel.** The checkout box and the receipt follow the brief. The Terms
  need the solicitor's review before payments open (brief and implementation plan).
- **Cookie Notice.** Add Stripe's cookies to `/cookies` before going live. Stripe's page sets them, and
  the brief asks for them to be listed. Left out until the checkout is on so the notice stays accurate.
- **After payment.** The brief says paying customers go to `bloomabroad.ai`. That site does not exist yet,
  so the button points at the bare domain (`ASSESSMENT_URL`). Change it when the handover link is known.
- **Email wording.** The receipt is drafted for handover. Have Remi approve it, as with the other emails.
- **Refunds** are done in the Stripe dashboard. Set the matching `orders.status` to `refunded` by hand for
  now; automatic handling can follow if needed.
- **From January** the brief says the "Join the waitlist" buttons become "Start my assessment". On
  `/pricing` that already happens when `READY.checkout` is `true`. The waitlist buttons on other pages
  stay as they are until you decide where else they should change.
