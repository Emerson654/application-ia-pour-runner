import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { ecart, jourLong, lundi, periode, plus } from '@/logique/dates';
import { temps, virgule } from '@/logique/format';
import { aujourdhui, useEtat } from '@/services/etat';
import { Bouton, Ligne, Liste, Onglet, Phrase, Segment, T } from '@/ui/base';
import { Barres, LigneSeance } from '@/ui/courbes';
import { ouvrir } from '@/ui/jour';
export default function Planning() {
  const e = useEtat(x => x), a = aujourdhui(), l0 = lundi(a), [d, setD] = useState(0), [v, setV] = useState<'sem' | 'cycle'>('sem'), l = plus(l0, d * 7), s = e.seances.filter(x => x.date >= l && x.date <= plus(l, 6)), p = e.profil!, prevues = p.objectif === 'course' && p.dateCourse && p.dateCourse >= a ? (e.plan?.cycle ?? []).filter(x => x.lundi >= l0) : [], course = prevues.length > 1;
  const faits = s.filter(x => x.statut === 'faite').reduce((t, x) => t + (e.courses.find(c => c.id === x.courseId)?.km ?? x.km), 0), prevus = s.filter(x => !x.libre).reduce((t, x) => t + x.km, 0);
  const cycle = prevues.map((x, i) => ({ l: `Semaine ${i + 1}`, c: `S${i + 1}`, v: x.km, phase: x.phase, prevu: i > 0, actif: i === 0 })), semaines = Math.max(0, Math.floor(ecart(l0, p.dateCourse ?? l0) / 7));
  // Les semaines d'affilée qui portent le même nom forment une période.
  const groupes = cycle.reduce<{ n: string; de: number; a: number; km: number }[]>((g, x, i) => { const d = g[g.length - 1]; if (d?.n === x.phase) { d.a = i + 1; d.km += x.v; } else g.push({ n: x.phase, de: i + 1, a: i + 1, km: x.v }); return g; }, []);
  return <Onglet titre="Planning">{course && <Segment options={[['sem', 'Semaine'], ['cycle', 'Jusqu’à la course']]} valeur={v} onChange={setV} />}
    {v === 'sem' || !course ? <><View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginHorizontal: -8 }}><Bouton genre="nu" icone="retour" label="Semaine précédente" inactif={l <= lundi(e.depuis)} onPress={() => setD(d - 1)} /><View style={{ alignItems: 'center', flex: 1 }}><T v="titre">{periode(l)}</T><T v="detail" doux>{s.length ? `${virgule(prevus, 0)}\u00a0km prévus, ${virgule(faits)} faits` : 'Pas de planning'}</T></View><Bouton genre="nu" icone="suite" label="Semaine suivante" inactif={d >= 1} onPress={() => setD(d + 1)} /></View>
      {s.length ? <Liste>{s.map(x => <LigneSeance key={x.id} s={x} auj={x.date === a} onPress={() => ouvrir(x)} />)}</Liste> : !e.modele ? <><Phrase titre="Ton coach n’est pas branché">C’est lui qui écrit ton planning, d’après tes réponses et tes courses.</Phrase><Bouton genre="principal" pleine titre="Brancher le coach" onPress={() => router.push('/cles')} /></> : d ? <Phrase titre="Je l’écris dimanche">Je fais d’abord le bilan de cette semaine, puis je te propose la suivante.</Phrase> : <Phrase titre={e.echec && !e.travail ? 'Elle n’est pas encore écrite' : 'Elle arrive'}>{e.echec && !e.travail ? `${e.echec} Tu peux relancer depuis Aujourd’hui.` : 'Je suis en train de l’écrire. Retrouve-la dans Aujourd’hui.'}</Phrase>}
      {!!e.plan && !!e.modele && <Liste><Ligne icone="planning" titre={d ? 'Préparer cette semaine' : 'Prochain planning'} detail="Dimanche à 18 h, à valider ensemble" onPress={() => router.push('/bilan')} /></Liste>}</>
      : <><Phrase titre={`${p.distance === 'Semi' ? 'Semi-marathon' : p.distance}${p.tempsVise ? ` en ${temps(p.tempsVise)}` : ''}`}>{`${jourLong(p.dateCourse!)}, dans ${semaines || 'moins d’une'} semaine${semaines > 1 ? 's' : ''}. C’est mon idée de départ : je l’ajuste chaque dimanche.`}</Phrase><Barres data={cycle} hauteur={200} /><Liste>{groupes.map(g => <Ligne key={g.de} titre={g.n} detail={`Environ ${Math.round(g.km / (g.a - g.de + 1))}\u00a0km par semaine`} droite={<T v="detail" doux>{g.a > g.de ? `S${g.de} à S${g.a}` : `S${g.de}`}</T>} />)}</Liste></>}
  </Onglet>;
}
