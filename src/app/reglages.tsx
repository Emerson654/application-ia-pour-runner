import { router } from 'expo-router';
import { Alert, Platform } from 'react-native';
import { jourLong } from '@/logique/dates';
import { allure, minuscule, temps } from '@/logique/format';
import { maj, seuil, toutEffacer, useEtat } from '@/services/etat';
import { fournisseur } from '@/services/ia';
import { demander } from '@/services/rappels';
import { disponible } from '@/services/sante';
import { useConnexion } from '@/services/strava';
import { Interrupteur, Ligne, Liste, Page, Section, T } from '@/ui/base';
import { MATERIEL } from '@/ui/salle';
import { useC } from '@/ui/theme';
const OBJ = { progresser: 'Progresser, sans date', rythme: 'Garder le rythme', reprendre: 'Reprendre en douceur' };
export default function Reglages() {
  const c = useC(), strava = useConnexion(), e = useEtat(x => x), p = e.profil!, r = e.rappels, aller = (partie: string) => router.push({ pathname: '/profil', params: { partie } }), mat = MATERIEL.filter(m => p.equip[m.id]).map((m, i) => i ? minuscule(m.nom) : m.nom), rappel = (k: keyof typeof r) => (v: boolean) => { if (v) void demander(); maj({ rappels: { ...r, [k]: v } }); };
  const effacer = () => { const ok = () => { void toutEffacer(); }; if (Platform.OS === 'web') ok(); else Alert.alert('Tout effacer ?', 'Planning, historique, messages, mémoire et clés seront supprimés de cet iPhone. C’est définitif.', [{ text: 'Annuler', style: 'cancel' }, { text: 'Tout effacer', style: 'destructive', onPress: ok }]); };
  return <Page titre="Réglages">
    <Section titre="Entraînement"><Liste><Ligne icone="objectif" titre="Objectif" detail={p.objectif === 'course' && p.dateCourse ? `${p.distance}${p.tempsVise ? ` en ${temps(p.tempsVise)}` : ''}, ${minuscule(jourLong(p.dateCourse))}` : p.objectif === 'course' ? p.distance : OBJ[p.objectif]} onPress={() => aller('objectif')} /><Ligne icone="planning" titre="Disponibilités" detail={`${p.jours.length} jour${p.jours.length > 1 ? 's' : ''}, ${p.minutesMax} min au maximum en semaine`} onPress={() => aller('dispos')} /><Ligne icone="aujourdhui" titre="Sensation" detail={{ frais: 'Frais', regulier: 'Régulier', pousse: 'Poussé' }[p.sensation]} onPress={() => aller('sensation')} /><Ligne icone="allure" titre="Cœur et allures" detail={`Seuil à ${allure(seuil(e).seuil)} /km`} onPress={() => aller('allures')} /><Ligne icone="salle" titre="Ma salle" detail={mat.length ? mat.slice(0, 3).join(', ') + (mat.length > 3 ? '…' : '') : 'Au poids du corps'} onPress={() => router.push('/salle')} /></Liste></Section>
    <Section titre="Coach"><Liste><Ligne icone="coach" titre="Clés et connexions" detail={e.ia ? `${fournisseur(e.ia.fournisseur).nom} actif` : 'IA à choisir'} onPress={() => router.push('/cles')} /><Ligne icone="valide" titre="Ce que le coach retient" detail={`${e.souvenirs.length} souvenir${e.souvenirs.length > 1 ? 's' : ''}`} onPress={() => router.push('/memoire')} /></Liste></Section>
    <Section titre="Sources"><Liste><Ligne icone="sante" titre="Apple Santé" detail={e.santeActive ? 'Relié, lu par le coach' : disponible() ? 'À relier dans l’onglet Santé' : 'Disponible sur iPhone'} onPress={() => router.navigate('/sante')} /><Ligne icone="chaussure" titre={strava === null ? 'Connecter Strava' : 'Strava'} detail={strava === null ? 'Voir toutes tes activités dans l’app' : strava ? `Compte de ${strava}` : 'Connecté'} onPress={() => router.push('/strava')} /><Ligne icone="distance" titre="Historique pour le coach" detail={e.archiveLe ? `${e.courses.length.toLocaleString('fr-FR')} courses` : 'Importer l’archive Strava'} onPress={() => router.push('/historique')} /></Liste></Section>
    <Section titre="Rappels"><Liste><Ligne titre="Séance du jour" detail="À 7 h 30" droite={<Interrupteur label="Séance du jour" actif={r.seance} onChange={rappel('seance')} />} /><Ligne titre="Ressenti" detail="À 20 h les jours de séance" droite={<Interrupteur label="Ressenti" actif={r.ressenti} onChange={rappel('ressenti')} />} /><Ligne titre="Bilan du dimanche" detail="À 18 h" droite={<Interrupteur label="Bilan du dimanche" actif={r.bilan} onChange={rappel('bilan')} />} /></Liste></Section>
    <Section titre="Tes données"><Liste><Ligne icone="info" titre="Ce que l’IA voit" detail="Séances, courses, cœur, sommeil, poids, ressentis et messages sont envoyés à l’IA que tu as choisie quand tu parles au coach ou que tu demandes un bilan. Jamais ton nom ni tes tracés GPS." /><Ligne icone="fermer" titre="Tout effacer" detail="Supprime tout de cet iPhone" rouge onPress={effacer} /></Liste></Section>
    <T v="note" couleur={c.encreDouce}>Tout est gardé sur cet iPhone, sans compte ni serveur. Le thème clair ou sombre suit celui du téléphone.</T></Page>;
}
