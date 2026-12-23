import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { lundi } from '@/logique/dates';
import type { Profil } from '@/logique/types';
import { aujourdhui, fcMax, maj, planSur, poserSemaine, seuil, useEtat } from '@/services/etat';
import { Avis, Bouton, Compteur, Ligne, Liste, Page, T } from '@/ui/base';
import { Corps, Dispos, Objectif, Sensations } from '@/ui/questions';
import { allure } from '@/logique/format';
/** Modifier une partie du questionnaire après coup. */
export default function ModifierProfil() {
  const { partie } = useLocalSearchParams<{ partie: string }>(), e = useEtat(x => x), p = e.profil!, [touche, setTouche] = useState(false), [fait, setFait] = useState(false), s = seuil(e), ch = (x: Partial<Profil>) => { maj({ profil: { ...p, ...x } }); setTouche(true); setFait(false); };
  return <Page titre={{ objectif: 'Objectif', dispos: 'Disponibilités', sensation: 'Sensation', allures: 'Cœur et allures' }[partie] ?? 'Profil'} pied={touche ? <Bouton genre="principal" pleine icone={fait ? 'valide' : undefined} titre={fait ? 'Semaine recalculée' : 'Recalculer ma semaine'} inactif={fait} onPress={() => { const l = lundi(aujourdhui()); poserSemaine(l, planSur(l, p.sensation)); setFait(true); }} /> : undefined}>
    {partie === 'objectif' && <Objectif p={p} maj={ch} />}{partie === 'dispos' && <Dispos p={p} maj={ch} />}{partie === 'sensation' && <Sensations p={p} maj={ch} />}
    {partie === 'allures' && <><Avis titre={`Seuil à ${allure(s.seuil)} /km`}>{s.origine === 'saisi' ? 'D’après le temps que tu m’as donné.' : s.origine === 'courses' ? 'Estimé d’après tes meilleures courses des quatre derniers mois.' : 'Valeur de départ, en attendant tes courses.'}</Avis><Liste><Ligne titre="Cœur maximum" detail="Sert à calculer tes zones" droite={<Compteur label="fréquence maximale" valeur={fcMax(e)} min={130} max={220} onChange={x => ch({ fcMax: x })} />} /></Liste><Corps p={p} maj={ch} historique={<></>} />{p.seuil && <Bouton pleine titre="Revenir à l’estimation" onPress={() => ch({ seuil: undefined })} />}</>}
    {touche && !fait && <T v="note" doux>Tes changements sont gardés. Ils s’appliquent au prochain planning, ou tout de suite si tu recalcules la semaine.</T>}</Page>;
}
