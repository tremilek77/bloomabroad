// Supabase Edge Function (Deno): starts a Stripe Checkout session.
//
// The browser sends the choices a buyer made (tier, currency, who is paying, the founding
// code if they have one, and that they ticked "Start my assessment now"). This function
// decides the price ITSELF from _shared/checkout.json, never from what the browser says,
// records a pending order, asks Stripe for a hosted Checkout page and returns its URL.
// The buyer then pays on Stripe's page; stripe-webhook marks the order paid.
//
// Secrets (supabase secrets set ...):
//   STRIPE_SECRET_KEY        sk_test_... while testing, sk_live_... at launch
//   FOUNDING_CODE            the code that gives the founding price (first 100 uses)
//   SITE_URL                 where Stripe sends people back (default https://bloomabroad.vercel.app)
//   STRIPE_LOCAL_CURRENCIES  "true" only once Stripe confirms it can charge NGN, KES and GHS
//                            on your account. Leave unset to charge in euro only.
//   ALLOWED_ORIGINS          optional, comma-separated extra origins that may call this
//                            (default: SITE_URL and http://localhost:5173)
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase.
//
// Deployed WITH JWT verification (the default): the website calls it with the public key.
//   supabase functions deploy create-checkout-session

// @ts-nocheck  (Deno runtime globals aren't in the app's TS project)

import shared from '../_shared/checkout.json' with { type: 'json' }

const STRIPE_KEY = Deno.env.get('STRIPE_SECRET_KEY')
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
const SITE_URL = (Deno.env.get('SITE_URL') ?? 'https://bloomabroad.vercel.app').replace(/\/$/, '')
const FOUNDING_CODE = (Deno.env.get('FOUNDING_CODE') ?? '').trim().toLowerCase()
const LOCAL_CURRENCIES = Deno.env.get('STRIPE_LOCAL_CURRENCIES') === 'true'
const ORIGINS = [
  SITE_URL,
  'http://localhost:5173',
  ...(Deno.env.get('ALLOWED_ORIGINS') ?? '').split(',').map((s) => s.trim()).filter(Boolean),
]

const TIERS = {
  assessment: { name: 'Readiness Assessment', normal: shared.prices.assessment, founding: shared.prices.foundingAssessment },
  plus: { name: 'Readiness Assessment Plus', normal: shared.prices.plus, founding: shared.prices.foundingPlus },
}
const CURRENCIES = ['eur', 'ngn', 'kes', 'ghs']
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

const cors = (origin: string | null) => ({
  'Access-Control-Allow-Origin': origin && ORIGINS.includes(origin) ? origin : ORIGINS[0],
  'Access-Control-Allow-Headers': 'authorization, apikey, x-client-info, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  Vary: 'Origin',
})

const json = (body: unknown, status: number, origin: string | null) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...cors(origin), 'Content-Type': 'application/json' },
  })

const clean = (v: unknown, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

/** Stripe wants form-encoded bodies with bracketed keys: a[b][0]=c. */
function form(obj: Record<string, unknown>, prefix = '', out = new URLSearchParams()) {
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue
    const key = prefix ? `${prefix}[${k}]` : k
    if (typeof v === 'object') form(v as Record<string, unknown>, key, out)
    else out.append(key, String(v))
  }
  return out
}

const db = (path: string, init: RequestInit = {}) =>
  fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
  })

