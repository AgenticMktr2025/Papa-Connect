/**
 * DadCardVisual
 *
 * The front face of the Dad Card — styled as a premium virtual payment card.
 *
 * Layout (credit-card ratio 85.6 × 53.98 mm ≈ 1.586 : 1):
 *
 *   ┌────────────────────────────────────────────────────┐
 *   │  [chip]                  papaconnect   )))  ✦     │  ← row 1
 *   │                                                    │
 *   │  PAPA  2847  1935  0471                            │  ← row 2
 *   │                                                    │
 *   │  JAMES                           MEMBER  10 / 25  │  ← row 3a
 *   │  SW11 3BE                SINCE              🌿 ♂  │  ← row 3b
 *   └────────────────────────────────────────────────────┘
 */
import React from 'react'
import { View, Text, StyleSheet, Dimensions } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import {
  formatCardNumber,
  formatCardName,
  formatMemberSince,
  getAgeStageInfo,
  type AgeStage,
  type CardTheme,
} from '../utils/cardUtils'

const { width: SCREEN_W } = Dimensions.get('window')
const CARD_W = SCREEN_W - 48           // 24px padding each side
const CARD_H = CARD_W / 1.586         // standard card aspect ratio
const FONT_SCALE = CARD_W / 340        // scale all type relative to 340px reference

interface Props {
  name: string
  postcode: string
  childDob: string
  avatarSeed: string
  ageStage: AgeStage
  genderSymbol: string
  theme: CardTheme
  testID?: string
}

// ─── Chip component ───────────────────────────────────────────────────────────
function Chip({ color }: { color: string }) {
  return (
    <View testID="card-chip" style={[chipStyles.outer, { borderColor: color }]}>
      <View style={[chipStyles.inner, { backgroundColor: color + '33' }]}>
        {/* Horizontal contact line */}
        <View style={[chipStyles.hLine, { backgroundColor: color }]} />
        {/* Vertical contact line */}
        <View style={[chipStyles.vLine, { backgroundColor: color }]} />
      </View>
    </View>
  )
}

const chipStyles = StyleSheet.create({
  outer: {
    width: 38 * FONT_SCALE, height: 28 * FONT_SCALE,
    borderRadius: 4 * FONT_SCALE,
    borderWidth: 1.5, overflow: 'hidden',
    justifyContent: 'center', alignItems: 'center',
  },
  inner: {
    width: '100%', height: '100%',
    justifyContent: 'center', alignItems: 'center',
  },
  hLine: {
    position: 'absolute',
    height: 1, width: '70%',
  },
  vLine: {
    position: 'absolute',
    width: 1, height: '70%',
  },
})

// ─── Contactless ripple ───────────────────────────────────────────────────────
function ContactlessSymbol({ color }: { color: string }) {
  return (
    <View testID="card-contactless" style={contactlessStyles.wrap}>
      {[12, 9, 6].map((size, i) => (
        <View
          key={i}
          style={[
            contactlessStyles.arc,
            {
              width: size * FONT_SCALE,
              height: size * FONT_SCALE,
              borderColor: color,
              borderRadius: size * FONT_SCALE,
              opacity: 0.4 + i * 0.2,
            },
          ]}
        />
      ))}
    </View>
  )
}

const contactlessStyles = StyleSheet.create({
  wrap: {
    flexDirection: 'row', alignItems: 'center', gap: 2 * FONT_SCALE,
  },
  arc: {
    borderWidth: 1.5,
    borderLeftColor: 'transparent',
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
  },
})

