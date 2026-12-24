/** L'IA du coach, quelle qu'elle soit. Le reste de l'app ne connaît que ce fichier. */
import { lire, maj } from '../etat';
import { garderSecret, secret } from '../kv';
import { appeler, erreur, ErreurIA, type Connexion, type Demande, type Reponse } from './commun';
import { connexion, fournisseur, modeles, type Modele } from './fournisseurs';
export { enCache, erreur, ErreurIA, image, jsonDe, texteDe, type Bloc, type Tour } from './commun';
export { FOURNISSEURS, fournisseur, reconnaitre, type Modele } from './fournisseurs';
/** Une question minuscule : la clé, le crédit et le modèle sont-ils bons ? */
const essayer = (c: Connexion, cle: string) => { const p = fournisseur(c.fournisseur).protocole; return appeler(p, c, cle, p.corps({ systeme: 'Tu réponds en un mot.', tours: [{ role: 'user', content: 'Réponds seulement : ok' }], max: 400 }, c), 60000); };
/** Vérifie la clé, choisit un modèle et range le tout. */
export async function activer(id: string, cle: string, adresse = ''): Promise<void> {
  const f = fournisseur(id), a = (f.adresse || adresse.trim()).replace(/\/+$/, '').replace(/\/chat\/completions$/, ''); if (!/^https?:\/\/.+/.test(a)) throw new ErreurIA('format', 'Écris l’adresse complète de l’API, qui commence par https.');
  const c = connexion(f, a, await modeles({ fournisseur: f.id, adresse: a }, cle.trim())); if (!c) throw erreur('modele'); await essayer(c, cle.trim()); await garderSecret('ia', cle.trim()); maj({ ia: c, echec: null });
}
export async function retirer() { await garderSecret('ia', null); maj({ ia: null }); }
export async function listerModeles(): Promise<Modele[]> { const c = lire().ia, cle = await secret('ia'); if (!c || !cle) throw erreur('cle'); return modeles(c, cle); }
export async function changerModele(l: Modele[], id: string): Promise<void> { const c = lire().ia, cle = await secret('ia'), n = c && connexion(fournisseur(c.fournisseur), c.adresse, l, id); if (!n || !cle) throw erreur('cle'); await essayer(n, cle); maj({ ia: n, echec: null }); }

/** `patience` : secondes d'attente acceptées si l'IA demande de ralentir. */
export async function generer(d: Demande): Promise<Reponse> {
  const cle = await secret('ia'); let c = lire().ia, simple = false, repris = false; if (!cle || !c) throw erreur('cle');
  for (let essai = 0; ;) try {
    const p = fournisseur(c.fournisseur).protocole, corps = p.corps(d, c); if (simple) { delete corps.response_format; delete corps.max_tokens; }
    const r = await appeler(p, c, cle, corps, d.delai ?? 180000); if (r.stop_reason === 'refusal') throw erreur('refus'); if (!r.content.length || r.stop_reason === 'schema_enforcement_failed') throw erreur('autre', r.stop_reason === 'max_tokens' ? 'réponse trop longue, coupée' : 'réponse vide'); return r;
  } catch (e) {
    const x: ErreurIA = e instanceof ErreurIA ? e : erreur('autre');
    // Le format imposé et la longueur maximale ne sont pas acceptés partout. Le format est aussi écrit en clair dans les consignes.
    if (x.code === 'format' && !simple && c.fournisseur !== 'claude') { simple = true; continue; }
    // Un modèle gratuit peut disparaître : on prend le suivant.
    if (x.code === 'modele' && !repris && !d.image) { repris = true; const n = connexion(fournisseur(c.fournisseur), c.adresse, (await modeles(c, cle)).filter(m => m.id !== c!.modele)); if (n && c.fournisseur === 'openrouter' && /:free$/.test(n.modele)) { c = n; maj({ ia: n }); continue; } }
    if (x.code === 'modele' && d.image) throw new ErreurIA('modele', 'Aucun modèle disponible ne lit les images sans garder tes données. Écris plutôt les chiffres au coach.');
    const pause = x.code === 'quota' ? x.attendre ?? 20 : x.code === 'autre' ? 2 * (essai + 1) : Infinity; if (essai >= 2 || pause > (d.patience ?? 15)) throw x; essai++; await new Promise(f => setTimeout(f, pause * 1000));
  }
}
