import React from 'react';
import { Ecran, Section, Bouton, Icone, Chiffres, Chiffre, Ligne, useNav, Pente, Segment } from './base.jsx';
import { Courbe, Pastille, lisse, fr, Barres } from './courbes.jsx';
import * as D from './donnees.js';
const J = ['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'], MIN = { lun: 0, mar: 47, mer: 30, jeu: 45, ven: 0, sam: 52, dim: 85 };
const vers = d => [d.type === 'renfo' ? 'renfo' : d.type === 'repos' ? 'repos' : 'seance', d.id];
const Roue = () => { const n = useNav(); return <Bouton variante="nu" icone="reglages" aria-label="Réglages" onClick={() => n.aller('reglages')} />; };
const Mini = ({ data, l = 86, h = 34 }) => { const v = data.map(d => d.v), a = Math.min(...v), b = Math.max(...v); const p = v.map((x, i) => [3 + i * (l - 9) / (v.length - 1), h - 4 - (x - a) / (b - a || 1) * (h - 8)]); const z = p[p.length - 1]; return <svg className="v-mini" width={l} height={h} viewBox={`0 0 ${l} ${h}`} aria-hidden="true"><path d={lisse(p)} /><circle cx={z[0]} cy={z[1]} r="3.5" /></svg>; };

