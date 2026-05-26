import React, { useState, useEffect } from 'react'
import {
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView,
} from 'react-native'
import Avatar from '../components/Avatar'
import { FistBumpAnimation } from '../components/FistBumpAnimation'
import { Colors, Spacing, FontSize, Radius } from '../utils/theme'

export type BumpMode = 'choose' | 'qr' | 'nfc' | 'scanning' | 'success'

interface Props {
  onBack?: () => void
  onViewConnections?: () => void
  /** Override the animation/scan delay (ms) for tests */
  scanDelayMs?: number
}

export const CONNECTED_DAD = {
  name: 'Marcus',
  seed: 'marcus',
  postcode: 'SW11',
  distanceKm: 0.8,
  matchScore: 94,
}

export default function BumpScreen({ onBack, onViewConnections, scanDelayMs = 2800 }: Props) {
  const [mode, setMode] = useState<BumpMode>('choose')

  // Auto-advance from scanning → success after animation completes
  useEffect(() => {
    if (mode !== 'scanning') return
    const t = setTimeout(() => setMode('success'), scanDelayMs)
    return () => clearTimeout(t)
  }, [mode, scanDelayMs])

  const resetToChoose = () => setMode('choose')

  // ── SUCCESS ──────────────────────────────────────────────────────────────────
  if (mode === 'success') {
    return (
      <SafeAreaView style={styles.root} testID="bump-screen">
        <View style={[styles.content, styles.centred]}>
          {/* Static fist bump trophy */}
          <View testID="success-check" style={styles.successCircle}>
            <Text style={styles.successFists}>🤜🤛</Text>
          </View>

          <Text style={styles.successTitle}>That's a fist bump! 🎉</Text>
          <Text style={styles.successSub}>
            You and {CONNECTED_DAD.name} are now connected.
            We'll find a good slot in both your calendars and arrange a meetup.
          </Text>

          <View style={styles.connectedCard} testID="connected-dad-card">
            <Avatar seed={CONNECTED_DAD.seed} size={52} />
            <View style={{ marginLeft: Spacing.md }}>
              <Text style={styles.connectedName}>{CONNECTED_DAD.name}</Text>
              <Text style={styles.connectedMeta}>
                {CONNECTED_DAD.postcode} · {CONNECTED_DAD.distanceKm} km · {CONNECTED_DAD.matchScore}% match
              </Text>
              <Text style={styles.connectedConfirm}>✓ Added to your connections</Text>
            </View>
          </View>

          <View style={styles.nextStepsBox}>
            <Text style={styles.nextStepsTitle}>What happens next</Text>
            <Text style={styles.nextStepsText}>
              PapaConnect will check both your calendars and suggest a nearby spot you'll both enjoy.
              You'll get a nudge within 24 hours.
            </Text>
          </View>

          <View style={styles.successActions}>
            <TouchableOpacity testID="view-connections-btn" onPress={onViewConnections} style={styles.outlineBtn}>
              <Text style={styles.outlineBtnText}>View connections</Text>
            </TouchableOpacity>
            <TouchableOpacity testID="bump-again-btn" onPress={resetToChoose} style={styles.primaryBtn}>
              <Text style={styles.primaryBtnText}>Fist bump again</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    )
  }

  // ── MAIN FLOW ─────────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.root} testID="bump-screen">

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity testID="back-btn" onPress={onBack}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Fist Bump 🤜🤛</Text>
        <Text style={styles.headerSub}>Met a fellow dad? Bump fists to connect instantly.</Text>
      </View>

      <View style={styles.content}>

        {/* ── CHOOSE ────────────────────────────────────────────────────────── */}
        {mode === 'choose' && (
          <View testID="choose-mode">
            <Text style={styles.chooseSub}>
              Pick how you want to exchange Dad Cards.
            </Text>

            {/* Fist Bump (NFC) card */}
            <TouchableOpacity
              testID="nfc-btn"
              onPress={() => setMode('nfc')}
              style={styles.nfcCard}
            >
              <View style={styles.nfcIcon}>
                <Text style={{ fontSize: 26 }}>🤜</Text>
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.cardTitleRow}>
                  <Text style={styles.nfcTitle}>Fist Bump</Text>
                  <View style={styles.fastestBadge}>
                    <Text style={styles.fastestBadgeText}>FASTEST</Text>
                  </View>
                </View>
                <Text style={styles.nfcSub}>
                  Hold phones back-to-back. Done in under a second. Works on Android.
                </Text>
              </View>
            </TouchableOpacity>

            {/* QR Code card */}
            <TouchableOpacity
              testID="qr-btn"
              onPress={() => setMode('qr')}
              style={styles.qrCard}
            >
              <View style={styles.qrIcon}>
                <Text style={{ fontSize: 24 }}>📷</Text>
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.cardTitleRow}>
                  <Text style={styles.qrTitle}>QR Code</Text>
                  <View style={styles.everywhereBadge}>
                    <Text style={styles.everywhereBadgeText}>WORKS EVERYWHERE</Text>
                  </View>
                </View>
                <Text style={styles.qrSub}>
                  One dad shows their code, the other scans it. Works on all phones.
                </Text>
              </View>
            </TouchableOpacity>

            <View style={styles.privacyBox}>
              <Text style={styles.privacyTitle}>🔒 Only your first name, area and baby stage are shared</Text>
              <Text style={styles.privacyText}>
                No phone number, no email. You can disconnect at any time.
              </Text>
            </View>
          </View>
        )}

        {/* ── QR MODE ───────────────────────────────────────────────────────── */}
        {mode === 'qr' && (
          <View testID="qr-mode" style={styles.centred}>
            <Text style={styles.modeInstruction}>Show this to the other dad</Text>
            <View testID="qr-code-display" style={styles.qrCodeBox}>
              <Text style={{ fontSize: 40 }}>👨‍👧‍👦</Text>
              <Text style={styles.qrCodeLabel}>PAPA-J-8X2K</Text>
            </View>
            <TouchableOpacity
              testID="open-scanner-btn"
              onPress={() => setMode('scanning')}
              style={[styles.primaryBtn, { marginTop: Spacing.xl }]}
            >
              <Text style={styles.primaryBtnText}>📷 Scan theirs instead</Text>
            </TouchableOpacity>
            <TouchableOpacity testID="qr-back-btn" onPress={resetToChoose} style={styles.textBtn}>
              <Text style={styles.textBtnText}>← Back</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ── NFC / FIST BUMP WAITING ───────────────────────────────────────── */}
        {mode === 'nfc' && (
          <View testID="nfc-mode" style={styles.centred}>
            <Text style={styles.modeInstruction}>
              Hold the backs of your phones together and bump 🤜🤛
            </Text>

            {/* Idle bob animation */}
            <FistBumpAnimation
              testID="fist-bump-idle"
              phase="idle"
            />

            <Text style={styles.waitingLabel}>Waiting for fist bump…</Text>
            <Text style={styles.waitingSub}>Both dads need the app open on this screen</Text>

            <TouchableOpacity
              testID="simulate-tap-btn"
              onPress={() => setMode('scanning')}
              style={[styles.primaryBtn, { marginTop: Spacing.xl }]}
            >
              <Text style={styles.primaryBtnText}>Simulate fist bump 🤜🤛</Text>
            </TouchableOpacity>
            <TouchableOpacity testID="nfc-back-btn" onPress={resetToChoose} style={styles.textBtn}>
              <Text style={styles.textBtnText}>← Back</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ── SCANNING / IMPACT ANIMATION ──────────────────────────────────── */}
        {mode === 'scanning' && (
          <View testID="scanning-mode" style={styles.centred}>
            <Text style={styles.modeInstruction}>Bumping…</Text>

            {/* Impact animation */}
            <FistBumpAnimation
              testID="fist-bump-impact"
              phase="impact"
            />

            <Text style={styles.waitingLabel}>Exchanging Dad Cards</Text>
            <Text style={styles.waitingSub}>Securing the connection end-to-end 🔒</Text>
          </View>
        )}

      </View>
    </SafeAreaView>
  )
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.white },

  header: {
    padding: Spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: Colors.slate[100],
  },
  backText:    { fontSize: FontSize.sm, color: Colors.slate[500], marginBottom: Spacing.md },
  headerTitle: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.slate[800] },
  headerSub:   { fontSize: FontSize.xs, color: Colors.slate[400], marginTop: 2 },

  content: { flex: 1, padding: Spacing.xl },
  centred: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.md },

  chooseSub: {
    fontSize: FontSize.sm, color: Colors.slate[500], marginBottom: Spacing.xl, lineHeight: 20,
  },

  // ── Card shared row ──────────────────────────────────────────────────────
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },

  // ── Fist bump (NFC) card ─────────────────────────────────────────────────
  nfcCard: {
    backgroundColor: Colors.slate[800],
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  nfcIcon: {
    width: 48, height: 48, borderRadius: Radius.lg,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center', justifyContent: 'center',
  },
  nfcTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.white },
  nfcSub:   { fontSize: FontSize.xs, color: Colors.slate[400], lineHeight: 18 },
  fastestBadge: {
    backgroundColor: Colors.brand[500],
    borderRadius: Radius.full,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  fastestBadgeText: { fontSize: 9, fontWeight: '700', color: Colors.white, letterSpacing: 0.5 },

  // ── QR card ──────────────────────────────────────────────────────────────
  qrCard: {
    backgroundColor: Colors.brand[500],
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  qrIcon: {
    width: 48, height: 48, borderRadius: Radius.lg,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  qrTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.white },
  qrSub:   { fontSize: FontSize.xs, color: 'rgba(255,255,255,0.85)', lineHeight: 18 },
  everywhereBadge: {
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: Radius.full,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  everywhereBadgeText: { fontSize: 9, fontWeight: '700', color: Colors.white, letterSpacing: 0.5 },

  // ── Privacy box ──────────────────────────────────────────────────────────
  privacyBox: {
    backgroundColor: Colors.slate[50],
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.slate[200],
  },
  privacyTitle: { fontSize: FontSize.xs, fontWeight: '700', color: Colors.slate[700], marginBottom: 4 },
  privacyText:  { fontSize: FontSize.xs, color: Colors.slate[500], lineHeight: 18 },

  // ── QR code display ───────────────────────────────────────────────────────
  qrCodeBox: {
    width: 200, height: 200, borderRadius: Radius.xl,
    backgroundColor: Colors.white,
    borderWidth: 2, borderColor: Colors.slate[200],
    alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  qrCodeLabel: {
    fontSize: FontSize.sm, fontWeight: '700',
    fontVariant: ['tabular-nums'], color: Colors.slate[700],
  },

  // ── NFC / scanning shared text ────────────────────────────────────────────
  modeInstruction: {
    fontSize: FontSize.sm, color: Colors.slate[500],
    textAlign: 'center', lineHeight: 22, paddingHorizontal: Spacing.xl,
  },
  waitingLabel: { fontSize: FontSize.md, fontWeight: '700', color: Colors.slate[800], marginTop: Spacing.md },
  waitingSub:   { fontSize: FontSize.xs, color: Colors.slate[400], textAlign: 'center' },

  // ── Buttons ───────────────────────────────────────────────────────────────
  primaryBtn: {
    backgroundColor: Colors.brand[500],
    borderRadius: Radius.lg,
    paddingVertical: 14, paddingHorizontal: Spacing.xl,
    alignItems: 'center', minWidth: 180,
  },
  primaryBtnText: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.white },
  outlineBtn: {
    flex: 1, borderWidth: 1, borderColor: Colors.slate[200],
    borderRadius: Radius.lg, paddingVertical: 14, alignItems: 'center',
  },
  outlineBtnText: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.slate[600] },
  textBtn:     { marginTop: Spacing.sm },
  textBtnText: { fontSize: FontSize.xs, color: Colors.slate[400] },

  // ── Success screen ────────────────────────────────────────────────────────
  successCircle: {
    width: 110, height: 110, borderRadius: 55,
    backgroundColor: Colors.brand[500],
    alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.md,
  },
  successFists: { fontSize: 44 },
  successTitle: {
    fontSize: FontSize.xxl, fontWeight: '700', color: Colors.slate[800],
    marginBottom: 8, textAlign: 'center',
  },
  successSub: {
    fontSize: FontSize.sm, color: Colors.slate[500],
    textAlign: 'center', lineHeight: 20, marginBottom: Spacing.xl,
  },
  connectedCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.slate[50],
    borderRadius: Radius.xl, padding: Spacing.md,
    borderWidth: 1, borderColor: Colors.slate[200],
    marginBottom: Spacing.lg, width: '100%',
  },
  connectedName:    { fontSize: FontSize.md, fontWeight: '700', color: Colors.slate[800] },
  connectedMeta:    { fontSize: FontSize.xs, color: Colors.slate[500], marginTop: 2 },
  connectedConfirm: { fontSize: FontSize.xs, color: Colors.emerald[600], fontWeight: '600', marginTop: 4 },
  nextStepsBox: {
    backgroundColor: Colors.brand[50],
    borderRadius: Radius.xl, padding: Spacing.md,
    borderWidth: 1, borderColor: Colors.brand[100],
    marginBottom: Spacing.xl, width: '100%',
  },
  nextStepsTitle: { fontSize: FontSize.xs, fontWeight: '700', color: Colors.brand[700], marginBottom: 6 },
  nextStepsText:  { fontSize: FontSize.xs, color: Colors.brand[600], lineHeight: 18 },
  successActions: { flexDirection: 'row', gap: 10, width: '100%' },
})
