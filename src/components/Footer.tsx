import { Link, useLocation } from 'react-router-dom'
import { ArrowUp, Landmark, Mail, MessageSquareText, ShieldCheck } from 'lucide-react'
import { BloomMark } from './Logo'
import { READY } from '@/content/site'
import { hasGuides } from '@/content/guides'
import { openCookieSettings } from '@/lib/consent'
import { COMPANY, SOCIALS } from '@/lib/company'
import { audienceFor, type Audience } from '@/lib/audience'

/**
 * Sitewide footer (brief, Fix 4). Rendered on every public page.
 *
 * Links to pages that aren't built yet are hidden by the READY flags in
 * content/site.ts, so nothing points at a dead page. The link columns follow
 * the same student / university split as the header: a student page shows the
 * student column, a university page the university one, and neutral pages
 * show both.
 */
type FooterLink = { label: string; href: string; ready?: boolean }
type Column = { title: string; links: FooterLink[] }

const STUDENT_COLUMN: Column = {
  title: 'Students',
  links: [
    { label: 'For students and families', href: '/students' },
    { label: 'How it works', href: '/students#how' },
    { label: 'Free Ireland Readiness Checklist', href: '/checklist', ready: READY.checklist },
    { label: 'Pricing', href: '/pricing', ready: READY.pricing },
    { label: 'FAQs', href: '/students#faq' },
  ],
}

const UNIVERSITY_COLUMN: Column = {
  title: 'Universities',
  links: [
    { label: 'For universities', href: '/universities' },
    { label: 'How it will work', href: '/universities#how' },
    { label: 'FAQs', href: '/universities#faq' },
    { label: 'Request early access', href: '/universities#waitlist' },
  ],
}

const LEARN_COLUMN: Column = {
  title: 'Learn',
  links: [
    { label: 'How we assess', href: '/how-we-assess' },
    { label: 'What is enrolment readiness?', href: '/enrolment-readiness' },
    { label: 'Study in Ireland FAQs', href: '/study-in-ireland' },
    { label: 'Studying in Ireland from Nigeria', href: '/nigeria' },
    { label: 'Studying in Ireland from Kenya', href: '/kenya' },
    { label: 'Studying in Ireland from Ghana', href: '/ghana' },
    { label: 'Guides', href: '/guides', ready: hasGuides },
    { label: 'About', href: '/about', ready: READY.about },
  ],
}

const SUPPORT_COLUMN: Column = {
  title: 'Support',
  links: [
    { label: "Verify it's us", href: '/verify', ready: READY.verify },
    { label: 'Contact', href: '/contact' },
    { label: 'Complaints', href: '/complaints' },
  ],
}

function columnsFor(audience: Audience | null): Column[] {
  if (audience === 'universities') return [UNIVERSITY_COLUMN, LEARN_COLUMN, SUPPORT_COLUMN]
  if (audience === 'students') return [STUDENT_COLUMN, LEARN_COLUMN, SUPPORT_COLUMN]
  return [STUDENT_COLUMN, UNIVERSITY_COLUMN, LEARN_COLUMN, SUPPORT_COLUMN]
}

// Brief, Fix 6a trust strip, word for word.
const FACTS = [
  { icon: ShieldCheck, text: 'Independent: not an agent, no commission' },
  { icon: Landmark, text: 'An Irish company based in Cork' },
  { icon: MessageSquareText, text: 'Expert-reviewed results' },
]

const linkCls = 'text-sm leading-snug text-[color:var(--f-muted)] transition-colors hover:text-[color:var(--f-fg)]'

