import { useSyncExternalStore } from 'react';
import { bornes, estimerSeuil } from '@/logique/allures';
import { reference } from '@/logique/charge';
import { cle, ecart, lundi, plus } from '@/logique/dates';
import { alluresDe, avecRegles, INTENSITES, reglerAllures, type Contexte } from '@/logique/moteur';
import { associer, genesActives } from '@/logique/suivi';
import type { Autre, Bilan, Course, Intensite, Message, PlanIA, Profil, Ressenti, Sante, Seance, Souvenir } from '@/logique/types';
import type { Connexion } from './ia/commun';
import * as kv from './kv';

export interface Etat {
  pret: boolean; profil: Profil | null; depuis: string; seances: Seance[]; courses: Course[]; ressentis: Ressenti[]; sante: Sante;
  souvenirs: Souvenir[]; messages: Message[]; bilans: Bilan[]; portrait: { texte: string; le: string; courses: number } | null;
  /** Le dernier planning écrit par l'IA. Tant qu'il n'existe pas, l'app n'en montre aucun. */
  plan: PlanIA | null;
  santeActive: boolean; santeLe: string | null; aNoter: string[]; archiveLe: string | null; autres: Autre[]; /** L'IA branchée, ou rien. Sa clé est dans le Trousseau. */ ia: Connexion | null; rappels: { seance: boolean; ressenti: boolean; bilan: boolean };
  /** Ce que l'IA est en train de faire, et la raison du dernier échec. Jamais enregistrés. */
  travail: 'historique' | 'planning' | null; echec: string | null;
}
export const PROFIL: Profil = { objectif: 'rythme', distance: '10 km', jours: [1, 3, 6], minutesMax: 50, jourLong: 6, sensation: 'regulier', partCourse: 80, equip: {}, lieu: 'Sans matériel', volume: '20a40', blessures: [] };
const VIDE: Sante = { repos: [], vfc: [], sommeil: [], poids: [], vo2: [], graisse: [] };
const INIT: Etat = { pret: false, profil: null, depuis: '', seances: [], courses: [], ressentis: [], sante: VIDE, souvenirs: [], messages: [], bilans: [], portrait: null, plan: null, travail: null, echec: null, santeActive: false, santeLe: null, aNoter: [], archiveLe: null, autres: [], ia: null, rappels: { seance: true, ressenti: true, bilan: true } };
let etat: Etat = INIT; const abonnes = new Set<() => void>();
const PASSAGERS = ['pret', 'travail', 'echec'], CLES = Object.keys(INIT).filter(k => !PASSAGERS.includes(k)) as (keyof Etat)[];
export const aujourdhui = () => cle(new Date());
export const lire = () => etat;
export function charger() {
  if (etat.pret) return; const e = { ...INIT } as Etat;
  for (const k of CLES) { try { const v = kv.lire('foulee:' + k); if (v !== null) (e as unknown as Record<string, unknown>)[k] = JSON.parse(v); } catch { /* valeur illisible : on repart de la valeur par défaut */ } }
  // Les premières versions calculaient un planning sans IA : on ne garde que ce qui a été couru.
  if (e.profil && !e.plan) { e.seances = e.seances.filter(s => s.statut !== 'prevue'); e.bilans = e.bilans.filter(b => b.etat !== 'propose'); }
  // Les premières versions ne connaissaient qu'une IA à la fois : leurs clés ne servent plus.
  if (kv.lire('foulee:modele') !== null) { kv.effacer('foulee:modele'); ['gemini', 'claude'].forEach(k => void kv.garderSecret(k, null)); }
  e.sante = { ...VIDE, ...e.sante }; e.pret = true; etat = e; abonnes.forEach(f => f());
}
export function maj(x: Partial<Etat> | ((e: Etat) => Partial<Etat>)) {
  const d = typeof x === 'function' ? x(etat) : x; etat = { ...etat, ...d };
  for (const k of Object.keys(d) as (keyof Etat)[]) if (!PASSAGERS.includes(k)) kv.ecrire('foulee:' + k, JSON.stringify(etat[k]));
  abonnes.forEach(f => f());
}
const abonner = (f: () => void) => { abonnes.add(f); return () => { abonnes.delete(f); }; };
export const useEtat = <T,>(f: (e: Etat) => T): T => { const e = useSyncExternalStore(abonner, lire, lire); return f(e); };
export async function toutEffacer() { await kv.vider(); await Promise.all(['ia', 'strava'].map(k => kv.garderSecret(k, null))); etat = { ...INIT, pret: true }; abonnes.forEach(f => f()); }

