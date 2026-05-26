/**
 * cardUtils.ts
 *
 * Pure logic for the Dad Card feature:
 *   • Deterministic unique card number from a seed string
 *   • Child age-stage classification with growth-metaphor icons
 *   • Gender symbol registry (Unicode, cliché-free)
 *   • Card display formatting helpers
 */

// ─── Card number ──────────────────────────────────────────────────────────────

/**
 * Generates a deterministic 12-digit card number from a seed string.
 * Uses a two-pass FNV-1a variant to produce two independent 16-bit values,
 * giving us 3 × 4-digit groups.  Always returns the same number for the
 * same seed — every dad has a permanent unique card ID.
 */
export function generateCardNumber(seed: string): string {
  let h1 = 0x811c9dc5 >>> 0
  let h2 = 0x01000193 >>> 0

  for (let i = 0; i < seed.length; i++) {
    const c = seed.charCodeAt(i)
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0
    h2 = Math.imul(h2 ^ c, 0x811c9dc5) >>> 0
  }

  const a = (h1 & 0xffff).toString().padStart(4, '0').slice(-4)
  const b = ((h1 >>> 16) & 0xffff).toString().padStart(4, '0').slice(-4)
  const c2 = (h2 & 0xffff).toString().padStart(4, '0').slice(-4)

  return `${a} ${b} ${c2}`
}

/** Full display string: "PAPA XXXX XXXX XXXX" */
export function formatCardNumber(seed: string): string {
  return `PAPA ${generateCardNumber(seed)}`
}

/** Last-4 only, for compact contexts: "··· 0471" */
export function cardNumberLast4(seed: string): string {
  const n = generateCardNumber(seed)
  return `··· ${n.slice(-4)}`
}

// ─── Age stage ────────────────────────────────────────────────────────────────

export type AgeStage =
  | 'expecting'   // EDD in future
  | 'newborn'     // 0–90 days
  | 'baby'        // 91–365 days
  | 'toddler'     // 1–3 years
  | 'child'       // 3–9 years
  | 'grown'       // 9+ years

export interface AgeStageInfo {
  stage: AgeStage
  /** Growth-metaphor emoji — gender neutral, no clichés */
  icon: string
  label: string
  ageRange: string
}

/**
 * Six stages represented as a plant growing from seed → forest tree.
 * Intentionally avoids human silhouettes, skirts, sports equipment, or
 * any symbol that carries implicit gender or cultural baggage.
 */
export const AGE_STAGES: AgeStageInfo[] = [
  { stage: 'expecting', icon: '🌰', label: 'Expecting',  ageRange: 'Due soon'     },
  { stage: 'newborn',   icon: '🌱', label: 'Newborn',    ageRange: '0–3 months'   },
  { stage: 'baby',      icon: '🌿', label: 'Baby',       ageRange: '3–12 months'  },
  { stage: 'toddler',   icon: '🍃', label: 'Toddler',    ageRange: '1–3 years'    },
  { stage: 'child',     icon: '🌳', label: 'Child',      ageRange: '3–9 years'    },
  { stage: 'grown',     icon: '🌲', label: 'Grown',      ageRange: '9+ years'     },
]

/** Derive the age stage from a child's date of birth string (ISO YYYY-MM-DD). */
export function getAgeStage(childDob: string, today: Date = new Date()): AgeStage {
  const dob = new Date(childDob)
  if (isNaN(dob.getTime())) return 'expecting'

  const days = Math.round((today.getTime() - dob.getTime()) / 86_400_000)

  if (days < 0)    return 'expecting'
  if (days <= 90)  return 'newborn'
  if (days <= 365) return 'baby'
  if (days <= 365 * 3) return 'toddler'
  if (days <= 365 * 9) return 'child'
  return 'grown'
}

export function getAgeStageInfo(stage: AgeStage): AgeStageInfo {
  return AGE_STAGES.find(s => s.stage === stage) ?? AGE_STAGES[1]
}

// ─── Gender symbols ───────────────────────────────────────────────────────────

export interface GenderOption {
  symbol: string
  label: string
  /** Accessible description */
  a11y: string
}

