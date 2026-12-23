import * as Images from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, TextInput, View } from 'react-native';
import { jourLong, plus } from '@/logique/dates';
import type { CleSante } from '@/logique/types';
import { lireCapture } from '@/services/coach';
import { aujourdhui, maj, useEtat } from '@/services/etat';
import { Avis, Bouton, Lien, Ligne, Liste, Page, Phrase, T } from '@/ui/base';
import { Icone } from '@/ui/icones';
import { TITRE, useC } from '@/ui/theme';
import { MESURES } from './(tabs)/sante';
interface L { cle: CleSante; t: string; sur: boolean }
const LIMITES: Record<CleSante, [number, number]> = { repos: [25, 140], vfc: [3, 300], sommeil: [.5, 20], poids: [30, 250], vo2: [10, 95], graisse: [2, 70] };
export default function Capture() {
  const c = useC(), modele = useEtat(e => e.modele), [img, setImg] = useState<string | null>(null), [l, setL] = useState<L[] | null>(null), [date, setDate] = useState(aujourdhui()), [charge, setCharge] = useState(false), [err, setErr] = useState('');
  const num = (t: string) => Number(t.replace(',', '.')), bon = (x: L) => { const v = num(x.t), [a, b] = LIMITES[x.cle]; return x.t.trim() !== '' && v >= a && v <= b; }, ch = (i: number, x: Partial<L>) => setL(l!.map((y, k) => k === i ? { ...y, ...x } : y));
  const choisir = async () => { const r = await Images.launchImageLibraryAsync({ mediaTypes: ['images'], quality: .8, base64: true }); const a = !r.canceled && r.assets[0]; if (!a || !a.base64) return; setImg(a.uri); setL(null); setErr(''); setCharge(true); try { const x = await lireCapture(a.base64, a.mimeType ?? 'image/jpeg'); if (x.date) setDate(x.date); setL(x.valeurs.map(v => ({ cle: v.cle, t: String(v.valeur).replace('.', ','), sur: v.sur }))); if (!x.valeurs.length) setErr('Je n’ai trouvé aucune mesure sur cette image. Essaie avec une capture plus nette, ou écris la valeur au coach.'); } catch (e) { setErr(e instanceof Error ? e.message : 'Lecture impossible.'); } setCharge(false); };
  const garder = () => { maj(e => { const s = { ...e.sante }; for (const x of l!) s[x.cle] = [...s[x.cle].filter(m => m.date !== date), { date, v: num(x.t), source: 'Capture' }].sort((a, b) => a.date < b.date ? -1 : 1); return { sante: s }; }); router.dismissTo('/sante'); };
  if (!modele) return <Page titre="Capture"><Phrase titre="Il me manque une clé">Pour lire une image, j’utilise Gemini. Ajoute la clé dans Réglages.</Phrase><Bouton genre="principal" pleine titre="Ajouter la clé Gemini" onPress={() => router.replace('/cles')} /></Page>;
  return <Page titre="Capture" pied={l?.length ? <Bouton genre="principal" pleine titre="Ajouter à mes données" inactif={l.some(x => !x.sur || !bon(x))} onPress={garder} /> : <Bouton genre="principal" pleine icone="photo" titre={img ? 'Choisir une autre image' : 'Choisir une image'} attente={charge} onPress={() => void choisir()} />}>
    {img ? <View style={{ backgroundColor: c.cielClair, borderRadius: 22, height: 220, alignItems: 'center', overflow: 'hidden', paddingTop: 16 }}><Image accessibilityLabel="Ta capture" source={{ uri: img }} resizeMode="cover" style={{ width: 200, height: 260, borderTopLeftRadius: 22, borderTopRightRadius: 22 }} /></View> : <Phrase titre="Montre-moi ta balance ou ta montre">Prends une capture d’écran de l’app concernée. Je lis le poids, le cœur au repos, la variabilité, le sommeil, la VO₂ max et la masse grasse.</Phrase>}
    {charge && <T doux>Je lis l’image…</T>}{!!err && <Avis ton="attention" titre="Rien à ajouter">{err}</Avis>}
    {!!l?.length && <><Phrase titre="Voici ce que j’ai lu">Vérifie avant d’ajouter. Je peux me tromper sur une image floue.</Phrase><Liste>{l.map((x, i) => <View key={i} style={{ minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingHorizontal: 16 }}><View style={{ flex: 1 }}><T v="fort">{MESURES[x.cle].court}</T>{!bon(x) ? <T v="detail" couleur={c.attention}>Valeur à corriger</T> : !x.sur && <T v="detail" couleur={c.attention}>Peu lisible</T>}</View><TextInput accessibilityLabel={MESURES[x.cle].nom} value={x.t} onChangeText={t => ch(i, { t, sur: true })} keyboardType="decimal-pad" style={{ width: 68, height: 44, borderRadius: 10, backgroundColor: c.surfaceHaute, color: c.encre, textAlign: 'center', fontFamily: TITRE, fontSize: 17 }} /><T v="detail" doux>{MESURES[x.cle].unite}</T>{x.sur && bon(x) ? <Icone nom="valide" couleur={c.bien} /> : <Bouton genre="haut" titre="Confirmer" inactif={!bon(x)} onPress={() => ch(i, { sur: true })} />}</View>)}</Liste>
      <Liste><Ligne icone="planning" titre={jourLong(date)} detail="Date de la mesure" droite={<View style={{ flexDirection: 'row' }}><Bouton genre="nu" icone="retour" label="Jour précédent" onPress={() => setDate(plus(date, -1))} /><Bouton genre="nu" icone="suite" label="Jour suivant" inactif={date >= aujourdhui()} onPress={() => setDate(plus(date, 1))} /></View>} /></Liste><Lien titre="Choisir une autre image" onPress={() => void choisir()} /></>}</Page>;
}
