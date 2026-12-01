import { Link } from 'react-router-dom'
import { BarChart3, Eye, FileSearch, Settings2, Target } from 'lucide-react'
import { PageShell } from '@/components/PageShell'
import { Hero } from '@/components/blocks/Hero'
import { Section } from '@/components/blocks/Section'
import { CardGrid } from '@/components/blocks/Cards'
import { Steps } from '@/components/blocks/Steps'
import { TrustStrip } from '@/components/blocks/TrustStrip'
import { Disclaimer } from '@/components/blocks/Disclaimer'
import { FaqAccordion } from '@/components/blocks/FaqAccordion'
import { ButtonLink } from '@/components/blocks/ButtonLink'
import { WorkspacePreview } from '@/components/previews/WorkspacePreview'
import { UniversityWaitlistForm } from '@/components/UniversityWaitlistForm'
import { Reveal } from '@/components/saasta/Reveal'
import { usePageMeta } from '@/lib/seo'
import { faqNode, useSchema, webPageNode } from '@/lib/schema'
import { BOOKING_HREF, COMPANY, isPlaceholder } from '@/lib/company'
import { ANSWER_UNIVERSITIES, UNIVERSITY_DATA_FAQ, UNIVERSITY_FAQS } from '@/content/faqs'
import { FOUNDER, METHODOLOGY_ADVISER, READY } from '@/content/site'
import { UNIVERSITY_STEPS } from '@/content/steps'

/*
 * /universities (brief, Fix 6c, pages 18 to 20). Word for word from the brief, in its
 * order: hero, five cards, four steps, "Built on a decade of real data and real
 * expertise", stats, early access, standard disclaimer, university FAQs.
 */

const PATH = '/universities'
const TITLE = 'Enrolment Readiness Screening for Irish Universities'
const DESCRIPTION =
  "Screen international applications you've already received, consistently and early, with a clear record of each assessment. Early access for Irish institutions."

// Brief, Fix 6c: "Why universities choose BloomAbroad (five cards)".
const WHY = [
  {
    icon: BarChart3,
    title: 'Consistent readiness assessment',
    body: 'Every application is assessed against expert-designed readiness scenarios built on more than ten years of real application and outcome data, to the same standard across reviewers and recruitment cycles.',
  },
  {
    icon: Eye,
    title: 'Early visibility of gaps',
    body: 'See what is missing or weak in each file before further resources are committed, giving your team time to request information, support the applicant or reconsider.',
  },
  {
    icon: FileSearch,
    title: 'Reduced admissions burden',
    body: 'Reduce time-intensive manual screening with a consistent, auditable process. Your team focuses on decisions, not data gathering.',
  },
  {
    icon: Target,
    title: 'Stronger conversion to enrolment',
    body: 'Concentrate effort on applicants positioned to progress all the way to enrolment, so places are held for those likely to take them up.',
  },
  {
    icon: Settings2,
    title: 'Built around your institution',
    body: 'The institution workspace is being designed so timelines, required documents and criteria can be configured to match how your admissions team works.',
  },
]

// Brief, Fix 6c: stats block (this page only).
const PROOF = [
  { value: '10+ years', label: 'of real application and outcome data' },
  { value: '8 Irish institutions', label: 'consulted during development' },
  { value: 'Confirmed to address the challenges they face today' },
]

const linkCls = 'font-semibold text-primary underline-offset-4 hover:underline'

export function UniversitiesPage() {
  usePageMeta({ title: TITLE, description: DESCRIPTION, path: PATH })

  // The data-handling FAQ is published only once the EU region is confirmed (brief).
  const faqs = isPlaceholder(COMPANY.dataRegion)
    ? UNIVERSITY_FAQS
    : [...UNIVERSITY_FAQS.slice(0, 7), UNIVERSITY_DATA_FAQ, ...UNIVERSITY_FAQS.slice(7)]

  useSchema('page', [webPageNode(PATH, TITLE, DESCRIPTION), faqNode(PATH, faqs)])

  return (
    <PageShell>
      <Hero
        eyebrow="For universities and colleges"
        title={
          <>
            Enrolment readiness screening for{' '}
            <span className="text-glimmer">international applications</span>
          </>
        }
        answer={ANSWER_UNIVERSITIES}
        actions={
          <>
            <ButtonLink to="#waitlist" arrow>
              Request early access
            </ButtonLink>
            <ButtonLink to={BOOKING_HREF} variant="secondary">
              Book a 30-minute discovery call with {FOUNDER.name}
            </ButtonLink>
          </>
        }
        aside={<WorkspacePreview />}
      />

      <Section tone="card" title="Why universities choose BloomAbroad">
        <CardGrid items={WHY} />
      </Section>

      <Section id="how" eyebrow="How it will work" title="Four steps. One clear answer.">
        <Steps steps={UNIVERSITY_STEPS} />
      </Section>

      <Section tone="tint" title="Built on a decade of real data and real expertise.">
        <div className="max-w-3xl space-y-4 text-[16px] leading-relaxed text-foreground/85">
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
              Cork, specialising in migration and diversity, and has lectured at UCC.{' '}
              <Link to="/about" className={linkCls}>
                Meet the team →
              </Link>
            </p>
          )}
          <p>
            BloomAbroad was developed with input from international student directors at eight
            Irish universities and colleges, who confirmed the challenges it is designed to address.
          </p>
          <p>Expert-designed readiness scenarios are applied from day one.</p>
          <p>Both universities and students get a clear, consistent readiness signal.</p>
        </div>
      </Section>
      <TrustStrip items={PROOF} columns={3} />

      <Section title="Early access">
        <Reveal>
          <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">
            The institution workspace is being developed with a small cohort of Irish
            institutions. Partners help shape it from the start, from configuration to reporting.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink to="#waitlist">Request early access for your institution</ButtonLink>
            <ButtonLink to={BOOKING_HREF} variant="secondary">
              Book a discovery call
            </ButtonLink>
          </div>
        </Reveal>
      </Section>

      <Disclaimer variant="standard" />

      <Section id="faq" tone="tint" eyebrow="FAQs" title="Questions, answered" width="narrow">
        <FaqAccordion items={faqs} visible={5} />
      </Section>

      <UniversityWaitlistForm />
    </PageShell>
  )
}
