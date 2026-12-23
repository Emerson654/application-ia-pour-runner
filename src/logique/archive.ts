/** Lecture de l'archive que Strava remet à l'utilisateur (« Télécharger ou supprimer votre compte »). */
import type { Autre, Course } from './types';
/** CSV avec guillemets, virgules et retours à la ligne dans les champs. */
export function lireCsv(t: string): string[][] {
  const out: string[][] = []; let l: string[] = [], c = '', q = false; if (t.charCodeAt(0) === 0xfeff) t = t.slice(1);
  for (let i = 0; i < t.length; i++) { const x = t[i]; if (q) { if (x === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; } else if (x === '"') q = true; else if (x === ',') { l.push(c); c = ''; } else if (x === '\n') { l.push(c.replace(/\r$/, '')); out.push(l); l = []; c = ''; } else c += x; }
  if (c || l.length) { l.push(c); out.push(l); } return out.filter(r => r.length > 1);
}
const nu = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’']/g, ' ').trim();
const MOIS = [['jan'], ['feb', 'fev'], ['mar'], ['apr', 'avr'], ['may', 'mai'], ['jun', 'juin'], ['jul', 'juil'], ['aug', 'aou'], ['sep'], ['oct'], ['nov'], ['dec']];
/** « Jan 14, 2027, 7:30:12 AM », « 14 janv. 2027, 07:30:12 » ou « 2027-01-14 07:30:12 ». Heures UTC. */
export function lireDate(s: string): Date | null {
  const t = nu(s), h = /(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(am|pm)?/.exec(t); let hh = h ? +h[1] : 12; if (h?.[4] === 'pm' && hh < 12) hh += 12; if (h?.[4] === 'am' && hh === 12) hh = 0;
  const iso = /(\d{4})-(\d{2})-(\d{2})/.exec(t); let a: number, m: number, j: number;
  if (iso) [a, m, j] = [+iso[1], +iso[2] - 1, +iso[3]];
  else { const y = /\b(20\d{2}|19\d{2})\b/.exec(t), n = /([a-z]{3,})/.exec(t.replace(/\b(am|pm|a|at|utc)\b/g, '')), d = /\b(\d{1,2})\b(?!:)/.exec(h ? t.replace(h[0], '') : t); if (!y || !n || !d) return null; m = MOIS.findIndex(x => x.some(p => n[1].startsWith(p))); if (m < 0) return null; a = +y[1]; j = +d[1]; }
  const r = new Date(Date.UTC(a, m, j, hh, h ? +h[2] : 0, h?.[3] ? +h[3] : 0)); return Number.isNaN(r.getTime()) ? null : r;
}
const nombre = (s?: string) => { if (!s) return undefined; const v = Number(s.replace(/[\s\u00a0\u202f]/g, '').replace(',', '.')); return Number.isFinite(v) ? v : undefined; };
const arrondi = (s?: string) => { const v = nombre(s); return v ? Math.round(v) : undefined; };
const COURSE = /^(run|trail run|virtual run|course a pied|course|trail|course virtuelle|course a pied virtuelle)$/;
export interface Import { courses: Course[]; autres: Autre[]; ignorees: number }
export function lireActivites(texte: string): Import {
  const [tete, ...lignes] = lireCsv(texte); if (!tete) throw new Error('Le fichier est vide.');
  const h = tete.map(nu), tous = (r: RegExp) => h.flatMap((x, i) => r.test(x) ? [i] : []);
  const un = (r: RegExp, pos: number) => tous(r)[0] ?? pos;
  const iId = un(/^(activity id|id de l activite|id d activite)$/, 0), iDate = un(/^(activity date|date de l activite)$/, 1), iType = un(/^(activity type|type d activite|type de l activite)$/, 3);
  // Distance et durée existent en double : la seconde colonne est la valeur brute (mètres, secondes).
  const dist = tous(/^distance$/), mouv = tous(/^(moving time|duree de deplacement|temps de deplacement|temps en mouvement)$/), ecoule = tous(/^(elapsed time|temps ecoule|duree ecoulee)$/), fcMoy = tous(/^(average heart rate|frequence cardiaque moyenne)$/), fcMax = tous(/^(max heart rate|frequence cardiaque max(imum|imale)?|frequence cardiaque max\.?)$/);
  if (h.length < 7 || !lignes.length) throw new Error('Ce fichier ne ressemble pas à activities.csv de Strava.');
  const iBrut = dist[1] ?? (h.length > 17 ? 17 : -1), iKm = dist[0] ?? 6, iMin = mouv[0] ?? (h.length > 16 ? 16 : -1), iEc = ecoule[0] ?? 5;
  const col = { nom: un(/^(activity name|nom de l activite)$/, 2), dplus: un(/^(elevation gain|denivele positif|gain d altitude)$/, -1), effort: un(/^(relative effort|effort relatif)$/, -1), cadence: un(/^(average cadence|cadence moyenne)$/, -1), calories: un(/^calories$/, -1), materiel: un(/^(activity gear|equipement de l activite|materiel de l activite|materiel|equipement)$/, -1), fichier: un(/^(filename|nom de fichier|nom du fichier)$/, -1) };
  const courses: Course[] = [], autres: Autre[] = []; let ignorees = 0;
  for (const l of lignes) {
    const estCourse = COURSE.test(nu(l[iType] ?? '')), d = lireDate(l[iDate] ?? ''), brut = nombre(l[iBrut]), km = brut ? brut / 1000 : nombre(l[iKm]), sec = nombre(l[iMin]) || nombre(l[iEc]);
    if (!estCourse) { if (d && sec) autres.push({ le: d.toISOString().slice(0, 10), sport: (l[iType] ?? '').slice(0, 30), km: Math.round((km ?? 0) * 10) / 10, min: Math.round(sec / 60) }); continue; }
    if (!d || !km || !sec || km < .3 || km > 400) { ignorees++; continue; }
    const fm = nombre(l[fcMoy[0] ?? -1]), fx = nombre(l[fcMax[fcMax.length - 1] ?? -1]);
    courses.push({ id: `archive-${l[iId]}`, debut: d.toISOString(), km: Math.round(km * 100) / 100, min: Math.round(sec / 6) / 10, fc: fm ? Math.round(fm) : undefined, fcMax: fx ? Math.round(fx) : undefined, source: 'Archive Strava', nom: l[col.nom]?.trim().slice(0, 80) || undefined, dplus: arrondi(l[col.dplus]), effort: arrondi(l[col.effort]), cadence: arrondi(l[col.cadence]), calories: arrondi(l[col.calories]), materiel: l[col.materiel]?.trim().slice(0, 60) || undefined, fichier: l[col.fichier]?.trim() || undefined });
  }
  return { courses: courses.sort((a, b) => a.debut < b.debut ? 1 : -1), autres, ignorees };
}
/** Fusionne deux sources sans compter deux fois la même course (débuts à moins de 5 minutes ou mêmes distance et jour). La source la plus riche gagne, l'autre complète ce qui lui manque. */
export function fusionner(a: Course[], b: Course[]): Course[] {
  const l = [...a, ...b].sort((x, y) => new Date(x.debut).getTime() - new Date(y.debut).getTime()), out: Course[] = [];
  const riche = (c: Course) => (c.zones ? 4 : 0) + (c.fc ? 2 : 0) + (c.source === 'Archive Strava' ? 0 : 1);
  for (const c of l) { const t = new Date(c.debut).getTime(); let k = -1; for (let i = out.length - 1; i >= 0 && t - new Date(out[i].debut).getTime() < 12 * 36e5; i--) { const dt = t - new Date(out[i].debut).getTime(); if (out[i].id === c.id || dt < 5 * 6e4 || dt < Math.max(out[i].min, 1) * 6e4 && Math.abs(out[i].km - c.km) < .1 * c.km + .1) { k = i; break; } } if (k < 0) out.push(c); else { const [a, z] = riche(c) > riche(out[k]) ? [c, out[k]] : [out[k], c]; out[k] = { ...z, ...Object.fromEntries(Object.entries(a).filter(([, v]) => v !== undefined)) } as Course; } }
  return out.sort((x, y) => x.debut < y.debut ? 1 : -1);
}
/** Une course par ligne, en quelques caractères, pour que l'IA lise tout l'historique d'un coup. */
export const compacter = (c: Course[]) => [...c].sort((a, b) => a.debut < b.debut ? -1 : 1).map(x => `${x.debut.slice(0, 10)};${x.km.toFixed(1)};${Math.round(x.min)}${x.fc || x.dplus ? ';' + (x.fc ?? '') : ''}${x.dplus ? ';' + x.dplus : ''}`).join('\n');
export function parAnnee(c: Course[]) { const m = new Map<string, { n: number; km: number; min: number; longue: number }>(); for (const x of c) { const a = x.debut.slice(0, 4), r = m.get(a) ?? { n: 0, km: 0, min: 0, longue: 0 }; r.n++; r.km += x.km; r.min += x.min; r.longue = Math.max(r.longue, x.km); m.set(a, r); } return [...m].sort().map(([annee, r]) => ({ annee, ...r, km: Math.round(r.km), min: Math.round(r.min) })); }

/** ZIP : lit seulement le sommaire puis les fichiers voulus, car une archive Strava peut dépasser 1 Go. */
export interface Lecteur { taille: number; lire(debut: number, n: number): Uint8Array | Promise<Uint8Array> }
export interface Zip { noms: string[]; extraire(nom: string): Promise<Uint8Array> }
export async function ouvrirZip(z: Lecteur, inflate: (d: Uint8Array) => Uint8Array): Promise<Zip> {
  const u16 = (b: Uint8Array, i: number) => b[i] | b[i + 1] << 8, u32 = (b: Uint8Array, i: number) => (u16(b, i) | u16(b, i + 2) << 16) >>> 0, u64 = (b: Uint8Array, i: number) => u32(b, i) + u32(b, i + 4) * 2 ** 32;
  const n = Math.min(z.taille, 65557 + 20), fin = await z.lire(z.taille - n, n); let e = -1; for (let i = fin.length - 22; i >= 0; i--) if (u32(fin, i) === 0x06054b50) { e = i; break; }
  if (e < 0) throw new Error('Ce fichier n’est pas une archive ZIP lisible.');
  let taille = u32(fin, e + 12), off = u32(fin, e + 16);
  if (off === 0xffffffff || taille === 0xffffffff) { if (e < 20 || u32(fin, e - 20) !== 0x07064b50) throw new Error('Archive ZIP incomplète.'); const r = await z.lire(u64(fin, e - 12), 56); taille = u64(r, 40); off = u64(r, 48); }
  const dir = await z.lire(off, taille), dec = new TextDecoder(), index = new Map<string, { ct: number; lo: number; brut: boolean }>();
  for (let i = 0; i + 46 <= dir.length && u32(dir, i) === 0x02014b50;) {
    const nl = u16(dir, i + 28), xl = u16(dir, i + 30), cl = u16(dir, i + 32), f = dec.decode(dir.subarray(i + 46, i + 46 + nl));
    let ct = u32(dir, i + 20), lo = u32(dir, i + 42); const ut = u32(dir, i + 24); for (let x = i + 46 + nl, stop = x + xl; x + 4 <= stop; x += 4 + u16(dir, x + 2)) if (u16(dir, x) === 1) { let y = x + 4; if (ut === 0xffffffff) y += 8; if (ct === 0xffffffff) { ct = u64(dir, y); y += 8; } if (lo === 0xffffffff) lo = u64(dir, y); }
    index.set(f, { ct, lo, brut: u16(dir, i + 10) === 0 });
    i += 46 + nl + xl + cl;
  }
  return { noms: [...index.keys()], async extraire(nom) { const f = index.get(nom); if (!f) throw new Error(`${nom} est introuvable dans l’archive.`); const t = await z.lire(f.lo, 30), d = await z.lire(f.lo + 30 + u16(t, 26) + u16(t, 28), f.ct); return f.brut ? d : inflate(d); } };
}
