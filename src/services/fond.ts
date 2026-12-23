import * as Fond from 'expo-background-task';
import * as Taches from 'expo-task-manager';
import { routine } from './coach';
import { charger } from './etat';
import { synchroniser } from './sante';
const NOM = 'foulee-routine';
/** iOS choisit le moment. Si la tâche n'a pas tourné, l'ouverture de l'app fait le même travail. */
Taches.defineTask(NOM, async () => { try { charger(); await synchroniser(); await routine(); return Fond.BackgroundTaskResult.Success; } catch { return Fond.BackgroundTaskResult.Failed; } });
export const activerFond = () => Fond.registerTaskAsync(NOM, { minimumInterval: 60 }).catch(() => undefined);
