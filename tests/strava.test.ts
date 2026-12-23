import { readFileSync, readdirSync } from 'node:fs';
import { decode } from '@bibixx/workoutkit/decode';
import { describe, expect, it } from 'vitest';
import { creerSeance } from '../src/logique/moteur';
import { fichierMontre } from '../src/logique/montre';
describe('séparation Strava et IA', () => { it('seul l’écran Strava et Réglages utilisent la clé API', () => { const lus: string[] = []; const voir = (d: string) => readdirSync(d, { withFileTypes: true }).forEach(f => f.isDirectory() ? voir(`${d}/${f.name}`) : /services\/strava'|\.\/strava'/.test(readFileSync(`${d}/${f.name}`, 'utf8')) && lus.push(f.name)); voir('src'); expect(lus.every(f => ['strava.tsx', 'cles.tsx'].includes(f))).toBe(true); expect(readFileSync('src/services/strava.ts', 'utf8')).not.toMatch(/from '\.\/(etat|coach|gemini)'/); }); });
describe('fichier Apple Watch', () => { it('garde les blocs et les durées', () => { const c = { profil: { equip: {} } as never, seuil: 305, souvenirs: [], genes: [], numero: 0 }, s = creerSeance('2027-01-16', 'seuil', 46, c, { blocs: { fois: 3, min: 8, recup: 2 } }), p = decode(fichierMontre(s, 180, '6F9619FF-8B86-D011-B42D-00C04FC964FF')); expect(p.custom?.displayName).toBe('Seuil 3 × 8 min'); expect(p.custom?.blocks[0].iterations).toBe(3); expect(p.custom?.warmup && p.custom?.cooldown).toBeTruthy(); }); });
