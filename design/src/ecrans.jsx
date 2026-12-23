import React from 'react';
import * as B from './base.jsx'; import * as C from './courbes.jsx'; import { Salle, Inventaire, SALLE_COMPLETE, MATERIEL } from './salle.jsx'; import * as D from './donnees.js';
const { Ecran, Section, Bouton, Icone, Chiffre, Chiffres, Ligne, Avis, Segment, Puces, Choix, Compteur, Interrupteur, Curseur, Ressenti, Bulle, Proposition, Marque, useNav, Pente } = B;
const ordre = ['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'];
const semaine = etat => ordre.map(k => k === 'sam' && etat.allege ? { ...D.SEUIL_COURT, change: 'Allégé par le coach' } : k === 'jeu' && etat.fini ? { ...D.SEANCES.jeu, fait: true } : D.SEANCES[k]);
const Roue = () => { const n = useNav(); return <Bouton variante="nu" icone="reglages" aria-label="Réglages" onClick={() => n.aller('reglages')} />; };

/* ===== Principal ===== */
export function Aujourdhui() {
  const n = useNav(), j = semaine(n.etat);
  return <Ecran onglet="aujourdhui" ciel>
    <div className="f-hero"><div className="f-hero-h"><span>Jeudi 14 janvier</span><Roue /></div>
      <h1>45 minutes tranquilles</h1><p>Footing en zone 2. Tu dois pouvoir parler sans t’essouffler.</p>
      <C.Horizon passe={D.FORME} prevu={D.FORME_PREVUE} /></div>
    <div className="f-sol"><Chiffres><Chiffre valeur="7,4" unite="km" label="Distance" /><Chiffre valeur="6:05" unite="/km" label="Allure" /><Chiffre valeur="124 à 142" label="Cœur, en bpm" /></Chiffres>
      <Bouton variante="principal" pleine onClick={() => n.aller('seance', 'jeu')}>Voir la séance</Bouton></div>
    <Section titre="Ta semaine" lien="Planning" onLien={() => n.aller('planning')}><C.Semaine jours={j} onJour={d => n.aller(d.type === 'renfo' ? 'renfo' : d.type === 'repos' ? 'repos' : 'seance', d.id)} /></Section>
    <Section><p className="f-mot"><i className="f-point" />Cœur au repos stable à 52 bpm et 7 h 24 de sommeil. Je laisse la séance telle quelle. <button type="button" className="f-lien" onClick={() => n.aller('coach')}>En parler</button></p></Section>
  </Ecran>;
}
export function Repos() {
  const n = useNav();
  return <Ecran onglet="aujourdhui" ciel indice="Envie de bouger quand même ?"><div className="f-hero"><div className="f-hero-h"><span>Vendredi 15 janvier</span><Roue /></div><h1>Rien à faire aujourd’hui</h1><p>C’est au repos que tu progresses. Demain, 52 minutes au seuil.</p><C.Horizon passe={[...D.FORME, 51.6]} prevu={[53, 54.5]} /></div>
    <div className="f-sol"><Section titre="Si tu veux bouger"><div className="f-liste"><Ligne icone="chaussure" titre="Marcher" detail="30 minutes, sans montre" /><Ligne icone="repos" titre="S’étirer" detail="10 minutes, hanches et mollets" /></div></Section></div>
    <Section titre="Demain"><div className="f-liste"><C.LigneSeance {...D.SEANCES.sam} jour="Sam." onClick={() => n.aller('seance', 'sam')} /></div></Section></Ecran>;
}
export function Planning() {
  const n = useNav(), [v, setV] = React.useState('sem'), j = semaine(n.etat), km = n.etat.allege ? '37' : '39';
  return <Ecran onglet="planning" titre="Planning" droite={<Roue />} indice="Déplacer ou changer une séance">
    <Segment label="Affichage" options={[['sem', 'Semaine'], ['cycle', 'Jusqu’à la course']]} valeur={v} onChange={setV} />
    {v === 'sem' ? <><div className="f-tsem"><Bouton variante="nu" icone="retour" aria-label="Semaine précédente" /><div><h2>11 au 17 janvier</h2><span>{km} km prévus, {n.etat.fini ? '15,6' : '8,2'} faits</span></div><Bouton variante="nu" icone="suite" aria-label="Semaine suivante" /></div>
      <div className="f-liste f-liste-s">{j.map(d => <C.LigneSeance key={d.id} {...d} jour={d.jour.slice(0, 3) + '.'} onClick={() => n.aller(d.type === 'renfo' ? 'renfo' : d.type === 'repos' ? 'repos' : 'seance', d.id)} />)}</div>
      <div className="f-liste"><Ligne icone="planning" titre="Prochain planning" detail="Dimanche 17 janvier à 18 h, à valider ensemble" onClick={() => n.aller('bilan')} /></div></>
      : <><div className="f-phrase"><h2>Semi-marathon en 1 h 50</h2><p>Dimanche 11 avril, au bout de 13 semaines. Le volume monte trois semaines, puis redescend une.</p></div>
        <C.Barres data={D.CYCLE} unite="km" hauteur={200} />
        <div className="f-liste">{[['Base', 'Semaines 1 à 4', 'Du volume facile et une séance rapide'], ['Développement', 'Semaines 5 à 8', 'Le seuil s’allonge, la sortie longue aussi'], ['Spécifique', 'Semaines 9 à 11', 'Des blocs à l’allure de la course, 5:12 /km'], ['Affûtage', 'Semaines 12 et 13', 'Moins de kilomètres, de la fraîcheur']].map(([a, b, c]) => <Ligne key={a} titre={a} detail={c} droite={<span className="f-val">{b}</span>} />)}</div></>}
  </Ecran>;
}
export function Seance({ id = 'sam' }) {
  const n = useNav(), s = id === 'sam' && n.etat.allege ? D.SEUIL_COURT : D.SEANCES[id] || D.SEANCES.sam, [g, setG] = React.useState(null), [env, setEnv] = React.useState(false);
  return <Ecran ciel retour droite={<Bouton variante="nu" icone="coach" aria-label="En parler au coach" onClick={() => n.aller('coach')} />}
    pied={<><Bouton variante="principal" pleine icone={env ? 'valide' : 'montre'} onClick={() => setEnv(true)}>{env ? 'Envoyée sur ta montre' : 'Envoyer sur ma montre'}</Bouton>{s.auj && <Bouton variante="nu" pleine onClick={() => n.aller('ressenti')}>Simuler la fin de séance</Bouton>}</>}>
    <div className="f-hero f-hero-s"><span>{s.jour} {s.num} janvier</span><h1>{s.titre}</h1><C.Profil etapes={s.etapes} hauteur={150} choisi={g} onChoix={k => setG(g === k ? null : k)} /></div>
    <div className="f-sol"><Chiffres><Chiffre valeur={s.min >= 60 ? '1 h 25' : s.min} unite={s.min >= 60 ? '' : 'min'} label="Durée" /><Chiffre valeur={s.km} unite="km" label="Distance" /><Chiffre valeur={s.allure} unite="/km" label={s.pas.length > 3 ? 'Allure des blocs' : 'Allure'} /></Chiffres></div>
    <Section titre="Déroulé"><ol className="f-pas">{s.pas.map(([a, b, c], i) => <li key={a}><b>{a}</b><span>{b}</span><p>{c}</p></li>)}</ol></Section>
    <Section titre="Pourquoi cette séance"><p className="f-txt">{s.pourquoi}</p></Section>
    <Section titre="Adapter"><div className="f-liste"><Ligne icone="echange" titre="Déplacer" detail="Le coach réorganise le reste de la semaine" onClick={() => n.aller('coach')} /><Ligne icone="moins" titre="Alléger" detail={s.type === 'seuil' ? '2 × 8 min, 43 minutes au total' : 'Une version plus courte, même objectif'} onClick={() => n.aller('coach')} /></div></Section>
  </Ecran>;
}
export function Renfo() {
  const n = useNav(), [f, setF] = React.useState(0), [ok, setOk] = React.useState([]), x = D.RENFO[f], eq = { ...n.etat.equip, halteres: n.etat.equip.halteres || 12, banc: true };
  return <Ecran retour droite={<Bouton variante="nu" icone="salle" aria-label="Ma salle" onClick={() => n.aller('salle')} />} titre="Renfo" pied={<Bouton variante="principal" pleine onClick={() => { setOk([...new Set([...ok, f])]); setF(Math.min(4, f + 1)); }}>{ok.length >= 5 ? 'Séance terminée' : 'Valider ' + x[0].toLowerCase()}</Bouton>}>
    <div className="f-scene"><Salle equip={eq} focus={[x[3]]} label={'Matériel pour ' + x[0]} /></div>
    <div className="f-phrase"><h2>{x[0]}</h2><p>{x[1]}, {x[2]}. Une minute de repos entre les séries.</p></div>
    <div className="f-liste">{D.RENFO.map((r, i) => <button type="button" key={r[0]} className={B.cx('f-ligne f-exo', f === i && 'actif')} aria-pressed={f === i} onClick={() => setF(i)}><span className="f-exo-n">{ok.includes(i) ? <Icone nom="valide" taille={18} /> : i + 1}</span><span className="f-ligne-t"><b>{r[0]}</b><span>{r[1]}</span></span><span className="f-val">{r[2]}</span></button>)}</div>
  </Ecran>;
}
export function RessentiEcran() {
  const n = useNav(), [r, setR] = React.useState(n.etat.ressenti || 4), [j, setJ] = React.useState('Lourdes'), [g, setG] = React.useState(['Aucune']);
  return <Ecran ciel><div className="f-hero f-hero-c"><Chiffres><Chiffre valeur="7,43" unite="km" label="Distance" /><Chiffre valeur="45:12" label="Durée" /><Chiffre valeur="6:05" unite="/km" label="Allure" /><Chiffre valeur="138" unite="bpm" label="Cœur moyen" /></Chiffres></div>
    <div className="f-feuille" role="dialog" aria-label="Ressenti"><i className="f-poignee" /><div className="f-feuille-h"><Bouton variante="nu" onClick={() => n.aller('aujourdhui')}>Plus tard</Bouton></div>
      <h1>Comment c’était ?</h1><Ressenti valeur={r} onChange={setR} />
      <h2>Tes jambes</h2><Puces label="Jambes" options={['Légères', 'Normales', 'Lourdes']} valeur={j} onChange={setJ} />
      <h2>Une gêne</h2><Puces multiple label="Gêne" options={['Aucune', 'Genou', 'Mollet', 'Tendon', 'Hanche', 'Autre']} valeur={g} onChange={v => setG(v[v.length - 1] === 'Aucune' || !v.length ? ['Aucune'] : v.filter(x => x !== 'Aucune'))} />
      {!g.includes('Aucune') && <Avis ton="attention" titre="On ne force pas">Je passe la prochaine séance en repos. Si la gêne dure plus de quelques jours, vois un médecin ou un kiné.</Avis>}
      <label className="f-champ"><span>Un mot pour le coach</span><textarea id="mot" rows="2" placeholder="Fatigué après le travail, vent de face…" /></label>
      <Bouton variante="principal" pleine onClick={() => { n.maj({ fini: true, ressenti: r }); n.aller('coach'); }}>Envoyer au coach</Bouton></div></Ecran>;
}
export function Bilan() {
  const n = useNav(), [s, setS] = React.useState('Régulier'), [ok, setOk] = React.useState(false);
  const plan = { Frais: ['34 km', [['Mardi', 'Footing vallonné, 45 min', 'facile'], ['Jeudi', 'Footing tranquille, 40 min', 'facile'], ['Samedi', 'Seuil 2 × 8 min', 'seuil'], ['Dimanche', 'Sortie longue, 12 km', 'longue']]], Régulier: ['42 km', [['Mardi', 'Fractionné 10 × 400 m', 'fractionne'], ['Jeudi', 'Footing tranquille, 50 min', 'facile'], ['Samedi', 'Seuil 3 × 9 min', 'seuil'], ['Dimanche', 'Sortie longue, 15 km', 'longue']]], Poussé: ['44 km', [['Mardi', 'Fractionné 6 × 800 m', 'fractionne'], ['Jeudi', 'Footing tranquille, 55 min', 'facile'], ['Samedi', 'Seuil 3 × 10 min', 'seuil'], ['Dimanche', 'Sortie longue, 16 km', 'longue']]] }[s];
  return <Ecran retour titre="Bilan du dimanche" pied={<Bouton variante="principal" pleine icone={ok ? 'valide' : undefined} onClick={() => setOk(true)}>{ok ? 'Semaine validée' : 'Valider la semaine'}</Bouton>}>
    <div className="f-phrase"><h2>Une semaine tenue de bout en bout</h2><p>Les cinq séances sont faites. Le footing de jeudi t’a paru dur, on en tient compte.</p></div>
    <div className="f-carte"><Chiffres><Chiffre valeur="39" unite="km" label="Parcourus" /><Chiffre valeur="3 h 49" label="De course" /><Chiffre valeur="+3" label="De forme" /></Chiffres></div>
    <Section titre="Comment veux-tu te sentir ?"><Segment label="Sensation" options={[['Frais', 'Frais'], ['Régulier', 'Régulier'], ['Poussé', 'Poussé']]} valeur={s} onChange={v => { setS(v); setOk(false); }} /></Section>
    <Section titre="18 au 24 janvier"><p className="f-txt">{plan[0]} au total, plus un renfo mercredi.</p><div className="f-liste">{plan[1].map(([a, b, t]) => <Ligne key={a} titre={b} detail={a} droite={<C.Pastille type={t} />} />)}</div>
      <Bouton pleine icone="coach" onClick={() => n.aller('coach')}>En discuter</Bouton></Section>
    <p className="f-note">Planning proposé par une IA à partir de tes séances et de tes réponses. Tu peux tout modifier.</p></Ecran>;
}

