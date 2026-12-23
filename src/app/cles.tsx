import { router } from 'expo-router';
import { routine } from '@/services/coach';
import { useEtat } from '@/services/etat';
import { useConnexion } from '@/services/strava';
import { Ligne, Liste, Page, Section } from '@/ui/base';
import { CleGemini } from '@/ui/gemini';
export default function Cles() {
  const archive = useEtat(e => e.archiveLe), nom = useConnexion();
  return <Page titre="Clés et connexions">
    <Section titre="Coach IA, avec Gemini"><CleGemini onActive={() => { void routine().catch(() => undefined); if (router.canGoBack()) router.back(); }} /></Section>
    <Section titre="Strava"><Liste><Ligne icone="chaussure" titre={nom === null ? 'Connecter Strava' : 'Strava connecté'} detail={nom === null ? 'Voir toutes tes activités dans l’app' : nom ? `Compte de ${nom}` : undefined} onPress={() => router.push('/strava')} /><Ligne icone="coach" titre="Historique pour le coach" detail={archive ? 'Importé' : 'L’archive de ton compte, à importer une fois'} onPress={() => router.push('/historique')} /></Liste></Section></Page>;
}
