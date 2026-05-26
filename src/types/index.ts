export type RootStackParamList = {
  Splash: undefined
  Onboarding: undefined
  Main: undefined
  ConnectionDetail: { connectionId: string }
  Bump: undefined
  EventPlanner: { connectionId?: string }
  Breathing: undefined
  HolidayMode: undefined
}

// ─── Availability mode state shapes ──────────────────────────────────────────

export type BreathingDuration = '1 day' | '3 days' | '1 week'

export interface BreathingSpaceState {
  enabled: boolean
  duration: BreathingDuration
  activeSince?: string   // ISO date string — set when enabled is toggled on
}

export type HolidayPreset = '1 week' | '2 weeks' | '3 weeks'

export interface HolidayModeState {
  enabled: boolean
  departureDate: string  // YYYY-MM-DD
  returnDate: string     // YYYY-MM-DD
}

export type MainTabParamList = {
  Discover: undefined
  Connections: undefined
  Events: undefined
  Profile: undefined
}

export type ConnectionState = 'engaged' | 'active' | 'paused' | 'dormant'
export type ActivityPref = 'like' | 'neutral' | 'dislike'

export interface Activity {
  id: string
  label: string
  emoji: string
}

export interface DadProfile {
  id: string
  name: string
  avatarSeed: string
  postcode: string
  childDob: string          // ISO date string
  distanceKm: number
  interests: Record<string, ActivityPref>
  matchScore: number        // 0–100
  bio?: string
  calendarConnected: boolean
}

export interface Connection extends DadProfile {
  state: ConnectionState
  lastMetDate: string
  eventsCount: number
  nextEvent?: { title: string; date: string; location: string }
  mutualCount: number
}

export interface CalendarSlot {
  id: string
  day: string
  date: string
  time: string
  duration: string
  bothFree: boolean
}

export interface AppEvent {
  id: string
  title: string
  date: string
  time: string
  location: string
  connectionId: string
  connectionName: string
}

export interface UserProfile {
  name: string
  postcode: string
  childDob: string
  interests: Record<string, ActivityPref>
  avatarSeed: string
  calendarConnected: boolean
  connectionsCount: number
  eventsCount: number
  longestStreak: number
}
