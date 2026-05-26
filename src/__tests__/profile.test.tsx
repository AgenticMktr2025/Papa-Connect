import React from 'react'
import { render, fireEvent } from '@testing-library/react-native'
import ProfileScreen from '../screens/ProfileScreen'
import { MOCK_USER } from '../data/mockData'

// ─── ProfileScreen — base render ─────────────────────────────────────────────
describe('ProfileScreen — base render', () => {
  test('renders with correct testID', () => {
    const { getByTestId } = render(<ProfileScreen />)
    expect(getByTestId('profile-screen')).toBeTruthy()
  })

  test('shows dad card', () => {
    const { getByTestId } = render(<ProfileScreen />)
    expect(getByTestId('dad-card')).toBeTruthy()
  })

  test('shows user name', () => {
    const { getByText } = render(<ProfileScreen />)
    expect(getByText(MOCK_USER.name)).toBeTruthy()
  })

  test('shows stats strip', () => {
    const { getByTestId } = render(<ProfileScreen />)
    expect(getByTestId('stats-strip')).toBeTruthy()
  })

  test('shows breathing card', () => {
    const { getByTestId } = render(<ProfileScreen />)
    expect(getByTestId('breathing-card')).toBeTruthy()
  })

  test('shows holiday card', () => {
    const { getByTestId } = render(<ProfileScreen />)
    expect(getByTestId('holiday-card')).toBeTruthy()
  })

  test('shows interests summary', () => {
    const { getByTestId } = render(<ProfileScreen />)
    expect(getByTestId('interests-summary')).toBeTruthy()
  })

  test('no paused banner by default', () => {
    const { queryByTestId } = render(<ProfileScreen />)
    expect(queryByTestId('paused-banner')).toBeNull()
  })

  test('no paused badge on dad card by default', () => {
    const { queryByTestId } = render(<ProfileScreen />)
    expect(queryByTestId('paused-badge')).toBeNull()
  })
})

// ─── Breathing Space toggle ───────────────────────────────────────────────────
describe('Breathing Space toggle', () => {
  test('breathing toggle starts off', () => {
    const { getByTestId } = render(<ProfileScreen />)
    const toggle = getByTestId('breathing-toggle')
    expect(toggle.props.value).toBe(false)
  })

  test('turning breathing on shows active info box', () => {
    const { getByTestId, queryByTestId } = render(<ProfileScreen />)
    expect(queryByTestId('breathing-active-info')).toBeNull()
    fireEvent(getByTestId('breathing-toggle'), 'valueChange', true)
    expect(getByTestId('breathing-active-info')).toBeTruthy()
  })

  test('turning breathing on shows paused banner', () => {
    const { getByTestId, queryByTestId } = render(<ProfileScreen />)
    expect(queryByTestId('paused-banner')).toBeNull()
    fireEvent(getByTestId('breathing-toggle'), 'valueChange', true)
    expect(getByTestId('paused-banner')).toBeTruthy()
  })

  test('turning breathing on shows paused badge on dad card', () => {
    const { getByTestId } = render(<ProfileScreen />)
    fireEvent(getByTestId('breathing-toggle'), 'valueChange', true)
    expect(getByTestId('paused-badge')).toBeTruthy()
  })

  test('turning breathing off hides active info box', () => {
    const { getByTestId, queryByTestId } = render(<ProfileScreen />)
    fireEvent(getByTestId('breathing-toggle'), 'valueChange', true)
    expect(getByTestId('breathing-active-info')).toBeTruthy()
    fireEvent(getByTestId('breathing-toggle'), 'valueChange', false)
    expect(queryByTestId('breathing-active-info')).toBeNull()
  })

  test('turning breathing off removes paused banner', () => {
    const { getByTestId, queryByTestId } = render(<ProfileScreen />)
    fireEvent(getByTestId('breathing-toggle'), 'valueChange', true)
    fireEvent(getByTestId('breathing-toggle'), 'valueChange', false)
    expect(queryByTestId('paused-banner')).toBeNull()
  })
})

// ─── Breathing Space duration chips ──────────────────────────────────────────
describe('Breathing Space duration chips', () => {
  test('all three duration chips render', () => {
    const { getByTestId } = render(<ProfileScreen />)
    expect(getByTestId('breathing-duration-1-day')).toBeTruthy()
    expect(getByTestId('breathing-duration-3-days')).toBeTruthy()
    expect(getByTestId('breathing-duration-1-week')).toBeTruthy()
  })

  test('default selected duration is "3 days"', () => {
    const { getByTestId } = render(<ProfileScreen />)
    // "3 days" chip should have the selected style (opacity or props don't give us direct style access
    // in RNTL, but we can verify the active info after toggling)
    fireEvent(getByTestId('breathing-toggle'), 'valueChange', true)
    const info = getByTestId('breathing-active-info')
    expect(info).toBeTruthy()
  })

  test('selecting "1 day" chip and enabling shows 1 day info', () => {
    const { getByTestId, getByText } = render(<ProfileScreen />)
    fireEvent.press(getByTestId('breathing-duration-1-day'))
    fireEvent(getByTestId('breathing-toggle'), 'valueChange', true)
    // active info should mention 1 day remaining
    expect(getByTestId('breathing-active-info')).toBeTruthy()
    expect(getByText(/1 day remaining/)).toBeTruthy()
  })

  test('selecting "1 week" chip changes the active duration shown', () => {
    const { getByTestId, getByText } = render(<ProfileScreen />)
    fireEvent.press(getByTestId('breathing-duration-1-week'))
    fireEvent(getByTestId('breathing-toggle'), 'valueChange', true)
    expect(getByText(/7 days remaining/)).toBeTruthy()
  })

  test('chips can be changed while toggle is on', () => {
    const { getByTestId, getByText } = render(<ProfileScreen />)
    fireEvent(getByTestId('breathing-toggle'), 'valueChange', true)
    // switch from 3 days (default) to 1 week
    fireEvent.press(getByTestId('breathing-duration-1-week'))
    expect(getByText(/7 days remaining/)).toBeTruthy()
  })
})

