import {
  haversineKm,
  daysIntoFatherhood,
  weeksIntoFatherhood,
  interestScore,
  proximityScore,
  stageScore,
  computeMatchScore,
  rankCandidates,
  connectionHealthState,
  isStepValid,
  findOverlappingSlots,
} from '../utils/matching'
import type { ActivityPref } from '../types/index'

const TODAY = new Date('2026-05-25')

// ─── haversineKm ──────────────────────────────────────────────────────────────
describe('haversineKm', () => {
  test('returns 0 for identical coordinates', () => {
    expect(haversineKm(51.5, -0.1, 51.5, -0.1)).toBe(0)
  })

  test('returns ~111 km per degree of latitude', () => {
    const d = haversineKm(0, 0, 1, 0)
    expect(d).toBeGreaterThan(110)
    expect(d).toBeLessThan(112)
  })

  test('returns ~0.8 km for nearby Clapham postcodes', () => {
    // SW11 3BE vs SW11 4GH rough coords
    const d = haversineKm(51.468, -0.165, 51.472, -0.158)
    expect(d).toBeGreaterThan(0.5)
    expect(d).toBeLessThan(1.2)
  })

  test('is symmetric — same distance A→B as B→A', () => {
    const d1 = haversineKm(51.5, -0.1, 51.55, -0.08)
    const d2 = haversineKm(51.55, -0.08, 51.5, -0.1)
    expect(Math.abs(d1 - d2)).toBeLessThan(0.001)
  })
})

// ─── daysIntoFatherhood ───────────────────────────────────────────────────────
describe('daysIntoFatherhood', () => {
  test('returns positive days for past date', () => {
    const days = daysIntoFatherhood('2025-10-08', TODAY)
    expect(days).toBeGreaterThan(200)
    expect(days).toBeLessThan(300)
  })

  test('returns negative days for future date (expectant dad)', () => {
    const days = daysIntoFatherhood('2026-08-01', TODAY)
    expect(days).toBeLessThan(0)
  })

  test('returns ~0 for today', () => {
    const days = daysIntoFatherhood('2026-05-25', TODAY)
    expect(days).toBe(0)
  })

  test('returns exactly 7 for a week ago', () => {
    const days = daysIntoFatherhood('2026-05-18', TODAY)
    expect(days).toBe(7)
  })
})

// ─── weeksIntoFatherhood ──────────────────────────────────────────────────────
describe('weeksIntoFatherhood', () => {
  test('floors to whole weeks', () => {
    const weeks = weeksIntoFatherhood('2026-05-11', TODAY)  // 14 days ago
    expect(weeks).toBe(2)
  })

  test('baby born exactly 32 weeks ago', () => {
    const dob = new Date(TODAY)
    dob.setDate(dob.getDate() - 32 * 7)
    const weeks = weeksIntoFatherhood(dob.toISOString().split('T')[0], TODAY)
    expect(weeks).toBe(32)
  })
})

// ─── interestScore ────────────────────────────────────────────────────────────
describe('interestScore', () => {
  test('returns 1.0 when both like everything', () => {
    const interests: Record<string, ActivityPref> = { coffee: 'like', park: 'like', pub: 'like' }
    expect(interestScore(interests, interests)).toBeCloseTo(1.0, 1)
  })

  test('returns lower score when there are conflicts', () => {
    const a: Record<string, ActivityPref> = { coffee: 'like', soft_play: 'dislike' }
    const b: Record<string, ActivityPref> = { coffee: 'like', soft_play: 'like' }
    const conflict = interestScore(a, b)
    const noConflict = interestScore({ coffee: 'like' }, { coffee: 'like' })
    expect(conflict).toBeLessThan(noConflict)
  })

  test('mutual dislikes are more compatible than a conflict', () => {
    const mutualDislike = interestScore(
      { soft_play: 'dislike' },
      { soft_play: 'dislike' }
    )
    const conflict = interestScore(
      { soft_play: 'like' },
      { soft_play: 'dislike' }
    )
    expect(mutualDislike).toBeGreaterThan(conflict)
  })

  test('returns 0.5 for empty interests', () => {
    expect(interestScore({}, {})).toBe(0.5)
  })

  test('is bounded between 0 and 1', () => {
    const allConflict: Record<string, ActivityPref> = {
      coffee: 'like', pub: 'like', park: 'like', soft_play: 'like',
    }
    const opposites: Record<string, ActivityPref> = {
      coffee: 'dislike', pub: 'dislike', park: 'dislike', soft_play: 'dislike',
    }
    const score = interestScore(allConflict, opposites)
    expect(score).toBeGreaterThanOrEqual(0)
    expect(score).toBeLessThanOrEqual(1)
  })
})

