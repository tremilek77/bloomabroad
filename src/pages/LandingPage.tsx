import { Navigate, useSearchParams, Link } from 'react-router-dom'
import { Building2, GraduationCap, UsersRound } from 'lucide-react'
import { PageShell } from '@/components/PageShell'
import { Hero } from '@/components/blocks/Hero'
import { ButtonLink } from '@/components/blocks/ButtonLink'
import { TrustStrip } from '@/components/blocks/TrustStrip'
import { Disclaimer } from '@/components/blocks/Disclaimer'
import { Section } from '@/components/blocks/Section'
import { IconList } from '@/components/blocks/IconList'
import { FaqAccordion } from '@/components/blocks/FaqAccordion'
import { AudienceSplit } from '@/components/AudienceSplit'
import { Reveal } from '@/components/saasta/Reveal'
import { usePageMeta } from '@/lib/seo'
import { faqNode, useSchema, webPageNode } from '@/lib/schema'
import {
  ENROLMENT_READINESS_GOALS,
  PARENT_FAQS,
  STUDENT_FAQS,
  type Faq,
} from '@/content/faqs'
import { STUDENT_STEPS, UNIVERSITY_STEPS } from '@/content/steps'
import { COMPONENTS, ER_WHAT } from '@/content/clientDocs'
import { FOUNDER, READY } from '@/content/site'

/*
 * Homepage (brief, Fix 6a, page 14). The hero, trust strip, "What is enrolment
 * readiness?", founder line and waitlist are the brief's text word for word. The
 * definition and its three goals come from the client's FAQ documents.
 *
 * The other sections are kept at the developer's request and use only sentences
 * from the client's documents. Source for each is noted beside it.
 */

const TITLE = 'Study in Ireland: Enrolment Readiness Check | BloomAbroad'
const DESCRIPTION =
  'BloomAbroad checks enrolment readiness for studying in Ireland, so students know where they stand before they apply. An Irish company based in Cork, Ireland.'

// Brief, Fix 6a: trust strip.
const TRUST = [
  { value: '10+ years of real application and outcome data' },
  { value: 'Expert-reviewed results' },
  { value: 'Independent: not an agent, no commission' },
  { value: 'An Irish company based in Cork' },
]

// Brief, Fix 6b and 6c hero lines, and Fix 6b "For parents and sponsors".
const WHO = [
  {
    icon: GraduationCap,
    title: 'Students',
    body: 'Know where you stand before you apply.',
    to: '/students',
    cta: "I'm a student or parent",
  },
  {
    icon: UsersRound,
    title: 'Parents and sponsors',
    body: "You're investing in their future. We help you see the full picture first.",
    to: '/students#parents',
    cta: 'For parents and sponsors',
  },
  {
    icon: Building2,
    title: 'Universities and colleges',
    body: 'Enrolment readiness screening for international applications.',
    to: '/universities',
    cta: 'I represent a university',
  },
]

// Brief, Fix 3b Terms "The short version" and section 3 "What BloomAbroad is not".
const WE_ARE = [
  'BloomAbroad gives you an independent view of how ready you are to apply to study in Ireland, reviewed by an experienced consultant.',
  'It covers application readiness and immigration readiness.',
  "You'll see the full price before you pay. The price is the same whatever your outcome.",
]

const WE_ARE_NOT = [
  "Not a guarantee. Universities make admission decisions and Ireland's immigration authorities make visa and immigration decisions.",
  'Not legal or immigration advice.',
  "Not an agent. We don't apply to universities for you, we don't refer you to any institution, and we take no commission from anyone.",
  'Not a financial service. We don\'t prepare, source or advise on financial documents.',
]

/** Four of the brief's FAQs (Fix 10), picked by question. */
const pick = (list: Faq[], q: string) => list.find((f) => f.q === q)
const FAQS: Faq[] = [
  pick(STUDENT_FAQS, 'What is BloomAbroad?'),
  pick(STUDENT_FAQS, 'Are you an agent? Will you apply for me?'),
  pick(STUDENT_FAQS, "Does a good outcome mean I'll get in?"),
  pick(PARENT_FAQS, 'How do I know BloomAbroad is genuine?'),
].filter((f): f is Faq => Boolean(f))

