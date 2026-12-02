import { Link } from 'react-router-dom'
import { FileText, ListChecks, LockKeyhole, Search, ShieldCheck, Target, UserCheck, Wallet } from 'lucide-react'
import { PageShell } from '@/components/PageShell'
import { Hero } from '@/components/blocks/Hero'
import { Section } from '@/components/blocks/Section'
import { CardGrid } from '@/components/blocks/Cards'
import { Steps } from '@/components/blocks/Steps'
import { FaqAccordion } from '@/components/blocks/FaqAccordion'
import { ButtonLink } from '@/components/blocks/ButtonLink'
import { IconList } from '@/components/blocks/IconList'
import { ReportCoversCard } from '@/components/previews/ReportCoversCard'
import { StudentWaitlistForm } from '@/components/StudentWaitlistForm'
import { Reveal } from '@/components/saasta/Reveal'
import { usePageMeta } from '@/lib/seo'
import { faqNode, useSchema, webPageNode } from '@/lib/schema'
import { ANSWER_STUDENTS, PARENT_FAQS, STUDENT_FAQS } from '@/content/faqs'
import { FOUNDER, READY } from '@/content/site'
import { OUTCOMES } from '@/content/outcomes'
import { COUNTRY_PAGES } from '@/content/countryPages'
import { STUDENT_STEPS } from '@/content/steps'
import { INCLUDED } from '@/content/included'

/*
 * /students (brief, Fix 6b, pages 15 and 16). Every section is the brief's text word for
 * word, in the brief's order. Step 1 is the client's December wording. Two sections are
 * kept at the developer's request, built only from the client's text: "What's included"
 * (brief Fix 8 and Fix 10) and "What BloomAbroad is not" (brief Fix 3b, Terms section 3).
 */

const PATH = '/students'
const TITLE = 'Check Your Readiness to Study in Ireland | BloomAbroad'
const DESCRIPTION =
  'Planning to study in Ireland? BloomAbroad checks your application and immigration readiness before you spend time and money on applications. Join the waitlist.'

// Brief, Fix 6b: "Why check first? (three cards)".
const WHY = [
  { icon: Search, title: 'Spot the gaps early', body: "Find out what's missing or weak while there's still time to fix it." },
  {
    icon: Wallet,
    title: 'Spend wisely',
    body: 'Application fees, visa fees and months of waiting add up. Know your position before you commit.',
  },
  {
    icon: Target,
    title: 'Focus on what matters',
    body: 'Get clear next steps for your profile, not generic advice that worked for someone else.',
  },
]

// Brief, Fix 6b: "For parents and sponsors".
const PARENTS = [
  {
    icon: ShieldCheck,
    title: 'An independent view',
    body: "We're not an agent, we take no commission, and we don't send students to any university.",
  },
  {
    icon: ListChecks,
    title: 'Clear reasons, not guesswork',
    body: "Every outcome explains what's strong, what's missing and what comes next, so you can talk it through together.",
  },
  {
    icon: LockKeyhole,
    title: 'Safe and transparent',
    body: 'We\'re an Irish company. We only take payment through our secure checkout, and we will never ask you for money to "show funds".',
  },
  {
    icon: UserCheck,
    title: 'Under 18?',
    body: 'We ask a parent or guardian to confirm before we contact your child or carry out an assessment.',
  },
]

// Brief, Fix 3b: Terms of Service, section 3 "What BloomAbroad is not".
const NOT = [
  "Not a guarantee. Universities make admission decisions and Ireland's immigration authorities make visa and immigration decisions. No outcome from BloomAbroad guarantees, predicts or influences either.",
  'Not legal or immigration advice. For legal advice, please speak to a qualified solicitor.',
  "Not an agent. We don't apply to universities for you, we don't refer you to any institution, and we take no commission from anyone.",
  'Not a financial service. We don\'t prepare, source or advise on financial documents. We will never ask you for money to "show funds" or take payment for visa fees.',
]

const faq = (q: string) => STUDENT_FAQS.find((f) => f.q === q)!

