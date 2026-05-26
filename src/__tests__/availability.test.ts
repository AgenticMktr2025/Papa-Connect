import {
  addDays,
  formatShortDate,
  daysUntil,
  // Breathing Space
  breathingDurationDays,
  breathingExpiresAt,
  isBreathingActive,
  breathingDaysLeft,
  breathingExpiryLabel,
  // Holiday Mode
  holidayPresetDays,
  applyHolidayPreset,
  isOnHoliday,
  isHolidayExpired,
  holidayDaysRemaining,
  daysUntilDeparture,
  validateHolidayDates,
  formatShortDate as fmtDate,
  isAvailabilityPaused,
} from '../utils/availability'
import type { BreathingDuration, HolidayPreset } from '../types/index'

const TODAY = new Date('2026-05-25')

// ─── addDays ──────────────────────────────────────────────────────────────────
describe('addDays', () => {
  test('adds positive days', () => {
    expect(addDays('2026-05-25', 7)).toBe('2026-06-01')
  })

  test('adds zero days returns same date', () => {
    expect(addDays('2026-05-25', 0)).toBe('2026-05-25')
  })

  test('crosses month boundary', () => {
    expect(addDays('2026-01-28', 5)).toBe('2026-02-02')
  })

  test('crosses year boundary', () => {
    expect(addDays('2026-12-28', 7)).toBe('2027-01-04')
  })

  test('handles 14 days correctly', () => {
    expect(addDays('2026-07-12', 14)).toBe('2026-07-26')
  })
})

// ─── formatShortDate ──────────────────────────────────────────────────────────
describe('formatShortDate', () => {
  test('formats a June date', () => {
    expect(formatShortDate('2026-06-14')).toMatch(/14\s*Jun/)
  })

  test('formats a January date', () => {
    expect(formatShortDate('2027-01-03')).toMatch(/3\s*Jan/)
  })

  test('formats correctly for single-digit day', () => {
    expect(formatShortDate('2026-07-05')).toMatch(/5\s*Jul/)
  })
})

// ─── daysUntil ────────────────────────────────────────────────────────────────
describe('daysUntil', () => {
  test('returns 7 for a week in the future', () => {
    expect(daysUntil('2026-06-01', TODAY)).toBe(7)
  })

  test('returns 0 for today', () => {
    expect(daysUntil('2026-05-25', TODAY)).toBe(0)
  })

  test('returns 0 for a past date', () => {
    expect(daysUntil('2026-05-01', TODAY)).toBe(0)
  })

  test('returns 1 for tomorrow', () => {
    expect(daysUntil('2026-05-26', TODAY)).toBe(1)
  })
})

// ─── breathingDurationDays ────────────────────────────────────────────────────
describe('breathingDurationDays', () => {
  test('1 day → 1', () => expect(breathingDurationDays('1 day')).toBe(1))
  test('3 days → 3', () => expect(breathingDurationDays('3 days')).toBe(3))
  test('1 week → 7', () => expect(breathingDurationDays('1 week')).toBe(7))
})

// ─── breathingExpiresAt ───────────────────────────────────────────────────────
describe('breathingExpiresAt', () => {
  test('expires 1 day after activation', () => {
    const exp = breathingExpiresAt('2026-05-25', '1 day')
    expect(exp.toISOString().split('T')[0]).toBe('2026-05-26')
  })

  test('expires 3 days after activation', () => {
    const exp = breathingExpiresAt('2026-05-25', '3 days')
    expect(exp.toISOString().split('T')[0]).toBe('2026-05-28')
  })

  test('expires 7 days after activation (1 week)', () => {
    const exp = breathingExpiresAt('2026-05-25', '1 week')
    expect(exp.toISOString().split('T')[0]).toBe('2026-06-01')
  })
})

// ─── isBreathingActive ────────────────────────────────────────────────────────
describe('isBreathingActive', () => {
  test('returns false when disabled', () => {
    expect(isBreathingActive(false, '2026-05-25', '3 days', TODAY)).toBe(false)
  })

  test('returns false when activeSince is undefined', () => {
    expect(isBreathingActive(true, undefined, '3 days', TODAY)).toBe(false)
  })

  test('returns true when enabled and within window', () => {
    // activated yesterday, duration 3 days → still active
    expect(isBreathingActive(true, '2026-05-24', '3 days', TODAY)).toBe(true)
  })

  test('returns false when window has expired', () => {
    // activated 5 days ago, duration 3 days → expired
    expect(isBreathingActive(true, '2026-05-20', '3 days', TODAY)).toBe(false)
  })

  test('returns true on the activation day itself', () => {
    // activated today, expires tomorrow
    expect(isBreathingActive(true, '2026-05-25', '1 day', TODAY)).toBe(true)
  })

  test('returns true for 1-week duration on day 6', () => {
    const activeSince = addDays('2026-05-25', -6)  // 6 days ago
    expect(isBreathingActive(true, activeSince, '1 week', TODAY)).toBe(true)
  })

  test('returns false for 1-week duration on day 8', () => {
    const activeSince = addDays('2026-05-25', -8)  // 8 days ago
    expect(isBreathingActive(true, activeSince, '1 week', TODAY)).toBe(false)
  })
})