/* ===== Santé et données ===== */
export function Sante() {
  const n = useNav(), [k, setK] = React.useState('repos'), m = D.SANTE[k], d = m.data[m.data.length - 1].v;
  return <Ecran onglet="sante" titre="Santé" droite={<Roue />} indice="Demander ce que ça veut dire">
    <div className="f-carte f-une"><span>{m.nom}</span><b>{m.affiche || C.fr(d)}{!m.affiche && m.unite && <small> {m.unite}</small>}</b><p>{m.phrase}</p><C.Courbe key={k} data={m.data} unite={m.unite} bande={m.bande} bandeLabel="Ta zone habituelle" largeur={326} /></div>
    <div className="f-tuiles">{Object.entries(D.SANTE).map(([id, x]) => { const v = x.data[x.data.length - 1].v; return <button type="button" key={id} aria-pressed={id === k} onClick={() => setK(id)}><Icone nom={x.icone} taille={20} /><span>{x.court}</span><b>{x.affiche || C.fr(v)}{!x.affiche && x.unite && <small> {x.unite}</small>}</b></button>; })}
      <button type="button" className="f-tuile-a" onClick={() => n.aller('capture')}><Icone nom="photo" taille={20} /><span>Ajouter depuis une capture</span></button></div>
    <p className="f-note">Apple Santé, à jour à 7 h 12. Ces repères ne remplacent pas un avis médical.</p></Ecran>;
}
export function Capture() {
  const n = useNav(), [v, setV] = React.useState([['Poids', '68,4', 'kg', 1], ['Cœur au repos', '52', 'bpm', 1], ['Masse grasse', '14,8', '%', 0]]);
  const chg = (i, f) => setV(v.map((x, k) => k === i ? f(x) : x));
  return <Ecran retour titre="Capture" pied={<Bouton variante="principal" pleine disabled={v.some(x => !x[3])} onClick={() => n.aller('sante')}>Ajouter à mes données</Bouton>}>
    <div className="f-cap" aria-label="Capture d’écran d’une balance connectée"><div><span>Balance, 14 janvier</span><b>68,4 kg</b><i /><p><span>Masse grasse</span><span>14,8 %</span></p><p><span>Cœur</span><span>52 bpm</span></p></div></div>
    <div className="f-phrase"><h2>Voici ce que j’ai lu</h2><p>Vérifie avant d’ajouter. Je peux me tromper sur une image floue.</p></div>
    <div className="f-liste">{v.map(([a, b, u, ok], i) => <div className="f-ligne" key={a}><label className="f-ligne-t" htmlFor={'c' + i}><b>{a}</b>{!ok && <em>Peu lisible</em>}</label><span className="f-saisie"><input id={'c' + i} inputMode="decimal" value={b} onChange={e => chg(i, x => [x[0], e.target.value, x[2], x[3]])} />{u}</span>{ok ? <Icone nom="valide" className="f-ok" /> : <Bouton onClick={() => chg(i, x => [x[0], x[1], x[2], 1])}>Confirmer</Bouton>}</div>)}</div></Ecran>;
}
const mmss = v => { const m = Math.floor(v), s = Math.round((v - m) * 60); return `${m}:${String(s).padStart(2, '0')}`; };
export function Donnees() {
  const [p, setP] = React.useState('8'), k = p === '4' ? 4 : 8, der = a => a.slice(-k);
  return <Ecran onglet="donnees" titre="Données" droite={<Roue />} indice="Une question sur tes chiffres ?">
    <Segment label="Période" options={[['4', '4 semaines'], ['8', '8 semaines']]} valeur={p} onChange={setP} />
    <C.CarteDonnee titre="Tu cours plus vite sans forcer" phrase="Allure en zone 2, en min/km. Plus bas, c’est mieux." table={der(D.ALLURE).map(d => [d.l, mmss(d.v) + ' /km'])}><C.Courbe data={der(D.ALLURE)} unite="/km" format={mmss} largeur={326} /></C.CarteDonnee>
    <C.CarteDonnee titre="36 km la semaine dernière" phrase="Distance par semaine, en km." table={der(D.VOLUME).map(d => [d.l, C.fr(d.v) + ' km'])}><C.Barres data={der(D.VOLUME)} unite="km" largeur={326} /></C.CarteDonnee>
    <C.CarteDonnee titre="80 % du temps en endurance" phrase="Temps par zone cardiaque sur 4 semaines." table={null}><C.Zones minutes={[118, 454, 62, 58, 23]} /></C.CarteDonnee>
    <C.CarteDonnee titre="La forme monte, la fatigue suit" phrase="Charge moyenne sur 6 semaines et sur 7 jours." table={der(D.CHARGE).map((d, i) => [d.l, C.fr(d.v), C.fr(der(D.FATIGUE)[i].v)])}><C.Courbe data={der(D.CHARGE)} serie2={der(D.FATIGUE)} noms={['Forme', 'Fatigue']} largeur={326} /></C.CarteDonnee>
    <Section titre="Records"><div className="f-liste">{[['5 km', '24:10', '6 décembre'], ['10 km', '50:25', '29 novembre'], ['Semi-marathon', '1:54:40', '4 octobre']].map(([a, b, c]) => <Ligne key={a} titre={a} detail={c} droite={<span className="f-rec">{b}</span>} />)}</div></Section></Ecran>;
}

