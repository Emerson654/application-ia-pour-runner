import { useState } from 'react';
import { Linking, View } from 'react-native';
import { useEtat } from '@/services/etat';
import { activer, changerModele, fournisseur, FOURNISSEURS, listerModeles, ouvrir, reconnaitre, retirer, type Modele } from '@/services/ia';
import { Avis, Bouton, Interrupteur, Lien, Ligne, Liste, Puces, T } from './base';
import { Champ } from './champ';
import { Icone } from './icones';
const NOMS = FOURNISSEURS.map(f => f.nom), parNom = (n: string) => FOURNISSEURS.find(f => f.nom === n)!;
/** Brancher une IA, n'importe laquelle : la clé est vérifiée puis rangée dans le Trousseau. */
export function BrancherIA({ onActive }: { onActive?: () => void }) {
  const ia = useEtat(e => e.ia), [nom, setNom] = useState(NOMS[0]), [k, setK] = useState(''), [url, setUrl] = useState(''), [charge, setCharge] = useState(false), [err, setErr] = useState(''), f = parNom(nom);
  const coller = (v: string) => { setK(v); setErr(''); const id = reconnaitre(v); if (id) setNom(fournisseur(id).nom); };
  const aller = async () => { setCharge(true); setErr(''); try { await activer(f.id, k, url); setK(''); onActive?.(); } catch (e) { setErr(e instanceof Error ? e.message : 'Clé refusée.'); } setCharge(false); };
  if (ia) return <IaActive />;
  return <><Puces options={NOMS} valeur={nom} onChange={n => { setNom(n); setErr(''); }} /><View style={{ gap: 4 }}><T v="fort">{f.prix}</T><T v="detail" doux>{f.note}</T></View>
    {f.id === 'autre' && <Champ label="Adresse de l’API" value={url} onChangeText={setUrl} keyboardType="url" placeholder="https://…/v1" textContentType="none" />}<Champ label={f.id === 'autre' ? 'Clé API' : `Clé API ${f.nom}`} value={k} onChangeText={coller} secureTextEntry placeholder="Colle la clé ici" textContentType="none" />
    {!!err && <Avis ton="attention" titre="Clé non activée">{err}</Avis>}<Bouton genre="principal" pleine titre="Vérifier et activer" inactif={k.trim().length < 12 || f.id === 'autre' && !url.trim()} attente={charge} onPress={() => void aller()} />{f.lien && <Lien titre={`Créer une clé sur ${f.nom}`} onPress={() => void Linking.openURL(f.lien!)} />}
    <T v="detail" doux>{`En l’activant, tu acceptes que tes séances, ton cœur, ton sommeil, ton poids et tes messages soient envoyés à ${f.id === 'autre' ? 'ce service' : f.nom} pour te répondre. La clé reste dans le Trousseau de cet iPhone, chiffrée.`}</T></>;
}
function IaActive() {
  const ia = useEtat(e => e.ia)!, [l, setL] = useState<Modele[] | null>(null), [q, setQ] = useState(''), [charge, setCharge] = useState(''), [err, setErr] = useState('');
  const faire = async (quoi: string, f: () => Promise<void>) => { setCharge(quoi); setErr(''); try { await f(); } catch (e) { setErr(e instanceof Error ? e.message : 'Réessaie dans un instant.'); } setCharge(''); };
  const vus = l?.filter(m => `${m.id} ${m.nom}`.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 12);
  return <><Liste><Ligne icone="valide" titre={fournisseur(ia.fournisseur).nom} detail={ia.modele} droite={<Lien titre="Retirer" onPress={() => void retirer()} />} />{!l && <Ligne icone="echange" titre="Changer de modèle" detail={charge ? 'Je lis la liste…' : 'Tous ceux que ta clé permet'} onPress={() => void faire('liste', async () => setL(await listerModeles()))} />}{!!ia.secours && <Ligne titre="Accepter plus de modèles gratuits" detail="Moins d’attente, mais certains peuvent garder tes données ou apprendre avec" droite={<Interrupteur label="Accepter plus de modèles gratuits" actif={!!ia.ouvert} onChange={ouvrir} />} />}</Liste>
    {!!ia.secours && <T v="detail" doux>{`${ia.prive ? 'Ce modèle passe par un hébergeur qui ne garde pas tes données. ' : ''}S’il est saturé, j’en prends un autre, gratuit aussi.`}</T>}{!!err && <Avis ton="attention" titre="Ce modèle ne convient pas">{err}</Avis>}
    {vus && <><Champ label="Chercher un modèle" value={q} onChangeText={setQ} placeholder="glm, claude, gpt…" /><Liste>{vus.map(m => <Ligne key={m.id} titre={m.nom} detail={[charge === m.id ? 'Je le teste…' : '', m.gratuit ? 'Gratuit' : '', m.prive ? 'ne garde pas tes données' : '', m.image ? 'lit les images' : ''].filter(Boolean).join(', ') || m.id} droite={m.id === ia.modele ? <Icone nom="valide" taille={20} /> : undefined} onPress={() => { if (!charge) void faire(m.id, async () => { await changerModele(l!, m.id); setL(null); }); }} />)}</Liste></>}</>;
}
