import { router } from 'expo-router';
import { useState } from 'react';
import { Linking } from 'react-native';
import { lirePortrait } from '@/services/coach';
import { lire, maj, useEtat } from '@/services/etat';
import { testerCle } from '@/services/gemini';
import { garderSecret } from '@/services/kv';
import { useConnexion } from '@/services/strava';
import { Avis, Bouton, Lien, Ligne, Liste, Page, Section, T } from '@/ui/base';
import { Champ } from '@/ui/champ';
export default function Cles() {
  const modele = useEtat(e => e.modele), archive = useEtat(e => e.archiveLe), nom = useConnexion(), [g, setG] = useState(''), [charge, setCharge] = useState(false), [errG, setErrG] = useState('');
  const gemini = async () => { setCharge(true); setErrG(''); try { const m = await testerCle(g.trim()); await garderSecret('gemini', g.trim()); maj({ modele: m }); setG(''); if (lire().courses.length >= 5 && !lire().portrait) void lirePortrait().catch(() => undefined); } catch (e) { setErrG(e instanceof Error ? e.message : 'Clé refusée.'); } setCharge(false); };
  return <Page titre="Clés et connexions">
    <Section titre="Coach IA, avec Gemini">{modele ? <Liste><Ligne icone="valide" titre="Clé active" detail={modele} droite={<Lien titre="Retirer" onPress={() => { void garderSecret('gemini', null); maj({ modele: null }); }} />} /></Liste> : <><Champ label="Clé API Gemini" value={g} onChangeText={setG} secureTextEntry placeholder="Colle la clé ici" textContentType="none" /><Bouton genre="principal" pleine titre="Vérifier et activer" inactif={g.trim().length < 20} attente={charge} onPress={() => void gemini()} /></>}
      {!!errG && <Avis ton="attention" titre="Clé non activée">{errG}</Avis>}<T v="detail" doux>La clé se crée dans Google AI Studio. En Europe, Google demande un projet avec facturation activée. En l’activant, tu acceptes que tes séances, ton cœur, ton sommeil, ton poids et tes messages soient envoyés à Google pour te répondre.</T><Lien titre="Ouvrir Google AI Studio" onPress={() => void Linking.openURL('https://aistudio.google.com/apikey')} /></Section>
    <Section titre="Strava"><Liste><Ligne icone="chaussure" titre={nom === null ? 'Connecter Strava' : 'Strava connecté'} detail={nom === null ? 'Voir toutes tes activités dans l’app' : nom ? `Compte de ${nom}` : undefined} onPress={() => router.push('/strava')} /><Ligne icone="coach" titre="Historique pour le coach" detail={archive ? 'Importé' : 'L’archive de ton compte, à importer une fois'} onPress={() => router.push('/historique')} /></Liste></Section>
    <T v="note" doux>Les clés restent dans le Trousseau de cet iPhone, chiffrées.</T></Page>;
}
