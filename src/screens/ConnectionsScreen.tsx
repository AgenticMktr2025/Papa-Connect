import React from 'react'
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView,
} from 'react-native'
import Avatar from '../components/Avatar'
import { MOCK_CONNECTIONS } from '../data/mockData'
import { connectionHealthState } from '../utils/matching'
import type { Connection, ConnectionState } from '../types/index'
import { Colors, Spacing, FontSize, Radius } from '../utils/theme'

interface Props {
  onSelectConnection?: (c: Connection) => void
  onBump?: () => void
}

export const STATE_LABELS: Record<ConnectionState, string> = {
  engaged: 'Engaged',
  active:  'Active',
  paused:  'Paused',
  dormant: 'Dormant',
}

export const STATE_COLOURS: Record<ConnectionState, { text: string; bg: string; border: string }> = {
  engaged: { text: Colors.emerald[600], bg: Colors.emerald[50],  border: Colors.emerald[200] },
  active:  { text: Colors.blue[600],   bg: Colors.blue[50],     border: Colors.blue[100] },
  paused:  { text: Colors.amber[600],  bg: Colors.amber[50],    border: Colors.amber[200] },
  dormant: { text: Colors.slate[500],  bg: Colors.slate[100],   border: Colors.slate[200] },
}

export function daysSince(dateStr: string, today = new Date('2026-05-25')): number {
  const d = new Date(dateStr)
  return Math.round((today.getTime() - d.getTime()) / 86_400_000)
}

export function groupByState(connections: Connection[]): Record<ConnectionState, Connection[]> {
  return {
    engaged: connections.filter(c => c.state === 'engaged'),
    active:  connections.filter(c => c.state === 'active'),
    paused:  connections.filter(c => c.state === 'paused'),
    dormant: connections.filter(c => c.state === 'dormant'),
  }
}

