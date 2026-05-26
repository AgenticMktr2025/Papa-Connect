import React, { useState } from 'react'
import {
  View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, SafeAreaView,
} from 'react-native'
import { ACTIVITIES } from '../data/mockData'
import type { ActivityPref } from '../types/index'
import { isStepValid, weeksIntoFatherhood, daysIntoFatherhood } from '../utils/matching'
import { Colors, Spacing, FontSize, Radius } from '../utils/theme'

export const TOTAL_STEPS = 5

interface Props {
  onComplete?: (profile: {
    name: string
    postcode: string
    childDob: string
    interests: Record<string, ActivityPref>
  }) => void
}

export default function OnboardingScreen({ onComplete }: Props) {
  const [step, setStep] = useState(0)
  const [name, setName] = useState('James')
  const [postcode, setPostcode] = useState('SW11 3BE')
  const [childDob, setChildDob] = useState('2025-10-08')
  const [interests, setInterests] = useState<Record<string, ActivityPref>>({
    coffee: 'like', pub: 'like', soft_play: 'dislike', park: 'like',
    sport: 'neutral', food: 'like', virtual: 'neutral', home: 'like',
  })

  const canAdvance = isStepValid(step, { name, postcode, childDob })

  const nextStep = () => {
    if (step < TOTAL_STEPS - 1) setStep(s => s + 1)
    else onComplete?.({ name, postcode, childDob, interests })
  }

  const prevStep = () => {
    if (step > 0) setStep(s => s - 1)
  }

  const cyclePref = (id: string) => {
    const cycle: ActivityPref[] = ['neutral', 'like', 'dislike']
    setInterests(prev => {
      const current = prev[id] ?? 'neutral'
      const next = cycle[(cycle.indexOf(current) + 1) % cycle.length]
      return { ...prev, [id]: next }
    })
  }

  const today = new Date('2026-05-25')
  const babyDays = daysIntoFatherhood(childDob, today)
  const babyWeeks = weeksIntoFatherhood(childDob, today)

  const prefStyle = (pref: ActivityPref) => {
    if (pref === 'like')    return { bg: Colors.emerald[50],  border: Colors.emerald[200], text: Colors.emerald[700], label: '✓ Like' }
    if (pref === 'dislike') return { bg: Colors.red[50],      border: Colors.red[100],     text: Colors.red[600],     label: '✕ Nope' }
    return                         { bg: Colors.slate[100],   border: Colors.slate[200],   text: Colors.slate[500],   label: '– OK' }
  }

  return (
    <SafeAreaView style={styles.root} testID="onboarding-screen">
      {/* Progress bar */}
      <View style={styles.progressRow}>
        {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
          <View
            key={i}
            testID={`progress-step-${i}`}
            style={[styles.progressSegment, i <= step ? styles.progressActive : styles.progressInactive]}
          />
        ))}
      </View>
      <Text style={styles.stepLabel}>Step {step + 1} of {TOTAL_STEPS}</Text>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* Step 0 — Name */}
        {step === 0 && (
          <View testID="step-name">
            <Text style={styles.emoji}>👋</Text>
            <Text style={styles.title}>Welcome, Dad.</Text>
            <Text style={styles.subtitle}>Let's build your Dad Card.</Text>
            <Text style={styles.fieldLabel}>WHAT'S YOUR NAME?</Text>
            <TextInput
              testID="name-input"
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="First name"
              placeholderTextColor={Colors.slate[300]}
            />
            <Text style={styles.hint}>Just your first name is fine.</Text>
          </View>
        )}

        {/* Step 1 — Location */}
        {step === 1 && (
          <View testID="step-location">
            <Text style={styles.emoji}>📍</Text>
            <Text style={styles.title}>Where are you based?</Text>
            <Text style={styles.subtitle}>We use your postcode to find nearby dads. Never shared.</Text>
            <Text style={styles.fieldLabel}>YOUR POSTCODE</Text>
            <TextInput
              testID="postcode-input"
              style={styles.input}
              value={postcode}
              onChangeText={t => setPostcode(t.toUpperCase())}
              placeholder="SW11 3BE"
              placeholderTextColor={Colors.slate[300]}
              autoCapitalize="characters"
            />
            <View style={styles.privacyBox}>
              <Text style={styles.privacyTitle}>🔒 Your location is private</Text>
              <Text style={styles.privacyText}>
                Other dads only see approximate distance (e.g. "0.8 km away"), never your postcode.
              </Text>
            </View>
          </View>
        )}

        {/* Step 2 — Baby DOB */}
        {step === 2 && (
          <View testID="step-baby">
            <Text style={styles.emoji}>👶</Text>
            <Text style={styles.title}>When did your journey start?</Text>
            <Text style={styles.subtitle}>We match you with dads at the same stage.</Text>
            <Text style={styles.fieldLabel}>BABY'S DATE OF BIRTH (YYYY-MM-DD)</Text>
            <TextInput
              testID="dob-input"
              style={styles.input}
              value={childDob}
              onChangeText={setChildDob}
              placeholder="2025-10-08"
              placeholderTextColor={Colors.slate[300]}
              keyboardType="numbers-and-punctuation"
            />
            {childDob.length === 10 && babyDays > 0 && (
              <View testID="age-display" style={styles.ageBox}>
                <Text style={styles.ageText}>
                  Your baby is <Text style={styles.ageHighlight}>{babyWeeks} weeks old</Text> — {babyDays} days of fatherhood.
                </Text>
              </View>
            )}
            {childDob.length === 10 && babyDays < 0 && (
              <View testID="edd-display" style={styles.eddBox}>
                <Text style={styles.eddText}>
                  {Math.abs(babyDays)} days to go — expectant dads are welcome!
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Step 3 — Interests */}
        {step === 3 && (
          <View testID="step-interests">
            <Text style={styles.emoji}>✌️</Text>
            <Text style={styles.title}>What's your style?</Text>
            <Text style={styles.subtitle}>Tap to cycle through Like / OK / Nope.</Text>
            <View style={styles.interestGrid}>
              {ACTIVITIES.map(act => {
                const pref = interests[act.id] ?? 'neutral'
                const ps = prefStyle(pref)
                return (
                  <TouchableOpacity
                    key={act.id}
                    testID={`interest-${act.id}`}
                    onPress={() => cyclePref(act.id)}
                    style={[styles.interestCard, { backgroundColor: ps.bg, borderColor: ps.border }]}
                  >
                    <Text style={styles.interestEmoji}>{act.emoji}</Text>
                    <Text style={styles.interestLabel}>{act.label}</Text>
                    <View style={[styles.prefBadge, { backgroundColor: ps.bg }]}>
                      <Text style={[styles.prefBadgeText, { color: ps.text }]}>{ps.label}</Text>
                    </View>
                  </TouchableOpacity>
                )
              })}
            </View>
          </View>
        )}

        {/* Step 4 — Done */}
        {step === 4 && (
          <View testID="step-done" style={styles.doneContainer}>
            <View style={styles.doneCheck}>
              <Text style={styles.doneCheckText}>✓</Text>
            </View>
            <Text style={styles.doneTitle}>You're all set, {name}!</Text>
            <Text style={styles.doneSubtitle}>
              We've found 4 dads near {postcode} at the same stage.
            </Text>
            {/* Dad Card preview */}
            <View style={styles.dadCard}>
              <Text style={styles.dadCardLabel}>YOUR DAD CARD</Text>
              <View style={styles.dadCardRow}>
                <View style={styles.dadCardAvatar}>
                  <Text style={styles.dadCardAvatarText}>{name[0]?.toUpperCase()}</Text>
                </View>
                <View>
                  <Text style={styles.dadCardName}>{name}</Text>
                  <Text style={styles.dadCardMeta}>{postcode} · {babyWeeks}w old baby</Text>
                </View>
              </View>
              <View style={styles.dadCardTags}>
                {ACTIVITIES.filter(a => interests[a.id] === 'like').map(a => (
                  <View key={a.id} style={styles.dadCardTag}>
                    <Text style={styles.dadCardTagText}>{a.emoji} {a.label}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Navigation buttons */}
      <View style={styles.navRow}>
        {step > 0 && step < TOTAL_STEPS - 1 && (
          <TouchableOpacity testID="back-btn" onPress={prevStep} style={styles.backBtn}>
            <Text style={styles.backBtnText}>← Back</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          testID="next-btn"
          onPress={nextStep}
          disabled={!canAdvance}
          style={[styles.nextBtn, !canAdvance && styles.nextBtnDisabled]}
        >
          <Text style={styles.nextBtnText}>
            {step < TOTAL_STEPS - 1 ? 'Next →' : 'Show me my matches →'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.white },
  progressRow: { flexDirection: 'row', gap: 4, paddingHorizontal: Spacing.xl, paddingTop: Spacing.md },
  progressSegment: { flex: 1, height: 4, borderRadius: Radius.full },
  progressActive: { backgroundColor: Colors.brand[500] },
  progressInactive: { backgroundColor: Colors.slate[200] },
  stepLabel: { fontSize: FontSize.xs, color: Colors.slate[400], fontWeight: '500', paddingHorizontal: Spacing.xl, paddingTop: 6 },
  content: { padding: Spacing.xl, paddingBottom: 100 },
  emoji: { fontSize: 40, marginBottom: Spacing.md },
  title: { fontSize: FontSize.xxl, fontWeight: '700', color: Colors.slate[800], marginBottom: 6 },
  subtitle: { fontSize: FontSize.sm, color: Colors.slate[500], lineHeight: 20, marginBottom: Spacing.xl },
  fieldLabel: { fontSize: 10, fontWeight: '700', color: Colors.slate[600], letterSpacing: 1, marginBottom: 8 },
  input: {
    borderWidth: 2,
    borderColor: Colors.slate[200],
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    fontSize: FontSize.md,
    color: Colors.slate[800],
    marginBottom: 8,
  },
  hint: { fontSize: FontSize.xs, color: Colors.slate[400] },
  privacyBox: {
    backgroundColor: Colors.brand[50],
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.brand[100],
    marginTop: Spacing.md,
  },
  privacyTitle: { fontSize: FontSize.xs, fontWeight: '700', color: Colors.brand[700], marginBottom: 4 },
  privacyText: { fontSize: FontSize.xs, color: Colors.brand[600], lineHeight: 18 },
  ageBox: { backgroundColor: Colors.slate[50], borderRadius: Radius.lg, padding: Spacing.md, marginTop: Spacing.md },
  ageText: { fontSize: FontSize.sm, color: Colors.slate[600] },
  ageHighlight: { fontWeight: '700', color: Colors.brand[600] },
  eddBox: { backgroundColor: Colors.brand[50], borderRadius: Radius.lg, padding: Spacing.md, marginTop: Spacing.md },
  eddText: { fontSize: FontSize.sm, color: Colors.brand[700] },
  interestGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: Spacing.md },
  interestCard: {
    width: '47%',
    borderWidth: 2,
    borderRadius: Radius.lg,
    padding: 12,
  },
  interestEmoji: { fontSize: 24, marginBottom: 4 },
  interestLabel: { fontSize: FontSize.xs, fontWeight: '600', color: Colors.slate[700] },
  prefBadge: { marginTop: 6, alignSelf: 'flex-start', borderRadius: Radius.full, paddingHorizontal: 8, paddingVertical: 2 },
  prefBadgeText: { fontSize: 10, fontWeight: '700' },
  doneContainer: { alignItems: 'center', paddingTop: Spacing.lg },
  doneCheck: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: Colors.brand[500], alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.lg,
  },
  doneCheckText: { fontSize: 36, color: Colors.white, fontWeight: '700' },
  doneTitle: { fontSize: FontSize.xxl, fontWeight: '700', color: Colors.slate[800], marginBottom: 8, textAlign: 'center' },
  doneSubtitle: { fontSize: FontSize.sm, color: Colors.slate[500], textAlign: 'center', marginBottom: Spacing.xl, lineHeight: 20 },
  dadCard: {
    width: '100%',
    backgroundColor: Colors.brand[500],
    borderRadius: Radius.xl,
    padding: Spacing.xl,
  },
  dadCardLabel: { fontSize: 10, color: 'rgba(255,255,255,0.7)', fontWeight: '700', letterSpacing: 1, marginBottom: 12 },
  dadCardRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: Spacing.md },
  dadCardAvatar: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center',
  },
  dadCardAvatarText: { fontSize: 20, fontWeight: '700', color: Colors.white },
  dadCardName: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.white },
  dadCardMeta: { fontSize: FontSize.xs, color: 'rgba(255,255,255,0.8)' },
  dadCardTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  dadCardTag: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  dadCardTagText: { fontSize: FontSize.xs, color: Colors.white },
  navRow: {
    flexDirection: 'row',
    gap: 10,
    padding: Spacing.xl,
    borderTopWidth: 1,
    borderTopColor: Colors.slate[100],
    backgroundColor: Colors.white,
  },
  backBtn: {
    borderWidth: 1,
    borderColor: Colors.slate[200],
    borderRadius: Radius.lg,
    paddingVertical: 14,
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
  },
  backBtnText: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.slate[600] },
  nextBtn: {
    flex: 1,
    backgroundColor: Colors.brand[500],
    borderRadius: Radius.lg,
    paddingVertical: 14,
    alignItems: 'center',
  },
  nextBtnDisabled: { backgroundColor: Colors.slate[200] },
  nextBtnText: { fontSize: FontSize.md, fontWeight: '700', color: Colors.white },
})
