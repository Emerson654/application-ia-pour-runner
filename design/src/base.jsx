import React from 'react';
export const cx = (...a) => a.filter(Boolean).join(' ');
export const Nav = React.createContext({ aller() {}, retour() {}, etat: {}, maj() {} });
export const useNav = () => React.useContext(Nav);

/* ---------- Icônes : grille 24, trait 1,75, bouts ronds ---------- */
export const ICONES = {
  aujourdhui: 'M3 16c3.5 0 4.5-5 8-5s4.5 3 10 1|M3 20h18|C12 6 2.2',
  planning: 'M5 5.500h14a1.5 1.5 0 0 1 1.5 1.500v11.500a1.5 1.5 0 0 1-1.5 1.500h-14a1.5 1.5 0 0 1-1.5-1.500v-11.500a1.5 1.5 0 0 1 1.5-1.500z|M3.5 10h17|M8 3.500v3.500M16 3.500v3.5',
  sante: 'M12 20s-8-4.7-8-10.600a4.4 4.4 0 0 1 8-2.5 4.4 4.4 0 0 1 8 2.500c0 5.9-8 10.6-8 10.600z',
  donnees: 'M4 4v16h16|M7.5 15.500c2.5 0 2.5-5 5-5s2.5 2 4 2 2-5 3.5-5',
  coach: 'M12 4c5 0 8.5 3.1 8.5 7.200s-3.5 7.2-8.5 7.200c-1 0-2-.1-2.9-.4L5 20l.9-3.700c-1.5-1.3-2.4-3.1-2.4-5.100C3.5 7.1 7 4 12 4z|C12 11.2 1.3',
  reglages: 'M4 7.500h8M17 7.500h3M4 16.500h3M12 16.500h8|C14.5 7.5 2.3|C9.5 16.5 2.3',
  retour: 'M14.5 5.5 8 12l6.5 6.5', suite: 'M9.5 5.5 16 12l-6.5 6.5',
  plus: 'M12 5v14M5 12h14', moins: 'M5 12h14', valide: 'M5 12.5 10 17.5 19.5 7', fermer: 'M6 6l12 12M18 6 6 18',
  photo: 'M4.5 8h3l1.5-2.500h6L16.5 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z|C12 13 3.3',
  envoyer: 'M12 19V5.500M6 11l6-6 6 6',
  montre: 'M8 7.500h8a1.5 1.5 0 0 1 1.5 1.500v6a1.5 1.5 0 0 1-1.5 1.500H8A1.5 1.5 0 0 1 6.5 15V9A1.5 1.5 0 0 1 8 7.500z|M8.5 7.5 9.2 3.500h5.600l.7 4M8.5 16.500l.7 4h5.600l.7-4|M12 10v2.300l1.5 1',
  sommeil: 'M19.5 14.500A8 8 0 0 1 9.5 4.500a8 8 0 1 0 10 10z',
  poids: 'M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z|M8 10.500a4.5 4.5 0 0 1 8 0z|M12 10.500l1.2-2',
  facile: 'M3 15c4 0 5-3 9-3s5 1.5 9 1.5|C12 7.5 1.8',
  fractionne: 'M3 18h3V8h3v10h3V8h3v10h3V8h3',
  seuil: 'M3 18h4l2.5-9h5L17 18h4',
  longue: 'M3 18 9 8l3.5 5L15.5 9 21 18z',
  renfo: 'M7 7.500v9M17 7.500v9M4 9.500v5M20 9.500v5M7 12h10',
  repos: 'M4 17.500h16|M6 14a6 6 0 0 1 12 0|M12 4.500v1.500M4.8 8l1.2.9M19.2 8 18 8.9',
  chaussure: 'M3.5 8.500v7a2 2 0 0 0 2 2h13.500a1.5 1.5 0 0 0 1.5-1.500c0-2-1.5-2.7-3.5-3.2-2.8-.7-4.3-2.3-5.5-4.8-1.5 1.5-5 2-8 .5z|M3.5 14.500h17|M11 10.500l1.5-1M13 12.500l1.3-1.2',
  duree: 'C12 13 7|M12 9.500V13l2.5 1.5|M9.5 3.500h5',
  distance: 'C6 18 2|C18 6 2|M8 18h7.500a3 3 0 0 0 0-6h-7a3 3 0 0 1 0-6H16',
  allure: 'M4.5 17.500a8.5 8.5 0 1 1 15 0|M12 14l4-4.5|C12 14 1.3',
  soleil: 'C12 12 3.8|M12 3.500v1.500M12 19v1.500M3.5 12H5M19 12h1.500M6 6l1 1M17 17l1 1M18 6l-1 1M7 17l-1 1',
  gene: 'M8.5 4.5 19.5 15.500a2.8 2.8 0 0 1-4 4L4.5 8.500a2.8 2.8 0 0 1 4-4z|M8.3 12.300l4-4M11.7 15.700l4-4',
  echange: 'M4 8.500h14M14.5 5 18 8.5 14.5 12|M20 15.500H6M9.5 12 6 15.5 9.5 19',
  info: 'C12 12 8.5|M12 11v5|M12 8v.1', objectif: 'M6 20.500V4M6 5h11.500l-2.5 3.7 2.5 3.800H6',
  salle: 'M3.5 11 12 4l8.5 7|M5.5 9.500V20h13V9.5|M9 15h6M9 13v4M15 13v4', deconnecte: 'M4 4l16 16|M7 17h9.500M19 15.500A3.8 3.8 0 0 0 17 9.3 6 6 0 0 0 9 6.500M6.5 9A4.2 4.2 0 0 0 7 17',
};
export function dessinIcone(nom) {
  return (ICONES[nom] || '').split('|').map((s, i) => {
    if (s[0] === 'C') { const [x, y, r] = s.slice(1).split(' '); return <circle key={i} cx={x} cy={y} r={r} />; }
    return <path key={i} d={s} />;
  });
}
export function Icone({ nom, taille = 24, className, titre }) {
  return <svg className={cx('f-ico', className)} width={taille} height={taille} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" role={titre ? 'img' : undefined} aria-label={titre} aria-hidden={titre ? undefined : true}>{dessinIcone(nom)}</svg>;
}