// ─── Main card visual ─────────────────────────────────────────────────────────
export default function DadCardVisual({
  name,
  postcode,
  childDob,
  avatarSeed,
  ageStage,
  genderSymbol,
  theme,
  testID,
}: Props) {
  const cardNumber = formatCardNumber(avatarSeed + name)
  const memberSince = formatMemberSince(childDob)
  const stageInfo = getAgeStageInfo(ageStage)
  const showGender = genderSymbol !== '—'

  return (
    <View testID={testID ?? 'dad-card-visual'} style={styles.shadow}>
      <LinearGradient
        colors={theme.gradientColors}
        start={theme.gradientStart}
        end={theme.gradientEnd}
        style={styles.card}
        testID="card-gradient"
      >
        {/* ── Subtle diagonal accent stripe ────────────────────────────── */}
        <View
          testID="card-accent-stripe"
          style={[
            styles.accentStripe,
            { backgroundColor: theme.accentColor },
          ]}
          pointerEvents="none"
        />

        {/* ── Row 1: chip + brand + contactless ────────────────────────── */}
        <View style={styles.row1}>
          <Chip color={theme.chipColor} />

          <View style={styles.brandRow}>
            <Text
              testID="card-brand"
              style={[styles.brandText, { color: theme.accentColor, fontSize: 11 * FONT_SCALE }]}
            >
              papaconnect
            </Text>
            <Text style={[styles.diamondGlyph, { color: theme.accentColor }]}>✦</Text>
            <ContactlessSymbol color={theme.textColor} />
          </View>
        </View>

        {/* ── Row 2: card number ────────────────────────────────────────── */}
        <View style={styles.row2}>
          <Text
            testID="card-number"
            style={[
              styles.cardNumber,
              {
                color: theme.textColor,
                fontSize: 18 * FONT_SCALE,
                letterSpacing: 2.5 * FONT_SCALE,
              },
            ]}
          >
            {cardNumber}
          </Text>
        </View>

        {/* ── Row 3: name + meta + stage + gender ──────────────────────── */}
        <View style={styles.row3}>
          {/* Left: name + postcode */}
          <View style={styles.nameBlock}>
            <Text
              testID="card-name"
              style={[
                styles.cardholderName,
                {
                  color: theme.textColor,
                  fontSize: 13 * FONT_SCALE,
                  letterSpacing: 1.5 * FONT_SCALE,
                },
              ]}
              numberOfLines={1}
            >
              {formatCardName(name)}
            </Text>
            <Text
              testID="card-postcode"
              style={[
                styles.cardMeta,
                { color: theme.textColor + 'AA', fontSize: 9 * FONT_SCALE },
              ]}
            >
              {postcode.toUpperCase()}
            </Text>
          </View>

          {/* Right: member since + stage icon + gender symbol */}
          <View style={styles.rightBlock}>
            <View style={styles.memberSinceBlock}>
              <Text
                style={[styles.memberSinceLabel, { color: theme.textColor + '66', fontSize: 6.5 * FONT_SCALE }]}
              >
                MEMBER SINCE
              </Text>
              <Text
                testID="card-member-since"
                style={[styles.memberSinceDate, { color: theme.textColor + 'CC', fontSize: 10 * FONT_SCALE }]}
              >
                {memberSince}
              </Text>
            </View>
            <View style={styles.stageGenderBlock}>
              <Text
                testID="card-stage-icon"
                style={[styles.stageIcon, { fontSize: 16 * FONT_SCALE }]}
              >
                {stageInfo.icon}
              </Text>
              {showGender && (
                <Text
                  testID="card-gender-symbol"
                  style={[
                    styles.genderSymbol,
                    { color: theme.textColor, fontSize: 14 * FONT_SCALE },
                  ]}
                >
                  {genderSymbol}
                </Text>
              )}
            </View>
          </View>
        </View>
      </LinearGradient>
    </View>
  )
}

const styles = StyleSheet.create({
  shadow: {
    width: CARD_W,
    height: CARD_H,
    borderRadius: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 20,
    elevation: 16,
  },
  card: {
    width: CARD_W,
    height: CARD_H,
    borderRadius: 16,
    padding: 20 * FONT_SCALE,
    overflow: 'hidden',
    justifyContent: 'space-between',
  },
  // Diagonal semi-transparent accent stripe
  accentStripe: {
    position: 'absolute',
    width: CARD_W * 0.6,
    height: CARD_H * 1.5,
    top: -CARD_H * 0.25,
    right: -CARD_W * 0.2,
    opacity: 0.06,
    transform: [{ rotate: '25deg' }],
  },
  // Row 1
  row1: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6 * FONT_SCALE,
  },
  brandText: {
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'lowercase',
  },
  diamondGlyph: {
    fontSize: 10 * FONT_SCALE,
    opacity: 0.8,
  },
  // Row 2
  row2: {
    justifyContent: 'center',
  },
  cardNumber: {
    fontVariant: ['tabular-nums'],
    fontWeight: '400',
    opacity: 0.95,
  },
  // Row 3
  row3: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  nameBlock: {
    flex: 1,
    gap: 3,
  },
  cardholderName: {
    fontWeight: '600',
  },
  cardMeta: {
    fontWeight: '400',
    letterSpacing: 0.5,
  },
  rightBlock: {
    alignItems: 'flex-end',
    gap: 6 * FONT_SCALE,
  },
  memberSinceBlock: {
    alignItems: 'flex-end',
    gap: 1,
  },
  memberSinceLabel: {
    letterSpacing: 0.8,
    fontWeight: '700',
  },
  memberSinceDate: {
    fontVariant: ['tabular-nums'],
    letterSpacing: 1,
  },
  stageGenderBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4 * FONT_SCALE,
  },
  stageIcon: {},
  genderSymbol: {
    fontWeight: '300',
    opacity: 0.85,
  },
})
