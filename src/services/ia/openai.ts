/** API « chat completions », née chez OpenAI et reprise par presque tout le monde : OpenRouter, Gemini, Mistral, Groq… */
import { traduire, type Bloc, type Demande, type Protocole, type Reponse, type Tour } from './commun';
type M = Record<string, unknown>;
const contenu = (b: Bloc[]): unknown => b.some(x => x.type === 'image') ? b.map(x => x.type === 'image' ? { type: 'image_url', image_url: { url: `data:${(x.source as any).media_type};base64,${(x.source as any).data}` } } : { type: 'text', text: x.text }) : b.map(x => x.text).join('\n\n');
function messages(d: Demande, modele: string): M[] {
  // Toutes ne savent pas imposer un format : on l'écrit aussi en clair.
  const out: M[] = [{ role: 'system', content: d.schema ? `${d.systeme}\n\nRéponds uniquement avec un objet JSON valide, sans texte autour, conforme à ce schéma :\n${JSON.stringify(d.schema)}` : d.systeme }];
  const ajouter = (role: string, c: unknown) => { const p = out[out.length - 1]; if (p.role === role && !p.tool_calls && typeof p.content === 'string' && typeof c === 'string') p.content += `\n\n${c}`; else out.push({ role, content: c }); };
  // La réflexion d'un modèle ne se transmet pas à un autre.
  const tour = (t: Tour) => { if (t.brut) { const { reasoning_details, extra_content, ...reste } = t.brut; out.push(t.par && t.par !== modele ? reste : { ...reste, ...(reasoning_details ? { reasoning_details } : {}), ...(extra_content ? { extra_content } : {}) }); return; } if (typeof t.content === 'string') return ajouter(t.role, t.content); const r = t.content.filter(b => b.type === 'tool_result'); r.forEach(b => out.push({ role: 'tool', tool_call_id: b.tool_use_id, content: b.content })); const x = t.content.filter(b => b.type !== 'tool_result'); if (x.length) ajouter(t.role, contenu(x)); };
  d.tours.forEach(tour); return out;
}
/** Fusionne les morceaux d'une liste envoyée en continu : même `index`, même élément. */
function fondre(l: M[], morceaux: M[]) { for (const m of morceaux) { const i = typeof m.index === 'number' ? m.index : l.length, d = l[i] ??= {}; for (const [k, v] of Object.entries(m)) d[k] = typeof v === 'string' && typeof d[k] === 'string' && ['arguments', 'text', 'summary', 'data'].includes(k) ? d[k] + v : v && typeof v === 'object' && !Array.isArray(v) ? { ...(d[k] as M), ...(v as M), ...(k === 'function' && typeof (d[k] as M)?.arguments === 'string' ? { arguments: String((d[k] as M).arguments) + String((v as M).arguments ?? ''), name: (d[k] as M).name || (v as M).name } : {}) } : v ?? d[k]; } }
const FINS: Record<string, string> = { tool_calls: 'tool_use', length: 'max_tokens', content_filter: 'refusal' };
export const openai: Protocole = {
  chemin: '/chat/completions',
  entetes: cle => ({ authorization: `Bearer ${cle}` }),
  corps: (d, c) => {
    // Un planning mérite un peu plus de réflexion, sans faire attendre dix minutes.
    const or = c.fournisseur === 'openrouter', effort = (d.soigne ? ['medium', 'low', 'high'] : ['low', 'minimal', 'medium', 'high']).find(x => c.efforts?.includes(x));
    return {
      model: c.modele, stream: true, [c.fournisseur === 'openai' ? 'max_completion_tokens' : 'max_tokens']: d.max ?? 16000, messages: messages(d, c.modele),
      ...(d.outils ? { tools: d.outils.map(o => ({ type: 'function', function: { name: o.name, description: o.description, parameters: o.input_schema } })) } : {}),
      ...(d.schema ? { response_format: { type: 'json_schema', json_schema: { name: 'reponse', strict: false, schema: d.schema } } } : {}),
      // OpenRouter : un hébergeur qui ne garde rien, ou au moins qui n'apprend pas avec les données, sauf accord de la personne.
      ...(or && (c.prive || !c.ouvert) ? { provider: c.prive ? { zdr: true } : { data_collection: 'deny' } } : {}), ...(or && effort ? { reasoning: { effort } } : {}),
    };
  },
  assembler() {
    let texte = '', fin: string | null = null; const appels: M[] = [], reflexion: M[] = []; let extra: M = {};
    return {
      evenement(e) {
        if (e.error) throw traduire(Number(e.error.code) || 0, String(e.error.metadata?.error_type ?? e.error.type ?? ''), String(e.error.message ?? ''));
        const x = e.choices?.[0]; if (!x) return; const d = x.delta ?? x.message ?? {}; if (typeof d.content === 'string') texte += d.content; else if (Array.isArray(d.content)) texte += d.content.map((p: M) => p.type === 'text' ? p.text : '').join('');
        if (d.tool_calls) fondre(appels, d.tool_calls); if (Array.isArray(d.reasoning_details)) fondre(reflexion, d.reasoning_details); if (d.extra_content) extra = { extra_content: d.extra_content }; if (x.finish_reason) fin = x.finish_reason;
      },
      resultat(): Reponse | null {
        if (!fin) return null; const l = appels.filter(Boolean).map((a, i) => ({ ...a, index: undefined, id: String(a.id ?? `appel_${i}`), type: 'function', function: a.function as { name: string; arguments?: string } }));
        const outils = l.map((a): Bloc => { let input = {}; try { input = JSON.parse(a.function.arguments || '{}'); } catch { /* l'outil répondra par une erreur, l'IA corrigera */ } return { type: 'tool_use', id: a.id, name: a.function.name, input }; });
        return { content: [...(texte ? [{ type: 'text', text: texte }] : []), ...outils], stop_reason: outils.length && fin !== 'length' ? 'tool_use' : FINS[fin] ?? 'end_turn', brut: { role: 'assistant', content: texte || null, ...(l.length ? { tool_calls: l } : {}), ...(reflexion.length ? { reasoning_details: reflexion.filter(Boolean) } : {}), ...extra } };
      },
    };
  },
};
