import React, { useState } from 'react';
import { Image, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

import { askAI, extractJson } from '../api/ai';
import { AdBanner } from '../ads';
import { Btn, Card, H1, H2, P, Screen, Spinner } from '../components/ui';
import { PALM_PROMPT, normalizePalm, readPalm } from '../core/palm';
import { FACE_PROMPT, normalizeFace, readFace } from '../core/face';
import { useStore } from '../state/store';
import { colors } from '../theme';

type Kind = 'palm' | 'face';
type Section = { title: string; text: string };

export default function PhotoScreen({ kind }: { kind: Kind }) {
  const { settings, consumeCredit } = useStore();
  const [uri, setUri] = useState<string | null>(null);
  const [sections, setSections] = useState<Section[]>([]);
  const [raw, setRaw] = useState('');
  const [aiText, setAiText] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const title = kind === 'palm' ? 'Palm reading' : 'Face reading';
  const hint =
    kind === 'palm'
      ? 'Photograph one open palm, flat, in good light. The whole hand from wrist to fingertips should be in the frame.'
      : 'Photograph your face straight on, in good light, with nothing covering the forehead, eyebrows or chin.';

  async function pick(source: 'camera' | 'library') {
    setError('');
    try {
      if (source === 'camera') {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          setError('Camera permission was refused. You can allow it in the phone settings.');
          return;
        }
      }
      const opts: ImagePicker.ImagePickerOptions = {
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.45,
        base64: true,
      };
      const res =
        source === 'camera' ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
      if (res.canceled || !res.assets?.length) return;
      const asset = res.assets[0];
      if (!asset.base64) {
        setError('Could not read the photo. Try again.');
        return;
      }
      setUri(asset.uri);
      setSections([]);
      setRaw('');
      setAiText('');
      await analyse(asset.base64, asset.mimeType ?? 'image/jpeg');
    } catch (e: any) {
      setError(`Photo failed: ${e?.message ?? 'unknown error'}`);
    }
  }

  async function analyse(imageBase64: string, mime: string) {
    if (!consumeCredit()) {
      setError('No free readings left today. Open Premium to get more.');
      return;
    }
    setLoading(true);
    const res = await askAI(
      'vision',
      { kind, imageBase64, mime, prompt: kind === 'palm' ? PALM_PROMPT : FACE_PROMPT },
      settings
    );
    setLoading(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    const obs = extractJson<Record<string, unknown>>(res.text);
    if (!obs) {
      setRaw(res.text);
      return;
    }
    if (kind === 'palm') setSections(readPalm(normalizePalm(obs)));
    else setSections(readFace(normalizeFace(obs)));
  }

  async function explain() {
    if (!sections.length) return;
    setError('');
    if (!consumeCredit()) {
      setError('No free readings left today. Open Premium to get more.');
      return;
    }
    setLoading(true);
    const facts = sections.map((s) => `${s.title}: ${s.text}`).join('\n');
    const res = await askAI('phrase', { kind, facts }, settings);
    setLoading(false);
    if (res.ok) setAiText(res.text);
    else setError(res.error);
  }

  return (
    <Screen>
      <H1>{title}</H1>
      <Card>
        <P muted>{hint}</P>
        <Btn label="Take photo" onPress={() => pick('camera')} disabled={loading} />
        <Btn label="Choose from gallery" tone="ghost" onPress={() => pick('library')} disabled={loading} />
        <Text style={{ color: colors.muted, fontSize: 11 }}>
          The photo is sent to the AI server only for this reading and is not stored.
        </Text>
      </Card>

      {uri && (
        <Card>
          <Image source={{ uri }} style={{ width: '100%', height: 220, borderRadius: 12 }} resizeMode="cover" />
        </Card>
      )}

      {loading && <Spinner label="Reading the photo..." />}
      {!!error && <Text style={{ color: colors.danger, marginBottom: 10 }}>{error}</Text>}

      {sections.map((s) => (
        <Card key={s.title}>
          <H2>{s.title}</H2>
          <P>{s.text}</P>
        </Card>
      ))}

      {!!raw && (
        <Card>
          <H2>Reading</H2>
          <P>{raw}</P>
        </Card>
      )}

      {sections.length > 0 && (
        <Card>
          <Btn label="Explain in plain words" onPress={explain} disabled={loading} />
          {!!aiText && <P>{aiText}</P>}
        </Card>
      )}

      <AdBanner />
    </Screen>
  );
}
