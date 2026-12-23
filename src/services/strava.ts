/**
 * Clé API Strava : AFFICHAGE SEULEMENT.
 * Le règlement de l'API Strava (art. 5.3) interdit d'utiliser ces données avec une IA, même pour un usage personnel.
 * Ce module ne doit donc être importé ni par coach.ts ni par etat.ts, et ne range rien dans la base (cache mémoire).
 * tests/strava.test.ts vérifie cette séparation. L'historique du coach vient de l'archive et d'Apple Santé.
 */
import * as WebBrowser from 'expo-web-browser';
import { garderSecret, secret } from './kv';
export interface CleStrava { id: string; secret: string; acces?: string; relance?: string; expire?: number; nom?: string }
export interface Activite { id: number; nom: string; type: string; debut: string; km: number; min: number; fc?: number; dplus: number }
const RETOUR = 'foulee://localhost/strava', API = 'https://www.strava.com';
export const cles = async (): Promise<CleStrava | null> => { try { return JSON.parse(await secret('strava') ?? 'null'); } catch { return null; } };
const garder = (c: CleStrava | null) => garderSecret('strava', c && JSON.stringify(c));
async function jeton(corps: Record<string, string>) { const r = await fetch(`${API}/oauth/token`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corps) }); if (!r.ok) throw new Error(r.status === 401 || r.status === 400 ? 'Strava refuse ces identifiants. Vérifie l’ID client et le secret.' : 'Strava ne répond pas. Réessaie plus tard.'); return await r.json() as { access_token: string; refresh_token: string; expires_at: number; athlete?: { firstname?: string } }; }
export async function connecter(id: string, sec: string): Promise<CleStrava | null> {
  const etat = Math.random().toString(36).slice(2), r = await WebBrowser.openAuthSessionAsync(`${API}/oauth/mobile/authorize?client_id=${encodeURIComponent(id)}&redirect_uri=${encodeURIComponent(RETOUR)}&response_type=code&approval_prompt=auto&scope=read,activity:read_all&state=${etat}`, RETOUR);
  if (r.type !== 'success') return null; const q = new URLSearchParams(r.url.split('?')[1] ?? ''), code = q.get('code'); if (!code || q.get('state') !== etat) throw new Error('Strava n’a pas donné l’autorisation.');
  const j = await jeton({ client_id: id, client_secret: sec, code, grant_type: 'authorization_code' }), c = { id, secret: sec, acces: j.access_token, relance: j.refresh_token, expire: j.expires_at, nom: j.athlete?.firstname }; await garder(c); return c;
}
export async function deconnecter() { const c = await cles(); if (c?.acces) await fetch(`${API}/oauth/deauthorize?access_token=${encodeURIComponent(c.acces)}`, { method: 'POST' }).catch(() => undefined); cache.clear(); await garder(null); }
const cache = new Map<number, Activite[]>();
/** Une page d'activités (50), de la plus récente à la plus ancienne. */
export async function activites(page: number, frais = false): Promise<Activite[]> {
  if (frais) cache.clear(); const d = cache.get(page); if (d) return d; let c = await cles(); if (!c?.relance) throw new Error('Strava n’est pas connecté.');
  if ((c.expire ?? 0) * 1000 < Date.now() + 6e4) { const j = await jeton({ client_id: c.id, client_secret: c.secret, refresh_token: c.relance, grant_type: 'refresh_token' }); c = { ...c, acces: j.access_token, relance: j.refresh_token, expire: j.expires_at }; await garder(c); }
  const r = await fetch(`${API}/api/v3/athlete/activities?per_page=50&page=${page}`, { headers: { authorization: `Bearer ${c.acces}` } }); if (r.status === 429) throw new Error('Limite de Strava atteinte. Réessaie dans un quart d’heure.'); if (!r.ok) throw new Error('Strava ne répond pas. Reconnecte le compte si ça continue.');
  const l = (await r.json() as Record<string, any>[]).map(a => ({ id: a.id, nom: String(a.name), type: String(a.sport_type ?? a.type), debut: a.start_date, km: Math.round(a.distance / 10) / 100, min: a.moving_time / 60, fc: a.average_heartrate && Math.round(a.average_heartrate), dplus: Math.round(a.total_elevation_gain ?? 0) })); cache.set(page, l); return l;
}
