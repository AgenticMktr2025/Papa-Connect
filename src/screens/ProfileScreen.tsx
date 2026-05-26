import React, { useState } from 'react'
import {
  View, Text, ScrollView, TouchableOpacity,
  TextInput, StyleSheet, SafeAreaView, Switch,
} from 'react-native'
import DadCardVisual from '../components/DadCardVisual'
import { MOCK_USER, ACTIVITIES } from '../data/mockData'
import {
  getAgeStage,
  getTheme,
  DEFAULT_THEME_ID,
  DEFAULT_GENDER_SYMBOL,
} from '../utils/cardUtils'
import {
  BREATHING_DURATIONS,
  HOLIDAY_PRESETS,
  type BreathingDuration,
  type HolidayPreset,
  isBreathingActive,
  breathingDaysLeft,
  breathingExpiryLabel,
  isOnHoliday,
  isHolidayExpired,
  holidayDaysRemaining,
  daysUntilDeparture,
  validateHolidayDates,
  applyHolidayPreset,
  formatShortDate,
} from '../utils/availability'
import type { BreathingSpaceState, HolidayModeState } from '../types/index'
import { Colors, Spacing, FontSize, Radius } from '../utils/theme'
import { weeksIntoFatherhood } from '../utils/matching'

// ─── Fixed "today" for demo determinism ──────────────────────────────────────
const TODAY = new Date('2026-05-25')

interface Props {
  onBump?: () => void
  /** Optional handler — renders a "Customise card →" link when provided */
  onViewCard?: () => void
}

// ─── Default mode states ──────────────────────────────────────────────────────
const DEFAULT_BREATHING: BreathingSpaceState = {
  enabled: false,
  duration: '3 days',
  activeSince: undefined,
}

const DEFAULT_HOLIDAY: HolidayModeState = {
  enabled: false,
  departureDate: '2026-07-12',
  returnDate: '2026-07-26',
}

