/**
 * dadCard.test.tsx
 *
 * Tests for:
 *   • cardUtils — pure logic (card number, age stage, gender options, formatting)
 *   • DadCardVisual — visual card face component
 *   • DadCardScreen — full-screen card view with selectors + flip
 */
import React from 'react'
import { render, fireEvent } from '@testing-library/react-native'
import {
  generateCardNumber,
  formatCardNumber,
  cardNumberLast4,
  getAgeStage,
  getAgeStageInfo,
  formatCardName,
  formatMemberSince,
  formatValidThru,
  CARD_THEMES,
  AGE_STAGES,
  GENDER_OPTIONS,
  DEFAULT_GENDER_SYMBOL,
  DEFAULT_THEME_ID,
  getTheme,
} from '../utils/cardUtils'
import DadCardVisual from '../components/DadCardVisual'
import DadCardScreen from '../screens/DadCardScreen'

// ─── cardUtils — generateCardNumber ──────────────────────────────────────────
describe('generateCardNumber', () => {
  test('returns a 14-character string (XXXX XXXX XXXX)', () => {
    const n = generateCardNumber('james')
    expect(n).toMatch(/^\d{4} \d{4} \d{4}$/)
  })

  test('is deterministic for the same seed', () => {
    expect(generateCardNumber('james')).toBe(generateCardNumber('james'))
  })

  test('different seeds produce different numbers', () => {
    expect(generateCardNumber('james')).not.toBe(generateCardNumber('marcus'))
  })

  test('handles empty seed without throwing', () => {
    expect(() => generateCardNumber('')).not.toThrow()
    expect(generateCardNumber('')).toMatch(/^\d{4} \d{4} \d{4}$/)
  })

  test('handles long seed', () => {
    const long = 'a'.repeat(200)
    expect(generateCardNumber(long)).toMatch(/^\d{4} \d{4} \d{4}$/)
  })
})

// ─── cardUtils — formatCardNumber ────────────────────────────────────────────
describe('formatCardNumber', () => {
  test('prepends "PAPA " to the number', () => {
    const result = formatCardNumber('james')
    expect(result.startsWith('PAPA ')).toBe(true)
  })

  test('total length is 19 chars (PAPA XXXX XXXX XXXX)', () => {
    expect(formatCardNumber('james').length).toBe(19)
  })

  test('matches PAPA XXXX XXXX XXXX pattern', () => {
    expect(formatCardNumber('seed')).toMatch(/^PAPA \d{4} \d{4} \d{4}$/)
  })
})

// ─── cardUtils — cardNumberLast4 ─────────────────────────────────────────────
describe('cardNumberLast4', () => {
  test('returns "··· XXXX" format', () => {
    expect(cardNumberLast4('james')).toMatch(/^··· \d{4}$/)
  })

  test('last 4 match the end of generateCardNumber', () => {
    const full = generateCardNumber('james')
    const last4 = full.slice(-4)
    expect(cardNumberLast4('james')).toBe(`··· ${last4}`)
  })
})

// ─── cardUtils — getAgeStage ──────────────────────────────────────────────────
describe('getAgeStage', () => {
  const today = new Date('2026-05-25')

  test('expecting for future dob', () => {
    expect(getAgeStage('2026-08-01', today)).toBe('expecting')
  })

  test('newborn for 30 days old', () => {
    const dob = new Date(today); dob.setDate(dob.getDate() - 30)
    expect(getAgeStage(dob.toISOString().split('T')[0], today)).toBe('newborn')
  })

  test('baby for 180 days old', () => {
    const dob = new Date(today); dob.setDate(dob.getDate() - 180)
    expect(getAgeStage(dob.toISOString().split('T')[0], today)).toBe('baby')
  })

  test('toddler for ~18 months old', () => {
    const dob = new Date(today); dob.setDate(dob.getDate() - 547) // ~18 months
    expect(getAgeStage(dob.toISOString().split('T')[0], today)).toBe('toddler')
  })

  test('child for 5 years old', () => {
    const dob = new Date(today); dob.setFullYear(dob.getFullYear() - 5)
    expect(getAgeStage(dob.toISOString().split('T')[0], today)).toBe('child')
  })

  test('grown for 10 years old', () => {
    const dob = new Date(today); dob.setFullYear(dob.getFullYear() - 10)
    expect(getAgeStage(dob.toISOString().split('T')[0], today)).toBe('grown')
  })

  test('expecting for invalid/empty dob', () => {
    expect(getAgeStage('', today)).toBe('expecting')
    expect(getAgeStage('not-a-date', today)).toBe('expecting')
  })

  test('newborn on exact birth day', () => {
    expect(getAgeStage('2026-05-25', today)).toBe('newborn')
  })
})