/* ================= B. Dossard ================= */
const Dossard = ({ haut, geant, unite, bas, children }) => <div className="b-dos"><i /><i /><i /><i /><header>{haut}</header><strong>{geant}<small>{unite}</small></strong><h1>{bas}</h1>{children}</div>;
function BAuj() {
  const n = useNav();
  return <Ecran onglet="aujourdhui" ciel><div className="b-champ"><div className="f-hero-h"><span>Aujourd’hui</span><Roue /></div>
    <Dossard haut={<><span>Jeudi 14 janvier</span><span>Zone 2</span></>} geant="45" unite="min" bas="Footing tranquille"><Bouton variante="principal" pleine onClick={() => n.aller('seance', 'jeu')}>Voir la séance</Bouton></Dossard></div>
    <div className="b-trio"><div><b>7,4</b><span>km</span></div><div><b>6:05</b><span>par km</span></div><div><b>142</b><span>bpm maximum</span></div></div>
    <Section titre="La semaine" lien="Planning" onLien={() => n.aller('planning')}><div className="b-coul">{J.map(k => { const s = D.SEANCES[k]; return <button type="button" key={k} className={s.auj ? 'auj' : s.fait ? 'fait' : ''} aria-label={`${s.jour}, ${s.titre}`} onClick={() => n.aller(...vers(s))}><span><i style={{ height: Math.max(4, MIN[k]) / 85 * 100 + '%' }}>{MIN[k] > 0 && <em>{MIN[k]}</em>}</i></span>{s.jour.slice(0, 1)}</button>; })}</div><p className="f-note">Minutes prévues par jour. En plein, c’est fait.</p></Section>
    <Section><p className="f-mot"><i className="f-point" />Forme à 52, en hausse de 8 points depuis novembre. Rien à changer aujourd’hui.</p></Section></Ecran>;
}
function BPlan() {
  const n = useNav();
  return <Ecran onglet="planning" titre="Planning" droite={<Roue />} indice="Déplacer ou changer une séance"><div className="b-tot"><strong>39<small>km</small></strong><div><b>11 au 17 janvier</b><span>8,2 km déjà courus. Quatre courses, un renfo, deux jours de repos.</span></div></div>
    <div className="b-lignes">{J.map(k => { const s = D.SEANCES[k], r = s.type === 'repos'; return <button type="button" key={k} className={[s.auj && 'auj', s.fait && 'fait', r && 'repos'].filter(Boolean).join(' ')} onClick={() => n.aller(...vers(s))}><strong>{s.num}</strong><span className="b-l"><span className="b-lt"><b>{s.titre}</b><small>{r ? s.jour : `${s.jour}, ${s.detail}`}</small></span>{!r && <i style={{ width: MIN[k] / 85 * 100 + '%' }} />}</span>{s.fait && <Icone nom="valide" />}</button>; })}</div>
    <Section titre="Jusqu’à la course"><p className="f-txt">Semi-marathon, dimanche 11 avril, objectif 1 h 50.</p><Barres data={D.CYCLE} unite="km" /></Section>
    <div className="f-liste"><Ligne icone="planning" titre="Prochain planning" detail="Dimanche à 18 h, à valider ensemble" onClick={() => n.aller('bilan')} /></div></Ecran>;
}
function BSeance() {
  const n = useNav(), s = D.SEANCES.sam;
  return <Ecran ciel retour droite={<Bouton variante="nu" icone="coach" aria-label="En parler au coach" onClick={() => n.aller('coach')} />} pied={<Bouton variante="principal" pleine icone="montre">Envoyer sur ma montre</Bouton>}>
    <div className="b-champ b-champ-s"><span>Samedi 16 janvier</span><h1>3 × 8</h1><p>Minutes au seuil, à 5:00 /km</p></div>
    <div className="b-trio"><div><b>52</b><span>min</span></div><div><b>9,3</b><span>km</span></div><div><b>173</b><span>bpm maximum</span></div></div>
    <Section titre="Déroulé"><div className="b-pile">{[['Échauffement', '12', '6:00 à 6:20 /km', 2, 72], ['Bloc 1', '8', '4:55 à 5:05 /km', 4, 64], ['Trot', '2', '', 1, 34], ['Bloc 2', '8', '4:55 à 5:05 /km', 4, 64], ['Trot', '2', '', 1, 34], ['Bloc 3', '8', '4:55 à 5:05 /km', 4, 64], ['Retour au calme', '12', 'Comme tu le sens', 2, 72]].map(([a, m, c, z, h], i) => <div key={i} style={{ minHeight: h }}><i className={'z' + z} style={{ width: 22 + z * 14 }} /><strong>{m}<small>min</small></strong><span><b>{a}</b>{c && <small>{c}</small>}</span></div>)}</div></Section>
    <Section titre="Pourquoi"><p className="f-txt">{s.pourquoi}</p></Section>
    <div className="f-liste"><Ligne icone="echange" titre="Déplacer" onClick={() => n.aller('coach')} /><Ligne icone="moins" titre="Alléger" detail={'2 × 8 min, 43 minutes au total'} onClick={() => n.aller('coach')} /></div></Ecran>;
}
function BSante() {
  const n = useNav(), S = D.SANTE;
  return <Ecran onglet="sante" titre="Santé" droite={<Roue />} indice="Demander ce que ça veut dire"><div className="b-champ b-pouls"><span>Cœur au repos</span><strong>52<small>bpm</small></strong><p>Stable et dans ta zone habituelle.</p><Courbe data={S.repos.data} unite="bpm" bande={S.repos.bande} bandeLabel="Ta zone habituelle" largeur={326} hauteur={150} /></div>
    <div className="b-regs">{[['vfc', 'Variabilité', '61', 'ms'], ['sommeil', 'Sommeil', '7:24', 'h'], ['poids', 'Poids', '68,4', 'kg'], ['vo2', 'VO₂ max', '47', '']].map(([k, t, v, u]) => <button type="button" key={k}><span>{t}</span><Mini data={S[k].data} /><strong>{v}<small>{u}</small></strong></button>)}</div>
    <Bouton pleine icone="photo" onClick={() => n.aller('capture')}>Ajouter depuis une capture</Bouton><p className="f-note">Apple Santé, à jour à 7 h 12. Ces repères ne remplacent pas un avis médical.</p></Ecran>;
}
function BBienvenue() {
  const n = useNav();
  return <Ecran ciel pied={<><Bouton variante="principal" pleine onClick={() => n.aller('sources')}>Commencer</Bouton><Bouton variante="nu" pleine onClick={() => n.aller('aujourdhui')}>J’ai déjà un compte</Bouton></>}><div className="b-acc"><svg viewBox="0 0 390 660" aria-hidden="true">{[0, 1, 2, 3, 4, 5].map(i => <path key={i} d={`M${-40 + i * 62} 446V${430 - i * 6}A${330 - i * 62} ${330 - i * 62} 0 0 1 ${290} ${100 + i * 56}H420`} />)}</svg>
    <h1>Fou&shy;lée</h1><p>Un coach IA qui lit tes courses et écoute comment tu te sens.</p></div></Ecran>;
}

