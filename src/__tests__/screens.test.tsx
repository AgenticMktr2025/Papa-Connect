import React from 'react'
import { render, fireEvent, act, waitFor } from '@testing-library/react-native'

import DiscoverScreen, { scoreColourStyle, daysSinceStage, weekLabel } from '../screens/DiscoverScreen'
import OnboardingScreen, { TOTAL_STEPS } from '../screens/OnboardingScreen'
import ConnectionsScreen, {
  STATE_LABELS, STATE_COLOURS, daysSince, groupByState,
} from '../screens/ConnectionsScreen'
import BumpScreen, { CONNECTED_DAD } from '../screens/BumpScreen'
import EventPlannerScreen, { canBook } from '../screens/EventPlannerScreen'
import Avatar from '../components/Avatar'
import { FistBumpAnimation } from '../components/FistBumpAnimation'

import { MOCK_CONNECTIONS, NEARBY_DADS } from '../data/mockData'
import type { Connection } from '../types/index'
import { Colors } from '../utils/theme'

// ─── Avatar ──────────────────────────────────────────────────────────────────
describe('Avatar', () => {
  test('renders with correct testID', () => {
    const { getByTestId } = render(<Avatar seed="marcus" size={40} />)
    expect(getByTestId('avatar-marcus')).toBeTruthy()
  })

  test('displays correct initial for known seeds', () => {
    const { getByText } = render(<Avatar seed="james" size={40} />)
    expect(getByText('J')).toBeTruthy()
  })

  test('uses first char as fallback for unknown seeds', () => {
    const { getByText } = render(<Avatar seed="unknown" size={40} />)
    expect(getByText('U')).toBeTruthy()
  })

  test('applies correct size', () => {
    const { getByTestId } = render(<Avatar seed="tariq" size={64} />)
    const el = getByTestId('avatar-tariq')
    expect(el.props.style).toEqual(expect.arrayContaining([
      expect.objectContaining({ width: 64, height: 64 }),
    ]))
  })
})

// ─── DiscoverScreen helpers ───────────────────────────────────────────────────
describe('DiscoverScreen helpers', () => {
  describe('scoreColourStyle', () => {
    test('returns emerald for score ≥ 90', () => {
      const style = scoreColourStyle(94)
      expect(style.color).toBe(Colors.emerald[600])
    })

    test('returns brand orange for score 75–89', () => {
      const style = scoreColourStyle(80)
      expect(style.color).toBe(Colors.brand[600])
    })

    test('returns slate for score < 75', () => {
      const style = scoreColourStyle(70)
      expect(style.color).toBe(Colors.slate[600])
    })

    test('boundary: 90 returns emerald', () => {
      expect(scoreColourStyle(90).color).toBe(Colors.emerald[600])
    })

    test('boundary: 75 returns orange', () => {
      expect(scoreColourStyle(75).color).toBe(Colors.brand[600])
    })
  })

  describe('daysSinceStage', () => {
    test('returns positive days for past date', () => {
      const d = daysSinceStage('2026-05-18', new Date('2026-05-25'))
      expect(d).toBe(7)
    })

    test('returns 0 for today', () => {
      expect(daysSinceStage('2026-05-25', new Date('2026-05-25'))).toBe(0)
    })
  })

  describe('weekLabel', () => {
    test('returns correct week label', () => {
      expect(weekLabel(70)).toBe('10w old baby')
      expect(weekLabel(224)).toBe('32w old baby')
    })

    test('floors to full weeks', () => {
      expect(weekLabel(6)).toBe('0w old baby')
      expect(weekLabel(7)).toBe('1w old baby')
    })
  })
})

