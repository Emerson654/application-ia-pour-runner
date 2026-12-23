/** Les briques d'une séance. Le planning lui-même est écrit par l'IA (services/coach.ts) : ici, on le met en forme et on le relit. */
import { alluresVoulues, calculerAllures, moyenne, type Allures } from './allures';
import { jourSemaine, JOURS } from './dates';
import { composerRenfo, trouver } from './exercices';
import { ident, lireAllure } from './format';
import type { Etape, Exercice, Intensite, Muscle, Profil, Seance, Souvenir, TypeSeance, Zone } from './types';

export interface Contexte { profil: Profil; seuil: number; volumeRef: number; genes: string[]; souvenirs: Souvenir[]; numero: number }
export const TYPES: TypeSeance[] = ['facile', 'seuil', 'fractionne', 'longue', 'renfo', 'repos'];
export const INTENSES: TypeSeance[] = ['seuil', 'fractionne'];
export const INTENSITES: Intensite[] = ['recup', 'facile', 'longue', 'active', 'seuil', 'vite'];
const ZONE: Record<Intensite, Zone> = { recup: 1, facile: 2, longue: 2, active: 3, seuil: 4, vite: 5 };
export const estCourse = (t: TypeSeance) => t !== 'renfo' && t !== 'repos';
export const TITRES: Record<TypeSeance, string> = { facile: 'Footing tranquille', seuil: 'Seuil', fractionne: 'Fractionné', longue: 'Sortie longue', renfo: 'Renfo', repos: 'Repos' };
export const totalEtapes = (e: Etape[]) => Math.round(e.reduce((a, x) => a + x.fois * x.min + (x.fois - 1) * (x.recup ?? 0), 0));
export const kmEtapes = (e: Etape[], a: Allures) => Math.round(e.reduce((s, x) => s + x.fois * x.min * 60 / moyenne(x.allure ?? a.facile) + (x.fois - 1) * (x.recup ?? 0) * 60 / moyenne(a.recup), 0) * 10) / 10;
export const alluresDe = (c: Pick<Contexte, 'seuil' | 'souvenirs'>) => calculerAllures(c.seuil, alluresVoulues(c.souvenirs));