/* ================= C. Carnet ================= */
export const Niveaux = ({ l = 350, h = 170, cx = 250, cy = 70, n = 9, pas = 24, g = 0 }) => <svg className="c-niv" viewBox={`0 0 ${l} ${h}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">{Array.from({ length: n }, (_, k) => { const p = Array.from({ length: 48 }, (_, i) => { const a = i / 48 * 6.2832, r = (k + .6) * pas * (1 + .16 * Math.sin(2 * a + 1 + g) + .09 * Math.sin(3 * a + 2 + k * .16) + .05 * Math.sin(5 * a + k * .3)); return [(cx + Math.cos(a) * r * 1.3).toFixed(1), (cy + Math.sin(a) * r).toFixed(1)]; }); return <path key={k} className={k % 4 === 0 ? 'fort' : ''} d={'M' + p.map(q => q.join(' ')).join('L') + 'Z'} />; })}</svg>;
const PT = [[24, 96], [72, 66], [122, 84], [174, 52], [224, 74], [276, 40], [326, 20]];
const courbeS = p => { let s = `M${p[0].join(' ')}`; for (let i = 0; i < p.length - 1; i++) { const m = (p[i][0] + p[i + 1][0]) / 2; s += `C${m} ${p[i][1]} ${m} ${p[i + 1][1]} ${p[i + 1].join(' ')}`; } return s; };
function CAuj() {
  const n = useNav(), [r, setR] = React.useState(null);
  return <Ecran onglet="aujourdhui"><div className="f-hero-h c-date"><span>Jeudi 14 janvier</span><Roue /></div>
    <p className="c-lettre">Tu as bien dormi et ton cœur est calme. Aujourd’hui, <mark>45 minutes tranquilles</mark>, juste pour dérouler après mardi.</p>
    <div className="c-carte"><Niveaux /><div><span>Footing, zone 2</span><h2>7,4 km sans regarder la montre</h2><p>Autour de 6:05 /km, entre 124 et 142 bpm.</p><Bouton variante="principal" onClick={() => n.aller('seance', 'jeu')}>Voir la séance</Bouton></div></div>
    <Section titre="Comment tu te sens ce matin ?"><div className="c-humeur" role="group" aria-label="Forme du matin">{[[1, 'En forme'], [3, 'Moyen'], [5, 'Fatigué']].map(([p, t]) => <button type="button" key={t} aria-pressed={r === p} onClick={() => setR(p)}><Pente n={p} />{t}</button>)}</div></Section>
    <Section titre="Ton sentier de la semaine" lien="Planning" onLien={() => n.aller('planning')}><svg className="c-sentier" viewBox="0 0 350 128" role="img" aria-label="Lundi repos, mardi et mercredi faits, jeudi aujourd’hui, vendredi repos, samedi seuil, dimanche sortie longue"><path className="tout" d={courbeS(PT)} /><path className="fait" d={courbeS(PT.slice(0, 4))} />{J.map((k, i) => { const s = D.SEANCES[k]; return <g key={k}><circle className={s.auj ? 'auj' : i < 3 ? 'fait' : s.type === 'repos' ? 'repos' : ''} cx={PT[i][0]} cy={PT[i][1]} r={s.auj ? 11 : s.type === 'repos' ? 5 : 8} /><text x={PT[i][0]} y={PT[i][1] + 32} textAnchor="middle">{s.jour.slice(0, 3)}</text></g>; })}</svg></Section></Ecran>;
}
function CPlan() {
  const n = useNav();
  return <Ecran onglet="planning" titre="Planning" droite={<Roue />} indice="Déplacer ou changer une séance"><p className="c-lettre c-petit">Une semaine de <mark>39 km</mark>. Le gros morceau est samedi, alors vendredi on se repose vraiment.</p>
    <ol className="c-etapes">{J.map(k => { const s = D.SEANCES[k]; return <li key={k} className={[s.auj && 'auj', s.fait && 'fait', s.type === 'repos' && 'repos'].filter(Boolean).join(' ')}><button type="button" onClick={() => n.aller(...vers(s))}><i>{s.fait && <Icone nom="valide" taille={16} />}</i><span><small>{s.jour} {s.num}</small><b>{s.titre}</b><span>{s.detail}</span></span></button></li>; })}</ol>
    <div className="c-carte c-but"><Niveaux cx={290} cy={40} g={2} /><div><span>Dans 13 semaines</span><h2>Semi-marathon en 1 h 50</h2><p>Dimanche 11 avril. Cette semaine pose la base.</p></div></div>
    <div className="f-liste"><Ligne icone="planning" titre="On en reparle dimanche" detail="À 18 h, pour préparer la suite" onClick={() => n.aller('bilan')} /></div></Ecran>;
}
function CSeance() {
  const n = useNav(), p = [[0, 118], [60, 84], [78, 84], [96, 34], [136, 34], [150, 78], [166, 78], [180, 34], [220, 34], [234, 78], [250, 78], [264, 34], [304, 34], [326, 84], [390, 112]];
  return <Ecran retour droite={<Bouton variante="nu" icone="coach" aria-label="En parler au coach" onClick={() => n.aller('coach')} />} pied={<Bouton variante="principal" pleine icone="montre">Envoyer sur ma montre</Bouton>}>
    <div className="c-tete"><span>Samedi 16 janvier</span><h1>Trois collines au seuil</h1><p>52 minutes, 9,3 km</p></div><svg className="c-relief" viewBox="0 0 390 170" role="img" aria-label="Trois efforts de 8 minutes entre un échauffement et un retour au calme"><path d={lisse(p) + 'V170H0Z'} />{[116, 200, 284].map(x => <text key={x} x={x} y="24" textAnchor="middle">8 min</text>)}</svg>
    <ol className="c-recit"><li><b>12 min</b><p>Pars doucement, entre 6:00 et 6:20 /km. Tu dois pouvoir discuter.</p></li><li><b>3 × 8 min</b><p>Monte à 5:00 /km. C’est soutenu, mais tu gardes le contrôle. Entre chaque effort, 2 minutes de trot.</p></li><li><b>12 min</b><p>Redescends tranquillement, sans regarder la montre.</p></li></ol>
    <Section titre="Pourquoi je te la propose"><p className="f-txt">{D.SEANCES.sam.pourquoi}</p></Section>
    <Section titre="Pas envie, ou pas en forme ?"><div className="c-deux"><Bouton onClick={() => n.aller('coach')}>Alléger</Bouton><Bouton onClick={() => n.aller('coach')}>Déplacer</Bouton></div></Section></Ecran>;
}
function CSante() {
  const n = useNav(), S = D.SANTE;
  return <Ecran onglet="sante" titre="Santé" droite={<Roue />} indice="Demander ce que ça veut dire"><p className="c-lettre c-petit">Tout va bien. Tu <mark>récupères mieux</mark> qu’en décembre, et ton poids ne bouge pas.</p>
    <div className="c-carte c-coeur"><div><span>Cœur au repos</span><h2>52 bpm, stable</h2><Courbe data={S.repos.data} unite="bpm" bande={S.repos.bande} bandeLabel="Ta zone habituelle" largeur={318} hauteur={160} /></div></div>
    <div className="c-phrases">{[['sommeil', 'sommeil', 'Trois bonnes nuits de suite', '7 h 24'], ['vfc', 'donnees', 'Tu récupères bien', '61 ms'], ['poids', 'poids', 'Poids stable depuis un mois', '68,4 kg'], ['vo2', 'allure', 'Ton souffle progresse', 'VO₂ 47']].map(([k, i, t, v]) => <button type="button" key={k}><Icone nom={i} /><span><b>{t}</b><small>{v}</small></span><Mini data={S[k].data} l={70} /></button>)}</div>
    <Bouton pleine icone="photo" onClick={() => n.aller('capture')}>Ajouter depuis une capture</Bouton><p className="f-note">Apple Santé, à jour à 7 h 12. Ces repères ne remplacent pas un avis médical.</p></Ecran>;
}
function CBienvenue() {
  const n = useNav();
  return <Ecran pied={<><Bouton variante="principal" pleine onClick={() => n.aller('sources')}>Commencer</Bouton><Bouton variante="nu" pleine onClick={() => n.aller('aujourdhui')}>J’ai déjà un compte</Bouton></>}><div className="c-acc"><Niveaux l={390} h={660} cx={230} cy={210} n={15} pas={28} /><svg className="c-trace" viewBox="0 0 390 660" aria-hidden="true"><path d="M-10 420C70 400 60 330 120 320s60-80 100-86" /><circle cx="222" cy="233" r="11" /></svg><h1>Foulée</h1><p>Un coach IA qui lit tes courses, et qui prend de tes nouvelles.</p></div></Ecran>;
}
export const VARIANTES = { b: { aujourdhui: BAuj, planning: BPlan, seance: BSeance, sante: BSante, bienvenue: BBienvenue }, c: { aujourdhui: CAuj, planning: CPlan, seance: CSeance, sante: CSante, bienvenue: CBienvenue } };