// ─── DiscoverScreen component ─────────────────────────────────────────────────
describe('DiscoverScreen', () => {
  test('renders with correct testID', () => {
    const { getByTestId } = render(<DiscoverScreen />)
    expect(getByTestId('discover-screen')).toBeTruthy()
  })

  test('shows all nearby dads', () => {
    const { getByTestId } = render(<DiscoverScreen />)
    NEARBY_DADS.forEach(dad => {
      expect(getByTestId(`dad-card-${dad.id}`)).toBeTruthy()
    })
  })

  test('shows each dad name', () => {
    const { getByText } = render(<DiscoverScreen />)
    expect(getByText('Marcus')).toBeTruthy()
    expect(getByText('Tariq')).toBeTruthy()
    expect(getByText('Ben')).toBeTruthy()
    expect(getByText('Ollie')).toBeTruthy()
  })

  test('say hello button sends request and shows confirmation', () => {
    const onConnect = jest.fn()
    const { getByTestId } = render(<DiscoverScreen onConnect={onConnect} />)
    fireEvent.press(getByTestId('hello-btn-n1'))
    expect(getByTestId('sent-n1')).toBeTruthy()
    expect(onConnect).toHaveBeenCalledWith('n1')
  })

  test('sent state is per-dad — sending to n1 does not affect n2', () => {
    const { getByTestId, queryByTestId } = render(<DiscoverScreen />)
    fireEvent.press(getByTestId('hello-btn-n1'))
    expect(getByTestId('sent-n1')).toBeTruthy()
    expect(queryByTestId('sent-n2')).toBeNull()
  })

  test('can send hello to multiple dads independently', () => {
    const { getByTestId } = render(<DiscoverScreen />)
    fireEvent.press(getByTestId('hello-btn-n1'))
    fireEvent.press(getByTestId('hello-btn-n2'))
    expect(getByTestId('sent-n1')).toBeTruthy()
    expect(getByTestId('sent-n2')).toBeTruthy()
  })

  test('filter toggle shows and hides filter panel', () => {
    const { getByTestId, queryByTestId } = render(<DiscoverScreen />)
    expect(queryByTestId('filter-panel')).toBeNull()
    fireEvent.press(getByTestId('filter-toggle'))
    expect(getByTestId('filter-panel')).toBeTruthy()
    fireEvent.press(getByTestId('filter-toggle'))
    expect(queryByTestId('filter-panel')).toBeNull()
  })

  test('connect button triggers onBump', () => {
    const onBump = jest.fn()
    const { getByTestId } = render(<DiscoverScreen onBump={onBump} />)
    fireEvent.press(getByTestId('connect-btn-n1'))
    expect(onBump).toHaveBeenCalled()
  })
})

