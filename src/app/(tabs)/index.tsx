import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { plageFc } from '@/logique/allures';
import { cle, JOURS, jourLong, jourSemaine, lundi, plus } from '@/logique/dates';
import { allure, duree, minuscule, virgule } from '@/logique/format';
import type { Seance } from '@/logique/types';
import { planifier } from '@/services/coach';
import { aujourdhui, fcMax, useEtat, type Etat } from '@/services/etat';
import { synchroniser } from '@/services/sante';
import { Avis, Bouton, Chiffre, Chiffres, ESPACE_DOCK, Lien, Ligne, Liste, Point, Section, T, toc } from '@/ui/base';
import { Horizon, LigneSeance, Pastille } from '@/ui/courbes';
import { forme8, ouvrir, semaineDuBilan } from '@/ui/jour';
import { useC } from '@/ui/theme';
const TITRE: Record<Seance['type'], (s: Seance) => string> = { facile: s => `${s.min} minutes tranquilles`, longue: s => s.titre.startsWith('Course') ? 'C’est le jour' : `${duree(s.min)}, sans se presser`, seuil: s => s.titre, fractionne: s => s.titre, renfo: s => s.titre, repos: () => 'Rien à faire aujourd’hui' };
const SOUS: Record<Seance['type'], string> = { facile: 'Footing en zone 2. Tu dois pouvoir parler sans t’essouffler.', longue: 'Reste facile du début à la fin. La durée fait le travail.', seuil: 'Soutenu, mais tu gardes le contrôle.', fractionne: 'Vite et relâché, avec de vraies pauses.', renfo: 'Prends ton temps, la technique avant la charge.', repos: 'C’est au repos que tu progresses.' };
/** Une phrase du coach, calculée sur le téléphone à partir des mesures réelles. */
function mot(e: Etat): string {
  const a = aujourdhui(), der = (k: 'repos' | 'sommeil') => e.sante[k].filter(m => m.date >= plus(a, -1)).pop()?.v, moy = (k: 'repos') => { const v = e.sante[k].filter(m => m.date >= plus(a, -30)).map(m => m.v); return v.length > 6 ? v.reduce((x, y) => x + y, 0) / v.length : null; };
  const fc = der('repos'), m = moy('repos'), so = der('sommeil'), p: string[] = [];
  if (fc && m) p.push(fc > m + 5 ? `Ton cœur au repos est un peu haut : ${Math.round(fc)}\u00a0bpm.` : `Cœur au repos à ${Math.round(fc)}\u00a0bpm, comme d’habitude.`); if (so) p.push(so < 6 ? `Nuit courte : ${duree(so * 60)}. Écoute-toi.` : `${duree(so * 60)} de sommeil.`);
  if (!p.length) return e.santeActive ? 'Je t’en dirai plus dès que j’aurai tes mesures du jour.' : 'Relie Apple Santé pour que je tienne compte de ton cœur et de ton sommeil.'; return p.join(' ');
}
/** Pas de séance à montrer : le coach n'est pas branché, il écrit, ou il a échoué. */
function SansPlanning({ e }: { e: Etat }) {
  const c = useC(), n = e.courses.length, depuis = n ? e.courses[n - 1].debut.slice(0, 4) : '';
  if (!e.modele) return <View style={{ gap: 14 }}><Bouton genre="principal" pleine titre="Brancher le coach" onPress={() => router.push('/cles')} />{!n && <Liste><Ligne icone="chaussure" titre="Ajouter mon historique" detail="Pour que le coach te connaisse dès le départ" onPress={() => router.push('/historique')} /></Liste>}</View>;
  if (e.echec && !e.travail) return <Avis ton="attention" titre="Je n’ai pas pu écrire ton planning" action="Réessayer" onAction={() => void planifier(e.plan ? 'suite' : 'premier')}>{e.echec}</Avis>;
  return <View accessibilityRole="progressbar" style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 22, backgroundColor: c.surface }}><ActivityIndicator color={c.piste} /><View style={{ flex: 1, gap: 2 }}><T v="fort">{e.travail === 'planning' ? 'Je choisis tes séances' : n ? `Je lis tes ${n.toLocaleString('fr-FR')} courses` : 'Je relis tes réponses'}</T><T v="detail" doux>{e.travail === 'planning' ? 'Une par une, jusqu’à dimanche. Compte une minute.' : n ? `Depuis ${depuis}, pour partir de ton vrai niveau.` : 'Compte une minute.'}</T></View></View>;
}
export default function Aujourdhui() {
  const c = useC(), e = useEtat(x => x), { width: W } = useWindowDimensions(), m = useSafeAreaInsets(), [charge, setCharge] = useState(false), a = aujourdhui(), l = lundi(a), vide = !e.seances.some(x => x.date >= a);
  const jour = e.seances.filter(s => s.date === a), s = jour.find(x => x.statut === 'prevue' && x.type !== 'repos') ?? jour[0], fait = s?.statut === 'faite', repos = !s || s.type === 'repos', demain = e.seances.find(x => x.date > a && x.type !== 'repos' && x.statut === 'prevue'), f = forme8(e);
  const aNoter = e.seances.find(x => e.aNoter.includes(x.id) && x.date >= plus(a, -2)), sb = semaineDuBilan(e, l, jourSemaine(a)), bilan = e.bilans.find(b => b.semaine === sb && b.etat === 'propose'), fc = s && s.etapes.length ? plageFc(s.etapes.reduce((x, y) => y.fois * y.min > x.fois * x.min || y.zone > 3 ? y : x).zone, fcMax(e)) : null, princ = s?.etapes.find(x => x.zone > 3) ?? s?.etapes.reduce((x, y) => y.min > x.min ? y : x, s.etapes[0]), neuf = !!e.plan && cle(new Date(e.plan.le)) === a && !e.messages.some(x => x.de === 'moi' && x.le > e.plan!.le);
  return <ScrollView style={{ flex: 1, backgroundColor: c.fond }} contentContainerStyle={{ paddingBottom: ESPACE_DOCK + m.bottom }} refreshControl={e.santeActive ? <RefreshControl refreshing={charge} tintColor={c.encre} onRefresh={async () => { setCharge(true); try { await synchroniser(); } catch { /* affiché dans Santé */ } setCharge(false); }} /> : undefined}>
    <View style={{ position: 'absolute', top: -600, left: 0, right: 0, height: 600, backgroundColor: c.ciel }} />
    <LinearGradient colors={[c.ciel, c.cielClair]} style={{ paddingTop: m.top + 6 }}><View style={{ paddingHorizontal: 20 }}><View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginRight: -8 }}><T>{jourLong(a)}</T><Bouton genre="nu" icone="reglages" label="Réglages" onPress={() => router.push('/reglages')} /></View>
      <T v="heros" accessibilityRole="header">{vide ? e.modele ? e.echec && !e.travail ? 'Ta semaine n’est pas prête' : e.plan ? 'J’écris ta semaine' : 'J’écris ta première semaine' : 'Ton coach n’est pas branché' : fait ? 'C’est fait pour aujourd’hui' : s ? TITRE[s.type](s) : 'Rien à faire aujourd’hui'}</T><T style={{ marginTop: 12, maxWidth: 320 }}>{vide ? e.modele ? 'D’après tes réponses, tes courses et ce que tu m’as dit.' : 'C’est lui qui écrit ton planning. Sans lui, je préfère ne rien inventer.' : fait ? `${s!.titre}${s!.km ? `, ${virgule(s!.km)}\u00a0km` : ''}. Le reste, c’est de la récupération.` : `${s?.pourquoi || SOUS[s?.type ?? 'repos']}${repos && demain && demain.date === plus(a, 1) ? ` Demain : ${minuscule(demain.titre)}.` : ''}`}</T></View>
      <View style={{ marginTop: 4 }}><Horizon passe={f.passe} prevu={f.prevu} largeur={W} /></View></LinearGradient>
    <View style={{ paddingHorizontal: 20, gap: 24, marginTop: -8 }}>
      {vide && <SansPlanning e={e} />}
      {neuf && !vide && <Avis icone="coach" titre="Le mot du coach" action="Lui répondre" onAction={() => router.push('/coach')}>{e.plan!.message}</Avis>}
      {!repos && !fait && s && <View style={{ gap: 22 }}>{s.km > 0 ? <Chiffres><Chiffre valeur={virgule(s.km)} unite="km" label="Distance" />{princ?.allure && <Chiffre valeur={allure((princ.allure[0] + princ.allure[1]) / 2)} unite="/km" label={princ.fois > 1 ? 'Allure des blocs' : 'Allure'} />}{fc && <Chiffre valeur={`${fc[0]} à ${fc[1]}`} label="Cœur, en bpm" />}</Chiffres> : <Chiffres><Chiffre valeur={String(s.min)} unite="min" label="Durée" /><Chiffre valeur={String(s.exercices.length)} label="Exercices" /><Chiffre valeur={String(s.exercices.reduce((x, y) => x + y.series, 0))} label="Séries" /></Chiffres>}<Bouton genre="principal" pleine titre="Voir la séance" onPress={() => ouvrir(s)} /></View>}
      {aNoter && <Avis icone="chaussure" titre={`${aNoter.titre} : ${virgule(aNoter.km)}\u00a0km`} action="Dire comment c’était" onAction={() => router.push({ pathname: '/ressenti/[id]', params: { id: aNoter.id } })}>Ta course est arrivée. Ton ressenti m’aide à régler la suite.</Avis>}
      {bilan && <Avis icone="planning" titre="Ton bilan est prêt" action="Lire et valider" onAction={() => router.push('/bilan')}>{bilan.titre}</Avis>}
      {repos && demain && <Section titre={demain.date === plus(a, 1) ? 'Demain' : JOURS[jourSemaine(demain.date)]}><Liste><LigneSeance s={demain} onPress={() => ouvrir(demain)} /></Liste></Section>}
      {!vide && <Section titre="Ta semaine" lien="Planning" onLien={() => router.navigate('/planning')}><View style={{ flexDirection: 'row', marginHorizontal: -6 }}>{Array.from({ length: 7 }, (_, i) => { const d = plus(l, i), x = e.seances.filter(q => q.date === d).sort((q, r) => Number(r.statut === 'faite') - Number(q.statut === 'faite'))[0], on = d === a; return <Pressable key={d} accessibilityRole="button" accessibilityLabel={`${JOURS[i]}, ${x?.titre ?? 'rien'}${x?.statut === 'faite' ? ', faite' : ''}`} disabled={!x} onPress={() => { toc(); if (x) ouvrir(x); }} style={{ flex: 1, alignItems: 'center', gap: 8, paddingTop: 9, paddingBottom: 5, borderRadius: 26, backgroundColor: on ? c.surface : 'transparent' }}><T v="note" doux={!on} style={{ fontWeight: on ? '700' : '400' }}>{JOURS[i][0]}</T>{x ? <Pastille type={x.type} fait={x.statut === 'faite'} saute={x.statut === 'sautee'} /> : <View style={{ width: 40, height: 40 }} />}</Pressable>; })}</View></Section>}
      <View style={{ flexDirection: 'row', gap: 12 }}><View style={{ marginTop: 2 }}><Point /></View><View style={{ flex: 1 }}><T>{mot(e)}</T><Lien titre="En parler" onPress={() => router.push('/coach')} /></View></View>
      {!e.modele && !vide && <Liste><Ligne icone="coach" titre="Rebranche ton coach" detail="Sans sa clé, il n’écrira pas la semaine prochaine" onPress={() => router.push('/cles')} /></Liste>}
    </View></ScrollView>;
}