export default function ConnectionsScreen({ onSelectConnection, onBump }: Props) {
  const connections = MOCK_CONNECTIONS
  const grouped = groupByState(connections)

  const renderConnection = (c: Connection) => {
    const cfg = STATE_COLOURS[c.state]
    const ds = daysSince(c.lastMetDate)

    return (
      <TouchableOpacity
        key={c.id}
        testID={`connection-card-${c.id}`}
        onPress={() => onSelectConnection?.(c)}
        style={styles.card}
      >
        <View style={styles.cardRow}>
          <Avatar seed={c.avatarSeed} size={48} />
          <View style={styles.cardInfo}>
            <View style={styles.cardTitleRow}>
              <Text style={styles.name}>{c.name}</Text>
              <View style={[styles.stateBadge, { backgroundColor: cfg.bg, borderColor: cfg.border }]}>
                <Text style={[styles.stateBadgeText, { color: cfg.text }]}>
                  {STATE_LABELS[c.state]}
                </Text>
              </View>
            </View>
            <Text style={styles.meta}>
              {c.distanceKm} km · {c.eventsCount} meetup{c.eventsCount !== 1 ? 's' : ''}
              {c.mutualCount > 0 ? ` · ${c.mutualCount} mutual` : ''}
            </Text>

            {c.nextEvent ? (
              <View style={styles.nextEventBox}>
                <Text style={styles.nextEventLabel}>Next up</Text>
                <Text style={styles.nextEventTitle}>{c.nextEvent.title}</Text>
                <Text style={styles.nextEventMeta}>{c.nextEvent.date} · {c.nextEvent.location}</Text>
              </View>
            ) : (
              <View style={[
                styles.lastMetBox,
                ds > 60 ? styles.lastMetDanger : ds > 21 ? styles.lastMetWarn : styles.lastMetOk,
              ]}>
                <Text style={[
                  styles.lastMetText,
                  { color: ds > 60 ? Colors.red[600] : ds > 21 ? Colors.amber[600] : Colors.slate[500] },
                ]}>
                  {ds > 60 ? '⚠️' : ds > 21 ? '⏰' : '✅'} Last met {ds} day{ds !== 1 ? 's' : ''} ago
                </Text>
              </View>
            )}
          </View>
          <Text style={styles.chevron}>›</Text>
        </View>
      </TouchableOpacity>
    )
  }

  const SECTIONS: { key: ConnectionState; label: string }[] = [
    { key: 'engaged', label: 'ENGAGED' },
    { key: 'active',  label: 'ACTIVE' },
    { key: 'paused',  label: 'NEEDS A NUDGE' },
    { key: 'dormant', label: 'DORMANT' },
  ]

  return (
    <SafeAreaView style={styles.root} testID="connections-screen">
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>My Connections</Text>
          <Text style={styles.headerSub}>{connections.length} dads in your circle</Text>
        </View>
        <TouchableOpacity testID="add-dad-btn" onPress={onBump} style={styles.addBtn}>
          <Text style={styles.addBtnText}>+ Add dad</Text>
        </TouchableOpacity>
      </View>

      {/* Health summary strip */}
      <View style={styles.summaryStrip}>
        {SECTIONS.map(({ key }) => {
          const cfg = STATE_COLOURS[key]
          return (
            <View
              key={key}
              testID={`summary-${key}`}
              style={[styles.summaryCell, { backgroundColor: cfg.bg, borderColor: cfg.border }]}
            >
              <Text style={[styles.summaryCount, { color: cfg.text }]}>{grouped[key].length}</Text>
              <Text style={[styles.summaryLabel, { color: cfg.text }]}>{STATE_LABELS[key]}</Text>
            </View>
          )
        })}
      </View>

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {SECTIONS.map(({ key, label }) =>
          grouped[key].length > 0 ? (
            <View key={key} style={styles.section}>
              <Text style={styles.sectionLabel}>{label}</Text>
              {grouped[key].map(renderConnection)}
            </View>
          ) : null
        )}

        {/* Bump CTA */}
        <TouchableOpacity testID="bump-cta" onPress={onBump} style={styles.bumpCta}>
          <Text style={styles.bumpCtaTitle}>Met someone at the park? 👋</Text>
          <Text style={styles.bumpCtaSub}>
            Tap phones or scan a QR code to connect instantly.
          </Text>
          <View style={styles.bumpCtaBtn}>
            <Text style={styles.bumpCtaBtnText}>Open bump screen</Text>
          </View>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.slate[50] },
  header: {
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: Colors.slate[100],
  },
  headerTitle: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.slate[800] },
  headerSub: { fontSize: FontSize.xs, color: Colors.slate[400], marginTop: 2 },
  addBtn: {
    backgroundColor: Colors.brand[500],
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  addBtnText: { fontSize: FontSize.xs, fontWeight: '700', color: Colors.white },
  summaryStrip: {
    flexDirection: 'row',
    gap: 8,
    padding: Spacing.md,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.slate[100],
  },
  summaryCell: {
    flex: 1,
    borderRadius: Radius.lg,
    paddingVertical: 8,
    alignItems: 'center',
    borderWidth: 1,
  },
  summaryCount: { fontSize: FontSize.lg, fontWeight: '700' },
  summaryLabel: { fontSize: 9, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  list: { padding: Spacing.md, gap: 16, paddingBottom: Spacing.xl },
  section: { gap: 8 },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.slate[500],
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    paddingHorizontal: 4,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.slate[100],
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  cardRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.md },
  cardInfo: { flex: 1 },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  name: { fontSize: FontSize.md, fontWeight: '700', color: Colors.slate[800] },
  stateBadge: {
    borderWidth: 1,
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  stateBadgeText: { fontSize: 10, fontWeight: '700' },
  meta: { fontSize: FontSize.xs, color: Colors.slate[400], marginBottom: 8 },
  nextEventBox: {
    backgroundColor: Colors.brand[50],
    borderWidth: 1,
    borderColor: Colors.brand[100],
    borderRadius: Radius.md,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  nextEventLabel: { fontSize: 10, color: Colors.brand[500], fontWeight: '700', marginBottom: 2 },
  nextEventTitle: { fontSize: FontSize.xs, color: Colors.brand[700], fontWeight: '600' },
  nextEventMeta: { fontSize: 10, color: Colors.brand[600] },
  lastMetBox: { borderRadius: Radius.md, paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1 },
  lastMetDanger: { backgroundColor: Colors.red[50], borderColor: Colors.red[100] },
  lastMetWarn: { backgroundColor: Colors.amber[50], borderColor: Colors.amber[100] },
  lastMetOk: { backgroundColor: Colors.slate[50], borderColor: Colors.slate[100] },
  lastMetText: { fontSize: 11, fontWeight: '500' },
  chevron: { fontSize: FontSize.xl, color: Colors.slate[300], marginTop: 4 },
  bumpCta: {
    backgroundColor: Colors.brand[500],
    borderRadius: Radius.xl,
    padding: Spacing.md,
  },
  bumpCtaTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.white, marginBottom: 4 },
  bumpCtaSub: { fontSize: FontSize.xs, color: 'rgba(255,255,255,0.8)', lineHeight: 18, marginBottom: 12 },
  bumpCtaBtn: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignSelf: 'flex-start',
  },
  bumpCtaBtnText: { fontSize: FontSize.xs, fontWeight: '700', color: Colors.brand[600] },
})
