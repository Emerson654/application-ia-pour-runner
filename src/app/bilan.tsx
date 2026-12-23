import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { parSemaine } from '@/logique/charge';
import { JOURS, jourSemaine, lundi, periode, plus } from '@/logique/dates';
import { duree, virgule } from '@/logique/format';
import type { Sensation } from '@/logique/types';
import { preparerBilan, validerBilan } from '@/services/coach';
import { aujourdhui, semaine, useEtat } from '@/services/etat';
import { Avis, Bouton, Carte, Chiffre, Chiffres, Ligne, Liste, Page, Phrase, Point, Section, Segment, T } from '@/ui/base';
import { detailSeance, Pastille } from '@/ui/courbes';
import { semaineDuBilan } from '@/ui/jour';
import { useC } from '@/ui/theme';
export default function Bilan() {
  const c = useC(), e = useEtat(x => x), a = aujourdhui(), l = semaineDuBilan(e, lundi(a), jourSemaine(a)), b = e.bilans.find(x => x.semaine === l), [charge, setCharge] = useState(false), [err, setErr] = useState(''), s = b?.sensation ?? e.profil!.sensation;
  const faire = async (x: Sensation) => { setCharge(true); setErr(''); try { await preparerBilan(l, x, true); } catch (z) { setErr(z instanceof Error ? z.message : 'Réessaie dans un instant.'); } setCharge(false); }, w = semaine(l).filter(x => x.type !== 'repos'), n = w.filter(x => x.statut === 'faite'), h = parSemaine(e.courses, plus(l, 6), 1)[0], suiv = plus(l, 7), km = b?.prochaine.reduce((t, x) => t + x.km, 0) ?? 0, r = b?.prochaine.filter(x => x.type === 'renfo').length ?? 0, ok = b && b.etat !== 'propose';
  return <Page titre="Bilan du dimanche" pied={b ? <Bouton genre="principal" pleine icone={ok ? 'valide' : undefined} titre={ok ? 'Semaine validée' : 'Valider la semaine'} inactif={!!ok} attente={charge} onPress={() => validerBilan(l)} /> : undefined}>
    {!!err && !charge && <Avis ton="attention" titre="Je n’ai pas pu écrire la semaine" action="Réessayer" onAction={() => void faire(s)}>{err}</Avis>}
    {!b ? <><Phrase titre={jourSemaine(a) === 6 ? 'C’est le moment' : 'On se retrouve dimanche à 18 h'}>{`Je relis ta semaine du ${periode(l)} : séances, ressentis, douleurs, sommeil. Puis je te propose la suivante.`}</Phrase>{charge ? <View style={{ alignItems: 'center', gap: 12, paddingVertical: 20 }}><ActivityIndicator color={c.piste} /><T doux>Je relis ta semaine. Compte une minute.</T></View> : <Bouton genre={jourSemaine(a) === 6 ? 'principal' : 'doux'} pleine titre="Faire le bilan maintenant" onPress={() => void faire(s)} />}</> : <>
      <Phrase titre={b.titre}>{b.resume}</Phrase>
      <Carte><Chiffres><Chiffre valeur={virgule(h.km)} unite="km" label="Parcourus" /><Chiffre valeur={h.min ? duree(h.min) : '0'} label="De course" /><Chiffre valeur={`${n.length} sur ${w.length}`} label="Séances faites" /></Chiffres></Carte>
      {b.points.length > 0 && <Section titre="Ce que je retiens"><View style={{ gap: 14 }}>{b.points.map(x => <View key={x} style={{ flexDirection: 'row', gap: 12 }}><View style={{ marginTop: 2 }}><Point /></View><T style={{ flex: 1 }}>{x}</T></View>)}</View></Section>}
      {!ok && <Section titre="Comment veux-tu te sentir ?"><Segment<Sensation> options={[['frais', 'Frais'], ['regulier', 'Régulier'], ['pousse', 'Poussé']]} valeur={s} onChange={x => { if (!charge) void faire(x); }} />{charge && <T v="detail" doux>Je réécris la semaine…</T>}</Section>}
      <Section titre={periode(suiv)}><T doux>{`${virgule(km, 0)}\u00a0km au total${r ? `, plus ${r > 1 ? `${r} renfos` : 'un renfo'}` : ''}.`}</T><View style={{ opacity: charge ? .4 : 1 }}><Liste>{b.prochaine.filter(x => x.type !== 'repos').map(x => <Ligne key={x.id} titre={x.titre} detail={`${JOURS[jourSemaine(x.date)]}, ${detailSeance(x)}`} droite={<Pastille type={x.type} />} />)}</Liste></View><Bouton pleine icone="coach" titre="En discuter" onPress={() => router.push('/coach')} /></Section>
      <T v="note" doux>Planning écrit par une IA d’après tes séances, tes réponses et ce que tu lui as dit. Tu peux tout modifier.{!ok ? ' Sans réponse de ta part, il s’applique lundi.' : ''}</T>{!!ok && <Bouton pleine titre="Refaire le bilan" attente={charge} onPress={() => void faire(s)} />}</>}
  </Page>;
}
