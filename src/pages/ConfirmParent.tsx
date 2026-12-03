import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Check, Loader2, TriangleAlert, UserCheck, UsersRound } from 'lucide-react'
import { usePageMeta } from '@/lib/seo'
import { COMPANY } from '@/lib/company'
import { OTHER_COUNTRY } from '@/lib/countries'
import {
  confirmParent,
  guardianHandle,
  guardianLookup,
  type GuardianLookup,
} from '@/lib/waitlist'
import { GUARDIAN_CONSENT_TEXT } from '@/content/formOptions'
import { CountryOptions, Field, Select, inputCls } from '@/components/form/fields'
import { PageShell, linkCls } from '@/components/legal/Prose'
import { cn } from '@/lib/utils'

/**
 * Where a parent or guardian lands from the link in the email we send when an
 * under-18 student joins the waitlist. They choose one of two things:
 *
 *   1. Approve: BloomAbroad may contact their child or ward.
 *   2. Handle it: they sign up themselves and take their child through the
 *      enrolment readiness assessment. We do not contact the child.
 *
 * Nothing is recorded when the page loads. Some email security tools open every
 * link in a message, and that must never count as a guardian's choice, so each
 * option needs a deliberate click.
 */

const schema = z.object({
  name: z.string().trim().min(1, 'Please enter your name'),
  whatsapp: z
    .string()
    .trim()
    .refine((v) => !v || /^[+()\d\s-]{6,20}$/.test(v), 'Enter a valid phone number, or leave this blank'),
  country: z.string().min(1, 'Please choose your country'),
  countryOther: z.string().trim().optional(),
  consent: z.boolean().refine((v) => v, 'Please tick the box to continue'),
})
type FormValues = z.infer<typeof schema>

type Done = 'approved' | 'handled' | 'already' | 'invalid' | 'error'

