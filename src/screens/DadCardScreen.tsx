/**
 * DadCardScreen
 *
 * Full-screen view of the dad's virtual card — the central identity object
 * of the app. Features:
 *
 *   • Hero display of DadCardVisual with a flip animation (front ↔ QR back)
 *   • Theme switcher (4 colour skins)
 *   • Age-stage selector (6 growth-metaphor stages)
 *   • Gender-symbol selector (6 Unicode options, no colour coding)
 *   • Fist-bump CTA
 */
import React, { useState, useRef } from 'react'
import {
  View, Text, TouchableOpacity, ScrollView,
  StyleSheet, SafeAreaView, Animated, Dimensions,
} from 'react-native'
import DadCardVisual from '../components/DadCardVisual'
import { MOCK_USER } from '../data/mockData'
import {
  getAgeStage,
  AGE_STAGES,
  GENDER_OPTIONS,
  CARD_THEMES,
  getTheme,
  DEFAULT_THEME_ID,
  DEFAULT_GENDER_SYMBOL,
  type AgeStage,
} from '../utils/cardUtils'
import { Colors, Spacing, FontSize, Radius } from '../utils/theme'

// ─── Card geometry (mirrors DadCardVisual) ────────────────────────────────────
const { width: SCREEN_W } = Dimensions.get('window')
const CARD_W = Math.max(SCREEN_W - 48, 280)
const CARD_H = CARD_W / 1.586

// ─── Gender key helper ────────────────────────────────────────────────────────
/** Derive a stable, testID-safe key from a gender option label */
function genderKey(label: string): string {
  return label.toLowerCase().split('/')[0].trim().replace(/\s+/g, '-')
}

// ─── QR placeholder grid (5 × 5 deterministic pattern) ───────────────────────
const QR_PATTERN = [
  1,1,1,0,1,
  1,0,1,0,1,
  1,1,1,0,0,
  0,0,0,1,1,
  1,0,1,1,1,
]

interface Props {
  onBump?: () => void
  onBack?: () => void
}

