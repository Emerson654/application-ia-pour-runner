import { FunnelDisplay_500Medium, FunnelDisplay_600SemiBold, useFonts } from '@expo-google-fonts/funnel-display';
import * as Notifications from 'expo-notifications';
import { router, Stack } from 'expo-router';
import * as Splash from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { routine } from '@/services/coach';
import { charger, lire, useEtat } from '@/services/etat';
import { activerFond } from '@/services/fond';
import { programmer } from '@/services/rappels';
import { suivre, synchroniser } from '@/services/sante';
import { useC } from '@/ui/theme';
void Splash.preventAutoHideAsync(); charger();
/** À chaque retour dans l'app : lire Santé, préparer le bilan si c'est l'heure, renouveler les rappels. */
let tour: Promise<void> | null = null;
const actualiser = () => tour ??= (async () => { try { await synchroniser(); } catch { /* Santé indisponible : le planning continue */ } try { await routine(); } catch { /* réessayé à la prochaine ouverture */ } await programmer(); })().finally(() => { tour = null; });
/** Toutes ces pages demandent un profil : sans lui, seule l'accueil s'ouvre. */
const PAGES = ['coach', 'bilan', 'seance/[id]', 'salle', 'profil', 'memoire', 'cles', 'reglages'];
/** Ouvertes aussi depuis le questionnaire. Déclarées en dernier, sinon l'une d'elles deviendrait la première page. */
const LIBRES = ['historique', 'strava'];
export default function Racine() {
  const [pret, echec] = useFonts({ FunnelDisplay_500Medium, FunnelDisplay_600SemiBold }), c = useC(), profil = useEtat(e => !!e.profil), active = useEtat(e => e.santeActive), rappels = useEtat(e => e.rappels), seances = useEtat(e => e.seances);
  useEffect(() => { if (pret || echec) void Splash.hideAsync(); }, [pret, echec]);
  useEffect(() => { if (!profil) return; void actualiser(); void activerFond(); const s = AppState.addEventListener('change', x => { if (x === 'active') void actualiser(); }); return () => s.remove(); }, [profil]);
  useEffect(() => suivre(() => void actualiser()), [active]);
  useEffect(() => { if (lire().profil) void programmer(); }, [rappels, seances]);
  useEffect(() => { if (Platform.OS === 'web') return; const ouvrir = (r: Notifications.NotificationResponse | null) => { const u = r?.notification.request.content.data?.url; if (typeof u === 'string' && /^\/(bilan|ressenti\/[\w-]+)?$/.test(u)) router.push(u as '/'); }; void Notifications.getLastNotificationResponseAsync().then(ouvrir); const s = Notifications.addNotificationResponseReceivedListener(ouvrir); return () => s.remove(); }, []);
  if (!pret && !echec) return null;
  return <SafeAreaProvider><StatusBar style="auto" /><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.fond } }}><Stack.Protected guard={profil}><Stack.Screen name="(tabs)" /><Stack.Screen name="ressenti/[id]" options={{ presentation: 'modal' }} /><Stack.Screen name="capture" options={{ presentation: 'modal' }} />{PAGES.map(n => <Stack.Screen key={n} name={n} />)}</Stack.Protected><Stack.Protected guard={!profil}><Stack.Screen name="debut" /></Stack.Protected>{LIBRES.map(n => <Stack.Screen key={n} name={n} />)}</Stack></SafeAreaProvider>;
}