/* ===== Coach ===== */
const REP = { 'Pourquoi alléger ?': 'Ton cœur était bien placé, mais tu as trouvé ça dur et tes jambes sont lourdes. Avec le fractionné de mardi, mieux vaut arriver frais dimanche.', 'Je préfère courir le soir': 'Compris. Je place tes rappels à 18 h et j’évite le fractionné juste après le dîner.', 'Plus de sorties nature': 'D’accord. Le footing de mardi prochain passe en terrain vallonné, à l’effort et sans allure cible.' };
export function Coach() {
  const n = useNav(), { fini, choix } = n.etat, [m, setM] = React.useState([]), [t, setT] = React.useState('');
  const dit = x => { if (!x.trim()) return; setM(o => [...o, ['moi', x], ['coach', REP[x] || 'Dans la version finale, je répondrai ici à partir de tes données. Cette maquette ne connaît que les suggestions ci-dessous.']]); setT(''); };
  return <Ecran retour titre="Coach IA" pied={<div className="f-saisir"><Puces label="Suggestions" options={Object.keys(REP).filter(x => !m.some(y => y[1] === x))} onChange={dit} />
    <form onSubmit={e => { e.preventDefault(); dit(t); }}><Bouton variante="nu" icone="photo" aria-label="Joindre une capture" onClick={() => n.aller('capture')} /><input id="msg" value={t} onChange={e => setT(e.target.value)} placeholder="Écris au coach" aria-label="Message" /><Bouton type="submit" variante="principal" icone="envoyer" aria-label="Envoyer" /></form></div>}>
    <div className="f-fil"><time>Jeudi 14 janvier</time><Bulle>Footing bien géré : 138 bpm de moyenne, en plein dans la zone 2.</Bulle><Bulle de="moi">C’était dur quand même, j’avais les jambes lourdes.</Bulle><Bulle>Je l’ai noté. Je te propose d’alléger samedi pour arriver frais à la sortie longue.</Bulle>
      <Proposition jour="Samedi 16 janvier" avant="Seuil 3 × 8 min" apres="Seuil 2 × 8 min" raison="9 minutes de moins, même allure." etat={choix} onAccepter={() => n.maj({ allege: true, choix: 'ok' })} onGarder={() => n.maj({ choix: 'non' })} />
      {choix && <button type="button" className="f-lien f-annule" onClick={() => n.maj({ allege: false, choix: null })}>Annuler</button>}
      {m.map(([d, x], i) => <Bulle key={i} de={d}>{x}</Bulle>)}</div></Ecran>;
}

