import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Linking } from 'react-native';
import { jourLong } from '@/logique/dates';
import { allure, duree, virgule } from '@/logique/format';
import { useEtat } from '@/services/etat';
import { connecter, deconnecter, ouvrirSite, toutLire, useConnexion, type Activite } from '@/services/strava';
import { Avis, Bouton, Etapes, Lien, Ligne, Liste, Page, Phrase, Puces, Section, T } from '@/ui/base';
import { Champ } from '@/ui/champ';
const ETAPES: [string, string][] = [['Ouvre la page API de Strava', 'Connecte-toi avec ton compte. Si Strava propose de créer une application, donne-lui le nom que tu veux.'], ['Vérifie le domaine', 'Dans « Authorization Callback Domain », il faut écrire localhost.'], ['Copie les deux codes ici', 'L’ID client et le secret client sont affichés sur cette même page.']];
const estCourse = (a: Activite) => /Run/.test(a.type), an = (a: Activite) => a.debut.slice(0, 4), nb = (n: number, mot: string) => `${n.toLocaleString('fr-FR')} ${mot}${n > 1 ? 's' : ''}`;

function Connexion() {
  const [id, setId] = useState(''), [sec, setSec] = useState(''), [charge, setCharge] = useState(false), [err, setErr] = useState('');
  const aller = async () => { setCharge(true); setErr(''); try { await connecter(id.trim(), sec.trim()); } catch (e) { setErr(e instanceof Error ? e.message : 'Connexion refusée.'); } setCharge(false); };
  return <><Phrase titre="Connecter ton compte">Toutes tes activités depuis la création du compte s’affichent ici, toujours à jour.</Phrase>
    <Etapes liste={ETAPES} /><Bouton pleine titre="Ouvrir la page API de Strava" onPress={() => ouvrirSite('cle')} />
    <Champ label="ID client" value={id} onChangeText={setId} keyboardType="number-pad" placeholder="123456" /><Champ label="Secret client" value={sec} onChangeText={setSec} secureTextEntry placeholder="Colle le secret ici" textContentType="none" aide="Les codes restent dans le Trousseau de cet iPhone, chiffrés." />
    {!!err && <Avis ton="attention" titre="Connexion impossible">{err}</Avis>}<Bouton genre="principal" pleine titre="Connecter Strava" inactif={!/^\d+$/.test(id.trim()) || sec.trim().length < 20} attente={charge} onPress={() => void aller()} /></>;
}

/** Lecture en direct : rien n'est gardé dans la base ni transmis au coach. */
function Activites({ nom }: { nom: string }) {
  const [l, setL] = useState<Activite[]>([]), [charge, setCharge] = useState(true), [err, setErr] = useState(''), [choix, setChoix] = useState(''), ici = useRef(true);
  const lire = useCallback(async (frais: boolean) => { setCharge(true); setErr(''); try { const n = await toutLire(x => { if (ici.current) setL(x); }, frais); if (ici.current) setL(n); } catch (e) { if (ici.current) setErr(e instanceof Error ? e.message : 'Strava ne répond pas.'); } if (ici.current) setCharge(false); }, []);
  useEffect(() => { ici.current = true; void lire(false); return () => { ici.current = false; }; }, [lire]);
  const annees = [...new Set(l.map(an))].sort().reverse(), a = annees.includes(choix) ? choix : annees[0], vus = l.filter(x => an(x) === a), courses = vus.filter(estCourse), autres = vus.length - courses.length;
  return <><Phrase titre={nom ? `Connecté au compte de ${nom}` : 'Compte connecté'}>{l.length ? `${nb(l.length, 'activité')} depuis ${annees[annees.length - 1]}.` : charge ? 'Je récupère tes activités…' : err ? '' : 'Aucune activité sur ce compte.'}</Phrase>
    {charge && l.length > 0 && <Avis icone="distance" titre="Je remonte jusqu’à la première">Tu peux déjà regarder les plus récentes.</Avis>}{!!err && <Avis ton="attention" titre="Lecture interrompue" action="Réessayer" onAction={() => void lire(true)}>{err}</Avis>}
    {annees.length > 0 && <><Puces ligne options={annees} valeur={a} onChange={setChoix} /><Section titre={courses.length ? `${Math.round(courses.reduce((s, x) => s + x.km, 0)).toLocaleString('fr-FR')}\u00a0km en ${nb(courses.length, 'course')}` : nb(autres, 'activité')}>{courses.length > 0 && autres > 0 && <T v="detail" doux>{`Et ${nb(autres, 'autre')} activité${autres > 1 ? 's' : ''}.`}</T>}
      <Liste>{vus.map(x => <Ligne key={x.id} titre={x.nom} detail={`${jourLong(x.debut.slice(0, 10))}\n${[x.km ? `${virgule(x.km, 2)}\u00a0km` : '', duree(x.min), estCourse(x) && x.km ? `${allure(x.min * 60 / x.km)}\u00a0/km` : '', x.fc ? `${x.fc}\u00a0bpm` : '', x.dplus ? `${x.dplus}\u00a0m\u00a0D+` : ''].filter(Boolean).join(', ')}`} onPress={() => void Linking.openURL(`https://www.strava.com/activities/${x.id}`)} />)}</Liste></Section></>}
    <Liste>{!charge && <Ligne icone="allure" titre="Actualiser" onPress={() => void lire(true)} />}<Ligne icone="fermer" titre="Déconnecter Strava" onPress={() => void deconnecter()} /></Liste></>;
}

export default function Strava() {
  const nom = useConnexion(), archive = useEtat(e => e.archiveLe);
  return <Page titre="Strava">{nom === null ? <Connexion /> : nom !== undefined && <Activites nom={nom} />}
    <Section titre="Et le coach ?"><T doux>Strava interdit aux apps de donner les données de cette connexion à une IA. Pour que le coach lise les mêmes courses, il lui faut l’archive de ton compte : c’est le même historique, avec en plus le détail de chaque kilomètre.</T><Bouton pleine icone="coach" titre={archive ? 'Mettre à jour son historique' : 'Donner mon historique au coach'} onPress={() => router.push('/historique')} /><Lien titre="Lire la règle de Strava" onPress={() => void Linking.openURL('https://www.strava.com/legal/api_policy')} /></Section></Page>;
}