// ─── cardUtils — getAgeStageInfo ─────────────────────────────────────────────
describe('getAgeStageInfo', () => {
  test('returns correct info for each stage', () => {
    for (const info of AGE_STAGES) {
      const result = getAgeStageInfo(info.stage)
      expect(result.stage).toBe(info.stage)
      expect(result.icon).toBeTruthy()
      expect(result.label).toBeTruthy()
    }
  })

  test('falls back to newborn for unknown stage', () => {
    // @ts-expect-error — testing unknown stage
    const result = getAgeStageInfo('unknown')
    expect(result.stage).toBe('newborn')
  })
})

// ─── cardUtils — AGE_STAGES ───────────────────────────────────────────────────
describe('AGE_STAGES constants', () => {
  test('has exactly 6 stages', () => {
    expect(AGE_STAGES).toHaveLength(6)
  })

  test('all stages have non-empty growth-metaphor icons', () => {
    for (const s of AGE_STAGES) {
      expect(s.icon.length).toBeGreaterThan(0)
    }
  })

  test('stages follow correct order', () => {
    const order = ['expecting', 'newborn', 'baby', 'toddler', 'child', 'grown']
    expect(AGE_STAGES.map(s => s.stage)).toEqual(order)
  })
})

// ─── cardUtils — GENDER_OPTIONS ───────────────────────────────────────────────
describe('GENDER_OPTIONS constants', () => {
  test('has exactly 6 options', () => {
    expect(GENDER_OPTIONS).toHaveLength(6)
  })

  test('last option is the neutral/unset dash', () => {
    expect(GENDER_OPTIONS[GENDER_OPTIONS.length - 1].symbol).toBe('—')
  })

  test('DEFAULT_GENDER_SYMBOL is the dash', () => {
    expect(DEFAULT_GENDER_SYMBOL).toBe('—')
  })

  test('all options have a11y descriptions', () => {
    for (const o of GENDER_OPTIONS) {
      expect(o.a11y.length).toBeGreaterThan(0)
    }
  })
})

// ─── cardUtils — formatCardName ───────────────────────────────────────────────
describe('formatCardName', () => {
  test('uppercases the name', () => {
    expect(formatCardName('James')).toBe('JAMES')
  })

  test('handles already-uppercase', () => {
    expect(formatCardName('JAMES')).toBe('JAMES')
  })

  test('handles mixed case', () => {
    expect(formatCardName('jAmEs')).toBe('JAMES')
  })
})

// ─── cardUtils — formatMemberSince ────────────────────────────────────────────
describe('formatMemberSince', () => {
  test('formats October 2025 as "10 / 25"', () => {
    expect(formatMemberSince('2025-10-08')).toBe('10 / 25')
  })

  test('formats January 2026 as "01 / 26"', () => {
    expect(formatMemberSince('2026-01-15')).toBe('01 / 26')
  })

  test('returns placeholder for invalid date', () => {
    expect(formatMemberSince('not-a-date')).toBe('-- / --')
    expect(formatMemberSince('')).toBe('-- / --')
  })
})

// ─── cardUtils — formatValidThru ─────────────────────────────────────────────
describe('formatValidThru', () => {
  test('adds 5 years to the dob year', () => {
    // October 2025 + 5 = October 2030 → "10 / 30"
    expect(formatValidThru('2025-10-08')).toBe('10 / 30')
  })

  test('returns placeholder for invalid date', () => {
    expect(formatValidThru('')).toBe('-- / --')
  })
})

// ─── cardUtils — CARD_THEMES + getTheme ───────────────────────────────────────
describe('CARD_THEMES', () => {
  test('has exactly 4 themes', () => {
    expect(CARD_THEMES).toHaveLength(4)
  })

  test('all themes have required colour fields', () => {
    for (const t of CARD_THEMES) {
      expect(t.gradientColors).toHaveLength(3)
      expect(t.chipColor).toBeTruthy()
      expect(t.textColor).toBeTruthy()
      expect(t.accentColor).toBeTruthy()
    }
  })

  test('DEFAULT_THEME_ID is "obsidian"', () => {
    expect(DEFAULT_THEME_ID).toBe('obsidian')
  })

  test('getTheme returns obsidian by default for unknown id', () => {
    expect(getTheme('unknown').id).toBe('obsidian')
  })

  test('getTheme returns the correct theme', () => {
    for (const t of CARD_THEMES) {
      expect(getTheme(t.id).id).toBe(t.id)
    }
  })
})

