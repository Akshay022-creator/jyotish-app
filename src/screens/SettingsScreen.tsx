import React, { useState } from 'react';
import { Linking, Text } from 'react-native';

import { BirthForm } from '../components/BirthForm';
import { Btn, Card, Field, H1, H2, P, Screen } from '../components/ui';
import { APP_VERSION, PRIVACY_URL } from '../config';
import { useStore } from '../state/store';
import { colors } from '../theme';

export default function SettingsScreen() {
  const { profile, setProfile, settings, setSettings } = useStore();
  const [apiBase, setApiBase] = useState(settings.apiBase);
  const [appToken, setAppToken] = useState(settings.appToken);
  const [saved, setSaved] = useState(false);
  const [editProfile, setEditProfile] = useState(false);

  return (
    <Screen>
      <H1>Settings</H1>

      <Card>
        <H2>Birth details</H2>
        {profile && !editProfile ? (
          <>
            <P>
              {profile.name} · {profile.dob} · {profile.time} · {profile.city}
            </P>
            <Btn label="Edit" tone="ghost" onPress={() => setEditProfile(true)} />
          </>
        ) : (
          <BirthForm
            initial={profile}
            onSave={(p) => {
              setProfile(p);
              setEditProfile(false);
            }}
          />
        )}
      </Card>

      <Card>
        <H2>AI server</H2>
        <P muted>
          The AI runs on your own server so that no API key is ever inside the app. Paste the URL of your Netlify function
          (it ends with /api/ai).
        </P>
        <Field label="AI server URL" value={apiBase} onChangeText={setApiBase} placeholder="https://your-site.netlify.app/api/ai" autoCapitalize="none" />
        <Field label="App token (optional)" value={appToken} onChangeText={setAppToken} placeholder="same value as APP_TOKEN on the server" autoCapitalize="none" />
        <Btn
          label={saved ? 'Saved' : 'Save AI settings'}
          onPress={() => {
            setSettings({ apiBase: apiBase.trim(), appToken: appToken.trim() });
            setSaved(true);
            setTimeout(() => setSaved(false), 1500);
          }}
        />
      </Card>

      <Card>
        <H2>About</H2>
        <P>Jyotish {APP_VERSION}</P>
        <P muted>
          Charts are computed on the phone with a deterministic sidereal (Lahiri) engine. The AI only phrases what the
          numbers say. Nothing here is medical, legal or financial advice, and no remedy is ever sold.
        </P>
        <Btn label="Privacy policy" tone="ghost" onPress={() => Linking.openURL(PRIVACY_URL).catch(() => {})} />
        <Text style={{ color: colors.muted, fontSize: 11 }}>{PRIVACY_URL}</Text>
      </Card>
    </Screen>
  );
}