/* ===== Salle, réglages ===== */
export function MaSalle() {
  const n = useNav(), eq = n.etat.equip, nb = 8 + [['halteres', 14], ['barre', 9], ['banc', 6], ['cage', 4], ['kettlebells', 7], ['traction', 4], ['elastiques', 8], ['box', 4], ['ballon', 5]].reduce((a, [k, v]) => a + (eq[k] ? v : 0), 0);
  return <Ecran retour titre="Ma salle"><div className="f-scene"><Salle equip={eq} /></div>
    <div className="f-phrase"><h2>{nb} exercices possibles</h2><p>Le coach n’utilise que ce qui est ici. Ajoute une pièce, elle apparaît dans la salle.</p></div>
    <Inventaire equip={eq} onChange={e => n.maj({ equip: e })} /></Ecran>;
}
export function Reglages() {
  const n = useNav(), [r, setR] = React.useState([true, true, true]);
  return <Ecran retour titre="Réglages">
    <Section titre="Entraînement"><div className="f-liste"><Ligne icone="objectif" titre="Objectif" detail="Semi-marathon en 1 h 50, le 11 avril" onClick={() => n.aller('q1')} /><Ligne icone="planning" titre="Disponibilités" detail="5 séances, sortie longue le dimanche" onClick={() => n.aller('q2')} /><Ligne icone="salle" titre="Ma salle" detail="Haltères, banc, élastiques" onClick={() => n.aller('salle')} /></div></Section>
    <Section titre="Sources"><div className="f-liste"><Ligne icone="sante" titre="Apple Santé" detail="Lu par le coach, à jour à 7 h 12" droite={<span className="f-etat">Connecté</span>} /><Ligne icone="chaussure" titre="Strava" detail="Affiché dans l’app, jamais transmis à l’IA" droite={<span className="f-etat">Connecté</span>} /><Ligne icone="photo" titre="Captures" detail="Lues à ta demande, puis supprimées" /></div></Section>
    <Section titre="Rappels"><div className="f-liste">{[['Séance du jour', 'À 7 h 30'], ['Ressenti après une course', 'Dès qu’elle arrive'], ['Bilan du dimanche', 'À 18 h']].map(([a, b], i) => <Ligne key={a} titre={a} detail={b} droite={<Interrupteur label={a} actif={r[i]} onChange={v => setR(r.map((x, k) => k === i ? v : x))} />} />)}</div></Section>
    <Section titre="Tes données"><div className="f-liste"><Ligne icone="info" titre="Ce que l’IA voit" detail="Séances, cœur, sommeil, poids et messages" onClick={() => {}} /><Ligne icone="fermer" titre="Tout effacer" detail="Supprime ton compte et ton historique" onClick={() => {}} /></div></Section>
    <p className="f-note">Le thème clair ou sombre suit celui de ton iPhone.</p></Ecran>;
}
export function HorsLigne() {
  const n = useNav();
  return <Ecran onglet="sante" titre="Santé" indice="Demander comment réactiver"><Avis ton="attention" icone="deconnecte" titre="Apple Santé n’est plus partagée" action="Ouvrir l’app Santé">Le coach garde ton planning, mais ne voit plus ton cœur ni ton sommeil depuis mardi.</Avis>
    <div className="f-vide"><Marque taille={88} /><h2>Ta courbe reprendra ici</h2><p>Réactive le partage, ou envoie une capture en attendant.</p><Bouton icone="photo" onClick={() => n.aller('capture')}>Envoyer une capture</Bouton></div></Ecran>;
}

