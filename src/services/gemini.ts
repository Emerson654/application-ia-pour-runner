import { secret } from './kv';
import { lire, maj } from './etat';
const BASE = 'https://generativelanguage.googleapis.com/v1beta';
export interface Appel { name: string; args?: Record<string, unknown>; id?: string }
export interface Part { text?: string; thought?: boolean; inlineData?: { mimeType: string; data: string }; functionCall?: Appel; functionResponse?: { name: string; id?: string; response: Record<string, unknown> }; [k: string]: unknown }
export interface Contenu { role: 'user' | 'model'; parts: Part[] }
export class ErreurIA extends Error { constructor(public code: 'cle' | 'quota' | 'reseau' | 'modele' | 'refus' | 'autre', m: string) { super(m); } }
const MSG = { cle: 'Ta clé Gemini est absente ou refusée. Vérifie-la dans Réglages.', quota: 'La limite de Gemini est atteinte pour le moment. Réessaie dans quelques minutes.', reseau: 'Pas de connexion. Réessaie quand le réseau revient.', modele: 'Ce modèle Gemini n’est plus disponible. Reconnecte ta clé dans Réglages.', refus: 'Je n’ai pas pu répondre à ce message. Reformule-le autrement.', autre: 'Gemini ne répond pas correctement. Réessaie dans un instant.' };
export const erreur = (c: keyof typeof MSG) => new ErreurIA(c, MSG[c]);
async function requete(chemin: string, cle: string, corps?: unknown, delai = 90000) {
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), delai); let r: Response;
  try { r = await fetch(`${BASE}/${chemin}`, { method: corps ? 'POST' : 'GET', headers: { 'x-goog-api-key': cle, 'content-type': 'application/json' }, body: corps ? JSON.stringify(corps) : undefined, signal: stop.signal }); }
  catch { throw erreur('reseau'); } finally { clearTimeout(t); }
  const j = await r.json().catch(() => null) as Record<string, any> | null;
  if (r.ok && j) return j; const m = String(j?.error?.message ?? '');
  throw erreur(r.status === 401 || r.status === 403 || /api key/i.test(m) ? 'cle' : r.status === 429 ? 'quota' : r.status === 404 ? 'modele' : 'autre');
}
const PREFERES = ['gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-flash-latest'];
/** Vérifie la clé et choisit le meilleur modèle Flash que ce compte propose. */
export async function testerCle(cle: string): Promise<string> {
  const noms: string[] = []; let page = '';
  do { const j = await requete(`models?pageSize=200${page ? '&pageToken=' + encodeURIComponent(page) : ''}`, cle, undefined, 20000); for (const m of j.models ?? []) if ((m.supportedGenerationMethods ?? []).includes('generateContent')) noms.push(String(m.name).replace('models/', '')); page = j.nextPageToken ?? ''; } while (page);
  const m = PREFERES.find(p => noms.includes(p)) ?? noms.filter(n => /^gemini-[\d.]+-flash$/.test(n)).sort().pop() ?? noms.find(n => /flash/.test(n) && !/image|tts|audio|live|embed/.test(n));
  if (!m) throw erreur('modele'); await requete(`models/${m}:generateContent`, cle, { contents: [{ role: 'user', parts: [{ text: 'Réponds seulement : ok' }] }] }, 30000); return m;
}
export async function generer(o: { systeme: string; contenus: Contenu[]; outils?: unknown[]; schema?: unknown; delai?: number }): Promise<Contenu> {
  const cle = await secret('gemini'), modele = lire().modele; if (!cle || !modele) throw erreur('cle');
  const corps = { systemInstruction: { parts: [{ text: o.systeme }] }, contents: o.contenus, ...(o.outils ? { tools: [{ functionDeclarations: o.outils }] } : {}), ...(o.schema ? { generationConfig: { responseMimeType: 'application/json', responseJsonSchema: o.schema } } : {}) };
  let j: Record<string, any>; try { j = await requete(`models/${modele}:generateContent`, cle, corps, o.delai); }
  catch (e) { if (e instanceof ErreurIA && e.code === 'autre') { await new Promise(f => setTimeout(f, 1500)); j = await requete(`models/${modele}:generateContent`, cle, corps, o.delai); } else if (e instanceof ErreurIA && e.code === 'modele') { const m = await testerCle(cle); maj({ modele: m }); j = await requete(`models/${m}:generateContent`, cle, corps, o.delai); } else throw e; }
  const c = j.candidates?.[0]?.content as Contenu | undefined; if (!c?.parts?.length) throw erreur(j.promptFeedback?.blockReason || j.candidates?.[0]?.finishReason === 'SAFETY' ? 'refus' : 'autre');
  return { role: 'model', parts: c.parts };
}
export const texteDe = (c: Contenu) => c.parts.filter(p => p.text && !p.thought).map(p => p.text).join('').trim();
export function jsonDe<T>(c: Contenu): T { try { return JSON.parse(texteDe(c).replace(/^```(json)?|```$/g, '')) as T; } catch { throw erreur('autre'); } }