/* ---------- Actions ---------- */
export function Bouton({ variante = 'doux', icone, pleine, children, className, ...r }) {
  return <button type="button" {...r} className={cx('f-btn', 'f-btn-' + variante, pleine && 'f-btn-pleine', !children && 'f-btn-ico', className)}>{icone && <Icone nom={icone} taille={20} />}{children}</button>;
}
export function Segment({ options, valeur, onChange, label }) {
  return <div className="f-seg" role="radiogroup" aria-label={label}>{options.map(([v, t]) =>
    <button type="button" key={v} role="radio" aria-checked={v === valeur} onClick={() => onChange && onChange(v)}>{t}</button>)}</div>;
}
export function Puces({ options, valeur, multiple, onChange, label }) {
  const pris = v => multiple ? (valeur || []).includes(v) : valeur === v;
  const clic = v => onChange && onChange(multiple ? (pris(v) ? valeur.filter(x => x !== v) : [...(valeur || []), v]) : v);
  return <div className="f-puces" role="group" aria-label={label}>{options.map(o =>
    <button type="button" key={o} aria-pressed={pris(o)} onClick={() => clic(o)}>{o}</button>)}</div>;
}
export function Choix({ icone, pente, titre, detail, actif, onClick }) {
  return <button type="button" className="f-choix" aria-pressed={!!actif} onClick={onClick}>
    <span className="f-choix-ico">{pente ? <Pente n={pente} /> : <Icone nom={icone} />}</span>
    <span className="f-choix-t"><b>{titre}</b>{detail && <span>{detail}</span>}</span>
    <span className="f-choix-v">{actif && <Icone nom="valide" taille={18} />}</span></button>;
}
export function Compteur({ valeur, min = 0, max = 99, pas = 1, unite = '', onChange, label }) {
  const b = d => onChange && onChange(Math.max(min, Math.min(max, valeur + d)));
  return <div className="f-cpt" role="group" aria-label={label}>
    <button type="button" aria-label="Moins" disabled={valeur <= min} onClick={() => b(-pas)}><Icone nom="moins" taille={18} /></button>
    <output>{valeur}{unite && ' ' + unite}</output>
    <button type="button" aria-label="Plus" disabled={valeur >= max} onClick={() => b(pas)}><Icone nom="plus" taille={18} /></button></div>;
}
export function Interrupteur({ actif, onChange, label }) {
  return <button type="button" role="switch" className="f-inter" aria-checked={!!actif} aria-label={label} onClick={() => onChange && onChange(!actif)}><i /></button>;
}
export function Curseur({ valeur, onChange, gauche, droite, label }) {
  return <div className="f-curseur"><input type="range" min="50" max="100" step="5" value={valeur} aria-label={label} style={{ '--p': (valeur - 50) * 2 + '%' }} onChange={e => onChange && onChange(+e.target.value)} />
    <div><span>{gauche} <b>{valeur} %</b></span><span>{droite} <b>{100 - valeur} %</b></span></div></div>;
}