Deno.serve(async (req) => {
  const origin = req.headers.get('origin')
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) })
  if (req.method !== 'POST') return json({ error: 'method' }, 405, origin)
  if (!STRIPE_KEY || !SUPABASE_URL || !SERVICE_KEY) return json({ error: 'not_configured' }, 503, origin)

  let b: Record<string, unknown>
  try {
    b = await req.json()
  } catch {
    return json({ error: 'bad_request' }, 400, origin)
  }

  // ---- validate -------------------------------------------------------
  const tier = TIERS[b.tier as string]
  const currency = clean(b.currency, 3).toLowerCase()
  const name = clean(b.name, 120)
  const email = clean(b.email, 200)
  const forSomeone = b.payingFor === 'someone_else'
  const studentName = forSomeone ? clean(b.studentName, 120) : ''
  const studentEmail = forSomeone ? clean(b.studentEmail, 200) : ''

  if (!tier || !CURRENCIES.includes(currency)) return json({ error: 'bad_request' }, 400, origin)
  if (!name || !EMAIL.test(email)) return json({ error: 'details' }, 400, origin)
  if (forSomeone && (!studentName || (studentEmail && !EMAIL.test(studentEmail)))) {
    return json({ error: 'details' }, 400, origin)
  }
  // The consent box is required, and it must be the exact wording we show.
  if (b.consent !== true || b.consentText !== shared.consentText) {
    return json({ error: 'consent' }, 400, origin)
  }
  if (currency !== 'eur' && !LOCAL_CURRENCIES) return json({ error: 'currency_unavailable' }, 400, origin)

  // ---- founding price -------------------------------------------------
  const code = clean(b.foundingCode, 60).toLowerCase()
  let founding = false
  if (code) {
    if (!FOUNDING_CODE || code !== FOUNDING_CODE) return json({ error: 'invalid_code' }, 400, origin)
    const res = await db('rpc/founding_places_taken', { method: 'POST', body: '{}' })
    const taken = res.ok ? Number(await res.json()) : NaN
    if (!Number.isFinite(taken)) return json({ error: 'server' }, 500, origin)
    if (taken >= shared.foundingPlaces) return json({ error: 'code_used_up' }, 409, origin)
    founding = true
  }

  // The price comes from the shared file. Every supported currency has 2 decimals in Stripe.
  const unit = (founding ? tier.founding : tier.normal)[currency]
  const amountMinor = Math.round(unit * 100)

  // ---- record the order, then ask Stripe ------------------------------
  const consentAt = new Date().toISOString()
  const orderRes = await db('orders', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({
      tier: b.tier,
      currency,
      amount_minor: amountMinor,
      founding,
      buyer_name: name,
      buyer_email: email,
      paying_for: forSomeone ? 'someone_else' : 'myself',
      student_name: studentName || null,
      student_email: studentEmail || null,
      consent_text: shared.consentText,
      consent_at: consentAt,
    }),
  })
  if (!orderRes.ok) {
    console.error('Order insert failed', orderRes.status, await orderRes.text())
    return json({ error: 'server' }, 500, origin)
  }
  const [order] = await orderRes.json()

  const session = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${STRIPE_KEY}`,
      'Content-Type': 'application/x-www-form-urlencoded',
      'Idempotency-Key': order.id,
    },
    body: form({
      mode: 'payment',
      client_reference_id: order.id,
      customer_email: email,
      success_url: `${SITE_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${SITE_URL}/checkout?tier=${b.tier}&cancelled=1`,
      expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
      metadata: { order_id: order.id, tier: b.tier, founding: String(founding) },
      payment_intent_data: { metadata: { order_id: order.id } },
      line_items: {
        0: {
          quantity: 1,
          price_data: {
            currency,
            unit_amount: amountMinor,
            product_data: {
              name: tier.name + (founding ? ' (founding price)' : ''),
              description: 'Enrolment readiness assessment for studying in Ireland, reviewed by an experienced consultant.',
            },
          },
        },
      },
    }),
  })

  if (!session.ok) {
    console.error('Stripe session failed', session.status, await session.text())
    await db(`orders?id=eq.${order.id}`, { method: 'PATCH', body: JSON.stringify({ status: 'expired' }) })
    return json({ error: 'stripe' }, 502, origin)
  }
  const s = await session.json()
  await db(`orders?id=eq.${order.id}`, {
    method: 'PATCH',
    body: JSON.stringify({ stripe_session_id: s.id }),
  })

  return json({ url: s.url }, 200, origin)
})
