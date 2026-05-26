/**
 * App.tsx — Root of PapaConnect
 *
 * Navigation state machine:
 *
 *   ┌──────────────┐  onComplete   ┌──────────────────────────────────┐
 *   │  Onboarding  │ ─────────────►│  Main (bottom tabs)              │
 *   └──────────────┘               │   Discover · Connections         │
 *                                  │   Events   · Profile             │
 *                                  └────────────┬─────────────────────┘
 *                                               │  navigate()
 *                              ┌────────────────┼────────────────────┐
 *                              ▼                ▼                    ▼
 *                          BumpScreen      DadCardScreen      EventPlanner
 *                          (fullscreen     (fullscreen        (sheet modal,
 *                           overlay)        overlay)          from Connections)
 *
 * All screens are plain components that receive callbacks — no navigation
 * hook usage inside them. Thin wrapper functions defined here bridge
 * useNavigation → callback props, keeping every screen fully unit-testable.
 */

import React, { useState } from 'react'
import { StatusBar } from 'expo-status-bar'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import {
  NavigationContainer,
  CommonActions,
  useNavigation,
  useRoute,
  type NavigationProp,
  type RouteProp,
  type NavigatorScreenParams,
} from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { Compass, Users, CalendarDays, User } from 'lucide-react-native'

// ── Screens ───────────────────────────────────────────────────────────────────
import OnboardingScreen   from './src/screens/OnboardingScreen'
import DiscoverScreen     from './src/screens/DiscoverScreen'
import ConnectionsScreen  from './src/screens/ConnectionsScreen'
import EventPlannerScreen from './src/screens/EventPlannerScreen'
import ProfileScreen      from './src/screens/ProfileScreen'
import BumpScreen         from './src/screens/BumpScreen'
import DadCardScreen      from './src/screens/DadCardScreen'

// ── Design tokens ─────────────────────────────────────────────────────────────
import { Colors } from './src/utils/theme'

// ─── Navigation type declarations ─────────────────────────────────────────────

/** Four bottom tabs — all param-free */
type MainTabParamList = {
  Discover:    undefined
  Connections: undefined
  Events:      undefined
  Profile:     undefined
}

/**
 * Root stack.
 * Main carries NavigatorScreenParams so we can deep-link straight to a tab:
 *   navigation.navigate('Main', { screen: 'Connections' })
 */
type RootStackParamList = {
  Onboarding:   undefined
  Main:         NavigatorScreenParams<MainTabParamList> | undefined
  Bump:         undefined
  DadCard:      undefined
  EventPlanner: { connectionId?: string }
}

const RootStack = createNativeStackNavigator<RootStackParamList>()
const Tabs      = createBottomTabNavigator<MainTabParamList>()

// ─── Screen wrappers ──────────────────────────────────────────────────────────
// These live inside <NavigationContainer> so useNavigation() resolves.
// Each one translates navigation actions to plain callback props, which lets
// every screen component remain free of any navigation import.

function DiscoverWrapper() {
  const nav = useNavigation<NavigationProp<RootStackParamList>>()
  return (
    <DiscoverScreen
      onBump={() => nav.navigate('Bump')}
    />
  )
}

function ConnectionsWrapper() {
  const nav = useNavigation<NavigationProp<RootStackParamList>>()
  return (
    <ConnectionsScreen
      onBump={() => nav.navigate('Bump')}
      onSelectConnection={(c) =>
        nav.navigate('EventPlanner', { connectionId: c.id })
      }
    />
  )
}

/** Events tab — planner used standalone, no forced back button */
function EventsWrapper() {
  return <EventPlannerScreen />
}

function ProfileWrapper() {
  const nav = useNavigation<NavigationProp<RootStackParamList>>()
  return (
    <ProfileScreen
      onBump={() => nav.navigate('Bump')}
      onViewCard={() => nav.navigate('DadCard')}
    />
  )
}

function BumpWrapper() {
  const nav = useNavigation<NavigationProp<RootStackParamList>>()
  return (
    <BumpScreen
      onBack={() => nav.goBack()}
      onViewConnections={() =>
        // Close the overlay and jump straight to the Connections tab
        nav.dispatch(
          CommonActions.navigate({
            name:   'Main',
            params: { screen: 'Connections' },
          })
        )
      }
    />
  )
}