/* ---------- Ressenti : cinq pentes, du plat à la côte ---------- */
const PENTES = ['M3 20h34', 'M3 20c12 0 20-3 34-5', 'M3 20c10 0 20-7 34-9', 'M3 20c10 0 17-12 34-14', 'M3 20c12 0 15-16 34-18'];
const COUREUR = [[24, 14.5], [25, 11.7], [25, 8.5], [25, 5.5], [24.5, 2.5]];
export function Pente({ n = 1, taille = 40 }) {
  const c = COUREUR[n - 1];
  return <svg className="f-pente" viewBox="0 -3 40 27" width={taille} height={taille * 27 / 40} aria-hidden="true"><path className="sol" d={PENTES[n - 1] + 'V23H3z'} /><path className="lig" d={PENTES[n - 1]} /><circle cx={c[0]} cy={c[1]} r="3" /></svg>;
}
export const RESSENTIS = ['Facile', 'Bien', 'Correct', 'Dur', 'Très dur'];
export function Ressenti({ valeur, onChange }) {
  return <div className="f-ressenti" role="radiogroup" aria-label="Ressenti de la séance">{RESSENTIS.map((t, i) =>
    <button type="button" key={t} role="radio" aria-checked={valeur === i + 1} onClick={() => onChange && onChange(i + 1)}><Pente n={i + 1} /><span>{t}</span></button>)}</div>;
}

/* ---------- Chiffres et lignes ---------- */
export function Chiffre({ valeur, unite, label, grand }) {
  return <div className={cx('f-chi', grand && 'f-chi-g')}><b>{valeur}{unite && <small> {unite}</small>}</b><span>{label}</span></div>;
}
export function Chiffres({ children }) { return <div className="f-chis">{children}</div>; }
export function Ligne({ icone, titre, detail, droite, onClick }) {
  const T = onClick ? 'button' : 'div';
  return <T className="f-ligne" type={onClick ? 'button' : undefined} onClick={onClick}>{icone && <Icone nom={icone} />}<span className="f-ligne-t"><b>{titre}</b>{detail && <span>{detail}</span>}</span>{droite}{onClick && !droite && <Icone nom="suite" taille={18} className="f-discret" />}</T>;
}
export function Avis({ ton = 'info', icone, titre, children, action, onAction }) {
  return <div className={cx('f-avis', 'f-avis-' + ton)} role="status"><Icone nom={icone || (ton === 'info' ? 'info' : ton === 'bien' ? 'valide' : 'gene')} /><div><b>{titre}</b>{children && <p>{children}</p>}{action && <button type="button" className="f-lien" onClick={onAction}>{action}</button>}</div></div>;
}
export function Section({ titre, lien, onLien, children }) {
  return <section className="f-sec">{titre && <header><h2>{titre}</h2>{lien && <button type="button" className="f-lien" onClick={onLien}>{lien}</button>}</header>}{children}</section>;
}

/* ---------- Marque ---------- */
export function Marque({ taille = 40 }) {
  return <svg width={taille} height={taille} viewBox="0 0 64 64" aria-hidden="true" className="f-marque"><path className="col" d="M4 50C18 50 22 28 35 28s13 9 25 9v13a10 10 0 0 1-10 10H14A10 10 0 0 1 4 50z" /><circle cx="35" cy="15" r="8" /></svg>;
}

