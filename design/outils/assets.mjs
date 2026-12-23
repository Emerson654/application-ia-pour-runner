import fs from 'fs'; import { page, fin } from './voir.mjs';
const A = '/home/user/foulee/project/assets/', w = (g, n, s) => { fs.mkdirSync(A + g, { recursive: true }); fs.writeFileSync(A + g + '/' + n, s); };
const pg = await page('assets', '<div id=r></div>');
await pg.evaluate(() => { window.cuire = async (el, theme, rogne, taille) => {
  const d = document.createElement('div'); d.dataset.theme = theme; d.style.cssText = 'width:500px;color:var(--encre)'; document.body.append(d); const R = ReactDOM.createRoot(d); ReactDOM.flushSync(() => R.render(el));
  const st = document.createElement('style'); st.textContent = '*{animation:none!important;transition:none!important}'; document.head.append(st);
  const cv = document.createElement('canvas'); cv.width = cv.height = 1; const x = cv.getContext('2d', { willReadFrequently: true }); const hex = c => { if (c === 'none') return c; x.clearRect(0, 0, 1, 1); x.fillStyle = c; x.fillRect(0, 0, 1, 1); const [r, g, b] = x.getImageData(0, 0, 1, 1).data; return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join(''); };
  const svg = d.querySelector('svg');
  if (rogne) { const b = svg.getBBox(), m = 6; svg.setAttribute('viewBox', [b.x - m, b.y - m, b.width + 2 * m, b.height + 2 * m].map(v => Math.round(v * 10) / 10).join(' ')); svg.setAttribute('width', Math.round((b.width + 12) * 2)); svg.setAttribute('height', Math.round((b.height + 12) * 2)); } else if (taille) { svg.setAttribute('width', taille[0]); svg.setAttribute('height', taille[1]); }
  const n = [...svg.querySelectorAll('path,polygon,polyline,circle,line,rect')].filter(e => !e.closest('clipPath')).map(e => { const c = getComputedStyle(e); return [e, hex(c.fill), hex(c.stroke), c.strokeWidth, c.opacity, c.strokeOpacity, c.display, c.strokeLinecap]; });
  for (const [e, f, s, sw, o, so, disp, lc] of n) { if (disp === 'none') { e.remove(); continue; } e.setAttribute('fill', f); if (s !== 'none') { e.setAttribute('stroke', s); e.setAttribute('stroke-width', parseFloat(sw)); e.setAttribute('stroke-linejoin', 'round'); if (lc !== 'butt') e.setAttribute('stroke-linecap', lc); if (so !== '1') e.setAttribute('stroke-opacity', so); } if (o !== '1') e.setAttribute('opacity', o); }
  for (const e of [svg, ...svg.querySelectorAll('*')]) for (const a of ['class', 'style', 'aria-hidden', 'role', 'aria-label', 'tabindex']) e.removeAttribute(a);
  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); const s = svg.outerHTML; R.unmount(); d.remove(); return s; }; });
const cuire = (js, t = 'light', rogne = false, taille) => pg.evaluate(([js, t, r, z]) => cuire(new Function('h', 'F', 'return ' + js)(React.createElement, Foulee), t, r, z), [js, t, rogne, taille]);
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[A-Z]/g, c => '-' + c.toLowerCase());
const noms = await pg.evaluate(() => Object.keys(Foulee.ICONES));
for (const n of noms) w('Icones', slug(n) + '.svg', (await cuire(`h(F.Icone,{nom:'${n}'})`)).replace(/#12212e/g, '#3f7fae'));
const pcs = [['halteres', 25, 'halteres'], ['barre', 100, 'barre-et-disques'], ['banc', 0, 'banc'], ['kettlebells', 4, 'kettlebells'], ['tapisCourse', 0, 'tapis-de-course'], ['velo', 0, 'velo'], ['traction', 0, 'barre-de-traction'], ['elastiques', 0, 'elastiques'], ['corde', 0, 'corde-a-sauter'], ['rouleau', 0, 'rouleau'], ['ballon', 0, 'swiss-ball'], ['box', 0, 'box'], ['mat', 0, 'tapis-de-sol'], ['chaussures', 0, 'chaussures'], ['plante', 0, 'plante']];
for (const [k, v, f] of pcs) w('Salle', f + '.svg', await cuire(`h('svg',{className:'f-salle',viewBox:'0 0 344 312'},h(F.Piece,{nom:'${k}',valeur:${v}}))`, 'light', true));
w('Salle', 'cage-a-squat.svg', await cuire(`h('svg',{className:'f-salle',viewBox:'0 0 344 312'},h(F.Piece,{nom:'cageAr'}),h(F.Piece,{nom:'cageAv'}))`, 'light', true));
for (const [f, e] of [['salle-vide', '{}'], ['salle-maison', '{halteres:12,banc:true,elastiques:true,barre:60}'], ['salle-complete', 'F.SALLE_COMPLETE']]) for (const t of ['light', 'dark']) w('Salle', `${f}-${t === 'light' ? 'clair' : 'sombre'}.svg`, await cuire(`h(F.Salle,{equip:${e}})`, t, false, [688, 624]));
for (let i = 1; i <= 5; i++) w('Ressentis', `${i}-${['facile', 'bien', 'correct', 'dur', 'tres-dur'][i - 1]}.svg`, (await cuire(`h(F.Pente,{n:${i}})`, 'light', false, [160, 108])).replace(/#12212e/g, '#3f7fae'));
await fin();
