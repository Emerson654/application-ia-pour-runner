/**
 * Connexion au compte Strava : AFFICHAGE SEULEMENT.
 * Le règlement de l'API Strava (art. 5.3) interdit d'utiliser ces données avec une IA, même pour un usage personnel,
 * et de les garder plus de sept jours (art. 6.2). Ce module ne doit donc être lu ni par coach.ts ni par etat.ts,
 * et ne range aucune activité dans la base (mémoire vive seulement).
 * tests/strava.test.ts vérifie cette séparation. L'historique du coach vient de l'archive et d'Apple Santé.
 */
import * as WebBrowser from 'expo-web-browser';
import { useSyncExternalStore } from 'react';
import { garderSecret, secret } from './kv';
export interface CleStrava { id: string; secret: string; acces?: string; relance?: string; expire?: number; nom?: string }
export interface Activite { id: number; nom: string; type: string; debut: string; km: number; min: number; fc?: number; dplus: number }
const RETOUR = 'foulee://localhost/strava', API = 'https://www.strava.com', PAGE = 200, FRAIS = 10 * 6e4;
/** Pages du site. L'app Strava capte ces adresses : un lien normal ouvrirait l'app au lieu du site, d'où le navigateur intégré. */
export const SITE = { cle: `${API}/settings/api`, archive: `${API}/athlete/delete_your_account` };
export const ouvrirSite = (page: keyof typeof SITE) => { void WebBrowser.openBrowserAsync(SITE[page]); };

/** undefined : pas encore lu. null : pas connecté. Sinon le prénom du compte, éventuellement vide. */
let connexion: string | null | undefined; const abonnes = new Set<() => void>(), noter = (c: CleStrava | null) => { connexion = c?.relance ? c.nom ?? '' : null; abonnes.forEach(f => f()); };
export const cles = async (): Promise<CleStrava | null> => { let c: CleStrava | null = null; try { c = JSON.parse(await secret('strava') ?? 'null'); } catch { /* illisible : à reconnecter */ } noter(c); return c; };
export const useConnexion = () => useSyncExternalStore(f => { abonnes.add(f); void cles(); return () => { abonnes.delete(f); }; }, () => connexion, () => undefined);
const garder = async (c: CleStrava | null) => { await garderSecret('strava', c && JSON.stringify(c)); noter(c); };

async function jeton(corps: Record<string, string>) { const r = await fetch(`${API}/oauth/token`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corps) }); if (!r.ok) throw new Error(r.status === 401 || r.status === 400 ? 'Strava refuse ces identifiants. Vérifie l’ID client et le secret client.' : 'Strava ne répond pas. Réessaie plus tard.'); return await r.json() as { access_token: string; refresh_token: string; expires_at: number; athlete?: { firstname?: string } }; }
/** Ouvre la page d'autorisation de Strava. Renvoie null si la personne ferme la page. */
export async function connecter(id: string, sec: string): Promise<CleStrava | null> {
  const etat = Math.random().toString(36).slice(2), r = await WebBrowser.openAuthSessionAsync(`${API}/oauth/mobile/authorize?client_id=${encodeURIComponent(id)}&redirect_uri=${encodeURIComponent(RETOUR)}&response_type=code&approval_prompt=auto&scope=read,activity:read_all&state=${etat}`, RETOUR);
  if (r.type !== 'success') return null; const q = new URLSearchParams(r.url.split('?')[1]?.split('#')[0] ?? ''), code = q.get('code'); if (!code || q.get('state') !== etat) throw new Error('Strava n’a pas donné l’autorisation.');
  if (!/activity:read/.test(q.get('scope') ?? '')) throw new Error('Laisse toutes les cases cochées sur la page de Strava, sinon je ne peux pas voir tes activités.');
  const j = await jeton({ client_id: id, client_secret: sec, code, grant_type: 'authorization_code' }), c = { id, secret: sec, acces: j.access_token, relance: j.refresh_token, expire: j.expires_at, nom: j.athlete?.firstname }; cache = null; await garder(c); return c;
}
export async function deconnecter() { const c = await cles(); if (c?.acces) await fetch(`${API}/oauth/deauthorize?access_token=${encodeURIComponent(c.acces)}`, { method: 'POST' }).catch(() => undefined); cache = null; await garder(null); }

let cache: { le: number; l: Activite[] } | null = null;
async function acces(): Promise<string> {
  const c = await cles(); if (!c?.relance) throw new Error('Strava n’est pas connecté.'); if (c.acces && (c.expire ?? 0) * 1000 > Date.now() + 6e4) return c.acces;
  const j = await jeton({ client_id: c.id, client_secret: c.secret, refresh_token: c.relance, grant_type: 'refresh_token' }); await garder({ ...c, acces: j.access_token, relance: j.refresh_token, expire: j.expires_at }); return j.access_token;
}
/**
 * Toutes les activités depuis la création du compte, de la plus récente à la plus ancienne.
 * `suivi` reçoit la liste au fur et à mesure. Une page peut être incomplète : seule une page vide marque la fin.
 */
export async function toutLire(suivi?: (l: Activite[]) => void, frais = false): Promise<Activite[]> {
  if (!frais && cache && Date.now() - cache.le < FRAIS) return cache.l;
  const jetonAcces = await acces(), l = new Map<number, Activite>();
  for (let page = 1; page <= 500; page++) {
    const r = await fetch(`${API}/api/v3/athlete/activities?per_page=${PAGE}&page=${page}`, { headers: { authorization: `Bearer ${jetonAcces}` } });
    if (r.status === 429) throw new Error('Strava limite le nombre de lectures. Réessaie dans un quart d’heure.'); if (r.status === 401) throw new Error('Strava ne reconnaît plus la connexion. Déconnecte puis reconnecte le compte.'); if (!r.ok) throw new Error('Strava ne répond pas. Réessaie plus tard.');
    const n = await r.json() as Record<string, any>[]; if (!n.length) break;
    for (const a of n) l.set(a.id, { id: a.id, nom: String(a.name ?? 'Activité'), type: String(a.sport_type ?? a.type), debut: a.start_date_local ?? a.start_date, km: Math.round((a.distance ?? 0) / 10) / 100, min: (a.moving_time ?? 0) / 60, fc: a.average_heartrate ? Math.round(a.average_heartrate) : undefined, dplus: Math.round(a.total_elevation_gain ?? 0) });
    suivi?.([...l.values()]);
  }
  cache = { le: Date.now(), l: [...l.values()] }; return cache.l;
}