/* ---- Lectures dérivées ---- */
export const fcMax = (e = etat) => e.profil?.fcMax ?? 180;
export const seuil = (e = etat) => estimerSeuil(e.profil ?? PROFIL, e.courses.filter(c => ecart(c.debut.slice(0, 10), aujourdhui()) <= 120));
export const genes = (e = etat) => genesActives(e.ressentis, e.souvenirs, aujourdhui());
export function contexte(l = lundi(aujourdhui()), e = etat): Contexte {
  return { profil: e.profil ?? PROFIL, seuil: seuil(e).seuil, volumeRef: reference(e.courses, aujourdhui()).volume, genes: genes(e), souvenirs: e.souvenirs, numero: Math.max(0, Math.round(ecart(e.depuis || l, l) / 7)) };
}
export const semaine = (l: string, e = etat) => Array.from({ length: 7 }, (_, i) => plus(l, i)).flatMap(d => e.seances.filter(s => s.date === d));
export { bornes };

/* ---- Écritures ---- */
/** Fin du questionnaire. Le planning arrive ensuite, quand l'IA l'a écrit. */
export function demarrer(profil: Profil) { maj({ profil, depuis: lundi(aujourdhui()) }); rapprocher(); }
/** Remplace les séances prévues entre deux dates, sans toucher à ce qui est fait ou passé. */
export function poserSeances(debut: string, fin: string, nouvelles: Seance[]) {
  const a = aujourdhui(); maj(e => { const garde = e.seances.filter(s => s.date < debut || s.date > fin || s.date < a || s.statut !== 'prevue'), pris = new Set(garde.map(s => s.date)); return { seances: [...garde, ...nouvelles.filter(s => s.date >= a && !pris.has(s.date))].sort((x, y) => x.date < y.date ? -1 : 1) }; });
}
export function remplacerJour(date: string, seances: Seance[]) { maj(e => ({ seances: [...e.seances.filter(s => s.date !== date), ...seances].sort((x, y) => x.date < y.date ? -1 : 1) })); }
export const changerSeance = (id: string, x: Partial<Seance>) => maj(e => ({ seances: e.seances.map(s => s.id === id ? { ...s, ...x } : s) }));
/* Ce que la personne demande s'applique tout de suite à toutes les séances à venir. */
const aVenir = (f: (s: Seance) => Seance) => { const a = aujourdhui(); maj(e => ({ seances: e.seances.map(s => s.statut === 'prevue' && s.date >= a ? f(s) : s) })); };
export function appliquerAllures(l: Intensite[] = INTENSITES) { const t = alluresDe(contexte()); aVenir(s => reglerAllures(s, t, l)); }
function rejouer(s: Souvenir) { if (s.type === 'regle') aVenir(x => avecRegles(x, etat.souvenirs)); if (s.allures) appliquerAllures(Object.keys(s.allures) as Intensite[]); }
export function ajouterSouvenir(s: Souvenir) { maj(e => ({ souvenirs: [...e.souvenirs.filter(x => x.id !== s.id), s] })); rejouer(s); }
export function oublier(id: string) { const s = etat.souvenirs.find(x => x.id === id); maj(e => ({ souvenirs: e.souvenirs.filter(x => x.id !== id) })); if (s) rejouer(s); return s; }
/** Ajoute une course lue sur une capture, ou complète celle du même jour si c'est la même. */
export function ajouterCourse(c: Course) {
  maj(e => { const d = cle(new Date(c.debut)), i = e.courses.findIndex(x => cle(new Date(x.debut)) === d && Math.abs(x.km - c.km) < .1 * c.km + .1); return { courses: i >= 0 ? e.courses.map((x, k) => k === i ? { ...c, ...Object.fromEntries(Object.entries(x).filter(([, v]) => v !== undefined)) } as Course : x) : [...e.courses, c].sort((a, b) => a.debut < b.debut ? 1 : -1) }; });
  rapprocher();
}
/** Relie les courses reçues au planning et prépare la question du ressenti. */
export function rapprocher() {
  if (!etat.depuis) return; const r = associer(etat.seances, etat.courses, etat.depuis); if (!r.nouvelles.length) return;
  const recent = plus(aujourdhui(), -2); maj(e => ({ seances: r.seances, aNoter: [...new Set([...e.aNoter, ...r.nouvelles.filter(id => r.seances.find(s => s.id === id)!.date >= recent)])] }));
}
export function noterRessenti(r: Ressenti) { maj(e => ({ ressentis: [...e.ressentis.filter(x => !r.seanceId || x.seanceId !== r.seanceId), r], aNoter: e.aNoter.filter(x => x !== r.seanceId) })); }
