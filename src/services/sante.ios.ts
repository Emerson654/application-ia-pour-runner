import { CategoryValueSleepAnalysis, enableBackgroundDelivery, getDateOfBirthAsync, isHealthDataAvailable, queryCategorySamples, queryQuantitySamples, queryStatisticsCollectionForQuantity, queryStatisticsForQuantity, queryWorkoutSamples, requestAuthorization, subscribeToChanges, UpdateFrequency, WorkoutActivityType } from '@kingstinct/react-native-healthkit';
import { fcMaxAge, zoneDe } from '@/logique/allures';
import { fusionner } from '@/logique/archive';
import { cle, plus, versDate } from '@/logique/dates';
import type { CleSante, Course, Mesure } from '@/logique/types';
import { aujourdhui, fcMax, lire, maj, rapprocher } from './etat';

const FC = 'HKQuantityTypeIdentifierHeartRate' as const, SOMMEIL = 'HKCategoryTypeIdentifierSleepAnalysis' as const, SEANCE = 'HKWorkoutTypeIdentifier' as const;
const LUS = [SEANCE, FC, SOMMEIL, 'HKQuantityTypeIdentifierRestingHeartRate', 'HKQuantityTypeIdentifierHeartRateVariabilitySDNN', 'HKQuantityTypeIdentifierBodyMass', 'HKQuantityTypeIdentifierVO2Max', 'HKQuantityTypeIdentifierDistanceWalkingRunning', 'HKCharacteristicTypeIdentifierDateOfBirth'] as const;
export const disponible = () => { try { return isHealthDataAvailable(); } catch { return false; } };
export async function autoriser() { const ok = await requestAuthorization({ toRead: [...LUS] }); if (ok) maj({ santeActive: true }); return ok; }
const essai = async <T,>(f: () => Promise<T>, d: T): Promise<T> => { try { return await f(); } catch { return d; } };
const enKm = (q?: { unit: string; quantity: number }) => !q ? 0 : q.quantity * (/^km$/.test(q.unit) ? 1 : /^mi$/.test(q.unit) ? 1.609344 : /^yd$/.test(q.unit) ? .0009144 : /^ft$/.test(q.unit) ? .0003048 : .001);
const enMin = (q: { unit: string; quantity: number }) => q.quantity / (/^min$/.test(q.unit) ? 1 : /^h(r)?$/.test(q.unit) ? 1 / 60 : 60);

