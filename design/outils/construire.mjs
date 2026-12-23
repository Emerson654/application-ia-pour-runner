import fs from 'fs'; import { createRequire } from 'module'; import { T, css } from './jetons.mjs';
const W = '/tmp/claude-0/s/282138770698/scratchpad/w/', R = '/home/user/foulee/', esb = createRequire(W)('esbuild');
const g = { name: 'g', setup(b) { b.onResolve({ filter: /^react$/ }, () => ({ path: 'react', namespace: 'g' })); b.onLoad({ filter: /.*/, namespace: 'g' }, () => ({ contents: 'module.exports=window.React' })); } };
import { E } from './ecrans.mjs';
const COMP = ['Prototype', ...E.map(e => 'Page' + e[0] + e[1]), 'Bouton', 'Segment', 'Puces', 'Choix', 'Compteur', 'Ressenti', 'Chiffres', 'Ligne', 'LigneSeance', 'Semaine', 'Horizon', 'Profil', 'Courbe', 'Barres', 'Zones', 'BarreCoach', 'Proposition', 'Avis', 'Onglets', 'Salle', 'Inventaire', 'Icone'];
await esb.build({ entryPoints: [R + 'src/index.jsx'], bundle: true, format: 'iife', globalName: 'Foulee', outfile: R + 'project/components/bundle.js', plugins: [g], jsx: 'transform', minifySyntax: true, charset: 'utf8', target: 'es2020', banner: { js: `/* @ds-bundle: ${JSON.stringify({ format: 4, namespace: 'Foulee', components: COMP.map(name => ({ name })) })} */` }, footer: { js: 'window.Foulee=Foulee;' } });
fs.writeFileSync(R + 'project/tokens.json', JSON.stringify(T, null, 1)); fs.writeFileSync(R + 'project/tokens.css', css());
