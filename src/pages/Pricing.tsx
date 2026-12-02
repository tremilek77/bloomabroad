import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import { PageShell } from '@/components/PageShell'
import { Hero } from '@/components/blocks/Hero'
import { Section } from '@/components/blocks/Section'
import { CardGrid } from '@/components/blocks/Cards'
import { ButtonLink } from '@/components/blocks/ButtonLink'
import { Disclaimer } from '@/components/blocks/Disclaimer'
import { Table } from '@/components/legal/Prose'
import { StudentWaitlistForm } from '@/components/StudentWaitlistForm'
import { Reveal } from '@/components/saasta/Reveal'
import { cn } from '@/lib/utils'
import { usePageMeta } from '@/lib/seo'
import { ORG_ID, useSchema, webPageNode } from '@/lib/schema'
import { SITE_URL } from '@/lib/company'
import {
  FOUNDING_PLACES,
  LOCAL_PRICES_CONFIRMED,
  PRICES,
  fmt,
  money,
  type Money,
} from '@/content/prices'
import { READY } from '@/content/site'
import { COUNTRY_PAGES } from '@/content/countryPages'
import { INCLUDED, PLUS_EXTRA } from '@/content/included'
import { Banknote, Coins, Lock, RotateCcw, UsersRound } from 'lucide-react'

const PATH = '/pricing'
const TITLE = 'Pricing: Readiness Assessment from €30 | BloomAbroad'
const DESCRIPTION =
  'One clear price, the same whatever your outcome. Readiness Assessment €30, Plus €65, with local prices in naira, shillings and cedis. First 100 pay less.'
/** "₦49,000 · KSh 4,200 · GH₵ 380", as the brief lists local prices beside the euro price. */
const localLine = (m: Money) => `${fmt.ngn(m)} · ${fmt.kes(m)} · ${fmt.ghs(m)}`

// Brief, Fix 8: the page's opening line, word for word.
const ANSWER = 'One clear price. No hidden fees, and the same price whatever your outcome.'

// Brief, Fix 8: "Good to know", word for word.
const GOOD_TO_KNOW = [
  { icon: UsersRound, title: 'Paying for someone else?', body: "Parents and sponsors can pay on a student's behalf." },
  {
    icon: Lock,
    title: 'Secure payment',
    body: 'We only take payment through our secure checkout on bloomabroad.ie, never by bank transfer to a personal account.',
  },
  {
    icon: Coins,
    title: 'Prices in your currency',
    body: "Local prices are set in advance and reviewed regularly. You'll always see the exact amount before you pay.",
  },
  {
    icon: RotateCcw,
    title: 'Your right to cancel',
    body: "You have 14 days to cancel. If we haven't started your assessment, you'll get a full refund.",
  },
  { icon: Banknote, title: 'Same price, every outcome', body: 'What you pay never depends on your result.' },
]

/** Service entries with a pre-order price in euro. Matches what's on the page. */
function offerNode(name: string, price: Money, description: string) {
  return {
    '@type': 'Service',
    '@id': `${SITE_URL}${PATH}#${name.toLowerCase().replace(/\s+/g, '-')}`,
    name,
    description,
    provider: { '@id': ORG_ID },
    areaServed: ['IE', 'NG', 'KE', 'GH'],
    offers: {
      '@type': 'Offer',
      price: String(price.eur),
      priceCurrency: 'EUR',
      availability: 'https://schema.org/PreOrder',
      availabilityStarts: '2027-01-01',
      url: `${SITE_URL}${PATH}`,
    },
  }
}

