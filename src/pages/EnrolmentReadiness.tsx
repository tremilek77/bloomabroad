import { Link } from 'react-router-dom'
import { PageShell } from '@/components/PageShell'
import { Hero } from '@/components/blocks/Hero'
import { Section } from '@/components/blocks/Section'
import { Disclaimer } from '@/components/blocks/Disclaimer'
import { FaqAccordion } from '@/components/blocks/FaqAccordion'
import { AudienceSplit } from '@/components/AudienceSplit'
import { Reveal } from '@/components/saasta/Reveal'
import { usePageMeta } from '@/lib/seo'
import { breadcrumbNode, faqNode, useSchema, webPageNode } from '@/lib/schema'
import { SITE_URL } from '@/lib/company'
import { ENROLMENT_READINESS_GOALS, type Faq } from '@/content/faqs'
import { COMPONENTS, ER_WHAT, NO_GUARANTEE } from '@/content/clientDocs'

/*
 * /enrolment-readiness. Every paragraph is the client's own text, word for word: her
 * FAQ documents for the definition (see content/clientDocs.ts) and the brief's homepage
 * line (Fix 6a). Headings are her FAQ questions or the brief's section names.
 */

const PATH = '/enrolment-readiness'
const TITLE = 'What Is Enrolment Readiness? A Plain Guide | BloomAbroad'
const DESCRIPTION =
  'Enrolment readiness is a measure of how well positioned an applicant is to secure a place, satisfy visa requirements, and complete their course in Ireland.'

const faqs: Faq[] = [
  {
    q: 'What is enrolment readiness and why does it matter for international students?',
    a: ER_WHAT.join(' '),
  },
  { q: 'Does BloomAbroad guarantee admission or a visa?', a: NO_GUARANTEE.join(' ') },
]

const prose = 'space-y-4 text-[17px] leading-relaxed text-foreground/85'

export function EnrolmentReadinessPage() {
  usePageMeta({ title: TITLE, description: DESCRIPTION, path: PATH })
  useSchema('page', [
    webPageNode(PATH, TITLE, DESCRIPTION),
    faqNode(PATH, faqs),
    {
      '@type': 'DefinedTermSet',
      '@id': `${SITE_URL}${PATH}#terms`,
      name: 'Enrolment readiness',
      hasDefinedTerm: [
        { '@type': 'DefinedTerm', name: 'Enrolment readiness', description: ER_WHAT[0] },
        ...COMPONENTS.map((c) => ({ '@type': 'DefinedTerm', name: c.name, description: c.def })),
      ],
    },
    breadcrumbNode([
      { name: 'Home', path: '/' },
      { name: 'What is enrolment readiness?', path: PATH },
    ]),
  ])

  return (
    <PageShell>
      <Hero
        centered
        title={
          <>
            What is <span className="text-glimmer">enrolment readiness</span>?
          </>
        }
        answer={ER_WHAT[0]}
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
            What is enrolment readiness?
          </li>
        </ol>
      </nav>

      <Section title="Three things enrolment readiness looks at">
        <ol className="grid gap-5 md:grid-cols-3">
          {ENROLMENT_READINESS_GOALS.map((g, i) => (
            <li key={g}>
              <Reveal delay={i * 0.07} className="h-full">
                <div className="flex h-full items-center gap-4 rounded-2xl border border-border bg-card p-6">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-bold text-signal">
                    {i + 1}
                  </span>
                  <h3 className="text-lg font-bold text-heading">{g}</h3>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
        <p className="mt-6 max-w-3xl text-[17px] leading-relaxed text-foreground/85">
          Meeting the entry requirements is only the start. Enrolment readiness looks at the
          whole picture, including your application and your immigration readiness, so gaps are
          spotted before they cost time and money.
        </p>
      </Section>

      <Section tone="tint" title="The two components">
        <div className="grid gap-5 md:grid-cols-2">
          {COMPONENTS.map((c, i) => (
            <Reveal key={c.name} delay={i * 0.07} className="h-full">
              <div className="h-full rounded-2xl border border-border bg-card p-6">
                <h3 className="text-lg font-bold text-heading">{c.name}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{c.def}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <p className="mt-6 max-w-3xl text-[17px] leading-relaxed text-foreground/85">{ER_WHAT[1]}</p>
      </Section>

      <Section title="Why does it matter?" width="narrow">
        <div className={prose}>
          <p>{ER_WHAT[2]}</p>
          <p>{ER_WHAT[3]}</p>
        </div>
      </Section>

      <Section tone="tint" title="Does BloomAbroad guarantee admission or a visa?" width="narrow">
        <div className={prose}>
          {NO_GUARANTEE.map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
        </div>
        <p className="mt-6 text-sm">
          <Link to="/how-we-assess" className="font-semibold text-primary underline-offset-4 hover:underline">
            What is a BloomAbroad assessment based on? →
          </Link>
        </p>
      </Section>

      <Disclaimer variant="short" />

      <Section title="FAQs" width="narrow">
        <FaqAccordion items={faqs} visible={2} />
      </Section>

      <AudienceSplit />
    </PageShell>
  )
}