// ─── breathingDaysLeft ────────────────────────────────────────────────────────
describe('breathingDaysLeft', () => {
  test('returns 3 on the activation day for 3-day duration', () => {
    expect(breathingDaysLeft('2026-05-25', '3 days', TODAY)).toBe(3)
  })

  test('returns 1 on the last day', () => {
    // activated 2 days ago, duration 3 days → 1 day left
    expect(breathingDaysLeft('2026-05-23', '3 days', TODAY)).toBe(1)
  })

  test('returns 0 when already expired', () => {
    expect(breathingDaysLeft('2026-05-10', '3 days', TODAY)).toBe(0)
  })

  test('returns 7 on the activation day for 1-week duration', () => {
    expect(breathingDaysLeft('2026-05-25', '1 week', TODAY)).toBe(7)
  })
})

// ─── breathingExpiryLabel ─────────────────────────────────────────────────────
describe('breathingExpiryLabel', () => {
  test('produces human-readable label', () => {
    const label = breathingExpiryLabel('2026-05-25', '3 days', TODAY)
    expect(label).toContain('3 days left')
    expect(label).toContain('until')
  })

  test('uses singular "day" for 1 day left', () => {
    // activated 2 days ago, 3-day duration → 1 day left
    const label = breathingExpiryLabel('2026-05-23', '3 days', TODAY)
    expect(label).toContain('1 day left')
    expect(label).not.toContain('1 days left')
  })

  test('uses plural "days" for multiple days left', () => {
    const label = breathingExpiryLabel('2026-05-25', '1 week', TODAY)
    expect(label).toContain('7 days left')
  })
})

// ─── holidayPresetDays ────────────────────────────────────────────────────────
describe('holidayPresetDays', () => {
  test('1 week → 7', () => expect(holidayPresetDays('1 week')).toBe(7))
  test('2 weeks → 14', () => expect(holidayPresetDays('2 weeks')).toBe(14))
  test('3 weeks → 21', () => expect(holidayPresetDays('3 weeks')).toBe(21))
})

// ─── applyHolidayPreset ───────────────────────────────────────────────────────
describe('applyHolidayPreset', () => {
  test('1 week from departure adds 7 days', () => {
    expect(applyHolidayPreset('2026-07-12', '1 week')).toBe('2026-07-19')
  })

  test('2 weeks from departure adds 14 days', () => {
    expect(applyHolidayPreset('2026-07-12', '2 weeks')).toBe('2026-07-26')
  })

  test('3 weeks from departure adds 21 days', () => {
    expect(applyHolidayPreset('2026-07-12', '3 weeks')).toBe('2026-08-02')
  })

  test('crosses month boundary correctly', () => {
    expect(applyHolidayPreset('2026-06-25', '1 week')).toBe('2026-07-02')
  })
})

// ─── isOnHoliday ──────────────────────────────────────────────────────────────
describe('isOnHoliday', () => {
  const dep = '2026-05-20'
  const ret = '2026-06-03'

  test('returns false when disabled', () => {
    expect(isOnHoliday(false, dep, ret, TODAY)).toBe(false)
  })

  test('returns true when today is within the window', () => {
    // TODAY = 2026-05-25, which is between May 20 and June 3
    expect(isOnHoliday(true, dep, ret, TODAY)).toBe(true)
  })

  test('returns true on the departure day', () => {
    const deptDay = new Date('2026-05-20')
    expect(isOnHoliday(true, dep, ret, deptDay)).toBe(true)
  })

  test('returns true on the return day', () => {
    const retDay = new Date('2026-06-03')
    expect(isOnHoliday(true, dep, ret, retDay)).toBe(true)
  })

  test('returns false before departure', () => {
    const before = new Date('2026-05-19')
    expect(isOnHoliday(true, dep, ret, before)).toBe(false)
  })

  test('returns false after return', () => {
    const after = new Date('2026-06-04')
    expect(isOnHoliday(true, dep, ret, after)).toBe(false)
  })

  test('returns false for future holiday (not yet departed)', () => {
    expect(isOnHoliday(true, '2026-07-12', '2026-07-26', TODAY)).toBe(false)
  })
})

