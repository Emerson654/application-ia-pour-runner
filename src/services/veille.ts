import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
let n = 0;
/** Garde l'écran allumé pendant que l'IA répond : un iPhone verrouillé couperait la connexion. */
export async function eveille<T>(f: () => Promise<T>): Promise<T> { if (!n++) void activateKeepAwakeAsync('ia').catch(() => undefined); try { return await f(); } finally { if (!--n) void deactivateKeepAwake('ia').catch(() => undefined); } }
