import React from 'react'
import { View, Text, StyleSheet } from 'react-native'

interface AvatarProps {
  seed: string
  size?: number
}

const BG_COLOURS = [
  '#fdba74', '#86efac', '#93c5fd', '#c4b5fd', '#f9a8d4',
  '#67e8f9', '#fde68a', '#a7f3d0', '#fca5a5', '#bfdbfe',
]

const INITIALS_MAP: Record<string, string> = {
  james: 'J', marcus: 'M', tariq: 'T', ben: 'B', ollie: 'O',
}

function seedToIndex(seed: string, max: number): number {
  let h = 0
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) & 0xffffffff
  }
  return Math.abs(h) % max
}

export default function Avatar({ seed, size = 40 }: AvatarProps) {
  const bg = BG_COLOURS[seedToIndex(seed, BG_COLOURS.length)]
  const initial = (INITIALS_MAP[seed.toLowerCase()] ?? seed[0] ?? '?').toUpperCase()
  const fontSize = Math.round(size * 0.38)

  return (
    <View
      testID={`avatar-${seed}`}
      style={[
        styles.container,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: bg },
      ]}
    >
      <Text style={[styles.initial, { fontSize }]}>{initial}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: {
    fontWeight: '700',
    color: '#1e293b',
  },
})
