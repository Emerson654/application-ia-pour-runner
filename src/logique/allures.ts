import type { Course, Intensite, Profil, Souvenir, Zone } from './types';
/** Allure tenable une heure (« seuil »), en s/km, d'après un effort de `km` en `sec` (loi de Riegel). */
export const seuilDepuis = (km: number, sec: number) => 3600 / (km * (3600 / sec) ** (1 / 1.06));
const DEFAUT = { moins20: 370, '20a40': 335, plus40: 305 } as const;
export function estimerSeuil(p: Pick<Profil, 'seuil' | 'volume'>, courses: Course[]): { seuil: number; origine: 'saisi' | 'courses' | 'estime' } {
  if (p.seuil) return { seuil: p.seuil, origine: 'saisi' };
  // Un footing n'est pas un effort maximal : on garde la meilleure estimation, à peine corrigée.
  const e = courses.filter(c => c.km >= 4 && c.min >= 20 && c.min * 60 / c.km > 170 && c.min * 60 / c.km < 600).map(c => seuilDepuis(c.km, c.min * 60)).sort((a, b) => a - b);
  if (e.length >= 3) return { seuil: Math.round(e[0] * .98), origine: 'courses' };
  return { seuil: DEFAUT[p.volume], origine: 'estime' };
}
export type Allures = Record<Intensite, [number, number]>;
/** Ce que la personne a demandé (« 6:00, c'est trop lent ») passe avant le calcul. */
export const alluresVoulues = (l: Souvenir[]): Partial<Allures> => Object.assign({}, ...l.map(x => x.allures ?? {}));
export const calculerAllures = (s: number, voulues: Partial<Allures> = {}): Allures => {
  const r = (a: number, b: number): [number, number] => [Math.round(s * a / 5) * 5, Math.round(s * b / 5) * 5];
  return { recup: r(1.32, 1.45), facile: r(1.2, 1.28), longue: r(1.2, 1.26), active: r(1.1, 1.15), seuil: r(.985, 1.02), vite: r(.87, .91), ...voulues };
};
export const moyenne = (a: [number, number]) => (a[0] + a[1]) / 2;
/** Temps d'une course à venir (s) d'après le seuil. */
export const prevoir = (seuil: number, km: number) => { const d60 = 3600 / seuil; return 3600 * (km / d60) ** 1.06; };
export const KM_COURSE = { '5 km': 5, '10 km': 10, Semi: 21.1, Marathon: 42.2, Trail: 30 } as const;
export const fcMaxAge = (age: number) => Math.round(208 - .7 * age);
const PART = [0, .65, .75, .84, .91];
/** Bornes basses des cinq zones, en bpm. */
export const bornes = (fcMax: number) => PART.map(p => Math.round(p * fcMax));
export const zoneDe = (fc: number, fcMax: number): Zone => { const b = bornes(fcMax); let z = 1; for (let i = 1; i < 5; i++) if (fc >= b[i]) z = i + 1; return z as Zone; };
export const plageFc = (z: Zone, fcMax: number): [number, number] => { const b = bornes(fcMax); return [z === 1 ? Math.round(.55 * fcMax) : b[z - 1], z === 5 ? fcMax : b[z] - 1]; };
