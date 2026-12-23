import { router, Tabs } from 'expo-router';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Point, T, toc, Verre } from '@/ui/base';
import { Icone, type NomIcone } from '@/ui/icones';
import { useC } from '@/ui/theme';
const ONGLETS: Record<string, [NomIcone, string, string]> = { index: ['aujourdhui', 'Aujourd’hui', 'Parler au coach'], planning: ['planning', 'Planning', 'Déplacer ou changer une séance'], sante: ['sante', 'Santé', 'Demander ce que ça veut dire'], donnees: ['donnees', 'Données', 'Une question sur tes chiffres ?'] };
export default function Disposition() {
  const c = useC(), m = useSafeAreaInsets();
  return <Tabs screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: c.fond } }} tabBar={({ state, emitter, navigateToTab }) => <View pointerEvents="box-none" style={{ position: 'absolute', left: 20, right: 20, bottom: Math.max(m.bottom - 8, 14), gap: 8 }}>
    <Verre style={{ borderRadius: 26 }}><View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 50, paddingLeft: 14, paddingRight: 4 }}><Pressable accessibilityRole="button" accessibilityLabel="Parler au coach" onPress={() => router.push('/coach')} style={{ flex: 1, minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12 }}><Point /><T style={{ fontSize: 16, flex: 1 }} doux numberOfLines={1}>{ONGLETS[state.routes[state.index].name]?.[2]}</T></Pressable><Pressable accessibilityRole="button" accessibilityLabel="Ajouter depuis une capture d’écran" onPress={() => router.push('/capture')} style={{ width: 46, height: 48, alignItems: 'center', justifyContent: 'center' }}><Icone nom="photo" taille={22} /></Pressable></View></Verre>
    <Verre style={{ borderRadius: 34 }}><View accessibilityRole="tablist" style={{ flexDirection: 'row', gap: 2, padding: 4 }}>{state.routes.map((r, i) => { const o = ONGLETS[r.name], on = i === state.index; if (!o) return null; return <Pressable key={r.key} accessibilityRole="tab" accessibilityLabel={o[1]} accessibilityState={{ selected: on }} onPress={() => { const e = emitter.emit({ type: 'tabPress', target: r.key, canPreventDefault: true }); if (!on && !e.defaultPrevented) { toc(); navigateToTab(r.key); } }} style={{ flex: 1, minHeight: 54, borderRadius: 30, alignItems: 'center', justifyContent: 'center', gap: 2, backgroundColor: on ? c.pisteDouce : 'transparent' }}><Icone nom={o[0]} couleur={on ? c.piste : c.encreDouce} plein={on} /><T maxFontSizeMultiplier={1.2} style={{ fontSize: 11, lineHeight: 13, fontWeight: on ? '600' : '500' }} couleur={on ? c.piste : c.encreDouce}>{o[1]}</T></Pressable>; })}</View></Verre></View>}>
    {Object.keys(ONGLETS).map(n => <Tabs.Screen key={n} name={n} />)}</Tabs>;
}
