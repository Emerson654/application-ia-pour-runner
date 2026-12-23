import { useState } from 'react';
import type { Profil } from '@/logique/types';
import { planifier } from '@/services/coach';
import { aujourdhui, lire, maj, useEtat } from '@/services/etat';
import { Avis, Bouton, Page } from '@/ui/base';
import { Materiel } from '@/ui/questions';
export default function MaSalle() {
  const p = useEtat(e => e.profil!), modele = useEtat(e => e.modele), travail = useEtat(e => e.travail), echec = useEtat(e => e.echec), renfo = useEtat(e => e.seances.some(s => s.type === 'renfo' && s.statut === 'prevue' && s.date >= aujourdhui())), [touche, setTouche] = useState(false), [fait, setFait] = useState(false);
  return <Page titre="Ma salle" pied={touche && modele && renfo ? <Bouton genre="principal" pleine icone={fait ? 'valide' : undefined} titre={fait ? 'Séances adaptées' : 'Adapter mes séances'} inactif={fait} attente={!!travail} onPress={async () => { await planifier('profil'); setFait(!lire().echec); }} /> : undefined}>
    {touche && !!echec && <Avis ton="attention" titre="Je n’ai pas pu adapter tes séances">{echec}</Avis>}<Materiel p={p} maj={(x: Partial<Profil>) => { maj({ profil: { ...p, ...x } }); setTouche(true); setFait(false); }} sansLieu /></Page>;
}
