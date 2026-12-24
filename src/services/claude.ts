/**
 * Claude, par l'API Messages en direct : le SDK officiel ne prend pas en charge React Native.
 * La réponse arrive en continu, sinon l'iPhone coupe la connexion quand l'IA réfléchit longtemps.
 */
import { lire } from './etat';
import { secret } from './kv';
export const MODELE = 'claude-opus-5-5', NOM_MODELE = 'Claude Opus 5.5, effort faible';
const ADRESSE = 'https://api.anthropic.com/v1/messages';
/** Un bloc de contenu. Ceux de l'IA sont renvoyés tels quels au tour suivant, réflexion signée comprise. */
export interface Bloc { type: string; text?: string; id?: string; name?: string; input?: Record<string, unknown>; [k: string]: unknown }
export interface Tour { role: 'user' | 'assistant'; content: string | Bloc[] }
export interface Reponse { content: Bloc[]; stop_reason: string | null; usage?: Record<string, unknown> }
type Code = 'cle' | 'credit' | 'quota' | 'reseau' | 'modele' | 'refus' | 'autre';
export class ErreurIA extends Error { constructor(public code: Code, m: string, public attendre?: number) { super(m); } }
const MSG: Record<Code, string> = { cle: 'Ta clé Claude est absente ou refusée. Vérifie-la dans Réglages.', credit: 'Il n’y a plus de crédit sur ton compte Claude Console. Ajoutes-en, puis réessaie.', quota: 'La limite de Claude est atteinte pour le moment. Réessaie dans quelques minutes.', reseau: 'Pas de connexion. Réessaie quand le réseau revient.', modele: 'Claude Opus 5.5 n’est pas disponible avec cette clé.', refus: 'Je n’ai pas pu répondre à ce message. Reformule-le autrement.', autre: 'Claude ne répond pas correctement. Réessaie dans un instant.' };
export const erreur = (c: Code, attendre?: number) => new ErreurIA(c, MSG[c], attendre);
const parType = (type: string, message: string, attendre?: number) => erreur(/credit balance|billing/i.test(message + type) ? 'credit' : /authentication|permission/.test(type) ? 'cle' : type === 'rate_limit_error' ? 'quota' : type === 'not_found_error' ? 'modele' : 'autre', attendre);
const TYPES: Record<number, string> = { 401: 'authentication_error', 402: 'billing_error', 403: 'permission_error', 404: 'not_found_error', 429: 'rate_limit_error' };