export default function DadCardScreen({ onBump, onBack }: Props) {
  const user = MOCK_USER
  const defaultStage = getAgeStage(user.childDob, new Date())

  const [selectedStage, setSelectedStage] = useState<AgeStage>(defaultStage)
  const [selectedGender, setSelectedGender] = useState(DEFAULT_GENDER_SYMBOL)
  const [selectedThemeId, setSelectedThemeId] = useState(DEFAULT_THEME_ID)
  const [isFlipped, setIsFlipped] = useState(false)

  const flipAnim = useRef(new Animated.Value(0)).current
  const currentTheme = getTheme(selectedThemeId)

  // ── Flip animation ───────────────────────────────────────────────────────
  const handleFlip = () => {
    const toValue = isFlipped ? 0 : 1
    Animated.spring(flipAnim, {
      toValue,
      useNativeDriver: true,
      friction: 8,
      tension: 10,
    }).start()
    setIsFlipped(v => !v)
  }

  const frontRotateY = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  })
  const backRotateY = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['-180deg', '0deg'],
  })

  return (
    <SafeAreaView style={styles.root} testID="dad-card-screen">
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >

        {/* ── Back navigation (optional) ─────────────────────────────────── */}
        {onBack && (
          <TouchableOpacity testID="card-screen-back" onPress={onBack} style={styles.backBtn}>
            <Text style={styles.backBtnText}>← Back</Text>
          </TouchableOpacity>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            HERO CARD (FRONT + BACK FLIP)
        ══════════════════════════════════════════════════════════════════ */}
        <View
          testID="card-flip-container"
          style={[styles.cardContainer, { width: CARD_W, height: CARD_H }]}
        >
          {/* Front face */}
          <Animated.View
            testID="card-face-front"
            style={[
              StyleSheet.absoluteFill,
              styles.cardFace,
              { transform: [{ rotateY: frontRotateY }] },
            ]}
            pointerEvents={isFlipped ? 'none' : 'auto'}
          >
            <DadCardVisual
              name={user.name}
              postcode={user.postcode}
              childDob={user.childDob}
              avatarSeed={user.avatarSeed}
              ageStage={selectedStage}
              genderSymbol={selectedGender}
              theme={currentTheme}
            />
          </Animated.View>

          {/* Back face — QR code */}
          <Animated.View
            testID="card-face-back"
            style={[
              StyleSheet.absoluteFill,
              styles.cardFace,
              { transform: [{ rotateY: backRotateY }] },
            ]}
            pointerEvents={isFlipped ? 'auto' : 'none'}
          >
            <View
              style={[
                styles.cardBack,
                { backgroundColor: currentTheme.gradientColors[1] },
              ]}
            >
              {/* QR placeholder grid */}
              <View testID="card-qr-back" style={styles.qrWrap}>
                <View style={styles.qrGrid}>
                  {QR_PATTERN.map((filled, i) => (
                    <View
                      key={i}
                      style={[
                        styles.qrCell,
                        {
                          backgroundColor: filled
                            ? currentTheme.textColor
                            : 'transparent',
                        },
                      ]}
                    />
                  ))}
                </View>
              </View>

              <Text
                style={[styles.cardBackName, { color: currentTheme.textColor }]}
              >
                {user.name.toUpperCase()}
              </Text>
              <Text
                style={[
                  styles.cardBackLabel,
                  { color: currentTheme.textColor + '88' },
                ]}
              >
                SCAN TO CONNECT
              </Text>
            </View>
          </Animated.View>
        </View>

        {/* ── Flip toggle ────────────────────────────────────────────────── */}
        <TouchableOpacity
          testID="card-flip-btn"
          onPress={handleFlip}
          style={styles.flipBtn}
        >
          <Text style={styles.flipBtnText}>
            {isFlipped ? '← Show card' : 'Show QR →'}
          </Text>
        </TouchableOpacity>

        {/* ══════════════════════════════════════════════════════════════════
            THEME SELECTOR
        ══════════════════════════════════════════════════════════════════ */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>CARD THEME</Text>
          <View style={styles.themeRow}>
            {CARD_THEMES.map(theme => (
              <TouchableOpacity
                key={theme.id}
                testID={`theme-btn-${theme.id}`}
                onPress={() => setSelectedThemeId(theme.id)}
                style={[
                  styles.themeChip,
                  selectedThemeId === theme.id && styles.themeChipSelected,
                ]}
              >
                <View
                  style={[
                    styles.themeSwatch,
                    { backgroundColor: theme.gradientColors[1] },
                    selectedThemeId === theme.id && styles.themeSwatchSelected,
                  ]}
                />
                <Text
                  style={[
                    styles.themeLabel,
                    selectedThemeId === theme.id && styles.themeLabelSelected,
                  ]}
                >
                  {theme.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ══════════════════════════════════════════════════════════════════
            STAGE SELECTOR
        ══════════════════════════════════════════════════════════════════ */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>STAGE</Text>
          <View style={styles.stageRow}>
            {AGE_STAGES.map(info => (
              <TouchableOpacity
                key={info.stage}
                testID={`stage-btn-${info.stage}`}
                onPress={() => setSelectedStage(info.stage)}
                style={[
                  styles.stageChip,
                  selectedStage === info.stage && styles.stageChipSelected,
                ]}
              >
                <Text style={styles.stageEmoji}>{info.icon}</Text>
                <Text
                  style={[
                    styles.stageLabel,
                    selectedStage === info.stage && styles.stageLabelSelected,
                  ]}
                >
                  {info.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ══════════════════════════════════════════════════════════════════
            GENDER SYMBOL SELECTOR
        ══════════════════════════════════════════════════════════════════ */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>SYMBOL</Text>
          <Text style={styles.sectionSub}>
            Shown on your card — all other gender symbols available.
          </Text>
          <View style={styles.genderRow}>
            {GENDER_OPTIONS.map(opt => (
              <TouchableOpacity
                key={opt.symbol}
                testID={`gender-btn-${genderKey(opt.label)}`}
                onPress={() => setSelectedGender(opt.symbol)}
                style={[
                  styles.genderChip,
                  selectedGender === opt.symbol && styles.genderChipSelected,
                ]}
                accessibilityLabel={opt.a11y}
              >
                <Text
                  style={[
                    styles.genderSymbol,
                    selectedGender === opt.symbol && styles.genderSymbolSelected,
                  ]}
                >
                  {opt.symbol}
                </Text>
                <Text
                  style={[
                    styles.genderChipLabel,
                    selectedGender === opt.symbol && styles.genderChipLabelSelected,
                  ]}
                  numberOfLines={2}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ══════════════════════════════════════════════════════════════════
            CTA
        ══════════════════════════════════════════════════════════════════ */}
        <TouchableOpacity
          testID="card-bump-btn"
          onPress={onBump}
          style={styles.bumpBtn}
        >
          <Text style={styles.bumpBtnText}>🤜🤛 Fist bump a dad</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  )
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root:    { flex: 1, backgroundColor: Colors.slate[50] },
  content: { padding: Spacing.md, paddingBottom: 48, gap: 16, alignItems: 'center' },

  backBtn: { alignSelf: 'flex-start', paddingVertical: 4, marginBottom: 4 },
  backBtnText: { fontSize: FontSize.sm, color: Colors.brand[600], fontWeight: '600' },

  // ── Card flip container ──────────────────────────────────────────────────
  cardContainer: {
    marginVertical: 8,
  },
  cardFace: {
    backfaceVisibility: 'hidden',
  },
  cardBack: {
    width: CARD_W,
    height: CARD_H,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    overflow: 'hidden',
  },

  // ── QR placeholder ───────────────────────────────────────────────────────
  qrWrap: {
    padding: 12,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 8,
  },
  qrGrid: {
    width: 80,
    height: 80,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  qrCell: {
    width: 16,
    height: 16,
    borderRadius: 2,
  },
  cardBackName: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 3,
  },
  cardBackLabel: {
    fontSize: 10,
    letterSpacing: 2,
    fontWeight: '600',
  },

  // ── Flip button ──────────────────────────────────────────────────────────
  flipBtn: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: Radius.full,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.slate[200],
    marginTop: -4,
  },
  flipBtnText: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    color: Colors.slate[600],
    letterSpacing: 0.5,
  },

  // ── Section shared ───────────────────────────────────────────────────────
  section: {
    width: '100%',
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.slate[100],
    gap: 12,
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.slate[500],
    letterSpacing: 1.5,
  },
  sectionSub: {
    fontSize: FontSize.xs,
    color: Colors.slate[400],
    marginTop: -6,
  },

  // ── Theme selector ───────────────────────────────────────────────────────
  themeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  themeChip: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: Colors.slate[100],
    backgroundColor: Colors.slate[50],
  },
  themeChipSelected: {
    borderColor: Colors.brand[400],
    backgroundColor: Colors.brand[50],
  },
  themeSwatch: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  themeSwatchSelected: {
    borderWidth: 2,
    borderColor: Colors.brand[400],
  },
  themeLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.slate[500],
  },
  themeLabelSelected: {
    color: Colors.brand[600],
  },

  // ── Stage selector ───────────────────────────────────────────────────────
  stageRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  stageChip: {
    alignItems: 'center',
    gap: 4,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: Colors.slate[100],
    backgroundColor: Colors.slate[50],
    minWidth: 68,
  },
  stageChipSelected: {
    borderColor: Colors.brand[400],
    backgroundColor: Colors.brand[50],
  },
  stageEmoji: {
    fontSize: 22,
  },
  stageLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.slate[500],
  },
  stageLabelSelected: {
    color: Colors.brand[600],
  },

  // ── Gender selector ──────────────────────────────────────────────────────
  genderRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  genderChip: {
    alignItems: 'center',
    gap: 4,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: Colors.slate[100],
    backgroundColor: Colors.slate[50],
    minWidth: 72,
  },
  genderChipSelected: {
    borderColor: Colors.slate[700],
    backgroundColor: Colors.slate[800],
  },
  genderSymbol: {
    fontSize: 20,
    color: Colors.slate[600],
  },
  genderSymbolSelected: {
    color: Colors.white,
  },
  genderChipLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.slate[500],
    textAlign: 'center',
  },
  genderChipLabelSelected: {
    color: Colors.slate[300],
  },

  // ── CTA ──────────────────────────────────────────────────────────────────
  bumpBtn: {
    width: '100%',
    backgroundColor: Colors.brand[500],
    borderRadius: Radius.xl,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 4,
  },
  bumpBtnText: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.white,
  },
})