// ─── proximityScore ───────────────────────────────────────────────────────────
describe('proximityScore', () => {
  test('returns 1 for 0 km distance', () => {
    expect(proximityScore(0)).toBe(1)
  })

  test('returns 0 at the radius boundary', () => {
    expect(proximityScore(10, 10)).toBe(0)
  })

  test('returns 0 beyond the radius', () => {
    expect(proximityScore(15, 10)).toBe(0)
  })

  test('returns 0.5 at half radius', () => {
    expect(proximityScore(5, 10)).toBeCloseTo(0.5, 5)
  })

  test('uses 10km default radius', () => {
    expect(proximityScore(10)).toBe(0)
    expect(proximityScore(0)).toBe(1)
  })
})

// ─── stageScore ───────────────────────────────────────────────────────────────
describe('stageScore', () => {
  test('returns 1 for 0 days difference', () => {
    expect(stageScore(0)).toBe(1)
  })

  test('returns 0 at the window boundary', () => {
    expect(stageScore(90, 90)).toBe(0)
  })

  test('returns 0 beyond the window', () => {
    expect(stageScore(120, 90)).toBe(0)
  })

  test('returns 0.5 at half the window', () => {
    expect(stageScore(45, 90)).toBeCloseTo(0.5, 5)
  })
})

// ─── computeMatchScore ────────────────────────────────────────────────────────
describe('computeMatchScore', () => {
  const base = {
    distanceKm: 0.8,
    userChildDob: '2025-10-08',
    candidateChildDob: '2025-10-02',
    userInterests: { coffee: 'like' as ActivityPref, park: 'like' as ActivityPref },
    candidateInterests: { coffee: 'like' as ActivityPref, park: 'like' as ActivityPref },
    today: TODAY,
  }

  test('returns a number between 0 and 100', () => {
    const score = computeMatchScore(base)
    expect(score).toBeGreaterThanOrEqual(0)
    expect(score).toBeLessThanOrEqual(100)
  })

  test('nearby same-stage like-minded dads score > 80', () => {
    const score = computeMatchScore(base)
    expect(score).toBeGreaterThan(80)
  })

  test('far-away dad scores lower', () => {
    const near = computeMatchScore({ ...base, distanceKm: 0.5 })
    const far = computeMatchScore({ ...base, distanceKm: 9 })
    expect(near).toBeGreaterThan(far)
  })

  test('same-stage dad scores higher than different-stage', () => {
    const sameStage = computeMatchScore({ ...base, candidateChildDob: '2025-10-05' })
    const diffStage = computeMatchScore({ ...base, candidateChildDob: '2024-01-01' })
    expect(sameStage).toBeGreaterThan(diffStage)
  })

  test('compatible interests boost score', () => {
    const compatible = computeMatchScore({
      ...base,
      userInterests: { coffee: 'like', soft_play: 'dislike' },
      candidateInterests: { coffee: 'like', soft_play: 'dislike' },
    })
    const conflicting = computeMatchScore({
      ...base,
      userInterests: { coffee: 'like', soft_play: 'dislike' },
      candidateInterests: { coffee: 'dislike', soft_play: 'like' },
    })
    expect(compatible).toBeGreaterThan(conflicting)
  })

  test('returns integer', () => {
    const score = computeMatchScore(base)
    expect(score).toBe(Math.round(score))
  })
})

// ─── rankCandidates ───────────────────────────────────────────────────────────
describe('rankCandidates', () => {
  const userDob = '2025-10-08'
  const userInterests: Record<string, ActivityPref> = { coffee: 'like', park: 'like' }

  const candidates = [
    {
      id: 'far',
      name: 'Far Dad',
      avatarSeed: 'far',
      postcode: 'E1 6RF',
      childDob: '2024-01-01',   // very different stage
      distanceKm: 9.5,
      interests: { coffee: 'dislike' as ActivityPref },
      matchScore: 20,
      calendarConnected: false,
    },
    {
      id: 'near',
      name: 'Near Dad',
      avatarSeed: 'near',
      postcode: 'SW11 4GH',
      childDob: '2025-10-02',   // same stage
      distanceKm: 0.8,
      interests: { coffee: 'like' as ActivityPref, park: 'like' as ActivityPref },
      matchScore: 90,
      calendarConnected: true,
    },
  ]

  test('sorts highest-scoring candidate first', () => {
    const ranked = rankCandidates(candidates, userDob, userInterests, TODAY)
    expect(ranked[0].id).toBe('near')
  })

  test('does not mutate the input array', () => {
    const original = [...candidates]
    rankCandidates(candidates, userDob, userInterests, TODAY)
    expect(candidates[0].id).toBe(original[0].id)
  })

  test('returns same number of candidates', () => {
    const ranked = rankCandidates(candidates, userDob, userInterests, TODAY)
    expect(ranked).toHaveLength(candidates.length)
  })
})