/** Reconstruit le message à partir du flux d'événements (server-sent events). */
export function assembler() {
  const r: Reponse = { content: [], stop_reason: null }, json: string[] = []; let fini = false;
  const evenement = (e: Record<string, any>) => {
    if (e.type === 'error') throw parType(String(e.error?.type), String(e.error?.message));
    if (e.type === 'message_start') r.usage = e.message?.usage;
    if (e.type === 'content_block_start') { r.content[e.index] = { ...e.content_block }; json[e.index] = ''; }
    if (e.type === 'content_block_delta') { const b = r.content[e.index], d = e.delta; if (!b) return; if (d.type === 'text_delta') b.text = (b.text ?? '') + d.text; else if (d.type === 'input_json_delta') json[e.index] += d.partial_json; else if (d.type === 'thinking_delta') b.thinking = String(b.thinking ?? '') + d.thinking; else if (d.type === 'signature_delta') b.signature = d.signature; }
    if (e.type === 'content_block_stop') { const b = r.content[e.index]; if (b && json[e.index]) try { b.input = JSON.parse(json[e.index]); } catch { throw erreur('autre'); } }
    if (e.type === 'message_delta') { r.stop_reason = e.delta?.stop_reason ?? r.stop_reason; r.usage = { ...r.usage, ...e.usage }; }
    if (e.type === 'message_stop') fini = true;
  };
  return { ligne: (l: string) => { if (l.startsWith('data:')) evenement(JSON.parse(l.slice(5))); }, resultat: () => { if (!fini) throw erreur('reseau'); r.content = r.content.filter(Boolean); return r; } };
}
async function requete(cle: string, corps: Record<string, unknown>, delai: number): Promise<Reponse> {
  const stop = new AbortController(); let veille = setTimeout(() => stop.abort(), 90000); const fin = setTimeout(() => stop.abort(), delai);
  try {
    let r: Response; try { r = await fetch(ADRESSE, { method: 'POST', headers: { 'x-api-key': cle, 'content-type': 'application/json', 'anthropic-version': '2026-10-21', 'anthropic-beta': 'server-side-fallback-2026-07-01' }, body: JSON.stringify({ model: MODELE, fallbacks: 'default', stream: true, ...corps }), signal: stop.signal }); } catch { throw erreur('reseau'); }
    if (!r.ok) { const j = await r.json().catch(() => null) as Record<string, any> | null; throw parType(String(j?.error?.type ?? TYPES[r.status] ?? r.status), String(j?.error?.message ?? ''), Number(r.headers.get('retry-after')) || undefined); }
    const a = assembler(), lecteur = r.body?.getReader(), texte = new TextDecoder(); if (!lecteur) { (await r.text()).split('\n').forEach(a.ligne); return a.resultat(); }
    // On ne décode que des lignes entières : un accent coupé entre deux paquets ne peut pas être abîmé.
    let reste = new Uint8Array(0);
    try { for (;;) { const { done, value } = await lecteur.read(); if (done) break; clearTimeout(veille); veille = setTimeout(() => stop.abort(), 90000); const t = new Uint8Array(reste.length + value.length); t.set(reste); t.set(value, reste.length); const n = t.lastIndexOf(10) + 1; if (n) texte.decode(t.subarray(0, n)).split('\n').forEach(a.ligne); reste = t.slice(n); } }
    catch (e) { throw e instanceof ErreurIA ? e : erreur('reseau'); }
    return a.resultat();
  } finally { clearTimeout(veille); clearTimeout(fin); }
}
/** Vérifie la clé et le crédit avec une question minuscule. */
export async function testerCle(cle: string): Promise<string> {
  if (/^AIza/.test(cle)) throw new ErreurIA('cle', 'C’est une clé Gemini. Il me faut une clé Claude, elle commence par sk-ant-.');
  await requete(cle, { max_tokens: 16, output_config: { effort: 'low' }, messages: [{ role: 'user', content: 'Réponds seulement : ok' }] }, 30000); return MODELE;
}
const CACHE = { type: 'ephemeral' };
/** Met en cache tout ce qui précède ce bloc : la suite du même échange le relit pour presque rien. */
export const enCache = (b: Bloc): Bloc => ({ ...b, cache_control: CACHE });
/** `patience` : secondes d'attente acceptées si Claude demande de ralentir. */
export async function generer(o: { systeme: string; tours: Tour[]; outils?: unknown[]; schema?: unknown; max?: number; delai?: number; patience?: number }): Promise<Reponse> {
  const cle = await secret('claude'); if (!cle || !lire().modele) throw erreur('cle');
  const corps = { max_tokens: o.max ?? 16000, system: [enCache({ type: 'text', text: o.systeme })], ...(o.outils ? { tools: o.outils } : {}), output_config: { effort: 'low', ...(o.schema ? { format: { type: 'json_schema', schema: o.schema } } : {}) }, messages: o.tours };
  for (let essai = 0; ; essai++) try {
    const r = await requete(cle, corps, o.delai ?? 120000); if (r.stop_reason === 'refusal') throw erreur('refus'); if (!r.content.length || r.stop_reason === 'schema_enforcement_failed') throw erreur('autre'); return r;
  } catch (e) {
    const x = e instanceof ErreurIA ? e : erreur('autre'), pause = x.code === 'quota' ? (x.attendre ?? 20) : x.code === 'autre' ? 2 * (essai + 1) : Infinity;
    if (essai >= 2 || pause > (o.patience ?? 15)) throw x; await new Promise(f => setTimeout(f, pause * 1000));
  }
}
export const texteDe = (r: Reponse) => r.content.filter(b => b.type === 'text').map(b => b.text).join('').trim();
export function jsonDe<T>(r: Reponse): T { if (r.stop_reason === 'max_tokens') throw erreur('autre'); try { return JSON.parse(texteDe(r)) as T; } catch { throw erreur('autre'); } }
/** Le format vient des premiers octets : iOS se trompe parfois de type. */
export function image(data: string): Bloc { const media_type = data.startsWith('/9j/') ? 'image/jpeg' : data.startsWith('iVBOR') ? 'image/png' : data.startsWith('UklGR') ? 'image/webp' : data.startsWith('R0lG') ? 'image/gif' : null; if (!media_type) throw new ErreurIA('autre', 'Je ne sais pas lire ce format d’image. Fais une capture d’écran et réessaie.'); return { type: 'image', source: { type: 'base64', media_type, data } }; }