/**
 * Standard Unicode gender/sex symbols.
 * Displayed as-is — no colour coding, no pictorial clichés.
 * The neutral/unset option ("—") is always last.
 */
export const GENDER_OPTIONS: GenderOption[] = [
  { symbol: '♂',  label: 'Male',                a11y: 'Male sign'                          },
  { symbol: '♀',  label: 'Female',              a11y: 'Female sign'                        },
  { symbol: '⚧',  label: 'Trans / Non-binary',  a11y: 'Transgender symbol'                 },
  { symbol: '⚥',  label: 'Bigender',            a11y: 'Male and female combined sign'      },
  { symbol: '⚲',  label: 'Neutral',             a11y: 'Neuter sign'                        },
  { symbol: '—',  label: 'Prefer not to say',   a11y: 'Not specified'                      },
]

export const DEFAULT_GENDER_SYMBOL = '—'

// ─── Card display formatting ──────────────────────────────────────────────────

/** "JAMES" — card name is uppercase */
export function formatCardName(name: string): string {
  return name.toUpperCase()
}

/**
 * "MEMBER SINCE 10/25" — uses child DOB as a meaningful "since" date,
 * analogous to a card's "valid from" field.
 */
export function formatMemberSince(childDob: string): string {
  const d = new Date(childDob)
  if (isNaN(d.getTime())) return '-- / --'
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const yy = String(d.getFullYear()).slice(-2)
  return `${mm} / ${yy}`
}

/**
 * Derive the card's holographic "valid thru" — set to 5 years from
 * child DOB, giving the card a natural lifecycle.
 */
export function formatValidThru(childDob: string): string {
  const d = new Date(childDob)
  if (isNaN(d.getTime())) return '-- / --'
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const yy = String(d.getFullYear() + 5).slice(-2)
  return `${mm} / ${yy}`
}

// ─── Colour themes (card skins) ───────────────────────────────────────────────

export interface CardTheme {
  id: string
  label: string
  /** Gradient stops — start to end */
  gradientColors: [string, string, string]
  /** Chip colour */
  chipColor: string
  /** Text colour for number / name */
  textColor: string
  /** Accent for brand name + subtle highlights */
  accentColor: string
  /** Start point for LinearGradient */
  gradientStart: { x: number; y: number }
  /** End point for LinearGradient */
  gradientEnd: { x: number; y: number }
}

export const CARD_THEMES: CardTheme[] = [
  {
    id: 'obsidian',
    label: 'Obsidian',
    gradientColors: ['#1A1A1A', '#2D2D2D', '#1A1A1A'],
    chipColor: '#C8A84B',
    textColor: '#FFFFFF',
    accentColor: '#F97316',
    gradientStart: { x: 0, y: 0 },
    gradientEnd:   { x: 1, y: 1 },
  },
  {
    id: 'midnight',
    label: 'Midnight',
    gradientColors: ['#0F172A', '#1E3A5F', '#0F172A'],
    chipColor: '#C8A84B',
    textColor: '#F1F5F9',
    accentColor: '#38BDF8',
    gradientStart: { x: 0, y: 0 },
    gradientEnd:   { x: 1, y: 1 },
  },
  {
    id: 'forest',
    label: 'Forest',
    gradientColors: ['#052E16', '#14532D', '#052E16'],
    chipColor: '#C8A84B',
    textColor: '#ECFDF5',
    accentColor: '#4ADE80',
    gradientStart: { x: 0, y: 0 },
    gradientEnd:   { x: 1, y: 1 },
  },
  {
    id: 'ember',
    label: 'Ember',
    gradientColors: ['#431407', '#7C2D12', '#431407'],
    chipColor: '#C8A84B',
    textColor: '#FFF7ED',
    accentColor: '#FB923C',
    gradientStart: { x: 0, y: 0 },
    gradientEnd:   { x: 1, y: 1 },
  },
]

export const DEFAULT_THEME_ID = 'obsidian'

export function getTheme(id: string): CardTheme {
  return CARD_THEMES.find(t => t.id === id) ?? CARD_THEMES[0]
}
