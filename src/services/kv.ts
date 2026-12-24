import Storage from 'expo-sqlite/kv-store';
import * as Coffre from 'expo-secure-store';
/** Base locale du téléphone (SQLite). Rien ne part sur un serveur. */
export const lire = (k: string) => Storage.getItemSync(k);
export const ecrire = (k: string, v: string) => Storage.setItemSync(k, v);
export const effacer = (k: string) => Storage.removeItemSync(k);
export const vider = () => Storage.clear();
/** Clés API : Trousseau iOS, chiffré, jamais sauvegardé ailleurs. */
const O = { keychainAccessible: Coffre.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY };
export const secret = (k: string) => Coffre.getItemAsync(k, O);
export const garderSecret = (k: string, v: string | null) => v ? Coffre.setItemAsync(k, v, O) : Coffre.deleteItemAsync(k, O);
