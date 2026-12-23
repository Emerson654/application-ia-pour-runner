import { useCallback, useEffect, useState } from 'react';
import { Linking, View } from 'react-native';
import { jourLong } from '@/logique/dates';
import { allure, duree, virgule } from '@/logique/format';
import { activites, type Activite } from '@/services/strava';
import { Avis, Bouton, Ligne, Liste, Page, T } from '@/ui/base';
/** Lecture en direct, rien n'est gardé ni transmis au coach. */
export default function Strava() {
  const [l, setL] = useState<Activite[]>([]), [page, setPage] = useState(1), [charge, setCharge] = useState(true), [fin, setFin] = useState(false), [err, setErr] = useState('');
  const lire = useCallback(async (p: number) => { setCharge(true); setErr(''); try { const n = await activites(p); setL(x => p === 1 ? n : [...x, ...n]); setFin(n.length < 50); setPage(p); } catch (e) { setErr(e instanceof Error ? e.message : 'Strava ne répond pas.'); } setCharge(false); }, []);
  useEffect(() => { void lire(1); }, [lire]);
  return <Page titre="Strava">{!!err && <Avis ton="attention" titre="Lecture impossible">{err}</Avis>}{l.length > 0 && <Liste>{l.map(a => <Ligne key={a.id} titre={a.nom} detail={`${jourLong(a.debut)} ${a.debut.slice(0, 4)}\n${virgule(a.km, 2)}\u00a0km, ${duree(a.min)}${/Run/.test(a.type) && a.km ? `, ${allure(a.min * 60 / a.km)}\u00a0/km` : ''}${a.fc ? `, ${a.fc}\u00a0bpm` : ''}${a.dplus ? `, ${a.dplus}\u00a0m D+` : ''}`} onPress={() => void Linking.openURL(`https://www.strava.com/activities/${a.id}`)} />)}</Liste>}
    {!fin && <Bouton pleine titre={l.length ? 'Voir plus ancien' : 'Réessayer'} attente={charge} onPress={() => void lire(l.length ? page + 1 : 1)} />}<View><T v="note" doux>Données Strava, affichées seulement ici. Touche une activité pour l’ouvrir sur Strava.</T></View></Page>;
}
