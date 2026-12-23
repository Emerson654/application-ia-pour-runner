import type { ReactNode } from 'react';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { seuilDepuis, KM_COURSE } from '@/logique/allures';
import { allure, chrono } from '@/logique/format';
import { possibles } from '@/logique/exercices';
import type { Profil } from '@/logique/types';
import { Avis, Choix, Compteur, Ligne, Liste, Phrase, Puces, Section, T, toc } from './base';
import { Champ, ecrireJour, lireChrono, lireJour } from './champ';
import { COMPLETE, Inventaire, MAISON, Salle } from './salle';
import { useC } from './theme';
type Q = { p: Profil; maj: (x: Partial<Profil>) => void };
export function Objectif({ p, maj }: Q) {
  const [d, setD] = useState(ecrireJour(p.dateCourse)), [t, setT] = useState(p.tempsVise ? chrono(p.tempsVise) : '');
  return <><View accessibilityRole="radiogroup" style={{ gap: 10 }}>{([['course', 'objectif', 'Préparer une course', 'Une date, une distance'], ['progresser', 'donnees', 'Progresser', 'Plus vite ou plus loin, sans date'], ['rythme', 'aujourdhui', 'Garder le rythme', 'Courir régulièrement, rester en forme'], ['reprendre', 'repos', 'Reprendre en douceur', 'Après une pause ou une blessure']] as const).map(([k, i, a, b]) => <Choix key={k} icone={i} titre={a} detail={b} actif={p.objectif === k} onPress={() => maj({ objectif: k })} />)}</View>
    {p.objectif === 'course' && <Section titre="Quelle course ?"><Puces options={['5 km', '10 km', 'Semi', 'Marathon', 'Trail'] as const} valeur={p.distance} onChange={x => maj({ distance: x })} /><Champ label="Date" placeholder="11/04/2027" keyboardType="numbers-and-punctuation" value={d} onChangeText={x => { setD(x); maj({ dateCourse: lireJour(x) }); }} aide={d && !lireJour(d) ? 'Écris la date comme ceci : 11/04/2027' : undefined} /><Champ label="Temps visé, si tu en as un" placeholder={p.distance === '5 km' ? '25:00' : '1:50:00'} keyboardType="numbers-and-punctuation" value={t} onChangeText={x => { setT(x); maj({ tempsVise: lireChrono(x) }); }} /></Section>}</>;
}
const J = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'], JL = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
export function Dispos({ p, maj }: Q) {
  const c = useC(); return <><View style={{ flexDirection: 'row', gap: 5 }}>{J.map((x, i) => { const on = p.jours.includes(i); return <Pressable key={x} accessibilityRole="checkbox" accessibilityLabel={JL[i]} accessibilityState={{ checked: on }} onPress={() => { toc(); const n = on ? p.jours.filter(y => y !== i) : [...p.jours, i].sort(); if (n.length) maj({ jours: n, jourLong: p.jourLong !== null && !n.includes(p.jourLong) ? null : p.jourLong }); }} style={{ flex: 1, minHeight: 60, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? c.encre : c.surface }}><T maxFontSizeMultiplier={1.15} v="detail" couleur={on ? c.fond : c.encre} style={{ fontWeight: on ? '600' : '400' }}>{x}</T></Pressable>; })}</View>
    <Liste><Ligne icone="duree" titre="En semaine" detail="Durée maximum" droite={<Compteur label="durée" valeur={p.minutesMax} min={20} max={120} pas={5} unite="min" onChange={x => maj({ minutesMax: x })} />} /></Liste>
    <Section titre="Ta sortie longue"><Puces options={['Samedi', 'Dimanche', 'Peu importe'].filter(x => x === 'Peu importe' || p.jours.includes(x === 'Samedi' ? 5 : 6))} valeur={p.jourLong === 5 ? 'Samedi' : p.jourLong === 6 ? 'Dimanche' : 'Peu importe'} onChange={x => maj({ jourLong: x === 'Samedi' ? 5 : x === 'Dimanche' ? 6 : null })} /></Section></>;
}
export function Sensations({ p, maj }: Q) {
  return <><View accessibilityRole="radiogroup" style={{ gap: 10 }}>{([['frais', 1, 'Frais', 'Finir chaque séance avec de la réserve'], ['regulier', 3, 'Régulier', 'Deux séances exigeantes, le reste facile'], ['pousse', 5, 'Poussé', 'Progresser vite, accepter la fatigue']] as const).map(([k, n, a, b]) => <Choix key={k} pente={n} titre={a} detail={b} actif={p.sensation === k} onPress={() => maj({ sensation: k })} />)}</View>
    <Section titre="Course ou renfo ?"><Puces options={['Surtout la course', 'Équilibré', 'Course seulement']} valeur={p.partCourse >= 95 ? 'Course seulement' : p.partCourse >= 75 ? 'Surtout la course' : 'Équilibré'} onChange={x => maj({ partCourse: x === 'Course seulement' ? 100 : x === 'Équilibré' ? 60 : 80 })} /><T v="detail" doux>{p.partCourse >= 95 ? 'Aucune séance de renfo.' : p.partCourse >= 75 ? 'Un renfo par semaine, pour protéger tes jambes.' : 'Deux renfos par semaine si tes jours le permettent.'}</T></Section></>;
}
export function Materiel({ p, maj, sansLieu }: Q & { sansLieu?: boolean }) {
  return <>{!sansLieu && <Puces options={['Maison', 'Salle de sport', 'Sans matériel']} valeur={p.lieu} onChange={x => maj({ lieu: x, equip: x === 'Salle de sport' ? COMPLETE : x === 'Maison' ? MAISON : {} })} />}<Salle equip={p.equip} />{sansLieu && <Phrase titre={`${possibles(p.equip).length} exercices possibles`}>Le coach n’utilise que ce qui est ici. Ajoute une pièce, elle apparaît dans la salle.</Phrase>}<Inventaire equip={p.equip} onChange={equip => maj({ equip })} /></>;
}
export function Corps({ p, maj, historique }: Q & { historique?: ReactNode }) {
  const [d, setD] = useState<'5 km' | '10 km' | 'Semi'>('10 km'), [t, setT] = useState(''), s = lireChrono(t), seuil = s ? Math.round(seuilDepuis(KM_COURSE[d], s)) : undefined, bon = !!seuil && seuil >= 170 && seuil <= 600;
  const poser = (x: typeof d, v: string) => { const q = lireChrono(v), n = q ? Math.round(seuilDepuis(KM_COURSE[x], q)) : undefined; maj({ seuil: n && n >= 170 && n <= 600 ? n : undefined }); };
  return <>{historique ?? <Section titre="Tu cours par semaine"><Puces options={['Moins de 20 km', '20 à 40 km', 'Plus de 40 km']} valeur={{ moins20: 'Moins de 20 km', '20a40': '20 à 40 km', plus40: 'Plus de 40 km' }[p.volume]} onChange={x => maj({ volume: x.startsWith('Moins') ? 'moins20' : x.startsWith('Plus') ? 'plus40' : '20a40' })} /></Section>}
    <Section titre="Un temps récent, si tu en as un"><Puces options={['5 km', '10 km', 'Semi'] as const} valeur={d} onChange={x => { setD(x); poser(x, t); }} /><Champ label="Temps" placeholder={d === '5 km' ? '25:00' : d === '10 km' ? '52:00' : '1:55:00'} keyboardType="numbers-and-punctuation" value={t} onChangeText={x => { setT(x); poser(d, x); }} aide={bon ? `Je calerai tes séances sur un seuil à ${allure(seuil!)} /km.` : t && !bon ? 'Écris le temps comme ceci : 52:00' : 'Sinon, j’estime tes allures d’après tes courses.'} /></Section>
    <Section titre="Blessure dans l’année"><Puces options={['Aucune', 'Genou', 'Mollet', 'Tendon', 'Hanche', 'Pied', 'Dos']} valeur={p.blessures.length ? p.blessures : ['Aucune']} onChange={x => maj({ blessures: x === 'Aucune' ? [] : p.blessures.includes(x) ? p.blessures.filter(y => y !== x) : [...p.blessures, x] })} /></Section>
    {p.blessures.length > 0 && <Avis titre="C’est noté">J’en tiens compte dans le renfo et les conseils. Demande l’avis d’un professionnel si tu as encore mal.</Avis>}</>;
}
