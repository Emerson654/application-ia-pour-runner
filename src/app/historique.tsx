import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, View } from 'react-native';
import { parAnnee } from '@/logique/archive';
import { lirePortrait } from '@/services/coach';
import { useEtat } from '@/services/etat';
import { importerArchive } from '@/services/importer';
import { Avis, Bouton, Lien, Ligne, Liste, Page, Phrase, Section, T } from '@/ui/base';
import { TITRE } from '@/ui/theme';
const ETAPES = [['Demande l’archive', 'Sur strava.com : Réglages, Mon compte, puis « Télécharger ou supprimer votre compte ». Choisis seulement « Demander votre archive ».'], ['Attends l’e-mail', 'Strava envoie un lien, en général en quelques heures.'], ['Télécharge sur l’iPhone', 'Ouvre le lien, le fichier ZIP va dans l’app Fichiers.'], ['Importe-la ici', 'Pas besoin de l’ouvrir, je lis directement le ZIP.']];
export default function Historique() {
  const e = useEtat(x => x), [charge, setCharge] = useState<'zip' | 'ia' | null>(null), [err, setErr] = useState(''), [ok, setOk] = useState(''), an = parAnnee(e.courses);
  const portrait = async () => { setCharge('ia'); setErr(''); try { await lirePortrait(); } catch (x) { setErr(x instanceof Error ? x.message : 'Réessaie plus tard.'); } setCharge(null); };
  const importer = async () => { setCharge('zip'); setErr(''); setOk(''); try { const r = await importerArchive(); if (r) { setOk(`${r.courses.toLocaleString('fr-FR')} courses importées, depuis le ${r.depuis.split('-').reverse().join('/')}.`); if (e.modele) return await portrait(); } } catch (x) { setErr(x instanceof Error ? x.message : 'Ce fichier n’a pas pu être lu.'); } setCharge(null); };
  return <Page titre="Tout mon historique" pied={<Bouton genre="principal" pleine titre={e.archiveLe ? 'Importer une nouvelle archive' : 'Choisir le fichier ZIP'} attente={charge === 'zip'} inactif={charge === 'ia'} onPress={() => void importer()} />}>
    <Phrase titre="Depuis la création de ton compte">Ton archive Strava contient toutes tes activités. C’est la voie autorisée pour les donner à ton coach IA.</Phrase>
    {!!ok && <Avis ton="bien" titre="C’est importé">{ok}</Avis>}{charge === 'ia' && <Avis icone="coach" titre="Le coach lit tout ton historique">Il écrit ton portrait de coureur. Compte une minute au maximum.</Avis>}{!!err && <Avis ton="attention" titre="Ça n’a pas marché">{err}</Avis>}
    {an.length > 0 && <Section titre="Tes années"><Liste>{[...an].reverse().map(y => <Ligne key={y.annee} titre={y.annee} detail={`${y.n} courses, la plus longue ${Math.round(y.longue)}\u00a0km`} droite={<T style={{ fontFamily: TITRE, fontSize: 20 }}>{`${y.km.toLocaleString('fr-FR')}\u00a0km`}</T>} />)}</Liste>{e.modele && charge !== 'ia' && <Bouton pleine icone="coach" titre={e.portrait ? 'Refaire mon portrait' : 'Faire lire au coach'} onPress={() => void portrait()} />}{e.portrait && <Lien titre="Lire mon portrait" onPress={() => router.push('/memoire')} />}</Section>}
    <Section titre="Comment obtenir l’archive"><View style={{ gap: 14 }}>{ETAPES.map(([a, b], i) => <View key={a} style={{ flexDirection: 'row', gap: 14 }}><T style={{ fontFamily: TITRE, fontSize: 22, width: 20 }}>{i + 1}</T><View style={{ flex: 1, gap: 2 }}><T v="fort">{a}</T><T v="detail" doux>{b}</T></View></View>)}</View><Lien titre="Ouvrir la page Strava" onPress={() => void Linking.openURL('https://www.strava.com/athlete/delete_your_account')} /></Section>
    <Section titre="Et pour les prochaines courses"><T doux>Elles arrivent par Apple Santé. Si tu cours avec l’app Strava : Réglages, Applications et appareils, Santé, puis active « Envoyer vers Santé ». Avec une montre Garmin, Coros ou Polar, active Apple Santé dans son app.</T></Section></Page>;
}
