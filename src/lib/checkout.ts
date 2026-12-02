import { supabase } from './supabase'
import type { CurrencyId } from '@/content/prices'
import type { TierId } from '@/content/checkout'

/** What the buyer chose. The server works out the price itself; none is sent. */
export type CheckoutRequest = {
  tier: TierId
  currency: CurrencyId
  name: string
  email: string
  payingFor: 'myself' | 'someone_else'
  studentName: string
  studentEmail: string
  foundingCode: string
  consent: true
  /** The exact wording ticked. The server refuses anything else. */
  consentText: string
}

export type CheckoutError =
  | 'details'
  | 'consent'
  | 'invalid_code'
  | 'code_used_up'
  | 'currency_unavailable'
  | 'unavailable'
  | 'error'

export type CheckoutResult = { ok: true; url: string } | { ok: false; error: CheckoutError }

/** Ask the server for a Stripe Checkout page. Returns where to send the buyer. */
export async function startCheckout(req: CheckoutRequest): Promise<CheckoutResult> {
  if (!supabase) return { ok: false, error: 'unavailable' }
  const { data, error } = await supabase.functions.invoke('create-checkout-session', { body: req })
  if (error) {
    // The function answers 4xx with a JSON {error}; supabase-js hands it back on error.context.
    try {
      const body = await (error as { context?: Response }).context?.json()
      const code = body?.error as CheckoutError | 'not_configured' | 'stripe' | 'server' | undefined
      if (code === 'not_configured') return { ok: false, error: 'unavailable' }
      if (code && ['details', 'consent', 'invalid_code', 'code_used_up', 'currency_unavailable'].includes(code)) {
        return { ok: false, error: code as CheckoutError }
      }
    } catch {
      /* fall through */
    }
    return { ok: false, error: 'error' }
  }
  return data?.url ? { ok: true, url: String(data.url) } : { ok: false, error: 'error' }
}

export const CHECKOUT_MESSAGES: Record<CheckoutError, string> = {
  details: 'Please check your details and try again.',
  consent: 'Please tick the box to continue.',
  invalid_code: "That founding code isn't valid. Check it, or clear the box to pay the standard price.",
  code_used_up: 'All founding places have been taken. Clear the code to pay the standard price.',
  currency_unavailable: "We can't take payment in that currency yet. Please choose euro.",
  unavailable: "Checkout isn't available just now. Please try again soon, or email hello@bloomabroad.ie.",
  error: "Sorry, we couldn't start your payment. Please try again.",
}
