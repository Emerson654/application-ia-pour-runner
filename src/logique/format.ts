export const N = '\u00a0';
export const virgule = (v: number, dec = 1) => (Math.round(v * 10 ** dec) / 10 ** dec).toString().replace('.', ',');
export const allure = (s: number) => { const t = Math.round(s); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
export const plage = (a?: [number, number]) => a ? `${allure(a[0])} à ${allure(a[1])}${N}/km` : '';
export const duree = (min: number) => { const m = Math.round(min); return m >= 60 ? `${Math.floor(m / 60)}${N}h${m % 60 ? N + String(m % 60).padStart(2, '0') : ''}` : `${m}${N}min`; };
export const chrono = (sec: number) => { const s = Math.round(sec), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return `${h ? h + ':' + String(m).padStart(2, '0') : m}:${String(s % 60).padStart(2, '0')}`; };
/** Un temps de course : « 1 h 50 » s'il est rond, « 1:54:40 » sinon. */
export const temps = (sec: number) => sec >= 3600 && sec % 60 === 0 ? duree(sec / 60) : chrono(sec);
/** « 5:30 », « 5'30 » ou « 5:30 /km » en secondes. Rien si l'allure n'est pas crédible. */
export const lireAllure = (s?: unknown): number | undefined => { const m = /(\d{1,2})\s*[:'’hm]\s*(\d{2})/.exec(String(s ?? '')), t = m ? +m[1] * 60 + +m[2] : NaN; return t >= 150 && t <= 900 ? t : undefined; };
export const minuscule = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
let n = 0;
export const ident = (p: string) => `${p}-${Date.now().toString(36)}${(n++).toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
