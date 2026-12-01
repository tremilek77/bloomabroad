# Where every piece of site copy comes from

The client's rule (December 2026): stay true to her documents. Do not reword, restructure or add
wording. Her text was written with legal risk in mind.

Source order agreed on 1 December 2026:
1. **Page copy:** the brief, "BloomAbroad website fixes P0 copy for developer" (4 Nov 2026), word for word.
2. **Definitions:** her FAQ documents ("FAQs for Students.docx", "FAQs for Universities.docx").
   Enrolment readiness = how well positioned an applicant is to **secure a place, satisfy visa
   requirements, and complete their course**.
3. **Student step 1:** her December wording, "Create your profile: your background, goals, and
   circumstances". Steps 2 to 4 are the brief's.
4. Where the brief and the FAQ documents differ, page copy follows the brief and definitions follow
   the FAQ documents. Example: the brief says "immigration readiness", while the FAQ definition
   names the second component "visa readiness". Both appear, each in its own place.

Copy that has to change goes back to the client first. `docs/copy-deck.md` is superseded: it was a
rewrite for website fit, which the client has rejected.

## Page by page

| Page / section | Source |
| --- | --- |
| Homepage hero, trust strip, "What is enrolment readiness?", founder line, waitlist | Brief, Fix 6a (page 14) |
| Homepage definition and the three goals | FAQ documents |
| Homepage "Who it's for", "How it works", "What BloomAbroad is, and what it is not", FAQs | Kept at the developer's request. Sentences from the brief only: Fix 6b/6c hero lines and parents line, the steps, Terms section 3, Fix 10 FAQs |
| /students, every section | Brief, Fix 6b (pages 15 and 16), in the brief's order |
| /students "What's included" | Brief, Fix 8 inclusions and Fix 10 FAQs |
| /students "What BloomAbroad is not" | Brief, Fix 3b Terms section 3 |
| /universities, every section | Brief, Fix 6c (pages 18 to 20) |
| /pricing | Brief, Fix 8 (pages 22 and 23). The comparison table uses only the brief's phrases |
| /verify | Brief, Fix 11 (page 28) |
| /nigeria | Brief, Fix 14 /nigeria page text (page 33) |
| /checklist | Brief, Fix 6b and the checklist spec (pages 16 to 18) |
| /how-we-assess | FAQ document ("What is a BloomAbroad assessment based on?"), brief Fix 6c, the steps, outcomes, Terms section 3, Fix 10 FAQs |
| /study-in-ireland | Every question and answer from "FAQs for Students", word for word. The brief (Fix 10) says these longer student FAQs move to the guides area. Only the page title, anchors and links are ours |
| /enrolment-readiness | FAQ document ("What is enrolment readiness...", "Does BloomAbroad guarantee..."), brief Fix 6a |
| FAQs everywhere | Brief, Fix 10, word for word (`src/content/faqs.ts`) |
| Forms | Brief, Fix 1: labels, button "Join the waitlist", consent wording, confirmations |
| Footer | Brief, Fix 4 tagline and labels, Fix 6a trust strip |
| Disclaimers | Brief, Fix 9 (`src/content/disclaimers.ts`) |

## Small deviations, each one deliberate

- **Dr Kolawole's name** is hidden until `/about` goes live, as agreed earlier. Where the brief names
  him, that sentence is left out, and nothing replaces it.
- **"Approximate" local prices:** the brief's own rule (Fix 8, Fix 14) while Stripe can't charge in
  naira, shillings or cedis.
- **Country list** is flat, not grouped, at the developer's request. Same countries, same order.
- **Separate student and university forms** at the developer's request. Same fields and labels.
- **Punctuation:** "Create your profile — your background, goals, and circumstances" is shown as a step
  title and a line under it, so the dash is not needed.

## Build checks

- `check-seo.mjs` no longer bans em dashes, because the client's text uses them.
- `check-voice.mjs` reports only and never fails the build. Use it on new copy before proposing it to
  the client, not on her own text.

## Search additions (December 2026)

Added without changing any visible wording: the homepage title now starts "Study in Ireland", the
new /study-in-ireland page carries her FAQ document as FAQ structured data, the organisation's
structured data lists the topics it covers (study in Ireland, studying abroad, enrolment readiness,
international admissions, Irish study visa requirements), and llms.txt, the sitemap and the footer
link to the new page.