export default function ProfileScreen({ onBump, onViewCard }: Props) {
  const user = MOCK_USER
  const [breathing, setBreathing] = useState<BreathingSpaceState>(DEFAULT_BREATHING)
  const [holiday, setHoliday] = useState<HolidayModeState>(DEFAULT_HOLIDAY)
  const [holidayError, setHolidayError] = useState<string | undefined>()

  const babyWeeks = weeksIntoFatherhood(user.childDob, TODAY)
  const ageStage = getAgeStage(user.childDob, TODAY)

  // ── Breathing Space handlers ───────────────────────────────────────────────
  const toggleBreathing = (value: boolean) => {
    setBreathing(prev => ({
      ...prev,
      enabled: value,
      activeSince: value ? TODAY.toISOString().split('T')[0] : undefined,
    }))
  }

  const setBreathingDuration = (d: BreathingDuration) => {
    setBreathing(prev => ({ ...prev, duration: d }))
  }

  const breathingCurrentlyActive = isBreathingActive(
    breathing.enabled,
    breathing.activeSince,
    breathing.duration,
    TODAY,
  )

  // ── Holiday Mode handlers ──────────────────────────────────────────────────
  const toggleHoliday = (value: boolean) => {
    if (value) {
      const validation = validateHolidayDates(holiday.departureDate, holiday.returnDate, TODAY)
      if (!validation.valid) { setHolidayError(validation.error); return }
      setHolidayError(undefined)
    }
    setHoliday(prev => ({ ...prev, enabled: value }))
  }

  const setDeparture = (date: string) => {
    setHolidayError(undefined)
    setHoliday(prev => ({ ...prev, departureDate: date }))
  }

  const setReturn = (date: string) => {
    setHolidayError(undefined)
    setHoliday(prev => ({ ...prev, returnDate: date }))
  }

  const applyPreset = (preset: HolidayPreset) => {
    if (!holiday.departureDate || holiday.departureDate.length !== 10) return
    const returnDate = applyHolidayPreset(holiday.departureDate, preset)
    setHoliday(prev => ({ ...prev, returnDate }))
    setHolidayError(undefined)
  }

  const holidayCurrentlyActive = isOnHoliday(
    holiday.enabled,
    holiday.departureDate,
    holiday.returnDate,
    TODAY,
  )
  const holidayExpired = isHolidayExpired(holiday.returnDate, TODAY)
  const daysLeft = holidayCurrentlyActive
    ? holidayDaysRemaining(holiday.returnDate, TODAY)
    : 0
  const daysAway  = !holiday.enabled ? 0 : daysUntilDeparture(holiday.departureDate, TODAY)

  // ── Status banner (shown when any mode is active) ──────────────────────────
  const anyPaused = breathingCurrentlyActive || holidayCurrentlyActive

  return (
    <SafeAreaView style={styles.root} testID="profile-screen">
      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>

        {/* ── Active status banner ──────────────────────────────────────── */}
        {anyPaused && (
          <View
            testID="paused-banner"
            style={[
              styles.pausedBanner,
              holidayCurrentlyActive ? styles.pausedBannerHoliday : styles.pausedBannerBreathing,
            ]}
          >
            <Text style={styles.pausedBannerText}>
              {holidayCurrentlyActive
                ? `🏖️ You're on holiday · back ${formatShortDate(holiday.returnDate)}`
                : `🫁 Breathing space active · ${breathingExpiryLabel(breathing.activeSince!, breathing.duration, TODAY)}`}
            </Text>
            <Text style={styles.pausedBannerSub}>
              Nudges, suggestions and connection timers are paused.
            </Text>
          </View>
        )}

        {/* ── Card section ─────────────────────────────────────────────── */}
        <View style={styles.dadCard} testID="dad-card">

          {/* Identity header */}
          <View style={styles.dadCardTop}>
            <View style={styles.nameBadgeRow}>
              <Text style={styles.dadName}>{user.name}</Text>
              {anyPaused && (
                <View testID="paused-badge" style={[
                  styles.modeBadge,
                  holidayCurrentlyActive ? styles.holidayBadge : styles.breathingBadge,
                ]}>
                  <Text style={styles.modeBadgeText}>
                    {holidayCurrentlyActive ? '🏖️ Away' : '🫁 Resting'}
                  </Text>
                </View>
              )}
            </View>
            <Text style={styles.dadMeta}>{user.postcode} · {babyWeeks}w old baby</Text>
          </View>

          {/* ── Dad Card visual ────────────────────────────────────────── */}
          <View style={styles.dadCardVisualWrap}>
            <DadCardVisual
              name={user.name}
              postcode={user.postcode}
              childDob={user.childDob}
              avatarSeed={user.avatarSeed}
              ageStage={ageStage}
              genderSymbol={DEFAULT_GENDER_SYMBOL}
              theme={getTheme(DEFAULT_THEME_ID)}
              testID="dad-card-visual"
            />
          </View>

          {onViewCard && (
            <TouchableOpacity
              testID="view-card-btn"
              onPress={onViewCard}
              style={styles.viewCardBtn}
            >
              <Text style={styles.viewCardBtnText}>Customise card →</Text>
            </TouchableOpacity>
          )}

          {/* Stats strip */}
          <View style={styles.statsStrip} testID="stats-strip">
            {[
              { label: 'Connections', value: user.connectionsCount },
              { label: 'Meetups',     value: user.eventsCount },
              { label: 'Day streak',  value: user.longestStreak },
            ].map(({ label, value }) => (
              <View key={label} style={styles.statCell}>
                <Text style={styles.statValue}>{value}</Text>
                <Text style={styles.statLabel}>{label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ── Section heading ───────────────────────────────────────────── */}
        <Text style={styles.sectionHeading}>AVAILABILITY</Text>

        {/* ══════════════════════════════════════════════════════════════
            BREATHING SPACE CARD
        ══════════════════════════════════════════════════════════════ */}
        <View
          testID="breathing-card"
          style={[styles.modeCard, breathingCurrentlyActive && styles.modeCardActive]}
        >
          {/* Header row */}
          <View style={styles.modeCardHeader}>
            <View style={styles.modeCardIconWrap}>
              <Text style={{ fontSize: 22 }}>🫁</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.modeCardTitle}>Breathing Space</Text>
              <Text style={styles.modeCardSub}>
                Need some headspace? Pause nudges and be left alone.
              </Text>
            </View>
            <Switch
              testID="breathing-toggle"
              value={breathing.enabled}
              onValueChange={toggleBreathing}
              trackColor={{ false: Colors.slate[200], true: Colors.blue[500] }}
              thumbColor={Colors.white}
            />
          </View>

          {/* Duration selector — always visible */}
          <View style={styles.durationRow}>
            <Text style={styles.durationLabel}>PAUSE FOR</Text>
            <View style={styles.durationChips}>
              {BREATHING_DURATIONS.map(d => (
                <TouchableOpacity
                  key={d}
                  testID={`breathing-duration-${d.replace(' ', '-')}`}
                  onPress={() => setBreathingDuration(d)}
                  style={[
                    styles.durationChip,
                    breathing.duration === d && styles.durationChipSelected,
                  ]}
                >
                  <Text style={[
                    styles.durationChipText,
                    breathing.duration === d && styles.durationChipTextSelected,
                  ]}>
                    {d}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Active state info */}
          {breathingCurrentlyActive && breathing.activeSince && (
            <View testID="breathing-active-info" style={styles.activeInfoBox}>
              <Text style={styles.activeInfoText}>
                🫁 Pausing nudges {breathingExpiryLabel(breathing.activeSince, breathing.duration, TODAY)}
              </Text>
              <Text style={styles.activeInfoDays}>
                {breathingDaysLeft(breathing.activeSince, breathing.duration, TODAY)} day{breathingDaysLeft(breathing.activeSince, breathing.duration, TODAY) !== 1 ? 's' : ''} remaining
              </Text>
            </View>
          )}
        </View>

        {/* ══════════════════════════════════════════════════════════════
            HOLIDAY MODE CARD
        ══════════════════════════════════════════════════════════════ */}
        <View
          testID="holiday-card"
          style={[styles.modeCard, holidayCurrentlyActive && styles.holidayCardActive]}
        >
          {/* Header row */}
          <View style={styles.modeCardHeader}>
            <View style={[styles.modeCardIconWrap, styles.holidayIconWrap]}>
              <Text style={{ fontSize: 22 }}>🏖️</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.modeCardTitle}>Holiday Mode</Text>
              <Text style={styles.modeCardSub}>
                Going away? We'll freeze connection timers and pause all suggestions.
              </Text>
            </View>
            <Switch
              testID="holiday-toggle"
              value={holiday.enabled}
              onValueChange={toggleHoliday}
              trackColor={{ false: Colors.slate[200], true: Colors.amber[500] }}
              thumbColor={Colors.white}
            />
          </View>

          {/* Date fields */}
          <View style={styles.dateFieldsWrap}>
            <View style={styles.dateField}>
              <Text style={styles.dateFieldLabel}>DEPARTURE</Text>
              <TextInput
                testID="departure-input"
                style={[styles.dateInput, holiday.enabled && styles.dateInputDisabled]}
                value={holiday.departureDate}
                onChangeText={setDeparture}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={Colors.slate[300]}
                editable={!holiday.enabled}
                keyboardType="numbers-and-punctuation"
              />
            </View>
            <View style={styles.dateFieldArrow}>
              <Text style={{ color: Colors.slate[400], fontSize: FontSize.lg }}>→</Text>
            </View>
            <View style={styles.dateField}>
              <Text style={styles.dateFieldLabel}>RETURN</Text>
              <TextInput
                testID="return-input"
                style={[styles.dateInput, holiday.enabled && styles.dateInputDisabled]}
                value={holiday.returnDate}
                onChangeText={setReturn}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={Colors.slate[300]}
                editable={!holiday.enabled}
                keyboardType="numbers-and-punctuation"
              />
            </View>
          </View>

          {/* Validation error */}
          {holidayError && (
            <View testID="holiday-error" style={styles.errorBox}>
              <Text style={styles.errorText}>⚠️ {holidayError}</Text>
            </View>
          )}

          {/* Quick presets (only when not active) */}
          {!holiday.enabled && (
            <View style={styles.presetRow}>
              <Text style={styles.presetLabel}>QUICK SET</Text>
              <View style={styles.presetChips}>
                {HOLIDAY_PRESETS.map(p => (
                  <TouchableOpacity
                    key={p}
                    testID={`holiday-preset-${p.replace(' ', '-')}`}
                    onPress={() => applyPreset(p)}
                    style={styles.presetChip}
                  >
                    <Text style={styles.presetChipText}>{p}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Active: holiday in progress */}
          {holidayCurrentlyActive && (
            <View testID="holiday-active-info" style={styles.holidayActiveBox}>
              <Text style={styles.holidayActiveTitle}>
                🏖️ You're on holiday!
              </Text>
              <Text style={styles.holidayActiveSub}>
                Back on {formatShortDate(holiday.returnDate)} · {daysLeft} day{daysLeft !== 1 ? 's' : ''} remaining
              </Text>
              <Text style={styles.holidayActiveNote}>
                Connection timers are frozen. Your connections won't decay while you're away.
              </Text>
            </View>
          )}

          {/* Upcoming: departure in the future */}
          {holiday.enabled && !holidayCurrentlyActive && !holidayExpired && (
            <View testID="holiday-upcoming-info" style={styles.holidayUpcomingBox}>
              <Text style={styles.holidayUpcomingText}>
                ✈️ Departing {formatShortDate(holiday.departureDate)}
                {daysAway > 0 ? ` · in ${daysAway} day${daysAway !== 1 ? 's' : ''}` : ' · today!'}
              </Text>
            </View>
          )}

          {/* Expired notice */}
          {holiday.enabled && holidayExpired && (
            <View testID="holiday-expired-info" style={styles.holidayExpiredBox}>
              <Text style={styles.holidayExpiredText}>
                🏠 Welcome back! Your holiday ended on {formatShortDate(holiday.returnDate)}.
              </Text>
              <TouchableOpacity
                testID="holiday-clear-btn"
                onPress={() => setHoliday(prev => ({ ...prev, enabled: false }))}
                style={styles.clearBtn}
              >
                <Text style={styles.clearBtnText}>Clear holiday mode</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* ── Interests summary ─────────────────────────────────────────── */}
        <Text style={styles.sectionHeading}>MY PREFERENCES</Text>
        <View style={styles.interestsSummary} testID="interests-summary">
          <View style={styles.interestsGroup}>
            <Text style={styles.interestsGroupLabel}>Likes</Text>
            <View style={styles.interestTags}>
              {ACTIVITIES.filter(a => user.interests[a.id] === 'like').map(a => (
                <View key={a.id} style={styles.likeTag}>
                  <Text style={styles.likeTagText}>{a.emoji} {a.label}</Text>
                </View>
              ))}
            </View>
          </View>
          {ACTIVITIES.some(a => user.interests[a.id] === 'dislike') && (
            <View style={[styles.interestsGroup, { marginTop: 10 }]}>
              <Text style={styles.interestsGroupLabel}>Not for me</Text>
              <View style={styles.interestTags}>
                {ACTIVITIES.filter(a => user.interests[a.id] === 'dislike').map(a => (
                  <View key={a.id} style={styles.dislikeTag}>
                    <Text style={styles.dislikeTagText}>{a.emoji} {a.label}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>

        {/* ── Footer actions ────────────────────────────────────────────── */}
        <View style={styles.footerActions}>
          <TouchableOpacity testID="fist-bump-btn" onPress={onBump} style={styles.bumpBtn}>
            <Text style={styles.bumpBtnText}>🤜🤛 Fist bump a dad</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  )
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.slate[50] },
  list: { padding: Spacing.md, paddingBottom: 40, gap: 12 },

  // ── Paused banner ──────────────────────────────────────────────────────────
  pausedBanner: {
    borderRadius: Radius.xl, padding: Spacing.md,
    borderWidth: 1,
  },
  pausedBannerBreathing: {
    backgroundColor: Colors.blue[50], borderColor: Colors.blue[100],
  },
  pausedBannerHoliday: {
    backgroundColor: Colors.amber[50], borderColor: Colors.amber[200],
  },
  pausedBannerText: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.slate[800], marginBottom: 4 },
  pausedBannerSub:  { fontSize: FontSize.xs, color: Colors.slate[500] },

  // ── Card section ───────────────────────────────────────────────────────────
  dadCard: {
    backgroundColor: Colors.white, borderRadius: Radius.xl,
    paddingTop: Spacing.lg, paddingBottom: Spacing.sm,
    borderWidth: 1, borderColor: Colors.slate[100], overflow: 'hidden',
  },
  dadCardTop: {
    paddingHorizontal: Spacing.lg, marginBottom: Spacing.md,
  },
  dadCardVisualWrap: {
    alignItems: 'center',
    paddingHorizontal: 0,
    marginBottom: Spacing.sm,
  },
  viewCardBtn: {
    alignSelf: 'center',
    paddingVertical: 6,
    paddingHorizontal: 16,
    marginBottom: Spacing.sm,
  },
  viewCardBtnText: {
    fontSize: FontSize.xs, fontWeight: '600', color: Colors.brand[500],
  },
  nameBadgeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  dadName:      { fontSize: FontSize.xl, fontWeight: '700', color: Colors.slate[800] },
  dadMeta:      { fontSize: FontSize.xs, color: Colors.slate[500], marginTop: 2 },
  modeBadge:    { borderRadius: Radius.full, paddingHorizontal: 8, paddingVertical: 3 },
  breathingBadge: { backgroundColor: Colors.blue[100] },
  holidayBadge:   { backgroundColor: Colors.amber[100] },
  modeBadgeText:  { fontSize: 11, fontWeight: '700', color: Colors.slate[700] },

  statsStrip: {
    flexDirection: 'row', borderTopWidth: 1, borderTopColor: Colors.slate[100],
    paddingTop: Spacing.md, marginTop: Spacing.sm,
    paddingHorizontal: Spacing.lg, paddingBottom: Spacing.md,
  },
  statCell:  { flex: 1, alignItems: 'center' },
  statValue: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.brand[600] },
  statLabel: { fontSize: 10, color: Colors.slate[500], marginTop: 2 },

  // ── Section heading ────────────────────────────────────────────────────────
  sectionHeading: {
    fontSize: 10, fontWeight: '700', color: Colors.slate[500],
    letterSpacing: 1.5, paddingHorizontal: 4, marginTop: 4,
  },

  // ── Mode cards shared ──────────────────────────────────────────────────────
  modeCard: {
    backgroundColor: Colors.white, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.slate[100], overflow: 'hidden',
  },
  modeCardActive:  { borderColor: Colors.blue[200] },
  holidayCardActive: { borderColor: Colors.amber[300] },
  modeCardHeader: {
    flexDirection: 'row', alignItems: 'flex-start',
    gap: Spacing.md, padding: Spacing.lg,
  },
  modeCardIconWrap: {
    width: 44, height: 44, borderRadius: Radius.lg,
    backgroundColor: Colors.blue[50],
    alignItems: 'center', justifyContent: 'center',
  },
  holidayIconWrap: { backgroundColor: Colors.amber[50] },
  modeCardTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.slate[800] },
  modeCardSub:   { fontSize: FontSize.xs, color: Colors.slate[500], lineHeight: 18, marginTop: 2 },

  // ── Breathing duration chips ───────────────────────────────────────────────
  durationRow: {
    paddingHorizontal: Spacing.lg, paddingBottom: Spacing.lg,
    borderTopWidth: 1, borderTopColor: Colors.slate[50], paddingTop: Spacing.md,
  },
  durationLabel: {
    fontSize: 10, fontWeight: '700', color: Colors.slate[500],
    letterSpacing: 1, marginBottom: 8,
  },
  durationChips:        { flexDirection: 'row', gap: 8 },
  durationChip: {
    flex: 1, borderWidth: 1, borderColor: Colors.slate[200],
    borderRadius: Radius.full, paddingVertical: 8, alignItems: 'center',
    backgroundColor: Colors.slate[50],
  },
  durationChipSelected: { backgroundColor: Colors.blue[500], borderColor: Colors.blue[500] },
  durationChipText:     { fontSize: FontSize.xs, fontWeight: '600', color: Colors.slate[600] },
  durationChipTextSelected: { color: Colors.white },

  // ── Breathing active info ──────────────────────────────────────────────────
  activeInfoBox: {
    marginHorizontal: Spacing.lg, marginBottom: Spacing.lg,
    backgroundColor: Colors.blue[50], borderRadius: Radius.lg,
    padding: Spacing.md, borderWidth: 1, borderColor: Colors.blue[100],
  },
  activeInfoText: { fontSize: FontSize.xs, fontWeight: '600', color: Colors.blue[700] },
  activeInfoDays: { fontSize: FontSize.xs, color: Colors.blue[600], marginTop: 4 },

  // ── Holiday date fields ────────────────────────────────────────────────────
  dateFieldsWrap: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.lg, paddingBottom: Spacing.md,
    borderTopWidth: 1, borderTopColor: Colors.slate[50], paddingTop: Spacing.md,
    gap: 8,
  },
  dateField:      { flex: 1 },
  dateFieldLabel: {
    fontSize: 10, fontWeight: '700', color: Colors.slate[500],
    letterSpacing: 1, marginBottom: 6,
  },
  dateInput: {
    borderWidth: 1, borderColor: Colors.slate[200], borderRadius: Radius.md,
    paddingHorizontal: Spacing.md, paddingVertical: 10,
    fontSize: FontSize.xs, color: Colors.slate[800], fontVariant: ['tabular-nums'],
  },
  dateInputDisabled: { backgroundColor: Colors.slate[50], color: Colors.slate[400] },
  dateFieldArrow:  { paddingTop: 22, alignItems: 'center' },

  // ── Holiday error ──────────────────────────────────────────────────────────
  errorBox: {
    marginHorizontal: Spacing.lg, marginBottom: Spacing.sm,
    backgroundColor: Colors.red[50], borderRadius: Radius.md,
    padding: Spacing.md, borderWidth: 1, borderColor: Colors.red[100],
  },
  errorText: { fontSize: FontSize.xs, color: Colors.red[600] },

  // ── Holiday presets ────────────────────────────────────────────────────────
  presetRow: {
    paddingHorizontal: Spacing.lg, paddingBottom: Spacing.lg,
  },
  presetLabel: {
    fontSize: 10, fontWeight: '700', color: Colors.slate[500],
    letterSpacing: 1, marginBottom: 8,
  },
  presetChips:     { flexDirection: 'row', gap: 8 },
  presetChip: {
    flex: 1, borderWidth: 1, borderColor: Colors.amber[200],
    borderRadius: Radius.full, paddingVertical: 8, alignItems: 'center',
    backgroundColor: Colors.amber[50],
  },
  presetChipText: { fontSize: FontSize.xs, fontWeight: '600', color: Colors.amber[700] },

  // ── Holiday active / upcoming / expired info boxes ─────────────────────────
  holidayActiveBox: {
    marginHorizontal: Spacing.lg, marginBottom: Spacing.lg,
    backgroundColor: Colors.amber[50], borderRadius: Radius.lg,
    padding: Spacing.md, borderWidth: 1, borderColor: Colors.amber[200],
  },
  holidayActiveTitle: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.amber[700], marginBottom: 4 },
  holidayActiveSub:   { fontSize: FontSize.xs, color: Colors.amber[700], marginBottom: 6 },
  holidayActiveNote:  { fontSize: FontSize.xs, color: Colors.amber[600], lineHeight: 16 },

  holidayUpcomingBox: {
    marginHorizontal: Spacing.lg, marginBottom: Spacing.lg,
    backgroundColor: Colors.brand[50], borderRadius: Radius.md,
    padding: Spacing.md, borderWidth: 1, borderColor: Colors.brand[100],
  },
  holidayUpcomingText: { fontSize: FontSize.xs, fontWeight: '600', color: Colors.brand[700] },

  holidayExpiredBox: {
    marginHorizontal: Spacing.lg, marginBottom: Spacing.lg,
    backgroundColor: Colors.slate[50], borderRadius: Radius.md,
    padding: Spacing.md, borderWidth: 1, borderColor: Colors.slate[200], gap: 8,
  },
  holidayExpiredText: { fontSize: FontSize.xs, color: Colors.slate[600] },
  clearBtn: {
    backgroundColor: Colors.white, borderRadius: Radius.md,
    paddingVertical: 8, paddingHorizontal: 12, alignSelf: 'flex-start',
    borderWidth: 1, borderColor: Colors.slate[200],
  },
  clearBtnText: { fontSize: FontSize.xs, fontWeight: '600', color: Colors.slate[700] },

  // ── Interests summary ──────────────────────────────────────────────────────
  interestsSummary: {
    backgroundColor: Colors.white, borderRadius: Radius.xl,
    padding: Spacing.lg, borderWidth: 1, borderColor: Colors.slate[100],
  },
  interestsGroup:      {},
  interestsGroupLabel: {
    fontSize: 10, fontWeight: '700', color: Colors.slate[500],
    letterSpacing: 1, marginBottom: 8,
  },
  interestTags:  { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  likeTag: {
    backgroundColor: Colors.brand[50], borderWidth: 1, borderColor: Colors.brand[100],
    borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 4,
  },
  likeTagText:    { fontSize: FontSize.xs, color: Colors.brand[700] },
  dislikeTag: {
    backgroundColor: Colors.red[50], borderWidth: 1, borderColor: Colors.red[100],
    borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 4,
  },
  dislikeTagText: { fontSize: FontSize.xs, color: Colors.red[400], textDecorationLine: 'line-through' },

  // ── Footer ─────────────────────────────────────────────────────────────────
  footerActions: { gap: 8 },
  bumpBtn: {
    backgroundColor: Colors.brand[500], borderRadius: Radius.xl,
    paddingVertical: 14, alignItems: 'center',
  },
  bumpBtnText: { fontSize: FontSize.md, fontWeight: '700', color: Colors.white },
})
