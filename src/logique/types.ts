export type TypeSeance = 'facile' | 'seuil' | 'fractionne' | 'longue' | 'renfo' | 'repos';
export type Zone = 1 | 2 | 3 | 4 | 5;
export type Sensation = 'frais' | 'regulier' | 'pousse';
/** Allures de référence de la personne, de la plus lente à la plus rapide. */
export type Intensite = 'recup' | 'facile' | 'longue' | 'active' | 'seuil' | 'vite';
export type Muscle = 'jambes' | 'pectoraux' | 'dos' | 'epaules' | 'bras' | 'gainage';

/** Un bloc de séance. `fois` > 1 : répété, avec `recup` entre chaque. Allure en secondes par km, [rapide, lente]. */
export interface Etape { nom: string; intensite?: Intensite; fois: number; min: number; metres?: number; zone: Zone; allure?: [number, number]; recup?: number; consigne?: string }
export interface Exercice { nom: string; series: number; reps?: number; secondes?: number; charge?: string; muscle: Muscle; materiel?: string; repere?: string; ajoutePar?: string }
export type Statut = 'prevue' | 'faite' | 'sautee';
export interface Seance {
  id: string; date: string; type: TypeSeance; titre: string; pourquoi: string;
  etapes: Etape[]; exercices: Exercice[]; min: number; km: number;
  statut: Statut; courseId?: string; change?: string; libre?: boolean; exosFaits?: number[];
}
export interface Course { id: string; debut: string; min: number; km: number; fc?: number; fcMax?: number; zones?: number[]; source: string;
  nom?: string; dplus?: number; effort?: number; cadence?: number; calories?: number; materiel?: string;
  /** Secondes de chaque kilomètre, et meilleurs temps réalisés dans la course. */
  splits?: number[]; meilleurs?: Record<string, number>; fichier?: string }
/** Une activité d'un autre sport : date, sport, km, minutes. */
export interface Autre { le: string; sport: string; km: number; min: number }
export interface Ressenti { id: string; date: string; seanceId?: string; effort: number; jambes: string; genes: string[]; mot: string }

export type Quand = 'toutes' | 'courses' | 'renfo';
export interface Regle { nom: string; series: number; reps?: number; secondes?: number; quand: Quand }
export interface Souvenir { id: string; creeLe: string; type: 'regle' | 'muscle' | 'preference' | 'douleur' | 'fait'; texte: string; regle?: Regle; muscle?: Muscle; zone?: string; allures?: Partial<Record<Intensite, [number, number]>> }

export interface Equip { halteres?: number; barre?: number; banc?: boolean; cage?: boolean; kettlebells?: number; traction?: boolean; elastiques?: boolean; box?: boolean; ballon?: boolean; rouleau?: boolean; corde?: boolean; tapisCourse?: boolean; velo?: boolean }
export interface Profil {
  objectif: 'course' | 'progresser' | 'rythme' | 'reprendre';
  distance: '5 km' | '10 km' | 'Semi' | 'Marathon' | 'Trail'; dateCourse?: string; tempsVise?: number;
  jours: number[]; minutesMax: number; jourLong: number | null;
  sensation: Sensation; partCourse: number; equip: Equip; lieu: string;
  volume: 'moins20' | '20a40' | 'plus40'; blessures: string[];
  seuil?: number; fcMax?: number; fcRepos?: number;
}
export type CleSante = 'repos' | 'vfc' | 'sommeil' | 'poids' | 'vo2' | 'graisse';
/** Une valeur par jour et par mesure. `source` : 'Apple Santé' ou 'Capture'. */
export interface Mesure { date: string; v: number; source: string }
export type Sante = Record<CleSante, Mesure[]>;

export interface CarteChangement { genre: 'changement'; date: string; avant: Seance[]; apres: Seance[]; raison: string; etat: 'attente' | 'accepte' | 'garde' | 'annule' }
export interface CarteMemoire { genre: 'memoire'; souvenirId: string; texte: string; annule?: boolean }
export type Carte = CarteChangement | CarteMemoire;
export interface Message { id: string; de: 'moi' | 'coach'; texte: string; le: string; image?: string; cartes?: Carte[]; erreur?: boolean }

export interface Bilan {
  id: string; semaine: string; creeLe: string; titre: string; resume: string; points: string[];
  prochaine: Seance[]; sensation: Sensation; etat: 'propose' | 'valide' | 'auto';
}
/** Le dernier planning écrit par l'IA. `courses` : nombre de courses connues à ce moment. `cycle` : semaines jusqu'à l'objectif. */
export interface PlanIA { le: string; courses: number; message: string; cycle: { lundi: string; phase: string; km: number }[] }
