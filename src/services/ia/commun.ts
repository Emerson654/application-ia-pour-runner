/** Ce que toutes les IA partagent : la forme des échanges, les erreurs en clair et la lecture d'une réponse en continu. */
export interface Bloc { type: string; text?: string; id?: string; name?: string; input?: Record<string, unknown>; [k: string]: unknown }
/** `brut` : le message de l'IA tel qu'elle l'a envoyé. Certaines exigent de le recevoir à l'identique au tour suivant. */
export interface Tour { role: 'user' | 'assistant'; content: string | Bloc[]; brut?: Record<string, unknown>; par?: string }
/** `par` : le modèle qui a répondu. */
export interface Reponse { content: Bloc[]; stop_reason: string | null; brut?: Record<string, unknown>; par?: string }
export interface Outil { name: string; description: string; input_schema: object }
export interface Demande { systeme: string; tours: Tour[]; outils?: Outil[]; schema?: object; max?: number; delai?: number; patience?: number; /** Planning : mérite plus de réflexion qu'un simple message. */ soigne?: boolean; image?: boolean }
/** `efforts` : niveaux de réflexion acceptés. `prive` : l'hébergeur ne garde rien. `image` : sait lire une image. */
export interface Candidat { modele: string; efforts?: string[]; prive?: boolean; image?: boolean }
/** L'IA choisie. `secours` : modèles gratuits à essayer quand le premier est saturé. `ouvert` : la personne accepte aussi ceux qui gardent les données. */
export interface Connexion extends Candidat { fournisseur: string; adresse: string; secours?: Candidat[]; ouvert?: boolean; /** Date de lecture du catalogue. */ vu?: number }
export interface Protocole { chemin: string; entetes(cle: string): Record<string, string>; corps(d: Demande, c: Connexion): Record<string, unknown>; assembler(): Assembleur }
export interface Assembleur { evenement(e: Record<string, any>): void; resultat(): Reponse | null }

export type Code = 'cle' | 'credit' | 'quota' | 'jour' | 'reseau' | 'modele' | 'refus' | 'format' | 'autre';
export class ErreurIA extends Error { constructor(public code: Code, m: string, public attendre?: number) { super(m); } }
const MSG: Record<Code, string> = { cle: 'La clé de ton IA est absente ou refusée. Vérifie-la dans Réglages.', credit: 'Il n’y a plus de crédit sur ce compte. Ajoutes-en, ou choisis une IA gratuite dans Réglages.', quota: 'Ton IA demande de ralentir. Réessaie dans quelques minutes.', jour: 'Les demandes gratuites du jour sont épuisées. Ça repart demain.', reseau: 'Pas de connexion. Réessaie quand le réseau revient.', modele: 'Ce modèle n’est pas disponible avec cette clé. Choisis-en un autre dans Réglages.', refus: 'Je n’ai pas pu répondre à ce message. Reformule-le autrement.', format: 'L’IA n’a pas accepté la demande.', autre: 'L’IA ne répond pas correctement. Réessaie dans un instant.' };
/** `detail` : le message d'origine, montré pour les pannes qu'on ne sait pas nommer. */
export const erreur = (c: Code, detail?: string, attendre?: number) => new ErreurIA(c, detail && ['format', 'autre', 'modele', 'quota'].includes(c) ? `${MSG[c]} (${detail.replace(/\s+/g, ' ').slice(0, 160)})` : MSG[c], attendre);
/** Traduit une erreur d'API, quel que soit le fournisseur. */
export function traduire(statut: number, type: string, message: string, attendre?: number, origine = ''): ErreurIA {
  const t = `${type} ${message}`; if (/per[- _]day|daily|free-models-per-day/i.test(t)) return erreur('jour'); if (statut === 402 || /credit balance|insufficient[_ ](credits|quota|funds)|billing/i.test(t)) return erreur('credit');
  if (statut === 403 && /moderat|guardrail|polic|provider|region/i.test(message)) return erreur('modele', message);
  if (statut === 401 || statut === 403 || /authentication|permission|api key/i.test(type) || statut === 400 && /api key/i.test(message)) return erreur('cle'); if (statut === 429 || /rate.?limit/i.test(type)) return erreur('quota', origine || message, attendre);
  if (statut === 404 || /not_found/.test(type)) return erreur('modele', message); return erreur(statut === 400 || statut === 422 || statut === 413 || /invalid_request/.test(type) ? 'format' : 'autre', origine || message, attendre);
}

