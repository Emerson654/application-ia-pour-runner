// Génère les artboards de la toile à partir des écrans. usage: node toile.mjs <cssUrl> a[,b,c]
import fs from 'fs'; import { E } from './ecrans.mjs'; import { css } from './jetons.mjs'; import { page, fin } from './voir.mjs';
const R = '/home/user/foulee/toile/', O = R + 'project/'; fs.mkdirSync(O, { recursive: true });
const lire = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
let feuille = css().replace(/@font-face[^}]*}\n?/g, '') + lire('/home/user/foulee/project/components/bundle.css').replace(/^body\{/m, '.f-tel{').replace(/@keyframes f-pose[^@]*?}}\.f-salle \.piece\{[^}]*}/, '').replace(/\bbutton\b(?=[^{}]*\{)/g, ':is(button,a)') + lire('/home/user/foulee/src/propositions.css').replace(/\bbutton\b(?=[^{}]*\{)/g, ':is(button,a)');
feuille += `\n.f-tel{border-radius:0;box-shadow:none;margin:0}.f-tel a{color:inherit;text-decoration:none}.f-statut{visibility:hidden}.f-home{display:none}.f-tel>.f-ecran{min-height:100%}\n`;
fs.writeFileSync(R + 'foulee.css', feuille);
if (process.argv[2] === 'css') { await fin(); process.exit(); }
const url = process.argv[2], props = process.argv[3].split(',');
const POLICE = { a: 'Funnel+Display:wght@500;600', b: 'Sofia+Sans+Extra+Condensed:wght@600;700;800', c: 'Literata:opsz,wght@7..72,400..600' };
const W='/tmp/claude-0/s/282138770698/scratchpad/w/node_modules/@fontsource-variable/';
const ff=[['Sofia Sans Extra Condensed','sofia-sans-extra-condensed'],['Literata','literata'],['Funnel Display','funnel-display']].map(([n,d])=>{const f=fs.readdirSync(W+d+'/files').find(x=>x.includes('latin-wght-normal'));return `@font-face{font-family:"${n}";src:url("file://${W}${d}/files/${f}");font-weight:200 900}`}).join('');
const cible = { aujourdhui: '09', repos: '10', planning: '11', seance: '12', renfo: '13', ressenti: '14', coach: '15', bilan: '16', sante: '17', capture: '18', donnees: '19', salle: '20', reglages: '21', bienvenue: '01', sources: '02', q1: '03', q2: '04', q3: '05', q4: '06', q5: '07', pret: '08' };
const pg = await page('toile', '<div id=r></div>'); await pg.evaluate(c => { document.head.querySelectorAll('style').forEach((s, i) => i && s.remove()); const s = document.createElement('style'); s.textContent = c; document.head.append(s); }, feuille + ff); await pg.evaluate(() => Promise.all(['600 20px "Funnel Display"','800 20px "Sofia Sans Extra Condensed"','500 20px Literata','400 20px Literata'].map(f => document.fonts.load(f))));
export const fichier = (p, k, t) => `${p.toUpperCase()}-${k}-${t === 'light' ? 'clair' : 'sombre'}.dc.html`;
const H = lire(R + 'hauteurs.json') ? JSON.parse(lire(R + 'hauteurs.json')) : {};
for (const p of props) for (const [k, nom, dep, o] of E) for (const t of ['light', 'dark']) {
  const [html, h] = await pg.evaluate(([dep, o, t, p]) => { const r = document.getElementById('r'); let vu; const monte = () => { r.innerHTML = '<div></div>'; const R = ReactDOM.createRoot(r.firstChild); ReactDOM.flushSync(() => R.render(React.createElement(Foulee.App, { depart: dep, ...o, theme: t, prop: p, ecoute: x => { vu = x; } }))); return R; };
    let R = monte(); const n = r.querySelectorAll('button').length, L = {}; for (let i = 0; i < n; i++) { vu = null; const b = r.querySelectorAll('button')[i]; if (b && !b.disabled) ReactDOM.flushSync(() => b.click()); if (vu) L[i] = vu; R.unmount(); R = monte(); }
    [...r.querySelectorAll('button')].forEach((b, i) => { if (!L[i]) return; const a = document.createElement('a'); for (const x of b.attributes) if (x.name !== 'type') a.setAttribute(x.name, x.value); a.setAttribute('href', '@@' + L[i]); a.append(...b.childNodes); b.replaceWith(a); });
    r.querySelectorAll('[tabindex]').forEach(e => e.removeAttribute('tabindex')); const T = r.querySelector('.f-tel'), h = Math.max(844, Math.ceil(T.getBoundingClientRect().height) + (T.offsetHeight > 850 ? 12 : -2)); const s = T.outerHTML; R.unmount(); return [s, h]; }, [dep, o, t, p]);
  const f = fichier(p, k, t), titre = nom.replace(/([a-zé])([A-Z])/g, '$1 $2');
  const corps = html.replace(/@@(\w+)/g, (_, x) => cible[x] ? fichier(p, cible[x], t) : '#').replace('class="f-tel"', `class="f-tel" style="width: 390px; height: ${h}px"`).replace(/\{\{/g, '{ {');
  fs.writeFileSync(O + f, `<!doctype html>\n<html lang="fr">\n<head>\n<meta charset="utf-8">\n<title>${titre}</title>\n<script src="./support.js"></script>\n<link rel="stylesheet" href="${url}">\n</head>\n<body>\n<x-dc>\n<helmet>\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${POLICE[p]}&amp;display=swap">\n<style>\nbody{margin:0}\n</style>\n</helmet>\n${corps}\n</x-dc>\n<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":390,"height":${h}}}'>\nclass Component extends DCLogic {\n  renderVals() { return {}; }\n}\n</script>\n</body>\n</html>\n`);
  H[f] = h; }
fs.writeFileSync(R + 'hauteurs.json', JSON.stringify(H)); await fin(); console.log(Object.keys(H).length, fs.readdirSync(O).length);
