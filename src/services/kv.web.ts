/** Aperçu navigateur, réservé aux tests. */
export const lire = (k: string) => localStorage.getItem(k);
export const ecrire = (k: string, v: string) => localStorage.setItem(k, v);
export const effacer = (k: string) => localStorage.removeItem(k);
export const vider = async () => localStorage.clear();
export const secret = async (k: string) => localStorage.getItem('secret:' + k);
export const garderSecret = async (k: string, v: string | null) => v ? localStorage.setItem('secret:' + k, v) : localStorage.removeItem('secret:' + k);