const POURQUOI: Record<TypeSeance, string> = {
  facile: 'Tu gardes du volume sans te fatiguer. L’allure compte peu : tu dois pouvoir parler sans t’essouffler.',
  seuil: 'C’est l’allure que tu peux tenir environ une heure. La travailler rend toutes tes autres allures plus confortables.',
  fractionne: 'Des efforts courts et rapides pour gagner en vitesse sans accumuler trop de fatigue.',
  longue: 'Tu habitues ton corps à durer. Reste facile, surtout au début.',
  renfo: 'Des muscles plus solides, c’est une foulée plus économique et moins de blessures.',
  repos: 'C’est au repos que tu progresses.',
};
const titreBlocs = (t: TypeSeance, fois: number, min: number) => `${TITRES[t]} ${fois}\u00a0×\u00a0${min >= 1 ? `${String(min).replace('.', ',')}\u00a0min` : `${Math.round(min * 60)}\u00a0s`}`;
/** Une séance type, quand l'IA donne seulement un type et une durée. */
export function creerSeance(date: string, type: TypeSeance, min: number, ctx: Pick<Contexte, 'profil' | 'seuil' | 'souvenirs' | 'genes' | 'numero'>, o: { blocs?: { fois: number; min: number; recup: number }; titre?: string; pourquoi?: string; exercices?: Exercice[] } = {}): Seance {
  const a = alluresDe(ctx); let etapes: Etape[] = [], exercices: Exercice[] = [], titre = o.titre;
  min = Math.max(type === 'repos' ? 0 : 15, Math.min(240, Math.round(min)));
  const facile = (nom: string, m: number, consigne: string): Etape => ({ nom, intensite: 'facile', fois: 1, min: m, zone: 2, allure: a.facile, consigne });
  if (type === 'facile') { const b = Math.min(5, Math.floor(min / 5)); etapes = [{ nom: 'Mise en route', intensite: 'recup', fois: 1, min: b, zone: 1, allure: a.recup, consigne: 'Très lent' }, facile('Footing', min - 2 * b, 'À l’aise, sans t’essouffler'), { nom: 'Retour au calme', intensite: 'recup', fois: 1, min: b, zone: 1, allure: a.recup, consigne: 'Puis marche' }]; }
  if (type === 'longue') { const actif = ctx.genes.length || min < 60 ? 0 : 15; etapes = [{ nom: 'Mise en route', intensite: 'recup', fois: 1, min: 10, zone: 1, allure: a.recup, consigne: 'Très lent' }, { nom: 'Endurance', intensite: 'longue', fois: 1, min: min - 10 - actif, zone: 2, allure: a.longue, consigne: 'Bois et mange si tu dépasses 1\u00a0h\u00a015' }, ...(actif ? [{ nom: 'Fin active', intensite: 'active' as const, fois: 1, min: actif, zone: 3 as const, allure: a.active, consigne: 'Un peu plus vite, sans forcer' }] : [])]; }
  if (type === 'seuil' || type === 'fractionne') {
    const vite = type === 'fractionne';
    const b = o.blocs ?? (vite ? { fois: Math.max(4, Math.min(12, Math.round((min - 22) / 3))), min: 1.5, recup: 1.5 } : min < 42 ? { fois: 2, min: 7, recup: 2 } : min < 55 ? { fois: 3, min: 8, recup: 2 } : { fois: 3, min: 10, recup: 2 });
    b.fois = Math.max(1, Math.min(20, Math.round(b.fois))); b.min = Math.max(.25, Math.min(30, b.min)); b.recup = Math.max(0, Math.min(6, b.recup));
    const c = b.fois * b.min + (b.fois - 1) * b.recup, reste = Math.max(18, min - c), ech = Math.round(reste * .55);
    etapes = [facile('Échauffement', ech, 'Progressif, avec quelques lignes droites'), { nom: vite ? 'Vite' : 'Seuil', intensite: vite ? 'vite' : 'seuil', fois: b.fois, min: b.min, zone: vite ? 5 : 4, allure: vite ? a.vite : a.seuil, recup: b.recup, consigne: vite ? 'Rapide mais relâché' : 'Soutenu, sous contrôle' }, facile('Retour au calme', Math.round(reste - ech), 'Sans regarder la montre')];
    titre ??= titreBlocs(type, b.fois, b.min);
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
/* ---- Ce que l'IA écrit ---- */
export interface EtapeIA { nom?: string; intensite: Intensite; minutes: number; repetitions?: number; recup_minutes?: number; allure_rapide?: string; allure_lente?: string; consigne?: string }
export interface ExerciceIA { nom: string; series: number; repetitions?: number; secondes?: number; charge?: string; muscle?: Muscle; consigne?: string }
export interface SeanceIA { date: string; type: TypeSeance; titre?: string; minutes?: number; raison?: string; etapes?: EtapeIA[]; exercices?: ExerciceIA[] }
const borne = (v: unknown, min: number, max: number, defaut: number) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? Math.max(min, Math.min(max, n)) : defaut; };
const court = (v: unknown, n: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
/** Met en forme une séance écrite par l'IA. Son contenu est gardé tel quel : seules les valeurs illisibles sont écartées. */
export function seanceDe(x: SeanceIA, c: Contexte, change?: string): Seance {
  const a = alluresDe(c), pourquoi = court(x.raison, 320) || POURQUOI[x.type], titre = court(x.titre, 60) || undefined;
  if (x.type === 'repos') return { ...creerSeance(x.date, 'repos', 0, c, { pourquoi }), change };
  const etapes = x.type === 'renfo' ? [] : (x.etapes ?? []).filter(e => INTENSITES.includes(e?.intensite) && Number(e.minutes) > 0).slice(0, 14).map((e): Etape => {
    const r = lireAllure(e.allure_rapide), l = lireAllure(e.allure_lente), allure: [number, number] = r && l ? [Math.min(r, l), Math.max(r, l)] : r || l ? [(r ?? l)!, (r ?? l)!] : a[e.intensite], fois = Math.round(borne(e.repetitions, 1, 40, 1));
    return { nom: court(e.nom, 40) || 'Course', intensite: e.intensite, fois, min: Math.round(borne(e.minutes, .25, 300, 5) * 100) / 100, zone: ZONE[e.intensite], allure, ...(fois > 1 ? { recup: Math.round(borne(e.recup_minutes, 0, 15, 0) * 100) / 100 } : {}), consigne: court(e.consigne, 140) || undefined };
  });
  const exercices = (x.exercices ?? []).filter(e => court(e?.nom, 60)).slice(0, 12).map((e): Exercice => { const nom = court(e.nom, 60), m = trouver(nom), secondes = Number(e.secondes) > 0 ? Math.round(borne(e.secondes, 5, 600, 30)) : undefined; return { nom, series: Math.round(borne(e.series, 1, 10, 3)), secondes, reps: secondes ? undefined : Math.round(borne(e.repetitions, 1, 100, m?.reps ?? 10)), charge: court(e.charge, 24) || undefined, muscle: m?.muscle ?? e.muscle ?? 'gainage', materiel: m?.besoin, repere: court(e.consigne, 160) || m?.repere }; });
  const min = Math.round(borne(x.minutes, 5, 400, 30));
  if (x.type === 'renfo' ? !exercices.length : !etapes.length) { const s = creerSeance(x.date, x.type, min, c, { titre, pourquoi }); return { ...s, exercices: s.exercices.length ? s.exercices : exercices, change }; }
  return { ...avecRegles({ id: ident('s'), date: x.date, type: x.type, titre: titre ?? TITRES[x.type], pourquoi, etapes, exercices, min: etapes.length ? totalEtapes(etapes) : min, km: etapes.length ? kmEtapes(etapes, a) : 0, statut: 'prevue' }, c.souvenirs), change };
}
/** Applique de nouvelles allures aux étapes déjà prévues, pour les intensités données. */
export function reglerAllures(s: Seance, a: Allures, lesquelles: Intensite[]): Seance {
  if (!s.etapes.some(e => e.intensite && lesquelles.includes(e.intensite))) return s;
  const etapes = s.etapes.map(e => e.intensite && lesquelles.includes(e.intensite) ? { ...e, allure: a[e.intensite] } : e); return { ...s, etapes, km: kmEtapes(etapes, a) };
}
/** Même séance, environ un quart plus courte. */
export function alleger(s: Seance, a: Allures): Seance {
  if (!s.etapes.length) return { ...s, min: Math.max(15, Math.round(s.min * .75)), exercices: s.exercices.map(x => ({ ...x, series: Math.max(1, x.series - 1) })) };
  const etapes = s.etapes.map(e => e.fois > 1 ? { ...e, fois: Math.max(1, Math.round(e.fois * .7)) } : { ...e, min: Math.max(Math.min(e.min, 5), Math.round(e.min * .75)) }), blocs = etapes.find(e => e.zone > 3 && e.fois > 1);
  return { ...s, etapes, titre: INTENSES.includes(s.type) && blocs ? titreBlocs(s.type, blocs.fois, blocs.min) : s.titre, min: totalEtapes(etapes), km: kmEtapes(etapes, a) };
}
/**
 * Points que l'IA doit relire avant de rendre un planning. Ce sont des questions, pas des corrections :
 * le dernier mot revient à l'IA, et à la personne.
 */
export function aRelire(liste: Seance[], c: Contexte): string[] {
  const s = [...liste].filter(x => x.type !== 'repos').sort((x, y) => x.date < y.date ? -1 : 1), prev = s.filter(x => x.statut === 'prevue'), dures = s.filter(x => INTENSES.includes(x.type)), nom = (x: Seance) => `${JOURS[jourSemaine(x.date)].toLowerCase()} ${x.date}`, out: string[] = [];
  const hors = prev.filter(x => !c.profil.jours.includes(jourSemaine(x.date)) && x.date !== c.profil.dateCourse); if (hors.length) out.push(`Séance un jour où la personne n’est pas disponible : ${hors.map(nom).join(', ')}.`);
  const longues = prev.filter(x => jourSemaine(x.date) < 5 && x.min > c.profil.minutesMax + 5 && x.date !== c.profil.dateCourse); if (longues.length) out.push(`Plus long que son maximum en semaine (${c.profil.minutesMax} min) : ${longues.map(x => `${nom(x)}, ${x.min} min`).join(', ')}.`);
  if (c.genes.length && prev.some(x => INTENSES.includes(x.type))) out.push(`Séance dure alors qu’une gêne est signalée (${c.genes.join(', ')}).`);
  if (dures.some((x, i) => i > 0 && new Date(x.date).getTime() - new Date(dures[i - 1].date).getTime() <= 864e5)) out.push('Deux séances dures se suivent.'); if (dures.length > 2 && liste.length <= 9) out.push(`${dures.length} séances dures dans la semaine.`);
  const km = Math.round(s.reduce((t, x) => t + x.km, 0)); if (c.volumeRef && liste.length >= 6 && liste.length <= 9 && km > Math.max(c.volumeRef * 1.15, c.volumeRef + 3)) out.push(`${km} km prévus, contre ${Math.round(c.volumeRef)} km par semaine ce dernier mois : hausse de plus de 15 %.`);
  if (new Set(liste.filter(x => x.type !== 'repos').map(x => x.date)).size >= 7) out.push('Aucun jour de repos dans la semaine.'); return out;
}
