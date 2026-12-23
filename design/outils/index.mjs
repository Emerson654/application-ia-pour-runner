import fs from 'fs'; import { E } from './ecrans.mjs';
const R = '/home/user/foulee/toile/', H = JSON.parse(fs.readFileSync(R + 'hauteurs.json')), props = process.argv[2].split(',');
const NOM = { a: 'A Horizon', b: 'B Dossard', c: 'C Carnet' };
const TXT = { a: 'Proposition A, Horizon : le ciel, le sol, une seule courbe', b: 'Proposition B, Dossard : grands chiffres, couleur franche', c: 'Proposition C, Carnet : le coach t’écrit chaque jour' };
const T = { PremiereSemaine: 'Première semaine', Aujourdhui: 'Aujourd’hui', JourDeRepos: 'Jour de repos', Seance: 'Séance', SeanceRenfo: 'Séance de renfo', BilanDimanche: 'Bilan du dimanche', Sante: 'Santé', Donnees: 'Données', MaSalle: 'Ma salle', Reglages: 'Réglages', SanteDeconnectee: 'Santé déconnectée', Disponibilites: 'Disponibilités', Materiel: 'Matériel', Bienvenue: 'Bienvenue' };
const GR = [['Premier lancement', 0, 8], ['Au quotidien', 8, 16], ['Suivi et réglages', 16, 22]];
const boards = {}, order = [], notes = {}, pages = [];
const pose = (f, x, y, titre, page) => { const h = H[f.src || f]; boards[f.dst || f] = { x, y, w: 390, h, title: titre, page, radius: 44 }; order.push(f.dst || f); return h; };
if (props.length > 1) { pages.push({ id: 'comparer', name: 'Comparer' }); let y = 0; const cle = ['09', '11', '12', '17', '15'];
  for (const p of props) { notes['cmp-' + p] = { x: 0, y: y - 260, text: TXT[p], kind: 'title1', maxW: 2740, page: 'comparer' }; let m = 0;
    cle.concat('09s').forEach((k, i) => { const s = k.endsWith('s'), e = E.find(v => v[0] === k.slice(0, 2)), src = `${p.toUpperCase()}-${e[0]}-${s ? 'sombre' : 'clair'}.dc.html`, dst = p === 'a' && i === 0 ? 'Main.dc.html' : `Comparer-${p.toUpperCase()}-${i + 1}.dc.html`; fs.copyFileSync(R + 'project/' + src, R + 'project/' + dst); m = Math.max(m, pose({ src, dst }, i * 470, y, `${p.toUpperCase()} ${T[e[1]] || e[1]}${s ? ', sombre' : ''}`, 'comparer')); }); y += m + 420; } }
for (const p of props) { pages.push({ id: p, name: NOM[p] }); let y = 0;
  for (const [g, a, b] of GR) { notes[`${p}-${a}`] = { x: 0, y: y - 260, text: g, kind: 'title1', maxW: (b - a) * 470 - 80, page: p };
    for (const t of ['clair', 'sombre']) { let m = 0; E.slice(a, b).forEach((e, i) => { let f = `${p.toUpperCase()}-${e[0]}-${t}.dc.html`; m = Math.max(m, pose(f, i * 470, y, `${e[0]} ${T[e[1]] || e[1]}${t === 'sombre' ? ', sombre' : ''}`, p)); }); y += m + (t === 'clair' ? 120 : 420); } } }
if (props.length === 1) { const s = 'A-09-clair.dc.html'; fs.copyFileSync(R + 'project/' + s, R + 'project/Main.dc.html'); boards['Main.dc.html'] = boards[s]; delete boards[s]; order[order.indexOf(s)] = 'Main.dc.html'; }
const old = fs.existsSync(R + 'ne.txt') ? fs.readFileSync(R + 'ne.txt', 'utf8') : new Date().toISOString().replace(/\.\d+/, ''); fs.writeFileSync(R + 'ne.txt', old);
fs.writeFileSync(R + 'project/canvas.json', JSON.stringify({ v: 3, createdOnFiles: { v: 1, at: old }, title: 'Foulée, 3 propositions de design', launch: { view: 'canvas', page: pages[0].id }, pages, boards, order, notes, designSystems: [] }));
const liste = ['canvas.json', ...order]; fs.writeFileSync(R + 'envoi.json', JSON.stringify(liste.map(f => ({ as: 'project/' + f, path: R + 'project/' + f })))); console.log(liste.length, order.slice(0, 3));
