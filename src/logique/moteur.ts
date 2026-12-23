import { calculerAllures, moyenne, type Allures } from './allures';
import { ecart, jourSemaine, plus } from './dates';
import { composerRenfo, trouver } from './exercices';
import { ident } from './format';
import type { Etape, Exercice, Muscle, Profil, Seance, Sensation, Souvenir, TypeSeance } from './types';

export interface Contexte { profil: Profil; seuil: number; volumeRef: number; longueRef: number; genes: string[]; souvenirs: Souvenir[]; sensation: Sensation; numero: number }
export const INTENSES: TypeSeance[] = ['seuil', 'fractionne'];
export const estCourse = (t: TypeSeance) => t !== 'renfo' && t !== 'repos';
export const TITRES: Record<TypeSeance, string> = { facile: 'Footing tranquille', seuil: 'Seuil', fractionne: 'Fractionné', longue: 'Sortie longue', renfo: 'Renfo', repos: 'Repos' };
const VOLUME = { moins20: 14, '20a40': 28, plus40: 45 } as const;
const COURSE_LONGUE = { '5 km': 14, '10 km': 17, Semi: 21, Marathon: 32, Trail: 28 } as const;
export const totalEtapes = (e: Etape[]) => Math.round(e.reduce((a, x) => a + x.fois * x.min + (x.fois - 1) * (x.recup ?? 0), 0));
export const kmEtapes = (e: Etape[], a: Allures) => Math.round(e.reduce((s, x) => s + x.fois * x.min * 60 / moyenne(x.allure ?? a.facile) + (x.fois - 1) * (x.recup ?? 0) * 60 / moyenne(a.recup), 0) * 10) / 10;

