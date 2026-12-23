import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { bornes } from '@/logique/allures';
import { parAnnee } from '@/logique/archive';
import { parSemaine, records, zonesCumul } from '@/logique/charge';
import { cle as cleJour, ecart, jourCourt, jourLong, plus } from '@/logique/dates';
import { allure, chrono, minuscule, virgule } from '@/logique/format';
import { aujourdhui, fcMax, useEtat } from '@/services/etat';
import { Bouton, Carte, Lien, Ligne, Liste, Onglet, Phrase, Section, Segment, T } from '@/ui/base';
import { Barres, Courbe, Zones } from '@/ui/courbes';
import { Marque } from '@/ui/icones';
import { forme8 } from '@/ui/jour';
import { TITRE, useC } from '@/ui/theme';
function Donnee({ titre, phrase, table, children }: { titre: string; phrase: string; table?: string[][]; children: ReactNode }) { const c = useC(), [t, setT] = useState(false); return <Carte style={{ gap: 14 }}><View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}><View style={{ flex: 1, gap: 4 }}><T v="titre">{titre}</T><T v="detail" doux>{phrase}</T></View>{table && <Lien titre={t ? 'Graphique' : 'Valeurs'} onPress={() => setT(!t)} style={{ alignSelf: 'flex-start' }} />}</View>{t && table ? <View>{table.map((r, i) => <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9, borderTopWidth: 1, borderColor: c.trait }}>{r.map((x, j) => <T key={j} v="detail" doux={!j} style={{ flex: 1, textAlign: j ? 'right' : 'left' }}>{x}</T>)}</View>)}</View> : children}</Carte>; }
export default function Donnees() {
  const e = useEtat(x => x), a = aujourdhui(), [p, setP] = useState<'4' | '8' | 'tout'>('8'), n = p === '4' ? 4 : 8;
  if (!e.courses.length) return <Onglet titre="Données"><View style={{ alignItems: 'center', gap: 14, paddingVertical: 32 }}><Marque taille={88} /><Phrase titre="Aucune course pour l’instant" /><T doux style={{ textAlign: 'center' }}>Importe tout ton historique Strava, ou relie Apple Santé. Tes statistiques apparaîtront ici.</T><Bouton genre="principal" titre="Importer mon historique" onPress={() => router.push('/historique')} /></View></Onglet>;
  const h = parSemaine(e.courses, a, n + 1), pleines = h.slice(0, n), der = pleines[n - 1], b = bornes(fcMax(e)), f = forme8(e), an = parAnnee(e.courses), tot = an.reduce((x, y) => ({ km: x.km + y.km, n: x.n + y.n }), { km: 0, n: 0 }), z = zonesCumul(e.courses, plus(a, -28)), zt = z.reduce((x, y) => x + y, 0), rec = records(e.courses);
  const facile = h.flatMap(w => { const c = e.courses.filter(x => { const d = ecart(w.lundi, cleJour(new Date(x.debut))); return d >= 0 && d < 7 && !!x.fc && x.fc >= b[1] - 4 && x.fc < b[2] + 3; }), km = c.reduce((s, x) => s + x.km, 0); return km ? [{ l: jourCourt(w.lundi), v: c.reduce((s, x) => s + x.min * 60, 0) / km }] : []; }), gain = facile.length > 2 ? facile[0].v - facile[facile.length - 1].v : 0;
  const pts = f.points.filter((_, i) => (56 - i) % 7 === 0).slice(-n), charge = pts.map(x => ({ l: jourCourt(x.date), v: x.forme })), fatigue = pts.map(x => ({ l: jourCourt(x.date), v: x.fatigue })), ent = (v: number) => String(Math.round(v)), haut = charge.length > 1 ? charge[charge.length - 1].v - charge[0].v : 0;
  return <Onglet titre="Données"><Segment options={[['4', '4 semaines'], ['8', '8 semaines'], ['tout', 'Tout']]} valeur={p} onChange={setP} />
    {p === 'tout' ? <><Donnee titre={`${Math.round(tot.km).toLocaleString('fr-FR')} km en ${tot.n.toLocaleString('fr-FR')} courses`} phrase={`Depuis le ${minuscule(jourLong(e.courses[e.courses.length - 1].debut.slice(0, 10)))} ${e.courses[e.courses.length - 1].debut.slice(0, 4)}. Distance par an.`} table={an.map(y => [y.annee, `${y.n} courses`, `${y.km} km`])}><Barres data={an.map(y => ({ l: y.annee, v: y.km, actif: y.km === Math.max(...an.map(q => q.km)) }))} hauteur={200} /></Donnee>{e.portrait && <Section titre="Ton portrait de coureur"><T doux>{e.portrait.texte}</T><T v="note" doux>Écrit par une IA d’après {e.portrait.courses} courses.</T></Section>}<Liste><Ligne icone="distance" titre="Historique" detail={e.archiveLe ? 'Mettre à jour l’archive Strava' : 'Importer l’archive Strava'} onPress={() => router.push('/historique')} /></Liste></> : <>
      {facile.length > 2 && <Donnee titre={gain > 5 ? 'Tu cours plus vite sans forcer' : gain < -5 ? 'Tes footings sont un peu plus lents' : 'Ton endurance est stable'} phrase="Allure en zone 2, en min/km. Plus bas, c’est mieux." table={facile.map(d => [d.l, `${allure(d.v)} /km`])}><Courbe data={facile} unite="/km" format={allure} /></Donnee>}
      <Donnee titre={der.km ? `${virgule(der.km)} km la semaine dernière` : 'Pas de course la semaine dernière'} phrase="Distance par semaine, en km." table={h.map(d => [jourCourt(d.lundi), `${virgule(d.km)} km`])}><Barres data={h.map((d, i) => ({ l: jourCourt(d.lundi), c: `${+d.lundi.slice(8)}/${+d.lundi.slice(5, 7)}`, v: d.km, prevu: i === n, actif: i === n - 1 }))} /></Donnee>
      {zt > 0 && <Donnee titre={`${Math.round((z[0] + z[1]) / zt * 100)} % du temps en endurance`} phrase="Temps par zone cardiaque sur 4 semaines."><Zones minutes={z} /></Donnee>}
      <Donnee titre={haut > 1 ? 'Ta forme monte' : haut < -1 ? 'Ta forme redescend un peu' : 'Ta forme est stable'} phrase="Charge moyenne sur 6 semaines et sur 7 jours." table={charge.map((d, i) => [d.l, ent(d.v), ent(fatigue[i].v)])}><Courbe data={charge} serie2={fatigue} noms={['Forme', 'Fatigue']} format={ent} /></Donnee></>}
    {rec.length > 0 && <Section titre="Records"><Liste>{rec.map(r => <Ligne key={r.nom} titre={r.nom} detail={`${jourLong(r.date)} ${r.date.slice(0, 4)}`} droite={<T style={{ fontFamily: TITRE, fontSize: 22 }}>{chrono(r.sec)}</T>} />)}</Liste></Section>}
  </Onglet>;
}
