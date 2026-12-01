import { Check } from 'lucide-react'
import { INCLUDED } from '@/content/included'

/**
 * Hero visual for /students: what the Readiness Assessment includes, word for word
 * from the brief (Fix 8). No example applicant and no example findings.
 */
export function ReportCoversCard() {
  return (
    <div className="rounded-2xl border border-border bg-card/90 p-5 shadow-sm backdrop-blur">
      <p className="text-sm font-semibold text-heading">Readiness Assessment</p>
      <ul className="mt-4 space-y-3">
        {INCLUDED.map((item) => (
          <li key={item} className="flex gap-3 rounded-xl bg-background/50 p-3 text-sm text-foreground">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-signal" aria-hidden />
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}
