import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { jourLong, lundi, periode, plus } from '@/logique/dates';
import { temps, virgule } from '@/logique/format';
import { phase, semainesAvant, volumeDepart } from '@/logique/moteur';
import { aujourdhui, contexte, useEtat } from '@/services/etat';
import { Bouton, Ligne, Liste, Onglet, Phrase, Segment, T } from '@/ui/base';
import { Barres, LigneSeance } from '@/ui/courbes';
import { ouvrir } from '@/ui/jour';
const PHASES: Record<string, string> = { Base: 'Du volume facile et une séance rapide', Développement: 'Le seuil s’allonge, la sortie longue aussi', Récup: 'Une semaine plus légère pour assimiler', Spécifique: 'Des blocs proches de l’allure de la course', Affûtage: 'Moins de kilomètres, de la fraîcheur', Course: 'Courte, légère, puis le grand jour' };
export default function Planning() {
  const e = useEtat(x => x), a = aujourdhui(), l0 = lundi(a), [d, setD] = useState(0), [v, setV] = useState<'sem' | 'cycle'>('sem'), l = plus(l0, d * 7), s = e.seances.filter(x => x.date >= l && x.date <= plus(l, 6)), p = e.profil!, reste = semainesAvant(p, l0);
  const faits = s.filter(x => x.statut === 'faite').reduce((t, x) => t + (e.courses.find(c => c.id === x.courseId)?.km ?? x.km), 0), prevus = s.filter(x => !x.libre).reduce((t, x) => t + x.km, 0);
  const c0 = contexte(), base = c0.volumeRef || volumeDepart(p), cycle = reste === null ? [] : Array.from({ length: reste + 1 }, (_, i) => { const L = plus(l0, i * 7), f = phase(p, L, c0.numero + i); return { l: `Semaine ${i + 1}`, c: `S${i + 1}`, v: Math.round(base * Math.min(1.35, 1.045 ** i) * f.facteur), phase: f.nom, prevu: i > 0, actif: i === 0 }; });
  const groupes = Object.keys(PHASES).flatMap(n => { const i = cycle.map((x, k) => x.phase === n ? k + 1 : 0).filter(Boolean); return i.length ? [{ n, t: i.length > 1 && i[i.length - 1] - i[0] === i.length - 1 ? `S${i[0]} à S${i[i.length - 1]}` : i.map(k => `S${k}`).join(', ') }] : []; });
  return <Onglet titre="Planning">{reste !== null && <Segment options={[['sem', 'Semaine'], ['cycle', 'Jusqu’à la course']]} valeur={v} onChange={setV} />}
    {v === 'sem' || reste === null ? <><View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginHorizontal: -8 }}><Bouton genre="nu" icone="retour" label="Semaine précédente" inactif={l <= lundi(e.depuis)} onPress={() => setD(d - 1)} /><View style={{ alignItems: 'center', flex: 1 }}><T v="titre">{periode(l)}</T><T v="detail" doux>{s.length ? `${virgule(prevus, 0)}\u00a0km prévus, ${virgule(faits)} faits` : 'Pas encore de planning'}</T></View><Bouton genre="nu" icone="suite" label="Semaine suivante" inactif={d >= 1} onPress={() => setD(d + 1)} /></View>
      {s.length ? <Liste>{s.map(x => <LigneSeance key={x.id} s={x} auj={x.date === a} onPress={() => ouvrir(x)} />)}</Liste> : <Phrase titre="On la construit dimanche">Je fais d’abord le bilan de cette semaine, puis je te propose la suivante.</Phrase>}
      <Liste><Ligne icone="planning" titre={d ? 'Préparer cette semaine' : 'Prochain planning'} detail="Dimanche à 18 h, à valider ensemble" onPress={() => router.push('/bilan')} /></Liste></>
      : <><Phrase titre={`${p.distance === 'Semi' ? 'Semi-marathon' : p.distance}${p.tempsVise ? ` en ${temps(p.tempsVise)}` : ''}`}>{`${jourLong(p.dateCourse!)}, dans ${cycle.length - 1 || 'moins d’une'} semaine${cycle.length > 2 ? 's' : ''}. Volumes indicatifs : je les ajuste chaque dimanche.`}</Phrase><Barres data={cycle} hauteur={200} /><Liste>{groupes.map(g => <Ligne key={g.n} titre={g.n} detail={PHASES[g.n]} droite={<T v="detail" doux>{g.t}</T>} />)}</Liste></>}
  </Onglet>;
}
