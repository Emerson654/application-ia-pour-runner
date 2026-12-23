import { cle, ecart, lundi, plus } from './dates';
import { estCourse } from './moteur';
import type { Course, Ressenti, Seance } from './types';
const POIDS = [.6, 1, 1.5, 2.1, 2.8];
/** Charge d'une course : minutes pondérées par la zone cardiaque, sinon par l'effort ressenti. */
export const chargeCourse = (c: Course, effort?: number) => c.zones?.some(Boolean) ? c.zones.reduce((s, m, i) => s + m * POIDS[i], 0) : c.min * (effort ? .7 + effort * .22 : 1.1);
export const chargePrevue = (s: Seance) => s.type === 'repos' ? 0 : s.type === 'renfo' ? s.min * .6 : s.etapes.reduce((t, e) => t + e.fois * e.min * POIDS[e.zone - 1] + (e.fois - 1) * (e.recup ?? 0) * POIDS[0], 0);
export interface Point { date: string; forme: number; fatigue: number }
/** Forme = moyenne lissée sur 42 jours, fatigue = sur 7 jours. `prevues` prolonge la courbe. */
export function courbeForme(courses: Course[], seances: Seance[], ressentis: Ressenti[], auj: string, jours = 56, avenir = 10): Point[] {
  const jour = new Map<string, number>(), add = (d: string, v: number) => jour.set(d, (jour.get(d) ?? 0) + v);
  const effort = new Map(ressentis.filter(r => r.seanceId).map(r => [r.seanceId!, r.effort]));
  for (const c of courses) add(cle(new Date(c.debut)), chargeCourse(c, effort.get(seances.find(s => s.courseId === c.id)?.id ?? '')));
  for (const s of seances) { if (s.type === 'renfo' && s.statut === 'faite') add(s.date, chargePrevue(s)); else if (estCourse(s.type) && s.statut === 'faite' && !s.courseId) add(s.date, chargePrevue(s)); else if (s.statut === 'prevue' && s.date > auj) add(s.date, chargePrevue(s)); }
  const debut = plus(auj, -jours - 84); let f = 0, t = 0, vu = false; const out: Point[] = [];
  const premier = [...jour.keys()].sort()[0];
  if (premier) { const deb = premier > debut ? premier : debut, base = Array.from({ length: 28 }, (_, i) => jour.get(plus(deb, i)) ?? 0).reduce((x, y) => x + y, 0) / 28; if (premier <= plus(auj, -28)) f = t = base * .85; }
  for (let i = 0; i <= jours + 84 + avenir; i++) { const d = plus(debut, i); if (premier && d >= premier) vu = true; if (vu) { const v = jour.get(d) ?? 0; f += (v - f) / 42; t += (v - t) / 7; } if (i >= 84) out.push({ date: d, forme: f, fatigue: t }); }
  return out;
}
export interface Hebdo { lundi: string; km: number; min: number; n: number }
export function parSemaine(courses: Course[], auj: string, n: number): Hebdo[] {
  const l0 = lundi(auj); return Array.from({ length: n }, (_, i) => { const l = plus(l0, (i - n + 1) * 7), c = courses.filter(x => { const e = ecart(l, cle(new Date(x.debut))); return e >= 0 && e < 7; }); return { lundi: l, km: Math.round(c.reduce((s, x) => s + x.km, 0) * 10) / 10, min: Math.round(c.reduce((s, x) => s + x.min, 0)), n: c.length }; });
}
/** Volume de référence : moyenne des semaines pleines courues parmi les quatre dernières. */
export function reference(courses: Course[], auj: string) {
  const s = parSemaine(courses, auj, 5).slice(0, 4).filter(x => x.km > 0), d = plus(auj, -28);
  return { volume: s.length >= 2 ? Math.round(s.reduce((t, x) => t + x.km, 0) / s.length * 10) / 10 : 0, longue: Math.max(0, ...courses.filter(c => cle(new Date(c.debut)) >= d).map(c => c.km)) };
}
export const zonesCumul = (courses: Course[], depuis: string) => courses.filter(c => c.zones && cle(new Date(c.debut)) >= depuis).reduce((z, c) => z.map((v, i) => v + c.zones![i]), [0, 0, 0, 0, 0]).map(Math.round);
/** Meilleurs temps : ceux mesurés à l'intérieur des courses, sinon une course de la bonne distance (jusqu'à 5 % de plus). */
export const records = (courses: Course[]) => ([['5 km', 5], ['10 km', 10], ['Semi-marathon', 21.1], ['Marathon', 42.2]] as const).flatMap(([nom, km]) => { const l = courses.filter(c => c.meilleurs?.[nom] || c.km >= km && c.km <= km * 1.05).map(c => ({ nom, sec: c.meilleurs?.[nom] ?? c.min * 60 * km / c.km, date: cle(new Date(c.debut)) })).sort((a, b) => a.sec - b.sec); return l.length ? [l[0]] : []; });
