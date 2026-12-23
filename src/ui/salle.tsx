import type { ReactElement } from 'react';
import { createContext, useContext, useId, useMemo } from 'react';
import { View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, Path, Polygon, Polyline } from 'react-native-svg';
import type { Equip } from '@/logique/types';
import { mele, useC, useSombre, type Couleurs } from './theme';
import { Compteur, Interrupteur, Liste, T } from './base';
/* Salle isométrique : x vers la droite, y vers la gauche, z vers le haut. Lumière en haut à gauche.
   Faces : t (dessus), l (côté gauche), r (côté droit, dans l'ombre). */
type V3 = [number, number, number]; type P2 = [number, number]; type Fc = 't' | 'l' | 'r';
type M = 'mur' | 'sol' | 'bois' | 'cadre' | 'metal' | 'caoutchouc' | 'banc' | 'tapis' | 'plante' | 'piste' | 'bien' | 'ecran';
const Teintes = createContext<(m: M, f: Fc) => string>(() => '#000');
const teintes = (c: Couleurs) => { const b: Record<M, string> = { mur: c.mur, sol: c.sol, bois: c.bois, cadre: c.cadre, metal: c.metal, caoutchouc: c.caoutchouc, banc: c.toile, tapis: c.ciel, plante: c.plante, piste: c.piste, bien: c.plante, ecran: c.ciel }; return (m: M, f: Fc) => f === 't' ? m === 'sol' ? b[m] : mele(b[m], '#ffffff', .12) : f === 'l' ? b[m] : mele(b[m], '#0b1820', m === 'mur' ? .08 : .2); };
const U = 17, OX = 172, OY = 128, r1 = (n: number) => Math.round(n * 10) / 10;
const P = (x: number, y: number, z: number): P2 => [r1((x - y) * .866 * U + OX), r1((x + y) * .5 * U - z * U + OY)];
const pts = (a: P2[]) => a.map(p => p.join(',')).join(' ');
const F = ({ p, m, f }: { p: P2[]; m: M; f: Fc }) => { const c = useContext(Teintes); return <Polygon points={pts(p)} fill={c(m, f)} />; };
const Tr = ({ d, m, e }: { d: string; m: M; e: number }) => { const c = useContext(Teintes); return <Path d={d} fill="none" stroke={c(m, 'l')} strokeWidth={e} strokeLinecap="round" strokeLinejoin="round" />; };
function Bloc({ a: [x, y, z], t: [w, d, h], m }: { a: V3; t: V3; m: M }) { return <G><F m={m} f="l" p={[P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)]} /><F m={m} f="r" p={[P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)]} /><F m={m} f="t" p={[P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)]} /></G>; }
const cercle = (axe: string, [x, y, z]: V3, r: number, n = 24): P2[] => Array.from({ length: n }, (_, i) => { const c = Math.cos(i / n * 6.2832) * r, s = Math.sin(i / n * 6.2832) * r; return axe === 'x' ? P(x, y + c, z + s) : axe === 'y' ? P(x + c, y, z + s) : P(x + c, y + s, z); });
function enveloppe(q: P2[]): P2[] { const p = [...q].sort((a, b) => a[0] - b[0] || a[1] - b[1]), k = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const demi = (l: P2[]) => { const h: P2[] = []; for (const v of l) { while (h.length > 1 && k(h[h.length - 2], h[h.length - 1], v) <= 0) h.pop(); h.push(v); } h.pop(); return h; }; return [...demi(p), ...demi([...p].reverse())]; }
function Cyl({ axe, a: [x, y, z], l, r, m, moyeu }: { axe: 'x' | 'y' | 'z'; a: V3; l: number; r: number; m: M; moyeu?: M }) { const b: V3 = axe === 'x' ? [x + l, y, z] : axe === 'y' ? [x, y + l, z] : [x, y, z + l], f: Fc = axe === 'x' ? 'r' : axe === 'y' ? 'l' : 't', c: Fc = axe === 'z' ? 'l' : 't'; return <G><F m={m} f={c} p={enveloppe([...cercle(axe, [x, y, z], r), ...cercle(axe, b, r)])} /><F m={m} f={f} p={cercle(axe, b, r)} />{moyeu && <F m={moyeu} f={f} p={cercle(axe, b, r * .32)} />}</G>; }
const Trait = ({ p, m, e = 3, f = 'l' }: { p: V3[]; m: M; e?: number; f?: Fc }) => { const c = useContext(Teintes); return <Polyline points={pts(p.map(q => P(...q)))} fill="none" stroke={c(m, f)} strokeWidth={e} strokeLinecap="round" strokeLinejoin="round" />; };
const Ombre = ({ a: [x, y], t: [w, d] }: { a: P2; t: P2 }) => <Polygon fill="#0b1820" fillOpacity={.13} points={pts([P(x, y, 0), P(x + w, y, 0), P(x + w, y + d, 0), P(x, y + d, 0)])} />;
const Boule = ({ a, r, m }: { a: V3; r: number; m: M }) => { const c = useContext(Teintes), id = useId().replace(/[^\w]/g, ''), [x, y] = P(...a), R = r * U; return <G><Defs><ClipPath id={id}><Circle cx={x} cy={y} r={R} /></ClipPath></Defs><Circle cx={x} cy={y} r={R} fill={c(m, 't')} /><Path clipPath={`url(#${id})`} fill={c(m, 'r')} d={`M${x + R} ${y - R}A${R * 1.75} ${R * 1.75} 0 0 1 ${x - R} ${y + R * .75}V${y + R}H${x + R}z`} /></G>; };

