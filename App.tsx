import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BackHandler, Pressable, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import { initAds } from './src/ads';
import { NavContext, type Route } from './src/nav';
import { StoreProvider } from './src/state/store';
import HomeScreen from './src/screens/HomeScreen';
import KundliScreen from './src/screens/KundliScreen';
import NumerologyScreen from './src/screens/NumerologyScreen';
import PhotoScreen from './src/screens/PhotoScreen';
import AskScreen from './src/screens/AskScreen';
import PremiumScreen from './src/screens/PremiumScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import { colors } from './src/theme';

const TABS: { route: Route; label: string; glyph: string }[] = [
  { route: 'home', label: 'Home', glyph: '\u2302' },
  { route: 'ask', label: 'Ask', glyph: '?' },
  { route: 'premium', label: 'Premium', glyph: '\u2726' },
  { route: 'settings', label: 'Settings', glyph: '\u2699' },
];

function AppShell() {
  const [route, setRoute] = useState<Route>('home');
  const insets = useSafeAreaInsets();

  const go = useCallback((r: Route) => setRoute(r), []);
  const back = useCallback(() => setRoute('home'), []);

  useEffect(() => {
    initAds();
  }, []);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (route !== 'home') {
        setRoute('home');
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [route]);

  const screen = useMemo(() => {
    switch (route) {
      case 'kundli':
        return <KundliScreen />;
      case 'numerology':
        return <NumerologyScreen />;
      case 'palm':
        return <PhotoScreen kind="palm" />;
      case 'face':
        return <PhotoScreen kind="face" />;
      case 'ask':
        return <AskScreen />;
      case 'premium':
        return <PremiumScreen />;
      case 'settings':
        return <SettingsScreen />;
      default:
        return <HomeScreen />;
    }
  }, [route]);

  const isTab = TABS.some((t) => t.route === route);

  return (
    <NavContext.Provider value={{ go, back }}>
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <StatusBar style="light" />
        {!isTab && route !== 'home' && (
          <Pressable
            onPress={back}
            style={{ paddingHorizontal: 20, paddingTop: insets.top + 10, paddingBottom: 4 }}
          >
            <Text style={{ color: colors.gold, fontWeight: '700' }}>{'\u2039'} Back</Text>
          </Pressable>
        )}
        <View style={{ flex: 1 }}>{screen}</View>

        <View
          style={{
            flexDirection: 'row',
            borderTopWidth: 1,
            borderTopColor: colors.border,
            backgroundColor: colors.card,
            paddingBottom: insets.bottom + 6,
            paddingTop: 6,
          }}
        >
          {TABS.map((t) => {
            const active = route === t.route;
            return (
              <Pressable key={t.route} onPress={() => go(t.route)} style={{ flex: 1, alignItems: 'center', paddingVertical: 4 }}>
                <Text style={{ color: active ? colors.gold : colors.muted, fontSize: 18 }}>{t.glyph}</Text>
                <Text style={{ color: active ? colors.gold : colors.muted, fontSize: 11, marginTop: 2 }}>{t.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </NavContext.Provider>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </SafeAreaProvider>
  );
}