const POURQUOI: Record<TypeSeance, string> = {
  facile: 'Tu gardes du volume sans te fatiguer. L’allure compte peu : tu dois pouvoir parler sans t’essouffler.',
  seuil: 'C’est l’allure que tu peux tenir environ une heure. La travailler rend toutes tes autres allures plus confortables.',
  fractionne: 'Des efforts courts et rapides pour gagner en vitesse sans accumuler trop de fatigue.',
  longue: 'Tu habitues ton corps à durer. Reste facile, surtout au début.',
  renfo: 'Des muscles plus solides, c’est une foulée plus économique et moins de blessures.',
  repos: 'C’est au repos que tu progresses.',
};
/** Construit une séance complète à partir d'un type et d'une durée. */
export function creerSeance(date: string, type: TypeSeance, min: number, ctx: Pick<Contexte, 'profil' | 'seuil' | 'souvenirs' | 'genes' | 'numero'>, o: { blocs?: { fois: number; min: number; recup: number }; titre?: string; pourquoi?: string; exercices?: Exercice[] } = {}): Seance {
  const a = calculerAllures(ctx.seuil); let etapes: Etape[] = [], exercices: Exercice[] = [], titre = o.titre;
  min = Math.max(type === 'repos' ? 0 : 15, Math.min(240, Math.round(min)));
  const facile = (nom: string, m: number, consigne: string): Etape => ({ nom, fois: 1, min: m, zone: 2, allure: a.facile, consigne });
  if (type === 'facile') { const b = Math.min(5, Math.floor(min / 5)); etapes = [{ nom: 'Mise en route', fois: 1, min: b, zone: 1, allure: a.recup, consigne: 'Très lent' }, facile('Footing', min - 2 * b, 'À l’aise, sans t’essouffler'), { nom: 'Retour au calme', fois: 1, min: b, zone: 1, allure: a.recup, consigne: 'Puis marche' }]; }
  if (type === 'longue') { const actif = ctx.genes.length || min < 60 ? 0 : 15; etapes = [{ nom: 'Mise en route', fois: 1, min: 10, zone: 1, allure: a.recup, consigne: 'Très lent' }, { nom: 'Endurance', fois: 1, min: min - 10 - actif, zone: 2, allure: a.longue, consigne: 'Bois et mange si tu dépasses 1\u00a0h\u00a015' }, ...(actif ? [{ nom: 'Fin active', fois: 1, min: actif, zone: 3 as const, allure: a.active, consigne: 'Un peu plus vite, sans forcer' }] : [])]; }
  if (type === 'seuil' || type === 'fractionne') {
    const vite = type === 'fractionne';
    const b = o.blocs ?? (vite ? { fois: Math.max(4, Math.min(12, Math.round((min - 22) / 3))), min: 1.5, recup: 1.5 } : min < 42 ? { fois: 2, min: 7, recup: 2 } : min < 55 ? { fois: 3, min: 8, recup: 2 } : { fois: 3, min: 10, recup: 2 });
    b.fois = Math.max(1, Math.min(20, Math.round(b.fois))); b.min = Math.max(.25, Math.min(30, b.min)); b.recup = Math.max(0, Math.min(6, b.recup));
    const c = b.fois * b.min + (b.fois - 1) * b.recup, reste = Math.max(18, min - c), ech = Math.round(reste * .55);
    etapes = [facile('Échauffement', ech, 'Progressif, avec quelques lignes droites'), { nom: vite ? 'Vite' : 'Seuil', fois: b.fois, min: b.min, zone: vite ? 5 : 4, allure: vite ? a.vite : a.seuil, recup: b.recup, consigne: vite ? 'Rapide mais relâché' : 'Soutenu, sous contrôle' }, facile('Retour au calme', Math.round(reste - ech), 'Sans regarder la montre')];
    const m = b.min >= 1 ? `${String(b.min).replace('.', ',')}\u00a0min` : `${Math.round(b.min * 60)}\u00a0s`;
    titre ??= `${TITRES[type]} ${b.fois}\u00a0×\u00a0${m}`;
  }
  if (type === 'renfo') { const mu = muscles(ctx.souvenirs); exercices = o.exercices ?? composerRenfo(ctx.profil.equip, mu, ctx.numero + jourSemaine(date), ctx.genes, min >= 40 ? 4 : 3); titre ??= mu.length ? `Renfo ${mu.slice(0, 2).join(' et ')}` : 'Renfo jambes et gainage'; }
  const s: Seance = { id: ident('s'), date, type, titre: titre ?? TITRES[type], pourquoi: o.pourquoi ?? POURQUOI[type], etapes, exercices, min: etapes.length ? totalEtapes(etapes) : min, km: etapes.length ? kmEtapes(etapes, a) : 0, statut: 'prevue' };
  return avecRegles(s, ctx.souvenirs);
}
export const muscles = (s: Souvenir[]): Muscle[] => [...new Set(s.filter(x => x.type === 'muscle' && x.muscle).map(x => x.muscle!))];
/** Ajoute les exercices que la personne a demandés « à chaque séance ». Un jour de repos reste un jour de repos. */
export function avecRegles(s: Seance, souvenirs: Souvenir[]): Seance {
  const base = s.exercices.filter(x => !x.ajoutePar);
  if (s.type === 'repos') return { ...s, exercices: base };
  const plusieurs = souvenirs.filter(x => x.regle && (x.regle.quand === 'toutes' || (x.regle.quand === 'renfo') === (s.type === 'renfo')));
  const ajout = plusieurs.filter(x => !base.some(b => b.nom.toLowerCase() === x.regle!.nom.toLowerCase())).map(x => { const m = trouver(x.regle!.nom), r = x.regle!; return { nom: r.nom, series: r.series, reps: r.reps, secondes: r.secondes, muscle: m?.muscle ?? 'gainage', repere: m?.repere, ajoutePar: x.id } as Exercice; });
  return { ...s, exercices: [...base, ...ajout] };
}
/** Semaines avant la course (0 = semaine de la course), ou null. */
export const semainesAvant = (p: Profil, lundi: string) => p.objectif === 'course' && p.dateCourse && ecart(lundi, p.dateCourse) >= 0 ? Math.floor(ecart(lundi, p.dateCourse) / 7) : null;
export function phase(p: Profil, lundi: string, numero: number): { nom: string; facteur: number } {
  const r = semainesAvant(p, lundi);
  if (r === 0) return { nom: 'Course', facteur: .5 }; if (r === 1) return { nom: 'Affûtage', facteur: .7 };
  if (numero % 4 === 3) return { nom: 'Récup', facteur: .8 };
  if (r !== null && r <= 4) return { nom: 'Spécifique', facteur: 1 }; if (r !== null && r <= 8) return { nom: 'Développement', facteur: 1 };
  return { nom: 'Base', facteur: 1 };
}
export const volumeDepart = (p: Profil) => VOLUME[p.volume];