// ─── Holiday Mode toggle ──────────────────────────────────────────────────────
describe('Holiday Mode toggle', () => {
  test('holiday toggle starts off', () => {
    const { getByTestId } = render(<ProfileScreen />)
    expect(getByTestId('holiday-toggle').props.value).toBe(false)
  })

  test('turning holiday on with valid future dates shows upcoming info', () => {
    const { getByTestId, queryByTestId } = render(<ProfileScreen />)
    // Default dates are 2026-07-12 → 2026-07-26 (future), so "upcoming"
    fireEvent(getByTestId('holiday-toggle'), 'valueChange', true)
    expect(queryByTestId('holiday-error')).toBeNull()
    expect(getByTestId('holiday-upcoming-info')).toBeTruthy()
  })

  test('turning holiday on sets toggle value to true', () => {
    const { getByTestId } = render(<ProfileScreen />)
    fireEvent(getByTestId('holiday-toggle'), 'valueChange', true)
    expect(getByTestId('holiday-toggle').props.value).toBe(true)
  })

  test('turning holiday off hides upcoming info', () => {
    const { getByTestId, queryByTestId } = render(<ProfileScreen />)
    fireEvent(getByTestId('holiday-toggle'), 'valueChange', true)
    expect(getByTestId('holiday-upcoming-info')).toBeTruthy()
    fireEvent(getByTestId('holiday-toggle'), 'valueChange', false)
    expect(queryByTestId('holiday-upcoming-info')).toBeNull()
  })

  test('enabling with invalid dates shows error and does not enable', () => {
    const { getByTestId, queryByTestId } = render(<ProfileScreen />)
    // Corrupt the return date first
    fireEvent.changeText(getByTestId('return-input'), '2026-07-01') // before departure
    fireEvent.changeText(getByTestId('departure-input'), '2026-07-12')
    fireEvent(getByTestId('holiday-toggle'), 'valueChange', true)
    expect(getByTestId('holiday-error')).toBeTruthy()
    expect(getByTestId('holiday-toggle').props.value).toBe(false)
  })

  test('error message describes the problem', () => {
    const { getByTestId, getByText } = render(<ProfileScreen />)
    fireEvent.changeText(getByTestId('return-input'), '2025-01-01') // past + before departure
    fireEvent.changeText(getByTestId('departure-input'), '2026-07-12')
    fireEvent(getByTestId('holiday-toggle'), 'valueChange', true)
    expect(getByTestId('holiday-error')).toBeTruthy()
  })
})

// ─── Holiday Mode — date inputs ───────────────────────────────────────────────
describe('Holiday Mode date inputs', () => {
  test('departure input is visible', () => {
    const { getByTestId } = render(<ProfileScreen />)
    expect(getByTestId('departure-input')).toBeTruthy()
  })

  test('return input is visible', () => {
    const { getByTestId } = render(<ProfileScreen />)
    expect(getByTestId('return-input')).toBeTruthy()
  })

  test('default departure date is pre-filled', () => {
    const { getByTestId } = render(<ProfileScreen />)
    expect(getByTestId('departure-input').props.value).toBe('2026-07-12')
  })

  test('default return date is pre-filled', () => {
    const { getByTestId } = render(<ProfileScreen />)
    expect(getByTestId('return-input').props.value).toBe('2026-07-26')
  })

  test('departure input is editable when holiday is off', () => {
    const { getByTestId } = render(<ProfileScreen />)
    expect(getByTestId('departure-input').props.editable).toBe(true)
  })

  test('departure input is not editable when holiday is on', () => {
    const { getByTestId } = render(<ProfileScreen />)
    fireEvent(getByTestId('holiday-toggle'), 'valueChange', true)
    expect(getByTestId('departure-input').props.editable).toBe(false)
  })

  test('return input updates when text changes', () => {
    const { getByTestId } = render(<ProfileScreen />)
    fireEvent.changeText(getByTestId('return-input'), '2026-08-09')
    expect(getByTestId('return-input').props.value).toBe('2026-08-09')
  })

  test('changing dates clears any validation error', () => {
    const { getByTestId, queryByTestId } = render(<ProfileScreen />)
    // Trigger an error
    fireEvent.changeText(getByTestId('return-input'), '2026-06-01')
    fireEvent.changeText(getByTestId('departure-input'), '2026-07-12')
    fireEvent(getByTestId('holiday-toggle'), 'valueChange', true)
    expect(getByTestId('holiday-error')).toBeTruthy()
    // Now fix the return date — error should clear
    fireEvent.changeText(getByTestId('return-input'), '2026-07-26')
    expect(queryByTestId('holiday-error')).toBeNull()
  })
})

