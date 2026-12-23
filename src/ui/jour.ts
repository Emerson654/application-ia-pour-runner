import { router } from 'expo-router';
import { courbeForme } from '@/logique/charge';
import { plus } from '@/logique/dates';
import type { Seance } from '@/logique/types';
import { aujourdhui, type Etat } from '@/services/etat';
export const ouvrir = (s: Seance) => router.push({ pathname: '/seance/[id]', params: { id: s.id } });
/** Un point par semaine sur huit semaines, puis dix jours prévus. */
export function forme8(e: Etat) { const p = courbeForme(e.courses, e.seances, e.ressentis, aujourdhui(), 56, 10), f = p.map(x => x.forme); return { passe: Array.from({ length: 9 }, (_, i) => f[i * 7]), prevu: [f[61], f[66]], points: p.slice(0, 57) }; }
/** La semaine dont on fait le bilan : celle en cours, ou la précédente en début de semaine si elle n'est pas validée. */
export function semaineDuBilan(e: Etat, l: string, jour: number) { const prec = plus(l, -7), b = e.bilans.find(x => x.semaine === prec); return jour <= 1 && prec >= e.depuis && e.depuis && b?.etat !== 'valide' ? prec : l; }
