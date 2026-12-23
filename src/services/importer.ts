import * as Documents from 'expo-document-picker';
import { File } from 'expo-file-system';
import { inflateSync } from 'fflate';
import { extraire, fusionner, lireActivites } from '@/logique/archive';
import { lire, maj } from './etat';
/** Importe l'archive Strava (ZIP entier ou activities.csv). Renvoie le nombre de courses ajoutées, ou null si annulé. */
export async function importerArchive(): Promise<{ courses: number; depuis: string; autres: number } | null> {
  const r = await Documents.getDocumentAsync({ type: ['application/zip', 'text/csv', 'text/comma-separated-values', 'public.comma-separated-values-text'], copyToCacheDirectory: true }); if (r.canceled) return null;
  const f = new File(r.assets[0].uri); let texte: string;
  try {
    if (/\.zip$/i.test(r.assets[0].name)) { const h = f.open(); try { const o = await extraire({ taille: h.size ?? f.size ?? 0, lire: (a, n) => { h.offset = a; return h.readBytes(n); } }, /(^|\/)activit[^/]*\.csv$/i, inflateSync); texte = new TextDecoder().decode(o); } finally { h.close(); } } else texte = await f.text();
  } finally { try { f.delete(); } catch { /* copie temporaire déjà effacée */ } }
  const i = lireActivites(texte); if (!i.courses.length) throw new Error('Je n’ai trouvé aucune course à pied dans ce fichier.');
  maj(e => ({ courses: fusionner(e.courses.filter(c => c.source !== 'Archive Strava'), i.courses), archiveLe: new Date().toISOString() }));
  return { courses: i.courses.length, depuis: lire().courses[lire().courses.length - 1].debut.slice(0, 10), autres: i.autres };
}
