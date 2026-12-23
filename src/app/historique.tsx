import { router } from 'expo-router';
import { useState } from 'react';
import { parAnnee } from '@/logique/archive';
import { lirePortrait } from '@/services/coach';
import { useEtat } from '@/services/etat';
import { importerArchive } from '@/services/importer';
import { ouvrirSite } from '@/services/strava';
import { Avis, Bouton, Etapes, Lien, Ligne, Liste, Page, Phrase, Section, T } from '@/ui/base';
import { TITRE } from '@/ui/theme';
const ETAPES: [string, string][] = [['Demande ton archive', 'Touche le bouton ci-dessous, connecte-toi, puis choisis « Demander votre archive » (ou « Request download »). Ne touche pas à la suppression du compte, sur la même page.'], ['Attends l’e-mail', 'Strava envoie un lien, en général en quelques heures. Tu peux fermer l’app.'], ['Télécharge le fichier', 'Ouvre l’e-mail sur cet iPhone. Si le lien lance l’app Strava, appuie dessus longuement et choisis Safari. Le fichier arrive dans Fichiers, dossier Téléchargements.'], ['Reviens ici', 'Touche « Choisir le fichier ZIP » en bas, sans l’ouvrir avant. Je m’occupe du reste.']];
export default function Historique() {
  const e = useEtat(x => x), [charge, setCharge] = useState<'zip' | 'ia' | null>(null), [err, setErr] = useState(''), [ok, setOk] = useState(''), [av, setAv] = useState<[number, number] | null>(null), an = parAnnee(e.courses);
  const portrait = async () => { setCharge('ia'); setErr(''); try { await lirePortrait(); } catch (x) { setErr(x instanceof Error ? x.message : 'Réessaie plus tard.'); } setCharge(null); };
  const importer = async () => { setCharge('zip'); setErr(''); setOk(''); try { const r = await importerArchive((a, b) => setAv([a, b])); setAv(null); if (r) { setOk(`${r.courses.toLocaleString('fr-FR')} courses depuis le ${r.depuis.split('-').reverse().join('/')}, dont ${r.detaillees.toLocaleString('fr-FR')} avec les temps au kilomètre ou le cœur.${r.autres ? ` Et ${r.autres.toLocaleString('fr-FR')} activités d’autres sports.` : ''}`); if (e.modele) return await portrait(); } } catch (x) { setErr(x instanceof Error ? x.message : 'Ce fichier n’a pas pu être lu.'); } setAv(null); setCharge(null); };
  return <Page titre="Tout mon historique" pied={<Bouton genre="principal" pleine titre={e.archiveLe ? 'Importer une nouvelle archive' : 'Choisir le fichier ZIP'} attente={charge === 'zip'} inactif={charge === 'ia'} onPress={() => void importer()} />}>
    <Phrase titre="Depuis la création de ton compte">Ton archive Strava contient toutes tes stats : distances, allures, cœur, dénivelé, cadence, effort, matériel, temps de chaque kilomètre. Le coach IA lit tout.</Phrase>
    {av && <Avis icone="distance" titre={`Je lis tes courses : ${av[0]} sur ${av[1]}`}>Garde l’app ouverte jusqu’à la fin.</Avis>}{!!ok && <Avis ton="bien" titre="C’est importé">{ok}</Avis>}{charge === 'ia' && <Avis icone="coach" titre="Le coach lit tout ton historique">Il écrit ton portrait de coureur. Compte une minute au maximum.</Avis>}{!!err && <Avis ton="attention" titre="Ça n’a pas marché">{err}</Avis>}
    {an.length > 0 && <Section titre="Tes années"><Liste>{[...an].reverse().map(y => <Ligne key={y.annee} titre={y.annee} detail={`${y.n} courses, la plus longue ${Math.round(y.longue)}\u00a0km`} droite={<T style={{ fontFamily: TITRE, fontSize: 20 }}>{`${y.km.toLocaleString('fr-FR')}\u00a0km`}</T>} />)}</Liste>{e.modele && charge !== 'ia' && <Bouton pleine icone="coach" titre={e.portrait ? 'Refaire mon portrait' : 'Faire lire au coach'} onPress={() => void portrait()} />}{e.portrait && <Lien titre="Lire mon portrait" onPress={() => router.push('/memoire')} />}</Section>}
    <Section titre="Comment obtenir l’archive"><Etapes liste={ETAPES} /><Bouton pleine titre="Demander mon archive à Strava" onPress={() => ouvrirSite('archive')} /></Section>
    <Section titre="Et pour les prochaines courses"><T doux>Elles arrivent par Apple Santé. Si tu cours avec l’app Strava : Réglages, Applications et appareils, Santé, puis active « Envoyer vers Santé ». Avec une montre Garmin, Coros ou Polar, active Apple Santé dans son app. Tu peux aussi envoyer une capture de la course au coach, ou réimporter une archive de temps en temps.</T></Section></Page>;
}