export function StudentsPage() {
  usePageMeta({ title: TITLE, description: DESCRIPTION, path: PATH })
  useSchema('page', [
    webPageNode(PATH, TITLE, DESCRIPTION),
    faqNode(PATH, [...STUDENT_FAQS, ...PARENT_FAQS]),
  ])

  return (
    <PageShell>
      <Hero
        eyebrow="For students and families"
        title={
          <>
            Know <span className="text-glimmer">where you stand</span> before you apply
          </>
        }
        answer={ANSWER_STUDENTS}
        actions={
          <>
            <ButtonLink to="#waitlist" arrow>
              Join the waitlist
            </ButtonLink>
            {READY.checklist && (
              <ButtonLink to="/checklist" variant="secondary" arrow>
                Get your free checklist
              </ButtonLink>
            )}
          </>
        }
        note={
          <>
            Undergraduate and postgraduate · Every result reviewed by an experienced consultant
            <br />
            Launching early 2027
          </>
        }
        aside={<ReportCoversCard />}
      />

      <Section tone="card" title="Why check first?">
        <CardGrid items={WHY} />
      </Section>

      <Section id="how" title="How it works">
        <Steps steps={STUDENT_STEPS} />
      </Section>

      {READY.checklist && (
        <Section
          title="Not sure where to start?"
          lead="Take our free 2-minute Ireland Readiness Checklist and get a personalised list of what to prepare, from English tests to documents. The checklist is a starting point, not an assessment. For a full readiness outcome reviewed by a consultant, join the waitlist for launch."
        >
          <ButtonLink to="/checklist" arrow>
            Get my free checklist
          </ButtonLink>
        </Section>
      )}

      <Section tone="tint" title="Your outcome, explained">
        <ul className="grid gap-4 md:grid-cols-3">
          {OUTCOMES.map((o, i) => (
            <li key={o.name}>
              <Reveal delay={i * 0.07} className="h-full">
                <div className={`h-full rounded-2xl border p-5 ${o.cls}`}>
                  <h3 className="text-base font-bold text-heading">{o.name}</h3>
                  <p className="mt-1.5 text-base text-muted-foreground">{o.body}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="report" title="What's included in the Readiness Assessment">
        <IconList title="Readiness Assessment" items={INCLUDED} tone="yes" />
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {['What does the assessment look at?', 'What will I need to upload?'].map((q, i) => (
            <Reveal key={q} delay={i * 0.07} className="h-full">
              <div className="flex h-full gap-4 rounded-2xl border border-border bg-card p-6">
                <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-signal">
                  <FileText className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <h3 className="text-base font-bold text-heading">{q}</h3>
                  <p className="mt-2 text-base leading-relaxed text-muted-foreground">{faq(q).a}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section
        id="parents"
        tone="tint"
        eyebrow="For parents and sponsors"
        title="You're investing in their future. We help you see the full picture first."
      >
        <CardGrid items={PARENTS} cols={2} />
      </Section>

      <Section id="not" title="What BloomAbroad is not">
        <IconList title="What BloomAbroad is not" items={NOT} tone="no" />
      </Section>

      <Section tone="tint" title="Who's behind BloomAbroad?" width="narrow">
        <Reveal>
          <p className="text-lg leading-relaxed text-heading">
            Founded by {FOUNDER.name}, who has spent more than ten years supporting students
            applying to study in Ireland.{' '}
            {READY.about && (
              <Link
                to="/about"
                className="whitespace-nowrap text-sm font-semibold text-primary underline-offset-4 hover:underline"
              >
                Meet Remi →
              </Link>
            )}
          </p>
        </Reveal>
      </Section>

      <Section title="Good to know" width="narrow">
        <p className="text-[18px] leading-relaxed text-foreground/90">
          BloomAbroad shows you where you stand. It doesn't make admission, visa or immigration
          decisions, and no one can guarantee those.{' '}
          {READY.verify && (
            <Link to="/verify" className="whitespace-nowrap font-semibold text-primary underline-offset-4 hover:underline">
              How to verify it's really us →
            </Link>
          )}
        </p>
        <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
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

      <Section id="faq" tone="tint" eyebrow="FAQs" title="Questions, answered" width="narrow">
        <p className="text-sm font-bold uppercase tracking-wide text-muted-foreground">Students</p>
        <div className="mt-4">
          <FaqAccordion items={STUDENT_FAQS} visible={5} />
        </div>
        <p className="mt-14 text-sm font-bold uppercase tracking-wide text-muted-foreground">
          Parents and sponsors
        </p>
        <div className="mt-4">
          <FaqAccordion items={PARENT_FAQS} visible={3} />
        </div>
        <p className="mt-8 text-sm">
          <Link to="/study-in-ireland" className="font-semibold text-primary underline-offset-4 hover:underline">
            Studying in Ireland: your questions answered →
          </Link>
        </p>
      </Section>

      <StudentWaitlistForm />
    </PageShell>
  )
}
