import { useSyncExternalStore } from 'react';
import { bornes, estimerSeuil } from '@/logique/allures';
import { reference } from '@/logique/charge';
import { cle, ecart, lundi, plus } from '@/logique/dates';
import { avecRegles, creerSeance, genererSemaine, verifierSemaine, type Contexte } from '@/logique/moteur';
import { associer, genesActives } from '@/logique/suivi';
import type { Autre, Bilan, Course, Message, Profil, Ressenti, Sante, Seance, Sensation, Souvenir } from '@/logique/types';
import * as kv from './kv';

export interface Etat {
  pret: boolean; profil: Profil | null; depuis: string; seances: Seance[]; courses: Course[]; ressentis: Ressenti[]; sante: Sante;
  souvenirs: Souvenir[]; messages: Message[]; bilans: Bilan[]; portrait: { texte: string; le: string; courses: number } | null;
  santeActive: boolean; santeLe: string | null; aNoter: string[]; archiveLe: string | null; autres: Autre[]; modele: string | null; rappels: { seance: boolean; ressenti: boolean; bilan: boolean };
}
export const PROFIL: Profil = { objectif: 'rythme', distance: '10 km', jours: [1, 3, 6], minutesMax: 50, jourLong: 6, sensation: 'regulier', partCourse: 80, equip: {}, lieu: 'Sans matériel', volume: '20a40', blessures: [] };
const VIDE: Sante = { repos: [], vfc: [], sommeil: [], poids: [], vo2: [], graisse: [] };
const INIT: Etat = { pret: false, profil: null, depuis: '', seances: [], courses: [], ressentis: [], sante: VIDE, souvenirs: [], messages: [], bilans: [], portrait: null, santeActive: false, santeLe: null, aNoter: [], archiveLe: null, autres: [], modele: null, rappels: { seance: true, ressenti: true, bilan: true } };
let etat: Etat = INIT; const abonnes = new Set<() => void>();
const CLES = Object.keys(INIT).filter(k => k !== 'pret') as (keyof Etat)[];
export const aujourdhui = () => cle(new Date());
export const lire = () => etat;
export function charger() {
  if (etat.pret) return; const e = { ...INIT } as Etat;
  for (const k of CLES) { try { const v = kv.lire('foulee:' + k); if (v !== null) (e as unknown as Record<string, unknown>)[k] = JSON.parse(v); } catch { /* valeur illisible : on repart de la valeur par défaut */ } }
  e.sante = { ...VIDE, ...e.sante }; e.pret = true; etat = e; abonnes.forEach(f => f());
}
export function maj(x: Partial<Etat> | ((e: Etat) => Partial<Etat>)) {
  const d = typeof x === 'function' ? x(etat) : x; etat = { ...etat, ...d };
  for (const k of Object.keys(d) as (keyof Etat)[]) if (k !== 'pret') kv.ecrire('foulee:' + k, JSON.stringify(etat[k]));
  abonnes.forEach(f => f());
}
const abonner = (f: () => void) => { abonnes.add(f); return () => { abonnes.delete(f); }; };
export const useEtat = <T,>(f: (e: Etat) => T): T => { const e = useSyncExternalStore(abonner, lire, lire); return f(e); };
export async function toutEffacer() { await kv.vider(); await Promise.all(['gemini', 'strava'].map(k => kv.garderSecret(k, null))); etat = { ...INIT, pret: true }; abonnes.forEach(f => f()); }

/* ---- Lectures dérivées ---- */
export const fcMax = (e = etat) => e.profil?.fcMax ?? 180;
export const seuil = (e = etat) => estimerSeuil(e.profil ?? PROFIL, e.courses.filter(c => ecart(c.debut.slice(0, 10), aujourdhui()) <= 120));
export const genes = (e = etat) => genesActives(e.ressentis, e.souvenirs, aujourdhui());
export function contexte(sensation?: Sensation, l = lundi(aujourdhui()), e = etat): Contexte {
  const profil = e.profil ?? PROFIL, ref = reference(e.courses, aujourdhui());
  return { profil, seuil: seuil(e).seuil, volumeRef: ref.volume, longueRef: ref.longue, genes: genes(e), souvenirs: e.souvenirs, sensation: sensation ?? profil.sensation, numero: Math.max(0, Math.round(ecart(e.depuis || l, l) / 7)) };
}
export const semaine = (l: string, e = etat) => Array.from({ length: 7 }, (_, i) => plus(l, i)).flatMap(d => e.seances.filter(s => s.date === d));
export { bornes };

/* ---- Écritures ---- */
export function demarrer(profil: Profil) {
  const a = aujourdhui(), l = lundi(a); maj({ profil, depuis: l }); const c = contexte(profil.sensation, l);
  // La première semaine commence aujourd'hui : on ne montre pas de séances déjà passées.
  const s = genererSemaine(l, c).filter(x => x.date >= a); maj({ seances: s }); rapprocher();
}
/** Remplace les séances prévues d'une semaine, sans toucher à ce qui est fait ou passé. */
export function poserSemaine(l: string, nouvelles: Seance[]) {
  const a = aujourdhui(); maj(e => { const fin = plus(l, 6), garde = e.seances.filter(s => s.date < l || s.date > fin || s.date < a || s.statut !== 'prevue'), pris = new Set(garde.map(s => s.date)); return { seances: [...garde, ...nouvelles.filter(s => s.date >= a && !pris.has(s.date))].sort((x, y) => x.date < y.date ? -1 : 1) }; });
}
export function remplacerJour(date: string, seances: Seance[]) { maj(e => ({ seances: [...e.seances.filter(s => s.date !== date), ...seances].sort((x, y) => x.date < y.date ? -1 : 1) })); }
export const changerSeance = (id: string, x: Partial<Seance>) => maj(e => ({ seances: e.seances.map(s => s.id === id ? { ...s, ...x } : s) }));
/** Réapplique la mémoire (exercices demandés, muscles) aux séances à venir. */
export function rejouerMemoire() {
  const c = contexte(), a = aujourdhui();
  maj(e => ({ seances: e.seances.map(s => { if (s.statut !== 'prevue' || s.date < a) return s; if (s.type === 'renfo') { const n = genererRenfo(s, c); return { ...n, id: s.id, change: s.change }; } return avecRegles(s, e.souvenirs); }) }));
}
const genererRenfo = (s: Seance, c: Contexte) => creerSeance(s.date, 'renfo', s.min, c);
export function ajouterSouvenir(s: Souvenir) { maj(e => ({ souvenirs: [...e.souvenirs.filter(x => x.id !== s.id), s] })); if (s.type === 'regle' || s.type === 'muscle') rejouerMemoire(); }
export function oublier(id: string) { const s = etat.souvenirs.find(x => x.id === id); maj(e => ({ souvenirs: e.souvenirs.filter(x => x.id !== id) })); if (s?.type === 'regle' || s?.type === 'muscle') rejouerMemoire(); return s; }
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
export function planSur(l: string, sensation: Sensation) { const c = contexte(sensation, l); return verifierSemaine(genererSemaine(l, c), c).seances; }
