import { Link } from 'react-router-dom'
import { PageShell } from '@/components/PageShell'
import { Hero } from '@/components/blocks/Hero'
import { Section } from '@/components/blocks/Section'
import { Steps } from '@/components/blocks/Steps'
import { IconList } from '@/components/blocks/IconList'
import { Disclaimer } from '@/components/blocks/Disclaimer'
import { FaqAccordion } from '@/components/blocks/FaqAccordion'
import { AudienceSplit } from '@/components/AudienceSplit'
import { Reveal } from '@/components/saasta/Reveal'
import { usePageMeta } from '@/lib/seo'
import { breadcrumbNode, faqNode, useSchema, webPageNode } from '@/lib/schema'
import { STUDENT_FAQS, UNIVERSITY_FAQS, type Faq } from '@/content/faqs'
import { ASSESSMENT_BASIS } from '@/content/clientDocs'
import { OUTCOMES } from '@/content/outcomes'
import { STUDENT_STEPS } from '@/content/steps'
import { METHODOLOGY_ADVISER, READY } from '@/content/site'

/*
 * /how-we-assess. Every paragraph is the client's own text, word for word: her FAQ
 * document ("What is a BloomAbroad assessment based on?"), the brief's /universities
 * "Built on a decade of real data" section, the brief's steps and outcomes, the brief's
 * FAQs, and Terms section 3 ("What BloomAbroad is not"). Headings are her questions or
 * the brief's section names.
 */

const PATH = '/how-we-assess'
const TITLE = 'How We Assess Readiness to Study in Ireland | BloomAbroad'
const DESCRIPTION =
  'A structured methodology built on real application, admissions and outcome data. Findings are validated by experienced consultants before an outcome is issued.'

// Brief, Fix 3b: Terms of Service, section 3, word for word.
const NOT = [
  "Not a guarantee. Universities make admission decisions and Ireland's immigration authorities make visa and immigration decisions. No outcome from BloomAbroad guarantees, predicts or influences either.",
  'Not legal or immigration advice. For legal advice, please speak to a qualified solicitor.',
  "Not an agent. We don't apply to universities for you, we don't refer you to any institution, and we take no commission from anyone.",
  'Not a financial service. We don\'t prepare, source or advise on financial documents. We will never ask you for money to "show funds" or take payment for visa fees.',
]

const stu = (q: string) => STUDENT_FAQS.find((f) => f.q === q)
const uni = (q: string) => UNIVERSITY_FAQS.find((f) => f.q === q)
const faqs: Faq[] = [
  stu('What does the assessment look at?'),
  stu('How does it work, and how long does it take?'),
  uni('How are findings validated?'),
  stu("Does a good outcome mean I'll get in?"),
].filter((f): f is Faq => Boolean(f))

const prose = 'space-y-4 text-[17px] leading-relaxed text-foreground/85'

export function HowWeAssessPage() {
  usePageMeta({ title: TITLE, description: DESCRIPTION, path: PATH })
  useSchema('page', [
    webPageNode(PATH, TITLE, DESCRIPTION),
    faqNode(PATH, faqs),
    breadcrumbNode([
      { name: 'Home', path: '/' },
      { name: 'How we assess', path: PATH },
    ]),
  ])

  return (
    <PageShell>
      <Hero
        centered
        title={
          <>
            What is a BloomAbroad assessment <span className="text-glimmer">based on</span>?
          </>
        }
        answer={ASSESSMENT_BASIS[0]}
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
            How we assess
          </li>
        </ol>
      </nav>

      <Section width="narrow">
        <div className={prose}>
          <p>{ASSESSMENT_BASIS[1]}</p>
          <p>{ASSESSMENT_BASIS[2]}</p>
        </div>
      </Section>

      <Section tone="tint" title="Built on a decade of real data and real expertise." width="narrow">
        <div className={prose}>
          <p>
            BloomAbroad is built on more than ten years of documented student journeys from
            international student recruitment and migration advisory work: what was submitted,
            what happened, and why.
          </p>
          {/* Dr Kolawole is named only once /about is live (agreed earlier). */}
          {READY.about && (
            <p>
              The readiness methodology was designed by {METHODOLOGY_ADVISER.name},{' '}
              {METHODOLOGY_ADVISER.title}, who holds a PhD in social science from University College
              Cork, specialising in migration and diversity, and has lectured at UCC.
            </p>
          )}
          <p>
            BloomAbroad was developed with input from international student directors at eight
            Irish universities and colleges, who confirmed the challenges it is designed to address.
          </p>
        </div>
      </Section>

      <Section id="process" title="How it works">
        <Steps steps={STUDENT_STEPS} />
      </Section>

      <Section tone="tint" title="Your outcome, explained">
        <ul className="grid gap-4 md:grid-cols-3">
          {OUTCOMES.map((o, i) => (
            <li key={o.name}>
              <Reveal delay={i * 0.07} className="h-full">
                <div className={`h-full rounded-2xl border p-5 ${o.cls}`}>
                  <h3 className="text-base font-bold text-heading">{o.name}</h3>
                  <p className="mt-1.5 text-[15px] text-muted-foreground">{o.body}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="What BloomAbroad is not">
        <IconList title="What BloomAbroad is not" items={NOT} tone="no" />
        <p className="mt-6 text-sm">
          <Link to="/enrolment-readiness" className="font-semibold text-primary underline-offset-4 hover:underline">
            What is enrolment readiness? →
          </Link>
        </p>
      </Section>

      <Disclaimer variant="short" />

      <Section id="faq" tone="tint" title="FAQs" width="narrow">
        <FaqAccordion items={faqs} visible={4} />
      </Section>

      <AudienceSplit />
    </PageShell>
  )
}
