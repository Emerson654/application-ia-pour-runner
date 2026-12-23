import React from 'react';
import { cx, Icone, Segment } from './base.jsx';
export const fr = v => String(v).replace('.', ',');
export function lisse(p) { // courbe monotone : ne dépasse jamais les valeurs mesurées
  const n = p.length; if (n < 2) return '';
  const d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]));
  m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
  let s = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for (let i = 0; i < n - 1; i++) { const h = (p[i + 1][0] - p[i][0]) / 3; s += `C${(p[i][0] + h).toFixed(1)} ${(p[i][1] + m[i] * h).toFixed(1)} ${(p[i + 1][0] - h).toFixed(1)} ${(p[i + 1][1] - m[i + 1] * h).toFixed(1)} ${p[i + 1][0].toFixed(1)} ${p[i + 1][1].toFixed(1)}`; }
  return s;
}
/* L'horizon : l'unique courbe du tableau de bord. Le passé est plein, le prévu en pointillé, le point = aujourd'hui. */
export function Horizon({ passe, prevu = [], label = 'Forme', hauteur = 150, largeur = 390 }) {
  const tout = [...passe, ...prevu], lo = Math.min(...tout), hi = Math.max(...tout);
  const X = i => -6 + i * (largeur + 12) / (tout.length - 1), Y = v => hauteur - 34 - (v - lo) / (hi - lo || 1) * (hauteur - 84);
  const pts = tout.map((v, i) => [X(i), Y(v)]), k = passe.length - 1, a = pts[k];
  return <svg className="f-horizon" viewBox={`0 0 ${largeur} ${hauteur}`} role="img" aria-label={`${label} : ${fr(passe[k])} aujourd’hui, ${fr(passe[0])} au début de la période, ${fr(tout[tout.length - 1])} prévu.`}>
    <path className="sol" d={`${lisse(pts)}V${hauteur + 1}H-6z`} />
    <path className="fait" d={lisse(pts.slice(0, k + 1))} />{prevu.length > 0 && <path className="prevu" d={lisse(pts.slice(k))} />}
    <circle className="halo" cx={a[0]} cy={a[1]} r="13" /><circle className="pt" cx={a[0]} cy={a[1]} r="7" />
    <text x={a[0]} y={a[1] - 24} textAnchor="middle"><tspan className="v">{fr(passe[k])}</tspan><tspan className="l" dx="5">{label}</tspan></text></svg>;
}
export function Courbe({ data, unite = '', bande, bandeLabel, serie2, noms, hauteur = 190, largeur = 342, format = fr }) {
  const [i, setI] = React.useState(null), ref = React.useRef();
  const vals = [...data.map(d => d.v), ...(serie2 || []).map(d => d.v), ...(bande || [])];
  let lo = Math.min(...vals), hi = Math.max(...vals); const m = (hi - lo) * .15 || 1; lo -= m; hi += m;
  const G = 4, D = 44, H = 14, B = 24, W = largeur;
  const X = k => G + k * (W - G - D) / (data.length - 1), Y = v => H + (hi - v) / (hi - lo) * (hauteur - H - B);
  const p = data.map((d, k) => [X(k), Y(d.v)]), p2 = serie2 && serie2.map((d, k) => [X(k), Y(d.v)]);
  const bouge = e => { const r = ref.current.getBoundingClientRect(); setI(Math.max(0, Math.min(data.length - 1, Math.round(((e.clientX - r.left) / r.width * W - G) / (W - G - D) * (data.length - 1))))); };
  const n = data.length - 1, c = i == null ? n : i, ticks = [0, Math.round(n / 2), n];
  return <div className="f-courbe"><svg ref={ref} viewBox={`0 0 ${W} ${hauteur}`} tabIndex="0" role="img" aria-label={`${noms ? noms[0] : 'Dernière valeur'} : ${format(data[n].v)} ${unite}`} onPointerMove={bouge} onPointerDown={bouge} onPointerLeave={() => setI(null)}
    onKeyDown={e => { if (e.key === 'ArrowLeft') setI(Math.max(0, c - 1)); if (e.key === 'ArrowRight') setI(Math.min(n, c + 1)); }}>
    {bande && <><rect className="bande" x="0" width={W - D + 4} y={Y(bande[1])} height={Y(bande[0]) - Y(bande[1])} rx="4" /><text className="ax" x="8" y={Y(bande[0]) - 8}>{bandeLabel}</text></>}
    {!bande && [.2, .5, .8].map(f => { const v = lo + (hi - lo) * f; return <line key={f} className="gr" x1="0" x2={W - D + 4} y1={Y(v)} y2={Y(v)} />; })}
    {i != null && <line className="cur" x1={X(c)} x2={X(c)} y1={H - 6} y2={hauteur - B + 4} />}
    {p2 && <path className="l2" d={lisse(p2)} />}<path className="l1" d={lisse(p)} />
    {p2 && <circle className="c2" cx={p2[c][0]} cy={p2[c][1]} r="5" />}<circle className="c1" cx={p[c][0]} cy={p[c][1]} r="5.5" />
    {i == null && <text className="vf" x={X(n) + 10} y={Y(data[n].v) + 5}>{format(data[n].v)}</text>}{i == null && p2 && <text className="vf2" x={X(n) + 10} y={Y(serie2[n].v) + 5}>{format(serie2[n].v)}</text>}
    {ticks.map(k => <text key={k} className="ax" x={k === n ? X(k) + 6 : X(k)} y={hauteur - 4} textAnchor={k === 0 ? 'start' : k === n ? 'end' : 'middle'}>{data[k].l}</text>)}
  </svg>{i != null && <div className="f-tip" style={{ left: `clamp(56px, ${X(c) / W * 100}%, calc(100% - 56px))` }}><b>{format(data[c].v)} {unite}</b>{serie2 && <b className="s2">{format(serie2[c].v)} {unite}</b>}<span>{data[c].l}</span></div>}
    {noms && <div className="f-leg"><span><i className="k1" />{noms[0]}</span>{noms[1] && <span><i className="k2" />{noms[1]}</span>}</div>}</div>;
}
export function Barres({ data, unite = '', hauteur = 176, largeur = 342, phases }) {
  const [i, setI] = React.useState(null), n = data.length, hi = Math.max(...data.map(d => d.v)), B = 24, H = 22, w = largeur / n, L = Math.min(24, w - 6);
  const Y = v => H + (1 - v / hi) * (hauteur - H - B), sel = i != null ? i : data.findIndex(d => d.actif), s = sel < 0 ? n - 1 : sel;
  return <div className="f-barres"><svg viewBox={`0 0 ${largeur} ${hauteur}`} role="img" aria-label={data.map(d => `${d.l} ${fr(d.v)} ${unite}`).join(', ')} onPointerLeave={() => setI(null)}>
    <line className="gr" x1="0" x2={largeur} y1={hauteur - B + .5} y2={hauteur - B + .5} />
    {data.map((d, k) => { const x = k * w + (w - L) / 2, y = Y(d.v), b = hauteur - B; return <g key={k} onPointerEnter={() => setI(k)} onPointerDown={() => setI(k)}><rect x={k * w} y="0" width={w} height={hauteur} fill="transparent" />
      <path className={cx('b', d.prevu && 'prevu', d.actif && 'actif')} d={`M${x} ${b}V${y + 4}q0-4 4-4h${L - 8}q4 0 4 4V${b}z`} />
      {(k % Math.ceil(n / 7) === 0) && <text className="ax" x={k * w + w / 2} y={hauteur - 6} textAnchor="middle">{d.c || d.l}</text>}</g>; })}
    <text className="vf" x={Math.max(30, Math.min(largeur - 30, s * w + w / 2))} y={Math.min(...[s - 1, s, s + 1].filter(k => data[k]).map(k => Y(data[k].v))) - 7} textAnchor="middle">{fr(data[s].v)} {unite}</text></svg></div>;
}
export const ZONES = ['Très facile', 'Endurance', 'Modéré', 'Seuil', 'Maximal'];
export function Zones({ minutes }) {
  const t = minutes.reduce((a, b) => a + b, 0), hm = m => m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}` : `${m} min`;
  return <div className="f-zones">{minutes.map((m, i) => <div key={i}><span>Z{i + 1} {ZONES[i]}</span><i><u className={'z' + (i + 1)} style={{ width: m / Math.max(...minutes) * 100 + '%' }} /></i><b>{hm(m)}</b></div>)}</div>;
}
/* Profil de séance : largeur = durée, hauteur = intensité, densité de piste = zone */
export function Profil({ etapes, hauteur = 120, mini, choisi, onChoix }) {
  const t = etapes.reduce((a, e) => a + e.min, 0);
  return <div className={cx('f-profil', mini && 'f-profil-mini')} style={{ height: hauteur }} role="img" aria-label={etapes.map(e => `${e.min} min en zone ${e.z}`).join(', ')}>{etapes.map((e, i) => <i key={i} className={cx('z' + e.z, choisi != null && choisi !== e.g && 'att')} onClick={() => onChoix && onChoix(e.g)} style={{ flexGrow: e.min / t * 1000, height: 18 + e.z * 16.4 + '%' }} />)}</div>;
}
export function CarteDonnee({ titre, phrase, table, children }) {
  const [v, setV] = React.useState('g');
  return <section className="f-cdon"><header><div><h2>{titre}</h2>{phrase && <p>{phrase}</p>}</div>{table && <button type="button" className="f-lien" onClick={() => setV(v === 'g' ? 't' : 'g')}>{v === 'g' ? 'Valeurs' : 'Graphique'}</button>}</header>
    {v === 'g' ? children : <table><tbody>{table.map((r, i) => <tr key={i}>{r.map((c, j) => j ? <td key={j}>{c}</td> : <th key={j} scope="row">{c}</th>)}</tr>)}</tbody></table>}</section>;
}
/* ---------- Séances ---------- */
export const TYPES = { facile: 'Endurance', seuil: 'Seuil', renfo: 'Renfo', fractionne: 'Fractionné', longue: 'Sortie longue', repos: 'Repos' };
export function Pastille({ type, fait, grand }) { return <span className={cx('f-past', 's-' + type, fait && 'fait', grand && 'grand')}><Icone nom={fait ? 'valide' : type} taille={grand ? 24 : 20} /></span>; }
export function LigneSeance({ jour, num, type, titre, detail, etapes, fait, auj, change, onClick }) {
  return <button type="button" className={cx('f-seance', auj && 'auj', type === 'repos' && 'repos')} onClick={onClick}><span className="f-seance-j"><span>{jour}</span><b>{num}</b></span><Pastille type={type} fait={fait} />
    <span className="f-seance-t"><b>{titre}</b><span>{change ? <em>{change}</em> : detail}</span></span>{etapes && <Profil etapes={etapes} mini hauteur={26} />}</button>;
}
export function Semaine({ jours, onJour }) {
  return <div className="f-sem">{jours.map(j => <button type="button" key={j.id} className={cx(j.auj && 'auj')} onClick={() => onJour && onJour(j)} aria-label={`${j.jour} ${j.num}, ${j.titre}${j.fait ? ', fait' : ''}`}><span>{j.jour[0]}</span><Pastille type={j.type} fait={j.fait} /></button>)}</div>;
}
