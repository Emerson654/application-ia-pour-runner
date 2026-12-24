/** L'IA du coach, quelle qu'elle soit. Le reste de l'app ne connaît que ce fichier. */
import { lire, maj } from '../etat';
import { garderSecret, secret } from '../kv';
import { eveille } from '../veille';
import { appeler, erreur, ErreurIA, type Connexion, type Demande, type Reponse } from './commun';
import { connexion, fournisseur, modeles, type Modele } from './fournisseurs';
export { enCache, erreur, ErreurIA, image, jsonDe, texteDe, type Bloc, type Tour } from './commun';
export { FOURNISSEURS, fournisseur, reconnaitre, type Modele } from './fournisseurs';
/** La clé et le crédit sont-ils bons ? Un modèle saturé n'est pas une mauvaise clé. */
async function verifier(c: Connexion, cle: string) {
  if (c.fournisseur === 'openrouter') { let r: Response; try { r = await fetch(`${c.adresse}/key`, { headers: { authorization: `Bearer ${cle}` } }); } catch { throw erreur('reseau'); } if (r.status === 401 || r.status === 403) throw erreur('cle'); if (/:free$/.test(c.modele)) return; }
  const p = fournisseur(c.fournisseur).protocole; try { await appeler(p, c, cle, p.corps({ systeme: 'Tu réponds en un mot.', tours: [{ role: 'user', content: 'Réponds seulement : ok' }], max: 400 }, c), 60000); } catch (e) { if (!(e instanceof ErreurIA) || e.code !== 'quota') throw e; }
}
/** Vérifie la clé, choisit un modèle et range le tout. */
export async function activer(id: string, cle: string, adresse = ''): Promise<void> {
  const f = fournisseur(id), a = (f.adresse || adresse.trim()).replace(/\/+$/, '').replace(/\/chat\/completions$/, ''); if (!/^https?:\/\/.+/.test(a)) throw new ErreurIA('format', 'Écris l’adresse complète de l’API, qui commence par https.');
  const c = connexion(f, a, await modeles({ fournisseur: f.id, adresse: a }, cle.trim())); if (!c) throw erreur('modele'); await verifier(c, cle.trim()); await garderSecret('ia', cle.trim()); repos.clear(); maj({ ia: c, echec: null });
}
export async function retirer() { await garderSecret('ia', null); maj({ ia: null }); }
export async function listerModeles(): Promise<Modele[]> { const c = lire().ia, cle = await secret('ia'); if (!c || !cle) throw erreur('cle'); return modeles(c, cle); }
export async function changerModele(l: Modele[], id: string): Promise<void> { const c = lire().ia, cle = await secret('ia'), n = c && connexion(fournisseur(c.fournisseur), c.adresse, l, id); if (!n || !cle) throw erreur('cle'); await verifier(n, cle); repos.clear(); maj({ ia: { ...n, ...(c!.ouvert ? { ouvert: true } : {}) }, echec: null }); }
/** Accepter ou non les modèles gratuits qui peuvent garder les données. */
export const ouvrir = (oui: boolean) => { const c = lire().ia; if (c) { repos.clear(); maj({ ia: { ...c, ouvert: oui || undefined } }); } };

/** Modèles saturés ou en panne, et jusqu'à quand les laisser tranquilles. */
const repos = new Map<string, number>();
const GRAVES = ['cle', 'credit', 'jour', 'refus', 'reseau'];
/** Pose la question à un modèle. Le format imposé et la longueur maximale ne sont pas acceptés partout : on réessaie sans, le format étant aussi écrit en clair. */
async function demander(d: Demande, c: Connexion, cle: string, simple = false): Promise<Reponse> {
  const p = fournisseur(c.fournisseur).protocole, corps = p.corps(d, c); if (simple) { delete corps.response_format; delete corps.max_tokens; }
  try { const r = await appeler(p, c, cle, corps, d.delai ?? 180000); if (r.stop_reason === 'refusal') throw erreur('refus'); if (!r.content.length || r.stop_reason === 'schema_enforcement_failed') throw erreur('autre', r.stop_reason === 'max_tokens' ? 'réponse trop longue, coupée' : 'réponse vide'); return { ...r, par: c.modele }; }
  catch (e) { if (e instanceof ErreurIA && e.code === 'format' && !simple && c.fournisseur !== 'claude') return demander(d, c, cle, true); throw e instanceof ErreurIA ? e : erreur('autre'); }
}
/** Les modèles gratuits changent souvent : on relit le catalogue tous les trois jours, en gardant le choix de la personne s'il existe encore. */
async function rafraichir(cle: string) {
  const c = lire().ia; if (!c?.secours || Date.now() - (c.vu ?? 0) < 2592e5) return; const l = await modeles(c, cle).catch(() => null); if (!l) return;
  const f = fournisseur(c.fournisseur), n = connexion(f, c.adresse, l, c.modele) ?? connexion(f, c.adresse, l); if (n?.secours) maj({ ia: { ...n, ...(c.ouvert ? { ouvert: true } : {}) } });
}
/** `patience` : secondes d'attente acceptées au total, quand tout est saturé. */
export const generer = (d: Demande): Promise<Reponse> => eveille(() => chercher(d));
async function chercher(d: Demande): Promise<Reponse> {
  const cle = await secret('ia'); if (cle) await rafraichir(cle); const c = lire().ia; if (!cle || !c) throw erreur('cle');
  const tous: Connexion[] = [c, ...(c.secours ?? []).map(s => ({ fournisseur: c.fournisseur, adresse: c.adresse, ouvert: c.ouvert, ...s }))], l = d.image && c.secours ? tous.filter(x => x.image) : tous; let reste = d.patience ?? 20, dernier: ErreurIA | null = null;
  if (!l.length) throw new ErreurIA('modele', 'Aucun modèle gratuit ne lit les images en ce moment. Écris plutôt les chiffres au coach.');
  for (let tour = 0; ; tour++) {
    const prets = l.filter(x => (repos.get(x.modele) ?? 0) <= Date.now()); let pause = 6 * (tour + 1);
    for (const x of prets.length ? prets : l) try { return await demander(d, x, cle); } catch (e) {
      const k = e as ErreurIA; if (GRAVES.includes(k.code) || l.length === 1 && (k.code === 'modele' || k.code === 'format')) throw k;
      // Absent ou interdit par les règles de confidentialité : inutile d'y revenir avant demain. Saturé : une minute.
      if (l.length > 1) repos.set(x.modele, Date.now() + (k.code === 'modele' || k.code === 'format' ? 864e5 : Math.max(60, k.attendre ?? 0) * 1000)); else pause = k.attendre ?? (k.code === 'quota' ? 20 : 2 * (tour + 1)); if (!dernier || k.code === 'quota' || dernier.code === 'modele') dernier = k;
    }
    if (pause > reste) throw c.secours && !c.ouvert && dernier?.code === 'quota' ? new ErreurIA('quota', 'Les modèles gratuits sont saturés pour le moment. Réessaie un peu plus tard, ou accepte plus de modèles dans Réglages, « Clés et connexions ».') : dernier!; reste -= pause; await new Promise(f => setTimeout(f, pause * 1000));
  }
}
