/**
 * availability.ts
 *
 * Pure logic for the two "pause" modes:
 *   • Breathing Space — short mental-health break (1 day / 3 days / 1 week)
 *   • Holiday Mode    — date-ranged absence (departure → return)
 *
 * All functions accept an optional `today` parameter so they are
 * trivially testable with arbitrary reference dates.
 */

// ─── Shared helpers ───────────────────────────────────────────────────────────

/** Add `days` to an ISO date string, return a new ISO date string. */
export function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().split('T')[0]
}

/** Format an ISO date string as "14 Jun", "3 Jan", etc. */
export function formatShortDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00Z')
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
}

/** Days between today and a future ISO date (0 if already past). */
export function daysUntil(dateStr: string, today: Date = new Date()): number {
  const target = new Date(dateStr + 'T00:00:00Z')
  const todayMidnight = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())
  )
  return Math.max(0, Math.ceil((target.getTime() - todayMidnight.getTime()) / 86_400_000))
}

// ─── Breathing Space ──────────────────────────────────────────────────────────

export type BreathingDuration = '1 day' | '3 days' | '1 week'

export const BREATHING_DURATIONS: BreathingDuration[] = ['1 day', '3 days', '1 week']

/** Number of calendar days each duration option represents. */
export function breathingDurationDays(duration: BreathingDuration): number {
  switch (duration) {
    case '1 day':  return 1
    case '3 days': return 3
    case '1 week': return 7
  }
}

/** Date the breathing-space window expires. */
export function breathingExpiresAt(activeSince: string, duration: BreathingDuration): Date {
  const days = breathingDurationDays(duration)
  return new Date(addDays(activeSince, days) + 'T00:00:00Z')
}

/**
 * Is breathing space currently active?
 * Returns false if the expiry has already passed.
 */
export function isBreathingActive(
  enabled: boolean,
  activeSince: string | undefined,
  duration: BreathingDuration,
  today: Date = new Date()
): boolean {
  if (!enabled || !activeSince) return false
  const expires = breathingExpiresAt(activeSince, duration)
  const todayMidnight = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())
  )
  return todayMidnight < expires
}

/** Days remaining in the breathing-space window (0 = expires today or already past). */
export function breathingDaysLeft(
  activeSince: string,
  duration: BreathingDuration,
  today: Date = new Date()
): number {
  const expires = breathingExpiresAt(activeSince, duration)
  const todayMidnight = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())
  )
  return Math.max(0, Math.ceil((expires.getTime() - todayMidnight.getTime()) / 86_400_000))
}

/** Human-readable expiry label: "until Wed 28 May · 1 day left". */
export function breathingExpiryLabel(
  activeSince: string,
  duration: BreathingDuration,
  today: Date = new Date()
): string {
  const expires = breathingExpiresAt(activeSince, duration)
  const expiresStr = expires.toISOString().split('T')[0]
  const left = breathingDaysLeft(activeSince, duration, today)
  const dayWord = left === 1 ? 'day' : 'days'
  return `until ${formatShortDate(expiresStr)} · ${left} ${dayWord} left`
}

// ─── Holiday Mode ─────────────────────────────────────────────────────────────

export type HolidayPreset = '1 week' | '2 weeks' | '3 weeks'

export const HOLIDAY_PRESETS: HolidayPreset[] = ['1 week', '2 weeks', '3 weeks']

/** Number of days each preset covers. */
export function holidayPresetDays(preset: HolidayPreset): number {
  switch (preset) {
    case '1 week':  return 7
    case '2 weeks': return 14
    case '3 weeks': return 21
  }
}

/** Calculate a return date from a departure date + preset. */
export function applyHolidayPreset(departureDate: string, preset: HolidayPreset): string {
  return addDays(departureDate, holidayPresetDays(preset))
}

/**
 * Is the user currently on holiday?
 * True only when enabled AND today falls within [departure, return] inclusive.
 */
export function isOnHoliday(
  enabled: boolean,
  departureDate: string,
  returnDate: string,
  today: Date = new Date()
): boolean {
  if (!enabled) return false
  const todayMidnight = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())
  )
  const dep = new Date(departureDate + 'T00:00:00Z')
  const ret = new Date(returnDate  + 'T00:00:00Z')
  return todayMidnight >= dep && todayMidnight <= ret
}

/**
 * Has the holiday window already passed?
 * Used to auto-deactivate holiday mode on the return date.
 */
export function isHolidayExpired(
  returnDate: string,
  today: Date = new Date()
): boolean {
  const todayMidnight = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())
  )
  const ret = new Date(returnDate + 'T00:00:00Z')
  return todayMidnight > ret
}

/** Days remaining until return date (0 on the return day itself). */
export function holidayDaysRemaining(returnDate: string, today: Date = new Date()): number {
  return daysUntil(returnDate, today)
}

/** Days until departure (0 if already departed or past). */
export function daysUntilDeparture(departureDate: string, today: Date = new Date()): number {
  return daysUntil(departureDate, today)
}

/** Validate a departure + return date pair. */
export interface HolidayValidation {
  valid: boolean
  error?: string
}

export function validateHolidayDates(
  departureDate: string,
  returnDate: string,
  today: Date = new Date()
): HolidayValidation {
  if (!departureDate || departureDate.length !== 10)
    return { valid: false, error: 'Enter a departure date (YYYY-MM-DD)' }
  if (!returnDate || returnDate.length !== 10)
    return { valid: false, error: 'Enter a return date (YYYY-MM-DD)' }

  const dep = new Date(departureDate + 'T00:00:00Z')
  const ret = new Date(returnDate   + 'T00:00:00Z')

  if (isNaN(dep.getTime()))  return { valid: false, error: 'Departure date is invalid' }
  if (isNaN(ret.getTime()))  return { valid: false, error: 'Return date is invalid' }
  if (ret <= dep)            return { valid: false, error: 'Return must be after departure' }

  return { valid: true }
}

/**
 * Combined "paused" check — is ANY pause mode currently active?
 * Used to suppress nudges, event suggestions, connection decay.
 */
export function isAvailabilityPaused(
  breathingEnabled: boolean,
  breathingActiveSince: string | undefined,
  breathingDuration: BreathingDuration,
  holidayEnabled: boolean,
  holidayDeparture: string,
  holidayReturn: string,
  today: Date = new Date()
): boolean {
  return (
    isBreathingActive(breathingEnabled, breathingActiveSince, breathingDuration, today) ||
    isOnHoliday(holidayEnabled, holidayDeparture, holidayReturn, today)
  )
}
