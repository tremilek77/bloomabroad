import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/** Keep in step with OPEN_PAGES in /middleware.ts. */
const OPEN_PAGES = ['/confirm', '/privacy', '/cookies']

/**
 * While the coming-soon blocker is on, a few pages stay open (the guardian page and its
 * notices). Links inside the app change page without asking the server, so without this a
 * visitor on an open page could click through to the rest of the site. The server marks such
 * visitors with a "ba_gate" cookie; when they leave the open pages, reload so the server
 * answers and shows the coming-soon page. Does nothing when the blocker is off.
 */
export function ComingSoonGuard() {
  const { pathname } = useLocation()
  useEffect(() => {
    const locked = document.cookie.split('; ').includes('ba_gate=locked')
    if (locked && !OPEN_PAGES.includes(pathname.replace(/(.)\/$/, '$1'))) {
      window.location.reload()
    }
  }, [pathname])
  return null
}