/** Fréquence cardiaque d'une course : moyenne, maximum et minutes par zone. */
async function coeur(debut: Date, fin: Date): Promise<Pick<Course, 'fc' | 'fcMax' | 'zones'>> {
  const l = await essai(() => queryQuantitySamples(FC, { limit: 0, ascending: true, unit: 'count/min', filter: { date: { startDate: debut, endDate: fin } } }), []); if (l.length < 5) return {};
  const z = [0, 0, 0, 0, 0], max = fcMax(); let s = 0, t = 0, m = 0;
  l.forEach((x, i) => { const suite = l[i + 1]?.startDate.getTime() ?? fin.getTime(), d = Math.min(60, Math.max(0, (suite - x.startDate.getTime()) / 1000)); z[zoneDe(x.quantity, max) - 1] += d / 60; s += x.quantity * d; t += d; m = Math.max(m, x.quantity); });
  return t ? { fc: Math.round(s / t), fcMax: Math.round(m), zones: z.map(v => Math.round(v * 10) / 10) } : {};
}
async function courses(): Promise<Course[]> {
  const w = await queryWorkoutSamples({ limit: 0, ascending: false, filter: { workoutActivityType: WorkoutActivityType.running } }), connues = new Map(lire().courses.map(c => [c.id, c])), limite = plus(aujourdhui(), -365), out: Course[] = [];
  for (const x of w) {
    const id = x.uuid, deja = connues.get(id); if (deja && (deja.zones || cle(x.startDate) < plus(aujourdhui(), -3))) { out.push(deja); continue; }
    let km = enKm(x.totalDistance); if (!km) { const d = await essai(() => queryStatisticsForQuantity('HKQuantityTypeIdentifierDistanceWalkingRunning', ['cumulativeSum'], { unit: 'm', filter: { date: { startDate: x.startDate, endDate: x.endDate } } }), undefined); km = (d?.sumQuantity?.quantity ?? 0) / 1000; }
    const min = enMin(x.duration); if (km < .3 || min < 2) continue;
    out.push({ id, debut: x.startDate.toISOString(), km: Math.round(km * 100) / 100, min: Math.round(min * 10) / 10, source: x.sourceRevision?.source.name ?? 'Apple Santé', ...(cle(x.startDate) >= limite ? await coeur(x.startDate, x.endDate) : {}) });
  }
  return out;
}
const QUOTIDIEN = [['repos', 'HKQuantityTypeIdentifierRestingHeartRate', 'count/min'], ['vfc', 'HKQuantityTypeIdentifierHeartRateVariabilitySDNN', 'ms'], ['poids', 'HKQuantityTypeIdentifierBodyMass', 'kg'], ['vo2', 'HKQuantityTypeIdentifierVO2Max', 'ml/(kg*min)']] as const;
async function quotidien(depuis: Date): Promise<Partial<Record<CleSante, Mesure[]>>> {
  const r: Partial<Record<CleSante, Mesure[]>> = {};
  for (const [k, id, unit] of QUOTIDIEN) { const s = await essai(() => queryStatisticsCollectionForQuantity(id, ['discreteAverage'], versDateMinuit(depuis), { day: 1 }, { unit: unit as never, filter: { date: { startDate: depuis } } }), []); r[k] = s.flatMap(x => x.averageQuantity && x.startDate ? [{ date: cle(x.startDate), v: Math.round(x.averageQuantity.quantity * 10) / 10, source: 'Apple Santé' }] : []); }
  return r;
}
const versDateMinuit = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
/** Heures dormies par nuit, comptées le jour du réveil. Les sources qui se chevauchent ne s'additionnent pas. */
async function sommeil(depuis: Date): Promise<Mesure[]> {
  const V = CategoryValueSleepAnalysis, dort = [V.asleepUnspecified, V.asleepCore, V.asleepDeep, V.asleepREM] as number[];
  const l = (await essai(() => queryCategorySamples(SOMMEIL, { limit: 0, ascending: true, filter: { date: { startDate: depuis } } }), [])).filter(x => dort.includes(Number(x.value))).map(x => [x.startDate.getTime(), x.endDate.getTime()]).sort((a, b) => a[0] - b[0]);
  const u: number[][] = []; for (const [a, b] of l) { const d = u[u.length - 1]; if (d && a <= d[1]) d[1] = Math.max(d[1], b); else u.push([a, b]); }
  const n = new Map<string, number>(); for (const [a, b] of u) { const f = new Date(b), k = f.getHours() >= 18 ? plus(cle(f), 1) : cle(f); n.set(k, (n.get(k) ?? 0) + (b - a) / 36e5); }
  return [...n].filter(([, v]) => v >= 2).map(([date, v]) => ({ date, v: Math.round(v * 10) / 10, source: 'Apple Santé' }));
}
/** Une saisie par capture n'est jamais effacée, sauf si Apple Santé a une valeur le même jour. */
const melanger = (a: Mesure[], n: Mesure[]) => { const m = new Map(a.map(x => [x.date, x])); n.forEach(x => m.set(x.date, x)); return [...m.values()].sort((x, y) => x.date < y.date ? -1 : 1); };
let enCours: Promise<void> | null = null;
export function synchroniser(): Promise<void> {
  if (!lire().santeActive || !disponible()) return Promise.resolve();
  return enCours ??= (async () => {
    const naissance = lire().profil && !lire().profil!.fcMax ? await essai(() => getDateOfBirthAsync(), undefined) : undefined;
    if (naissance) maj(e => ({ profil: e.profil && { ...e.profil, fcMax: fcMaxAge((Date.now() - naissance.getTime()) / 3.15576e10) } }));
    const premier = !lire().santeLe, depuis = versDate(plus(aujourdhui(), premier ? -730 : -14)), c = await courses(), q = await quotidien(depuis), s = await sommeil(versDate(plus(aujourdhui(), premier ? -365 : -14)));
    maj(e => ({ courses: fusionner(e.courses.filter(x => x.source === 'Archive Strava' || x.source === 'Capture'), c), sante: { ...e.sante, repos: melanger(e.sante.repos, q.repos ?? []), vfc: melanger(e.sante.vfc, q.vfc ?? []), poids: melanger(e.sante.poids, q.poids ?? []), vo2: melanger(e.sante.vo2, q.vo2 ?? []), sommeil: melanger(e.sante.sommeil, s) }, santeLe: new Date().toISOString() })); rapprocher();
  })().finally(() => { enCours = null; });
}
/** Prévient l'app dès qu'une course arrive dans Apple Santé. */
export function suivre(f: () => void) { if (!lire().santeActive || !disponible()) return () => undefined; try { void enableBackgroundDelivery(SEANCE, UpdateFrequency.immediate).catch(() => undefined); const s = subscribeToChanges(SEANCE, () => f()); return () => s.remove(); } catch { return () => undefined; } }