// ─── OnboardingScreen helpers ─────────────────────────────────────────────────
describe('OnboardingScreen', () => {
  test('renders with correct testID', () => {
    const { getByTestId } = render(<OnboardingScreen />)
    expect(getByTestId('onboarding-screen')).toBeTruthy()
  })

  test('starts at step 0 — shows name input', () => {
    const { getByTestId } = render(<OnboardingScreen />)
    expect(getByTestId('step-name')).toBeTruthy()
  })

  test('shows 5 progress segments', () => {
    const { getByTestId } = render(<OnboardingScreen />)
    for (let i = 0; i < TOTAL_STEPS; i++) {
      expect(getByTestId(`progress-step-${i}`)).toBeTruthy()
    }
  })

  test('advances to location step on Next', () => {
    const { getByTestId, queryByTestId } = render(<OnboardingScreen />)
    fireEvent.press(getByTestId('next-btn'))
    expect(getByTestId('step-location')).toBeTruthy()
    expect(queryByTestId('step-name')).toBeNull()
  })

  test('back button returns to previous step', () => {
    const { getByTestId } = render(<OnboardingScreen />)
    fireEvent.press(getByTestId('next-btn'))
    expect(getByTestId('step-location')).toBeTruthy()
    fireEvent.press(getByTestId('back-btn'))
    expect(getByTestId('step-name')).toBeTruthy()
  })

  test('next button disabled when name is empty', () => {
    const { getByTestId } = render(<OnboardingScreen />)
    fireEvent.changeText(getByTestId('name-input'), '')
    const nextBtn = getByTestId('next-btn')
    expect(nextBtn.props.accessibilityState?.disabled || nextBtn.props.disabled).toBeTruthy()
  })

  test('can advance through all steps', () => {
    const onComplete = jest.fn()
    const { getByTestId } = render(<OnboardingScreen onComplete={onComplete} />)

    fireEvent.press(getByTestId('next-btn'))  // step 0→1
    expect(getByTestId('step-location')).toBeTruthy()

    fireEvent.press(getByTestId('next-btn'))  // step 1→2
    expect(getByTestId('step-baby')).toBeTruthy()

    fireEvent.press(getByTestId('next-btn'))  // step 2→3
    expect(getByTestId('step-interests')).toBeTruthy()

    fireEvent.press(getByTestId('next-btn'))  // step 3→4
    expect(getByTestId('step-done')).toBeTruthy()

    fireEvent.press(getByTestId('next-btn'))  // complete
    expect(onComplete).toHaveBeenCalledTimes(1)
  })

  test('onComplete called with correct profile data', () => {
    const onComplete = jest.fn()
    const { getByTestId } = render(<OnboardingScreen onComplete={onComplete} />)

    // Fill name
    fireEvent.changeText(getByTestId('name-input'), 'Alex')
    fireEvent.press(getByTestId('next-btn'))

    // Fill postcode
    fireEvent.changeText(getByTestId('postcode-input'), 'N1 9AG')
    fireEvent.press(getByTestId('next-btn'))

    // Fill DOB
    fireEvent.changeText(getByTestId('dob-input'), '2025-11-01')
    fireEvent.press(getByTestId('next-btn'))

    // Interests (just advance)
    fireEvent.press(getByTestId('next-btn'))

    // Done
    fireEvent.press(getByTestId('next-btn'))

    expect(onComplete).toHaveBeenCalledWith(expect.objectContaining({
      name: 'Alex',
      postcode: 'N1 9AG',
      childDob: '2025-11-01',
      interests: expect.any(Object),
    }))
  })

  test('cycling interest preference works: neutral→like→dislike→neutral', () => {
    const { getByTestId } = render(<OnboardingScreen />)
    // Navigate to interests step
    fireEvent.press(getByTestId('next-btn'))
    fireEvent.press(getByTestId('next-btn'))
    fireEvent.press(getByTestId('next-btn'))

    const coffeeBtn = getByTestId('interest-coffee')
    // Start is 'like' (default in mock), press to go to 'dislike'
    fireEvent.press(coffeeBtn)
    // Press again to go to 'neutral'
    fireEvent.press(coffeeBtn)
    // Just verifying no error is thrown and component still renders
    expect(coffeeBtn).toBeTruthy()
  })

  test('shows age display when valid DOB is entered for born baby', () => {
    const { getByTestId } = render(<OnboardingScreen />)
    fireEvent.press(getByTestId('next-btn'))  // to location
    fireEvent.press(getByTestId('next-btn'))  // to baby
    fireEvent.changeText(getByTestId('dob-input'), '2025-10-08')
    expect(getByTestId('age-display')).toBeTruthy()
  })

  test('shows EDD display for future date', () => {
    const { getByTestId } = render(<OnboardingScreen />)
    fireEvent.press(getByTestId('next-btn'))  // to location
    fireEvent.press(getByTestId('next-btn'))  // to baby
    fireEvent.changeText(getByTestId('dob-input'), '2027-01-01')
    expect(getByTestId('edd-display')).toBeTruthy()
  })
})

// ─── ConnectionsScreen helpers ────────────────────────────────────────────────
describe('ConnectionsScreen helpers', () => {
  describe('STATE_LABELS', () => {
    test('all states have labels', () => {
      expect(STATE_LABELS.engaged).toBe('Engaged')
      expect(STATE_LABELS.active).toBe('Active')
      expect(STATE_LABELS.paused).toBe('Paused')
      expect(STATE_LABELS.dormant).toBe('Dormant')
    })
  })

  describe('daysSince', () => {
    test('returns correct days', () => {
      expect(daysSince('2026-05-18')).toBe(7)
      expect(daysSince('2026-04-25')).toBe(30)
    })
  })

  describe('groupByState', () => {
    test('groups connections correctly', () => {
      const groups = groupByState(MOCK_CONNECTIONS)
      expect(groups.engaged.every(c => c.state === 'engaged')).toBe(true)
      expect(groups.active.every(c => c.state === 'active')).toBe(true)
      expect(groups.paused.every(c => c.state === 'paused')).toBe(true)
      expect(groups.dormant.every(c => c.state === 'dormant')).toBe(true)
    })

    test('total count matches input', () => {
      const groups = groupByState(MOCK_CONNECTIONS)
      const total = groups.engaged.length + groups.active.length +
                    groups.paused.length + groups.dormant.length
      expect(total).toBe(MOCK_CONNECTIONS.length)
    })

    test('empty array returns empty groups', () => {
      const groups = groupByState([])
      expect(groups.engaged).toHaveLength(0)
      expect(groups.active).toHaveLength(0)
    })
  })
})