function Plante() { const face = useContext(Teintes); const [x, y] = P(.7, 9.3, .8); return <G><Ombre a={[.4, 9]} t={[.8, .7]} /><Cyl axe="z" a={[.7, 9.3, 0]} l={.75} r={.32} m="piste" />{[[-13, -22, -18], [12, -24, 16], [-4, -34, -4], [15, -12, 20], [-15, -9, -20]].map(([a, b, c], i) => <Path key={i} fill={face('plante', i % 2 ? 'l' : 't')} d={`M${x} ${y}Q${x + c} ${y + b * .4} ${x + a} ${y + b}Q${x + c * .1} ${y + b * .7} ${x} ${y}z`} />)}</G>;  }
function Haltere({ a: [x, y, z], r }: { a: V3; r: number }) { return <G><Cyl axe="y" a={[x, y, z]} l={.26} r={r} m="caoutchouc" /><Cyl axe="y" a={[x, y + .26, z]} l={.36} r={.07} m="metal" /><Cyl axe="y" a={[x, y + .62, z]} l={.26} r={r} m="caoutchouc" moyeu="metal" /></G>; }
const disques = (kg: number) => { const c = Math.max(0, (kg - 20) / 2), d: number[] = []; let r = c; for (const [k, ray] of [[20, .98], [10, .76], [5, .56], [2.5, .42]]) while (r >= k && d.length < 4) { d.push(ray); r -= k; } return d; };
function Barre({ x, y, z, kg }: { x: number; y: number; z: number; kg: number }) {
  const d = disques(kg);
  return <G>{[...d].map((r, i) => <Cyl key={'g' + i} axe="x" a={[x + .55 - i * .22 - .2, y, z]} l={.18} r={r} m={i ? 'caoutchouc' : 'piste'} />).reverse()}
    <Cyl axe="x" a={[x - .1, y, z]} l={5} r={.07} m="metal" />{d.map((r, i) => <Cyl key={'d' + i} axe="x" a={[x + 4.2 + i * .22, y, z]} l={.18} r={r} m={i ? 'caoutchouc' : 'piste'} moyeu="metal" />)}<Cyl axe="x" a={[x + 4.2 + d.length * .22, y, z]} l={.4} r={.07} m="metal" /></G>;
}
type Piece = (v: number, s: Equip) => ReactElement;
const PIECES: Record<string, Piece> = {
  halteres: v => { const n = Math.max(1, Math.min(6, Math.ceil(v / 5))); return <G><Ombre a={[4.4, .3]} t={[4.5, 1.7]} />
    {[4.5, 8.5].map(x => <Bloc key={x} a={[x, .4, 0]} t={[.2, 1.1, 1.5]} m="cadre" />)}<Bloc a={[4.7, .4, .5]} t={[3.8, 1, .14]} m="cadre" />{n > 3 && Array.from({ length: n - 3 }, (_, i) => <Haltere key={i} a={[5.2 + i * 1.3, .5, 1]} r={.3} />)}
    <Bloc a={[4.7, .4, 1.4]} t={[3.8, 1.1, .14]} m="cadre" />{Array.from({ length: Math.min(3, n) }, (_, i) => <G key={i}><Haltere a={[5 + i * 1.28, .45, 1.8]} r={.2 + i * .035} /><Haltere a={[5.5 + i * 1.28, .45, 1.8]} r={.2 + i * .035} /></G>)}</G>; },
  banc: () => <G><Ombre a={[4, 3.6]} t={[1.7, 3.6]} /><Bloc a={[4.2, 3.9, 0]} t={[1.1, .25, .8]} m="cadre" /><Bloc a={[4.2, 6.2, 0]} t={[1.1, .25, .8]} m="cadre" /><Bloc a={[4.55, 4, .55]} t={[.35, 2.3, .2]} m="cadre" /><Bloc a={[4.15, 3.5, .8]} t={[1.2, 3.1, .3]} m="banc" /></G>,
  supports: () => <G>{[3.3, 6].map(x => <G key={x}><Bloc a={[x, 2.9, 0]} t={[.22, 1.2, .14]} m="cadre" /><Bloc a={[x, 3.3, 0]} t={[.22, .22, 2.3]} m="cadre" /></G>)}</G>,
  barre: (v, s) => s.cage ? <Barre x={.1} y={2.75} z={3.1} kg={v} /> : s.banc ? <Barre x={2.4} y={3.5} z={2.5} kg={v} /> : <G><Ombre a={[2.9, 3.6]} t={[5, .8]} /><Barre x={2.7} y={4} z={disques(v)[0] || .1} kg={v} /></G>,
  cageAr: () => <G><Ombre a={[.8, .8]} t={[3, 2.4]} />{[[.9, .7], [3.3, .7]].map(([x, y]) => <Bloc key={x} a={[x, y, 0]} t={[.22, .22, 5.2]} m="cadre" />)}<Bloc a={[.9, .7, 5]} t={[2.6, .22, .22]} m="cadre" /></G>,
  cageAv: () => <G>{[[.9, 2.4], [3.3, 2.4]].map(([x, y]) => <G key={x}><Bloc a={[x, y, 0]} t={[.22, .22, 5.2]} m="cadre" /><Bloc a={[x, .9, 5]} t={[.22, 1.7, .22]} m="cadre" /></G>)}<Bloc a={[.9, 2.4, 5]} t={[2.6, .22, .22]} m="cadre" /></G>,
  kettlebells: v => <G>{Array.from({ length: Math.min(4, v) }, (_, i) => { const x = 9.2, y = 2.1 + i * .95, r = .3 + i * .04; const [a, b] = P(x, y, r * 2); return <G key={i}><Ombre a={[x - .3, y - .3]} t={[.8, .7]} /><Tr m="caoutchouc" e={3} d={`M${a - 4.5} ${b + 2}c-1-9 10-9 9 0`} /><Boule a={[x, y, r]} r={r} m="caoutchouc" /></G>; })}</G>,
  tapisCourse: () => <G><Ombre a={[7.6, 5.5]} t={[2.4, 4.3]} />
    <Bloc a={[7.6, 5.8, 0]} t={[2.1, 3.7, .3]} m="cadre" /><F m="caoutchouc" f="t" p={[P(7.9, 6.4, .31), P(9.4, 6.4, .31), P(9.4, 9.35, .31), P(7.9, 9.35, .31)]} />
    <Bloc a={[7.6, 5.8, .3]} t={[.18, .3, 2.3]} m="cadre" /><Bloc a={[9.52, 5.8, .3]} t={[.18, .3, 2.3]} m="cadre" /><Bloc a={[7.6, 5.8, .3]} t={[2.1, .5, .3]} m="metal" /><Bloc a={[7.6, 5.7, 2.5]} t={[2.1, .4, .75]} m="cadre" /><F m="ecran" f="t" p={[P(7.9, 6.11, 2.65), P(9.4, 6.11, 2.65), P(9.4, 6.11, 3.1), P(7.9, 6.11, 3.1)]} />
    <Trait m="metal" e={3} p={[[7.69, 6, 2.2], [7.69, 7.6, 1.9]]} /><Trait m="metal" e={3} p={[[9.6, 6, 2.2], [9.6, 7.6, 1.9]]} /></G>,
  velo: () => <G><Ombre a={[.9, 5.6]} t={[1.5, 3.4]} /><Bloc a={[1, 5.8, 0]} t={[1.2, .22, .15]} m="cadre" /><Bloc a={[1, 8.4, 0]} t={[1.2, .22, .15]} m="cadre" />
    <Trait m="cadre" e={5} p={[[1.6, 5.9, .1], [1.6, 8.5, .1]]} /><Cyl axe="x" a={[1.5, 6.2, .95]} l={.22} r={.78} m="caoutchouc" moyeu="piste" />
    <Trait m="piste" e={5} p={[[1.65, 6.2, 1], [1.65, 6.7, 2.4]]} f="t" /><Trait m="piste" e={5} f="t" p={[[1.65, 6.6, 2], [1.65, 7.5, .8], [1.65, 8, 2.1]]} /><Trait m="piste" e={5} f="t" p={[[1.65, 6.62, 2.1], [1.65, 7.95, 1.95]]} />
    <Trait m="cadre" e={3} p={[[1.65, 8, 2.1], [1.65, 8.1, 2.5]]} /><Bloc a={[1.42, 7.75, 2.5]} t={[.45, .8, .16]} m="caoutchouc" /><Trait m="cadre" e={4} p={[[1.1, 6.5, 2.75], [2.2, 6.5, 2.75]]} /><Trait m="cadre" e={3} p={[[1.65, 6.7, 2.4], [1.65, 6.5, 2.75]]} /><Cyl axe="x" a={[1.7, 7.45, .85]} l={.12} r={.26} m="metal" /><Trait m="metal" e={2.5} p={[[1.82, 7.45, .85], [1.95, 7.75, .5], [2.15, 7.75, .5]]} /></G>,
  traction: () => <G>{[3.5, 5.7].map(y => <Bloc key={y} a={[0, y, 5.6]} t={[1, .18, .18]} m="cadre" />)}<Cyl axe="y" a={[1, 3.3, 5.7]} l={2.8} r={.09} m="metal" /></G>,
  elastiques: () => <G>{([['piste', 0, 1.7], ['banc', .32, 2.1], ['bien', .64, 1.4]] as [M, number, number][]).map(([m, d, h]) => { const [x, y] = P(.05, 4.2 + d, 4.9); return <G key={m}><Tr m={m as M} e={3} d={`M${x - 2} ${y}q-3 ${h * U * .9} 0 ${h * U}q4 4 5 0q1-${h * U * .4}-2-${h * U}`} /></G>; })}<Trait m="metal" e={3} p={[[.05, 4.1, 4.95], [.05, 5.1, 4.95]]} /></G>,
  corde: () => { const [x, y] = P(.05, 8.9, 4.3); return <G><Tr m="piste" e={2.2} d={`M${x - 3} ${y}c-12 26-8 44 2 44s12-16 4-42`} /><Tr m="caoutchouc" e={4} d={`M${x - 3} ${y}v8M${x + 3} ${y + 2}v8`} /></G>; },
  mat: () => <G><Bloc a={[3.3, 7.6, 0]} t={[3.2, 1.6, .08]} m="tapis" /></G>,
  rouleau: () => <G><Ombre a={[3.5, 7.9]} t={[.9, 1.3]} /><Cyl axe="y" a={[3.9, 7.8, .38]} l={1.2} r={.3} m="piste" moyeu="caoutchouc" /></G>,
  ballon: () => <G><Ombre a={[2.2, 4.2]} t={[1.4, 1.3]} /><Boule a={[2.7, 4.7, .8]} r={.8} m="banc" /></G>,
  box: () => <G><Ombre a={[7, 2.4]} t={[1.4, 1.3]} /><Bloc a={[7.1, 2.3, 0]} t={[1.2, 1.1, 1]} m="bois" /></G>,
  plante: () => { return <Plante />; },
  chaussures: () => <G>{[0, .5].map(d => <G key={d}><Bloc a={[5.6 + d, 9.2, 0]} t={[.32, .75, .1]} m="metal" /><Bloc a={[5.6 + d, 9.2, .1]} t={[.32, .4, .26]} m="piste" /><Bloc a={[5.6 + d, 9.6, .1]} t={[.32, .32, .12]} m="piste" /></G>)}</G>,
};
const ORDRE: string[] = ['traction', 'elastiques', 'corde', 'cageAr', 'halteres', 'cageAv', 'kettlebells', 'box', 'ballon', 'supports', 'banc', 'barre', 'velo', 'tapisCourse', 'mat', 'rouleau', 'chaussures', 'plante'];
export const MATERIEL: { id: keyof Equip; nom: string; detail?: string; unite?: string; depart?: number; pas?: number; min?: number; max?: number }[] = [
  { id: 'halteres', nom: 'Haltères', detail: 'jusqu’à', unite: 'kg', depart: 12, pas: 2, min: 2, max: 40 },
  { id: 'barre', nom: 'Barre et disques', detail: 'au total', unite: 'kg', depart: 60, pas: 5, min: 20, max: 180 },
  { id: 'banc', nom: 'Banc de développé couché' }, { id: 'cage', nom: 'Cage à squat' },
  { id: 'kettlebells', nom: 'Kettlebells', detail: 'nombre', unite: '', depart: 2, pas: 1, min: 1, max: 4 },
  { id: 'traction', nom: 'Barre de traction' }, { id: 'elastiques', nom: 'Élastiques' }, { id: 'box', nom: 'Box de saut' },
  { id: 'ballon', nom: 'Swiss ball' }, { id: 'rouleau', nom: 'Rouleau de massage' }, { id: 'corde', nom: 'Corde à sauter' },
  { id: 'tapisCourse', nom: 'Tapis de course' }, { id: 'velo', nom: 'Vélo d’appartement' }];
