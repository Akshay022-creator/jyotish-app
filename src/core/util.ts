export function parseDateInput(s: string): { y: number; m: number; d: number } | null {
  const t = s.trim().replace(/[.,]/g, '/').replace(/-/g, '/');
  let parts = t.split('/').map((x) => x.trim()).filter(Boolean);
  if (parts.length !== 3) return null;
  let y: number, m: number, d: number;
  if (parts[0].length === 4) {
    [y, m, d] = [Number(parts[0]), Number(parts[1]), Number(parts[2])];
  } else {
    [d, m, y] = [Number(parts[0]), Number(parts[1]), Number(parts[2])];
  }
  if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) return null;
  if (y < 1900 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) return null;
  const probe = new Date(Date.UTC(y, m - 1, d));
  if (probe.getUTCMonth() !== m - 1 || probe.getUTCDate() !== d) return null;
  return { y, m, d };
}

export function parseTimeInput(s: string): { h: number; min: number } | null {
  const m = s.trim().match(/^(\d{1,2})[:.](\d{2})$/);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h < 0 || h > 23 || min < 0 || min > 59) return null;
  return { h, min };
}

export function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

export function isoFromParts(y: number, m: number, d: number): string {
  return `${y}-${pad2(m)}-${pad2(d)}`;
}

export function partsFromIso(iso: string): { y: number; m: number; d: number } | null {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  return { y: Number(m[1]), m: Number(m[2]), d: Number(m[3]) };
}

export function dateFromIso(iso: string): Date | null {
  const p = partsFromIso(iso);
  if (!p) return null;
  return new Date(p.y, p.m - 1, p.d);
}
