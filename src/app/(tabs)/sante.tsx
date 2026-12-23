import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, Platform, Pressable, RefreshControl, View } from 'react-native';
import { jourCourt, plus } from '@/logique/dates';
import { duree, virgule } from '@/logique/format';
import type { CleSante, Mesure } from '@/logique/types';
import { aujourdhui, useEtat } from '@/services/etat';
import { autoriser, disponible, synchroniser } from '@/services/sante';
import { Avis, Bouton, Carte, Onglet, Phrase, T, toc } from '@/ui/base';
import { Courbe } from '@/ui/courbes';
import { Icone, Marque, type NomIcone } from '@/ui/icones';
import { TITRE5, useC } from '@/ui/theme';
export const MESURES: Record<CleSante, { nom: string; court: string; icone: NomIcone; unite: string; bon: 1 | -1 | 0 }> = { repos: { nom: 'Fréquence au repos', court: 'Cœur au repos', icone: 'sante', unite: 'bpm', bon: -1 }, vfc: { nom: 'Variabilité cardiaque', court: 'Variabilité', icone: 'donnees', unite: 'ms', bon: 1 }, sommeil: { nom: 'Sommeil', court: 'Sommeil', icone: 'sommeil', unite: 'h', bon: 1 }, poids: { nom: 'Poids', court: 'Poids', icone: 'poids', unite: 'kg', bon: 0 }, vo2: { nom: 'VO₂ max estimée', court: 'VO₂ max', icone: 'allure', unite: '', bon: 1 }, graisse: { nom: 'Masse grasse', court: 'Masse grasse', icone: 'poids', unite: '%', bon: 0 } };
const montrer = (k: CleSante, v: number) => k === 'sommeil' ? duree(v * 60) : virgule(v, k === 'repos' || k === 'vfc' ? 0 : 1);
function lecture(k: CleSante, m: Mesure[]): { bande?: [number, number]; phrase: string } {
  const v = m.map(x => x.v), d = v[v.length - 1]; if (v.length < 8) return { phrase: 'Encore quelques jours et je connaîtrai ta zone habituelle.' };
  const b = v.slice(-60), moy = b.reduce((x, y) => x + y, 0) / b.length, et = Math.sqrt(b.reduce((x, y) => x + (y - moy) ** 2, 0) / b.length), e = Math.max(et * 1.4, moy * .015), bande: [number, number] = [moy - e, moy + e], sens = d > bande[1] ? 1 : d < bande[0] ? -1 : 0;
  if (!sens) return { bande, phrase: 'Stable et dans ta zone habituelle.' }; const bon = MESURES[k].bon;
  return { bande, phrase: `${sens > 0 ? 'Au-dessus' : 'En dessous'} de ta zone habituelle.${bon ? bon === sens ? ' Plutôt bon signe.' : ' À surveiller quelques jours, sans t’inquiéter.' : ''}` };
}
export default function Sante() {
  const c = useC(), e = useEtat(x => x), [k, setK] = useState<CleSante>('repos'), [charge, setCharge] = useState(false), [err, setErr] = useState(''), dep = plus(aujourdhui(), -30);
  const presentes = (Object.keys(MESURES) as CleSante[]).filter(x => e.sante[x].length), cle = presentes.includes(k) ? k : presentes[0], m = cle && MESURES[cle], tout = cle ? e.sante[cle] : [], mois = tout.filter(x => x.date >= dep), data = (mois.length > 1 ? mois : tout.slice(-12)).map(x => ({ l: jourCourt(x.date), v: x.v })), lu = cle && lecture(cle, tout);
  const sync = async (f: () => Promise<unknown>) => { setCharge(true); setErr(''); try { await f(); } catch { setErr('Apple Santé n’a pas répondu. Réessaie dans un instant.'); } setCharge(false); }, relier = () => sync(async () => { await autoriser(); await synchroniser(); });
  return <Onglet titre="Santé" rafraichir={e.santeActive ? <RefreshControl refreshing={charge} tintColor={c.encre} onRefresh={() => void sync(synchroniser)} /> : undefined}>
    {!!err && <Avis ton="attention" titre="Synchronisation impossible">{err}</Avis>}
    {!cle || !m || !lu ? <View style={{ alignItems: 'center', gap: 14, paddingVertical: 32 }}><Marque taille={88} /><Phrase titre="Tes courbes commencent ici" /><T doux style={{ textAlign: 'center' }}>{e.santeActive ? 'Apple Santé est relié, mais je n’ai reçu aucune mesure. Vérifie les accès dans l’app Santé : Partage, Apps, Foulée.' : disponible() ? 'Relie Apple Santé, ou envoie une capture d’écran de ta balance ou de ta montre.' : 'Envoie une capture d’écran de ta balance ou de ta montre.'}</T>{!e.santeActive && disponible() && <Bouton genre="principal" titre="Relier Apple Santé" attente={charge} onPress={() => void relier()} />}{e.santeActive && Platform.OS === 'ios' && <Bouton titre="Ouvrir l’app Santé" onPress={() => void Linking.openURL('x-apple-health://')} />}<Bouton icone="photo" titre="Envoyer une capture" onPress={() => router.push('/capture')} /></View> : <>
      <Carte><T doux>{m.nom}</T><T v="xl">{montrer(cle, tout[tout.length - 1].v)}{cle !== 'sommeil' && m.unite ? <T style={{ fontFamily: TITRE5, fontSize: 22 }}>{'\u00a0' + m.unite}</T> : null}</T><T style={{ marginBottom: 14 }}>{lu.phrase}</T>{data.length > 1 && <Courbe key={cle} data={data} unite={cle === 'sommeil' ? '' : m.unite} format={v => montrer(cle, v)} bande={lu.bande} bandeLabel="Ta zone habituelle" />}</Carte>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{presentes.map(x => { const on = x === cle, d = e.sante[x][e.sante[x].length - 1]; return <Pressable key={x} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={`${MESURES[x].court}, ${montrer(x, d.v)} ${MESURES[x].unite}`} onPress={() => { toc(); setK(x); }} style={{ flexGrow: 1, flexBasis: '45%', minHeight: 104, gap: 3, justifyContent: 'center', paddingVertical: 14, paddingHorizontal: 16, borderRadius: 22, backgroundColor: on ? c.pisteDouce : c.surface }}><Icone nom={MESURES[x].icone} taille={20} couleur={on ? c.encre : c.encreDouce} /><T v="detail" doux={!on}>{MESURES[x].court}</T><T v="titre">{montrer(x, d.v)}{x !== 'sommeil' && MESURES[x].unite ? <T v="detail">{'\u00a0' + MESURES[x].unite}</T> : null}</T></Pressable>; })}
        <Pressable accessibilityRole="button" onPress={() => router.push('/capture')} style={{ flexGrow: 1, flexBasis: '45%', minHeight: 104, gap: 6, justifyContent: 'center', padding: 16, borderRadius: 22, borderWidth: 1.5, borderStyle: 'dashed', borderColor: c.traitFort }}><Icone nom="photo" taille={20} couleur={c.encreDouce} /><T v="detail" doux>Ajouter depuis une capture</T></Pressable></View>
      {!e.santeActive && disponible() && <Bouton pleine titre="Relier Apple Santé" attente={charge} onPress={() => void relier()} />}
      <T v="note" doux>{e.santeLe ? `Apple Santé, à jour le ${new Date(e.santeLe).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })}. ` : ''}Ces repères ne remplacent pas un avis médical.</T></>}
  </Onglet>;
}