export function Footer() {
  const { pathname } = useLocation()
  const audience = audienceFor(pathname)
  const columns = columnsFor(audience)

  return (
    <footer className="site-footer">
      {/* Trust band: the brief's trust strip, one line on wide screens. */}
      <div className="border-b border-[color:var(--f-line)]">
        <ul className="mx-auto grid max-w-6xl gap-4 px-6 py-6 sm:grid-cols-3">
          {FACTS.map((f) => (
            <li key={f.text} className="flex items-center gap-3 text-sm font-medium">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[color:var(--f-chip)] text-[color:var(--f-accent)]">
                <f.icon className="h-4 w-4" aria-hidden />
              </span>
              {f.text}
            </li>
          ))}
        </ul>
      </div>

      <div className="mx-auto max-w-6xl px-6 pb-8 pt-12">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-3">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <BloomMark className="h-8 w-8" />
              <span className="text-xl font-bold tracking-tight">BloomAbroad</span>
            </Link>
            <p className="mt-4 max-w-xs text-base leading-relaxed text-[color:var(--f-muted)]">
              Helping students and universities get enrolment-ready.
            </p>
            <a
              href={`mailto:${COMPANY.helloEmail}`}
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-[color:var(--f-line)] px-4 py-2 text-sm font-medium transition-colors hover:border-[color:var(--f-accent)]"
            >
              <Mail className="h-4 w-4 text-[color:var(--f-accent)]" aria-hidden />
              {COMPANY.helloEmail}
            </a>
            {audience && (
              <p className="mt-5 text-sm">
                <Link
                  to={audience === 'students' ? '/universities' : '/students'}
                  className="font-semibold text-[color:var(--f-accent)] underline-offset-4 hover:underline"
                >
                  {audience === 'students' ? 'I represent a university →' : "I'm a student or parent →"}
                </Link>
              </p>
            )}
          </div>

          {/* Link columns */}
          <nav
            aria-label="Site"
            className={`grid grid-cols-2 gap-x-6 gap-y-10 lg:col-span-9 ${columns.length === 4 ? 'md:grid-cols-4' : 'md:grid-cols-3'}`}
          >
            {columns.map((col) => (
              <div key={col.title}>
                <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[color:var(--f-accent)]">
                  {col.title}
                </h2>
                <ul className="mt-4 space-y-3">
                  {col.links
                    .filter((l) => l.ready !== false)
                    .map((l) => (
                      <li key={l.label}>
                        <Link to={l.href} className={linkCls}>
                          {l.label}
                        </Link>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {/* Legal and company */}
        <div className="mt-12 border-t border-[color:var(--f-line)] pt-6">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <nav aria-label="Legal" className="flex flex-wrap gap-x-6 gap-y-2">
              <Link to="/privacy" className={linkCls}>
                Privacy Notice
              </Link>
              <Link to="/terms" className={linkCls}>
                Terms of Service
              </Link>
              <Link to="/cookies" className={linkCls}>
                Cookie Notice
              </Link>
              <button type="button" onClick={openCookieSettings} className={linkCls}>
                Cookie settings
              </button>
              <Link to="/complaints" className={linkCls}>
                Complaints
              </Link>
            </nav>
            <div className="flex items-center gap-5">
              {SOCIALS.length > 0 && (
                <div className="flex flex-wrap gap-x-5 gap-y-2">
                  {SOCIALS.map((s) => (
                    <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className={linkCls}>
                      {s.label}
                    </a>
                  ))}
                </div>
              )}
              <a
                href="#top"
                onClick={(e) => {
                  e.preventDefault()
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[color:var(--f-line)] px-3.5 py-2 text-sm font-medium transition-colors hover:border-[color:var(--f-accent)]"
              >
                <ArrowUp className="h-4 w-4" aria-hidden />
                Back to top
              </a>
            </div>
          </div>
          <div className="mt-6 space-y-1 text-[13px] leading-relaxed text-[color:var(--f-muted)]">
            <p>
              BloomAbroad is a trading name of {COMPANY.legalName}, registered in Ireland. Company no.{' '}
              {COMPANY.croNumber} · Registered office: {COMPANY.registeredOffice}
            </p>
            <p>© 2026 {COMPANY.legalName}. All rights reserved.</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
