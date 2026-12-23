import Svg, { Circle, Path } from 'react-native-svg';
import { useC } from './theme';
export const ICONES = {
  aujourdhui: 'M3 16c3.5 0 4.5-5 8-5s4.5 3 10 1|M3 20h18|C12 6 2.2',
  planning: 'M5 5.500h14a1.5 1.5 0 0 1 1.5 1.500v11.500a1.5 1.5 0 0 1-1.5 1.500h-14a1.5 1.5 0 0 1-1.5-1.500v-11.500a1.5 1.5 0 0 1 1.5-1.500z|M3.5 10h17|M8 3.500v3.500M16 3.500v3.5',
  sante: 'M12 20s-8-4.7-8-10.600a4.4 4.4 0 0 1 8-2.5 4.4 4.4 0 0 1 8 2.500c0 5.9-8 10.6-8 10.600z',
  donnees: 'M4 4v16h16|M7.5 15.500c2.5 0 2.5-5 5-5s2.5 2 4 2 2-5 3.5-5',
  coach: 'M12 4c5 0 8.5 3.1 8.5 7.200s-3.5 7.2-8.5 7.200c-1 0-2-.1-2.9-.4L5 20l.9-3.700c-1.5-1.3-2.4-3.1-2.4-5.100C3.5 7.1 7 4 12 4z|C12 11.2 1.3',
  reglages: 'M4 7.500h8M17 7.500h3M4 16.500h3M12 16.500h8|C14.5 7.5 2.3|C9.5 16.5 2.3',
  retour: 'M14.5 5.5 8 12l6.5 6.5', suite: 'M9.5 5.5 16 12l-6.5 6.5',
  plus: 'M12 5v14M5 12h14', moins: 'M5 12h14', valide: 'M5 12.5 10 17.5 19.5 7', fermer: 'M6 6l12 12M18 6 6 18',
  photo: 'M4.5 8h3l1.5-2.500h6L16.5 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z|C12 13 3.3',
  envoyer: 'M12 19V5.500M6 11l6-6 6 6',
  montre: 'M8 7.500h8a1.5 1.5 0 0 1 1.5 1.500v6a1.5 1.5 0 0 1-1.5 1.500H8A1.5 1.5 0 0 1 6.5 15V9A1.5 1.5 0 0 1 8 7.500z|M8.5 7.5 9.2 3.500h5.600l.7 4M8.5 16.500l.7 4h5.600l.7-4|M12 10v2.300l1.5 1',
  sommeil: 'M19.5 14.500A8 8 0 0 1 9.5 4.500a8 8 0 1 0 10 10z',
  poids: 'M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z|M8 10.500a4.5 4.5 0 0 1 8 0z|M12 10.500l1.2-2',
  facile: 'M3 15c4 0 5-3 9-3s5 1.5 9 1.5|C12 7.5 1.8',
  fractionne: 'M3 18h3V8h3v10h3V8h3v10h3V8h3',
  seuil: 'M3 18h4l2.5-9h5L17 18h4',
  longue: 'M3 18 9 8l3.5 5L15.5 9 21 18z',
  renfo: 'M7 7.500v9M17 7.500v9M4 9.500v5M20 9.500v5M7 12h10',
  repos: 'M4 17.500h16|M6 14a6 6 0 0 1 12 0|M12 4.500v1.500M4.8 8l1.2.9M19.2 8 18 8.9',
  chaussure: 'M3.5 8.500v7a2 2 0 0 0 2 2h13.500a1.5 1.5 0 0 0 1.5-1.500c0-2-1.5-2.7-3.5-3.2-2.8-.7-4.3-2.3-5.5-4.8-1.5 1.5-5 2-8 .5z|M3.5 14.500h17|M11 10.500l1.5-1M13 12.500l1.3-1.2',
  duree: 'C12 13 7|M12 9.500V13l2.5 1.5|M9.5 3.500h5',
  distance: 'C6 18 2|C18 6 2|M8 18h7.500a3 3 0 0 0 0-6h-7a3 3 0 0 1 0-6H16',
  allure: 'M4.5 17.500a8.5 8.5 0 1 1 15 0|M12 14l4-4.5|C12 14 1.3',
  soleil: 'C12 12 3.8|M12 3.500v1.500M12 19v1.500M3.5 12H5M19 12h1.500M6 6l1 1M17 17l1 1M18 6l-1 1M7 17l-1 1',
  gene: 'M8.5 4.5 19.5 15.500a2.8 2.8 0 0 1-4 4L4.5 8.500a2.8 2.8 0 0 1 4-4z|M8.3 12.300l4-4M11.7 15.700l4-4',
  echange: 'M4 8.500h14M14.5 5 18 8.5 14.5 12|M20 15.500H6M9.5 12 6 15.5 9.5 19',
  info: 'C12 12 8.5|M12 11v5|M12 8v.1', objectif: 'M6 20.500V4M6 5h11.500l-2.5 3.7 2.5 3.800H6',
  salle: 'M3.5 11 12 4l8.5 7|M5.5 9.500V20h13V9.5|M9 15h6M9 13v4M15 13v4', deconnecte: 'M4 4l16 16|M7 17h9.500M19 15.500A3.8 3.8 0 0 0 17 9.3 6 6 0 0 0 9 6.500M6.5 9A4.2 4.2 0 0 0 7 17',
} as const;
export type NomIcone = keyof typeof ICONES;
export function Icone({ nom, taille = 24, couleur, plein }: { nom: NomIcone; taille?: number; couleur?: string; plein?: boolean }) {
  const c = useC(), k = couleur ?? c.encre;
  return <Svg width={taille} height={taille} viewBox="0 0 24 24" fill={plein ? k : 'none'} fillOpacity={.25} stroke={k} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">{ICONES[nom].split('|').map((s, i) => { if (s[0] !== 'C') return <Path key={i} d={s} />; const [x, y, r] = s.slice(1).split(' '); return <Circle key={i} cx={x} cy={y} r={r} />; })}</Svg>;
}
const PENTES = ['M3 20h34', 'M3 20c12 0 20-3 34-5', 'M3 20c10 0 20-7 34-9', 'M3 20c10 0 17-12 34-14', 'M3 20c12 0 15-16 34-18'];
const COUREUR = [[24, 14.5], [25, 11.7], [25, 8.5], [25, 5.5], [24.5, 2.5]];
/** L'effort perçu, du plat à la côte. */
export function Pente({ n, taille = 40 }: { n: number; taille?: number }) {
  const c = useC(), q = COUREUR[n - 1], d = PENTES[n - 1];
  return <Svg viewBox="0 -3 40 27" width={taille} height={taille * 27 / 40}><Path d={d + 'V23H3z'} fill={c.ciel} /><Path d={d} fill="none" stroke={c.encre} strokeWidth={2} strokeLinecap="round" /><Circle cx={q[0]} cy={q[1]} r={3} fill={c.piste} /></Svg>;
}
export function Marque({ taille = 64 }: { taille?: number }) { const c = useC(); return <Svg width={taille} height={taille} viewBox="0 0 64 64"><Path d="M4 50C18 50 22 28 35 28s13 9 25 9v13a10 10 0 0 1-10 10H14A10 10 0 0 1 4 50z" fill={c.piste} /><Circle cx={35} cy={15} r={8} fill={c.encre} /></Svg>; }