// ─── connectionHealthState ────────────────────────────────────────────────────
describe('connectionHealthState', () => {
  test('engaged for ≤14 days', () => {
    expect(connectionHealthState(0)).toBe('engaged')
    expect(connectionHealthState(7)).toBe('engaged')
    expect(connectionHealthState(14)).toBe('engaged')
  })

  test('active for 15–30 days', () => {
    expect(connectionHealthState(15)).toBe('active')
    expect(connectionHealthState(30)).toBe('active')
  })

  test('paused for 31–60 days', () => {
    expect(connectionHealthState(31)).toBe('paused')
    expect(connectionHealthState(60)).toBe('paused')
  })

  test('dormant for >60 days', () => {
    expect(connectionHealthState(61)).toBe('dormant')
    expect(connectionHealthState(365)).toBe('dormant')
  })
})

// ─── isStepValid ──────────────────────────────────────────────────────────────
describe('isStepValid', () => {
  const base = { name: 'James', postcode: 'SW11 3BE', childDob: '2025-10-08' }

  test('step 0 invalid when name is empty', () => {
    expect(isStepValid(0, { ...base, name: '' })).toBe(false)
  })

  test('step 0 invalid when name is single char', () => {
    expect(isStepValid(0, { ...base, name: 'J' })).toBe(false)
  })

  test('step 0 valid with name ≥ 2 chars', () => {
    expect(isStepValid(0, { ...base, name: 'Jo' })).toBe(true)
    expect(isStepValid(0, base)).toBe(true)
  })

  test('step 1 invalid when postcode is too short', () => {
    expect(isStepValid(1, { ...base, postcode: 'SW1' })).toBe(false)
  })

  test('step 1 valid with postcode ≥ 5 chars', () => {
    expect(isStepValid(1, base)).toBe(true)
    expect(isStepValid(1, { ...base, postcode: 'SW112' })).toBe(true)
  })

  test('step 2 invalid when childDob is not 10 chars', () => {
    expect(isStepValid(2, { ...base, childDob: '2025-10' })).toBe(false)
    expect(isStepValid(2, { ...base, childDob: '' })).toBe(false)
  })

  test('step 2 valid with full ISO date', () => {
    expect(isStepValid(2, base)).toBe(true)
  })

  test('steps 3 and 4 always valid', () => {
    expect(isStepValid(3, { name: '', postcode: '', childDob: '' })).toBe(true)
    expect(isStepValid(4, { name: '', postcode: '', childDob: '' })).toBe(true)
  })

  test('returns false for unknown step', () => {
    expect(isStepValid(99, base)).toBe(false)
  })
})

// ─── findOverlappingSlots ─────────────────────────────────────────────────────
describe('findOverlappingSlots', () => {
  test('finds overlap when both dads are free same morning', () => {
    const user = [{ dayOfWeek: 1, hourStart: 8, hourEnd: 12 }]
    const candidate = [{ dayOfWeek: 1, hourStart: 9, hourEnd: 11 }]
    const overlaps = findOverlappingSlots(user, candidate)
    expect(overlaps).toHaveLength(1)
    expect(overlaps[0]).toEqual({ dayOfWeek: 1, hourStart: 9, hourEnd: 11 })
  })

  test('returns empty when on different days', () => {
    const user = [{ dayOfWeek: 1, hourStart: 9, hourEnd: 12 }]
    const candidate = [{ dayOfWeek: 3, hourStart: 9, hourEnd: 12 }]
    expect(findOverlappingSlots(user, candidate)).toHaveLength(0)
  })

  test('returns empty when windows do not overlap', () => {
    const user = [{ dayOfWeek: 2, hourStart: 8, hourEnd: 10 }]
    const candidate = [{ dayOfWeek: 2, hourStart: 11, hourEnd: 13 }]
    expect(findOverlappingSlots(user, candidate)).toHaveLength(0)
  })

  test('ignores overlaps shorter than 1 hour', () => {
    const user = [{ dayOfWeek: 0, hourStart: 8, hourEnd: 9 }]
    const candidate = [{ dayOfWeek: 0, hourStart: 8, hourEnd: 8 }]
    expect(findOverlappingSlots(user, candidate)).toHaveLength(0)
  })

  test('finds multiple overlapping slots across different days', () => {
    const user = [
      { dayOfWeek: 1, hourStart: 9, hourEnd: 12 },
      { dayOfWeek: 4, hourStart: 14, hourEnd: 17 },
    ]
    const candidate = [
      { dayOfWeek: 1, hourStart: 10, hourEnd: 13 },
      { dayOfWeek: 4, hourStart: 15, hourEnd: 18 },
    ]
    const overlaps = findOverlappingSlots(user, candidate)
    expect(overlaps).toHaveLength(2)
  })

  test('handles empty user windows', () => {
    const candidate = [{ dayOfWeek: 1, hourStart: 9, hourEnd: 12 }]
    expect(findOverlappingSlots([], candidate)).toHaveLength(0)
  })

  test('handles empty candidate windows', () => {
    const user = [{ dayOfWeek: 1, hourStart: 9, hourEnd: 12 }]
    expect(findOverlappingSlots(user, [])).toHaveLength(0)
  })
})
