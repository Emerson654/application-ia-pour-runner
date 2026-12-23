import fs from 'fs'; import { page, fin } from './voir.mjs';
const W='/tmp/claude-0/s/282138770698/scratchpad/w/node_modules/@fontsource-variable/',P='/home/user/foulee/toile/project/';
const ff=[['Sofia Sans Extra Condensed','sofia-sans-extra-condensed'],['Literata','literata'],['Funnel Display','funnel-display']].map(([n,d])=>{const f=fs.readdirSync(W+d+'/files').find(x=>x.includes('latin-wght-normal'));return `@font-face{font-family:"${n}";src:url("file://${W}${d}/files/${f}");font-weight:200 900}`}).join('');
const css=fs.readFileSync('/home/user/foulee/toile/foulee.css','utf8');
const lot=async(nom,fs_)=>page(nom,`<style>${ff}${css}</style><div style="display:flex;gap:30px;align-items:flex-start;width:max-content;padding:20px;background:#999">${fs_.map(f=>fs.readFileSync(P+f,'utf8').match(/<\/helmet>([\s\S]*)<\/x-dc>/)[1]).join('')}</div>`);
for (const a of process.argv.slice(2)) { const [n,l]=a.split('='); await lot(n,l.split(',').map(x=>x+'.dc.html')); }
await fin();
