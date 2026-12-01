import { FOUNDER, METHODOLOGY_ADVISER } from './site'

/**
 * The people on /about. Every paragraph is the brief's text WORD FOR WORD (Fix 7,
 * pages 20 and 21). Do not shorten or reword it.
 *
 * PHOTOS: set `photo` to a file in /public (for example '/team/remi.jpg') once the
 * photos arrive. Until then the page shows their initials.
 */
export type Person = {
  id: 'remi' | 'olaniyi'
  name: string
  role: string
  initials: string
  photo: string | null
  /** Describes the photo for screen readers once there is one. */
  photoAlt: string
  bio: string[]
  quote?: string
}

export const PEOPLE: Person[] = [
  {
    id: 'remi',
    name: FOUNDER.name,
    role: FOUNDER.title,
    initials: 'RK',
    photo: null,
    photoAlt: `${FOUNDER.name}, ${FOUNDER.title} of BloomAbroad`,
    bio: [
      'From Nigeria and living in Ireland for over two decades, Remi studied here herself, so she knows first-hand what it takes to build a future in a new country.',
      "For more than ten years, she co-founded and led Solid-Link Consulting, an international education consultancy that supported around 500 students, most of them applying to study in Ireland. Along the way, she saw the same pattern again and again: capable students who found out they weren't ready only after the fees were paid and the months had passed.",
      "BloomAbroad is her answer. It's an independent way for students to see where they stand before they apply, and for universities to see which applications are ready to progress.",
      "Before and alongside international education, Remi worked in Cork as a software quality analyst for multinationals and small businesses, and in programme management, business analysis and digital transformation. That experience shapes how BloomAbroad works: every assessment follows a consistent, tested process, and every result is checked before it's issued.",
    ],
    quote:
      "Every student deserves to know where they stand before they apply. That's what BloomAbroad is for.",
  },
  {
    id: 'olaniyi',
    name: METHODOLOGY_ADVISER.name,
    role: METHODOLOGY_ADVISER.title,
    initials: 'OK',
    photo: null,
    photoAlt: `${METHODOLOGY_ADVISER.name}, ${METHODOLOGY_ADVISER.title} at BloomAbroad`,
    bio: [
      "Dr Kolawole designed BloomAbroad's readiness methodology. He holds a PhD in social science, specialising in migration and diversity, and a master's in migration and diaspora studies, both from University College Cork, where he has also lectured.",
      'Having studied and lived in Ireland for more than two decades, he brings both research and lived experience to understanding the journey international students make. A conference speaker, he advises on international education and global mobility, and brings expertise in equality, diversity and inclusion developed through research and practice.',
      "He is a co-founder of Solid-Link Consulting, the international education consultancy whose documented student journeys informed BloomAbroad's readiness scenarios.",
    ],
  },
]