export function ConfirmParentPage() {
  usePageMeta({
    title: 'Parent or guardian choice | BloomAbroad',
    description: 'Parent or guardian choice for a young person on the BloomAbroad waitlist.',
    path: '/confirm',
    noindex: true,
  })

  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  const wantsHandle = params.get('choice') === 'handle'

  const [lookup, setLookup] = useState<GuardianLookup | null>(token ? null : { status: 'invalid' })
  const [mode, setMode] = useState<'choose' | 'handle'>(wantsHandle ? 'handle' : 'choose')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState<Done | null>(null)

  useEffect(() => {
    if (!token) return
    let live = true
    guardianLookup(token).then((r) => live && setLookup(r))
    return () => {
      live = false
    }
  }, [token])

  const firstName = lookup && 'firstName' in lookup && lookup.firstName ? lookup.firstName : 'Your child'

  async function approve() {
    setBusy(true)
    const r = await confirmParent(token)
    setBusy(false)
    setDone(r === 'confirmed' ? 'approved' : r)
  }

  return (
    <PageShell>
      <div className="mx-auto max-w-2xl px-6 py-20 text-center md:py-28">
        {done ? (
          <Outcome done={done} firstName={firstName} />
        ) : !lookup ? (
          <p role="status" className="flex items-center justify-center gap-2 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> One moment
          </p>
        ) : lookup.status === 'invalid' || lookup.status === 'error' ? (
          <Outcome done={lookup.status} firstName={firstName} />
        ) : lookup.status === 'approved' || lookup.status === 'handled' ? (
          <Outcome done="already" firstName={firstName} handled={lookup.status === 'handled'} />
        ) : (
          <>
            <h1 className="text-3xl font-extrabold tracking-tight text-heading md:text-4xl">
              {firstName} has joined the BloomAbroad waitlist
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
              {firstName} is under 18 and gave us your email address as their parent or guardian.
              We won't contact them until you choose. Pick whichever suits you.
            </p>

            <div className="mt-10 grid gap-5 text-left md:grid-cols-2">
              <OptionCard
                icon={UserCheck}
                title={`Approve us contacting ${firstName}`}
                body={`We'll email ${firstName} about the waitlist and let them know when we launch in early 2027.`}
                active={mode === 'choose'}
              >
                <button
                  type="button"
                  onClick={approve}
                  disabled={busy}
                  className="btn-sheen mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-base font-semibold text-primary-foreground shadow-sm disabled:opacity-70"
                >
                  <span className="relative z-[2] inline-flex items-center gap-2">
                    {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
                    Approve
                  </span>
                </button>
              </OptionCard>

              <OptionCard
                icon={UsersRound}
                title="Sign up and handle it yourself"
                body={`You join the waitlist as ${firstName}'s parent or guardian and take them through the enrolment readiness assessment. We won't contact ${firstName}.`}
                active={mode === 'handle'}
              >
                <button
                  type="button"
                  aria-expanded={mode === 'handle'}
                  aria-controls="guardian-details"
                  onClick={() => {
                    setMode('handle')
                    // The form sits below the cards, so bring it into view.
                    window.setTimeout(
                      () =>
                        document
                          .getElementById('guardian-details')
                          ?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
                      50,
                    )
                  }}
                  className="btn-sheen mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-base font-semibold text-primary-foreground shadow-sm"
                >
                  <span className="relative z-[2]">Sign up and handle it</span>
                </button>
              </OptionCard>
            </div>

            {mode === 'handle' && (
              <HandleForm
                token={token}
                firstName={firstName}
                onDone={setDone}
                onBack={() => setMode('choose')}
              />
            )}

            <p className="mx-auto mt-8 max-w-xl text-sm leading-relaxed text-muted-foreground">
              If you don't recognise this, or you'd rather {firstName} wasn't on the waitlist, close
              this page and we won't contact them. To have their details removed, email{' '}
              <a href={`mailto:${COMPANY.privacyEmail}`} className={linkCls}>
                {COMPANY.privacyEmail}
              </a>
              .
            </p>
          </>
        )}

        <p className="mt-10 text-sm">
          <Link to="/" className={linkCls}>
            Back to BloomAbroad
          </Link>
        </p>
      </div>
    </PageShell>
  )
}

function OptionCard({
  icon: Icon,
  title,
  body,
  active,
  children,
}: {
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
  title: string
  body: string
  active: boolean
  children?: React.ReactNode
}) {
  return (
    <div
      className={cn(
        'flex flex-col rounded-2xl border bg-card p-6 transition-colors',
        active ? 'border-primary/60' : 'border-border',
      )}
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-signal">
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <h2 className="mt-4 text-lg font-bold text-heading">{title}</h2>
      <p className="mt-2 flex-1 text-base leading-relaxed text-muted-foreground">{body}</p>
      {children}
    </div>
  )
}

function HandleForm({
  token,
  firstName,
  onDone,
  onBack,
}: {
  token: string
  firstName: string
  onDone: (d: Done) => void
  onBack: () => void
}) {
  const [error, setError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', whatsapp: '', country: '', countryOther: '', consent: false },
  })
  const country = watch('country')
  const [before, after = ''] = GUARDIAN_CONSENT_TEXT.split('Privacy Notice')

  async function onSubmit(v: FormValues) {
    setError(null)
    if (v.country === OTHER_COUNTRY && !v.countryOther?.trim()) {
      setError('Please tell us which country.')
      return
    }
    const r = await guardianHandle(token, {
      name: v.name,
      whatsapp: v.whatsapp,
      country: v.country === OTHER_COUNTRY ? (v.countryOther ?? '') : v.country,
      consentText: GUARDIAN_CONSENT_TEXT,
    })
    if (r === 'handled') onDone('handled')
    else if (r === 'already' || r === 'invalid') onDone(r)
    else setError("Sorry, we couldn't save that. Please check your details and try again.")
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      id="guardian-details"
      className="mx-auto mt-8 max-w-md scroll-mt-24 space-y-5 rounded-2xl border border-border bg-card p-6 text-left"
    >
      <h2 className="text-lg font-bold text-heading">Your details</h2>
      <p className="text-sm leading-relaxed text-muted-foreground">
        These are yours, not {firstName}'s. We'll write to you at the address this email came to, and take{' '}
        {firstName} through the assessment with you.
      </p>

      <Field label="Your name" htmlFor="g-name" error={errors.name?.message}>
        <input
          id="g-name"
          type="text"
          autoComplete="name"
          aria-invalid={!!errors.name}
          className={inputCls(!!errors.name)}
          {...register('name')}
        />
      </Field>
      <Field
        label="WhatsApp number (optional)"
        htmlFor="g-whatsapp"
        hint="For launch updates only"
        error={errors.whatsapp?.message}
      >
        <input
          id="g-whatsapp"
          type="tel"
          autoComplete="tel"
          aria-invalid={!!errors.whatsapp}
          className={inputCls(!!errors.whatsapp)}
          {...register('whatsapp')}
        />
      </Field>
      <Field label="Country you live in" htmlFor="g-country" error={errors.country?.message}>
        <Select id="g-country" invalid={!!errors.country} {...register('country')}>
          <CountryOptions />
        </Select>
      </Field>
      {country === OTHER_COUNTRY && (
        <Field label="Please tell us which country" htmlFor="g-country-other">
          <input id="g-country-other" type="text" className={inputCls(false)} {...register('countryOther')} />
        </Field>
      )}

      <div>
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-foreground">
          <input
            type="checkbox"
            aria-invalid={!!errors.consent}
            className="mt-1 h-4 w-4 shrink-0 accent-[var(--primary)]"
            {...register('consent')}
          />
          <span>
            {before}
            <a
              href="/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary underline underline-offset-4"
            >
              Privacy Notice
            </a>
            {after}
          </span>
        </label>
        {errors.consent && (
          <p className="mt-1.5 text-sm text-destructive" role="alert">
            {errors.consent.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="btn-sheen inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-base font-semibold text-primary-foreground shadow-sm disabled:cursor-not-allowed disabled:opacity-70"
      >
        <span className="relative z-[2] inline-flex items-center gap-2">
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          Sign up and handle it myself
        </span>
      </button>
      {error && (
        <p className="text-center text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
      <button type="button" onClick={onBack} className={`${linkCls} block w-full text-center text-sm`}>
        Go back
      </button>
    </form>
  )
}

function Outcome({
  done,
  firstName,
  handled,
}: {
  done: Done | 'error'
  firstName: string
  handled?: boolean
}) {
  const privacy = (
    <>
      You can ask us to remove their details at any time by emailing{' '}
      <a href={`mailto:${COMPANY.privacyEmail}`} className={linkCls}>
        {COMPANY.privacyEmail}
      </a>
      .
    </>
  )
  if (done === 'approved')
    return (
      <Result ok title="Thanks, that's approved">
        We'll be in touch with {firstName} before launch in early 2027. {privacy}
      </Result>
    )
  if (done === 'handled')
    return (
      <Result ok title="You're signed up">
        We'll email you at the address you gave. We won't contact {firstName}. You'll hear from us
        before launch in early 2027, and we'll take you through the assessment then. {privacy}
      </Result>
    )
  if (done === 'already')
    return (
      <Result ok title="This has already been answered">
        {handled
          ? `A parent or guardian has already signed up to handle ${firstName}'s assessment, so there's nothing more to do.`
          : "This link has already been used, so there's nothing more to do."}{' '}
        {privacy}
      </Result>
    )
  if (done === 'invalid')
    return (
      <Result title="This link isn't valid">
        It may be incomplete or out of date. Please email{' '}
        <a href={`mailto:${COMPANY.helloEmail}`} className={linkCls}>
          {COMPANY.helloEmail}
        </a>{' '}
        and we'll help.
      </Result>
    )
  return (
    <Result title="Something went wrong">
      We couldn't record your choice. Please try the link again in a moment, or email{' '}
      <a href={`mailto:${COMPANY.helloEmail}`} className={linkCls}>
        {COMPANY.helloEmail}
      </a>
      .
    </Result>
  )
}

function Result({
  ok,
  title,
  children,
}: {
  ok?: boolean
  title: string
  children: React.ReactNode
}) {
  return (
    <div role="status" className="flex flex-col items-center gap-4">
      <span
        className={
          ok
            ? 'flex h-12 w-12 items-center justify-center rounded-full bg-signal text-signal-foreground'
            : 'flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-muted-foreground'
        }
      >
        {ok ? <Check className="h-6 w-6" strokeWidth={3} /> : <TriangleAlert className="h-6 w-6" />}
      </span>
      <h1 className="text-3xl font-extrabold tracking-tight text-heading md:text-4xl">{title}</h1>
      <p className="text-base leading-relaxed text-muted-foreground">{children}</p>
    </div>
  )
}