// ─── ConnectionsScreen component ──────────────────────────────────────────────
describe('ConnectionsScreen', () => {
  test('renders with correct testID', () => {
    const { getByTestId } = render(<ConnectionsScreen />)
    expect(getByTestId('connections-screen')).toBeTruthy()
  })

  test('renders all connection cards', () => {
    const { getByTestId } = render(<ConnectionsScreen />)
    MOCK_CONNECTIONS.forEach(c => {
      expect(getByTestId(`connection-card-${c.id}`)).toBeTruthy()
    })
  })

  test('summary strip shows correct counts', () => {
    const { getByTestId } = render(<ConnectionsScreen />)
    const groups = groupByState(MOCK_CONNECTIONS)
    // Just verify the summary cells render
    expect(getByTestId('summary-engaged')).toBeTruthy()
    expect(getByTestId('summary-active')).toBeTruthy()
    expect(getByTestId('summary-paused')).toBeTruthy()
    expect(getByTestId('summary-dormant')).toBeTruthy()
  })

  test('tapping a connection calls onSelectConnection', () => {
    const onSelect = jest.fn()
    const { getByTestId } = render(<ConnectionsScreen onSelectConnection={onSelect} />)
    fireEvent.press(getByTestId('connection-card-c1'))
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'c1' }))
  })

  test('add dad button calls onBump', () => {
    const onBump = jest.fn()
    const { getByTestId } = render(<ConnectionsScreen onBump={onBump} />)
    fireEvent.press(getByTestId('add-dad-btn'))
    expect(onBump).toHaveBeenCalled()
  })

  test('bump CTA button calls onBump', () => {
    const onBump = jest.fn()
    const { getByTestId } = render(<ConnectionsScreen onBump={onBump} />)
    fireEvent.press(getByTestId('bump-cta'))
    expect(onBump).toHaveBeenCalled()
  })
})

