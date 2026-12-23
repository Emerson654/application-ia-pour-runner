import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import type { Profil } from '@/logique/types';
import { planifier } from '@/services/coach';
import { appliquerAllures, fcMax, lire, maj, seuil, useEtat } from '@/services/etat';
import { Avis, Bouton, Compteur, Ligne, Liste, Page, T } from '@/ui/base';
import { Corps, Dispos, Objectif, Sensations } from '@/ui/questions';
import { allure } from '@/logique/format';
/** Modifier une partie du questionnaire après coup. */
export default function ModifierProfil() {
  const { partie } = useLocalSearchParams<{ partie: string }>(), e = useEtat(x => x), p = e.profil!, [touche, setTouche] = useState(false), [fait, setFait] = useState(false), s = seuil(e), ch = (x: Partial<Profil>) => { maj({ profil: { ...p, ...x } }); if ('seuil' in x) appliquerAllures(); setTouche(true); setFait(false); };
  return <Page titre={{ objectif: 'Objectif', dispos: 'Disponibilités', sensation: 'Sensation', allures: 'Cœur et allures' }[partie] ?? 'Profil'} pied={touche && e.modele ? <Bouton genre="principal" pleine icone={fait ? 'valide' : undefined} titre={fait ? 'Semaine réécrite' : 'Réécrire ma semaine'} inactif={fait} attente={!!e.travail} onPress={async () => { await planifier('profil'); setFait(!lire().echec); }} /> : undefined}>
    {partie === 'objectif' && <Objectif p={p} maj={ch} />}{partie === 'dispos' && <Dispos p={p} maj={ch} />}{partie === 'sensation' && <Sensations p={p} maj={ch} />}
    {partie === 'allures' && <><Avis titre={`Seuil à ${allure(s.seuil)} /km`}>{s.origine === 'saisi' ? 'D’après le temps que tu m’as donné.' : s.origine === 'courses' ? 'Estimé d’après tes meilleures courses des quatre derniers mois.' : 'Valeur de départ, en attendant tes courses.'}</Avis><Liste><Ligne titre="Cœur maximum" detail="Sert à calculer tes zones" droite={<Compteur label="fréquence maximale" valeur={fcMax(e)} min={130} max={220} onChange={x => ch({ fcMax: x })} />} /></Liste><Corps p={p} maj={ch} historique={<></>} />{p.seuil && <Bouton pleine titre="Revenir à l’estimation" onPress={() => ch({ seuil: undefined })} />}</>}
    {!!e.echec && touche && <Avis ton="attention" titre="Je n’ai pas pu réécrire ta semaine">{e.echec}</Avis>}{touche && !fait && <T v="note" doux>Tes changements sont gardés. Le coach en tient compte dimanche, ou tout de suite s’il réécrit la semaine.</T>}</Page>;
}
