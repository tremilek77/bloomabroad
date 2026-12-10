/**
 * "Coming soon" blocker (Vercel Routing Middleware: runs on the server before any page is sent).
 *
 *   ON   set SITE_PASSCODE in Vercel (Project -> Settings -> Environment Variables), then redeploy.
 *   OFF  delete SITE_PASSCODE, then redeploy. The site is public again.
 *
 * While it is on, visitors get the coming-soon page. The team opens "Team access" at the bottom
 * of it, types the passcode, and sees the real site for 30 days on that browser. Visit /__lock
 * to sign out and see what the public sees. Changing the passcode signs everyone out.
 *
 * A few pages stay open to everyone, because emails we have already sent link to them:
 * the parent/guardian page and the two notices it links to (see OPEN_PAGES).
 */
import { next } from '@vercel/functions'

declare const process: { env: Record<string, string | undefined> }

/** Keep in step with the same list in src/components/ComingSoonGuard.tsx. */
const OPEN_PAGES = ['/confirm', '/privacy', '/cookies']

/** Files the open pages and link previews need. Pages (.html), llms.txt and the sitemap stay blocked. */
const OPEN_FILES = /^\/(assets|_vercel)\/|^\/robots\.txt$|\.(js|css|png|jpe?g|webp|svg|ico|woff2?)$/i

const PASS = 'ba_preview' // proves the visitor typed the passcode
const LOCKED = 'ba_gate' // tells the app on an open page to stay on open pages
const THIRTY_DAYS = 60 * 60 * 24 * 30

const cookie = (name: string, value: string, maxAge: number, httpOnly: boolean) =>
  `${name}=${value}; Path=/; Max-Age=${maxAge}; SameSite=Lax; Secure${httpOnly ? '; HttpOnly' : ''}`

const readCookie = (req: Request, name: string) =>
  (req.headers.get('cookie') ?? '')
    .split(';')
    .map((c) => c.trim().split('='))
    .find(([k]) => k === name)?.[1]

/** The cookie holds a signature made with the passcode, never the passcode itself. */
async function passToken(passcode: string) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(passcode),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode('bloomabroad-preview'))
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/** Constant-time comparison, so timing doesn't reveal how much of a guess was right. */
function same(a: string, b: string) {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

/** Only ever send someone back to a path on this site. */
const safePath = (p: string) => (/^\/(?![/\\])[\w\-./]*$/.test(p) ? p : '/')

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

function comingSoon(returnTo: string, wrong = false) {
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>BloomAbroad: coming soon</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;
    padding:32px 24px;background:#f4f9f5;color:#12261f;text-align:center;
    font-family:system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.6}
  main{max-width:34rem}
  .brand{font-size:1.25rem;font-weight:700;color:#085041;letter-spacing:-.01em}
  h1{margin-top:2rem;font-size:clamp(2.5rem,9vw,4rem);line-height:1.05;letter-spacing:-.03em}
  p{margin-top:1.25rem;font-size:1.125rem;color:#3c4b45}
  a{color:#0f6e56;font-weight:600}
  details{margin-top:3.5rem;font-size:.875rem;color:#5b6b65}
  summary{cursor:pointer;list-style:none;display:inline-block;padding:6px 10px}
  summary::-webkit-details-marker{display:none}
  form{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}
  input{font:inherit;font-size:1rem;padding:10px 14px;border:1px solid #b9c9c1;border-radius:999px;min-width:14rem;background:#fff;color:inherit}
  button{font:inherit;font-size:1rem;font-weight:600;padding:10px 22px;border:0;border-radius:999px;background:#085041;color:#fff;cursor:pointer}
  .err{margin-top:10px;font-size:.875rem;color:#b42318}
  @media (prefers-color-scheme:dark){
    body{background:#0b1a14;color:#eef6f1}.brand,a{color:#5ecfa5}p,details{color:#a9bdb3}
    input{background:#12261f;border-color:#2c4a3d}button{background:#5ecfa5;color:#08281d}.err{color:#ff9d92}
  }
</style>
</head>
<body>
<main>
  <div class="brand">BloomAbroad</div>
  <h1>Coming soon</h1>
  <p>BloomAbroad launches in early 2027, starting with Ireland.</p>
  <p>Questions? Email <a href="mailto:hello@bloomabroad.ie">hello@bloomabroad.ie</a></p>
  <details${wrong ? ' open' : ''}>
    <summary>Team access</summary>
    <form method="post" action="/__unlock">
      <input type="hidden" name="next" value="${esc(returnTo)}">
      <input type="password" name="passcode" placeholder="Passcode" aria-label="Passcode" required autocomplete="current-password">
      <button type="submit">Enter</button>
    </form>
    ${wrong ? '<div class="err" role="alert">That passcode isn\'t right.</div>' : ''}
  </details>
</main>
</body>
</html>`
  return new Response(html, {
    // 503 tells search engines this is temporary, so they don't index the holding page.
    status: wrong ? 401 : 503,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex',
      'Retry-After': '86400',
    },
  })
}

const redirect = (to: string, setCookies: string[]) => {
  const headers = new Headers({ Location: to, 'Cache-Control': 'no-store' })
  setCookies.forEach((c) => headers.append('Set-Cookie', c))
  return new Response(null, { status: 303, headers })
}

/** Let the request through, clearing the "locked" marker if this browser still has it. */
const open = (req: Request) =>
  readCookie(req, LOCKED)
    ? next({ headers: { 'Set-Cookie': cookie(LOCKED, '', 0, false) } })
    : next()

export default async function middleware(req: Request) {
  const passcode = process.env.SITE_PASSCODE?.trim()
  if (!passcode) return open(req) // blocker switched off

  const url = new URL(req.url)
  const path = url.pathname.replace(/(.)\/$/, '$1')
  const token = await passToken(passcode)

  if (path === '/__unlock' && req.method === 'POST') {
    const form = await req.formData().catch(() => null)
    const typed = String(form?.get('passcode') ?? '').trim()
    const returnTo = safePath(String(form?.get('next') ?? '/'))
    if (!same(await passToken(typed || '-'), token)) {
      await new Promise((r) => setTimeout(r, 800)) // slows down guessing
      return comingSoon(returnTo, true)
    }
    return redirect(returnTo, [cookie(PASS, token, THIRTY_DAYS, true), cookie(LOCKED, '', 0, false)])
  }

  if (path === '/__lock') return redirect('/', [cookie(PASS, '', 0, true)])

  if (same(readCookie(req, PASS) ?? '', token)) return open(req)

  if (OPEN_FILES.test(path)) return next()

  if (OPEN_PAGES.includes(path)) {
    return next({ headers: { 'Set-Cookie': cookie(LOCKED, 'locked', 60 * 60, false) } })
  }

  return comingSoon(safePath(path))
}
