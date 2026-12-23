import { describe, expect, it } from 'vitest';
import { calculerAllures, estimerSeuil, seuilDepuis, zoneDe } from '../src/logique/allures';
import { courbeForme, reference } from '../src/logique/charge';
import { ecart, estDate, jourSemaine, lundi, periode, plus } from '../src/logique/dates';
import { possibles } from '../src/logique/exercices';
import { avecRegles, creerSeance, genererSemaine, INTENSES, verifierSemaine, type Contexte } from '../src/logique/moteur';
import { associer, genesActives } from '../src/logique/suivi';
import type { Course, Profil, Sensation, Souvenir } from '../src/logique/types';
const profil: Profil = { objectif: 'course', distance: 'Semi', dateCourse: '2027-04-11', tempsVise: 6600, jours: [1, 2, 3, 5, 6], minutesMax: 50, jourLong: 6, sensation: 'regulier', partCourse: 80, equip: { halteres: 12, banc: true }, lieu: 'Maison', volume: '20a40', blessures: [] };
const ctx = (o: Partial<Contexte> = {}): Contexte => ({ profil, seuil: 305, volumeRef: 34, longueRef: 12, genes: [], souvenirs: [], sensation: 'regulier', numero: 0, ...o });
const L = '2027-01-11';
const pompes: Souvenir = { id: 'm1', creeLe: '2027-01-10T10:00:00Z', type: 'regle', texte: 'Pompes à chaque séance', regle: { nom: 'Pompes', series: 3, reps: 10, quand: 'toutes' } };
describe('dates', () => {
  it('semaine du lundi au dimanche, changements d’heure compris', () => { expect(jourSemaine(L)).toBe(0); expect(lundi('2027-01-17')).toBe(L); expect(plus('2027-03-27', 1)).toBe('2027-03-28'); expect(ecart('2027-03-27', '2027-03-29')).toBe(2); expect(periode('2027-01-25')).toBe('25 au 31 janvier'); expect(periode('2027-01-27')).toContain('janvier au 2 février'); expect(estDate('2027-02-30')).toBe(false); });
});
describe('allures', () => {
  it('10 km en 50:25 donne un seuil vers 5:05', () => { expect(Math.round(seuilDepuis(10, 3025))).toBeGreaterThan(300); expect(Math.round(seuilDepuis(10, 3025))).toBeLessThan(310); const a = calculerAllures(305); expect(a.facile[0]).toBeGreaterThan(a.seuil[1]); expect(a.vite[1]).toBeLessThan(a.seuil[0]); });
  it('sans historique, estimation prudente', () => expect(estimerSeuil({ volume: 'moins20' }, []).origine).toBe('estime'));
  it('zones', () => { expect(zoneDe(138, 185)).toBe(2); expect(zoneDe(183, 185)).toBe(5); });
});
describe('semaine générée', () => {
  for (const sensation of ['frais', 'regulier', 'pousse'] as Sensation[]) for (const jours of [[6], [1, 6], [1, 3, 6], [1, 2, 3, 5, 6], [0, 1, 2, 3, 4, 5, 6]]) for (const partCourse of [50, 80, 100]) for (const numero of [0, 1, 3]) it(`${sensation}, ${jours.length} jours, ${partCourse} %, semaine ${numero}`, () => {
    const c = ctx({ sensation, numero, profil: { ...profil, jours, partCourse } }), s = genererSemaine(L, c);
    expect(s.map(x => x.date)).toEqual(Array.from({ length: 7 }, (_, i) => plus(L, i)));
    s.forEach(x => { if (x.type !== 'repos') expect(jours).toContain(jourSemaine(x.date)); expect(Number.isFinite(x.min) && Number.isFinite(x.km)).toBe(true); if (jourSemaine(x.date) < 5) expect(x.min).toBeLessThanOrEqual(52); });
    expect(s.some(x => x.type === 'repos')).toBe(true);
    expect(verifierSemaine(s, c).corrections).toEqual([]);
  });
  it('une gêne supprime les séances dures et baisse le volume', () => { const s = genererSemaine(L, ctx({ genes: ['Genou'] })), n = genererSemaine(L, ctx()); expect(s.some(x => INTENSES.includes(x.type))).toBe(false); expect(s.reduce((t, x) => t + x.km, 0)).toBeLessThan(n.reduce((t, x) => t + x.km, 0)); });
  it('la semaine de la course finit par la course', () => { const s = genererSemaine('2027-04-05', ctx()); expect(s[6].titre).toBe('Course : Semi'); expect(s[5].type).toBe('repos'); });
});
describe('garde-fous sur un planning venu de l’IA', () => {
  it('casse les enchaînements dangereux', () => { const c = ctx(), s = Array.from({ length: 7 }, (_, i) => creerSeance(plus(L, i), i % 2 ? 'fractionne' : 'seuil', 90, c)); const r = verifierSemaine(s, c); const d = r.seances.map(x => INTENSES.includes(x.type)); expect(d.filter(Boolean).length).toBeLessThanOrEqual(2); expect(d.some((x, i) => x && d[i + 1])).toBe(false); expect(r.seances.some(x => x.type === 'repos')).toBe(true); expect(r.corrections.length).toBeGreaterThan(0); });
  it('limite la hausse de volume', () => { const c = ctx({ volumeRef: 20 }), s = [0, 1, 2, 3, 4].map(i => creerSeance(plus(L, i), 'facile', 80, c)); expect(verifierSemaine(s, c).seances.reduce((t, x) => t + x.km, 0)).toBeLessThanOrEqual(23.6); });
  it('ne touche pas aux séances déjà faites', () => { const c = ctx({ genes: ['Genou'] }), s = [{ ...creerSeance(L, 'seuil', 50, c), statut: 'faite' as const }]; expect(verifierSemaine(s, c).seances[0].type).toBe('seuil'); });
  it('résiste à des blocs absurdes', () => { const s = creerSeance(L, 'fractionne', 9999, ctx(), { blocs: { fois: 500, min: 900, recup: 90 } }); expect(s.min).toBeLessThan(900); expect(Number.isFinite(s.km)).toBe(true); });
});
describe('mémoire', () => {
  it('« des pompes à chaque séance » s’applique partout sauf au repos, sans doublon', () => { const s = genererSemaine(L, ctx({ souvenirs: [pompes] })); s.forEach(x => expect(x.exercices.filter(e => e.nom === 'Pompes').length).toBe(x.type === 'repos' ? 0 : 1)); const deux = avecRegles(avecRegles(s[1], [pompes]), [pompes]); expect(deux.exercices.filter(e => e.nom === 'Pompes').length).toBe(1); expect(avecRegles(s[1], []).exercices.some(e => e.nom === 'Pompes')).toBe(false); });
  it('« travailler les pectoraux » change le renfo', () => { const s = genererSemaine(L, ctx({ souvenirs: [{ id: 'm2', creeLe: '', type: 'muscle', texte: '', muscle: 'pectoraux' }] })).find(x => x.type === 'renfo')!; expect(s.titre).toBe('Renfo pectoraux'); expect(s.exercices.filter(e => e.muscle === 'pectoraux').length).toBeGreaterThanOrEqual(2); });
  it('le renfo respecte le matériel', () => { expect(possibles({}).every(x => !x.besoin)).toBe(true); const s = genererSemaine(L, ctx({ profil: { ...profil, equip: {} } })).find(x => x.type === 'renfo')!; expect(s.exercices.every(e => !e.materiel)).toBe(true); });
  it('une gêne s’efface après un ressenti sans gêne', () => { const d: Souvenir = { id: 'd', creeLe: '2027-01-12T08:00:00Z', type: 'douleur', texte: '', zone: 'Genou' }; expect(genesActives([], [d], '2027-01-14')).toEqual(['Genou']); expect(genesActives([{ id: 'r', date: '2027-01-14', effort: 2, jambes: '', genes: ['Aucune'], mot: '' }], [d], '2027-01-14')).toEqual([]); expect(genesActives([], [d], '2027-01-25')).toEqual([]); });
});
describe('suivi', () => {
  const run = (d: string, km = 7, id = d): Course => ({ id, debut: `${d}T08:00:00`, km, min: km * 6, source: 'Montre' });
  it('relie la course du jour, une seule fois', () => { const s = genererSemaine(L, ctx()), r = associer(s, [run('2027-01-12')], L); expect(r.seances[1].statut).toBe('faite'); expect(r.nouvelles.length).toBe(1); expect(associer(r.seances, [run('2027-01-12')], L).nouvelles).toEqual([]); });
  it('une course un jour de repos devient une course libre', () => { const r = associer(genererSemaine(L, ctx()), [run('2027-01-11', 5)], L); expect(r.seances.find(x => x.date === L)!.titre).toBe('Course libre'); expect(r.seances.length).toBe(7); });
  it('forme : monte avec l’entraînement, reste finie sans données', () => { const c = Array.from({ length: 40 }, (_, i) => run(plus(L, -i * 2), 8)); const p = courbeForme(c, [], [], L); expect(p[56].date).toBe(L); expect(p[56].forme).toBeGreaterThan(p[0].forme * .9); expect(courbeForme([], [], [], L).every(x => x.forme === 0)).toBe(true); expect(reference(c, L).volume).toBeGreaterThan(20); });
});
