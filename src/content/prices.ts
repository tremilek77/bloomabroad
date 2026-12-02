/**
 * Prices, in one place. They appear on /pricing, in the FAQs, on /nigeria and
 * at checkout, so a change here updates all of them and none can drift.
 *
 * Source: brief Fix 8. Local prices are set in advance, rounded, and reviewed
 * quarterly or when a currency moves more than about 10%.
 * If Stripe cannot charge in NGN, KES or GHS, show local prices as
 * "approximate" and charge in euro (brief, question 6).
 */
import checkout from '../../supabase/functions/_shared/checkout.json'

export type Money = { eur: number; ngn: number; kes: number; ghs: number }

/**
 * The amounts live in supabase/functions/_shared/checkout.json, the same file the
 * create-checkout-session function charges from, so what this site shows and what Stripe
 * takes can never differ. Edit prices THERE.
 */
export const PRICES: Record<
  'assessment' | 'plus' | 'foundingAssessment' | 'foundingPlus',
  Money
> = checkout.prices

/** How many people get the founding price (a code with 100 uses). */
export const FOUNDING_PLACES: number = checkout.foundingPlaces

const nf = (n: number) => n.toLocaleString('en-US')

export const fmt = {
  eur: (m: Money) => `€${m.eur}`,
  ngn: (m: Money) => `₦${nf(m.ngn)}`,
  kes: (m: Money) => `KSh ${nf(m.kes)}`,
  ghs: (m: Money) => `GH₵ ${nf(m.ghs)}`,
  /** "€30 (₦49,000 · KSh 4,200 · GH₵ 380)" */
  all: (m: Money) =>
    `€${m.eur} (₦${nf(m.ngn)} · KSh ${nf(m.kes)} · GH₵ ${nf(m.ghs)})`,
}

export type CurrencyId = 'eur' | 'ngn' | 'kes' | 'ghs'

export const CURRENCIES: { id: CurrencyId; label: string; country: string }[] = [
  { id: 'eur', label: '€ Euro', country: 'Ireland' },
  { id: 'ngn', label: '₦ Naira', country: 'Nigeria' },
  { id: 'kes', label: 'KSh Shillings', country: 'Kenya' },
  { id: 'ghs', label: 'GH₵ Cedis', country: 'Ghana' },
]

/** One price in one currency, e.g. money(PRICES.assessment, 'ngn') -> "₦49,000". */
export const money = (m: Money, cur: CurrencyId) => fmt[cur](m)

/**
 * Local prices are shown as the brief states them (Fix 8), with no "approximate" label: the
 * client asked for this in December 2026. The brief's developer note still applies when
 * checkout is built: if Stripe cannot charge in NGN, KES and GHS, set this to false and the
 * "approximate" wording comes back on /pricing, /nigeria and in the FAQ.
 */
export const LOCAL_PRICES_CONFIRMED = true
