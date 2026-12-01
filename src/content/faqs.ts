import { LOCAL_PRICES_CONFIRMED, PRICES, fmt } from './prices'
import { READY } from './site'
import { BOOKING_HREF } from '@/lib/company'

/**
 * FAQs by audience, WORD FOR WORD from the client's brief (4 Nov 2026, Fix 10,
 * pages 24 to 27). Do not reword them: the client wrote this text with legal
 * review in mind. The only additions are marked in comments below, and each
 * one comes from another rule in the same brief.
 *
 * Answers are plain strings so the same text feeds the page and its FAQPage schema.
 */
export type Faq = {
  q: string
  a: string
  /** Optional link shown after the answer. Omitted automatically if its page isn't built. */
  link?: { label: string; to: string; when?: boolean }
}

/** /students hero text (brief, Fix 6b). */
export const ANSWER_STUDENTS =
  'Planning to study in Ireland? BloomAbroad checks your readiness, covering both your application and your immigration readiness, before you spend time and money on applications.'

/** /universities hero text (brief, Fix 6c). */
export const ANSWER_UNIVERSITIES =
  'BloomAbroad assesses the international applications your office has already received, consistently and early, with a clear record of how each assessment was reached. Admissions decisions remain entirely with your institution.'

/**
 * The client's definition of enrolment readiness (her FAQ documents, "FAQs for
 * Students" and "FAQs for Universities"). Used wherever the site defines the term.
 */
export const ENROLMENT_READINESS_DEFINITION =
  'Enrolment readiness is a measure of how well positioned an applicant is to secure a place, satisfy visa requirements, and complete their course — not simply whether they meet the published minimum requirements.'

/** The three goals in that definition, in her order. */
export const ENROLMENT_READINESS_GOALS = ['Secure a place', 'Satisfy visa requirements', 'Complete the course']

export const STUDENT_FAQS: Faq[] = [
  {
    q: 'What is BloomAbroad?',
    a: 'An independent readiness check for students planning to study in Ireland. It shows you where you stand before you apply, so you can spend your time and money wisely.',
  },
  {
    q: 'What does the assessment look at?',
    a: 'Your application readiness and your immigration readiness, as a whole. That means your qualifications, your course choice, your English, your documents and how everything fits together, not just your grades.',
  },
  {
    q: 'How does it work, and how long does it take?',
    a: "Answer a short questionnaire and upload your documents. Your profile is checked against expert-designed readiness scenarios, then an experienced consultant reviews the result. You'll get your outcome within 5 working days.",
  },
  {
    q: 'What do the outcomes mean?',
    a: "Ready to Apply: your profile is in good shape. Needs Support: you're close, and we'll show you what to strengthen first. Not Yet in a Position to Apply: now isn't the right time, and we'll explain why so you can plan ahead.",
  },
  {
    q: 'How much does it cost?',
    // The "approximate" sentence is the brief's own rule (Fix 8 and Fix 14) while Stripe
    // can't charge in naira, shillings and cedis. It disappears once LOCAL_PRICES_CONFIRMED is true.
    a: `The Readiness Assessment is ${fmt.all(PRICES.assessment)}. The first 100 waitlist members get a founding price.${LOCAL_PRICES_CONFIRMED ? '' : ' Local prices are approximate: checkout is in euro, and you will always see the exact amount before you pay.'}`,
    link: { label: 'See pricing', to: '/pricing', when: READY.pricing },
  },
  {
    q: "Does a good outcome mean I'll get in?",
    a: "No one can promise that. Universities decide on admission, and Ireland's immigration authorities make all visa and immigration decisions. BloomAbroad helps you apply knowing where you stand.",
  },
  {
    q: 'Are you an agent? Will you apply for me?',
    a: "No. We're independent: we don't apply to universities for you, we don't send you to any institution, and we take no commission. That's why our view is honest.",
  },
  {
    q: 'What will I need to upload?',
    a: "Usually your passport, your academic certificates and transcripts, and your English test results if you have them. We'll tell you exactly what's needed when you start.",
  },
  {
    q: "I'm under 18. Can I use BloomAbroad?",
    a: "Yes, with a parent or guardian's OK. We'll check with them before we contact you or start your assessment.",
  },
  {
    q: 'Is my information safe?',
    a: "Yes. We only use your information to run your assessment, we never sell it, and we don't share it with universities or agents unless you ask us to.",
    link: { label: 'Read our Privacy Notice', to: '/privacy' },
  },
]

