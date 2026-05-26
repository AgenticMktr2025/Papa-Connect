/**
 * FistBumpAnimation
 *
 * Two fists (🤜 🤛) that face each other across a shared stage.
 *
 * phase === 'idle'   → gentle rhythmic bob toward each other, waiting
 * phase === 'impact' → spring rush to centre → white flash → ✨ burst → bounce back
 *
 * All animations run on the native thread (useNativeDriver: true).
 */
import React, { useEffect, useRef } from 'react'
import { View, Animated, Text, StyleSheet } from 'react-native'

export type FistBumpPhase = 'idle' | 'impact'

interface Props {
  phase: FistBumpPhase
  testID?: string
}

export function FistBumpAnimation({ phase, testID }: Props) {
  // --- animated values ---
  const leftX        = useRef(new Animated.Value(-80)).current   // left  fist translateX
  const rightX       = useRef(new Animated.Value(80)).current    // right fist translateX
  const burstScale   = useRef(new Animated.Value(0)).current     // ✨ star burst scale
  const burstOpacity = useRef(new Animated.Value(0)).current     // ✨ star burst opacity
  const flashOpacity = useRef(new Animated.Value(0)).current     // white flash overlay
  const fistScale    = useRef(new Animated.Value(1)).current     // both fists scale on impact

  // keep a ref to the idle loop so we can stop it
  const idleLoop = useRef<Animated.CompositeAnimation | null>(null)

  useEffect(() => {
    // ── IDLE: gentle forward-and-back bob ──────────────────────────
    if (phase === 'idle') {
      // reset everything
      leftX.setValue(-80)
      rightX.setValue(80)
      burstScale.setValue(0)
      burstOpacity.setValue(0)
      flashOpacity.setValue(0)
      fistScale.setValue(1)

      idleLoop.current = Animated.loop(
        Animated.sequence([
          // lean in
          Animated.parallel([
            Animated.timing(leftX,  { toValue: -58, duration: 480, useNativeDriver: true }),
            Animated.timing(rightX, { toValue:  58, duration: 480, useNativeDriver: true }),
          ]),
          // lean back
          Animated.parallel([
            Animated.timing(leftX,  { toValue: -80, duration: 480, useNativeDriver: true }),
            Animated.timing(rightX, { toValue:  80, duration: 480, useNativeDriver: true }),
          ]),
        ])
      )
      idleLoop.current.start()
    }

    // ── IMPACT: rush → flash → burst → bounce back ─────────────────
    if (phase === 'impact') {
      idleLoop.current?.stop()

      Animated.sequence([
        // 1. Spring rush to centre
        Animated.parallel([
          Animated.spring(leftX,  { toValue: -14, tension: 320, friction: 5, useNativeDriver: true }),
          Animated.spring(rightX, { toValue:  14, tension: 320, friction: 5, useNativeDriver: true }),
        ]),

        // 2. Scale both fists up on impact
        Animated.sequence([
          Animated.timing(fistScale, { toValue: 1.35, duration: 80,  useNativeDriver: true }),
          Animated.timing(fistScale, { toValue: 1.0,  duration: 140, useNativeDriver: true }),
        ]),

        // 3. White flash
        Animated.sequence([
          Animated.timing(flashOpacity, { toValue: 0.80, duration: 55,  useNativeDriver: true }),
          Animated.timing(flashOpacity, { toValue: 0,    duration: 240, useNativeDriver: true }),
        ]),

        // 4. ✨ burst appears
        Animated.parallel([
          Animated.spring(burstScale,   { toValue: 1, tension: 140, friction: 5, useNativeDriver: true }),
          Animated.timing(burstOpacity, { toValue: 1, duration: 70, useNativeDriver: true }),
        ]),

        // 5. Bounce back slightly
        Animated.parallel([
          Animated.spring(leftX,  { toValue: -46, tension: 110, friction: 7, useNativeDriver: true }),
          Animated.spring(rightX, { toValue:  46, tension: 110, friction: 7, useNativeDriver: true }),
        ]),

        // 6. Fade burst out
        Animated.timing(burstOpacity, { toValue: 0, duration: 320, useNativeDriver: true }),
      ]).start()
    }

    return () => {
      idleLoop.current?.stop()
    }
  }, [phase]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <View testID={testID} style={styles.stage}>
      {/* White flash overlay */}
      <Animated.View
        style={[styles.flash, { opacity: flashOpacity }]}
        pointerEvents="none"
      />

      {/* Left fist 🤜 */}
      <Animated.Text
        testID="fist-left"
        style={[
          styles.fist,
          {
            transform: [
              { translateX: leftX },
              { scale: fistScale },
            ],
          },
        ]}
      >
        🤜
      </Animated.Text>

      {/* Impact burst ✨ */}
      <Animated.Text
        testID="fist-burst"
        style={[
          styles.burst,
          {
            opacity: burstOpacity,
            transform: [{ scale: burstScale }],
          },
        ]}
      >
        ✨
      </Animated.Text>

      {/* Right fist 🤛 */}
      <Animated.Text
        testID="fist-right"
        style={[
          styles.fist,
          {
            transform: [
              { translateX: rightX },
              { scale: fistScale },
            ],
          },
        ]}
      >
        🤛
      </Animated.Text>
    </View>
  )
}

const styles = StyleSheet.create({
  stage: {
    width: 260,
    height: 130,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  flash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#ffffff',
    zIndex: 20,
  },
  fist: {
    fontSize: 58,
    position: 'absolute',
    zIndex: 10,
  },
  burst: {
    fontSize: 38,
    position: 'absolute',
    zIndex: 15,
  },
})
