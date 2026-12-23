/** Lecture des fichiers d'activité de l'archive (FIT, GPX, TCX). On en tire des chiffres, jamais le tracé GPS. */
import { zoneDe } from './allures';
import type { Course } from './types';
export interface Mesure { t: number; d: number; fc?: number }
/** Décodeur FIT minimal : seulement les messages « record » (temps, distance, cœur). */
export function lireFit(b: Uint8Array): Mesure[] {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength); if (b.length < 14 || String.fromCharCode(...b.subarray(8, 12)) !== '.FIT') throw new Error('Fichier FIT illisible.');
  const fin = Math.min(b.length, b[0] + v.getUint32(4, true)), defs: Record<number, { g: number; le: boolean; f: [number, number][]; taille: number }> = {}, out: Mesure[] = []; let i = b[0], ts = 0, dern = 0;
  while (i < fin) {
    const h = b[i++], comp = (h & 0x80) !== 0, l = comp ? h >> 5 & 3 : h & 15;
    if (!comp && h & 0x40) { const le = b[i + 1] === 0, n = b[i + 4], f: [number, number][] = [], g = v.getUint16(i + 2, le); i += 5; let taille = 0; for (let k = 0; k < n; k++, i += 3) { f.push([b[i], b[i + 1]]); taille += b[i + 1]; } if (h & 0x20) { const m = b[i++]; for (let k = 0; k < m; k++, i += 3) taille += b[i + 1]; } defs[l] = { g, le, f, taille }; continue; }
    const def = defs[l]; if (!def) break; if (i + def.taille > fin) break; if (comp) { const o = h & 31; ts += o - (ts & 31) & 31; }
    if (def.g === 20 || !comp) { let p = i, d: number | undefined, fc: number | undefined; for (const [num, s] of def.f) { if (num === 253 && s === 4) { const x = v.getUint32(p, def.le); if (x !== 0xffffffff) ts = x; } else if (def.g === 20 && num === 5 && s === 4) { const x = v.getUint32(p, def.le); if (x !== 0xffffffff) d = x / 100; } else if (def.g === 20 && num === 3 && s === 1 && b[p] !== 255 && b[p] > 0) fc = b[p]; p += s; } if (def.g === 20 && ts) { dern = d ?? dern; out.push({ t: ts, d: dern, fc }); } }
    i += def.taille;
  }
  return out;
}
const R = Math.PI / 180, metres = (a: number, b: number, c: number, d: number) => { const x = Math.sin((c - a) * R / 2) ** 2 + Math.cos(a * R) * Math.cos(c * R) * Math.sin((d - b) * R / 2) ** 2; return 12742000 * Math.asin(Math.sqrt(x)); };
export function lireXml(t: string): Mesure[] {
  const out: Mesure[] = [];
  if (/<TrackPoint|<Trackpoint/.test(t)) { let d = 0; for (const m of t.matchAll(/<Trackpoint>([\s\S]*?)<\/Trackpoint>/gi)) { const s = m[1], h = /<Time>([^<]+)/.exec(s), x = /<DistanceMeters>([\d.]+)/.exec(s), f = /<HeartRateBpm[^>]*>\s*<Value>(\d+)/.exec(s); if (x) d = +x[1]; if (h) out.push({ t: Date.parse(h[1]) / 1000, d, fc: f ? +f[1] : undefined }); } return out; }
  let la = NaN, lo = NaN, d = 0; for (const m of t.matchAll(/<trkpt([^>]*)>([\s\S]*?)<\/trkpt>/g)) { const a = Number(/lat="([^"]+)"/.exec(m[1])?.[1]), o = Number(/lon="([^"]+)"/.exec(m[1])?.[1]), h = /<time>([^<]+)/.exec(m[2]), f = /<(?:\w+:)?(?:hr|heartrate)>(\d+)/.exec(m[2]); if (!Number.isFinite(a) || !Number.isFinite(o) || !h) continue; if (Number.isFinite(la)) d += metres(la, lo, a, o); la = a; lo = o; out.push({ t: Date.parse(h[1]) / 1000, d, fc: f ? +f[1] : undefined }); }
  return out;
}
export const DISTANCES = { '5 km': 5000, '10 km': 10000, 'Semi-marathon': 21097.5, Marathon: 42195 } as const;
/** Temps par zone, temps de chaque kilomètre et meilleurs temps réalisés à l'intérieur de la course. */
export function analyser(m: Mesure[], fcMax: number): Pick<Course, 'zones' | 'splits' | 'meilleurs' | 'fc' | 'fcMax'> {
  const s = m.filter(x => Number.isFinite(x.t) && Number.isFinite(x.d)).sort((a, b) => a.t - b.t), r: Pick<Course, 'zones' | 'splits' | 'meilleurs' | 'fc' | 'fcMax'> = {}; if (s.length < 10) return r;
  const z = [0, 0, 0, 0, 0]; let tot = 0, som = 0, mx = 0; for (let i = 1; i < s.length; i++) { const f = s[i].fc, dt = Math.min(30, s[i].t - s[i - 1].t); if (f && dt > 0) { z[zoneDe(f, fcMax) - 1] += dt / 60; tot += dt; som += f * dt; mx = Math.max(mx, f); } }
  if (tot > 120) { r.zones = z.map(v => Math.round(v * 10) / 10); r.fc = Math.round(som / tot); r.fcMax = mx; }
  // Instant interpolé où une distance est atteinte.
  const quand = (d: number, i: number) => { const a = s[i - 1], b = s[i]; return b.d > a.d ? a.t + (b.t - a.t) * (d - a.d) / (b.d - a.d) : b.t; }, base = s[0].d, sp: number[] = []; let prec = s[0].t; for (let i = 1, k = 1; i < s.length; i++) while (s[i].d - base >= k * 1000) { const t = quand(base + k * 1000, i); sp.push(Math.round(t - prec)); prec = t; k++; } if (sp.length) r.splits = sp.slice(0, 120);
  const best: Record<string, number> = {}; for (const [n, d] of Object.entries(DISTANCES)) { if (s[s.length - 1].d - base < d) continue; let b = Infinity; for (let i = 0, j = 1; i < s.length; i++) { while (j < s.length && s[j].d - s[i].d < d) j++; if (j >= s.length) break; b = Math.min(b, quand(s[i].d + d, j) - s[i].t); } if (b >= d / 6.5) best[n] = Math.round(b); } if (Object.keys(best).length) r.meilleurs = best;
  return r;
}
