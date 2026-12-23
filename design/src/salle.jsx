import React from 'react';
import { cx, Icone, Compteur, Interrupteur } from './base.jsx';
/* Salle isométrique : x vers la droite, y vers la gauche, z vers le haut. Lumière venant du haut à gauche.
   Faces : t (dessus, claire), l (côté gauche, moyenne), r (côté droit, sombre). */
const U = 17, OX = 172, OY = 128, r1 = n => Math.round(n * 10) / 10;
const P = (x, y, z) => [r1((x - y) * .866 * U + OX), r1((x + y) * .5 * U - z * U + OY)];
const pts = a => a.map(p => p.join(',')).join(' ');
const F = ({ p, m, f }) => <polygon points={pts(p)} className={`m-${m} ${f}`} />;
export function Bloc({ a: [x, y, z], t: [w, d, h], m }) {
  return <g><F m={m} f="l" p={[P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)]} /><F m={m} f="r" p={[P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)]} /><F m={m} f="t" p={[P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)]} /></g>;
}
const cercle = (axe, [x, y, z], r, n = 28) => Array.from({ length: n }, (_, i) => { const c = Math.cos(i / n * 6.2832) * r, s = Math.sin(i / n * 6.2832) * r; return axe === 'x' ? P(x, y + c, z + s) : axe === 'y' ? P(x + c, y, z + s) : P(x + c, y + s, z); });
function enveloppe(p) { p = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const k = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const demi = q => { const h = []; for (const v of q) { while (h.length > 1 && k(h[h.length - 2], h[h.length - 1], v) <= 0) h.pop(); h.push(v); } h.pop(); return h; }; return [...demi(p), ...demi(p.reverse())]; }
export function Cyl({ axe, a: [x, y, z], l, r, m, moyeu }) {
  const b = axe === 'x' ? [x + l, y, z] : axe === 'y' ? [x, y + l, z] : [x, y, z + l], f = axe === 'x' ? 'r' : axe === 'y' ? 'l' : 't', c = axe === 'z' ? 'l' : 't';
  return <g><F m={m} f={c} p={enveloppe([...cercle(axe, [x, y, z], r), ...cercle(axe, b, r)])} /><F m={m} f={f} p={cercle(axe, b, r)} />{moyeu && <F m={moyeu} f={f} p={cercle(axe, b, r * .32)} />}</g>;
}
const Trait = ({ p, m, e = 3, f = 'l' }) => <polyline points={pts(p.map(q => P(...q)))} className={`m-${m} ${f} trait`} strokeWidth={e} />;
const Ombre = ({ a: [x, y], t: [w, d] }) => <polygon className="ombre" points={pts([P(x, y, 0), P(x + w, y, 0), P(x + w, y + d, 0), P(x, y + d, 0)])} />;
const Boule = ({ a, r, m }) => { const [x, y] = P(...a), R = r * U, id = `b${Math.round(x)}-${Math.round(y)}-${m}`; return <g><clipPath id={id}><circle cx={x} cy={y} r={R} /></clipPath><circle cx={x} cy={y} r={R} className={`m-${m} t`} /><circle cx={x - R * .35} cy={y - R * .4} r={R * 1.12} className={`m-${m} r`} clipPath={`url(#${id})`} style={{ display: 'none' }} /><path clipPath={`url(#${id})`} className={`m-${m} r`} d={`M${x + R} ${y - R}A${R * 1.75} ${R * 1.75} 0 0 1 ${x - R} ${y + R * .75}V${y + R}H${x + R}z`} /></g>; };