/* ===== Premier lancement ===== */
export function Bienvenue() {
  const n = useNav();
  return <Ecran ciel pied={<><Bouton variante="principal" pleine onClick={() => n.aller('sources')}>Commencer</Bouton><Bouton variante="nu" pleine onClick={() => n.aller('aujourdhui')}>J’ai déjà un compte</Bouton></>}>
    <div className="f-affiche"><h1>Foulée</h1><p>Un coach IA qui lit tes courses et écoute comment tu te sens.</p>
      <svg viewBox="0 0 390 470" aria-hidden="true"><circle className="so" cx="262" cy="96" r="46" /><path className="c1" d="M0 250C70 250 120 160 190 160s110 60 200 50V470H0z" /><path className="c2" d="M0 330c90 0 150-90 236-90s110 40 154 40V470H0z" /><path className="c3" d="M0 420C80 420 130 300 220 300s120 80 170 80v90H0z" />
        {[0, 1, 2].map(i => <path key={i} className="co" d={`M${-20 + i * 26} 486C${70 + i * 22} ${470 - i * 4} ${150 + i * 14} ${334 - i * 2} ${226 + i * 7} ${318 + i * 3}`} />)}</svg></div></Ecran>;
}
const Q = ({ n: k, titre, sous, suite, children, texte = 'Continuer' }) => {
  const n = useNav(), p = [[0, 40], [60, 34], [120, 36], [180, 22], [240, 14], [300, 8]], a = p[k];
  return <Ecran retour droite={k > 0 && k < 5 && <Bouton variante="nu" onClick={() => n.aller(suite)}>Passer</Bouton>} pied={<Bouton variante="principal" pleine onClick={() => n.aller(suite)}>{texte}</Bouton>}>
    <svg className="f-prog" viewBox="-10 -4 330 54" role="img" aria-label={`Étape ${k} sur 5`}><path className="tout" d={C.lisse(p)} />{k > 0 && <path className="fait" d={C.lisse(p.slice(0, k + 1))} />}<circle cx={a[0]} cy={a[1]} r="7" /></svg>
    <h1 className="f-q">{titre}</h1>{sous && <p className="f-txt f-qs">{sous}</p>}{children}</Ecran>;
};
export function Sources() {
  return <Q n={0} titre="Tes données de course" sous="Le coach a besoin de ton historique pour partir du bon niveau." suite="q1">
    <div className="f-liste"><Ligne icone="sante" titre="Apple Santé" detail="Courses, cœur, sommeil et poids. C’est ce que le coach lit." droite={<span className="f-etat f-etat-r">Recommandé</span>} /><Ligne icone="chaussure" titre="Strava" detail="Tes activités s’affichent dans l’app. Strava interdit de les transmettre à une IA." droite={<span className="f-etat f-etat-n">Plus tard</span>} /><Ligne icone="photo" titre="Captures d’écran" detail="Pour une balance ou une montre qui ne se synchronise pas." droite={<span className="f-etat f-etat-n">Plus tard</span>} /></div>
    <p className="f-note">L’étape suivante ouvre la demande d’accès d’Apple. Tu choisis chaque donnée partagée.</p></Q>;
}
export function Q1() {
  const [o, setO] = React.useState(0), [d, setD] = React.useState('Semi');
  return <Q n={1} titre="Qu’est-ce qui te fait courir ?" suite="q2"><div className="f-pile">{[['objectif', 'Préparer une course', 'Une date, une distance'], ['donnees', 'Progresser', 'Plus vite ou plus loin, sans date'], ['aujourdhui', 'Garder le rythme', 'Courir régulièrement, rester en forme'], ['repos', 'Reprendre en douceur', 'Après une pause ou une blessure']].map(([i, t, s], k) => <Choix key={t} icone={i} titre={t} detail={s} actif={o === k} onClick={() => setO(k)} />)}</div>
    {o === 0 && <><h2 className="f-h2">Quelle distance ?</h2><Puces label="Distance" options={['5 km', '10 km', 'Semi', 'Marathon', 'Trail']} valeur={d} onChange={setD} /><div className="f-liste"><Ligne icone="planning" titre="Date" droite={<span className="f-val">11 avril 2027</span>} /><Ligne icone="duree" titre="Temps visé" droite={<span className="f-val">1 h 50</span>} /></div></>}</Q>;
}
export function Q2() {
  const [j, setJ] = React.useState([1, 2, 3, 5, 6]), [m, setM] = React.useState(50), [l, setL] = React.useState('Dimanche');
  return <Q n={2} titre="Quand peux-tu t’entraîner ?" sous={`${j.length} jours par semaine. Le coach garde toujours au moins un jour de repos.`} suite="q3">
    <div className="f-jours" role="group" aria-label="Jours">{['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map((x, i) => <button type="button" key={x} aria-pressed={j.includes(i)} onClick={() => setJ(j.includes(i) ? j.filter(y => y !== i) : [...j, i])}>{x}</button>)}</div>
    <div className="f-liste"><Ligne icone="duree" titre="En semaine" detail="Durée maximum" droite={<Compteur label="Durée" valeur={m} min={20} max={120} pas={5} unite="min" onChange={setM} />} /></div>
    <h2 className="f-h2">Ta sortie longue</h2><Puces label="Sortie longue" options={['Samedi', 'Dimanche', 'Peu importe']} valeur={l} onChange={setL} /></Q>;
}
export function Q3() {
  const [o, setO] = React.useState(1), [c, setC] = React.useState(80);
  return <Q n={3} titre="Comment veux-tu te sentir ?" sous="Tu pourras changer d’avis chaque dimanche." suite="q4"><div className="f-pile">{[[1, 'Frais', 'Finir chaque séance avec de la réserve'], [3, 'Régulier', 'Deux séances exigeantes, le reste facile'], [5, 'Poussé', 'Progresser vite, accepter la fatigue']].map(([p, t, s], k) => <Choix key={t} pente={p} titre={t} detail={s} actif={o === k} onClick={() => setO(k)} />)}</div>
    <h2 className="f-h2">La part de la course</h2><Curseur label="Part de course" valeur={c} onChange={setC} gauche="Course" droite="Renfo" /></Q>;
}
export function Q4() {
  const n = useNav(), eq = n.etat.equip, [l, setL] = React.useState('Maison');
  const lieu = v => { setL(v); n.maj({ equip: v === 'Salle de sport' ? SALLE_COMPLETE : v === 'Sans matériel' ? {} : { halteres: 12, banc: true, elastiques: true } }); };
  return <Q n={4} titre="Ta salle" sous="Dis-moi ce que tu as, je construis ta salle au fur et à mesure." suite="q5"><Puces label="Lieu" options={['Maison', 'Salle de sport', 'Sans matériel']} valeur={l} onChange={lieu} /><div className="f-scene"><Salle equip={eq} /></div><Inventaire equip={eq} onChange={e => n.maj({ equip: e })} /></Q>;
}
export function Q5() {
  const [b, setB] = React.useState(['Genou']), [nv, setNv] = React.useState('20 à 40 km');
  return <Q n={5} titre="Et ton corps ?" sous="Pour démarrer au bon niveau et éviter ce qui fait mal." suite="pret" texte="Créer ma première semaine"><h2 className="f-h2">Tu cours par semaine</h2><Puces label="Volume" options={['Moins de 20 km', '20 à 40 km', 'Plus de 40 km']} valeur={nv} onChange={setNv} /><h2 className="f-h2">Blessure dans l’année</h2><Puces multiple label="Blessures" options={['Aucune', 'Genou', 'Mollet', 'Tendon', 'Hanche', 'Pied', 'Dos']} valeur={b} onChange={v => setB(v[v.length - 1] === 'Aucune' ? ['Aucune'] : v.filter(x => x !== 'Aucune'))} />
    {b.length > 0 && !b.includes('Aucune') && <Avis titre="C’est noté">Je commence avec moins de descente et un peu plus de renfo. Demande l’avis d’un professionnel si tu as encore mal.</Avis>}</Q>;
}
export function Pret() {
  const n = useNav();
  return <Ecran ciel pied={<><Bouton variante="principal" pleine onClick={() => n.aller('aujourdhui')}>C’est parti</Bouton><Bouton variante="nu" pleine onClick={() => n.aller('coach')}>Changer quelque chose</Bouton></>}><div className="f-hero"><h1>Ta première semaine est prête</h1><p>39 km en quatre courses et un renfo, d’après tes 8 dernières semaines.</p><C.Horizon passe={[44, 45.2, 44.6, 46.1, 47.8, 49.6, 49.1]} prevu={[52, 53, 54.5]} hauteur={130} /></div>
    <div className="f-sol"><div className="f-liste f-liste-s">{ordre.map(k => ({ ...D.SEANCES[k], fait: false, auj: false })).map(d => <C.LigneSeance key={d.id} {...d} jour={d.jour.slice(0, 3) + '.'} />)}</div><p className="f-note">Proposée par une IA. Tu peux déplacer ou alléger chaque séance.</p></div></Ecran>;
}

/* ===== Application ===== */
export const ECRANS = { bienvenue: Bienvenue, sources: Sources, q1: Q1, q2: Q2, q3: Q3, q4: Q4, q5: Q5, pret: Pret, aujourdhui: Aujourdhui, repos: Repos, planning: Planning, seance: Seance, renfo: Renfo, ressenti: RessentiEcran, bilan: Bilan, coach: Coach, sante: Sante, capture: Capture, donnees: Donnees, salle: MaSalle, reglages: Reglages, horsligne: HorsLigne };
import { VARIANTES } from './variantes.jsx';
export function App({ depart = 'aujourdhui', id, theme = 'light', fixe, etat: e0, prop = 'a', ecoute }) {
  const [pile, setPile] = React.useState([[depart, id]]), [etat, setEtat] = React.useState({ equip: { halteres: 12, banc: true, elastiques: true }, ...e0 }), ref = React.useRef();
  const [k, p] = pile[pile.length - 1], E = (VARIANTES[prop] || {})[k] || ECRANS[k] || Aujourdhui, tabs = B.ONGLETS.map(o => o[0]);
  React.useEffect(() => { const c = ref.current && ref.current.querySelector('.f-corps'); if (c) c.scrollTop = 0; }, [k, p]);
  const nav = { etat, maj: x => setEtat(o => ({ ...o, ...x })), aller: ecoute || ((x, y) => setPile(o => tabs.includes(x) ? [[x, y]] : [...o, [x, y]])), retour: () => setPile(o => o.length > 1 ? o.slice(0, -1) : [['aujourdhui']]) };
  return <B.Nav.Provider value={nav}><div ref={ref}><B.Telephone theme={theme} fixe={fixe} prop={prop}><E key={k + (p || '')} id={p} /></B.Telephone></div></B.Nav.Provider>;
}
/* Planche de validation : la même page en clair et en sombre */
export function Planche(p) { return <div className="f-planche"><App {...p} theme="light" /><App {...p} theme="dark" /></div>; }
export function Prototype() {
  const [t, setT] = React.useState('light'), [d, setD] = React.useState('bienvenue');
  return <div className="f-proto"><div className="f-proto-c"><h2>Essaie l’app</h2><p>Touche les boutons dans le téléphone. Les données sont un exemple.</p><Segment label="Thème" options={[['light', 'Clair'], ['dark', 'Sombre']]} valeur={t} onChange={setT} /><Segment label="Départ" options={[['bienvenue', 'Premier lancement'], ['aujourdhui', 'Usage quotidien']]} valeur={d} onChange={setD} /></div><App key={d} depart={d} theme={t} fixe /></div>;
}
