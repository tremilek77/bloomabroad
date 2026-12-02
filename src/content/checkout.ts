import checkout from '../../supabase/functions/_shared/checkout.json'
import { INCLUDED, PLUS_EXTRA } from '@/content/included'
import { PRICES, type Money } from '@/content/prices'

/**
 * What the checkout sells. Prices come from prices.ts (and so from the shared checkout.json
 * the server charges from). The consent wording is the brief's, Fix 8, word for word, and is
 * saved with every order as the record of what the buyer agreed to.
 */
export const START_NOW_CONSENT: string = checkout.consentText

export type TierId = 'assessment' | 'plus'

export type Tier = {
  id: TierId
  name: string
  price: Money
  founding: Money
  /** Shown under the name. */
  summary: string[]
}

export const TIERS: Tier[] = [
  {
    id: 'assessment',
    name: 'Readiness Assessment',
    price: PRICES.assessment,
    founding: PRICES.foundingAssessment,
    summary: INCLUDED,
  },
  {
    id: 'plus',
    name: 'Readiness Assessment Plus',
    price: PRICES.plus,
    founding: PRICES.foundingPlus,
    summary: ['Everything in the Readiness Assessment, plus:', ...PLUS_EXTRA],
  },
]

export const tierById = (id: string | null): Tier => TIERS.find((t) => t.id === id) ?? TIERS[0]

/** Where paid customers go to start. A placeholder until the .ai product exists (brief, Fix 8). */
export const ASSESSMENT_URL = 'https://bloomabroad.ai'
