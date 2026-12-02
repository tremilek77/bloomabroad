// Supabase Edge Function (Deno): receives Stripe's events and marks orders paid.
//
// Stripe calls this after a buyer pays. It checks Stripe's signature first, so nobody can
// post a fake "paid" event, then:
//   checkout.session.completed / async_payment_succeeded -> order becomes 'paid', the buyer
//        gets a receipt with the link to start the assessment, and the team gets an alert
//   checkout.session.expired -> order becomes 'expired' (frees a founding place)
// Each order is emailed once, however many times Stripe repeats the event.
//
// Secrets (supabase secrets set ...):
//   STRIPE_WEBHOOK_SECRET  whsec_... from Stripe -> Developers -> Webhooks -> the endpoint
//   RESEND_API_KEY, NOTIFY_TO, NOTIFY_FROM   same as notify-waitlist
//   ASSESSMENT_URL         where paid customers start their assessment
//                          (brief: bloomabroad.ai; defaults to https://bloomabroad.ai)
//   SITE_URL               default https://bloomabroad.vercel.app
//
// Must be deployed WITHOUT JWT verification: Stripe doesn't send one. The signature is the lock.
//   supabase functions deploy stripe-webhook --no-verify-jwt

// @ts-nocheck  (Deno runtime globals aren't in the app's TS project)

const WEBHOOK_SECRET = Deno.env.get('STRIPE_WEBHOOK_SECRET')
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')
const NOTIFY_TO = (Deno.env.get('NOTIFY_TO') ?? '').split(',').map((s) => s.trim()).filter(Boolean)
const NOTIFY_FROM = Deno.env.get('NOTIFY_FROM') ?? 'BloomAbroad <onboarding@resend.dev>'
const ASSESSMENT_URL = Deno.env.get('ASSESSMENT_URL') ?? 'https://bloomabroad.ai'
const SITE_URL = (Deno.env.get('SITE_URL') ?? 'https://bloomabroad.vercel.app').replace(/\/$/, '')