export function genererSemaine(lundi: string, c: Contexte): Seance[] {
  const p = c.profil, a = calculerAllures(c.seuil), ph = phase(p, lundi, c.numero), blesse = c.genes.length > 0, doux = p.objectif === 'reprendre';
  const course = semainesAvant(p, lundi) === 0 ? jourSemaine(p.dateCourse!) : -1;
  let jours = [...new Set(p.jours)].filter(j => j >= 0 && j < 7).sort((x, y) => x - y); if (!jours.length) jours = [1, 3, 6];
  const longJ = course >= 0 ? -1 : p.jourLong !== null && jours.includes(p.jourLong) ? p.jourLong : jours[jours.length - 1];
  if (jours.length === 7) jours = jours.filter(j => j !== (longJ >= 0 ? (longJ + 1) % 7 : 4));
  if (course >= 0) jours = jours.filter(j => j < course - 1);
  const libres = jours.filter(j => j !== longJ), distance = (x: number, y: number) => Math.min(Math.abs(x - y), 7 - Math.abs(x - y));
  const nRenfo = Math.min(p.partCourse >= 95 ? 0 : p.partCourse >= 75 ? 1 : 2, Math.max(0, libres.length - 1));
  const nCourses = libres.length - nRenfo + (longJ >= 0 ? 1 : 0);
  const nQual = blesse || doux && c.numero < 4 ? 0 : c.sensation === 'frais' || nCourses < 4 || course >= 0 ? Math.min(1, Math.max(0, nCourses - 2)) : 2;
  // Les séances dures le plus loin possible de la sortie longue et l'une de l'autre.
  const dur: number[] = []; for (let i = 0; i < nQual; i++) { const reste = libres.filter(j => !dur.includes(j) && dur.every(d => distance(d, j) > 1)); if (!reste.length) break; dur.push(reste.sort((x, y) => Math.min(...[...dur, longJ].filter(k => k >= 0).map(k => distance(k, y)), 9) - Math.min(...[...dur, longJ].filter(k => k >= 0).map(k => distance(k, x)), 9) || x - y)[0]); }
  dur.sort((x, y) => x - y);
  const renfo: number[] = []; for (let i = 0; i < nRenfo; i++) { const reste = libres.filter(j => !dur.includes(j) && !renfo.includes(j)); if (!reste.length) break; renfo.push(reste.sort((x, y) => Number(dur.includes(y - 1)) - Number(dur.includes(x - 1)) || Number(distance(x, longJ) === 1) - Number(distance(y, longJ) === 1) || x - y)[0]); }
  const hausse = { frais: .9, regulier: 1.05, pousse: 1.1 }[c.sensation], ref = c.volumeRef || volumeDepart(p);
  const cible = Math.max(6, ref * Math.min(1.1, hausse * ph.facteur) * (blesse ? .7 : 1));
  const plafond = (j: number) => j >= 5 ? Math.max(p.minutesMax, 75) : p.minutesMax;
  const max = COURSE_LONGUE[p.distance] * (p.objectif === 'course' ? 1 : .8);
  const longKm = longJ < 0 ? 0 : Math.min(max, Math.max(4, Math.min(cible * (nCourses <= 3 ? .45 : .36), (c.longueRef || cible * .33) + 2)));
  const fait = new Map<number, Seance>();
  if (longJ >= 0) fait.set(longJ, creerSeance(plus(lundi, longJ), nCourses < 2 ? 'facile' : 'longue', Math.min(longKm * moyenne(a.longue) / 60, 180), c));
  dur.forEach((j, i) => { const type: TypeSeance = dur.length === 1 ? (c.numero % 2 ? 'fractionne' : 'seuil') : i === 0 ? 'fractionne' : 'seuil'; fait.set(j, creerSeance(plus(lundi, j), type, Math.min(plafond(j), type === 'seuil' ? 46 + (c.sensation === 'pousse' ? 10 : 0) : 44), c)); });
  renfo.forEach(j => fait.set(j, creerSeance(plus(lundi, j), 'renfo', 30, c)));
  const faciles = libres.filter(j => !fait.has(j)), deja = [...fait.values()].reduce((s, x) => s + x.km, 0), reste = Math.max(0, cible - deja), mini = 25 * 60 / moyenne(a.facile);
  // Mieux vaut un jour de repos de plus que plusieurs footings trop courts.
  while (faciles.length && fait.size && faciles.length * mini > reste + 1) { const colle = faciles.findIndex(j => faciles.some(k => k !== j && distance(j, k) === 1)); faciles.splice(Math.max(0, colle), 1); }
  const part = faciles.length ? reste / faciles.length : 0;
  faciles.forEach(j => fait.set(j, creerSeance(plus(lundi, j), 'facile', Math.max(25, Math.min(plafond(j), part * moyenne(a.facile) / 60)), c)));
  if (course >= 0) fait.set(course, { ...creerSeance(plus(lundi, course), 'longue', 60, { ...c, souvenirs: [] }), titre: `Course : ${p.distance}`, pourquoi: 'C’est le jour. Pars plus lentement que tu n’en as envie.' });
  return Array.from({ length: 7 }, (_, j) => fait.get(j) ?? creerSeance(plus(lundi, j), 'repos', 0, c));
}
/** Garde-fous appliqués à tout planning, y compris celui de l'IA. */
export function verifierSemaine(liste: Seance[], c: Contexte): { seances: Seance[]; corrections: string[] } {
  const corr: string[] = []; const s = [...liste].sort((x, y) => x.date < y.date ? -1 : 1);
  const doux = (i: number, m: string) => { if (s[i].statut !== 'prevue') return; s[i] = creerSeance(s[i].date, 'facile', Math.min(s[i].min, 45), c); corr.push(m); };
  if (c.genes.length) s.forEach((x, i) => INTENSES.includes(x.type) && doux(i, 'Pas de séance dure tant qu’une gêne est signalée.'));
  let n = 0; s.forEach((x, i) => { if (!INTENSES.includes(x.type)) return; if (i && INTENSES.includes(s[i - 1].type)) doux(i, 'Deux séances dures ne se suivent jamais.'); else if (++n > 2) doux(i, 'Deux séances dures par semaine au maximum.'); });
  if (s.length === 7 && s.every(x => x.type !== 'repos')) { const i = s.findIndex(x => x.statut === 'prevue' && x.type === 'facile'); if (i >= 0) { s[i] = creerSeance(s[i].date, 'repos', 0, c); corr.push('Au moins un jour de repos par semaine.'); } }
  const total = () => s.reduce((t, x) => t + x.km, 0), ref = c.volumeRef || volumeDepart(c.profil), max = Math.max(ref * 1.15, ref + 3);
  if (total() > max + .5) { let k = max / total(); for (let tour = 0; tour < 4 && total() > max + .5; tour++) { s.forEach((x, i) => { if (x.statut === 'prevue' && (x.type === 'facile' || x.type === 'longue') && !x.titre.startsWith('Course') && x.min > 25) s[i] = { ...creerSeance(x.date, x.type, Math.max(25, x.min * k), c), titre: x.titre, pourquoi: x.pourquoi, id: x.id }; }); k = .92; } corr.push('Hausse limitée à 15 % par rapport à tes dernières semaines.'); }
  return { seances: s, corrections: [...new Set(corr)] };
}
