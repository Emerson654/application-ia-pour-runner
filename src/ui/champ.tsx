import { useState } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';
import { T } from './base';
import { useC } from './theme';
export function Champ({ label, aide, unite, style, ...p }: TextInputProps & { label: string; aide?: string; unite?: string }) { const c = useC(), [f, setF] = useState(false); return <View style={{ gap: 8 }}><T v="fort">{label}</T><View style={{ flexDirection: 'row', alignItems: 'center', borderRadius: 14, borderWidth: 2, borderColor: f ? c.piste : 'transparent', backgroundColor: c.surface, paddingRight: unite ? 14 : 0 }}><TextInput accessibilityLabel={label} autoCorrect={false} autoCapitalize="none" placeholderTextColor={c.encreDouce} {...p} onFocus={e => { setF(true); p.onFocus?.(e); }} onBlur={e => { setF(false); p.onBlur?.(e); }} style={[{ flex: 1, minHeight: 50, paddingHorizontal: 14, fontSize: 17, color: c.encre }, style]} />{unite && <T doux>{unite}</T>}</View>{aide && <T v="note" doux>{aide}</T>}</View>; }
/** « 50:25 » ou « 1:54:40 » en secondes. */
export const lireChrono = (s: string): number | undefined => { const m = s.trim().replace(/[hH]/g, ':').replace(/[^\d:]/g, '').split(':').map(Number); if (m.length < 2 || m.length > 3 || m.some(x => !Number.isFinite(x))) return undefined; const t = m.length === 3 ? m[0] * 3600 + m[1] * 60 + m[2] : m[0] * 60 + m[1]; return t > 0 ? t : undefined; };
/** « 11/04/2027 » en « 2027-04-11 ». */
export const lireJour = (s: string): string | undefined => { const m = /^\s*(\d{1,2})[/. -](\d{1,2})[/. -](\d{4})\s*$/.exec(s); if (!m) return undefined; const d = new Date(+m[3], +m[2] - 1, +m[1], 12); return d.getDate() === +m[1] && d.getMonth() === +m[2] - 1 ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : undefined; };
export const ecrireJour = (s?: string) => s ? s.split('-').reverse().join('/') : '';
