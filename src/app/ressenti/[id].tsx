import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { allure, duree, ident, minuscule, virgule } from '@/logique/format';
import { INTENSES } from '@/logique/moteur';
import { parler } from '@/services/coach';
import { aujourdhui, changerSeance, lire, maj, noterRessenti, useEtat } from '@/services/etat';
import { Avis, Bouton, Chiffre, Chiffres, Page, Phrase, Puces, Section, T, toc } from '@/ui/base';
import { Pente } from '@/ui/icones';
import { useC } from '@/ui/theme';
export const EFFORTS = ['Facile', 'Bien', 'Correct', 'Dur', 'Très dur'];
export default function Ressenti() {
  const { id } = useLocalSearchParams<{ id: string }>(), c = useC(), s = useEtat(e => e.seances.find(x => x.id === id)), k = useEtat(e => e.courses.find(x => x.id === s?.courseId)), avant = lire().ressentis.find(r => r.seanceId === id), modele = useEtat(e => e.modele);
  const [n, setN] = useState(avant?.effort ?? 0), [j, setJ] = useState(avant?.jambes ?? 'Normales'), [g, setG] = useState<string[]>(avant?.genes ?? ['Aucune']), [mot, setMot] = useState(avant?.mot ?? ''), mal = !g.includes('Aucune');
  if (!s) return <Page titre="Ressenti"><Phrase titre="Séance introuvable">Elle a peut-être été remplacée.</Phrase></Page>;
  const envoyer = () => {
    if (s.statut !== 'faite') changerSeance(s.id, { statut: 'faite' }); noterRessenti({ id: avant?.id ?? ident('r'), date: s.date, seanceId: s.id, effort: n, jambes: j, genes: g, mot: mot.trim() });
    const dures = lire().seances.some(x => x.statut === 'prevue' && x.date > aujourdhui() && INTENSES.includes(x.type)), alerte = mal || n >= 4 || j === 'Lourdes' || mot.trim();
    // Le coach ne prend la parole que s'il y a quelque chose à dire ou à adapter.
    if (alerte && modele) { void parler(`Je viens de finir « ${minuscule(s.titre)} ». C’était ${minuscule(EFFORTS[n - 1])}, jambes ${minuscule(j)}${mal ? `, gêne : ${g.join(', ').toLowerCase()}` : ', aucune gêne'}.${mot.trim() ? ` ${mot.trim().replace(/([^.!?…])$/, '$1.')}` : ''}${dures ? ' Faut-il adapter la suite ?' : ''}`); router.dismissTo('/'); router.push('/coach'); }
    else router.dismissTo('/');
  };
  return <Page titre={s.titre} droite={<Bouton genre="nu" titre="Plus tard" onPress={() => { maj(e => ({ aNoter: e.aNoter.filter(x => x !== s.id) })); router.back(); }} />} pied={<Bouton genre="principal" pleine titre={modele ? 'Envoyer au coach' : 'Enregistrer'} inactif={!n} onPress={envoyer} />}>
    {k && <Chiffres><Chiffre valeur={virgule(k.km, 2)} unite="km" label="Distance" /><Chiffre valeur={duree(k.min)} label="Durée" /><Chiffre valeur={allure(k.min * 60 / k.km)} unite="/km" label="Allure" />{k.fc && <Chiffre valeur={String(k.fc)} unite="bpm" label="Cœur" />}</Chiffres>}
    <T v="question" accessibilityRole="header">Comment c’était ?</T>
    <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 6, marginTop: -8 }}>{EFFORTS.map((t, i) => { const on = n === i + 1; return <Pressable key={t} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={t} onPress={() => { toc(); setN(i + 1); }} style={{ flex: 1, minHeight: 92, gap: 8, alignItems: 'center', justifyContent: 'center', borderRadius: 14, borderWidth: 2, borderColor: on ? c.piste : 'transparent', backgroundColor: on ? c.pisteDouce : c.surface }}><Pente n={i + 1} /><T maxFontSizeMultiplier={1.2} v="note" numberOfLines={1} adjustsFontSizeToFit style={{ fontWeight: on ? '600' : '400' }}>{t}</T></Pressable>; })}</View>
    <Section titre="Tes jambes"><Puces options={['Légères', 'Normales', 'Lourdes']} valeur={j} onChange={setJ} /></Section>
    <Section titre="Une gêne ?"><Puces options={['Aucune', 'Genou', 'Mollet', 'Tendon', 'Hanche', 'Pied', 'Dos', 'Autre']} valeur={g} onChange={x => setG(x === 'Aucune' ? ['Aucune'] : (y => y.length ? y : ['Aucune'])(g.includes(x) ? g.filter(z => z !== x) : [...g.filter(z => z !== 'Aucune'), x]))} /></Section>
    {mal && <Avis ton="attention" titre="On ne force pas">Le coach va te proposer d’adapter la suite. Si la gêne persiste plus de quelques jours, vois un médecin ou un kiné.</Avis>}
    <View style={{ gap: 10 }}><T v="fort">Un mot pour le coach</T><TextInput accessibilityLabel="Un mot pour le coach" value={mot} onChangeText={setMot} multiline placeholder="Fatigué après le travail, vent de face…" placeholderTextColor={c.encreDouce} style={{ minHeight: 88, borderRadius: 14, backgroundColor: c.surface, color: c.encre, paddingHorizontal: 16, paddingVertical: 13, fontSize: 17, textAlignVertical: 'top' }} /></View></Page>;
}