// ─── DadCardVisual ────────────────────────────────────────────────────────────
describe('DadCardVisual', () => {
  const defaultProps = {
    name: 'James',
    postcode: 'SW11 3BE',
    childDob: '2025-10-08',
    avatarSeed: 'james',
    ageStage: 'baby' as const,
    genderSymbol: '♂',
    theme: getTheme('obsidian'),
  }

  test('renders with default testID "dad-card-visual"', () => {
    const { getByTestId } = render(<DadCardVisual {...defaultProps} />)
    expect(getByTestId('dad-card-visual')).toBeTruthy()
  })

  test('renders with custom testID', () => {
    const { getByTestId } = render(
      <DadCardVisual {...defaultProps} testID="my-card" />
    )
    expect(getByTestId('my-card')).toBeTruthy()
  })

  test('renders the gradient background', () => {
    const { getByTestId } = render(<DadCardVisual {...defaultProps} />)
    expect(getByTestId('card-gradient')).toBeTruthy()
  })

  test('renders the chip', () => {
    const { getByTestId } = render(<DadCardVisual {...defaultProps} />)
    expect(getByTestId('card-chip')).toBeTruthy()
  })

  test('renders the contactless symbol', () => {
    const { getByTestId } = render(<DadCardVisual {...defaultProps} />)
    expect(getByTestId('card-contactless')).toBeTruthy()
  })

  test('renders the accent stripe', () => {
    const { getByTestId } = render(<DadCardVisual {...defaultProps} />)
    expect(getByTestId('card-accent-stripe')).toBeTruthy()
  })

  test('card number starts with "PAPA"', () => {
    const { getByTestId } = render(<DadCardVisual {...defaultProps} />)
    expect(getByTestId('card-number').props.children).toMatch(/^PAPA/)
  })

  test('card number is deterministic for the same seed', () => {
    const { getByTestId: g1 } = render(<DadCardVisual {...defaultProps} />)
    const { getByTestId: g2 } = render(<DadCardVisual {...defaultProps} />)
    expect(g1('card-number').props.children).toBe(g2('card-number').props.children)
  })

  test('shows name uppercased', () => {
    const { getByTestId } = render(<DadCardVisual {...defaultProps} />)
    expect(getByTestId('card-name').props.children).toBe('JAMES')
  })

  test('shows postcode uppercased', () => {
    const { getByTestId } = render(<DadCardVisual {...defaultProps} />)
    expect(getByTestId('card-postcode').props.children).toBe('SW11 3BE')
  })

  test('shows member-since date', () => {
    const { getByTestId } = render(<DadCardVisual {...defaultProps} />)
    expect(getByTestId('card-member-since').props.children).toBe('10 / 25')
  })

  test('shows the age stage icon for "baby"', () => {
    const { getByTestId } = render(<DadCardVisual {...defaultProps} />)
    expect(getByTestId('card-stage-icon').props.children).toBe('🌿')
  })

  test('shows "🌰" icon for "expecting" stage', () => {
    const { getByTestId } = render(
      <DadCardVisual {...defaultProps} ageStage="expecting" />
    )
    expect(getByTestId('card-stage-icon').props.children).toBe('🌰')
  })

  test('shows "🌲" icon for "grown" stage', () => {
    const { getByTestId } = render(
      <DadCardVisual {...defaultProps} ageStage="grown" />
    )
    expect(getByTestId('card-stage-icon').props.children).toBe('🌲')
  })

  test('shows gender symbol when set', () => {
    const { getByTestId } = render(<DadCardVisual {...defaultProps} />)
    expect(getByTestId('card-gender-symbol').props.children).toBe('♂')
  })

  test('shows "♀" gender symbol', () => {
    const { getByTestId } = render(
      <DadCardVisual {...defaultProps} genderSymbol="♀" />
    )
    expect(getByTestId('card-gender-symbol').props.children).toBe('♀')
  })

  test('hides gender symbol when set to "—"', () => {
    const { queryByTestId } = render(
      <DadCardVisual {...defaultProps} genderSymbol="—" />
    )
    expect(queryByTestId('card-gender-symbol')).toBeNull()
  })

  test('renders all 4 themes without throwing', () => {
    for (const theme of CARD_THEMES) {
      expect(() =>
        render(<DadCardVisual {...defaultProps} theme={theme} />)
      ).not.toThrow()
    }
  })
})

