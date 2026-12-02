import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Check, Loader2, Lock } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  CHECKOUT_MESSAGES,
  startCheckout,
  type CheckoutError,
} from '@/lib/checkout'
import { CURRENCIES, LOCAL_PRICES_CONFIRMED, money, type CurrencyId } from '@/content/prices'
import { START_NOW_CONSENT, TIERS, tierById, type TierId } from '@/content/checkout'
import { Field, Select, inputCls } from '@/components/form/fields'

/**
 * The checkout form (brief, Fix 8). Collects who is buying and for whom, which assessment, the
 * currency, an optional founding code and the required, never pre-ticked "Start my assessment
 * now" box. Nothing here sets a price: the server (create-checkout-session) works that out
 * from the same shared file, then Stripe's own page takes the payment. No card details are ever
 * typed on this site.
 *
 * `demo` shows the whole flow without calling the server or Stripe, for the client to review.
 */

const schema = z
  .object({
    tier: z.enum(['assessment', 'plus']),
    currency: z.enum(['eur', 'ngn', 'kes', 'ghs']),
    payingFor: z.enum(['myself', 'someone_else']),
    name: z.string().trim().min(1, 'Please enter your name'),
    email: z.email('Enter a valid email address'),
    studentName: z.string().trim().optional(),
    studentEmail: z.string().trim().optional(),
    foundingCode: z.string().trim().optional(),
    consent: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (v.payingFor === 'someone_else') {
      if (!v.studentName) {
        ctx.addIssue({ code: 'custom', path: ['studentName'], message: "Please enter the student's name" })
      }
      if (v.studentEmail && !z.email().safeParse(v.studentEmail).success) {
        ctx.addIssue({ code: 'custom', path: ['studentEmail'], message: 'Enter a valid email address, or leave this blank' })
      }
    }
    if (!v.consent) {
      ctx.addIssue({ code: 'custom', path: ['consent'], message: 'Please tick the box to continue' })
    }
  })
type FormValues = z.infer<typeof schema>