function Haltere({ a: [x, y, z], r }) { return <g><Cyl axe="y" a={[x, y, z]} l={.26} r={r} m="caoutchouc" /><Cyl axe="y" a={[x, y + .26, z]} l={.36} r={.07} m="metal" /><Cyl axe="y" a={[x, y + .62, z]} l={.26} r={r} m="caoutchouc" moyeu="metal" /></g>; }
const disques = kg => { const c = Math.max(0, (kg - 20) / 2), d = []; let r = c; for (const [k, ray] of [[20, .98], [10, .76], [5, .56], [2.5, .42]]) while (r >= k && d.length < 4) { d.push(ray); r -= k; } return d; };
function Barre({ x, y, z, kg }) {
  const d = disques(kg);
  return <g>{[...d].map((r, i) => <Cyl key={'g' + i} axe="x" a={[x + .55 - i * .22 - .2, y, z]} l={.18} r={r} m={i ? 'caoutchouc' : 'piste'} />).reverse()}
    <Cyl axe="x" a={[x - .1, y, z]} l={5} r={.07} m="metal" />{d.map((r, i) => <Cyl key={'d' + i} axe="x" a={[x + 4.2 + i * .22, y, z]} l={.18} r={r} m={i ? 'caoutchouc' : 'piste'} moyeu="metal" />)}<Cyl axe="x" a={[x + 4.2 + d.length * .22, y, z]} l={.4} r={.07} m="metal" /></g>;
}
export const PIECES = {
  halteres: v => { const n = Math.max(1, Math.min(6, Math.ceil(v / 5))); return <g><Ombre a={[4.4, .3]} t={[4.5, 1.7]} />
    {[4.5, 8.5].map(x => <Bloc key={x} a={[x, .4, 0]} t={[.2, 1.1, 1.5]} m="cadre" />)}<Bloc a={[4.7, .4, .5]} t={[3.8, 1, .14]} m="cadre" />{n > 3 && Array.from({ length: n - 3 }, (_, i) => <Haltere key={i} a={[5.2 + i * 1.3, .5, 1]} r={.3} />)}
    <Bloc a={[4.7, .4, 1.4]} t={[3.8, 1.1, .14]} m="cadre" />{Array.from({ length: Math.min(3, n) }, (_, i) => <React.Fragment key={i}><Haltere a={[5 + i * 1.28, .45, 1.8]} r={.2 + i * .035} /><Haltere a={[5.5 + i * 1.28, .45, 1.8]} r={.2 + i * .035} /></React.Fragment>)}</g>; },
  banc: () => <g><Ombre a={[4, 3.6]} t={[1.7, 3.6]} /><Bloc a={[4.2, 3.9, 0]} t={[1.1, .25, .8]} m="cadre" /><Bloc a={[4.2, 6.2, 0]} t={[1.1, .25, .8]} m="cadre" /><Bloc a={[4.55, 4, .55]} t={[.35, 2.3, .2]} m="cadre" /><Bloc a={[4.15, 3.5, .8]} t={[1.2, 3.1, .3]} m="banc" /></g>,
  supports: () => <g>{[3.3, 6].map(x => <g key={x}><Bloc a={[x, 2.9, 0]} t={[.22, 1.2, .14]} m="cadre" /><Bloc a={[x, 3.3, 0]} t={[.22, .22, 2.3]} m="cadre" /></g>)}</g>,
  barre: (v, s) => s.cage ? <Barre x={.1} y={2.75} z={3.1} kg={v} /> : s.banc ? <Barre x={2.4} y={3.5} z={2.5} kg={v} /> : <g><Ombre a={[2.9, 3.6]} t={[5, .8]} /><Barre x={2.7} y={4} z={disques(v)[0] || .1} kg={v} /></g>,
  cageAr: () => <g><Ombre a={[.8, .8]} t={[3, 2.4]} />{[[.9, .7], [3.3, .7]].map(([x, y]) => <Bloc key={x} a={[x, y, 0]} t={[.22, .22, 5.2]} m="cadre" />)}<Bloc a={[.9, .7, 5]} t={[2.6, .22, .22]} m="cadre" /></g>,
  cageAv: () => <g>{[[.9, 2.4], [3.3, 2.4]].map(([x, y]) => <g key={x}><Bloc a={[x, y, 0]} t={[.22, .22, 5.2]} m="cadre" /><Bloc a={[x, .9, 5]} t={[.22, 1.7, .22]} m="cadre" /></g>)}<Bloc a={[.9, 2.4, 5]} t={[2.6, .22, .22]} m="cadre" /></g>,
  kettlebells: v => <g>{Array.from({ length: Math.min(4, v) }, (_, i) => { const x = 9.2, y = 2.1 + i * .95, r = .3 + i * .04; const [a, b] = P(x, y, r * 2); return <g key={i}><Ombre a={[x - .3, y - .3]} t={[.8, .7]} /><path className="m-caoutchouc l trait" strokeWidth="3" d={`M${a - 4.5} ${b + 2}c-1-9 10-9 9 0`} /><Boule a={[x, y, r]} r={r} m="caoutchouc" /></g>; })}</g>,
  tapisCourse: () => <g><Ombre a={[7.6, 5.5]} t={[2.4, 4.3]} />
    <Bloc a={[7.6, 5.8, 0]} t={[2.1, 3.7, .3]} m="cadre" /><F m="caoutchouc" f="t" p={[P(7.9, 6.4, .31), P(9.4, 6.4, .31), P(9.4, 9.35, .31), P(7.9, 9.35, .31)]} />
    <Bloc a={[7.6, 5.8, .3]} t={[.18, .3, 2.3]} m="cadre" /><Bloc a={[9.52, 5.8, .3]} t={[.18, .3, 2.3]} m="cadre" /><Bloc a={[7.6, 5.8, .3]} t={[2.1, .5, .3]} m="metal" /><Bloc a={[7.6, 5.7, 2.5]} t={[2.1, .4, .75]} m="cadre" /><F m="ecran" f="t" p={[P(7.9, 6.11, 2.65), P(9.4, 6.11, 2.65), P(9.4, 6.11, 3.1), P(7.9, 6.11, 3.1)]} />
    <Trait m="metal" e={3} p={[[7.69, 6, 2.2], [7.69, 7.6, 1.9]]} /><Trait m="metal" e={3} p={[[9.6, 6, 2.2], [9.6, 7.6, 1.9]]} /></g>,
  velo: () => <g><Ombre a={[.9, 5.6]} t={[1.5, 3.4]} /><Bloc a={[1, 5.8, 0]} t={[1.2, .22, .15]} m="cadre" /><Bloc a={[1, 8.4, 0]} t={[1.2, .22, .15]} m="cadre" />
    <Trait m="cadre" e={5} p={[[1.6, 5.9, .1], [1.6, 8.5, .1]]} /><Cyl axe="x" a={[1.5, 6.2, .95]} l={.22} r={.78} m="caoutchouc" moyeu="piste" />
    <Trait m="piste" e={5} p={[[1.65, 6.2, 1], [1.65, 6.7, 2.4]]} f="t" /><Trait m="piste" e={5} f="t" p={[[1.65, 6.6, 2], [1.65, 7.5, .8], [1.65, 8, 2.1]]} /><Trait m="piste" e={5} f="t" p={[[1.65, 6.62, 2.1], [1.65, 7.95, 1.95]]} />
    <Trait m="cadre" e={3} p={[[1.65, 8, 2.1], [1.65, 8.1, 2.5]]} /><Bloc a={[1.42, 7.75, 2.5]} t={[.45, .8, .16]} m="caoutchouc" /><Trait m="cadre" e={4} p={[[1.1, 6.5, 2.75], [2.2, 6.5, 2.75]]} /><Trait m="cadre" e={3} p={[[1.65, 6.7, 2.4], [1.65, 6.5, 2.75]]} /><Cyl axe="x" a={[1.7, 7.45, .85]} l={.12} r={.26} m="metal" /><Trait m="metal" e={2.5} p={[[1.82, 7.45, .85], [1.95, 7.75, .5], [2.15, 7.75, .5]]} /></g>,
  traction: () => <g>{[3.5, 5.7].map(y => <Bloc key={y} a={[0, y, 5.6]} t={[1, .18, .18]} m="cadre" />)}<Cyl axe="y" a={[1, 3.3, 5.7]} l={2.8} r={.09} m="metal" /></g>,
  elastiques: () => <g>{[['piste', 0, 1.7], ['banc', .32, 2.1], ['bien', .64, 1.4]].map(([m, d, h]) => { const [x, y] = P(.05, 4.2 + d, 4.9); return <g key={m}><path className={`m-${m} t trait`} strokeWidth="3" d={`M${x - 2} ${y}q-3 ${h * U * .9} 0 ${h * U}q4 4 5 0q1-${h * U * .4}-2-${h * U}`} /></g>; })}<Trait m="metal" e={3} p={[[.05, 4.1, 4.95], [.05, 5.1, 4.95]]} /></g>,
  corde: () => { const [x, y] = P(.05, 8.9, 4.3); return <g><path className="m-piste l trait" strokeWidth="2.2" d={`M${x - 3} ${y}c-12 26-8 44 2 44s12-16 4-42`} /><path className="m-caoutchouc t trait" strokeWidth="4" d={`M${x - 3} ${y}v8M${x + 3} ${y + 2}v8`} /></g>; },
  mat: () => <g><Bloc a={[3.3, 7.6, 0]} t={[3.2, 1.6, .08]} m="tapis" /></g>,
  rouleau: () => <g><Ombre a={[3.5, 7.9]} t={[.9, 1.3]} /><Cyl axe="y" a={[3.9, 7.8, .38]} l={1.2} r={.3} m="piste" moyeu="caoutchouc" /></g>,
  ballon: () => <g><Ombre a={[2.2, 4.2]} t={[1.4, 1.3]} /><Boule a={[2.7, 4.7, .8]} r={.8} m="banc" /></g>,
  box: () => <g><Ombre a={[7, 2.4]} t={[1.4, 1.3]} /><Bloc a={[7.1, 2.3, 0]} t={[1.2, 1.1, 1]} m="bois" /></g>,
  plante: () => { const [x, y] = P(.7, 9.3, .8); return <g><Ombre a={[.4, 9]} t={[.8, .7]} /><Cyl axe="z" a={[.7, 9.3, 0]} l={.75} r={.32} m="piste" />{[[-13, -22, -18], [12, -24, 16], [-4, -34, -4], [15, -12, 20], [-15, -9, -20]].map(([a, b, c], i) => <path key={i} className={`m-plante ${i % 2 ? 'l' : 't'}`} d={`M${x} ${y}Q${x + c} ${y + b * .4} ${x + a} ${y + b}Q${x + c * .1} ${y + b * .7} ${x} ${y}z`} />)}</g>; },
  chaussures: () => <g>{[0, .5].map(d => <g key={d}><Bloc a={[5.6 + d, 9.2, 0]} t={[.32, .75, .1]} m="metal" /><Bloc a={[5.6 + d, 9.2, .1]} t={[.32, .4, .26]} m="piste" /><Bloc a={[5.6 + d, 9.6, .1]} t={[.32, .32, .12]} m="piste" /></g>)}</g>,
};
const ORDRE = ['traction', 'elastiques', 'corde', 'cageAr', 'halteres', 'cageAv', 'kettlebells', 'box', 'ballon', 'supports', 'banc', 'barre', 'velo', 'tapisCourse', 'mat', 'rouleau', 'chaussures', 'plante'];
export function Piece({ nom, valeur, equip = {} }) { const f = PIECES[nom]; return f ? f(valeur, equip) : null; }
export function Salle({ equip = {}, focus, className, label }) {
  const on = k => k === 'cageAr' || k === 'cageAv' ? equip.cage : k === 'supports' ? equip.banc && equip.barre && !equip.cage : ['mat', 'chaussures', 'plante'].includes(k) ? true : equip[k];
  const ordre = equip.barre && equip.cage ? ORDRE.filter(k => k !== 'barre').flatMap(k => k === 'cageAv' ? ['cageAv', 'barre'] : [k]) : ORDRE;
  const base = k => k.replace(/A[rv]$/, '').replace('supports', 'banc'), liste = MATERIEL.filter(m => equip[m.id]).map(m => m.nom);
  const pt = (x, z) => P(x, .01, z);
  return <svg className={cx('f-salle', className)} viewBox="0 0 344 312" role="img" aria-label={label || (liste.length ? 'Ta salle : ' + liste.join(', ') : 'Ta salle, au poids du corps')}>
    <Bloc a={[-.25, -.25, -.35]} t={[10.25, 10.25, .35]} m="sol" />
    <F m="sol" f="t" p={[P(0, 0, 0), P(10, 0, 0), P(10, 10, 0), P(0, 10, 0)]} />{[2, 4, 6, 8].map(y => <polyline key={y} className="joint" points={pts([P(0, y, 0), P(10, y, 0)])} />)}
    <F m="mur" f="l" p={[P(0, 0, 0), P(10, 0, 0), P(10, 0, 6.8), P(0, 0, 6.8)]} /><F m="mur" f="r" p={[P(0, 0, 0), P(0, 10, 0), P(0, 10, 6.8), P(0, 0, 6.8)]} />
    <F m="mur" f="t" p={[P(-.25, -.25, 6.8), P(10, -.25, 6.8), P(10, 0, 6.8), P(0, 0, 6.8), P(0, 10, 6.8), P(-.25, 10, 6.8)]} />
    <F m="mur" f="l" p={[P(-.25, 10, -.35), P(0, 10, -.35), P(0, 10, 6.8), P(-.25, 10, 6.8)]} /><F m="mur" f="r" p={[P(10, -.25, -.35), P(10, 0, -.35), P(10, 0, 6.8), P(10, -.25, 6.8)]} />
    <polygon className="vitre" points={pts([pt(4.4, 2.9), pt(9, 2.9), pt(9, 5.9), pt(4.4, 5.9)])} />
    <path className="colline" d={(() => { const q = (x, z) => pt(x, z).join(' '); return `M${q(4.4, 2.9)}L${q(4.4, 3.5)}C${q(5.4, 3.5)} ${q(5.7, 4.5)} ${q(6.6, 4.5)}S${q(7.7, 3.9)} ${q(9, 4)}L${q(9, 2.9)}z`; })()} />
    <polygon className="m-piste t" points={pts(Array.from({ length: 24 }, (_, i) => pt(6.6 + .33 * Math.cos(i / 24 * 6.2832), 5.2 + .33 * Math.sin(i / 24 * 6.2832))))} />
    <polygon className="cadrefen" points={pts([pt(4.4, 2.9), pt(9, 2.9), pt(9, 5.9), pt(4.4, 5.9)])} />
    <polygon className="miroir" points={pts([P(.01, 5.7, 1), P(.01, 8.2, 1), P(.01, 8.2, 5), P(.01, 5.7, 5)])} /><polygon className="reflet" points={pts([P(.01, 6.3, 1), P(.01, 6.9, 1), P(.01, 7.9, 5), P(.01, 7.3, 5)])} />
    {ordre.filter(on).map(k => <g key={k + (typeof equip[base(k)] === 'number' ? equip[base(k)] : '')} className={cx('piece', focus && !focus.includes(base(k)) && 'att')}><Piece nom={k} valeur={equip[base(k)]} equip={equip} /></g>)}</svg>;
}
export const MATERIEL = [
  { id: 'halteres', nom: 'Haltères', detail: 'jusqu’à', unite: 'kg', depart: 12, pas: 2, min: 2, max: 40 },
  { id: 'barre', nom: 'Barre et disques', detail: 'au total', unite: 'kg', depart: 60, pas: 5, min: 20, max: 180 },
  { id: 'banc', nom: 'Banc de développé couché' }, { id: 'cage', nom: 'Cage à squat' },
  { id: 'kettlebells', nom: 'Kettlebells', detail: 'nombre', unite: '', depart: 2, pas: 1, min: 1, max: 4 },
  { id: 'traction', nom: 'Barre de traction' }, { id: 'elastiques', nom: 'Élastiques' }, { id: 'box', nom: 'Box de saut' },
  { id: 'ballon', nom: 'Swiss ball' }, { id: 'rouleau', nom: 'Rouleau de massage' }, { id: 'corde', nom: 'Corde à sauter' },
  { id: 'tapisCourse', nom: 'Tapis de course' }, { id: 'velo', nom: 'Vélo d’appartement' }];
export const SALLE_COMPLETE = { halteres: 30, barre: 100, banc: true, cage: true, kettlebells: 4, traction: true, elastiques: true, box: true, rouleau: true, corde: true, tapisCourse: true, velo: true, ballon: true };
export function Inventaire({ equip, onChange }) {
  return <div className="f-inv">{MATERIEL.map(m => <div key={m.id} className="f-inv-l"><span className="f-inv-t"><b>{m.nom}</b>{m.depart && equip[m.id] ? <span>{m.detail}</span> : null}</span>
    {m.depart && equip[m.id] ? <Compteur label={m.nom} valeur={equip[m.id]} min={m.min} max={m.max} pas={m.pas} unite={m.unite} onChange={v => onChange({ ...equip, [m.id]: v })} /> : null}
    <Interrupteur label={m.nom} actif={!!equip[m.id]} onChange={v => onChange({ ...equip, [m.id]: v ? m.depart || true : 0 })} /></div>)}</div>;
}
