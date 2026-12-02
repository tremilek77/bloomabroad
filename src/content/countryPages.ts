import { LOCAL_PRICES_CONFIRMED, type CurrencyId } from './prices'

/**
 * Country pages (brief, Fix 14): one template, one entry per country. All pages
 * live on bloomabroad.ie, there are no separate country websites.
 *
 * Nigeria, Kenya and Ghana use the same template with their own local prices (brief,
 * Fix 14: "Kenya and Ghana pages use the same template with local prices and guides").
 * The brief's timing was Kenya in Q2 to Q3 2027 and Ghana once partnerships begin;
 * they are published now at the client's request.
 */
export type CountryConfig = {
  slug: string
  name: string
  /** "Nigerian" in "Why Nigerian students check first". */
  demonym: string
  currency: Exclude<CurrencyId, 'eur'>
  /** "naira" in "Priced in naira". */
  currencyName: string
  /** Only where it is true of the founder. Remi is from Nigeria. */
  founderLine?: string
}

export const NIGERIA: CountryConfig = {
  slug: 'nigeria',
  name: 'Nigeria',
  demonym: 'Nigerian',
  currency: 'ngn',
  currencyName: 'naira',
  founderLine:
    'BloomAbroad was founded by Remi Kolawole, from Nigeria and living in Ireland for over two decades, who has spent more than ten years supporting students applying to study in Ireland.',
}

/** The founder line the brief uses on the homepage and /students, true for every country. */
const FOUNDER_LINE =
  'BloomAbroad was founded by Remi Kolawole, who has spent more than ten years supporting students applying to study in Ireland.'

export const KENYA: CountryConfig = {
  slug: 'kenya',
  name: 'Kenya',
  demonym: 'Kenyan',
  currency: 'kes',
  currencyName: 'shillings',
  founderLine: FOUNDER_LINE,
}

export const GHANA: CountryConfig = {
  slug: 'ghana',
  name: 'Ghana',
  demonym: 'Ghanaian',
  currency: 'ghs',
  currencyName: 'cedis',
  founderLine: FOUNDER_LINE,
}

/** Every country page, for links and lists. */
export const COUNTRY_PAGES: CountryConfig[] = [NIGERIA, KENYA, GHANA]

/** Until Stripe is confirmed to charge in the local currency, say so (brief, Fix 14). */
export const approx = LOCAL_PRICES_CONFIRMED ? '' : 'approximately '

export const countryTitle = (c: CountryConfig) =>
  `Study in Ireland from ${c.name}: Readiness Check | BloomAbroad`

export const countryDescription = (c: CountryConfig) =>
  `Studying in Ireland from ${c.name}? Check your application and immigration readiness before you apply. Priced in ${c.currencyName}, every result reviewed by a consultant.`

export const countryH1 = (c: CountryConfig) =>
  `Studying in Ireland from ${c.name}? Know where you stand before you apply`
