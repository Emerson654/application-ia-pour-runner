import { readFileSync, readdirSync } from 'node:fs';
import { decode } from '@bibixx/workoutkit/decode';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { creerSeance } from '../src/logique/moteur';
import { fichierMontre } from '../src/logique/montre';
const secrets = new Map<string, string>();
const { ouvrirSession, ouvrirPage } = vi.hoisted(() => ({ ouvrirSession: vi.fn(), ouvrirPage: vi.fn() }));
vi.mock('expo-web-browser', () => ({ openAuthSessionAsync: ouvrirSession, openBrowserAsync: ouvrirPage }));
vi.mock('../src/services/kv', () => ({ secret: async (k: string) => secrets.get(k) ?? null, garderSecret: async (k: string, v: string | null) => { if (v) secrets.set(k, v); else secrets.delete(k); } }));
const lireTout = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap(f => f.isDirectory() ? lireTout(`${d}/${f.name}`) : [`${d}/${f.name}`]);
const rep = (corps: unknown, status = 200) => ({ ok: status < 400, status, json: async () => corps });
describe('séparation Strava et IA', () => {
  const usages = lireTout('src').flatMap(f => [...readFileSync(f, 'utf8').matchAll(/import (.*?) from '[^']*\/strava'/g)].map(m => ({ f, noms: m[1] })));
  it('aucun service ne lit la connexion Strava', () => { expect(usages.length).toBeGreaterThan(3); expect(usages.filter(u => u.f.startsWith('src/services/'))).toEqual([]); expect(readFileSync('src/services/strava.ts', 'utf8')).not.toMatch(/from '\.\/(etat|coach|gemini)'/); });
  it('seule la page Strava lit les activités', () => { expect(usages.filter(u => /toutLire|cles|type Activite/.test(u.noms)).map(u => u.f)).toEqual(['src/app/strava.tsx']); expect(readFileSync('src/app/strava.tsx', 'utf8')).not.toMatch(/\bmaj\(|services\/(coach|gemini)'/); });
});
describe('connexion Strava', () => {
  beforeEach(() => { secrets.clear(); vi.unstubAllGlobals(); ouvrirSession.mockReset(); });
  const retour = (scope: string) => ouvrirSession.mockImplementation(async (u: string) => ({ type: 'success', url: `foulee://localhost/strava?state=${new URL(u).searchParams.get('state')}&code=abc&scope=${scope}` }));
  it('demande l’accès, échange le code et lit toutes les pages', async () => {
    retour('read,activity:read_all'); const pages: Record<string, unknown[]> = { 1: [{ id: 3, name: 'Longue', sport_type: 'Run', start_date_local: '2026-12-20T09:00:00Z', distance: 15010, moving_time: 5400, average_heartrate: 141.6, total_elevation_gain: 88 }], 2: [{ id: 2, name: 'Vélo', sport_type: 'Ride', start_date_local: '2020-05-02T09:00:00Z', distance: 30000, moving_time: 3600 }, { id: 1, name: 'La première', sport_type: 'Run', start_date_local: '2016-01-02T09:00:00Z', distance: 5000, moving_time: 1800 }] };
    const f = vi.fn(async (u: string, _o?: { body?: string; headers?: Record<string, string> }) => u.endsWith('/oauth/token') ? rep({ access_token: 'acces', refresh_token: 'relance', expires_at: Date.now() / 1000 + 21600, athlete: { firstname: 'Papa' } }) : rep(pages[new URL(u).searchParams.get('page')!] ?? [])); vi.stubGlobal('fetch', f);
    const m = await import('../src/services/strava'); expect((await m.connecter('123', 'secret'))?.nom).toBe('Papa'); const u = new URL(ouvrirSession.mock.calls[0][0]); expect(new URL(u.searchParams.get('redirect_uri')!).hostname).toBe('localhost'); expect(JSON.parse(f.mock.calls[0][1]!.body!)).toMatchObject({ client_id: '123', client_secret: 'secret', code: 'abc', grant_type: 'authorization_code' });
    const suivi: number[] = [], l = await m.toutLire(x => suivi.push(x.length)); expect(suivi).toEqual([1, 3]); expect(l.map(a => a.nom)).toEqual(['Longue', 'Vélo', 'La première']); expect(l[0]).toMatchObject({ km: 15.01, min: 90, fc: 142, dplus: 88 }); expect(f.mock.calls[1][1]!.headers!.authorization).toBe('Bearer acces');
    const n = f.mock.calls.length; await m.toutLire(); expect(f.mock.calls.length).toBe(n); await m.deconnecter(); expect(secrets.size).toBe(0); await expect(m.toutLire()).rejects.toThrow('pas connecté');
  });
  it('renouvelle un accès expiré et garde le nouveau', async () => { secrets.set('strava', JSON.stringify({ id: '1', secret: 's', acces: 'vieux', relance: 'r1', expire: 10 })); const f = vi.fn(async (u: string) => u.endsWith('/oauth/token') ? rep({ access_token: 'neuf', refresh_token: 'r2', expires_at: Date.now() / 1000 + 21600 }) : rep([])); vi.stubGlobal('fetch', f); await (await import('../src/services/strava')).toutLire(undefined, true); expect(JSON.parse(secrets.get('strava')!)).toMatchObject({ acces: 'neuf', relance: 'r2' }); });
  it('explique quand une case est décochée ou la limite atteinte', async () => { const m = await import('../src/services/strava'); retour('read'); await expect(m.connecter('1', 's')).rejects.toThrow('cases cochées'); secrets.set('strava', JSON.stringify({ id: '1', secret: 's', acces: 'a', relance: 'r', expire: Date.now() })); vi.stubGlobal('fetch', async () => rep({}, 429)); await expect(m.toutLire(undefined, true)).rejects.toThrow('quart d’heure'); });
  it('ouvre le site dans l’app, jamais dans l’app Strava', async () => { (await import('../src/services/strava')).ouvrirSite('archive'); expect(ouvrirPage).toHaveBeenCalledWith('https://www.strava.com/athlete/delete_your_account'); const l = lireTout('src').filter(f => /Linking\.openURL\(['`]https:\/\/www\.strava\.com\/(settings|athlete\/)/.test(readFileSync(f, 'utf8'))); expect(l).toEqual([]); });
});
describe('fichier Apple Watch', () => { it('garde les blocs et les durées', () => { const c = { profil: { equip: {} } as never, seuil: 305, souvenirs: [], genes: [], numero: 0 }, s = creerSeance('2027-01-16', 'seuil', 46, c, { blocs: { fois: 3, min: 8, recup: 2 } }), p = decode(fichierMontre(s, 180, '6F9619FF-8B86-D011-B42D-00C04FC964FF')); expect(p.custom?.displayName).toBe('Seuil 3 × 8 min'); expect(p.custom?.blocks[0].iterations).toBe(3); expect(p.custom?.warmup && p.custom?.cooldown).toBeTruthy(); }); });
