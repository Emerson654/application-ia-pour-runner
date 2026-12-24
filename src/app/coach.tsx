import { router } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, TextInput, View } from 'react-native';
import { jourLong } from '@/logique/dates';
import type { Carte, Seance } from '@/logique/types';
import { annulerMemoire, deciderCarte, parler } from '@/services/coach';
import { useEtat } from '@/services/etat';
import { Bouton, Lien, Page, Phrase, Point, Puces, T } from '@/ui/base';
import { detailSeance } from '@/ui/courbes';
import { Icone } from '@/ui/icones';
import { useC } from '@/ui/theme';
const IDEES = ['Pourquoi cette séance ?', 'Allège ma semaine', 'Ajoute des pompes à chaque séance', 'J’aimerais travailler mes pectoraux', 'Je préfère courir le soir', 'Comment était mon mois ?'];
const titres = (s: Seance[]) => s.map(x => `${x.titre}${x.type === 'repos' ? '' : `, ${detailSeance(x)}`}`).join('\n') || 'Rien de prévu';
function CarteCoach({ x, m, i }: { x: Carte; m: string; i: number }) {
  const c = useC(), st = { backgroundColor: c.surface, borderRadius: 22, padding: 16, gap: 8 } as const;
  if (x.genre === 'memoire') return <View style={[st, { flexDirection: 'row', alignItems: 'center' }]}><Icone nom={x.annule ? 'fermer' : 'valide'} taille={20} couleur={x.annule ? c.encreDouce : c.bien} /><View style={{ flex: 1 }}><T v="detail" doux>{x.annule ? 'Oublié' : 'Je m’en souviendrai'}</T><T v="fort">{x.texte}</T></View>{!x.annule && <Lien titre="Annuler" onPress={() => annulerMemoire(m, i)} />}</View>;
  const jours = [...new Set([...x.avant, ...x.apres].map(s => s.date))].sort();
  return <View style={st}>{jours.map(d => <View key={d} style={{ gap: 2 }}><T v="detail" doux>{jourLong(d)}</T><T doux style={{ textDecorationLine: 'line-through' }}>{x.avant.filter(s => s.date === d).map(s => s.titre).join(', ') || 'Rien de prévu'}</T><T v="titre">{titres(x.apres.filter(s => s.date === d)).split(', ')[0]}</T><T v="detail" doux>{x.apres.filter(s => s.date === d && s.type !== 'repos').map(detailSeance).join(', ')}</T></View>)}{!!x.raison && <T v="detail" doux>{x.raison}</T>}
    {x.etat === 'attente' ? <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}><Bouton genre="principal" titre="Accepter" style={{ flex: 1 }} onPress={() => deciderCarte(m, i, 'accepte')} /><Bouton genre="haut" titre="Garder" style={{ flex: 1 }} onPress={() => deciderCarte(m, i, 'garde')} /></View> : <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44 }}><Icone nom="valide" taille={18} couleur={c.bien} /><T v="fort" couleur={c.bien} style={{ flex: 1 }}>{x.etat === 'accepte' ? 'Planning mis à jour' : 'Séance d’origine gardée'}</T><Lien titre="Annuler" onPress={() => deciderCarte(m, i, x.etat === 'accepte' ? 'annule' : 'attente')} /></View>}</View>;
}
export default function Coach() {
  const c = useC(), messages = useEtat(e => e.messages), modele = useEtat(e => e.modele), [t, setT] = useState(''), [attend, setAttend] = useState(false), ref = useRef<ComponentRef<typeof ScrollView>>(null), enAttente = attend || messages[messages.length - 1]?.de === 'moi' && Date.now() - new Date(messages[messages.length - 1].le).getTime() < 12e4;
  useEffect(() => { const x = setTimeout(() => ref.current?.scrollToEnd({ animated: true }), 80); return () => clearTimeout(x); }, [messages.length, attend]);
  const dire = async (x: string) => { const v = x.trim(); if (!v || enAttente) return; setT(''); setAttend(true); try { await parler(v); } finally { setAttend(false); } };
  if (!modele) return <Page titre="Coach IA"><Phrase titre="Il me manque une clé">Pour te répondre, j’utilise Claude, l’IA d’Anthropic. Ajoute la clé une fois, je serai disponible à toute heure.</Phrase><Bouton genre="principal" pleine titre="Ajouter la clé Claude" onPress={() => router.push('/cles')} /></Page>;
  let jour = '';
  return <Page titre="Coach IA" droite={<Bouton genre="nu" icone="info" label="Ce que le coach retient" onPress={() => router.push('/memoire')} />} defile={false}><KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.fond }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <ScrollView ref={ref} style={{ flex: 1 }} contentContainerStyle={{ padding: 20, paddingTop: 8, gap: 12, flexGrow: 1 }} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive">
      {!messages.length && <Phrase titre="Je t’écoute">Parle-moi d’une séance, d’une douleur, d’une envie. Je m’en souviens et j’adapte la suite.</Phrase>}
      {messages.map(m => { const d = new Date(m.le).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }), nouveau = d !== jour; jour = d; return <View key={m.id} style={{ gap: 12 }}>{nouveau && <T v="note" doux style={{ alignSelf: 'center' }}>{d}</T>}{m.de === 'moi' ? <View style={{ alignSelf: 'flex-end', maxWidth: '86%', backgroundColor: c.cielClair, paddingHorizontal: 16, paddingVertical: 11, borderRadius: 20, borderBottomRightRadius: 6 }}><T selectable>{m.texte}</T></View> : <View style={{ flexDirection: 'row', gap: 12, maxWidth: '94%' }}><View style={{ marginTop: 13 }}><Point /></View><T selectable style={{ flex: 1, paddingVertical: 11 }} doux={m.erreur}>{m.texte}</T></View>}{m.cartes?.map((x, i) => <CarteCoach key={i} x={x} m={m.id} i={i} />)}</View>; })}
      {enAttente && <View accessibilityLabel="Le coach réfléchit" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 }}><Point /><ActivityIndicator color={c.encreDouce} /></View>}</ScrollView>
    <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 30, gap: 10 }}>{!t && messages.length < 8 && <Puces ligne options={IDEES} valeur={null} onChange={x => void dire(x)} />}
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 4, backgroundColor: c.surface, borderRadius: 26, padding: 4 }}><Bouton genre="nu" icone="photo" label="Ajouter une capture" onPress={() => router.push('/capture')} /><TextInput accessibilityLabel="Message" value={t} onChangeText={setT} placeholder="Écris au coach" placeholderTextColor={c.encreDouce} multiline style={{ flex: 1, minHeight: 44, maxHeight: 130, paddingTop: 11, paddingBottom: 11, fontSize: 17, color: c.encre, fontFamily: undefined }} /><Bouton genre="principal" icone="envoyer" label="Envoyer" inactif={!t.trim() || !!enAttente} onPress={() => void dire(t)} /></View></View></KeyboardAvoidingView></Page>;
}