/* ---------- Coach ---------- */
export function BarreCoach({ indice = 'Parler au coach', onClick, onPhoto }) {
  return <div className="f-bcoach"><button type="button" className="f-bcoach-t" onClick={onClick}><i className="f-point" /><span>{indice}</span></button><button type="button" className="f-bcoach-p" aria-label="Envoyer une capture" onClick={onPhoto}><Icone nom="photo" taille={22} /></button></div>;
}
export function Bulle({ de = 'coach', children, heure }) {
  return <div className={cx('f-bulle', 'f-bulle-' + de)}>{de === 'coach' && <i className="f-point" aria-label="Coach" />}<div><p>{children}</p>{heure && <time>{heure}</time>}</div></div>;
}
export function Proposition({ jour, avant, apres, raison, etat, onAccepter, onGarder }) {
  return <div className="f-prop"><span className="f-prop-j">{jour}</span>
    <div className="f-prop-c"><s>{avant}</s><b>{apres}</b></div>{raison && <p>{raison}</p>}
    {etat ? <div className="f-prop-e"><Icone nom="valide" taille={18} />{etat === 'ok' ? 'Planning mis à jour' : 'Séance d’origine gardée'}</div> :
      <div className="f-prop-a"><Bouton variante="principal" onClick={onAccepter}>Accepter</Bouton><Bouton onClick={onGarder}>Garder l’original</Bouton></div>}</div>;
}

/* ---------- Navigation ---------- */
export const ONGLETS = [['aujourdhui', 'Aujourd’hui'], ['planning', 'Planning'], ['sante', 'Santé'], ['donnees', 'Données']];
export function Onglets({ actif, onChange }) {
  return <nav className="f-tabs" aria-label="Principale">{ONGLETS.map(([k, t]) => <button type="button" key={k} aria-current={k === actif ? 'page' : undefined} onClick={() => onChange && onChange(k)}><Icone nom={k} /><span>{t}</span></button>)}</nav>;
}
export function Telephone({ theme = 'light', fixe, prop = 'a', children }) {
  return <div className={cx('f-tel', fixe && 'f-tel-fixe')} data-theme={theme} data-prop={prop}>{children}</div>;
}
export function Ecran({ onglet, titre, retour, droite, sombre, ciel, pied, indice, sansCoach, children }) {
  const nav = useNav();
  return <div className={cx('f-ecran', ciel && 'f-ecran-ciel')}>
    <div className="f-statut" aria-hidden="true"><b>9:41</b><i /><svg width="62" height="14" viewBox="0 0 62 14"><path d="M1 9h2.500v4H1zM5.5 7H8v6H5.500zM10 4.500h2.500V13H10zM14.5 2H17v11h-2.500z" /><path d="M29 3.200c2.6 0 4.9 1 6.6 2.600l-1.3 1.400A7.6 7.6 0 0 0 29 5.100c-2 0-3.9.8-5.3 2.100l-1.3-1.400A9.5 9.5 0 0 1 29 3.200zm0 4c1.5 0 2.8.6 3.8 1.500L29 12.800l-3.8-4.100c1-.9 2.3-1.5 3.8-1.500z" /><rect x="41.5" y="2" width="17" height="10" rx="3" fill="none" stroke="currentColor" opacity=".45" /><rect x="43" y="3.5" width="12" height="7" rx="1.7" /></svg></div>
    {(retour || titre || droite) && <header className={cx('f-tete', retour && 'f-tete-r')}>{retour && <Bouton variante="nu" icone="retour" aria-label="Retour" onClick={nav.retour} />}{titre && <h1>{titre}</h1>}<span className="f-tete-d">{droite}</span></header>}
    <main className="f-corps">{children}</main>
    {pied && <footer className="f-pied">{pied}</footer>}
    {onglet && <div className="f-dock">{!sansCoach && <BarreCoach indice={indice} onClick={() => nav.aller('coach')} onPhoto={() => nav.aller('capture')} />}<Onglets actif={onglet} onChange={nav.aller} /></div>}
    <div className="f-home" aria-hidden="true" />
  </div>;
}