export function CheckoutForm({
  demo = false,
  initialTier,
}: {
  demo?: boolean
  initialTier?: string | null
}) {
  const [error, setError] = useState<CheckoutError | null>(null)
  const [placed, setPlaced] = useState<FormValues | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      tier: tierById(initialTier ?? null).id,
      currency: 'eur',
      payingFor: 'myself',
      name: '',
      email: '',
      studentName: '',
      studentEmail: '',
      foundingCode: '',
      consent: false, // required, and never pre-ticked
    },
  })

  const tier = tierById(watch('tier'))
  const currency = watch('currency') as CurrencyId
  const forSomeone = watch('payingFor') === 'someone_else'
  const hasCode = Boolean(watch('foundingCode')?.trim())

  async function onSubmit(v: FormValues) {
    setError(null)
    if (demo) {
      setPlaced(v)
      return
    }
    const res = await startCheckout({
      tier: v.tier as TierId,
      currency: v.currency as CurrencyId,
      name: v.name,
      email: v.email,
      payingFor: v.payingFor,
      studentName: v.studentName ?? '',
      studentEmail: v.studentEmail ?? '',
      foundingCode: v.foundingCode ?? '',
      consent: true,
      consentText: START_NOW_CONSENT,
    })
    if (!res.ok) {
      setError(res.error)
      return
    }
    // Only ever hand the buyer to Stripe's own page.
    if (new URL(res.url).hostname !== 'checkout.stripe.com') {
      setError('error')
      return
    }
    window.location.assign(res.url)
  }

  if (placed) return <DemoHandoff order={placed} onBack={() => setPlaced(null)} />

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mx-auto max-w-2xl space-y-8 text-left">
      <fieldset>
        <legend className="mb-3 text-sm font-semibold text-heading">Choose your assessment</legend>
        <div className="grid gap-3 md:grid-cols-2">
          {TIERS.map((t) => (
            <label
              key={t.id}
              className={cn(
                'flex cursor-pointer flex-col rounded-2xl border bg-card p-5 transition-colors',
                tier.id === t.id ? 'border-primary ring-2 ring-primary/30' : 'border-border hover:border-primary/50',
              )}
            >
              <span className="flex items-start justify-between gap-3">
                <span className="text-base font-bold text-heading">{t.name}</span>
                <input
                  type="radio"
                  value={t.id}
                  className="mt-1 h-4 w-4 shrink-0 accent-[var(--primary)]"
                  {...register('tier')}
                />
              </span>
              <span className="mt-2 text-2xl font-extrabold text-heading">{money(t.price, currency)}</span>
              <span className="mt-1 text-sm text-muted-foreground">
                Founding price {money(t.founding, currency)}
              </span>
              <ul className="mt-4 space-y-2 text-sm leading-relaxed text-foreground/90">
                {t.summary.map((s) => (
                  <li key={s} className="flex gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-signal" aria-hidden />
                    {s}
                  </li>
                ))}
              </ul>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="space-y-5">
        <Field
          label="Currency"
          htmlFor="currency"
          hint={
            LOCAL_PRICES_CONFIRMED
              ? "You'll see the exact amount on the payment page before you pay."
              : 'Checkout is in euro.'
          }
        >
          <Select id="currency" {...register('currency')}>
            {CURRENCIES.filter((c) => LOCAL_PRICES_CONFIRMED || c.id === 'eur').map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </Select>
        </Field>

        <fieldset>
          <legend className="mb-2 block text-sm font-medium text-foreground">Who is the assessment for?</legend>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ['myself', 'Me'],
                ['someone_else', "Someone I'm paying for"],
              ] as const
            ).map(([value, label]) => (
              <label
                key={value}
                className={cn(
                  'flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-3 text-sm font-medium transition-colors',
                  (forSomeone ? 'someone_else' : 'myself') === value
                    ? 'border-primary bg-primary/10 text-heading'
                    : 'border-input bg-card text-foreground hover:border-primary/50',
                )}
              >
                <input
                  type="radio"
                  value={value}
                  className="h-4 w-4 shrink-0 accent-[var(--primary)]"
                  {...register('payingFor')}
                />
                {label}
              </label>
            ))}
          </div>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Parents and sponsors can pay on a student's behalf.
          </p>
        </fieldset>

        <Field label="Your name" htmlFor="name" error={errors.name?.message}>
          <input
            id="name"
            type="text"
            autoComplete="name"
            aria-invalid={!!errors.name}
            className={inputCls(!!errors.name)}
            {...register('name')}
          />
        </Field>
        <Field
          label="Your email"
          htmlFor="email"
          hint="Your receipt and the link to start the assessment go here."
          error={errors.email?.message}
        >
          <input
            id="email"
            type="email"
            autoComplete="email"
            aria-invalid={!!errors.email}
            className={inputCls(!!errors.email)}
            {...register('email')}
          />
        </Field>

        {forSomeone && (
          <>
            <Field label="Student's name" htmlFor="studentName" error={errors.studentName?.message}>
              <input
                id="studentName"
                type="text"
                aria-invalid={!!errors.studentName}
                className={inputCls(!!errors.studentName)}
                {...register('studentName')}
              />
            </Field>
            <Field
              label="Student's email (optional)"
              htmlFor="studentEmail"
              error={errors.studentEmail?.message}
            >
              <input
                id="studentEmail"
                type="email"
                aria-invalid={!!errors.studentEmail}
                className={inputCls(!!errors.studentEmail)}
                {...register('studentEmail')}
              />
            </Field>
          </>
        )}

        <Field
          label="Founding code (optional)"
          htmlFor="foundingCode"
          hint="For the first 100 people from our waitlist. We check it when you continue."
        >
          <input
            id="foundingCode"
            type="text"
            autoComplete="off"
            autoCapitalize="characters"
            className={inputCls(false)}
            {...register('foundingCode')}
          />
        </Field>
      </div>

      <div className="rounded-2xl border border-border bg-secondary/40 p-5">
        <p className="text-sm font-semibold text-heading">{tier.name}</p>
        <p className="mt-1 text-3xl font-extrabold text-heading">
          {money(hasCode ? tier.founding : tier.price, currency)}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {hasCode
            ? 'Founding price, if your code is valid. The price is the same whatever your outcome.'
            : 'The price is the same whatever your outcome.'}
        </p>
      </div>

      <div>
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-foreground">
          <input
            type="checkbox"
            aria-invalid={!!errors.consent}
            className="mt-1 h-4 w-4 shrink-0 accent-[var(--primary)]"
            {...register('consent')}
          />
          <span>{START_NOW_CONSENT}</span>
        </label>
        {errors.consent && (
          <p className="mt-1.5 text-sm text-destructive" role="alert">
            {errors.consent.message}
          </p>
        )}
        <p className="mt-3 text-sm text-muted-foreground">
          See our{' '}
          <Link to="/terms" className="font-medium text-primary underline underline-offset-4">
            Terms of Service
          </Link>{' '}
          for how cancellation works.
        </p>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="btn-sheen inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 text-base font-semibold text-primary-foreground shadow-sm disabled:cursor-not-allowed disabled:opacity-70"
      >
        <span className="relative z-[2] inline-flex items-center gap-2">
          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Lock className="h-4 w-4" aria-hidden />}
          Continue to secure payment
        </span>
      </button>
      {error && (
        <p className="text-center text-sm text-destructive" role="alert">
          {CHECKOUT_MESSAGES[error]}
        </p>
      )}
      <p className="text-center text-sm text-muted-foreground">
        You pay on Stripe's secure page. We never see or store your card details.
      </p>
    </form>
  )
}

/** The demo's stand-in for Stripe's page. */
function DemoHandoff({ order, onBack }: { order: FormValues; onBack: () => void }) {
  const tier = tierById(order.tier)
  const cur = order.currency as CurrencyId
  const price = order.foundingCode?.trim() ? tier.founding : tier.price
  // The form is replaced by this shorter panel, so bring it back into view.
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [])
  return (
    <div ref={ref} role="status" className="scroll-mt-28 mx-auto max-w-xl rounded-2xl border border-dashed border-amber-500/60 bg-amber-500/10 p-8 text-left">
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-amber-600 dark:text-amber-400">Demo only</p>
      <h2 className="mt-2 text-2xl font-bold text-heading">Stripe's secure payment page opens here</h2>
      <p className="mt-3 text-base leading-relaxed text-foreground/90">
        On the live site, this is where the buyer is taken to Stripe to pay. No payment has been
        taken and nothing was saved.
      </p>
      <dl className="mt-5 space-y-2 text-sm">
        <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Assessment</dt><dd className="font-medium text-heading">{tier.name}</dd></div>
        <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Amount</dt><dd className="font-medium text-heading">{money(price, cur)}</dd></div>
        <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Receipt to</dt><dd className="font-medium text-heading">{order.email}</dd></div>
        {order.payingFor === 'someone_else' && (
          <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Paying for</dt><dd className="font-medium text-heading">{order.studentName}</dd></div>
        )}
      </dl>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          to="/review/checkout/success"
          className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
        >
          See the page after payment
        </Link>
        <button
          type="button"
          onClick={onBack}
          className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-foreground"
        >
          Back to the form
        </button>
      </div>
    </div>
  )
}
