import { DEFAULT_API_BASE, DEFAULT_APP_TOKEN } from '../config';

export type AiTask = 'phrase' | 'ask' | 'vision';

export type AiSettings = { apiBase: string; appToken: string };

export type AiResult = { ok: true; text: string; provider?: string } | { ok: false; error: string };

async function post(body: unknown, settings: AiSettings, timeoutMs = 45000): Promise<AiResult> {
  const base = (settings.apiBase || DEFAULT_API_BASE).trim();
  if (!base) {
    return { ok: false, error: 'No AI server set. Open Settings and paste your AI server URL.' };
  }
  const url = base.replace(/\/+$/, '');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-app-token': settings.appToken || DEFAULT_APP_TOKEN || '',
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const raw = await res.text();
    let json: any = null;
    try {
      json = JSON.parse(raw);
    } catch {
      // fall through to the status error below
    }
    if (!res.ok) {
      const msg = json?.error || `Server returned ${res.status}`;
      return { ok: false, error: String(msg).slice(0, 300) };
    }
    if (!json || typeof json.text !== 'string') {
      return { ok: false, error: 'The AI server sent an unexpected reply.' };
    }
    return { ok: true, text: json.text, provider: json.provider };
  } catch (e: any) {
    const aborted = e?.name === 'AbortError';
    return { ok: false, error: aborted ? 'The AI server took too long to answer.' : `Could not reach the AI server (${e?.message ?? 'network error'}).` };
  } finally {
    clearTimeout(timer);
  }
}

export function askAI(task: AiTask, payload: Record<string, unknown>, settings: AiSettings): Promise<AiResult> {
  return post({ task, payload }, settings);
}

/** Pull the first JSON object out of a model reply (models sometimes add prose or fences). */
export function extractJson<T>(text: string): T | null {
  const cleaned = text.replace(/```json/gi, '').replace(/```/g, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    return JSON.parse(cleaned.slice(start, end + 1)) as T;
  } catch {
    return null;
  }
}
