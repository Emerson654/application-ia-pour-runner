import { createRequire } from 'module'; import fs from 'fs';
const W = '/tmp/claude-0/s/282138770698/scratchpad/w/', R = '/home/user/foulee/', { chromium } = createRequire(import.meta.url)('playwright');
const rd = f => fs.readFileSync(f, 'utf8'), lib = ['react/umd/react.production.min.js', 'react-dom/umd/react-dom.production.min.js'].map(f => rd(W + 'node_modules/' + f));
const tete = (corps, t = 'light') => `<!doctype html><html data-theme="${t}"><head><meta charset=utf8><style>${rd(R + 'project/tokens.css').replace(/url\("fonts/g, `url("file://${R}project/fonts`)}</style><style>${rd(R + 'project/components/bundle.css')}</style>${[...lib, rd(R + 'project/components/bundle.js')].map(s => `<script>${s}</script>`).join('')}</head><body>${corps}</body></html>`;
const b = await chromium.launch(), out = W + 'v/'; fs.mkdirSync(out, { recursive: true });
const p = await b.newPage({ viewport: { width: 960, height: 1000 } }); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log('C', m.text()));
export async function page(nom, corps, t, clip) { fs.writeFileSync(out + 'p.html', tete(corps, t)); await p.goto('file://' + out + 'p.html'); await p.waitForTimeout(500); await p.screenshot({ path: out + nom + '.png', fullPage: true }); return p; }
export const planche = (n, x = {}) => page(n + (x.id || ''), `<div id=r></div><script>ReactDOM.createRoot(r).render(React.createElement(Foulee.Planche,${JSON.stringify({ depart: n, ...x })}))</script>`);
if (process.argv[1].endsWith('voir.mjs') && process.argv[2]) { for (const a of process.argv.slice(2)) { const [n, id] = a.split(':'); await planche(n, id ? { id } : {}); } await b.close(); }
export const fin = () => b.close();