function DadCardWrapper() {
  const nav = useNavigation<NavigationProp<RootStackParamList>>()
  return (
    <DadCardScreen
      onBack={() => nav.goBack()}
      onBump={() =>
        // Replace card overlay with bump overlay in one atomic transition
        nav.dispatch(
          CommonActions.reset({
            index: 1,
            routes: [{ name: 'Main' }, { name: 'Bump' }],
          })
        )
      }
    />
  )
}

function EventPlannerWrapper() {
  const nav   = useNavigation<NavigationProp<RootStackParamList>>()
  const route = useRoute<RouteProp<RootStackParamList, 'EventPlanner'>>()
  return (
    <EventPlannerScreen
      initialConnectionId={route.params?.connectionId}
      onBack={() => nav.goBack()}
    />
  )
}

// ─── Tab navigator ────────────────────────────────────────────────────────────

function MainTabNavigator() {
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,

        // ── Tab bar chrome ─────────────────────────────────────────────────
        tabBarActiveTintColor:   Colors.brand[500],   // orange
        tabBarInactiveTintColor: Colors.slate[400],   // medium grey
        tabBarStyle: {
          backgroundColor: Colors.white,
          borderTopColor:  Colors.slate[100],
          borderTopWidth:  1,
          elevation:       0,       // Android: remove shadow
          shadowOpacity:   0,       // iOS:     remove shadow
          height:          60,
          paddingTop:      4,
          paddingBottom:   8,
        },
        tabBarLabelStyle: {
          fontSize:   11,
          fontWeight: '600',
        },

        // ── Icons ──────────────────────────────────────────────────────────
        tabBarIcon: ({ color, size }) => {
          const s = size - 2          // slightly smaller than default
          switch (route.name) {
            case 'Discover':    return <Compass      color={color} size={s} />
            case 'Connections': return <Users        color={color} size={s} />
            case 'Events':      return <CalendarDays color={color} size={s} />
            case 'Profile':     return <User         color={color} size={s} />
            default:            return null
          }
        },
      })}
    >
      <Tabs.Screen name="Discover"    component={DiscoverWrapper}    />
      <Tabs.Screen name="Connections" component={ConnectionsWrapper} />
      <Tabs.Screen name="Events"      component={EventsWrapper}      />
      <Tabs.Screen name="Profile"     component={ProfileWrapper}     />
    </Tabs.Navigator>
  )
}

// ─── Root app ─────────────────────────────────────────────────────────────────

export default function App() {
  /**
   * Single boolean drives the entire state machine:
   *   false → only Onboarding is registered in the stack (no back-button escape)
   *   true  → Main tabs + overlay screens are registered
   *
   * React Navigation detects the change in registered screens and animates
   * the transition automatically — no explicit navigate() call required.
   */
  const [onboarded, setOnboarded] = useState(false)

  return (
    <SafeAreaProvider>
      {/*
        * StatusBar sits outside NavigationContainer deliberately — it controls
        * the system bar independently of which screen is showing.
        */}
      <StatusBar style="dark" />

      <NavigationContainer>
        <RootStack.Navigator
          screenOptions={{
            headerShown: false,
            // Fade between onboarding → main feels cleaner than a slide here
            animation: 'fade',
          }}
        >
          {onboarded ? (
            // ── Phase: main app ────────────────────────────────────────────
            <>
              {/* The tab shell — always the base of the stack */}
              <RootStack.Screen
                name="Main"
                component={MainTabNavigator}
              />

              {/* Fist-bump overlay — full screen, slides up */}
              <RootStack.Screen
                name="Bump"
                component={BumpWrapper}
                options={{
                  presentation: 'fullScreenModal',
                  animation:    'slide_from_bottom',
                }}
              />

              {/* Dad Card customisation — full screen, slides up */}
              <RootStack.Screen
                name="DadCard"
                component={DadCardWrapper}
                options={{
                  presentation: 'fullScreenModal',
                  animation:    'slide_from_bottom',
                }}
              />

              {/* Event planner from a connection row — sheet modal */}
              <RootStack.Screen
                name="EventPlanner"
                component={EventPlannerWrapper}
                options={{
                  presentation: 'modal',
                  animation:    'slide_from_bottom',
                }}
              />
            </>
          ) : (
            // ── Phase: onboarding ──────────────────────────────────────────
            // Only this one screen is registered. The hardware back button
            // (Android) has nowhere to go — onboarding cannot be skipped.
            <RootStack.Screen name="Onboarding">
              {() => (
                <OnboardingScreen
                  onComplete={() => setOnboarded(true)}
                />
              )}
            </RootStack.Screen>
          )}
        </RootStack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  )
}
