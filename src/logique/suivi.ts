import { cle, plus } from './dates';
import { estCourse } from './moteur';
import { ident } from './format';
import type { Course, Ressenti, Seance, Souvenir } from './types';
/** Relie chaque course reçue à la séance prévue le même jour. Une course en plus devient une « course libre ». */
export function associer(seances: Seance[], courses: Course[], depuis: string): { seances: Seance[]; nouvelles: string[] } {
  const s = [...seances], nouvelles: string[] = [], prises = new Set(s.map(x => x.courseId).filter(Boolean));
  for (const c of [...courses].sort((a, b) => b.km - a.km)) {
    const d = cle(new Date(c.debut)); if (d < depuis || prises.has(c.id) || c.km < 1) continue;
    // Une séance déjà cochée à la main n'est pas comptée deux fois.
    let i = s.findIndex(x => x.date === d && estCourse(x.type) && x.statut === 'prevue'); if (i < 0) i = s.findIndex(x => x.date === d && estCourse(x.type) && x.statut !== 'prevue' && !x.courseId);
    if (i >= 0) { s[i] = { ...s[i], statut: 'faite', courseId: c.id }; nouvelles.push(s[i].id); }
    else { const id = ident('s'), r = s.findIndex(x => x.date === d && x.type === 'repos'); const libre: Seance = { id, date: d, type: 'facile', titre: 'Course libre', pourquoi: 'Une course en plus du planning.', etapes: [], exercices: [], min: Math.round(c.min), km: Math.round(c.km * 10) / 10, statut: 'faite', courseId: c.id, libre: true }; if (r >= 0) s.splice(r, 1, libre); else s.push(libre); nouvelles.push(id); }
    prises.add(c.id);
  }
  return { seances: s.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0), nouvelles };
}
/** Gênes encore actives : signalées ces 7 derniers jours et pas démenties par un ressenti plus récent. */
export function genesActives(ressentis: Ressenti[], souvenirs: Souvenir[], auj: string): string[] {
  const d = plus(auj, -7), r = ressentis.filter(x => x.date >= d).sort((a, b) => a.date < b.date ? 1 : -1), z = new Set<string>();
  const dernier = r[0]; if (dernier) dernier.genes.filter(g => g !== 'Aucune').forEach(g => z.add(g));
  souvenirs.filter(s => s.type === 'douleur' && s.zone && s.creeLe.slice(0, 10) >= d && !(dernier && dernier.date > s.creeLe.slice(0, 10) && !dernier.genes.includes(s.zone))).forEach(s => z.add(s.zone!));
  return [...z];
}
