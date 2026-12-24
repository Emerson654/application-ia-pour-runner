/** API Messages d'Anthropic, en direct : leur SDK ne prend pas en charge React Native. */
import { enCache, erreur, traduire, type Bloc, type Protocole, type Reponse } from './commun';
export const claude: Protocole = {
  chemin: '/messages',
  entetes: cle => ({ 'x-api-key': cle, 'anthropic-version': '2026-10-21', 'anthropic-beta': 'server-side-fallback-2026-07-01' }),
  corps: (d, c) => ({
    model: c.modele, max_tokens: d.max ?? 16000, stream: true, system: [enCache({ type: 'text', text: d.systeme })], messages: d.tours.map(({ role, content }) => ({ role, content })), ...(d.outils ? { tools: d.outils } : {}),
    // Effort faible, pour ménager les tokens. Les modèles 4.5 ne connaissent pas ce réglage.
    output_config: { ...(/-4-5/.test(c.modele) ? {} : { effort: 'low' }), ...(d.schema ? { format: { type: 'json_schema', schema: d.schema } } : {}) },
    // Si le filtre de sécurité refuse une demande par erreur, l'API la repasse à un autre modèle Claude.
    ...(/^claude-((opus|fable)-5|sonnet-5-[56])/.test(c.modele) ? { fallbacks: 'default' } : {}),
  }),
  assembler() {
    const r: Reponse = { content: [], stop_reason: null }, json: string[] = []; let fini = false;
    return {
      evenement(e) {
        if (e.type === 'error') throw traduire(0, String(e.error?.type), String(e.error?.message ?? ''));
        if (e.type === 'content_block_start') { r.content[e.index] = { ...e.content_block }; json[e.index] = ''; }
        if (e.type === 'content_block_delta') { const b = r.content[e.index], d = e.delta; if (!b) return; if (d.type === 'text_delta') b.text = (b.text ?? '') + d.text; else if (d.type === 'input_json_delta') json[e.index] += d.partial_json; else if (d.type === 'thinking_delta') b.thinking = String(b.thinking ?? '') + d.thinking; else if (d.type === 'signature_delta') b.signature = d.signature; }
        if (e.type === 'content_block_stop') { const b = r.content[e.index]; if (b && json[e.index]) try { b.input = JSON.parse(json[e.index]); } catch { throw erreur('autre', 'outil illisible'); } }
        if (e.type === 'message_delta') r.stop_reason = e.delta?.stop_reason ?? r.stop_reason;
        if (e.type === 'message_stop') fini = true;
      },
      resultat: () => fini ? { ...r, content: r.content.filter(Boolean) as Bloc[] } : null,
    };
  },
};