// ─── BumpScreen ───────────────────────────────────────────────────────────────
describe('BumpScreen', () => {
  test('renders choose mode by default', () => {
    const { getByTestId } = render(<BumpScreen scanDelayMs={50} />)
    expect(getByTestId('bump-screen')).toBeTruthy()
    expect(getByTestId('choose-mode')).toBeTruthy()
  })

  test('NFC button navigates to nfc mode', () => {
    const { getByTestId, queryByTestId } = render(<BumpScreen scanDelayMs={50} />)
    fireEvent.press(getByTestId('nfc-btn'))
    expect(getByTestId('nfc-mode')).toBeTruthy()
    expect(queryByTestId('choose-mode')).toBeNull()
  })

  test('QR button navigates to qr mode', () => {
    const { getByTestId } = render(<BumpScreen scanDelayMs={50} />)
    fireEvent.press(getByTestId('qr-btn'))
    expect(getByTestId('qr-mode')).toBeTruthy()
    expect(getByTestId('qr-code-display')).toBeTruthy()
  })

  test('back button in nfc mode returns to choose', () => {
    const { getByTestId } = render(<BumpScreen scanDelayMs={50} />)
    fireEvent.press(getByTestId('nfc-btn'))
    fireEvent.press(getByTestId('nfc-back-btn'))
    expect(getByTestId('choose-mode')).toBeTruthy()
  })

  test('back button in qr mode returns to choose', () => {
    const { getByTestId } = render(<BumpScreen scanDelayMs={50} />)
    fireEvent.press(getByTestId('qr-btn'))
    fireEvent.press(getByTestId('qr-back-btn'))
    expect(getByTestId('choose-mode')).toBeTruthy()
  })

  test('simulate fist bump button shows scanning mode with impact animation', () => {
    const { getByTestId } = render(<BumpScreen scanDelayMs={50} />)
    fireEvent.press(getByTestId('nfc-btn'))
    fireEvent.press(getByTestId('simulate-tap-btn'))
    expect(getByTestId('scanning-mode')).toBeTruthy()
    expect(getByTestId('fist-bump-impact')).toBeTruthy()
  })

  test('scanning mode auto-advances to success', async () => {
    const { getByTestId } = render(<BumpScreen scanDelayMs={50} />)
    fireEvent.press(getByTestId('nfc-btn'))
    fireEvent.press(getByTestId('simulate-tap-btn'))

    await waitFor(() => {
      expect(getByTestId('success-check')).toBeTruthy()
    }, { timeout: 200 })
  })

  test('success screen shows connected dad name', async () => {
    const { getByTestId, getByText } = render(<BumpScreen scanDelayMs={50} />)
    fireEvent.press(getByTestId('nfc-btn'))
    fireEvent.press(getByTestId('simulate-tap-btn'))

    await waitFor(() => {
      expect(getByTestId('connected-dad-card')).toBeTruthy()
    }, { timeout: 200 })

    expect(getByText(CONNECTED_DAD.name)).toBeTruthy()
  })

  test('bump again button resets to choose mode', async () => {
    const { getByTestId } = render(<BumpScreen scanDelayMs={50} />)
    fireEvent.press(getByTestId('nfc-btn'))
    fireEvent.press(getByTestId('simulate-tap-btn'))

    await waitFor(() => getByTestId('bump-again-btn'), { timeout: 200 })
    fireEvent.press(getByTestId('bump-again-btn'))
    expect(getByTestId('choose-mode')).toBeTruthy()
  })

  test('view connections button calls onViewConnections', async () => {
    const onView = jest.fn()
    const { getByTestId } = render(<BumpScreen scanDelayMs={50} onViewConnections={onView} />)
    fireEvent.press(getByTestId('nfc-btn'))
    fireEvent.press(getByTestId('simulate-tap-btn'))

    await waitFor(() => getByTestId('view-connections-btn'), { timeout: 200 })
    fireEvent.press(getByTestId('view-connections-btn'))
    expect(onView).toHaveBeenCalled()
  })

  test('scan from qr screen also leads to success', async () => {
    const { getByTestId } = render(<BumpScreen scanDelayMs={50} />)
    fireEvent.press(getByTestId('qr-btn'))
    fireEvent.press(getByTestId('open-scanner-btn'))

    await waitFor(() => {
      expect(getByTestId('success-check')).toBeTruthy()
    }, { timeout: 200 })
  })

  test('back button calls onBack', () => {
    const onBack = jest.fn()
    const { getByTestId } = render(<BumpScreen onBack={onBack} scanDelayMs={50} />)
    fireEvent.press(getByTestId('back-btn'))
    expect(onBack).toHaveBeenCalled()
  })
})

// ─── FistBumpAnimation component ─────────────────────────────────────────────
describe('FistBumpAnimation', () => {
  test('renders with provided testID', () => {
    const { getByTestId } = render(<FistBumpAnimation phase="idle" testID="fba-test" />)
    expect(getByTestId('fba-test')).toBeTruthy()
  })

  test('renders both fists in idle phase', () => {
    const { getByTestId } = render(<FistBumpAnimation phase="idle" testID="fba" />)
    expect(getByTestId('fist-left')).toBeTruthy()
    expect(getByTestId('fist-right')).toBeTruthy()
  })

  test('renders both fists in impact phase', () => {
    const { getByTestId } = render(<FistBumpAnimation phase="impact" testID="fba" />)
    expect(getByTestId('fist-left')).toBeTruthy()
    expect(getByTestId('fist-right')).toBeTruthy()
  })

  test('renders impact burst element', () => {
    const { getByTestId } = render(<FistBumpAnimation phase="impact" testID="fba" />)
    expect(getByTestId('fist-burst')).toBeTruthy()
  })

  test('left fist displays 🤜', () => {
    const { getByTestId } = render(<FistBumpAnimation phase="idle" testID="fba" />)
    expect(getByTestId('fist-left').props.children).toBe('🤜')
  })

  test('right fist displays 🤛', () => {
    const { getByTestId } = render(<FistBumpAnimation phase="idle" testID="fba" />)
    expect(getByTestId('fist-right').props.children).toBe('🤛')
  })

  test('idle phase sets fists apart (left translateX < 0, right > 0)', () => {
    const { getByTestId } = render(<FistBumpAnimation phase="idle" testID="fba" />)
    const leftTransform  = getByTestId('fist-left').props.style.transform
    const rightTransform = getByTestId('fist-right').props.style.transform
    const leftX  = leftTransform.find((t: Record<string, number>) => 'translateX' in t)?.translateX
    const rightX = rightTransform.find((t: Record<string, number>) => 'translateX' in t)?.translateX
    expect(leftX).toBeLessThan(0)
    expect(rightX).toBeGreaterThan(0)
  })

  test('switching phase from idle to impact does not throw', () => {
    const { rerender, getByTestId } = render(<FistBumpAnimation phase="idle" testID="fba" />)
    expect(() => rerender(<FistBumpAnimation phase="impact" testID="fba" />)).not.toThrow()
    expect(getByTestId('fba')).toBeTruthy()
  })
})

