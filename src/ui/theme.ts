import { useColorScheme } from 'react-native';
const clair = { fond: '#FFFFFF', surface: '#F5F3EF', surfaceHaute: '#FFFFFF', ciel: '#BFE1F6', cielClair: '#E6F3FB', encre: '#12212E', encreDouce: '#4B5964', trait: '#E2DFD8', traitFort: '#6E7981', piste: '#C93621', surPiste: '#FFFFFF', pisteDouce: '#FBE3DD', bien: '#1F7A4D', actif: '#2B9A57', attention: '#8A5A00', attentionDouce: '#FBEFD6',
  facile: '#3A8CC7', seuil: '#C98500', renfo: '#7A4FA0', fractionne: '#D63F2A', longue: '#1E5FA8', repos: '#6E7981', z1: '#F4CDC3', z2: '#EDA593', z3: '#E07A64', z4: '#C93621', z5: '#86200F', verre: 'rgba(255,255,255,0.94)', verreBord: 'rgba(18,33,46,0.1)', barre: '#DD8071',
  mur: '#E3ECF0', sol: '#E9DCC8', bois: '#D9A968', cadre: '#3D4F5C', metal: '#BFC9CE', caoutchouc: '#26343F', toile: '#3A8CC7', plante: '#4E9A5B', c1: '#90C1E4', c2: '#6394C9', c3: '#26343F' };
export type Couleurs = typeof clair;
const sombre: Couleurs = { fond: '#0B141B', surface: '#16232D', surfaceHaute: '#223440', ciel: '#1C4766', cielClair: '#143142', encre: '#EEF4F7', encreDouce: '#A9B8C2', trait: '#2A3B47', traitFort: '#8597A6', piste: '#FF7E66', surPiste: '#2A0B05', pisteDouce: '#43231F', bien: '#6FCB98', actif: '#30A862', attention: '#E8B45A', attentionDouce: '#3A2E17',
  facile: '#4F9FD9', seuil: '#C98F1A', renfo: '#9B6BC9', fractionne: '#EE5F47', longue: '#3E74D0', repos: '#8597A6', z1: '#5E3029', z2: '#8C4234', z3: '#BD5743', z4: '#FF7E66', z5: '#FFC4B6', verre: 'rgba(28,43,54,0.94)', verreBord: 'rgba(255,255,255,0.14)', barre: '#A65C50',
  mur: '#2A4252', sol: '#54483C', bois: '#A97B45', cadre: '#8296A4', metal: '#C6D2D9', caoutchouc: '#17232C', toile: '#4F9FD9', plante: '#5DA96B', c1: '#2D648C', c2: '#305FA0', c3: '#17232C' };
/** Le thème suit toujours celui de l'iPhone. */
export const useC = (): Couleurs => useColorScheme() === 'dark' ? sombre : clair;
export const useSombre = () => useColorScheme() === 'dark';
export const TITRE = 'FunnelDisplay_600SemiBold', TITRE5 = 'FunnelDisplay_500Medium';
const rgb = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const mele = (a: string, b: string, p: number) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * p).toString(16).padStart(2, '0')).join(''); };
export const voile = (h: string, a: number) => `rgba(${rgb(h).join(',')},${a})`;