export function PricingPage() {
  usePageMeta({ title: TITLE, description: DESCRIPTION, path: PATH })
  useSchema('page', [
    webPageNode(PATH, TITLE, DESCRIPTION),
    offerNode(
      'Readiness Assessment',
      PRICES.assessment,
      'Your full readiness outcome covering application readiness and immigration readiness, reviewed by an experienced consultant, within 5 working days.',
    ),
    offerNode(
      'Readiness Assessment Plus',
      PRICES.plus,
      'Everything in the Readiness Assessment, plus a 30-minute call with a consultant to talk through your outcome.',
    ),
  ])

  return (
    <PageShell>
      <Hero
        centered
        title={
          <>
            Simple, <span className="text-glimmer">transparent</span> pricing
          </>
        }
        answer={ANSWER}
        actions={
          <ButtonLink to="#waitlist" arrow>
            Join the waitlist
          </ButtonLink>
        }
        note="Bookings open January 2027."
      />

      <Section width="wide">
        {/* Brief, Fix 8: each tier shows the euro price with the local prices beside it. */}
        <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
          <Tier
            id="assessment"
            name="Readiness Assessment"
            price={fmt.eur(PRICES.assessment)}
            local={localLine(PRICES.assessment)}
            founding={fmt.all(PRICES.foundingAssessment)}
            features={INCLUDED}
          />
          <Tier
            id="plus"
            name="Readiness Assessment Plus"
            price={fmt.eur(PRICES.plus)}
            local={localLine(PRICES.plus)}
            founding={fmt.all(PRICES.foundingPlus)}
            lead="Everything in the Readiness Assessment, plus:"
            features={PLUS_EXTRA}
            featured
          />
        </div>

        <Reveal>
          <div className="mx-auto mt-10 max-w-4xl rounded-2xl border border-signal/30 bg-signal/10 p-6 text-center">
            <h2 className="text-lg font-bold text-heading">Founding member offer</h2>
            <p className="mt-2 text-base leading-relaxed text-foreground/90">
              The first {FOUNDING_PLACES} people to book from our waitlist pay a founding price:
              Readiness Assessment {fmt.all(PRICES.foundingAssessment)}, Readiness Assessment Plus{' '}
              {fmt.all(PRICES.foundingPlus)}. Bookings open in January 2027.
            </p>
            <div className="mt-5">
              <ButtonLink to="#waitlist">Join the waitlist</ButtonLink>
            </div>
          </div>
        </Reveal>
        <p className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
          {COUNTRY_PAGES.map((c) => (
            <Link
              key={c.slug}
              to={`/${c.slug}`}
              className="font-semibold text-primary underline-offset-4 hover:underline"
            >
              Studying in Ireland from {c.name}? →
            </Link>
          ))}
        </p>
      </Section>

      <Section tone="tint" width="narrow">
        <Table
          head={
            LOCAL_PRICES_CONFIRMED
              ? ['Tier', 'Euro', 'Nigeria', 'Kenya', 'Ghana']
              : ['Tier', 'Euro', 'Nigeria (approx.)', 'Kenya (approx.)', 'Ghana (approx.)']
          }
          rows={(
            [
              ['Readiness Assessment', PRICES.assessment],
              ['Readiness Assessment Plus', PRICES.plus],
              [`Founding price: Assessment (first ${FOUNDING_PLACES})`, PRICES.foundingAssessment],
              [`Founding price: Plus (first ${FOUNDING_PLACES})`, PRICES.foundingPlus],
            ] as [string, Money][]
          ).map(([label, m]) => [
            label,
            money(m, 'eur'),
            money(m, 'ngn'),
            money(m, 'kes'),
            money(m, 'ghs'),
          ])}
        />
        {!LOCAL_PRICES_CONFIRMED && (
          <p className="mt-4 text-sm text-muted-foreground">
            Local prices are approximate. Checkout is in euro, and you'll always see the exact
            amount before you pay.
          </p>
        )}
      </Section>

      <Section id="compare" eyebrow="Compare" width="narrow">
        <Table
          head={['', 'Free Ireland Readiness Checklist', 'Readiness Assessment', 'Readiness Assessment Plus']}
          rows={[
            ['Price', 'Free', money(PRICES.assessment, 'eur'), money(PRICES.plus, 'eur')],
            [
              'What you get',
              'A personalised checklist, on screen and by email',
              'Your full readiness outcome: Ready to Apply, Needs Support, or Not Yet in a Position to Apply',
              'Everything in the Readiness Assessment, plus a 30-minute call with a consultant to talk through your outcome and plan your next steps',
            ],
            ['Score or outcome', 'It gives no score or outcome', 'Clear reasons and personalised next steps', 'Clear reasons and personalised next steps'],
            ['Covers application readiness and immigration readiness', 'A starting point, not an assessment', 'Yes', 'Yes'],
            ['Reviewed by an experienced consultant', '–', 'Yes', 'Yes'],
            ['Summary for parents or sponsors', '–', 'A summary you can share with parents or sponsors', 'A summary you can share with parents or sponsors'],
            ['Timing', '2 minutes', 'Your outcome within 5 working days', 'Your outcome within 5 working days'],
          ]}
        />
      </Section>

      <Section title="Good to know">
        <CardGrid items={GOOD_TO_KNOW} cols={2} />
        <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <Link to="/terms" className="font-semibold text-primary underline-offset-4 hover:underline">
            See our Terms →
          </Link>
          {READY.verify && (
            <Link to="/verify" className="font-semibold text-primary underline-offset-4 hover:underline">
              How to verify it's really us →
            </Link>
          )}
          {READY.checklist && (
            <Link to="/checklist" className="font-semibold text-primary underline-offset-4 hover:underline">
              Not sure yet? Start with our free Ireland Readiness Checklist →
            </Link>
          )}
        </p>
      </Section>

      <Disclaimer variant="standard" />

      <StudentWaitlistForm />
    </PageShell>
  )
}

function Tier({
  id,
  name,
  price,
  local,
  founding,
  lead,
  features,
  featured = false,
}: {
  id: 'assessment' | 'plus'
  name: string
  price: string
  /** The local prices, as the brief lists them: "₦49,000 · KSh 4,200 · GH₵ 380". */
  local: string
  founding: string
  lead?: string
  features: string[]
  featured?: boolean
}) {
  return (
    <Reveal className="h-full">
      <div
        className={cn(
          'flex h-full flex-col rounded-2xl border bg-card p-7',
          featured ? 'border-signal/40 ring-2 ring-signal/30' : 'border-border',
        )}
      >
        <h2 className="text-lg font-bold text-heading">{name}</h2>
        <p className="mt-4 text-4xl font-extrabold tracking-tight text-heading">{price}</p>
        <p className="mt-1 text-base font-medium text-muted-foreground">{local}</p>
        <p className="mt-3 inline-flex w-fit rounded-full bg-signal/15 px-3 py-1 text-sm font-medium text-signal">
          Founding price {founding}
        </p>
        {lead && <p className="mt-6 text-sm font-semibold text-heading">{lead}</p>}
        <ul className={cn('space-y-3 text-base leading-relaxed text-foreground/90', lead ? 'mt-3' : 'mt-6')}>
          {features.map((f) => (
            <li key={f} className="flex gap-3">
              <Check className="mt-1 h-4 w-4 shrink-0 text-signal" aria-hidden />
              {f}
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-7">
          {/* From January, once the checkout is live, the buttons become "Start my assessment". */}
          <ButtonLink
            to={READY.checkout ? `/checkout?tier=${id}` : '#waitlist'}
            variant={featured ? 'primary' : 'secondary'}
          >
            {READY.checkout ? 'Start my assessment' : 'Join the waitlist'}
          </ButtonLink>
        </div>
      </div>
    </Reveal>
  )
}
