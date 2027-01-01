import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as SecureStore from 'expo-secure-store';

import { DEFAULT_API_BASE, DEFAULT_APP_TOKEN, FREE_READINGS_PER_DAY } from '../config';

export type Profile = {
  name: string;
  dob: string; // YYYY-MM-DD
  time: string; // HH:MM (24h, local)
  city: string;
  lat: number;
  lon: number;
};

export type Settings = { apiBase: string; appToken: string };

type StoreValue = {
  ready: boolean;
  profile: Profile | null;
  setProfile: (p: Profile | null) => void;
  settings: Settings;
  setSettings: (s: Settings) => void;
  credits: number;
  consumeCredit: () => boolean;
  addCredits: (n: number) => void;
  premium: boolean;
  setPremium: (v: boolean) => void;
};

const KEY_PROFILE = 'jyotish.profile';
const KEY_SETTINGS = 'jyotish.settings';
const KEY_CREDITS = 'jyotish.credits';
const KEY_PREMIUM = 'jyotish.premium';

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

const StoreContext = createContext<StoreValue>({
  ready: false,
  profile: null,
  setProfile: () => {},
  settings: { apiBase: DEFAULT_API_BASE, appToken: DEFAULT_APP_TOKEN },
  setSettings: () => {},
  credits: FREE_READINGS_PER_DAY,
  consumeCredit: () => false,
  addCredits: () => {},
  premium: false,
  setPremium: () => {},
});

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [profile, setProfileState] = useState<Profile | null>(null);
  const [settings, setSettingsState] = useState<Settings>({
    apiBase: DEFAULT_API_BASE,
    appToken: DEFAULT_APP_TOKEN,
  });
  const [credits, setCredits] = useState(FREE_READINGS_PER_DAY);
  const [premium, setPremiumState] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [p, s, c, pr] = await Promise.all([
          SecureStore.getItemAsync(KEY_PROFILE),
          SecureStore.getItemAsync(KEY_SETTINGS),
          SecureStore.getItemAsync(KEY_CREDITS),
          SecureStore.getItemAsync(KEY_PREMIUM),
        ]);
        if (p) setProfileState(JSON.parse(p));
        if (s) setSettingsState(JSON.parse(s));
        if (c) {
          const parsed = JSON.parse(c) as { date: string; n: number };
          setCredits(parsed.date === todayKey() ? parsed.n : FREE_READINGS_PER_DAY);
        }
        if (pr) setPremiumState(pr === '1');
      } catch {
        // first run: defaults are fine
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const setProfile = useCallback((p: Profile | null) => {
    setProfileState(p);
    if (p) SecureStore.setItemAsync(KEY_PROFILE, JSON.stringify(p)).catch(() => {});
    else SecureStore.deleteItemAsync(KEY_PROFILE).catch(() => {});
  }, []);

  const setSettings = useCallback((s: Settings) => {
    setSettingsState(s);
    SecureStore.setItemAsync(KEY_SETTINGS, JSON.stringify(s)).catch(() => {});
  }, []);

  const saveCredits = useCallback((n: number) => {
    setCredits(n);
    SecureStore.setItemAsync(KEY_CREDITS, JSON.stringify({ date: todayKey(), n })).catch(() => {});
  }, []);

  const consumeCredit = useCallback(() => {
    if (premium) return true;
    if (credits <= 0) return false;
    saveCredits(credits - 1);
    return true;
  }, [credits, premium, saveCredits]);

  const addCredits = useCallback(
    (n: number) => {
      saveCredits(credits + n);
    },
    [credits, saveCredits]
  );

  const setPremium = useCallback((v: boolean) => {
    setPremiumState(v);
    SecureStore.setItemAsync(KEY_PREMIUM, v ? '1' : '0').catch(() => {});
  }, []);

  const value = useMemo<StoreValue>(
    () => ({
      ready,
      profile,
      setProfile,
      settings,
      setSettings,
      credits,
      consumeCredit,
      addCredits,
      premium,
      setPremium,
    }),
    [ready, profile, setProfile, settings, setSettings, credits, consumeCredit, addCredits, premium, setPremium]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  return useContext(StoreContext);
}