// ─── DadCardScreen ────────────────────────────────────────────────────────────
describe('DadCardScreen — render', () => {
  test('renders with testID "dad-card-screen"', () => {
    const { getByTestId } = render(<DadCardScreen />)
    expect(getByTestId('dad-card-screen')).toBeTruthy()
  })

  test('shows front face', () => {
    const { getByTestId } = render(<DadCardScreen />)
    expect(getByTestId('card-face-front')).toBeTruthy()
  })

  test('shows back face (always rendered, not conditional)', () => {
    const { getByTestId } = render(<DadCardScreen />)
    expect(getByTestId('card-face-back')).toBeTruthy()
  })

  test('QR back is present', () => {
    const { getByTestId } = render(<DadCardScreen />)
    expect(getByTestId('card-qr-back')).toBeTruthy()
  })

  test('flip button renders', () => {
    const { getByTestId } = render(<DadCardScreen />)
    expect(getByTestId('card-flip-btn')).toBeTruthy()
  })

  test('flip button is a pressable element', () => {
    const { getByTestId } = render(<DadCardScreen />)
    expect(getByTestId('card-flip-btn')).toBeTruthy()
  })

  test('flip button has correct initial text', () => {
    const { getByText } = render(<DadCardScreen />)
    expect(getByText('Show QR →')).toBeTruthy()
  })

  test('bump CTA button is present', () => {
    const { getByTestId } = render(<DadCardScreen />)
    expect(getByTestId('card-bump-btn')).toBeTruthy()
  })

  test('back button not rendered without onBack prop', () => {
    const { queryByTestId } = render(<DadCardScreen />)
    expect(queryByTestId('card-screen-back')).toBeNull()
  })

  test('back button renders when onBack prop provided', () => {
    const onBack = jest.fn()
    const { getByTestId } = render(<DadCardScreen onBack={onBack} />)
    expect(getByTestId('card-screen-back')).toBeTruthy()
  })
})

// ─── DadCardScreen — flip ─────────────────────────────────────────────────────
describe('DadCardScreen — flip', () => {
  test('pressing flip toggles button text to "← Show card"', () => {
    const { getByTestId, getByText } = render(<DadCardScreen />)
    fireEvent.press(getByTestId('card-flip-btn'))
    expect(getByText('← Show card')).toBeTruthy()
  })

  test('pressing flip twice returns to "Show QR →"', () => {
    const { getByTestId, getByText } = render(<DadCardScreen />)
    fireEvent.press(getByTestId('card-flip-btn'))
    fireEvent.press(getByTestId('card-flip-btn'))
    expect(getByText('Show QR →')).toBeTruthy()
  })
})

// ─── DadCardScreen — theme selector ──────────────────────────────────────────
describe('DadCardScreen — theme selector', () => {
  test('all 4 theme buttons render', () => {
    const { getByTestId } = render(<DadCardScreen />)
    for (const t of CARD_THEMES) {
      expect(getByTestId(`theme-btn-${t.id}`)).toBeTruthy()
    }
  })

  test('pressing midnight theme button does not throw', () => {
    const { getByTestId } = render(<DadCardScreen />)
    expect(() => fireEvent.press(getByTestId('theme-btn-midnight'))).not.toThrow()
  })

  test('pressing forest theme button does not throw', () => {
    const { getByTestId } = render(<DadCardScreen />)
    expect(() => fireEvent.press(getByTestId('theme-btn-forest'))).not.toThrow()
  })

  test('pressing ember theme button does not throw', () => {
    const { getByTestId } = render(<DadCardScreen />)
    expect(() => fireEvent.press(getByTestId('theme-btn-ember'))).not.toThrow()
  })
})

