import type { Profil } from '@/logique/types';
import { maj, rejouerMemoire, useEtat } from '@/services/etat';
import { Page } from '@/ui/base';
import { Materiel } from '@/ui/questions';
export default function MaSalle() { const p = useEtat(e => e.profil!), changer = (x: Partial<Profil>) => { maj({ profil: { ...p, ...x } }); rejouerMemoire(); }; return <Page titre="Ma salle"><Materiel p={p} maj={changer} sansLieu /></Page>; }
