import { page, planche, fin } from './voir.mjs';
await page('salles', `<div id=r style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:10px"></div><script>const e=React.createElement,S=Foulee.Salle;const X=[{}, {halteres:18,barre:60,banc:1,kettlebells:4,box:1,ballon:1,velo:1,tapisCourse:1,rouleau:1,corde:1,elastiques:1,traction:1},Foulee.SALLE_COMPLETE];ReactDOM.createRoot(r).render(['light','dark'].flatMap(t=>X.map((x,i)=>e('div',{key:t+i,'data-theme':t,style:{background:'var(--fond)'}},e(S,{equip:x})))))</script>`);
await page('proto', `<div id=r></div><script>ReactDOM.createRoot(r).render(React.createElement(Foulee.Prototype))</script>`);
await fin();