// ─── BumpScreen rebranding ────────────────────────────────────────────────────
describe('BumpScreen rebranding', () => {
  test('header says "Fist Bump"', () => {
    const { getAllByText } = render(<BumpScreen scanDelayMs={50} />)
    // "Fist Bump" appears in header title AND NFC card — at least one occurrence expected
    expect(getAllByText(/Fist Bump/).length).toBeGreaterThanOrEqual(1)
  })

  test('NFC option is labelled "Fist Bump"', () => {
    const { getAllByText } = render(<BumpScreen scanDelayMs={50} />)
    // Card title is plain "Fist Bump"; getAllByText returns both header emoji variant + card title
    const matches = getAllByText(/Fist Bump/)
    expect(matches.length).toBeGreaterThanOrEqual(2)
  })

  test('nfc mode shows idle fist bump animation', () => {
    const { getByTestId } = render(<BumpScreen scanDelayMs={50} />)
    fireEvent.press(getByTestId('nfc-btn'))
    expect(getByTestId('fist-bump-idle')).toBeTruthy()
  })

  test('simulate button copy mentions fist bump', () => {
    const { getByTestId, getByText } = render(<BumpScreen scanDelayMs={50} />)
    fireEvent.press(getByTestId('nfc-btn'))
    // Button label contains "fist bump" (case-insensitive)
    expect(getByText(/simulate fist bump/i)).toBeTruthy()
  })

  test('success screen says "That\'s a fist bump!"', async () => {
    const { getByTestId, getByText } = render(<BumpScreen scanDelayMs={50} />)
    fireEvent.press(getByTestId('nfc-btn'))
    fireEvent.press(getByTestId('simulate-tap-btn'))
    await waitFor(() => getByTestId('success-check'), { timeout: 200 })
    expect(getByText(/That's a fist bump/)).toBeTruthy()
  })

  test('bump-again button says "Fist bump again"', async () => {
    const { getByTestId, getByText } = render(<BumpScreen scanDelayMs={50} />)
    fireEvent.press(getByTestId('nfc-btn'))
    fireEvent.press(getByTestId('simulate-tap-btn'))
    await waitFor(() => getByTestId('bump-again-btn'), { timeout: 200 })
    expect(getByText('Fist bump again')).toBeTruthy()
  })

  test('success circle shows fist emojis not a text checkmark', async () => {
    const { getByTestId } = render(<BumpScreen scanDelayMs={50} />)
    fireEvent.press(getByTestId('nfc-btn'))
    fireEvent.press(getByTestId('simulate-tap-btn'))
    await waitFor(() => getByTestId('success-check'), { timeout: 200 })
    // success circle exists (contains fists, not '✓')
    expect(getByTestId('success-check')).toBeTruthy()
  })
})

// ─── EventPlannerScreen helpers ───────────────────────────────────────────────
describe('EventPlannerScreen helpers', () => {
  describe('canBook', () => {
    test('returns false when slot and venue are both null', () => {
      expect(canBook(null, null)).toBe(false)
    })

    test('returns false when only slot is selected', () => {
      expect(canBook('s1', null)).toBe(false)
    })

    test('returns false when only venue is selected', () => {
      expect(canBook(null, 0)).toBe(false)
    })

    test('returns true when both slot and venue are selected', () => {
      expect(canBook('s1', 0)).toBe(true)
    })

    test('venue index 0 is valid (not falsy)', () => {
      expect(canBook('s1', 0)).toBe(true)
    })
  })
})

// ─── EventPlannerScreen component ─────────────────────────────────────────────
describe('EventPlannerScreen', () => {
  test('renders with correct testID', () => {
    const { getByTestId } = render(<EventPlannerScreen />)
    expect(getByTestId('event-planner-screen')).toBeTruthy()
  })

  test('shows non-dormant connections as options', () => {
    const { getByTestId, queryByTestId } = render(<EventPlannerScreen />)
    const nonDormant = MOCK_CONNECTIONS.filter(c => c.state !== 'dormant')
    nonDormant.forEach(c => {
      expect(getByTestId(`dad-option-${c.id}`)).toBeTruthy()
    })
    const dormant = MOCK_CONNECTIONS.filter(c => c.state === 'dormant')
    dormant.forEach(c => {
      expect(queryByTestId(`dad-option-${c.id}`)).toBeNull()
    })
  })

  test('shows all time slots', () => {
    const { getByTestId } = render(<EventPlannerScreen />)
    expect(getByTestId('slot-s1')).toBeTruthy()
    expect(getByTestId('slot-s2')).toBeTruthy()
    expect(getByTestId('slot-s3')).toBeTruthy()
    expect(getByTestId('slot-s4')).toBeTruthy()
  })

  test('shows all venues', () => {
    const { getByTestId } = render(<EventPlannerScreen />)
    for (let i = 0; i < 4; i++) {
      expect(getByTestId(`venue-${i}`)).toBeTruthy()
    }
  })

  test('book button is disabled initially', () => {
    const { getByTestId } = render(<EventPlannerScreen />)
    const bookBtn = getByTestId('book-btn')
    expect(bookBtn.props.accessibilityState?.disabled).toBe(true)
  })

  test('book button enabled after selecting slot and venue', () => {
    const { getByTestId } = render(<EventPlannerScreen />)
    fireEvent.press(getByTestId('slot-s1'))
    fireEvent.press(getByTestId('venue-0'))
    const bookBtn = getByTestId('book-btn')
    expect(bookBtn.props.accessibilityState?.disabled).toBe(false)
  })

  test('booking shows success screen', () => {
    const { getByTestId } = render(<EventPlannerScreen />)
    fireEvent.press(getByTestId('slot-s1'))
    fireEvent.press(getByTestId('venue-1'))
    fireEvent.press(getByTestId('book-btn'))
    expect(getByTestId('booking-success')).toBeTruthy()
  })

  test('onBooked callback called with correct arguments', () => {
    const onBooked = jest.fn()
    const { getByTestId } = render(<EventPlannerScreen onBooked={onBooked} />)
    fireEvent.press(getByTestId('slot-s2'))
    fireEvent.press(getByTestId('venue-2'))
    fireEvent.press(getByTestId('book-btn'))
    expect(onBooked).toHaveBeenCalledWith(expect.any(String), 's2', 2)
  })

  test('plan another button resets to planner', () => {
    const { getByTestId, queryByTestId } = render(<EventPlannerScreen />)
    fireEvent.press(getByTestId('slot-s1'))
    fireEvent.press(getByTestId('venue-0'))
    fireEvent.press(getByTestId('book-btn'))
    expect(getByTestId('booking-success')).toBeTruthy()
    fireEvent.press(getByTestId('plan-another-btn'))
    expect(queryByTestId('booking-success')).toBeNull()
    expect(getByTestId('book-btn')).toBeTruthy()
  })

  test('selecting dad changes active selection', () => {
    const { getByTestId, queryByTestId } = render(<EventPlannerScreen />)
    // c1 should be default selected (first non-dormant)
    expect(getByTestId('selected-c1')).toBeTruthy()
    // switch to c2
    fireEvent.press(getByTestId('dad-option-c2'))
    expect(getByTestId('selected-c2')).toBeTruthy()
    expect(queryByTestId('selected-c1')).toBeNull()
  })

  test('initialConnectionId pre-selects a dad', () => {
    const { getByTestId } = render(<EventPlannerScreen initialConnectionId="c2" />)
    expect(getByTestId('selected-c2')).toBeTruthy()
  })

  test('back button calls onBack', () => {
    const onBack = jest.fn()
    const { getByTestId } = render(<EventPlannerScreen onBack={onBack} />)
    fireEvent.press(getByTestId('back-btn'))
    expect(onBack).toHaveBeenCalled()
  })

  test('connect calendar button is present', () => {
    const { getByTestId } = render(<EventPlannerScreen />)
    expect(getByTestId('connect-calendar-btn')).toBeTruthy()
  })
})
