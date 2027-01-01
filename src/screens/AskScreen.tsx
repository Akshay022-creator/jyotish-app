import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { askAI } from '../api/ai';
import { AdBanner } from '../ads';
import { Btn, Card, Field, H1, P, Screen, Spinner } from '../components/ui';
import { kundliSummary } from '../core/astro';
import { kundliFromProfile } from './KundliScreen';
import { useStore } from '../state/store';
import { colors, radius } from '../theme';

type Msg = { role: 'you' | 'ai'; text: string };

const SUGGESTIONS = [
  'What does my chart say about my career direction?',
  'How is this year looking for my studies?',
  'What should I focus on this month?',
  'What does the current dasha mean for me?',
];

export default function AskScreen() {
  const { profile, settings, consumeCredit } = useStore();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const chart = useMemo(() => {
    if (!profile) return '';
    const k = kundliFromProfile(profile);
    if (!k) return '';
    return `Name: ${profile.name}\n` + kundliSummary(k);
  }, [profile]);

  async function send(question?: string) {
    const text = (question ?? q).trim();
    if (!text) return;
    setError('');
    if (!consumeCredit()) {
      setError('No free readings left today. Open Premium to get more.');
      return;
    }
    setMsgs((m) => [...m, { role: 'you', text }]);
    setQ('');
    setLoading(true);
    const res = await askAI('ask', { question: text, chart }, settings);
    setLoading(false);
    if (res.ok) setMsgs((m) => [...m, { role: 'ai', text: res.text }]);
    else setError(res.error);
  }

  return (
    <Screen>
      <H1>Ask a question</H1>
      <P muted>
        Prashna: ask in your own words. The answer is written from your chart numbers above, not from guesswork.
      </P>

      {msgs.map((m, i) => (
        <View
          key={i}
          style={{
            alignSelf: m.role === 'you' ? 'flex-end' : 'flex-start',
            maxWidth: '92%',
            backgroundColor: m.role === 'you' ? colors.gold : colors.card,
            borderRadius: radius.md,
            borderWidth: m.role === 'you' ? 0 : 1,
            borderColor: colors.border,
            padding: 12,
            marginBottom: 10,
          }}
        >
          <Text style={{ color: m.role === 'you' ? '#1A1305' : colors.text, lineHeight: 21 }}>{m.text}</Text>
        </View>
      ))}

      {loading && <Spinner label="Thinking..." />}
      {!!error && <Text style={{ color: colors.danger, marginBottom: 8 }}>{error}</Text>}

      {msgs.length === 0 && (
        <View style={{ marginBottom: 8 }}>
          {SUGGESTIONS.map((s) => (
            <Pressable
              key={s}
              onPress={() => send(s)}
              style={{
                borderWidth: 1,
                borderColor: colors.border,
                backgroundColor: colors.card,
                borderRadius: radius.sm,
                padding: 10,
                marginBottom: 8,
              }}
            >
              <Text style={{ color: colors.text, fontSize: 13 }}>{s}</Text>
            </Pressable>
          ))}
        </View>
      )}

      <Field label="Your question" value={q} onChangeText={setQ} placeholder="Type your question" multiline />
      <Btn label="Ask" onPress={() => send()} disabled={loading} />

      <AdBanner />
    </Screen>
  );
}
