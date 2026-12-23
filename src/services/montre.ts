import { randomUUID } from 'expo-crypto';
import { File, Paths } from 'expo-file-system';
import * as Partage from 'expo-sharing';
import { fichierMontre } from '@/logique/montre';
import type { Seance } from '@/logique/types';
import { fcMax } from './etat';
export async function envoyerMontre(s: Seance) {
  const f = new File(Paths.cache, `${s.titre.normalize('NFD').replace(/[^\w ]/g, '').replace(/\s+/g, '-') || 'Seance'}.workout`); if (f.exists) f.delete(); f.create(); await f.write(fichierMontre(s, fcMax(), randomUUID()));
  await Partage.shareAsync(f.uri, { dialogTitle: s.titre });
}
