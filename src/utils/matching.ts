import type { DadProfile, ActivityPref } from '../types/index'

// ─── Haversine distance (km) ─────────────────────────────────────────────────
export function haversineKm(
  lat1: number, lon1: number,
  lat2: number, lon2: number
): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

// ─── Fatherhood stage (days from child DOB to today) ─────────────────────────
export function daysIntoFatherhood(childDob: string, today: Date = new Date()): number {
  const dob = new Date(childDob)
  return Math.round((today.getTime() - dob.getTime()) / 86_400_000)
}

export function weeksIntoFatherhood(childDob: string, today: Date = new Date()): number {
  return Math.floor(daysIntoFatherhood(childDob, today) / 7)
}

// ─── Interest compatibility ───────────────────────────────────────────────────
export function interestScore(
  aInterests: Record<string, ActivityPref>,
  bInterests: Record<string, ActivityPref>
): number {
  const allKeys = Array.from(
    new Set([...Object.keys(aInterests), ...Object.keys(bInterests)])
  )
  if (allKeys.length === 0) return 0.5

  let score = 0
  for (const key of allKeys) {
    const a = aInterests[key] ?? 'neutral'
    const b = bInterests[key] ?? 'neutral'

    if (a === 'like'    && b === 'like')    score += 1.0   // both enjoy it
    else if (a === 'dislike' && b === 'dislike') score += 0.5  // mutual avoidance = compatible
    else if (a === 'like' && b === 'dislike') score -= 0.5  // conflict
    else if (a === 'dislike' && b === 'like') score -= 0.5  // conflict
    else score += 0.2                                       // at least one neutral
  }
  // Normalise to 0–1
  const max = allKeys.length
  return Math.max(0, Math.min(1, (score + max) / (2 * max)))
}

// ─── Proximity score ─────────────────────────────────────────────────────────
export function proximityScore(distanceKm: number, radiusKm = 10): number {
  return Math.max(0, 1 - distanceKm / radiusKm)
}

// ─── Stage overlap score ──────────────────────────────────────────────────────
export function stageScore(daysDiffAbs: number, windowDays = 90): number {
  return Math.max(0, 1 - daysDiffAbs / windowDays)
}

// ─── Composite match score (0–100) ───────────────────────────────────────────
export interface MatchInput {
  distanceKm: number
  userChildDob: string
  candidateChildDob: string
  userInterests: Record<string, ActivityPref>
  candidateInterests: Record<string, ActivityPref>
  radiusKm?: number
  stagingWindowDays?: number
  today?: Date
}

export function computeMatchScore(input: MatchInput): number {
  const today = input.today ?? new Date()
  const userDays = daysIntoFatherhood(input.userChildDob, today)
  const candidateDays = daysIntoFatherhood(input.candidateChildDob, today)

  const proximity = proximityScore(input.distanceKm, input.radiusKm ?? 10)
  const stage = stageScore(Math.abs(userDays - candidateDays), input.stagingWindowDays ?? 90)
  const interest = interestScore(input.userInterests, input.candidateInterests)

  const composite = proximity * 0.40 + stage * 0.35 + interest * 0.25
  return Math.round(composite * 100)
}

// ─── Sort candidates by composite score ──────────────────────────────────────
export function rankCandidates(
  candidates: DadProfile[],
  userChildDob: string,
  userInterests: Record<string, ActivityPref>,
  today?: Date
): DadProfile[] {
  return [...candidates].sort((a, b) => {
    const scoreA = computeMatchScore({
      distanceKm: a.distanceKm,
      userChildDob,
      candidateChildDob: a.childDob,
      userInterests,
      candidateInterests: a.interests,
      today,
    })
    const scoreB = computeMatchScore({
      distanceKm: b.distanceKm,
      userChildDob,
      candidateChildDob: b.childDob,
      userInterests,
      candidateInterests: b.interests,
      today,
    })
    return scoreB - scoreA
  })
}

// ─── Connection health transitions ───────────────────────────────────────────
export type ConnectionState = 'engaged' | 'active' | 'paused' | 'dormant'

export function connectionHealthState(daysSinceLastMet: number): ConnectionState {
  if (daysSinceLastMet <= 14) return 'engaged'
  if (daysSinceLastMet <= 30) return 'active'
  if (daysSinceLastMet <= 60) return 'paused'
  return 'dormant'
}

// ─── Onboarding step validation ───────────────────────────────────────────────
export function isStepValid(step: number, values: {
  name: string
  postcode: string
  childDob: string
}): boolean {
  switch (step) {
    case 0: return values.name.trim().length >= 2
    case 1: return values.postcode.trim().length >= 5
    case 2: return values.childDob.length === 10   // YYYY-MM-DD
    case 3: return true  // interests always valid (defaults ok)
    case 4: return true  // done screen
    default: return false
  }
}

// ─── Slot overlap detection ───────────────────────────────────────────────────
export interface TimeWindow {
  dayOfWeek: number   // 0=Mon, 6=Sun
  hourStart: number   // 0-23
  hourEnd: number
}

export function findOverlappingSlots(
  userWindows: TimeWindow[],
  candidateWindows: TimeWindow[]
): TimeWindow[] {
  const overlaps: TimeWindow[] = []

  for (const u of userWindows) {
    for (const c of candidateWindows) {
      if (u.dayOfWeek !== c.dayOfWeek) continue
      const start = Math.max(u.hourStart, c.hourStart)
      const end = Math.min(u.hourEnd, c.hourEnd)
      if (end - start >= 1) {
        overlaps.push({ dayOfWeek: u.dayOfWeek, hourStart: start, hourEnd: end })
      }
    }
  }

  return overlaps
}