// ─── DadCardScreen — stage selector ──────────────────────────────────────────
describe('DadCardScreen — stage selector', () => {
  test('all 6 stage buttons render', () => {
    const { getByTestId } = render(<DadCardScreen />)
    for (const s of AGE_STAGES) {
      expect(getByTestId(`stage-btn-${s.stage}`)).toBeTruthy()
    }
  })

  test('pressing "expecting" stage changes card icon to 🌰', () => {
    const { getByTestId } = render(<DadCardScreen />)
    fireEvent.press(getByTestId('stage-btn-expecting'))
    expect(getByTestId('card-stage-icon').props.children).toBe('🌰')
  })

  test('pressing "newborn" stage changes card icon to 🌱', () => {
    const { getByTestId } = render(<DadCardScreen />)
    fireEvent.press(getByTestId('stage-btn-newborn'))
    expect(getByTestId('card-stage-icon').props.children).toBe('🌱')
  })

  test('pressing "toddler" stage changes card icon to 🍃', () => {
    const { getByTestId } = render(<DadCardScreen />)
    fireEvent.press(getByTestId('stage-btn-toddler'))
    expect(getByTestId('card-stage-icon').props.children).toBe('🍃')
  })

  test('pressing "child" stage changes card icon to 🌳', () => {
    const { getByTestId } = render(<DadCardScreen />)
    fireEvent.press(getByTestId('stage-btn-child'))
    expect(getByTestId('card-stage-icon').props.children).toBe('🌳')
  })

  test('pressing "grown" stage changes card icon to 🌲', () => {
    const { getByTestId } = render(<DadCardScreen />)
    fireEvent.press(getByTestId('stage-btn-grown'))
    expect(getByTestId('card-stage-icon').props.children).toBe('🌲')
  })
})

// ─── DadCardScreen — gender selector ─────────────────────────────────────────
describe('DadCardScreen — gender selector', () => {
  test('all 6 gender buttons render', () => {
    const { getByTestId } = render(<DadCardScreen />)
    expect(getByTestId('gender-btn-male')).toBeTruthy()
    expect(getByTestId('gender-btn-female')).toBeTruthy()
    expect(getByTestId('gender-btn-trans')).toBeTruthy()
    expect(getByTestId('gender-btn-bigender')).toBeTruthy()
    expect(getByTestId('gender-btn-neutral')).toBeTruthy()
    expect(getByTestId('gender-btn-prefer-not-to-say')).toBeTruthy()
  })

  test('default gender symbol is "—" (card hides it)', () => {
    // With default '—', card-gender-symbol testID should NOT be present on the visual
    const { queryByTestId } = render(<DadCardScreen />)
    expect(queryByTestId('card-gender-symbol')).toBeNull()
  })

  test('pressing male button shows ♂ on card', () => {
    const { getByTestId } = render(<DadCardScreen />)
    fireEvent.press(getByTestId('gender-btn-male'))
    expect(getByTestId('card-gender-symbol').props.children).toBe('♂')
  })

  test('pressing female button shows ♀ on card', () => {
    const { getByTestId } = render(<DadCardScreen />)
    fireEvent.press(getByTestId('gender-btn-female'))
    expect(getByTestId('card-gender-symbol').props.children).toBe('♀')
  })

  test('pressing trans button shows ⚧ on card', () => {
    const { getByTestId } = render(<DadCardScreen />)
    fireEvent.press(getByTestId('gender-btn-trans'))
    expect(getByTestId('card-gender-symbol').props.children).toBe('⚧')
  })

  test('pressing neutral button shows ⚲ on card', () => {
    const { getByTestId } = render(<DadCardScreen />)
    fireEvent.press(getByTestId('gender-btn-neutral'))
    expect(getByTestId('card-gender-symbol').props.children).toBe('⚲')
  })

  test('pressing prefer-not-to-say returns to hiding symbol', () => {
    const { getByTestId, queryByTestId } = render(<DadCardScreen />)
    // First set male so symbol is visible
    fireEvent.press(getByTestId('gender-btn-male'))
    expect(getByTestId('card-gender-symbol')).toBeTruthy()
    // Now set prefer-not-to-say — symbol should disappear
    fireEvent.press(getByTestId('gender-btn-prefer-not-to-say'))
    expect(queryByTestId('card-gender-symbol')).toBeNull()
  })
})

// ─── DadCardScreen — CTA ──────────────────────────────────────────────────────
describe('DadCardScreen — CTA', () => {
  test('bump button calls onBump when pressed', () => {
    const onBump = jest.fn()
    const { getByTestId } = render(<DadCardScreen onBump={onBump} />)
    fireEvent.press(getByTestId('card-bump-btn'))
    expect(onBump).toHaveBeenCalledTimes(1)
  })

  test('back button calls onBack when pressed', () => {
    const onBack = jest.fn()
    const { getByTestId } = render(<DadCardScreen onBack={onBack} />)
    fireEvent.press(getByTestId('card-screen-back'))
    expect(onBack).toHaveBeenCalledTimes(1)
  })
})