const esc = (s: string) =>
  String(s).replace(/[&<>"]/g, (c) => (c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : '&quot;'))

const SYMBOL = { eur: '€', ngn: '₦', kes: 'KSh ', ghs: 'GH₵ ' }
const money = (minor: number, cur: string) =>
  `${SYMBOL[cur] ?? ''}${(minor / 100).toLocaleString('en-US', { maximumFractionDigits: 2 })}`
const TIER_NAME = { assessment: 'Readiness Assessment', plus: 'Readiness Assessment Plus' }

/* ------------------------- Stripe signature check ---------------------- */

const hex = (buf: ArrayBuffer) =>
  [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')

/** Constant-time comparison, so response time doesn't leak how much of a signature matched. */
function same(a: string, b: string) {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

async function validSignature(raw: string, header: string | null) {
  if (!header || !WEBHOOK_SECRET) return false
  const parts = header.split(',').map((p) => p.trim().split('='))
  const t = parts.find(([k]) => k === 't')?.[1]
  const sigs = parts.filter(([k]) => k === 'v1').map(([, v]) => v)
  if (!t || sigs.length === 0) return false
  // Reject old events, so a captured request can't be replayed later.
  if (Math.abs(Date.now() / 1000 - Number(t)) > 300) return false
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(WEBHOOK_SECRET),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const expected = hex(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${t}.${raw}`)))
  return sigs.some((s) => same(s, expected))
}

/* --------------------------------- data -------------------------------- */

const db = (path: string, init: RequestInit = {}) =>
  fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
      ...(init.headers ?? {}),
    },
  })

async function sendEmail(msg: { to: string | string[]; subject: string; html: string; replyTo?: string }) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: NOTIFY_FROM,
      to: Array.isArray(msg.to) ? msg.to : [msg.to],
      subject: msg.subject,
      html: msg.html,
      ...(msg.replyTo ? { reply_to: msg.replyTo } : {}),
    }),
  })
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`)
}

/* -------------------------------- emails ------------------------------- */

/** Drafted for handover: have Remi approve the wording before payments open. */
function receiptHtml(o: Record<string, any>) {
  const first = esc((o.buyer_name || '').trim().split(/\s+/)[0] || 'there')
  const tier = TIER_NAME[o.tier] ?? 'Readiness Assessment'
  const forLine =
    o.paying_for === 'someone_else' && o.student_name
      ? `<p style="margin:0 0 16px 0;">You paid for ${esc(o.student_name)}'s assessment.</p>`
      : ''
  return `
<body style="margin:0;padding:0;background-color:#F1F5F3;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F1F5F3;">
    <tr><td align="center" style="padding:32px 16px;">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:100%;background-color:#FFFFFF;border-radius:14px;overflow:hidden;border:1px solid #E3EAE7;">
        <tr><td style="height:4px;background-color:#1D9E75;font-size:0;line-height:0;">&nbsp;</td></tr>
        <tr><td style="padding:28px 36px 8px 36px;font-family:Helvetica,Arial,sans-serif;font-size:17px;font-weight:bold;color:#085041;">BloomAbroad</td></tr>
        <tr><td style="padding:12px 36px 0 36px;">
          <p style="margin:0 0 6px 0;font-family:Helvetica,Arial,sans-serif;font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:#1D9E75;font-weight:bold;">Payment received</p>
          <h1 style="margin:0;font-family:Helvetica,Arial,sans-serif;font-size:24px;line-height:1.3;color:#12261F;font-weight:bold;">Thank you. You can start your assessment now.</h1>
        </td></tr>
        <tr><td style="padding:22px 36px 0 36px;font-family:Helvetica,Arial,sans-serif;font-size:15px;line-height:1.7;color:#3C4B45;">
          <p style="margin:0 0 16px 0;">Hi ${first},</p>
          ${forLine}
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#E1F5EE;border-radius:10px;margin:0 0 20px 0;"><tr>
            <td style="padding:16px 20px;font-family:Helvetica,Arial,sans-serif;font-size:14px;line-height:1.7;color:#0F4A3A;">
              <strong>${esc(tier)}${o.founding ? ' (founding price)' : ''}</strong><br />
              Paid: ${esc(money(o.amount_minor, o.currency))}<br />
              Order: ${esc(o.id.slice(0, 8).toUpperCase())}
            </td>
          </tr></table>
          <p style="margin:0 0 20px 0;">Your outcome arrives within 5 working days of a complete set of answers and documents.</p>
        </td></tr>
        <tr><td style="padding:0 36px;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
            <td style="background-color:#085041;border-radius:999px;">
              <a href="${esc(ASSESSMENT_URL)}" style="display:inline-block;padding:13px 26px;font-family:Helvetica,Arial,sans-serif;font-size:14px;font-weight:bold;color:#FFFFFF;text-decoration:none;">Start my assessment</a>
            </td>
          </tr></table>
        </td></tr>
        <tr><td style="padding:22px 36px 30px 36px;font-family:Helvetica,Arial,sans-serif;font-size:13px;line-height:1.7;color:#5B6B65;">
          Cancellations and refunds are set out in our <a href="${esc(SITE_URL)}/terms" style="color:#0F6E56;">Terms of Service</a>. Questions? Email <a href="mailto:hello@bloomabroad.ie" style="color:#0F6E56;">hello@bloomabroad.ie</a>. We only take payment through our secure checkout, never by bank transfer to a personal account.
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>`
}

const adminHtml = (o: Record<string, any>) => `
  <div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6;color:#12261F">
    <p><strong>New paid order</strong> (${esc(TIER_NAME[o.tier] ?? o.tier)}${o.founding ? ', founding price' : ''})</p>
    <p>${esc(money(o.amount_minor, o.currency))}<br />
    Buyer: ${esc(o.buyer_name)} &lt;${esc(o.buyer_email)}&gt;<br />
    ${o.paying_for === 'someone_else' ? `Paying for: ${esc(o.student_name || '')} ${esc(o.student_email || '')}<br />` : ''}
    Order: ${esc(o.id)}<br />
    Consent: "${esc(o.consent_text)}" at ${esc(o.consent_at)}</p>
  </div>`

/* -------------------------------- handler ------------------------------ */

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 })

  const raw = await req.text()
  if (!(await validSignature(raw, req.headers.get('stripe-signature')))) {
    return new Response('Invalid signature', { status: 400 })
  }

  let event
  try {
    event = JSON.parse(raw)
  } catch {
    return new Response('Bad request', { status: 400 })
  }

  const session = event.data?.object
  const orderId = session?.client_reference_id ?? session?.metadata?.order_id
  if (!orderId) return new Response('ok', { status: 200 }) // not one of ours

  if (event.type === 'checkout.session.expired') {
    await db(`orders?id=eq.${encodeURIComponent(orderId)}&status=eq.pending`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'expired' }),
    })
    return new Response('ok', { status: 200 })
  }

  if (
    event.type === 'checkout.session.completed' ||
    event.type === 'checkout.session.async_payment_succeeded'
  ) {
    // 'completed' also fires for delayed payment methods that haven't paid yet.
    if (session.payment_status !== 'paid') return new Response('ok', { status: 200 })

    // Only the first event for an order flips it to paid, so the emails go out once.
    const res = await db(`orders?id=eq.${encodeURIComponent(orderId)}&status=neq.paid`, {
      method: 'PATCH',
      body: JSON.stringify({
        status: 'paid',
        paid_at: new Date().toISOString(),
        stripe_session_id: session.id,
        stripe_payment_id: typeof session.payment_intent === 'string' ? session.payment_intent : null,
      }),
    })
    if (!res.ok) {
      console.error('Order update failed', res.status, await res.text())
      return new Response('Order update failed', { status: 500 }) // Stripe will retry
    }
    const [order] = await res.json()
    if (!order) return new Response('ok', { status: 200 }) // already handled

    // Compare what Stripe took with what we meant to charge. Log a mismatch; never block.
    if (session.amount_total !== order.amount_minor || session.currency !== order.currency) {
      console.error('Amount mismatch', orderId, session.amount_total, session.currency, order.amount_minor, order.currency)
    }

    if (RESEND_API_KEY) {
      try {
        await sendEmail({ to: order.buyer_email, subject: 'Payment received: start your assessment', html: receiptHtml(order) })
      } catch (e) {
        console.error('Receipt email failed (non-fatal):', e)
      }
      if (NOTIFY_TO.length) {
        try {
          await sendEmail({
            to: NOTIFY_TO,
            replyTo: order.buyer_email,
            subject: `New paid order: ${TIER_NAME[order.tier] ?? order.tier} (${money(order.amount_minor, order.currency)})`,
            html: adminHtml(order),
          })
        } catch (e) {
          console.error('Admin order email failed (non-fatal):', e)
        }
      }
    }
  }

  return new Response('ok', { status: 200 })
})
