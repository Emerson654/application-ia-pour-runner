import * as Documents from 'expo-document-picker';
import { File } from 'expo-file-system';
import { gunzipSync, inflateSync } from 'fflate';
import { fusionner, lireActivites, ouvrirZip, type Zip } from '@/logique/archive';
import { analyser, lireFit, lireXml } from '@/logique/traces';
import type { Course } from '@/logique/types';
import { fcMax, lire, maj, rapprocher } from './etat';
export interface Resultat { courses: number; depuis: string; autres: number; detaillees: number }
/** Reconnaît un ZIP à ses deux premiers octets : le nom du fichier peut avoir perdu son extension. */
async function ouvrirSiZip(f: File) { const h = f.open(), t = await h.readBytes(2); if (t[0] === 0x50 && t[1] === 0x4b) return h; h.close(); return null; }
const pause = () => new Promise<void>(f => setTimeout(f, 0));
/** Détaille une course à partir de son fichier : zones, temps au kilomètre, meilleurs temps. */
async function detailler(z: Zip, noms: Map<string, string>, c: Course, max: number): Promise<Course> {
  const n = noms.get(c.fichier!.replace(/^.*activities\//, '')); if (!n) return c; let b = await z.extraire(n), f = n.toLowerCase(); if (f.endsWith('.gz')) { b = gunzipSync(b); f = f.slice(0, -3); }
  const m = f.endsWith('.fit') ? lireFit(b) : /\.(gpx|tcx)$/.test(f) ? lireXml(new TextDecoder().decode(b)) : []; return { ...c, ...analyser(m, max) };
}
/**
 * Importe l'archive Strava : ZIP entier (toutes les stats) ou activities.csv (résumé seulement).
 * Renvoie null si la personne annule.
 */
export async function importerArchive(progres?: (fait: number, total: number) => void): Promise<Resultat | null> {
  const r = await Documents.getDocumentAsync({ type: ['application/zip', 'text/csv', 'text/comma-separated-values'], copyToCacheDirectory: true }); if (r.canceled) return null;
  const f = new File(r.assets[0].uri), h = await ouvrirSiZip(f);
  try {
    let z: Zip | null = null, texte: string;
    if (h) { z = await ouvrirZip({ taille: h.size ?? f.size ?? 0, lire: (a, n) => { h.offset = a; return h.readBytes(n); } }, inflateSync); const csv = z.noms.find(n => /(^|\/)activit[^/]*\.csv$/i.test(n)); if (!csv) throw new Error('activities.csv est introuvable dans cette archive.'); texte = new TextDecoder().decode(await z.extraire(csv)); } else texte = await f.text();
    const i = lireActivites(texte); if (!i.courses.length) throw new Error('Je n’ai trouvé aucune course à pied dans ce fichier.');
    const poser = (l: Course[]) => maj(e => ({ courses: fusionner(e.courses.filter(c => c.source !== 'Archive Strava'), l) }));
    // Le résumé est utilisable tout de suite, les détails arrivent ensuite, des plus récents aux plus anciens.
    poser(i.courses); maj({ autres: i.autres, archiveLe: new Date().toISOString() }); let detaillees = 0;
    if (z) { const noms = new Map(z.noms.map(n => [n.replace(/^.*activities\//, ''), n])), l = [...i.courses], max = fcMax(); for (let k = 0; k < l.length; k++) { if (l[k].fichier) try { const d = await detailler(z, noms, l[k], max); if (d !== l[k] && (d.splits || d.zones)) detaillees++; l[k] = d; } catch { /* fichier abîmé : le résumé suffit */ } if (k % 5 === 4) { progres?.(k + 1, l.length); await pause(); } if (k % 100 === 99) poser(l); } poser(l); }
    rapprocher(); return { courses: i.courses.length, depuis: lire().courses[lire().courses.length - 1].debut.slice(0, 10), autres: i.autres.length, detaillees };
  } finally { h?.close(); try { f.delete(); } catch { /* copie temporaire déjà effacée */ } }
}
