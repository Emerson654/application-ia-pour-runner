import { View } from 'react-native';
import { jourLong } from '@/logique/dates';
import { oublier, useEtat } from '@/services/etat';
import { Lien, Ligne, Liste, Page, Phrase, Section, T } from '@/ui/base';
const G = [['regle', 'À chaque séance'], ['muscle', 'Muscles à travailler'], ['preference', 'Préférences'], ['fait', 'À savoir'], ['douleur', 'Douleurs signalées']] as const;
export default function Memoire() {
  const s = useEtat(e => e.souvenirs), p = useEtat(e => e.portrait);
  return <Page titre="Ce que le coach retient">{!s.length && !p && <Phrase titre="Rien pour l’instant">Dis au coach « Dorénavant, ajoute des pompes à chaque séance » ou « Je préfère courir le matin ». Il s’en souviendra.</Phrase>}
    {G.map(([t, nom]) => { const l = s.filter(x => x.type === t); return l.length ? <Section key={t} titre={nom}><Liste>{l.map(x => <Ligne key={x.id} titre={x.texte} detail={`Depuis le ${jourLong(x.creeLe).toLowerCase()}`} droite={<Lien titre="Oublier" onPress={() => { oublier(x.id); }} />} />)}</Liste></Section> : null; })}
    {p && <Section titre="Ton portrait de coureur"><View style={{ gap: 8 }}><T doux>{p.texte}</T><T v="note" doux>Écrit par une IA d’après {p.courses} courses.</T></View></Section>}</Page>;
}
