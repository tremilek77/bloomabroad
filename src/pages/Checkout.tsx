import { useSearchParams } from 'react-router-dom'
import { Check, CircleAlert } from 'lucide-react'
import { PageShell } from '@/components/PageShell'
import { Section } from '@/components/blocks/Section'
import { ButtonLink } from '@/components/blocks/ButtonLink'
import { CheckoutForm } from '@/components/checkout/CheckoutForm'
import { usePageMeta } from '@/lib/seo'
import { COMPANY } from '@/lib/company'
import { READY } from '@/content/site'
import { ASSESSMENT_URL } from '@/content/checkout'

/*
 * The Stripe checkout (brief, Fix 8). Four routes share this file:
 *
 *   /checkout                 the real checkout; shows "bookings open January 2027" until
 *                             READY.checkout is true (see content/site.ts)
 *   /checkout/success         where Stripe sends the buyer after paying
 *   /review/checkout          the same page as a demo for the client: no payment, nothing saved
 *   /review/checkout/success  the page after payment, as a demo
 *
 * None of them is indexed or in the sitemap. Setup steps: docs/stripe-setup.md.
 */

const noindex = (path: string, title: string) => ({
  title: `${title} | BloomAbroad`,
  description: 'Secure checkout for the BloomAbroad readiness assessment.',
  path,
  noindex: true,
})

function DemoBanner() {
  return (
    <p className="mx-auto mb-10 flex max-w-2xl gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-left text-sm text-foreground">
      <CircleAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" aria-hidden />
      <span>
        This is a demo for review. It looks and works like the live checkout, but no payment is
        taken, nothing is saved and no email is sent. The live checkout stays switched off until
        Stripe is connected.
      </span>
    </p>
  )
}

function Closed() {
  return (
    <div className="mx-auto max-w-xl text-center">
      <h2 className="text-2xl font-bold text-heading">Bookings open in January 2027</h2>
      <p className="mt-3 text-base leading-relaxed text-muted-foreground">
        Join the waitlist and you'll hear from us first when bookings open. The first 100 people
        from the waitlist pay a founding price.
      </p>
      <div className="mt-6">
        <ButtonLink to="/pricing#waitlist" arrow>
          Join the waitlist
        </ButtonLink>
      </div>
    </div>
  )
}

function CheckoutShell({ demo }: { demo: boolean }) {
  const [params] = useSearchParams()
  const open = demo || READY.checkout
  return (
    <PageShell>
      <Section title={open ? 'Start your assessment' : undefined} width="narrow">
        {demo && <DemoBanner />}
        {!open ? (
          <Closed />
        ) : (
          <>
            {params.get('cancelled') && (
              <p role="status" className="mx-auto mb-8 max-w-2xl rounded-xl border border-border bg-secondary/40 p-4 text-sm text-foreground">
                Your payment was cancelled and you haven't been charged. You can pick up where you
                left off below.
              </p>
            )}
            <CheckoutForm demo={demo} initialTier={params.get('tier')} />
          </>
        )}
      </Section>
    </PageShell>
  )
}

export function CheckoutPage() {
  usePageMeta(noindex('/checkout', 'Checkout'))
  return <CheckoutShell demo={false} />
}

export function CheckoutDemoPage() {
  usePageMeta(noindex('/review/checkout', 'Checkout demo'))
  return <CheckoutShell demo />
}

function Success({ demo }: { demo: boolean }) {
  return (
    <PageShell>
      <Section width="narrow">
        {demo && <DemoBanner />}
        <div role="status" className="mx-auto flex max-w-xl flex-col items-center gap-4 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-signal text-signal-foreground">
            <Check className="h-6 w-6" strokeWidth={3} />
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-heading md:text-4xl">
            Payment received
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            Thank you. We've emailed your receipt, with the link to start your assessment. If it
            hasn't arrived in a few minutes, check your spam folder or email{' '}
            <a href={`mailto:${COMPANY.helloEmail}`} className="font-medium text-primary underline underline-offset-4">
              {COMPANY.helloEmail}
            </a>
            .
          </p>
          <p className="text-base leading-relaxed text-muted-foreground">
            Your outcome arrives within 5 working days of a complete set of answers and documents.
          </p>
          <div className="mt-2">
            <a
              href={ASSESSMENT_URL}
              className="btn-sheen inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-base font-semibold text-primary-foreground"
            >
              <span className="relative z-[2]">Start my assessment</span>
            </a>
          </div>
        </div>
      </Section>
    </PageShell>
  )
}

export function CheckoutSuccessPage() {
  usePageMeta(noindex('/checkout/success', 'Payment received'))
  return <Success demo={false} />
}

export function CheckoutDemoSuccessPage() {
  usePageMeta(noindex('/review/checkout/success', 'Payment received (demo)'))
  return <Success demo />
}
