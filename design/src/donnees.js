// Jeu d'exemple : une semaine type. À remplacer par les données réelles en production.
const e = (g, min, z) => ({ g, min, z });
const seuil = [e(0, 12, 2), e(1, 8, 4), e(1, 2, 1), e(1, 8, 4), e(1, 2, 1), e(1, 8, 4), e(2, 12, 2)];
const seuilCourt = [e(0, 12, 2), e(1, 8, 4), e(1, 3, 1), e(1, 8, 4), e(2, 12, 2)];
const frac = [e(0, 15, 2), ...Array.from({ length: 8 }, () => [e(1, 1.6, 5), e(1, 1.2, 1)]).flat(), e(2, 9.6, 2)];
export const SEANCES = {
  lun: { id: 'lun', jour: 'Lundi', num: 11, type: 'repos', titre: 'Repos', detail: 'Marche ou étirements si tu veux' },
  mar: { id: 'mar', jour: 'Mardi', num: 12, type: 'fractionne', titre: 'Fractionné 8 × 400 m', detail: '47 min, 8,2 km', fait: true, etapes: frac, min: '47', km: '8,2', allure: '4:00', fc: '165 à 178',
    pourquoi: 'Des efforts courts et rapides pour gagner en vitesse sans accumuler trop de fatigue.', pas: [['Échauffement', '15 min', 'Zone 2, 6:00 à 6:20 /km'], ['8 × 400 m', '1 min 36 chacun', 'Zone 5, 4:00 /km'], ['Récupération', '1 min 12 entre chaque', 'Trot très lent'], ['Retour au calme', '10 min', 'Zone 2, comme tu le sens']] },
  mer: { id: 'mer', jour: 'Mercredi', num: 13, type: 'renfo', titre: 'Renfo jambes et gainage', detail: '30 min, haltères et banc', fait: true },
  jeu: { id: 'jeu', jour: 'Jeudi', num: 14, type: 'facile', titre: 'Footing tranquille', detail: '45 min, 7,4 km', auj: true, etapes: [e(0, 5, 1), e(1, 35, 2), e(2, 5, 1)], min: '45', km: '7,4', allure: '6:05', fc: '124 à 142',
    pourquoi: 'Tu récupères du fractionné de mardi tout en gardant du volume. L’allure compte peu : reste à l’aise.', pas: [['Mise en route', '5 min', 'Zone 1, très lent'], ['Footing', '35 min', 'Zone 2, 6:00 à 6:10 /km'], ['Retour au calme', '5 min', 'Zone 1, puis marche']] },
  ven: { id: 'ven', jour: 'Vendredi', num: 15, type: 'repos', titre: 'Repos', detail: 'Dors bien, samedi est la grosse séance' },
  sam: { id: 'sam', jour: 'Samedi', num: 16, type: 'seuil', titre: 'Seuil 3 × 8 min', detail: '52 min, 9,3 km', etapes: seuil, min: '52', km: '9,3', allure: '5:00', fc: '161 à 173',
    pourquoi: 'C’est l’allure que tu peux tenir environ une heure. La travailler rend ton allure semi plus confortable.', pas: [['Échauffement', '12 min', 'Zone 2, 6:00 à 6:20 /km'], ['3 × 8 min', '24 min au total', 'Zone 4, 4:55 à 5:05 /km'], ['Récupération', '2 min entre chaque', 'Trot en zone 1'], ['Retour au calme', '12 min', 'Zone 2, sans regarder la montre']] },
  dim: { id: 'dim', jour: 'Dimanche', num: 17, type: 'longue', titre: 'Sortie longue', detail: '1 h 25, 14 km', etapes: [e(0, 10, 1), e(1, 60, 2), e(2, 15, 3)], min: '85', km: '14', allure: '6:04', fc: '124 à 150',
    pourquoi: 'Tu habitues ton corps à durer. Les 15 dernières minutes un peu plus vite apprennent à finir fatigué.', pas: [['Mise en route', '10 min', 'Zone 1'], ['Endurance', '1 h', 'Zone 2, 6:00 à 6:15 /km'], ['Fin active', '15 min', 'Zone 3, 5:35 à 5:45 /km']] },
};
export const SEUIL_COURT = { ...SEANCES.sam, titre: 'Seuil 2 × 8 min', detail: '43 min, 7,4 km', etapes: seuilCourt, min: '43', km: '7,4', pas: [SEANCES.sam.pas[0], ['2 × 8 min', '16 min au total', 'Zone 4, 4:55 à 5:05 /km'], ['Récupération', '3 min entre les deux', 'Trot en zone 1'], SEANCES.sam.pas[3]] };
export const FORME = [44, 45.2, 44.6, 46.1, 47.8, 49.6, 49.1, 52], FORME_PREVUE = [53, 54.5];
const sem = ['23 nov.', '30 nov.', '7 déc.', '14 déc.', '21 déc.', '28 déc.', '4 janv.', '11 janv.'];
export const VOLUME = [24, 26.5, 22, 29, 31, 27, 33.5, 36].map((v, i) => ({ l: ['16 nov.', '23 nov.', '30 nov.', '7 déc.', '14 déc.', '21 déc.', '28 déc.', '4 janv.'][i], c: ['16/11', '23/11', '30/11', '7/12', '14/12', '21/12', '28/12', '4/01'][i], v }));
export const ALLURE = [6.42, 6.38, 6.4, 6.3, 6.27, 6.22, 6.18, 6.08].map((v, i) => ({ l: sem[i], v }));
export const CHARGE = FORME.map((v, i) => ({ l: sem[i], v })), FATIGUE = [46, 49, 41, 52, 55, 58, 47, 56].map((v, i) => ({ l: sem[i], v }));
export const CYCLE = [[39, 'Base'], [42, 'Base'], [44, 'Base'], [36, 'Récup'], [45, 'Développement'], [48, 'Développement'], [50, 'Développement'], [40, 'Récup'], [50, 'Spécifique'], [52, 'Spécifique'], [46, 'Spécifique'], [34, 'Affûtage'], [30, 'Course']].map(([v, p], i) => ({ l: `Semaine ${i + 1}`, c: 'S' + (i + 1), v, p, prevu: i > 0, actif: i === 0 }));
const j30 = (f) => Array.from({ length: 30 }, (_, i) => { const d = 16 + i; return { l: d > 31 ? `${d - 31} janv.` : `${d} déc.`, v: f(i) }; });
const b = (i, k) => Math.sin(i * .62 + k) * .75 + Math.sin(i * .27 + k * 2) * .6;
export const SANTE = {
  repos: { nom: 'Fréquence au repos', court: 'Cœur au repos', icone: 'sante', unite: 'bpm', data: j30(i => i === 29 ? 52 : Math.round((54 - i * .06 + b(i, 1)) * 10) / 10), bande: [50, 57], phrase: 'Stable et dans ta zone habituelle.' },
  vfc: { nom: 'Variabilité cardiaque', court: 'Variabilité', icone: 'donnees', unite: 'ms', data: j30(i => i === 29 ? 61 : Math.round((57 + i * .1 + b(i, 3) * 3) * 10) / 10), bande: [50, 66], phrase: 'Un peu au-dessus de ta moyenne : tu récupères bien.' },
  sommeil: { nom: 'Sommeil', court: 'Sommeil', icone: 'sommeil', unite: 'h', data: j30(i => i === 29 ? 7.4 : Math.round((7.1 + b(i, 5) * .5) * 10) / 10), bande: [6.5, 8], phrase: '7 h 24 cette nuit. Trois nuits de suite au-dessus de 7 h.', affiche: '7 h 24' },
  poids: { nom: 'Poids', court: 'Poids', icone: 'poids', unite: 'kg', data: j30(i => i === 29 ? 68.4 : Math.round((69.1 - i * .02 + b(i, 7) * .2) * 10) / 10), bande: [67.5, 69.5], phrase: 'Stable depuis un mois.' },
  vo2: { nom: 'VO₂ max estimée', court: 'VO₂ max', icone: 'allure', unite: '', data: j30(i => Math.round((46 + i * .035) * 10) / 10), bande: [44, 48], phrase: 'En légère hausse, estimée par ta montre.' },
};
export const RENFO = [['Squat gobelet', '3 × 10', '12 kg', 'halteres'], ['Soulevé de terre roumain', '3 × 10', '2 × 12 kg', 'halteres'], ['Fentes bulgares', '3 × 8 par jambe', '2 × 8 kg', 'banc'], ['Mollets debout', '3 × 15', '2 × 12 kg', 'halteres'], ['Gainage', '3 × 40 s', 'au sol', 'mat']];