export const PARENT_FAQS: Faq[] = [
  {
    q: 'Why pay for an assessment when some agents offer free advice?',
    a: 'Advice that\'s free to you is usually paid for by universities, through commission on each student placed. BloomAbroad takes no commission from anyone, so our only job is to give you an honest view, even when the answer is "not yet". For about €30, it can save a family much larger costs in fees, time and a refusal on record.',
  },
  {
    q: 'Can I pay for my child, or for someone I sponsor?',
    a: "Yes. Parents and sponsors can pay on a student's behalf through our secure checkout on bloomabroad.ie. We never take payment by bank transfer to a personal account.",
  },
  {
    q: 'Will I see the outcome?',
    a: "Every outcome comes with a summary written for parents and sponsors. If the student is 18 or over, they choose whether to share it with you. If they're under 18, we'll ask you to confirm before the assessment starts, and we'll share the summary with you as well.",
  },
  {
    q: 'How do I know BloomAbroad is genuine?',
    a: 'BloomAbroad is a trading name of Ubisphere Ltd, a company registered in Ireland and based in Cork. Our only websites are bloomabroad.ie and bloomabroad.ai, and we publish our prices openly. You can always email us to check a message really came from us.',
    link: { label: "How to verify it's really us", to: '/verify', when: READY.verify },
  },
  {
    q: 'What if the outcome is "Not Yet in a Position to Apply"?',
    a: "It's disappointing to hear, but it's far better to know before money is spent and before a refusal goes on record. The outcome explains why, and what would need to change, so you can plan the right next step together.",
  },
  {
    q: 'Can you help with proof of funds or financial documents?',
    a: 'No. We don\'t prepare, source or advise on financial documents, and we will never ask you for money to "show funds". Please be cautious of anyone who offers to. For official requirements, visit irishimmigration.ie.',
  },
]

export const UNIVERSITY_FAQS: Faq[] = [
  {
    q: 'What is BloomAbroad?',
    a: 'BloomAbroad is an enrolment readiness screening platform for international applications. It assesses applications your office has already received: whether each file is complete enough to assess, and whether the applicant is positioned to progress through to enrolment. That covers application readiness and immigration readiness, not only the published entry criteria.',
  },
  {
    q: 'How will BloomAbroad fit into our admissions workflow?',
    a: 'Partner institutions will have their own secure login. Your team will upload documents for international applications it has already received, and the platform will flag anything missing or incomplete. Once documents are approved, your team sends the applicant a secure assessment link directly from your institution. You then review the readiness report, decide whether to proceed with the application, and inform the applicant.',
  },
  {
    q: 'Can BloomAbroad be tailored to our institution?',
    a: "BloomAbroad's institution workspace is being designed to be configured for each institution, including your recruitment timelines, the documents that matter to your admissions team, and the criteria you apply. Your workspace will be set up within BloomAbroad's standard readiness framework, so you get consistency across your reviewers as well as settings that reflect how your office works. Pilot partners help shape which settings matter most.",
  },
  {
    q: 'Does BloomAbroad make admissions decisions?',
    a: "No. Admissions decisions remain entirely with your institution. BloomAbroad provides a consistent, documented assessment to inform them. Visa and immigration decisions rest solely with Ireland's immigration authorities.",
  },
  {
    q: 'What is the assessment based on?',
    // Dr Kolawole is named only once /about is live (agreed earlier). Until then the
    // brief's sentence is shown without his name, with nothing added in its place.
    a: `A structured methodology${READY.about ? ' designed by Dr Olaniyi Kolawole, Methodology Adviser,' : ''} and built on more than ten years of documented student journeys from international student recruitment and migration advisory work: what was submitted, what happened, and why. The criteria were developed with input from international student directors at eight Irish universities and colleges.`,
  },
  {
    q: 'How are findings validated?',
    a: 'Every assessment applies the same expert-designed methodology, and each outcome is recorded with the reasoning behind it, so it can be audited. During the pilot, an experienced consultant reviews every result before it reaches your team. As the platform develops, consultant review will focus on the cases where it adds most value, alongside regular quality checks.',
  },
  {
    q: 'Is BloomAbroad a study abroad marketplace or recruitment agent?',
    a: 'No. BloomAbroad does not source, refer or send applicants to institutions, and takes no commission. It works only on applications your office has already received.',
  },
  {
    q: 'Is the student assessment connected to our applications?',
    a: "No. BloomAbroad also offers students a separate, independent self-assessment before they apply. The two services are kept apart. We do not share students' self-assessments with institutions unless a student asks us to.",
  },
  {
    q: 'What does it cost, and how can we take part?',
    a: "We're inviting a small cohort of Irish institutions to test BloomAbroad first and help shape how it works for admissions teams, from configuration to reporting. Terms for partner institutions are agreed individually.",
    link: { label: 'Book a 30-minute discovery call with Remi Kolawole', to: BOOKING_HREF },
  },
]

/** The applicant-data FAQ. The brief says publish it only once the EU storage
 *  region is confirmed, so the university page adds it only when
 *  COMPANY.dataRegion is no longer a [placeholder]. */
export const UNIVERSITY_DATA_FAQ: Faq = {
  q: 'How does BloomAbroad handle applicant data?',
  a: 'Applicant data is processed in line with GDPR and stored securely in the EU. We put a data processing agreement in place with each partner institution before any applications are shared.',
}