// ─── isHolidayExpired ─────────────────────────────────────────────────────────
describe('isHolidayExpired', () => {
  test('returns false when return date is today', () => {
    expect(isHolidayExpired('2026-05-25', TODAY)).toBe(false)
  })

  test('returns false when return date is in the future', () => {
    expect(isHolidayExpired('2026-06-03', TODAY)).toBe(false)
  })

  test('returns true when return date was yesterday', () => {
    expect(isHolidayExpired('2026-05-24', TODAY)).toBe(true)
  })

  test('returns true when return date was weeks ago', () => {
    expect(isHolidayExpired('2026-05-01', TODAY)).toBe(true)
  })
})

// ─── holidayDaysRemaining ─────────────────────────────────────────────────────
describe('holidayDaysRemaining', () => {
  test('returns 9 when return is 9 days away', () => {
    expect(holidayDaysRemaining('2026-06-03', TODAY)).toBe(9)
  })

  test('returns 0 on the return day', () => {
    expect(holidayDaysRemaining('2026-05-25', TODAY)).toBe(0)
  })

  test('returns 0 for a past return date', () => {
    expect(holidayDaysRemaining('2026-05-10', TODAY)).toBe(0)
  })
})

// ─── daysUntilDeparture ───────────────────────────────────────────────────────
describe('daysUntilDeparture', () => {
  test('returns days until a future departure', () => {
    expect(daysUntilDeparture('2026-07-12', TODAY)).toBe(48)
  })

  test('returns 0 for departure today', () => {
    expect(daysUntilDeparture('2026-05-25', TODAY)).toBe(0)
  })

  test('returns 0 for a past departure', () => {
    expect(daysUntilDeparture('2026-05-01', TODAY)).toBe(0)
  })
})

// ─── validateHolidayDates ─────────────────────────────────────────────────────
describe('validateHolidayDates', () => {
  test('valid dates return { valid: true }', () => {
    const result = validateHolidayDates('2026-07-12', '2026-07-26', TODAY)
    expect(result.valid).toBe(true)
    expect(result.error).toBeUndefined()
  })

  test('returns error when departure is empty', () => {
    const result = validateHolidayDates('', '2026-07-26', TODAY)
    expect(result.valid).toBe(false)
    expect(result.error).toBeTruthy()
  })

  test('returns error when return is empty', () => {
    const result = validateHolidayDates('2026-07-12', '', TODAY)
    expect(result.valid).toBe(false)
    expect(result.error).toBeTruthy()
  })

  test('returns error when return date is before departure', () => {
    const result = validateHolidayDates('2026-07-26', '2026-07-12', TODAY)
    expect(result.valid).toBe(false)
    expect(result.error).toContain('after departure')
  })

  test('returns error when return equals departure', () => {
    const result = validateHolidayDates('2026-07-12', '2026-07-12', TODAY)
    expect(result.valid).toBe(false)
    expect(result.error).toBeTruthy()
  })

  test('returns error for malformed departure date', () => {
    const result = validateHolidayDates('2026-99-99', '2026-07-26', TODAY)
    expect(result.valid).toBe(false)
  })

  test('returns error when departure is too short', () => {
    const result = validateHolidayDates('2026-07', '2026-07-26', TODAY)
    expect(result.valid).toBe(false)
  })
})

// ─── isAvailabilityPaused ─────────────────────────────────────────────────────
describe('isAvailabilityPaused', () => {
  const args = (breathing: boolean, holiday: boolean) => [
    breathing,                    // breathingEnabled
    breathing ? '2026-05-25' : undefined,  // breathingActiveSince
    '3 days' as BreathingDuration,
    holiday,                      // holidayEnabled
    '2026-05-20',                 // departure (before TODAY)
    '2026-06-03',                 // return    (after TODAY)
    TODAY,
  ] as const

  test('returns false when both modes are off', () => {
    expect(isAvailabilityPaused(false, undefined, '3 days', false, '', '', TODAY)).toBe(false)
  })

  test('returns true when breathing space is active', () => {
    const [be, ba, bd, he, hd, hr, t] = args(true, false)
    expect(isAvailabilityPaused(be, ba, bd, he, hd, hr, t)).toBe(true)
  })

  test('returns true when holiday mode is active', () => {
    const [be, ba, bd, he, hd, hr, t] = args(false, true)
    expect(isAvailabilityPaused(be, ba, bd, he, hd, hr, t)).toBe(true)
  })

  test('returns true when both modes are active', () => {
    const [be, ba, bd, he, hd, hr, t] = args(true, true)
    expect(isAvailabilityPaused(be, ba, bd, he, hd, hr, t)).toBe(true)
  })
})