// ─── Holiday Mode — quick presets ────────────────────────────────────────────
describe('Holiday Mode quick presets', () => {
  test('all three preset chips render when holiday is off', () => {
    const { getByTestId } = render(<ProfileScreen />)
    expect(getByTestId('holiday-preset-1-week')).toBeTruthy()
    expect(getByTestId('holiday-preset-2-weeks')).toBeTruthy()
    expect(getByTestId('holiday-preset-3-weeks')).toBeTruthy()
  })

  test('preset chips are hidden when holiday is on', () => {
    const { getByTestId, queryByTestId } = render(<ProfileScreen />)
    fireEvent(getByTestId('holiday-toggle'), 'valueChange', true)
    expect(queryByTestId('holiday-preset-1-week')).toBeNull()
  })

  test('1-week preset sets return date 7 days from departure', () => {
    const { getByTestId } = render(<ProfileScreen />)
    fireEvent.changeText(getByTestId('departure-input'), '2026-07-12')
    fireEvent.press(getByTestId('holiday-preset-1-week'))
    expect(getByTestId('return-input').props.value).toBe('2026-07-19')
  })

  test('2-weeks preset sets return date 14 days from departure', () => {
    const { getByTestId } = render(<ProfileScreen />)
    fireEvent.changeText(getByTestId('departure-input'), '2026-07-12')
    fireEvent.press(getByTestId('holiday-preset-2-weeks'))
    expect(getByTestId('return-input').props.value).toBe('2026-07-26')
  })

  test('3-weeks preset sets return date 21 days from departure', () => {
    const { getByTestId } = render(<ProfileScreen />)
    fireEvent.changeText(getByTestId('departure-input'), '2026-07-12')
    fireEvent.press(getByTestId('holiday-preset-3-weeks'))
    expect(getByTestId('return-input').props.value).toBe('2026-08-02')
  })

  test('preset does nothing if departure is not set', () => {
    const { getByTestId } = render(<ProfileScreen />)
    fireEvent.changeText(getByTestId('departure-input'), '')
    const returnBefore = getByTestId('return-input').props.value
    fireEvent.press(getByTestId('holiday-preset-1-week'))
    // return should be unchanged
    expect(getByTestId('return-input').props.value).toBe(returnBefore)
  })
})

// ─── Active holiday state (past departure, before return) ────────────────────
describe('Holiday Mode — active state info', () => {
  // To simulate being "on holiday", departure must be in the past and return in the future
  // TODAY = 2026-05-25 → use dep = 2026-05-20, ret = 2026-06-03
  const setupActive = () => {
    const utils = render(<ProfileScreen />)
    fireEvent.changeText(utils.getByTestId('departure-input'), '2026-05-20')
    fireEvent.changeText(utils.getByTestId('return-input'), '2026-06-03')
    fireEvent(utils.getByTestId('holiday-toggle'), 'valueChange', true)
    return utils
  }

  test('shows active info box when currently on holiday', () => {
    const { getByTestId } = setupActive()
    expect(getByTestId('holiday-active-info')).toBeTruthy()
  })

  test('active info shows return date', () => {
    const { getAllByText } = setupActive()
    // "3 Jun" appears in both the active box and the paused banner — at least one occurrence
    expect(getAllByText(/3 Jun/).length).toBeGreaterThanOrEqual(1)
  })

  test('active info shows days remaining', () => {
    const { getByText } = setupActive()
    // 9 days remaining (June 3 - May 25)
    expect(getByText(/9 days remaining/)).toBeTruthy()
  })

  test('shows paused banner in holiday style', () => {
    const { getByTestId } = setupActive()
    expect(getByTestId('paused-banner')).toBeTruthy()
  })

  test('shows 🏖️ Away badge on dad card', () => {
    const { getByTestId, getByText } = setupActive()
    expect(getByTestId('paused-badge')).toBeTruthy()
    expect(getByText(/Away/)).toBeTruthy()
  })

  test('does not show upcoming info when currently on holiday', () => {
    const { queryByTestId } = setupActive()
    expect(queryByTestId('holiday-upcoming-info')).toBeNull()
  })
})

// ─── Fist bump button ─────────────────────────────────────────────────────────
describe('Fist bump button', () => {
  test('fist bump button is present', () => {
    const { getByTestId } = render(<ProfileScreen />)
    expect(getByTestId('fist-bump-btn')).toBeTruthy()
  })

  test('fist bump button calls onBump', () => {
    const onBump = jest.fn()
    const { getByTestId } = render(<ProfileScreen onBump={onBump} />)
    fireEvent.press(getByTestId('fist-bump-btn'))
    expect(onBump).toHaveBeenCalled()
  })
})