/** The front door: says what BloomAbroad is and sends each visitor to their page. */
export function LandingPage() {
  usePageMeta({ title: TITLE, description: DESCRIPTION, path: '/' })
  useSchema('page', [webPageNode('/', TITLE, DESCRIPTION), faqNode('/', FAQS)])

  // Old deep links such as /?audience=students now live on their own pages.
  const [params] = useSearchParams()
  const legacy = params.get('audience')
  if (legacy === 'students') return <Navigate to="/students" replace />
  if (legacy === 'universities') return <Navigate to="/universities" replace />

  return (
    <PageShell>
      <Hero
        centered
        title={
          <>
            The right student, in <span className="text-glimmer">the right place</span>
          </>
        }
        answer="BloomAbroad checks enrolment readiness for studying in Ireland, so students know where they stand before they apply, and universities know which applications are ready to progress."
        actions={
          <>
            <ButtonLink to="/students" arrow>
              I'm a student or parent
            </ButtonLink>
            <ButtonLink to="/universities" variant="secondary" arrow>
              I represent a university
            </ButtonLink>
          </>
        }
      />

      <TrustStrip items={TRUST} />
      <Disclaimer variant="short" />

      <Section
        id="what-is-enrolment-readiness"
        eyebrow="Enrolment readiness"
        title="What is enrolment readiness?"
        lead="Meeting the entry requirements is only the start. Enrolment readiness looks at the whole picture, including your application and your immigration readiness, so gaps are spotted before they cost time and money."
      >
        {/* The client's definition, word for word ("FAQs for Students"). */}
        <p className="max-w-3xl text-[18px] leading-relaxed text-foreground/90">{ER_WHAT[0]}</p>
        <ol className="mt-6 grid gap-5 md:grid-cols-3">
          {ENROLMENT_READINESS_GOALS.map((g, i) => (
            <li key={g}>
              <Reveal delay={i * 0.07} className="h-full">
                <div className="card-interactive flex h-full items-center gap-4 rounded-2xl border border-border bg-card p-6">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-bold text-signal">
                    {i + 1}
                  </span>
                  <h3 className="text-lg font-bold text-heading">{g}</h3>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
        {/* Its two components, defined in the client's words. */}
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {COMPONENTS.map((c, i) => (
            <Reveal key={c.name} delay={i * 0.07} className="h-full">
              <div className="h-full rounded-2xl border border-border bg-card p-6">
                <h3 className="text-lg font-bold text-heading">{c.name}</h3>
                <p className="mt-2 text-base leading-relaxed text-muted-foreground">{c.def}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-foreground/90">
          Both are assessed together, because strength in one does not offset weakness in the other.
        </p>
        <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
          <Link to="/students#how" className="text-primary underline-offset-4 hover:underline">
            How it works →
          </Link>
          <Link to="/enrolment-readiness" className="text-primary underline-offset-4 hover:underline">
            More on enrolment readiness →
          </Link>
        </p>
      </Section>

      <Section tone="tint" eyebrow="Who it's for">
        <ul className="grid gap-5 md:grid-cols-3">
          {WHO.map((w, i) => (
            <li key={w.title}>
              <Reveal delay={i * 0.07} className="h-full">
                <Link
                  to={w.to}
                  className="card-interactive flex h-full flex-col rounded-2xl border border-border bg-card p-6"
                >
                  <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-signal">
                    <w.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <h3 className="text-base font-bold text-heading">{w.title}</h3>
                  <p className="mt-2 text-base leading-relaxed text-muted-foreground">{w.body}</p>
                  <span className="mt-auto pt-4 text-sm font-semibold text-primary">{w.cta} →</span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </Section>

      <Section eyebrow="How it works" title="Four steps. One clear answer.">
        <div className="grid gap-5 md:grid-cols-2">
          {[
            { who: 'For students', steps: STUDENT_STEPS, to: '/students#how', future: false },
            { who: 'How it will work for universities', steps: UNIVERSITY_STEPS, to: '/universities#how', future: true },
          ].map((col, i) => (
            <Reveal key={col.who} delay={i * 0.07} className="h-full">
              <div className="h-full rounded-2xl border border-border bg-card p-6">
                <h3 className="text-lg font-bold text-heading">{col.who}</h3>
                <ol className="mt-4 space-y-3 text-base leading-relaxed text-foreground/90">
                  {col.steps.map((s, n) => (
                    <li key={s.title} className="flex gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold text-signal">
                        {n + 1}
                      </span>
                      {s.title}
                    </li>
                  ))}
                </ol>
                <p className="mt-5">
                  <Link to={col.to} className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
                    See the full steps →
                  </Link>
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section tone="tint" eyebrow="What BloomAbroad is" title="What BloomAbroad is, and what it is not">
        <div className="grid gap-5 md:grid-cols-2">
          <IconList title="What BloomAbroad provides" items={WE_ARE} tone="yes" />
          <IconList title="What BloomAbroad is not" items={WE_ARE_NOT} tone="no" delay={0.07} />
        </div>
      </Section>

      <Section eyebrow="Meet the founder">
        <Reveal>
          <div className="flex max-w-3xl flex-col gap-5 sm:flex-row sm:items-center">
            <span
              aria-hidden
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-lg font-bold text-signal-foreground"
              style={{ background: 'var(--gradient-bloom)' }}
            >
              RK
            </span>
            <p className="text-lg leading-relaxed text-heading">
              BloomAbroad was founded by {FOUNDER.name}, who has spent more than ten years
              supporting students applying to study in Ireland.{' '}
              {READY.about && (
                <Link
                  to="/about"
                  className="whitespace-nowrap text-sm font-semibold text-primary underline-offset-4 hover:underline"
                >
                  Read Remi's story →
                </Link>
              )}
            </p>
          </div>
        </Reveal>
      </Section>

      <Section id="faq" tone="tint" eyebrow="FAQs" title="Questions, answered" width="narrow">
        <FaqAccordion items={FAQS} visible={4} />
        <p className="mt-6 text-sm">
          <Link to="/students#faq" className="font-semibold text-primary underline-offset-4 hover:underline">
            Student and parent FAQs →
          </Link>
          {' · '}
          <Link to="/universities#faq" className="font-semibold text-primary underline-offset-4 hover:underline">
            University FAQs →
          </Link>
          {' · '}
          <Link to="/study-in-ireland" className="font-semibold text-primary underline-offset-4 hover:underline">
            Studying in Ireland: your questions answered →
          </Link>
        </p>
      </Section>

      <AudienceSplit />
    </PageShell>
  )
}