export const COMPLETE: Equip = { halteres: 30, barre: 100, banc: true, cage: true, kettlebells: 4, traction: true, elastiques: true, box: true, rouleau: true, corde: true, tapisCourse: true, velo: true, ballon: true };
export const MAISON: Equip = { halteres: 12, banc: true, elastiques: true };
export function Salle({ equip, focus }: { equip: Equip; focus?: string }) {
  const c = useC(), sombre = useSombre(), t = useMemo(() => teintes(c), [c]), e = equip as Record<string, number | boolean | undefined>;
  const on = (k: string) => k.startsWith('cage') ? equip.cage : k === 'supports' ? equip.banc && equip.barre && !equip.cage : ['mat', 'chaussures', 'plante'].includes(k) || e[k];
  const base = (k: string) => k.replace(/A[rv]$/, '').replace('supports', 'banc'), ordre = equip.barre && equip.cage ? ORDRE.filter(k => k !== 'barre').flatMap(k => k === 'cageAv' ? ['cageAv', 'barre'] : [k]) : ORDRE, pt = (x: number, z: number) => P(x, .01, z), q = (x: number, z: number) => pt(x, z).join(' ');
  const liste = MATERIEL.filter(m => equip[m.id]).map(m => m.nom);
  return <View accessible accessibilityRole="image" accessibilityLabel={liste.length ? 'Ta salle : ' + liste.join(', ') : 'Ta salle, au poids du corps'} style={{ marginHorizontal: -8, aspectRatio: 344 / 312 }}><Svg width="100%" height="100%" viewBox="0 0 344 312"><Teintes.Provider value={t}>
    <Bloc a={[-.25, -.25, -.35]} t={[10.25, 10.25, .35]} m="sol" /><F m="sol" f="t" p={[P(0, 0, 0), P(10, 0, 0), P(10, 10, 0), P(0, 10, 0)]} />{[2, 4, 6, 8].map(y => <Polyline key={y} fill="none" stroke="#0b1820" strokeOpacity={.09} points={pts([P(0, y, 0), P(10, y, 0)])} />)}
    <F m="mur" f="l" p={[P(0, 0, 0), P(10, 0, 0), P(10, 0, 6.8), P(0, 0, 6.8)]} /><F m="mur" f="r" p={[P(0, 0, 0), P(0, 10, 0), P(0, 10, 6.8), P(0, 0, 6.8)]} /><F m="mur" f="t" p={[P(-.25, -.25, 6.8), P(10, -.25, 6.8), P(10, 0, 6.8), P(0, 0, 6.8), P(0, 10, 6.8), P(-.25, 10, 6.8)]} /><F m="mur" f="l" p={[P(-.25, 10, -.35), P(0, 10, -.35), P(0, 10, 6.8), P(-.25, 10, 6.8)]} /><F m="mur" f="r" p={[P(10, -.25, -.35), P(10, 0, -.35), P(10, 0, 6.8), P(10, -.25, 6.8)]} />
    <Polygon fill={c.ciel} points={pts([pt(4.4, 2.9), pt(9, 2.9), pt(9, 5.9), pt(4.4, 5.9)])} /><Path fill={c.facile} fillOpacity={.55} d={`M${q(4.4, 2.9)}L${q(4.4, 3.5)}C${q(5.4, 3.5)} ${q(5.7, 4.5)} ${q(6.6, 4.5)}S${q(7.7, 3.9)} ${q(9, 4)}L${q(9, 2.9)}z`} /><Polygon fill={c.piste} points={pts(Array.from({ length: 24 }, (_, i) => pt(6.6 + .33 * Math.cos(i / 24 * 6.2832), 5.2 + .33 * Math.sin(i / 24 * 6.2832))))} /><Polygon fill="none" stroke={sombre ? '#0B141B' : '#fff'} strokeWidth={4} strokeLinejoin="round" points={pts([pt(4.4, 2.9), pt(9, 2.9), pt(9, 5.9), pt(4.4, 5.9)])} />
    <Polygon fill={c.cielClair} stroke={c.metal} strokeWidth={2} strokeLinejoin="round" points={pts([P(.01, 5.7, 1), P(.01, 8.2, 1), P(.01, 8.2, 5), P(.01, 5.7, 5)])} /><Polygon fill={c.fond} fillOpacity={.4} points={pts([P(.01, 6.3, 1), P(.01, 6.9, 1), P(.01, 7.9, 5), P(.01, 7.3, 5)])} />
    {ordre.filter(on).map(k => <G key={k} opacity={focus && focus !== base(k) ? .28 : 1}>{PIECES[k](Number(e[base(k)]) || 0, equip)}</G>)}</Teintes.Provider></Svg></View>;
}
export function Inventaire({ equip, onChange }: { equip: Equip; onChange: (e: Equip) => void }) {
  return <Liste>{MATERIEL.map(m => { const v = equip[m.id]; return <View key={m.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 60, paddingVertical: 8, paddingHorizontal: 16 }}><View style={{ flex: 1 }}><T v="fort">{m.nom}</T>{!!m.depart && !!v && <T v="note" doux>{m.detail}</T>}</View>{!!m.depart && !!v && <Compteur label={m.nom} valeur={Number(v)} min={m.min!} max={m.max!} pas={m.pas} unite={m.unite} onChange={x => onChange({ ...equip, [m.id]: x })} />}<Interrupteur label={m.nom} actif={!!v} onChange={x => onChange({ ...equip, [m.id]: x ? m.depart ?? true : undefined })} /></View>; })}</Liste>;
}
