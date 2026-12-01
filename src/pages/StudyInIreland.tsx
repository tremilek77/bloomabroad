import { Link } from 'react-router-dom'
import { PageShell } from '@/components/PageShell'
import { Hero } from '@/components/blocks/Hero'
import { Section } from '@/components/blocks/Section'
import { Disclaimer } from '@/components/blocks/Disclaimer'
import { AudienceSplit } from '@/components/AudienceSplit'
import { usePageMeta } from '@/lib/seo'
import { breadcrumbNode, faqNode, useSchema, webPageNode } from '@/lib/schema'
import { STUDY_IN_IRELAND_FAQS } from '@/content/studyInIrelandFaqs'

/*
 * /study-in-ireland. The client's "FAQs for Students" document, every question and answer
 * word for word, as one page. The brief (Fix 10) says these longer student FAQs move to
 * the guides area. Only the page title, the anchors and the links are ours.
 */

const PATH = '/study-in-ireland'
const TITLE = 'Study in Ireland: International Student FAQs | BloomAbroad'
const DESCRIPTION =
  'Planning to study in Ireland or study abroad? Answers on eligibility, rejected applications, visas refused after an offer, and checking your readiness first.'

// The opening lines of her answer to "Can I check my readiness to study abroad before paying application fees?"
const INTRO =
  'Until recently, most international students only found out whether they were genuinely ready after they had paid application fees, gathered documents, and waited months for a decision — or after a visa refusal. A pre-application readiness check reverses that order.'

const slug = (q: string) =>
  q
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, '')
    .trim()
    .split(/\s+/)
    .slice(0, 8)
    .join('-')

export function StudyInIrelandPage() {
  usePageMeta({ title: TITLE, description: DESCRIPTION, path: PATH })
  useSchema('page', [
    webPageNode(PATH, TITLE, DESCRIPTION),
    faqNode(
      PATH,
      STUDY_IN_IRELAND_FAQS.map((f) => ({ q: f.q, a: f.a.join(' ') })),
    ),
    breadcrumbNode([
      { name: 'Home', path: '/' },
      { name: 'Study in Ireland FAQs', path: PATH },
    ]),
  ])

  return (
    <PageShell>
      <Hero
        centered
        eyebrow="For students and families"
        title={
          <>
            Studying in Ireland: <span className="text-glimmer">your questions</span> answered
          </>
        }
        answer={INTRO}
      />

      <nav aria-label="Breadcrumb" className="mx-auto max-w-6xl px-6 pt-6 text-sm text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-x-2">
          <li>
            <Link to="/" className="hover:text-foreground">
              Home
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li aria-current="page" className="text-foreground">
            Study in Ireland FAQs
          </li>
        </ol>
      </nav>

      <Section width="narrow" title="Questions on this page">
        <ol className="list-decimal space-y-2 pl-5 text-base leading-relaxed marker:font-semibold marker:text-signal">
          {STUDY_IN_IRELAND_FAQS.map((f) => (
            <li key={f.q}>
              <a href={`#${slug(f.q)}`} className="font-medium text-primary underline-offset-4 hover:underline">
                {f.q}
              </a>
            </li>
          ))}
        </ol>
      </Section>

      {STUDY_IN_IRELAND_FAQS.map((f, i) => (
        <section
          key={f.q}
          id={slug(f.q)}
          className={`scroll-mt-24 ${i % 2 === 0 ? 'border-y border-border bg-secondary/30' : ''}`}
        >
          <div className="mx-auto max-w-6xl px-6 py-14">
            <div className="max-w-3xl">
            <h2 className="text-2xl font-extrabold leading-tight tracking-tight text-heading md:text-3xl">
              {f.q}
            </h2>
            <div className="mt-5 space-y-4 text-[18px] leading-relaxed text-foreground/90">
              {f.a.map((p) => (
                <p key={p.slice(0, 32)}>{p}</p>
              ))}
            </div>
            </div>
          </div>
        </section>
      ))}

      <Disclaimer variant="short" />

      <Section width="narrow">
        <p className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
          <Link to="/students" className="text-primary underline-offset-4 hover:underline">
            For students and families →
          </Link>
          <Link to="/enrolment-readiness" className="text-primary underline-offset-4 hover:underline">
            What is enrolment readiness? →
          </Link>
          <Link to="/checklist" className="text-primary underline-offset-4 hover:underline">
            Free Ireland Readiness Checklist →
          </Link>
        </p>
      </Section>

      <AudienceSplit />
    </PageShell>
  )
}
