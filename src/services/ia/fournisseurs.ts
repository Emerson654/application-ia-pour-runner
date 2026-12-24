import { claude } from './claude';
import { erreur, type Candidat, type Connexion, type Protocole } from './commun';
import { openai } from './openai';
export interface Modele { id: string; nom: string; gratuit: boolean; image: boolean; efforts?: string[]; prive: boolean; cree: number }
export interface Fournisseur { id: string; nom: string; adresse: string; protocole: Protocole; prefixe?: RegExp; lien?: string; prix: string; note: string; choisir: RegExp[] }
/** Ajouter une IA : une ligne ici suffit si elle parle « chat completions ». `choisir` : modèles préférés, dans l'ordre. */
export const FOURNISSEURS: Fournisseur[] = [
  { id: 'openrouter', nom: 'OpenRouter', adresse: 'https://openrouter.ai/api/v1', protocole: openai, prefixe: /^sk-or-/, lien: 'https://openrouter.ai/settings/keys', prix: 'Gratuit, sans carte bancaire', note: '50 demandes par jour avec les modèles gratuits. Je choisis un hébergeur qui ne garde pas tes données.', choisir: [/^z-ai\/glm-[\d.]+:free$/, /^particle-ai\/.*:free$/, /^prime-intellect\/.*:free$/, /^nvidia\/.*(ultra|super).*:free$/, /^google\/gemma-.*31b.*:free$/, /^recursive\/.*:free$/, /^nvidia\/.*:free$/, /^google\/gemma-.*:free$/, /:free$/] },
  { id: 'claude', nom: 'Claude', adresse: 'https://api.anthropic.com/v1', protocole: claude, prefixe: /^sk-ant-/, lien: 'https://platform.claude.com/keys/api-keys', prix: 'Payant à l’usage', note: 'Il faut du crédit sur Claude Console, à part de l’abonnement Pro.', choisir: [/^claude-opus-5-5$/, /^claude-opus-/, /^claude-/] },
  { id: 'gemini', nom: 'Gemini', adresse: 'https://generativelanguage.googleapis.com/v1beta/openai', protocole: openai, prefixe: /^(AIza|AQ\.)/, lien: 'https://aistudio.google.com/apikey', prix: 'Payant à l’usage en Europe', note: 'Google demande un projet avec facturation activée pour les apps utilisées en Europe.', choisir: [/^gemini-flash-latest$/, /^gemini-[\d.]+-flash$/, /^gemini-/] },
  { id: 'openai', nom: 'OpenAI', adresse: 'https://api.openai.com/v1', protocole: openai, prefixe: /^sk-(proj|svcacct)-/, lien: 'https://platform.openai.com/api-keys', prix: 'Payant à l’usage', note: 'Il faut du crédit sur OpenAI Platform, à part de l’abonnement ChatGPT.', choisir: [/^gpt-[\d.]+(-mini)?$/, /^gpt-[\d.]+-[a-z]+$/, /^gpt-/] },
  { id: 'mistral', nom: 'Mistral', adresse: 'https://api.mistral.ai/v1', protocole: openai, lien: 'https://console.mistral.ai/api-keys', prix: 'Payant, ou inclus avec l’abonnement Pro', note: 'Une IA française. Le mode gratuit ne donne plus accès à l’API.', choisir: [/^mistral-medium-latest$/, /^mistral-large-latest$/, /^mistral-/] },
  { id: 'autre', nom: 'Autre', adresse: '', protocole: openai, prix: 'Selon le service', note: 'Toute IA compatible avec l’API d’OpenAI : Groq, Cerebras, DeepSeek, un serveur chez toi…', choisir: [/./] },
];
export const fournisseur = (id: string) => FOURNISSEURS.find(f => f.id === id) ?? FOURNISSEURS[FOURNISSEURS.length - 1];
/** Reconnaît le service à la forme de la clé collée. */
export const reconnaitre = (cle: string) => FOURNISSEURS.find(f => f.prefixe?.test(cle.trim()))?.id;
const INUTILE = /embed|audio|tts|whisper|image|imagen|veo|lyria|realtime|transcribe|moderation|guard|ocr|dall|sora|search|rerank|live|robotics|:batch$|toolcall|decider/i;
const lireJson = async (url: string, h: Record<string, string>) => { let r: Response; try { r = await fetch(url, { headers: h }); } catch { throw erreur('reseau'); } if (!r.ok) throw erreur(r.status === 401 || r.status === 403 || r.status === 400 ? 'cle' : r.status === 404 ? 'modele' : 'autre', `code ${r.status}`); return await r.json() as { data?: Record<string, any>[] }; };
/** Les modèles que cette clé peut utiliser et qui savent tenir une conversation avec des outils. */
export async function modeles(c: Pick<Connexion, 'fournisseur' | 'adresse'>, cle: string): Promise<Modele[]> {
  const f = fournisseur(c.fournisseur), or = f.id === 'openrouter', d = (await lireJson(`${c.adresse}/models${f.id === 'claude' ? '?limit=200' : ''}`, f.protocole.entetes(cle))).data ?? [];
  const surs = or ? new Set(((await lireJson(`${c.adresse}/endpoints/zdr`, {}).catch(() => ({ data: [] }))).data ?? []).map(x => String(x.model_id))) : new Set<string>();
  return d.map((m): Modele & { outils: boolean } => ({ id: String(m.id).replace(/^models\//, ''), nom: String(m.display_name ?? m.name ?? m.id).replace(/^models\//, ''), gratuit: or && /:free$/.test(m.id), image: !!m.architecture?.input_modalities?.includes('image'), efforts: m.reasoning?.supported_efforts ?? (m.reasoning && 'supported_efforts' in m.reasoning ? ['low', 'high'] : undefined), prive: surs.has(String(m.id)), cree: Number(m.created) || Date.parse(m.created_at) / 1000 || 0, outils: !or || (m.supported_parameters ?? []).includes('tools') && m.context_length >= 60000 })).filter(m => m.outils && !INUTILE.test(m.id)).map(({ outils: _, ...m }) => m).sort((a, b) => Number(b.gratuit) - Number(a.gratuit) || Number(b.prive) - Number(a.prive) || b.cree - a.cree);
}
const candidat = (m: Modele): Candidat => ({ modele: m.id, ...(m.efforts ? { efforts: m.efforts } : {}), ...(m.prive ? { prive: true } : {}), ...(m.image ? { image: true } : {}) });
/** Le modèle demandé, ou le meilleur par défaut. Un modèle gratuit vient avec des remplaçants, gratuits aussi. */
export function connexion(f: Fournisseur, adresse: string, l: Modele[], id?: string): Connexion | null {
  const rang = (m: Modele) => f.choisir.findIndex(r => r.test(m.id)), tries = l.filter(m => rang(m) >= 0).sort((a, b) => rang(a) - rang(b)), m = id ? l.find(x => x.id === id) : tries[0]; if (!m) return null;
  // Les plus petits modèles n'écrivent pas un planning correct : dix remplaçants suffisent.
  const secours = m.gratuit ? tries.filter(x => x.gratuit && x.id !== m.id && !/nano|-\d(\.\d)?b\b|^~/.test(x.id)).slice(0, 10).map(candidat) : [];
  return { fournisseur: f.id, adresse, ...candidat(m), ...(secours.length ? { secours, vu: Date.now() } : {}) };
}