/** Envoie la demande et lit la réponse au fil de l'eau : sinon l'iPhone coupe la connexion quand l'IA réfléchit longtemps. */
export async function appeler(p: Protocole, c: Connexion, cle: string, corps: Record<string, unknown>, delai: number): Promise<Reponse> {
  const stop = new AbortController(); let veille = setTimeout(() => stop.abort(), 90000); const fin = setTimeout(() => stop.abort(), delai);
  try {
    let r: Response; try { r = await fetch(c.adresse + p.chemin, { method: 'POST', headers: { 'content-type': 'application/json', ...p.entetes(cle) }, body: JSON.stringify(corps), signal: stop.signal }); } catch { throw erreur('reseau'); }
    if (!r.ok) { const j = await r.json().catch(() => null) as any, e = (Array.isArray(j) ? j[0] : j)?.error ?? j; throw traduire(r.status, String(e?.metadata?.error_type ?? e?.type ?? e?.status ?? ''), String(e?.message ?? ''), Number(r.headers.get('retry-after')) || undefined, typeof e?.metadata?.raw === 'string' ? e.metadata.raw : ''); }
    const a = p.assembler(), ligne = (l: string) => { const d = l.startsWith('data:') ? l.slice(5).trim() : ''; if (!d || d === '[DONE]') return; let e: Record<string, any>; try { e = JSON.parse(d); } catch { throw erreur('autre', 'réponse illisible'); } a.evenement(e); }, rendre = () => { const x = a.resultat(); if (!x) throw erreur('autre', 'réponse interrompue'); return x; };
    const lecteur = r.body?.getReader(), texte = new TextDecoder(); if (!lecteur) { (await r.text()).split('\n').forEach(ligne); return rendre(); }
    // On ne décode que des lignes entières : un accent coupé entre deux paquets ne peut pas être abîmé.
    let reste = new Uint8Array(0);
    try { for (;;) { const { done, value } = await lecteur.read(); if (done) break; clearTimeout(veille); veille = setTimeout(() => stop.abort(), 90000); const t = new Uint8Array(reste.length + value.length); t.set(reste); t.set(value, reste.length); const n = t.lastIndexOf(10) + 1; if (n) texte.decode(t.subarray(0, n)).split('\n').forEach(ligne); reste = t.slice(n); } if (reste.length) texte.decode(reste).split('\n').forEach(ligne); }
    catch (e) { throw e instanceof ErreurIA ? e : erreur('reseau'); }
    return rendre();
  } finally { clearTimeout(veille); clearTimeout(fin); }
}
export const texteDe = (r: Reponse) => r.content.filter(b => b.type === 'text').map(b => b.text).join('').trim();
/** Lit le JSON demandé, même si l'IA l'a entouré de texte. */
export function jsonDe<T>(r: Reponse): T { if (r.stop_reason === 'max_tokens') throw erreur('autre', 'réponse trop longue, coupée'); const t = texteDe(r), a = t.indexOf('{'), b = t.lastIndexOf('}'); try { return JSON.parse(t.slice(a, b + 1)) as T; } catch { throw erreur('autre', 'réponse illisible'); } }
/** Met en cache tout ce qui précède ce bloc, pour les IA qui le permettent : la suite de l'échange le relit pour presque rien. */
export const enCache = (b: Bloc): Bloc => ({ ...b, cache_control: { type: 'ephemeral' } });
/** Le format vient des premiers octets : iOS se trompe parfois de type. */
export function image(data: string): Bloc { const media_type = data.startsWith('/9j/') ? 'image/jpeg' : data.startsWith('iVBOR') ? 'image/png' : data.startsWith('UklGR') ? 'image/webp' : data.startsWith('R0lG') ? 'image/gif' : null; if (!media_type) throw new ErreurIA('format', 'Je ne sais pas lire ce format d’image. Fais une capture d’écran et réessaie.'); return { type: 'image', source: { type: 'base64', media_type, data } }; }
