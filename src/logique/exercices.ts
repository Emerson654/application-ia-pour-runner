import type { Equip, Exercice, Muscle } from './types';
type Modele = Omit<Exercice, 'series' | 'charge'> & { series?: number; besoin?: keyof Equip; part?: number; deux?: boolean };
const e = (nom: string, muscle: Muscle, r: number | string, repere: string, x: Partial<Modele> = {}): Modele => ({ nom, muscle, ...(typeof r === 'number' ? { reps: r } : { secondes: parseInt(r) }), repere, ...x });
/** Catalogue. `besoin` = matériel indispensable. `part` = fraction de la charge maximale déclarée. */
export const CATALOGUE: Modele[] = [
  e('Squat', 'jambes', 15, 'Talons au sol, dos droit.'), e('Fentes marchées', 'jambes', 10, 'Dix pas par jambe, genou au-dessus du pied.'), e('Chaise contre un mur', 'jambes', '40', 'Cuisses parallèles au sol.'),
  e('Pont fessier', 'jambes', 15, 'Monte le bassin, serre les fessiers en haut.'), e('Mollets debout', 'jambes', 18, 'Monte et descends lentement.'), e('Montée sur une jambe', 'jambes', 10, 'Sur une marche solide, sans élan.'),
  e('Squat gobelet', 'jambes', 10, 'L’haltère contre la poitrine.', { besoin: 'halteres', part: 1 }), e('Soulevé de terre roumain', 'jambes', 10, 'Hanches en arrière, dos plat.', { besoin: 'halteres', part: 1, deux: true }),
  e('Fentes bulgares', 'jambes', 8, 'Pied arrière sur le banc, huit par jambe.', { besoin: 'banc' }), e('Squat à la barre', 'jambes', 8, 'Dans la cage, sécurités réglées.', { besoin: 'cage', part: .6 }), e('Soulevé de terre', 'jambes', 6, 'Barre proche des tibias, dos plat.', { besoin: 'barre', part: .7 }),
  e('Balancé de kettlebell', 'jambes', 15, 'La force vient des hanches.', { besoin: 'kettlebells' }), e('Sauts sur la box', 'jambes', 8, 'Redescends en marchant.', { besoin: 'box' }), e('Marche latérale avec élastique', 'jambes', 12, 'Élastique au-dessus des genoux.', { besoin: 'elastiques' }), e('Flexion des jambes au ballon', 'jambes', 12, 'Bassin haut, ramène le ballon.', { besoin: 'ballon' }),
  e('Pompes', 'pectoraux', 10, 'Sur les genoux si besoin, corps aligné.'), e('Pompes inclinées', 'pectoraux', 12, 'Mains sur un support stable.'), e('Pompes larges', 'pectoraux', 10, 'Mains plus écartées que les épaules.'),
  e('Développé couché', 'pectoraux', 8, 'Barre contrôlée, omoplates serrées.', { besoin: 'barre', part: .5 }), e('Développé aux haltères', 'pectoraux', 10, 'Allongé, coudes à 45 degrés.', { besoin: 'halteres', part: 1, deux: true }), e('Écarté couché', 'pectoraux', 12, 'Coudes légèrement pliés, amplitude confortable.', { besoin: 'banc', part: .6, deux: true }),
  e('Superman', 'dos', 12, 'Lève bras et jambes, regard au sol.'), e('Rowing à l’haltère', 'dos', 10, 'Tire le coude vers la hanche.', { besoin: 'halteres', part: 1 }), e('Tractions', 'dos', 5, 'Aide-toi d’un élastique si besoin.', { besoin: 'traction' }), e('Tirage à l’élastique', 'dos', 15, 'Serre les omoplates.', { besoin: 'elastiques' }),
  e('Pompes piquées', 'epaules', 8, 'Hanches hautes, tête vers le sol.'), e('Développé militaire', 'epaules', 10, 'Debout, abdos serrés.', { besoin: 'halteres', part: .7, deux: true }), e('Élévations latérales', 'epaules', 12, 'Monte à hauteur d’épaule.', { besoin: 'halteres', part: .4, deux: true }),
  e('Dips sur une chaise', 'bras', 10, 'Chaise calée contre un mur.'), e('Curl biceps', 'bras', 12, 'Coudes fixes.', { besoin: 'halteres', part: .6, deux: true }),
  e('Gainage', 'gainage', '40', 'Sur les avant-bras, bassin aligné.'), e('Gainage latéral', 'gainage', '30', 'Trente secondes de chaque côté.'), e('Oiseau et chien', 'gainage', 10, 'Bras et jambe opposés, sans cambrer.'), e('Insecte mort', 'gainage', 10, 'Bas du dos collé au sol.'), e('Rameur au ballon', 'gainage', 10, 'Avance lentement, abdos serrés.', { besoin: 'ballon' }),
];
export const possibles = (q: Equip) => CATALOGUE.filter(x => !x.besoin || !!q[x.besoin]);
const demi = (kg: number) => Math.max(2, Math.round(kg / 2) * 2);
function charge(m: Modele, q: Equip): string | undefined {
  if (!m.part) return undefined;
  if (m.besoin === 'barre' || m.besoin === 'cage') return q.barre ? `${Math.max(20, Math.round(q.barre * m.part / 5) * 5)}\u00a0kg` : undefined;
  if (!q.halteres) return undefined;
  const kg = demi(q.halteres * m.part * .85);
  return m.deux ? `2\u00a0×\u00a0${kg}\u00a0kg` : `${kg}\u00a0kg`;
}
export const versExercice = (m: Modele, q: Equip, series = 3): Exercice => ({ nom: m.nom, series: m.series ?? series, reps: m.reps, secondes: m.secondes, muscle: m.muscle, materiel: m.besoin, repere: m.repere, charge: charge(m, q) });
const sain = (m: Modele, genes: string[]) => !(genes.some(g => ['Genou', 'Tendon', 'Mollet', 'Pied'].includes(g)) && /Saut|Fentes|Montée|Balancé/.test(m.nom)) && !(genes.includes('Dos') && /Soulevé|Balancé|barre/.test(m.nom)) && !(genes.includes('Mollet') && /Mollets/.test(m.nom));
/** Une séance de renfo : jambes et gainage d'abord, un peu de haut du corps, puis les muscles demandés. */
export function composerRenfo(q: Equip, muscles: Muscle[], graine: number, genes: string[] = [], series = 3): Exercice[] {
  const l = possibles(q).filter(m => sain(m, genes)), pris = new Set<string>(), out: Exercice[] = [];
  const prendre = (mu: Muscle, n: number) => { const c = l.filter(m => m.muscle === mu && !pris.has(m.nom)).sort((a, b) => Number(!!b.besoin) - Number(!!a.besoin)); if (!c.length) return; const avec = c.filter(m => m.besoin), base = avec.length >= n ? avec : c; for (let i = 0; i < n; i++) { const m = base[(graine + i) % base.length]; if (m && !pris.has(m.nom)) { pris.add(m.nom); out.push(versExercice(m, q, series)); } } };
  prendre('jambes', muscles.length ? 2 : 3);
  for (const m of muscles) prendre(m, m === 'jambes' || m === 'gainage' ? 1 : 2);
  if (!muscles.length) prendre((['pectoraux', 'dos', 'epaules'] as Muscle[])[graine % 3], 1);
  prendre('gainage', 1);
  return out.slice(0, 8);
}
export const trouver = (nom: string) => { const n = nom.toLowerCase().trim().replace(/s$/, ''); return CATALOGUE.find(m => m.nom.toLowerCase().replace(/s$/, '') === n) ?? CATALOGUE.find(m => m.nom.toLowerCase().includes(n)); };
