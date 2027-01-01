// AI proxy for the Jyotish app.
// Keeps every API key on the server, tries providers in order (Sarvam -> Gemini -> OpenAI),
// and enforces the "AI only phrases the computed facts" rule in the system prompts.
//
// Env vars: SARVAM_API_KEY, GEMINI_API_KEY, OPENAI_API_KEY (any one or more)
// Optional: APP_TOKEN (shared secret the app sends as x-app-token)

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, x-app-token',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const GUARDRAILS = `
Rules you must always follow:
- Use ONLY the computed facts you are given. Never invent a planet position, a number, a date or a dasha period.
- Never predict death, illness, accidents, or the length of anyone's life.
- Never give medical, legal or financial advice or diagnoses. Suggest a qualified professional where it matters.
- Never recommend gemstones, pujas, yantras or any product or purchase. Remedies are not for sale here.
- Speak calmly and plainly. No fear, no threats, no promises of guaranteed results.
- Say it is for guidance and reflection when it fits naturally.
- Plain text only: no markdown headings, no bullet symbols, no asterisks.
`.trim();

const SYSTEM_PHRASE = `You are a careful Vedic astrologer. You are given computed facts (a birth chart, numerology numbers, or a palm/face reading produced by a fixed rule table). Write them out in simple, warm English for the person.

${GUARDRAILS}

Write 110 to 180 words. Finish with one ordinary, practical suggestion (rest, study, a conversation, a routine) - never a purchase.`;

const SYSTEM_ASK = `You are a careful Vedic astrologer answering a personal question (prashna). You are given the person's computed chart facts. Answer from those facts only.

${GUARDRAILS}

Write 80 to 150 words. If the chart does not support an answer, say so plainly instead of guessing.`;

const SYSTEM_VISION = `You are an image analyst. You look at a photograph and report only what is visible, in the exact JSON shape the user asks for. Reply with the JSON object only - no prose, no code fences.`;

function sarvamProvider() {
  const key = process.env.SARVAM_API_KEY;
  if (!key) return null;
  return {
    name: 'sarvam',
    async call({ system, user, image }) {
      const model = image
        ? process.env.SARVAM_VISION_MODEL || 'gemma4'
        : process.env.SARVAM_MODEL || 'sarvam-105b-conversations';
      const content = image
        ? [
            { type: 'text', text: user },
            { type: 'image_url', image_url: { url: `data:${image.mime};base64,${image.data}` } },
          ]
        : user;
      const res = await fetch('https://api.sarvam.ai/v2/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'api-subscription-key': key },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: system },
            { role: 'user', content },
          ],
          temperature: 0.6,
          max_tokens: 2000,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(`sarvam ${res.status}: ${(json && (json.message || json.detail?.message || JSON.stringify(json))) || 'error'}`.slice(0, 300));
      const text = json?.choices?.[0]?.message?.content;
      if (!text) throw new Error('sarvam returned an empty reply');
      return text;
    },
  };
}

function geminiProvider() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  return {
    name: 'gemini',
    async call({ system, user, image }) {
      const model = image
        ? process.env.GEMINI_VISION_MODEL || process.env.GEMINI_MODEL || 'gemini-3.8-flash'
        : process.env.GEMINI_MODEL || 'gemini-3.8-flash';
      const parts = image
        ? [{ text: user }, { inline_data: { mime_type: image.mime, data: image.data } }]
        : [{ text: user }];
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: system }] },
            contents: [{ role: 'user', parts }],
            generationConfig: { temperature: 0.6, maxOutputTokens: 1200 },
          }),
        }
      );
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(`gemini ${res.status}: ${(json?.error?.message || 'error')}`.slice(0, 300));
      const text = (json?.candidates?.[0]?.content?.parts || [])
        .map((p) => p.text || '')
        .join('')
        .trim();
      if (!text) throw new Error('gemini returned an empty reply');
      return text;
    },
  };
}

function openaiProvider() {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;
  return {
    name: 'openai',
    async call({ system, user, image }) {
      const model = process.env.OPENAI_MODEL || 'gpt-5.4-mini';
      const content = image
        ? [
            { type: 'text', text: user },
            { type: 'image_url', image_url: { url: `data:${image.mime};base64,${image.data}` } },
          ]
        : user;
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: system },
            { role: 'user', content },
          ],
          max_completion_tokens: 1200,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(`openai ${res.status}: ${(json?.error?.message || 'error')}`.slice(0, 300));
      const text = json?.choices?.[0]?.message?.content;
      if (!text) throw new Error('openai returned an empty reply');
      return text;
    },
  };
}

function providers() {
  return [sarvamProvider(), geminiProvider(), openaiProvider()].filter(Boolean);
}

function json(status, body) {
  return { statusCode: status, headers: { 'Content-Type': 'application/json', ...CORS }, body: JSON.stringify(body) };
}

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: CORS, body: '' };
  if (event.httpMethod !== 'POST') return json(405, { error: 'Use POST.' });

  const expected = process.env.APP_TOKEN;
  if (expected) {
    const sent = event.headers['x-app-token'] || event.headers['X-App-Token'] || '';
    if (sent !== expected) return json(401, { error: 'Wrong app token.' });
  }

  let body;
  try {
    body = JSON.parse(event.body || '{}');
  } catch {
    return json(400, { error: 'Body is not JSON.' });
  }

  const { task, payload } = body || {};
  if (!payload || typeof payload !== 'object') return json(400, { error: 'Missing payload.' });

  let system = SYSTEM_PHRASE;
  let user = '';
  let image = null;

  if (task === 'phrase') {
    system = SYSTEM_PHRASE;
    user = `Computed facts (${payload.kind || 'reading'}):\n${String(payload.facts || '').slice(0, 4000)}`;
    if (payload.name) user = `Name: ${payload.name}\n` + user;
  } else if (task === 'ask') {
    system = SYSTEM_ASK;
    const chart = payload.chart ? `Chart facts:\n${String(payload.chart).slice(0, 4000)}\n\n` : '';
    user = `${chart}Question: ${String(payload.question || '').slice(0, 1000)}`;
  } else if (task === 'vision') {
    system = SYSTEM_VISION;
    const b64 = String(payload.imageBase64 || '');
    if (!b64) return json(400, { error: 'No image.' });
    if (b64.length > 3500000) return json(413, { error: 'Image is too large.' });
    image = { mime: String(payload.mime || 'image/jpeg'), data: b64 };
    user = String(payload.prompt || 'Describe what is visible as JSON.');
  } else {
    return json(400, { error: `Unknown task: ${task}` });
  }

  const list = providers();
  if (!list.length) {
    return json(500, { error: 'No AI provider is configured. Add SARVAM_API_KEY (or GEMINI_API_KEY) in Netlify environment variables.' });
  }

  const errors = [];
  for (const p of list) {
    try {
      const text = await p.call({ system, user, image });
      return json(200, { text, provider: p.name });
    } catch (e) {
      errors.push(`${p.name}: ${e && e.message ? e.message : 'failed'}`);
    }
  }

  return json(502, { error: 'Every AI provider failed. ' + errors.join(' | ') });
};
