import { Link } from 'react-router-dom'
import { CircleAlert } from 'lucide-react'
import { PageShell } from '@/components/PageShell'
import { Section } from '@/components/blocks/Section'
import { usePageMeta } from '@/lib/seo'
import { AUDIENCE_LABEL, DRAFT_GUIDES, formatDate } from '@/content/guides'

/**
 * /review: an unlisted page where the client and Dr Kolawole read draft guides on the live
 * site. Not linked from anywhere, not in the sitemap, blocked in robots.txt and marked
 * noindex. Each draft opens at /review/<slug>. Once a guide is approved and set to
 * `published: true`, it leaves this list and appears at /guides/<slug>.
 */
export function ReviewPage() {
  usePageMeta({
    title: 'Draft guides for review | BloomAbroad',
    description: 'Draft guides waiting for review. Not published.',
    path: '/review',
    noindex: true,
  })

  return (
    <PageShell>
      <Section title="Draft guides for review" width="narrow">
        <p className="flex gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-foreground">
          <CircleAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" aria-hidden />
          <span>
            These guides are drafts. They are not listed anywhere on the site and search engines
            are asked not to index them. Each one shows what still needs checking at the top of
            its source file. Send comments or approval to the developer.
          </span>
        </p>
        <p className="mt-6 rounded-2xl border border-border bg-card p-5 text-base text-foreground">
          <Link to="/review/checkout" className="font-bold text-primary underline-offset-4 hover:underline">
            Checkout demo →
          </Link>{' '}
          <span className="text-muted-foreground">
            The payment flow as buyers will see it, with no payment taken. Switched off on the
            live site until Stripe is connected.
          </span>
        </p>
        {DRAFT_GUIDES.length === 0 ? (
          <p className="mt-8 text-base text-muted-foreground">There are no drafts waiting for review.</p>
        ) : (
          <ol className="mt-8 space-y-5">
            {DRAFT_GUIDES.map((g, i) => (
              <li key={g.slug} className="rounded-2xl border border-border bg-card p-5">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-eyebrow">
                  {i + 1}. {AUDIENCE_LABEL[g.audience]}
                </p>
                <Link
                  to={`/review/${g.slug}`}
                  className="mt-2 block text-lg font-bold leading-snug text-heading underline-offset-4 hover:text-primary hover:underline"
                >
                  {g.h1}
                </Link>
                <p className="mt-2 text-sm text-muted-foreground">
                  {g.readingMinutes} min read · Drafted {formatDate(g.datePublished)}
                </p>
              </li>
            ))}
          </ol>
        )}
      </Section>
    </PageShell>
  )
}
