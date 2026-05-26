import React, { useState } from 'react'
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView,
} from 'react-native'
import Avatar from '../components/Avatar'
import { NEARBY_DADS, ACTIVITIES } from '../data/mockData'
import type { DadProfile, ActivityPref } from '../types/index'
import { Colors, Spacing, FontSize, Radius } from '../utils/theme'

interface Props {
  onConnect?: (dadId: string) => void
  onBump?: () => void
}

export function scoreColourStyle(score: number) {
  if (score >= 90) return { color: Colors.emerald[600], bg: Colors.emerald[50], border: Colors.emerald[200] }
  if (score >= 75) return { color: Colors.brand[600], bg: Colors.brand[50], border: Colors.brand[200] }
  return { color: Colors.slate[600], bg: Colors.slate[100], border: Colors.slate[200] }
}

export function daysSinceStage(childDob: string, today: Date = new Date()): number {
  const d = new Date(childDob)
  return Math.round((today.getTime() - d.getTime()) / 86_400_000)
}

export function weekLabel(days: number): string {
  return `${Math.floor(days / 7)}w old baby`
}

export default function DiscoverScreen({ onConnect, onBump }: Props) {
  const [sentRequests, setSentRequests] = useState<Set<string>>(new Set())
  const [showFilters, setShowFilters] = useState(false)
  const [stageFilter, setStageFilter] = useState<'±2 weeks' | '±4 weeks' | '±8 weeks'>('±4 weeks')
  const [distFilter, setDistFilter] = useState<'1 km' | '3 km' | '5 km' | '10 km'>('5 km')

  const handleSayHello = (dadId: string) => {
    setSentRequests(prev => new Set([...prev, dadId]))
    onConnect?.(dadId)
  }

  const today = new Date('2026-05-25')
  const userDays = daysSinceStage('2025-10-08', today)

  return (
    <SafeAreaView style={styles.root} testID="discover-screen">
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Nearby Dads</Text>
          <Text style={styles.headerSub}>SW11 · within 5 km · same stage</Text>
        </View>
        <TouchableOpacity
          testID="filter-toggle"
          onPress={() => setShowFilters(f => !f)}
          style={styles.filterBtn}
        >
          <Text style={styles.filterBtnText}>Filters {showFilters ? '▲' : '▼'}</Text>
        </TouchableOpacity>
      </View>

      {/* Filter panel */}
      {showFilters && (
        <View testID="filter-panel" style={styles.filterPanel}>
          <Text style={styles.filterLabel}>Stage window</Text>
          <View style={styles.filterRow}>
            {(['±2 weeks', '±4 weeks', '±8 weeks'] as const).map(w => (
              <TouchableOpacity
                key={w}
                testID={`stage-filter-${w}`}
                onPress={() => setStageFilter(w)}
                style={[styles.filterChip, stageFilter === w && styles.filterChipActive]}
              >
                <Text style={[styles.filterChipText, stageFilter === w && styles.filterChipTextActive]}>
                  {w}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={[styles.filterLabel, { marginTop: Spacing.md }]}>Distance</Text>
          <View style={styles.filterRow}>
            {(['1 km', '3 km', '5 km', '10 km'] as const).map(d => (
              <TouchableOpacity
                key={d}
                testID={`dist-filter-${d}`}
                onPress={() => setDistFilter(d)}
                style={[styles.filterChip, distFilter === d && styles.filterChipActive]}
              >
                <Text style={[styles.filterChipText, distFilter === d && styles.filterChipTextActive]}>
                  {d}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      <Text style={styles.resultCount}>{NEARBY_DADS.length} dads found</Text>

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {NEARBY_DADS.map((dad: DadProfile) => {
          const sent = sentRequests.has(dad.id)
          const days = daysSinceStage(dad.childDob, today)
          const stageDiff = Math.abs(days - userDays)
          const colours = scoreColourStyle(dad.matchScore)

          return (
            <View key={dad.id} style={styles.card} testID={`dad-card-${dad.id}`}>
              {/* Top row */}
              <View style={styles.cardTopRow}>
                <Avatar seed={dad.avatarSeed} size={52} />
                <View style={styles.cardInfo}>
                  <View style={styles.cardNameRow}>
                    <Text style={styles.dadName}>{dad.name}</Text>
                    <View style={[styles.matchBadge, { backgroundColor: colours.bg, borderColor: colours.border }]}>
                      <Text style={[styles.matchBadgeText, { color: colours.color }]}>
                        {dad.matchScore}% match
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.cardMeta}>
                    {dad.distanceKm} km away · {weekLabel(days)}
                  </Text>
                </View>
              </View>

              {/* Bio */}
              {dad.bio ? <Text style={styles.bio} numberOfLines={2}>{dad.bio}</Text> : null}

              {/* Interests */}
              <View style={styles.tagsRow}>
                {ACTIVITIES.filter(a => dad.interests[a.id] === 'like').slice(0, 4).map(a => (
                  <View key={a.id} style={styles.likeTag}>
                    <Text style={styles.likeTagText}>{a.emoji} {a.label}</Text>
                  </View>
                ))}
                {ACTIVITIES.filter(a => dad.interests[a.id] === 'dislike').slice(0, 2).map(a => (
                  <View key={a.id} style={styles.dislikeTag}>
                    <Text style={styles.dislikeTagText}>{a.emoji} {a.label}</Text>
                  </View>
                ))}
              </View>

              {/* Stage overlap */}
              <View style={styles.stageBar}>
                <Text style={styles.stageLabel}>Fatherhood stage overlap</Text>
                <Text style={styles.stageDiff}>±{stageDiff} days</Text>
              </View>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${Math.max(20, dad.matchScore)}%` }]} />
              </View>

              {/* Actions */}
              <View style={styles.actionsRow}>
                <TouchableOpacity
                  testID={`connect-btn-${dad.id}`}
                  onPress={() => onBump?.()}
                  style={styles.connectBtn}
                >
                  <Text style={styles.connectBtnText}>☕ Connect</Text>
                </TouchableOpacity>
                {sent ? (
                  <View style={styles.sentBtn} testID={`sent-${dad.id}`}>
                    <Text style={styles.sentBtnText}>✓ Request sent!</Text>
                  </View>
                ) : (
                  <TouchableOpacity
                    testID={`hello-btn-${dad.id}`}
                    onPress={() => handleSayHello(dad.id)}
                    style={styles.helloBtn}
                  >
                    <Text style={styles.helloBtnText}>Say hello 👋</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )
        })}

        <View style={styles.endCard}>
          <Text style={styles.endCardTitle}>That's everyone nearby for now</Text>
          <Text style={styles.endCardSub}>We'll notify you when new dads join in SW11</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.slate[50] },
  header: {
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: Colors.slate[100],
  },
  headerTitle: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.slate[800] },
  headerSub: { fontSize: FontSize.xs, color: Colors.slate[400], marginTop: 2 },
  filterBtn: {
    backgroundColor: Colors.brand[50],
    borderWidth: 1,
    borderColor: Colors.brand[200],
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  filterBtnText: { fontSize: FontSize.xs, fontWeight: '600', color: Colors.brand[600] },
  filterPanel: {
    backgroundColor: Colors.slate[50],
    margin: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.slate[200],
  },
  filterLabel: { fontSize: FontSize.xs, fontWeight: '700', color: Colors.slate[600], marginBottom: 8 },
  filterRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.slate[200],
  },
  filterChipActive: { backgroundColor: Colors.brand[500], borderColor: Colors.brand[500] },
  filterChipText: { fontSize: FontSize.xs, fontWeight: '600', color: Colors.slate[600] },
  filterChipTextActive: { color: Colors.white },
  resultCount: {
    fontSize: FontSize.xs,
    color: Colors.slate[500],
    fontWeight: '500',
    paddingHorizontal: Spacing.xl,
    paddingVertical: 10,
  },
  list: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.xl, gap: 12 },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.slate[100],
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTopRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.md, marginBottom: Spacing.md },
  cardInfo: { flex: 1 },
  cardNameRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dadName: { fontSize: FontSize.md, fontWeight: '700', color: Colors.slate[800] },
  matchBadge: {
    borderWidth: 1,
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  matchBadgeText: { fontSize: FontSize.xs, fontWeight: '700' },
  cardMeta: { fontSize: FontSize.xs, color: Colors.slate[400], marginTop: 4 },
  bio: { fontSize: FontSize.xs, color: Colors.slate[500], lineHeight: 18, marginBottom: Spacing.md },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: Spacing.md },
  likeTag: {
    backgroundColor: Colors.brand[50],
    borderWidth: 1,
    borderColor: Colors.brand[100],
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  likeTagText: { fontSize: 11, color: Colors.brand[600] },
  dislikeTag: {
    backgroundColor: Colors.red[50],
    borderWidth: 1,
    borderColor: Colors.red[100],
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  dislikeTagText: { fontSize: 11, color: Colors.red[400], textDecorationLine: 'line-through' },
  stageBar: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  stageLabel: { fontSize: 10, color: Colors.slate[500] },
  stageDiff: { fontSize: 10, fontWeight: '600', color: Colors.slate[700] },
  progressTrack: {
    height: 6,
    backgroundColor: Colors.slate[200],
    borderRadius: Radius.full,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  progressFill: { height: '100%', backgroundColor: Colors.brand[400], borderRadius: Radius.full },
  actionsRow: { flexDirection: 'row', gap: 8 },
  connectBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.slate[200],
    borderRadius: Radius.lg,
    paddingVertical: 10,
    alignItems: 'center',
  },
  connectBtnText: { fontSize: FontSize.xs, fontWeight: '600', color: Colors.slate[600] },
  helloBtn: {
    flex: 1,
    backgroundColor: Colors.brand[500],
    borderRadius: Radius.lg,
    paddingVertical: 10,
    alignItems: 'center',
  },
  helloBtnText: { fontSize: FontSize.xs, fontWeight: '700', color: Colors.white },
  sentBtn: {
    flex: 1,
    backgroundColor: Colors.emerald[50],
    borderWidth: 1,
    borderColor: Colors.emerald[200],
    borderRadius: Radius.lg,
    paddingVertical: 10,
    alignItems: 'center',
  },
  sentBtnText: { fontSize: FontSize.xs, fontWeight: '700', color: Colors.emerald[600] },
  endCard: {
    backgroundColor: Colors.brand[50],
    borderRadius: Radius.xl,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.brand[100],
  },
  endCardTitle: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.brand[700], marginBottom: 4 },
  endCardSub: { fontSize: FontSize.xs, color: Colors.brand[600] },
})
