import { describe, expect, it } from 'vitest';
import { calculerAllures, estimerSeuil, seuilDepuis, zoneDe } from '../src/logique/allures';
import { courbeForme, reference } from '../src/logique/charge';
import { ecart, estDate, jourSemaine, lundi, periode, plus } from '../src/logique/dates';
import { possibles } from '../src/logique/exercices';
import { alleger, alluresDe, aRelire, avecRegles, creerSeance, reglerAllures, seanceDe, type Contexte, type SeanceIA } from '../src/logique/moteur';
import { lireAllure } from '../src/logique/format';
import { associer, genesActives } from '../src/logique/suivi';
import type { Course, Profil, Souvenir, TypeSeance } from '../src/logique/types';
const profil: Profil = { objectif: 'course', distance: 'Semi', dateCourse: '2027-04-11', tempsVise: 6600, jours: [1, 2, 3, 5, 6], minutesMax: 50, jourLong: 6, sensation: 'regulier', partCourse: 80, equip: { halteres: 12, banc: true }, lieu: 'Maison', volume: '20a40', blessures: [] };
const ctx = (o: Partial<Contexte> = {}): Contexte => ({ profil, seuil: 305, volumeRef: 34, genes: [], souvenirs: [], numero: 0, ...o });
const L = '2027-01-11';
/** Une semaine comme l'IA l'écrit, sans le détail des séances. */
const semaine = (c: Contexte, types: TypeSeance[] = ['repos', 'facile', 'seuil', 'renfo', 'repos', 'facile', 'longue'], min = 45) => types.map((type, i) => seanceDe({ date: plus(L, i), type, minutes: type === 'longue' ? 80 : min }, c));
const pompes: Souvenir = { id: 'm1', creeLe: '2027-01-10T10:00:00Z', type: 'regle', texte: 'Pompes à chaque séance', regle: { nom: 'Pompes', series: 3, reps: 10, quand: 'toutes' } };
describe('dates', () => {
  it('semaine du lundi au dimanche, changements d’heure compris', () => { expect(jourSemaine(L)).toBe(0); expect(lundi('2027-01-17')).toBe(L); expect(plus('2027-03-27', 1)).toBe('2027-03-28'); expect(ecart('2027-03-27', '2027-03-29')).toBe(2); expect(periode('2027-01-25')).toBe('25 au 31 janvier'); expect(periode('2027-01-27')).toContain('janvier au 2 février'); expect(estDate('2027-02-30')).toBe(false); });
});
describe('allures', () => {
  it('10 km en 50:25 donne un seuil vers 5:05', () => { expect(Math.round(seuilDepuis(10, 3025))).toBeGreaterThan(300); expect(Math.round(seuilDepuis(10, 3025))).toBeLessThan(310); const a = calculerAllures(305); expect(a.facile[0]).toBeGreaterThan(a.seuil[1]); expect(a.vite[1]).toBeLessThan(a.seuil[0]); });
  it('sans historique, estimation prudente', () => expect(estimerSeuil({ volume: 'moins20' }, []).origine).toBe('estime'));
  it('zones', () => { expect(zoneDe(138, 185)).toBe(2); expect(zoneDe(183, 185)).toBe(5); });
});
describe('séance écrite par l’IA', () => {
  const x: SeanceIA = { date: plus(L, 2), type: 'seuil', titre: 'Pyramide au seuil', minutes: 55, raison: 'Tu tiens déjà 4:50 sur 10 km.', etapes: [{ nom: 'Échauffement', intensite: 'facile', minutes: 15 }, { nom: 'Montée', intensite: 'seuil', minutes: 6, repetitions: 3, recup_minutes: 2, allure_rapide: '4:45', allure_lente: '4:55' }, { nom: 'Retour', intensite: 'recup', minutes: 10 }], exercices: [{ nom: 'Gainage', series: 3, secondes: 40 }] };
  it('garde son contenu tel quel', () => { const s = seanceDe(x, ctx()); expect(s).toMatchObject({ titre: 'Pyramide au seuil', pourquoi: 'Tu tiens déjà 4:50 sur 10 km.', min: 47, statut: 'prevue' }); expect(s.etapes[1]).toMatchObject({ fois: 3, min: 6, recup: 2, zone: 4, allure: [285, 295] }); expect(s.etapes[0].allure).toEqual(calculerAllures(305).facile); expect(s.exercices[0]).toMatchObject({ nom: 'Gainage', series: 3, secondes: 40 }); expect(s.km).toBeGreaterThan(7); });
  it('garde un exercice inconnu du catalogue', () => expect(seanceDe({ date: L, type: 'renfo', minutes: 30, exercices: [{ nom: 'Pompes diamant', series: 4, repetitions: 8, charge: '5 kg', muscle: 'pectoraux' }] }, ctx()).exercices).toMatchObject([{ nom: 'Pompes diamant', series: 4, reps: 8, charge: '5 kg', muscle: 'pectoraux' }]));
  it('complète une séance donnée sans détail', () => { expect(seanceDe({ date: L, type: 'facile', minutes: 40 }, ctx()).etapes.length).toBe(3); expect(seanceDe({ date: L, type: 'renfo', minutes: 30 }, ctx()).exercices.length).toBeGreaterThan(2); });
  it('résiste à des valeurs illisibles', () => { const s = seanceDe({ date: L, type: 'fractionne', minutes: NaN, etapes: [{ nom: '', intensite: 'vite', minutes: 9999, repetitions: -3, allure_rapide: 'vite' }, { nom: 'x', intensite: 'inconnue' as never, minutes: 5 }, null as never] }, ctx()); expect(s.etapes.length).toBe(1); expect(Number.isFinite(s.min) && Number.isFinite(s.km)).toBe(true); });
  it('lit les allures', () => { expect(['5:30', '5’30', '5:30 /km', '5h30'].map(lireAllure)).toEqual([330, 330, 330, 330]); expect([undefined, '', '1:20', '25:00', 'lent'].map(lireAllure).every(v => v === undefined)).toBe(true); });
});
describe('relecture : l’app pose des questions, l’IA décide', () => {
  it('rien à dire sur une semaine équilibrée', () => expect(aRelire(semaine(ctx()), ctx())).toEqual([]));
  it('signale sans rien changer', () => { const c = ctx({ genes: ['Genou'], volumeRef: 20 }), s = semaine(c, ['seuil', 'fractionne', 'seuil', 'facile', 'facile', 'facile', 'longue'], 70), avant = JSON.stringify(s), q = aRelire(s, c).join(' '); for (const m of ['n’est pas disponible', 'maximum en semaine', 'gêne', 'se suivent', '3 séances dures', 'hausse', 'jour de repos']) expect(q).toContain(m); expect(JSON.stringify(s)).toBe(avant); });
});
describe('« 6:00, c’est trop lent »', () => {
  const plusVite: Souvenir = { id: 'a1', creeLe: '2027-01-12T08:00:00Z', type: 'preference', texte: '', allures: { facile: [320, 335] } };
  it('vaut pour les séances prévues et pour les suivantes', () => { const c = ctx({ souvenirs: [plusVite] }), s = seanceDe({ date: L, type: 'facile', minutes: 40 }, ctx()), n = reglerAllures(s, alluresDe(c), ['facile']); expect(n.etapes[1].allure).toEqual([320, 335]); expect(n.etapes[0].allure).toEqual(s.etapes[0].allure); expect(n.km).toBeGreaterThan(s.km); expect(seanceDe({ date: plus(L, 7), type: 'facile', minutes: 40 }, c).etapes[1].allure).toEqual([320, 335]); });
});
describe('alléger', () => { it('raccourcit et garde le contenu de l’IA', () => { const s = creerSeance(L, 'seuil', 46, ctx()), n = alleger(s, alluresDe(ctx())); expect(n.min).toBeLessThan(s.min); expect(n.etapes[1].allure).toEqual(s.etapes[1].allure); expect(n.titre).toBe('Seuil 2\u00a0×\u00a08\u00a0min'); const r = seanceDe({ date: L, type: 'renfo', minutes: 40 }, ctx()); expect(alleger(r, alluresDe(ctx())).exercices.length).toBe(r.exercices.length); }); });
describe('mémoire', () => {
  it('« des pompes à chaque séance » s’applique partout sauf au repos, sans doublon', () => { const s = semaine(ctx({ souvenirs: [pompes] })); s.forEach(x => expect(x.exercices.filter(e => e.nom === 'Pompes').length).toBe(x.type === 'repos' ? 0 : 1)); const deux = avecRegles(avecRegles(s[1], [pompes]), [pompes]); expect(deux.exercices.filter(e => e.nom === 'Pompes').length).toBe(1); expect(avecRegles(s[1], []).exercices.some(e => e.nom === 'Pompes')).toBe(false); });
  it('« travailler les pectoraux » change le renfo', () => { const s = semaine(ctx({ souvenirs: [{ id: 'm2', creeLe: '', type: 'muscle', texte: '', muscle: 'pectoraux' }] })).find(x => x.type === 'renfo')!; expect(s.titre).toBe('Renfo pectoraux'); expect(s.exercices.filter(e => e.muscle === 'pectoraux').length).toBeGreaterThanOrEqual(2); });
  it('le renfo respecte le matériel', () => { expect(possibles({}).every(x => !x.besoin)).toBe(true); const s = semaine(ctx({ profil: { ...profil, equip: {} } })).find(x => x.type === 'renfo')!; expect(s.exercices.every(e => !e.materiel)).toBe(true); });
  it('une gêne s’efface après un ressenti sans gêne', () => { const d: Souvenir = { id: 'd', creeLe: '2027-01-12T08:00:00Z', type: 'douleur', texte: '', zone: 'Genou' }; expect(genesActives([], [d], '2027-01-14')).toEqual(['Genou']); expect(genesActives([{ id: 'r', date: '2027-01-14', effort: 2, jambes: '', genes: ['Aucune'], mot: '' }], [d], '2027-01-14')).toEqual([]); expect(genesActives([], [d], '2027-01-25')).toEqual([]); });
});
describe('suivi', () => {
  const run = (d: string, km = 7, id = d): Course => ({ id, debut: `${d}T08:00:00`, km, min: km * 6, source: 'Montre' });
  it('relie la course du jour, une seule fois', () => { const s = semaine(ctx()), r = associer(s, [run('2027-01-12')], L); expect(r.seances[1].statut).toBe('faite'); expect(r.nouvelles.length).toBe(1); expect(associer(r.seances, [run('2027-01-12')], L).nouvelles).toEqual([]); });
  it('une course un jour de repos devient une course libre', () => { const r = associer(semaine(ctx()), [run('2027-01-11', 5)], L); expect(r.seances.find(x => x.date === L)!.titre).toBe('Course libre'); expect(r.seances.length).toBe(7); });
  it('forme : monte avec l’entraînement, reste finie sans données', () => { const c = Array.from({ length: 40 }, (_, i) => run(plus(L, -i * 2), 8)); const p = courbeForme(c, [], [], L); expect(p[56].date).toBe(L); expect(p[56].forme).toBeGreaterThan(p[0].forme * .9); expect(courbeForme([], [], [], L).every(x => x.forme === 0)).toBe(true); expect(reference(c, L).volume).toBeGreaterThan(20); });
});
