import * as N from 'expo-notifications';
import { duree, minuscule } from '@/logique/format';
import { aujourdhui, lire } from './etat';
import { versDate } from '@/logique/dates';
N.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }) });
export const demander = async () => (await N.requestPermissionsAsync()).granted;
let suite = Promise.resolve();
/** Reprogramme tous les rappels d'après le planning. Tout se passe sur le téléphone, sans serveur. */
export function programmer(): Promise<void> { return suite = suite.then(async () => {
  const e = lire(); if (!e.profil || !(await N.getPermissionsAsync()).granted) return; await N.cancelAllScheduledNotificationsAsync();
  const a = aujourdhui(), poser = async (jour: string, h: number, m: number, title: string, body: string, url: string) => { const date = versDate(jour); date.setHours(h, m, 0, 0); if (date.getTime() > Date.now() + 6e4) await N.scheduleNotificationAsync({ content: { title, body, data: { url } }, trigger: { type: N.SchedulableTriggerInputTypes.DATE, date } }); };
  // iOS garde 64 rappels au maximum : deux semaines suffisent, l'app les renouvelle à chaque ouverture.
  for (const s of e.seances.filter(x => x.statut === 'prevue' && x.date >= a && x.type !== 'repos').slice(0, 14)) { if (e.rappels.seance) await poser(s.date, 7, 30, s.titre, `${duree(s.min)} aujourd’hui${s.exercices.length && s.type !== 'renfo' ? `, puis ${minuscule(s.exercices[0].nom)}` : ''}.`, '/'); if (e.rappels.ressenti) await poser(s.date, 20, 0, 'Comment c’était ?', `Dis-moi comment s’est passée ta séance : ${minuscule(s.titre)}.`, `/ressenti/${s.id}`); }
  if (e.rappels.bilan && e.modele) await N.scheduleNotificationAsync({ content: { title: 'Ton bilan de la semaine', body: 'Regarde ce que je retiens et valide la semaine prochaine.', data: { url: '/bilan' } }, trigger: { type: N.SchedulableTriggerInputTypes.WEEKLY, weekday: 1, hour: 18, minute: 0 } });
}).catch(() => undefined); }
