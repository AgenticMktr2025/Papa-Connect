import React, { useState } from 'react'
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView,
} from 'react-native'
import Avatar from '../components/Avatar'
import { MOCK_CONNECTIONS, MOCK_SLOTS } from '../data/mockData'
import type { Connection, CalendarSlot } from '../types/index'
import { Colors, Spacing, FontSize, Radius } from '../utils/theme'

const VENUES = [
  { name: 'Brickwood Coffee',    type: 'Coffee',       distance: '0.3 km', emoji: '☕' },
  { name: 'Clapham Common',      type: 'Park',         distance: '0.6 km', emoji: '🌳' },
  { name: 'Federation Coffee',   type: 'Coffee',       distance: '1.2 km', emoji: '☕' },
  { name: "Gail's Bakery",       type: 'Coffee + food',distance: '0.4 km', emoji: '🥐' },
]

interface Props {
  initialConnectionId?: string
  onBack?: () => void
  onBooked?: (connectionId: string, slotId: string, venueIndex: number) => void
}

export function canBook(selectedSlot: string | null, selectedVenue: number | null): boolean {
  return selectedSlot !== null && selectedVenue !== null
}

export default function EventPlannerScreen({ initialConnectionId, onBack, onBooked }: Props) {
  const validConnections = MOCK_CONNECTIONS.filter(c => c.state !== 'dormant')
  const [selectedDadId, setSelectedDadId] = useState<string>(
    initialConnectionId ?? validConnections[0]?.id ?? ''
  )
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null)
  const [selectedVenueIdx, setSelectedVenueIdx] = useState<number | null>(null)
  const [booked, setBooked] = useState(false)

  const selectedDad = MOCK_CONNECTIONS.find(c => c.id === selectedDadId)

  const handleBook = () => {
    if (!canBook(selectedSlotId, selectedVenueIdx)) return
    setBooked(true)
    onBooked?.(selectedDadId, selectedSlotId!, selectedVenueIdx!)
  }

  if (booked && selectedDad) {
    const slot = MOCK_SLOTS.find(s => s.id === selectedSlotId)!
    const venue = VENUES[selectedVenueIdx!]
    return (
      <SafeAreaView style={styles.root} testID="event-planner-screen">
        <View style={styles.successContainer} testID="booking-success">
          <View style={styles.successIcon}>
            <Text style={styles.successIconText}>📅</Text>
          </View>
          <Text style={styles.successTitle}>Booked! 🎉</Text>
          <Text style={styles.successSub}>
            We'll send {selectedDad.name} a notification and add this to both your calendars.
          </Text>
          <View style={styles.bookingCard}>
            <View style={styles.bookingCardRow}>
              <Avatar seed={selectedDad.avatarSeed} size={40} />
              <View style={{ marginLeft: Spacing.md }}>
                <Text style={styles.bookingTitle}>Coffee with {selectedDad.name}</Text>
                <Text style={styles.bookingMeta}>{slot.day}, {slot.date} · {slot.time}</Text>
              </View>
            </View>
            <Text style={styles.bookingVenue}>📍 {venue.name}</Text>
          </View>
          <TouchableOpacity testID="plan-another-btn" onPress={() => { setBooked(false); setSelectedSlotId(null); setSelectedVenueIdx(null) }} style={styles.planAnotherBtn}>
            <Text style={styles.planAnotherText}>Plan another</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.root} testID="event-planner-screen">
      <View style={styles.header}>
        <TouchableOpacity testID="back-btn" onPress={onBack}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Plan a meetup</Text>
        <Text style={styles.headerSub}>We'll find a slot that works for both of you</Text>
      </View>

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>

        {/* Step 1: Who */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>1 · WHO ARE YOU MEETING?</Text>
          {validConnections.map((c: Connection) => (
            <TouchableOpacity
              key={c.id}
              testID={`dad-option-${c.id}`}
              onPress={() => setSelectedDadId(c.id)}
              style={[styles.dadOption, selectedDadId === c.id && styles.dadOptionSelected]}
            >
              <Avatar seed={c.avatarSeed} size={36} />
              <View style={{ flex: 1, marginLeft: Spacing.md }}>
                <Text style={styles.dadOptionName}>{c.name}</Text>
                <Text style={styles.dadOptionMeta}>{c.distanceKm} km · {c.eventsCount} meetups</Text>
              </View>
              {selectedDadId === c.id && (
                <View testID={`selected-${c.id}`} style={styles.selectedDot}>
                  <Text style={{ color: Colors.white, fontSize: 10, fontWeight: '700' }}>✓</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Calendar banner */}
        <View style={styles.calendarBanner}>
          <Text style={styles.calendarBannerTitle}>📅 Connect Google Calendar for magic ✨</Text>
          <Text style={styles.calendarBannerText}>
            We'll automatically find slots when you're both free.
          </Text>
          <TouchableOpacity testID="connect-calendar-btn" style={styles.connectCalBtn}>
            <Text style={styles.connectCalBtnText}>Connect calendar →</Text>
          </TouchableOpacity>
        </View>

        {/* Step 2: When */}
        <View style={styles.section}>
          <View style={styles.sectionTitleRow}>
            <Text style={styles.sectionLabel}>2 · WHEN?</Text>
            <Text style={styles.smartLabel}>✦ Smart suggestions</Text>
          </View>
          {MOCK_SLOTS.map((slot: CalendarSlot) => (
            <TouchableOpacity
              key={slot.id}
              testID={`slot-${slot.id}`}
              onPress={() => setSelectedSlotId(slot.id)}
              style={[styles.slotCard, selectedSlotId === slot.id && styles.slotCardSelected]}
            >
              <View style={[styles.slotIcon, { backgroundColor: slot.bothFree ? Colors.emerald[100] : Colors.amber[100] }]}>
                <Text style={{ fontSize: 16 }}>🕐</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.slotDay}>{slot.day}, {slot.date}</Text>
                <Text style={styles.slotTime}>{slot.time} · {slot.duration}</Text>
              </View>
              <View style={[styles.slotBadge, {
                backgroundColor: slot.bothFree ? Colors.emerald[50] : Colors.amber[50],
                borderColor: slot.bothFree ? Colors.emerald[200] : Colors.amber[200],
              }]}>
                <Text style={[styles.slotBadgeText, { color: slot.bothFree ? Colors.emerald[600] : Colors.amber[600] }]}>
                  {slot.bothFree ? 'Both free' : 'You free'}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Step 3: Where */}
        <View style={styles.section}>
          <View style={styles.sectionTitleRow}>
            <Text style={styles.sectionLabel}>3 · WHERE?</Text>
            <Text style={styles.smartLabel}>Based on your likes</Text>
          </View>
          <View style={styles.venueGrid}>
            {VENUES.map((v, i) => (
              <TouchableOpacity
                key={i}
                testID={`venue-${i}`}
                onPress={() => setSelectedVenueIdx(i)}
                style={[styles.venueCard, selectedVenueIdx === i && styles.venueCardSelected]}
              >
                <Text style={styles.venueEmoji}>{v.emoji}</Text>
                <Text style={styles.venueName}>{v.name}</Text>
                <Text style={styles.venueMeta}>{v.type} · {v.distance}</Text>
                {selectedVenueIdx === i && (
                  <Text testID={`venue-selected-${i}`} style={styles.venueSelectedText}>✓ Selected</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Book button */}
        <TouchableOpacity
          testID="book-btn"
          onPress={handleBook}
          disabled={!canBook(selectedSlotId, selectedVenueIdx)}
          accessibilityState={{ disabled: !canBook(selectedSlotId, selectedVenueIdx) }}
          style={[styles.bookBtn, !canBook(selectedSlotId, selectedVenueIdx) && styles.bookBtnDisabled]}
        >
          <Text style={[styles.bookBtnText, !canBook(selectedSlotId, selectedVenueIdx) && styles.bookBtnTextDisabled]}>
            Book it →
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.slate[50] },
  header: {
    backgroundColor: Colors.white,
    padding: Spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: Colors.slate[100],
  },
  backText: { fontSize: FontSize.sm, color: Colors.slate[500], marginBottom: Spacing.md },
  headerTitle: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.slate[800] },
  headerSub: { fontSize: FontSize.xs, color: Colors.slate[400], marginTop: 2 },
  list: { padding: Spacing.md, gap: 16, paddingBottom: 40 },
  section: {
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.slate[100],
    gap: 8,
  },
  sectionTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionLabel: { fontSize: 10, fontWeight: '700', color: Colors.slate[500], letterSpacing: 1, textTransform: 'uppercase' },
  smartLabel: { fontSize: 10, fontWeight: '600', color: Colors.brand[500] },
  dadOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.transparent,
    backgroundColor: Colors.slate[50],
  },
  dadOptionSelected: {
    borderColor: Colors.brand[300],
    backgroundColor: Colors.brand[50],
  },
  dadOptionName: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.slate[800] },
  dadOptionMeta: { fontSize: 11, color: Colors.slate[400], marginTop: 2 },
  selectedDot: {
    width: 20, height: 20, borderRadius: 10,
    backgroundColor: Colors.brand[500], alignItems: 'center', justifyContent: 'center',
  },
  calendarBanner: {
    backgroundColor: Colors.blue[50],
    borderRadius: Radius.xl,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.blue[100],
  },
  calendarBannerTitle: { fontSize: FontSize.xs, fontWeight: '700', color: Colors.blue[700], marginBottom: 4 },
  calendarBannerText: { fontSize: FontSize.xs, color: Colors.blue[600], lineHeight: 18, marginBottom: 8 },
  connectCalBtn: {
    backgroundColor: Colors.blue[100],
    borderRadius: Radius.md,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignSelf: 'flex-start',
  },
  connectCalBtnText: { fontSize: FontSize.xs, fontWeight: '700', color: Colors.blue[700] },
  slotCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: 12,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.slate[100],
    backgroundColor: Colors.slate[50],
  },
  slotCardSelected: { borderColor: Colors.brand[300], backgroundColor: Colors.brand[50] },
  slotIcon: { width: 32, height: 32, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  slotDay: { fontSize: FontSize.xs, fontWeight: '600', color: Colors.slate[800] },
  slotTime: { fontSize: 11, color: Colors.slate[500] },
  slotBadge: { borderWidth: 1, borderRadius: Radius.full, paddingHorizontal: 6, paddingVertical: 2 },
  slotBadgeText: { fontSize: 10, fontWeight: '700' },
  venueGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  venueCard: {
    width: '47%',
    padding: 12,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.slate[100],
    backgroundColor: Colors.slate[50],
  },
  venueCardSelected: { borderColor: Colors.brand[300], backgroundColor: Colors.brand[50] },
  venueEmoji: { fontSize: 22, marginBottom: 4 },
  venueName: { fontSize: FontSize.xs, fontWeight: '600', color: Colors.slate[800] },
  venueMeta: { fontSize: 10, color: Colors.slate[400], marginTop: 2 },
  venueSelectedText: { fontSize: 10, fontWeight: '700', color: Colors.brand[600], marginTop: 4 },
  bookBtn: {
    backgroundColor: Colors.brand[500],
    borderRadius: Radius.xl,
    paddingVertical: 16,
    alignItems: 'center',
  },
  bookBtnDisabled: { backgroundColor: Colors.slate[200] },
  bookBtnText: { fontSize: FontSize.md, fontWeight: '700', color: Colors.white },
  bookBtnTextDisabled: { color: Colors.slate[400] },
  successContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  successIcon: {
    width: 96, height: 96, borderRadius: 48,
    backgroundColor: Colors.brand[500], alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.lg,
  },
  successIconText: { fontSize: 44 },
  successTitle: { fontSize: FontSize.xxl, fontWeight: '700', color: Colors.slate[800], marginBottom: 8, textAlign: 'center' },
  successSub: { fontSize: FontSize.sm, color: Colors.slate[500], textAlign: 'center', lineHeight: 20, marginBottom: Spacing.xl },
  bookingCard: {
    backgroundColor: Colors.brand[50],
    borderRadius: Radius.xl,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.brand[100],
    width: '100%',
    marginBottom: Spacing.lg,
  },
  bookingCardRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  bookingTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.slate[800] },
  bookingMeta: { fontSize: FontSize.xs, color: Colors.slate[500], marginTop: 2 },
  bookingVenue: { fontSize: FontSize.xs, color: Colors.slate[500] },
  planAnotherBtn: { marginTop: Spacing.md },
  planAnotherText: { fontSize: FontSize.xs, color: Colors.slate[400] },
})
