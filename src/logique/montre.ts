import { Distance, Duration, HeartRate, HeartRateRangeAlert, Speed, SpeedRangeAlert, Step, TimeGoal, WorkoutPlan } from '@bibixx/workoutkit';
import { encode } from '@bibixx/workoutkit/encode';
import { plageFc } from './allures';
import type { Etape, Seance, Zone } from './types';
/** Fichier .workout d'Apple : la séance s'ouvre dans l'app Exercice de l'Apple Watch, étape par étape. */
export function fichierMontre(s: Seance, fcMax: number, id: string): Uint8Array {
  const plan = new WorkoutPlan({ referenceId: id }), c = plan.asCustom({ activity: 'running', location: 'outdoor', displayName: s.titre.replace(/\u00a0/g, ' ') });
  const but = (min: number) => new TimeGoal(new Duration(Math.round(min * 60), 'seconds'));
  const vitesse = (a: number) => new Speed(new Distance(1000 / a, 'meters'), new Duration(1, 'seconds'));
  // Facile : on guide au cœur. Rapide : on guide à l'allure, le cœur réagit trop tard.
  const alerte = (e: Etape) => { if (e.zone >= 3 && e.allure) return new SpeedRangeAlert(vitesse(e.allure[1]), vitesse(e.allure[0])); const [a, b] = plageFc(e.zone as Zone, fcMax); return new HeartRateRangeAlert(new HeartRate(a), new HeartRate(b)); };
  // Le premier et le dernier bloc servent d'échauffement et de retour au calme, sauf s'ils se répètent ou s'il n'y a rien d'autre.
  const l = [...s.etapes], premiere = l.length > 1 && l[0].fois === 1 ? l.shift() : undefined, der = l.length > 1 && l[l.length - 1].fois === 1 ? l.pop() : undefined;
  if (premiere) c.warmup = new Step(but(premiere.min), premiere.nom, alerte(premiere));
  for (const e of l) { const b = c.addBlock(e.fois); b.addStep('work', but(e.min), e.nom, alerte(e)); if (e.recup) b.addStep('recovery', but(e.recup), 'Trot'); }
  if (der) c.cooldown = new Step(but(der.min), der.nom, alerte(der));
  return encode(plan);
}
