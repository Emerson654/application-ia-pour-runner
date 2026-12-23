import fs from 'fs'; import { page, fin } from './voir.mjs';
const P='/home/user/foulee/project/';
for (const t of ['light','dark']) await page('cover-'+t, fs.readFileSync(P+'components/Cover/preview.html','utf8').replace(/^[\s\S]*?<style>/,'<style>').replace('</head>\n<body>',''), t);
const im=g=>fs.readdirSync(P+'assets/'+g).filter(f=>f.endsWith('.svg')).map(f=>`<img src="file://${P}assets/${g}/${f}" style="height:${g==='Icones'?28:90}px;margin:7px">`).join('');
await page('tous', ['light','dark'].map(t=>`<div data-theme=${t} style="background:var(--fond);padding:8px">${['Logos','Illustrations','Salle','Ressentis','Icones'].map(im).join('<br>')}</div>`).join(''));
await fin();
