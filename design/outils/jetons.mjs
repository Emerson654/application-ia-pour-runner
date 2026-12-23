import fs from 'fs';
const c = (name, light, dark, usage) => ({ name, value: { light, dark }, usage });
export const T = { name: 'Foulée', version: 1,
 color: { themes: [{ id: 'light', name: 'Clair' }, { id: 'dark', name: 'Sombre' }], tokens: [
  c('fond', '#FFFFFF', '#0B141B', 'Fond de tous les écrans. Le sol sous l’horizon.'),
  c('surface', '#F5F3EF', '#16232D', 'Listes groupées, cartes et champs posés sur fond.'),
  c('surface-haute', '#FFFFFF', '#223440', 'Segment choisi, pastille ou bouton posé sur surface.'),
  c('ciel', '#BFE1F6', '#1C4766', 'Haut du ciel : écrans du jour, de séance et d’accueil. Une seule zone de ciel par écran.'),
  c('ciel-clair', '#E6F3FB', '#143142', 'Bas du ciel, près de l’horizon. Bulle de l’utilisateur.'),
  c('encre', '#12212E', '#EEF4F7', 'Titres, texte et chiffres sur fond, surface, surface-haute, ciel et ciel-clair.'),
  c('encre-douce', '#4B5964', '#A9B8C2', 'Texte secondaire et axes sur fond, surface, ciel et ciel-clair.'),
  c('trait', '#E2DFD8', '#2A3B47', 'Filet entre deux lignes d’une liste. Décoratif, jamais seul pour délimiter un contrôle.'),
  c('trait-fort', '#6E7981', '#8597A6', 'Bord de contrôle et icône inactive sur fond et surface (3:1).'),
  c('piste', '#C93621', '#FF7E66', 'La couleur de la piste : action principale, point du jour, courbe. Texte de lien sur fond et surface.'),
  c('sur-piste', '#FFFFFF', '#2A0B05', 'Texte et icône posés sur piste.'),
  c('piste-douce', '#FBE3DD', '#43231F', 'Fond d’un choix sélectionné et halo du point du jour. Texte en encre dessus.'),
  c('bien', '#1F7A4D', '#6FCB98', 'Séance faite, valeur confirmée. Toujours avec la coche.'),
  c('actif', '#2B9A57', '#30A862', 'Interrupteur allumé.'),
  c('attention', '#8A5A00', '#E8B45A', 'Gêne, source coupée. Toujours avec une icône et un titre.'),
  c('attention-douce', '#FBEFD6', '#3A2E17', 'Fond d’un avis attention.'),
  c('s-facile', '#3A8CC7', '#4F9FD9', 'Séance d’endurance. Toujours avec son icône.'),
  c('s-seuil', '#C98500', '#C98F1A', 'Séance au seuil. Toujours avec son icône.'),
  c('s-renfo', '#7A4FA0', '#9B6BC9', 'Renforcement. Toujours avec son icône.'),
  c('s-fractionne', '#D63F2A', '#EE5F47', 'Fractionné. Toujours avec son icône.'),
  c('s-longue', '#1E5FA8', '#3E74D0', 'Sortie longue. Toujours avec son icône.'),
  c('zone-1', '#F4CDC3', '#5E3029', 'Zone 1, très facile. L’intensité monte avec la densité de piste.'),
  c('zone-2', '#EDA593', '#8C4234', 'Zone 2, endurance.'),
  c('zone-3', '#E07A64', '#BD5743', 'Zone 3, modéré.'),
  c('zone-4', '#C93621', '#FF7E66', 'Zone 4, seuil.'),
  c('zone-5', '#86200F', '#FFC4B6', 'Zone 5, maximal.'),
  c('verre', 'rgba(255,255,255,0.72)', 'rgba(28,43,54,0.72)', 'Fond Liquid Glass des barres flottantes. Navigation seulement, jamais le contenu.'),
  c('verre-bord', 'rgba(18,33,46,0.1)', 'rgba(255,255,255,0.14)', 'Bord fin des barres flottantes.'),
  c('salle-mur', '#E3ECF0', '#2A4252', 'Salle : murs.'), c('salle-sol', '#E9DCC8', '#54483C', 'Salle : plancher.'),
  c('salle-bois', '#D9A968', '#A97B45', 'Salle : box en bois.'), c('salle-cadre', '#3D4F5C', '#8296A4', 'Salle : structures en acier peint.'),
  c('salle-metal', '#BFC9CE', '#C6D2D9', 'Salle : barres et poignées.'), c('salle-caoutchouc', '#26343F', '#17232C', 'Salle : disques, haltères et tapis roulant.'),
  c('salle-toile', '#3A8CC7', '#4F9FD9', 'Salle : banc et ballon.'), c('salle-plante', '#4E9A5B', '#5DA96B', 'Salle : la plante, seul vert décoratif.')] },
 type: { fonts: [{ family: 'Funnel Display', file: 'fonts/FunnelDisplay-Variable.woff2', weight: '300 800' }],
  families: { titre: '"Funnel Display", -apple-system, system-ui, sans-serif', texte: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' },
  groups: [{ name: 'Titres et chiffres', family: 'titre', styles: [
    { name: 'grand-titre', fontSize: '34px', lineHeight: '38px', fontWeight: 600, letterSpacing: '-0.02em', sample: '45 minutes tranquilles', usage: 'Un seul par écran. Large Title d’iOS.' },
    { name: 'chiffre-xl', fontSize: '48px', lineHeight: '50px', fontWeight: 500, letterSpacing: '-0.02em', sample: '52 bpm', usage: 'La valeur vedette de Santé.' },
    { name: 'titre-1', fontSize: '28px', lineHeight: '32px', fontWeight: 600, letterSpacing: '-0.02em', sample: 'Comment c’était ?', usage: 'Titre de feuille et d’écran secondaire.' },
    { name: 'chiffre', fontSize: '24px', lineHeight: '28px', fontWeight: 600, letterSpacing: '-0.01em', sample: '7,4 km', usage: 'Distances, allures et durées.' },
    { name: 'titre-2', fontSize: '22px', lineHeight: '26px', fontWeight: 600, letterSpacing: '-0.015em', sample: 'Ta semaine', usage: 'Titre de section et de carte.' }] },
   { name: 'Texte, police du système', family: 'texte', styles: [
    { name: 'corps', fontSize: '17px', lineHeight: '22px', fontWeight: 400, sample: 'Tu dois pouvoir parler sans t’essouffler.', usage: 'Texte courant et boutons.' },
    { name: 'corps-fort', fontSize: '17px', lineHeight: '22px', fontWeight: 600, sample: 'Seuil 3 × 8 min', usage: 'Titre d’une ligne de liste.' },
    { name: 'detail', fontSize: '15px', lineHeight: '20px', fontWeight: 400, sample: '52 min, 9,3 km', usage: 'Seconde ligne et légendes.' },
    { name: 'note', fontSize: '13px', lineHeight: '18px', fontWeight: 400, sample: 'Apple Santé, à jour à 7 h 12', usage: 'Source, mention, axe de courbe.' },
    { name: 'onglet', fontSize: '11px', lineHeight: '13px', fontWeight: 500, sample: 'Planning', usage: 'Libellé d’onglet seulement.' }] }] },
 spacing: { note: 'Marge d’écran : 20 px. Entre deux sections : 36 px. L’air fait partie du design.', tokens: [['esp-1', 4, 'Entre une valeur et son unité.'], ['esp-2', 8, 'Entre deux puces.'], ['esp-3', 12, 'Entre une icône et son texte.'], ['esp-4', 16, 'Marge intérieure d’une carte ou d’une ligne.'], ['esp-5', 20, 'Marge d’écran, à gauche et à droite.'], ['esp-6', 24, 'Entre deux blocs liés.'], ['esp-8', 36, 'Entre deux sections.']].map(([name, v, usage]) => ({ name, value: v + 'px', usage })) },
 radius: { tokens: [['r-s', 10, 'Tuile de donnée, champ de saisie.'], ['r-m', 14, 'Boutons, segments.'], ['r-l', 22, 'Cartes, listes groupées, scène de la salle.'], ['r-feuille', 34, 'Haut d’une feuille modale et barre d’onglets.'], ['r-plein', 999, 'Puces, pastilles et barre du coach.']].map(([name, v, usage]) => ({ name, value: v + 'px', usage })) },
 shadow: { tokens: [{ name: 'flotte', value: { light: '0 8px 28px rgba(18,33,46,0.14)', dark: '0 8px 28px rgba(0,0,0,0.45)' }, usage: 'Barres flottantes uniquement. Les cartes n’ont pas d’ombre.' }] } };
export function css() {
  const L = [], th = T.color.themes.map(t => t.id), v = (t, m) => typeof t.value === 'string' ? t.value : t.value[m];
  L.push('/* Foulée, coach de course IA — generated from tokens.json */');
  for (const f of T.type.fonts) L.push(`@font-face { font-family: "${f.family}"; src: url("${f.file}") format("woff2"); font-weight: ${f.weight}; font-display: swap; }`);
  th.forEach((m, i) => L.push(`${i ? '' : ':root, '}[data-theme="${m}"] {\n${[...T.color.tokens, ...T.shadow.tokens].map(t => `  --${t.name}: ${v(t, m)};`).join('\n')}\n}`));
  L.push(`:root {\n${[...T.spacing.tokens, ...T.radius.tokens].map(t => `  --${t.name}: ${t.value};`).join('\n')}\n${Object.entries(T.type.families).map(([k, s]) => `  --font-${k}: ${s};`).join('\n')}\n}`);
  for (const g of T.type.groups) for (const s of g.styles) L.push(`.${s.name} { font-family: var(--font-${g.family}); font-size: ${s.fontSize}; line-height: ${s.lineHeight}; font-weight: ${s.fontWeight};${s.letterSpacing ? ` letter-spacing: ${s.letterSpacing};` : ''} }`);
  return L.join('\n') + '\n';
}
