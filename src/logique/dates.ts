/** Dates en 'AAAA-MM-JJ', toujours dans le fuseau du téléphone. */
export const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
export const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const COURT = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const d2 = (n: number) => String(n).padStart(2, '0');
export const cle = (d: Date) => `${d.getFullYear()}-${d2(d.getMonth() + 1)}-${d2(d.getDate())}`;
export const versDate = (s: string) => { const [a, m, j] = s.slice(0, 10).split('-').map(Number); return new Date(a, m - 1, j, 12); };
export const plus = (s: string, n: number) => { const d = versDate(s); d.setDate(d.getDate() + n); return cle(d); };
export const ecart = (a: string, b: string) => Math.round((versDate(b).getTime() - versDate(a).getTime()) / 864e5);
/** 0 = lundi, 6 = dimanche */
export const jourSemaine = (s: string) => (versDate(s).getDay() + 6) % 7;
export const lundi = (s: string) => plus(s, -jourSemaine(s));
export const jourLong = (s: string) => { const d = versDate(s); return `${JOURS[jourSemaine(s)]} ${d.getDate() === 1 ? '1er' : d.getDate()} ${MOIS[d.getMonth()]}`; };
export const jourCourt = (s: string) => { const d = versDate(s); return `${d.getDate()} ${COURT[d.getMonth()]}`; };
export const periode = (l: string) => { const a = versDate(l), b = versDate(plus(l, 6)); return `${a.getDate()}${a.getMonth() !== b.getMonth() ? ' ' + MOIS[a.getMonth()] : ''} au ${b.getDate()} ${MOIS[b.getMonth()]}`; };
export const estDate = (s: unknown): s is string => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && cle(versDate(s)) === s;
