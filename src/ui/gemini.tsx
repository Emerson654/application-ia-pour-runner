import { useState } from 'react';
import { Linking } from 'react-native';
import { maj, useEtat } from '@/services/etat';
import { testerCle } from '@/services/gemini';
import { garderSecret } from '@/services/kv';
import { Avis, Bouton, Lien, Ligne, Liste, T } from './base';
import { Champ } from './champ';
/** Brancher l'IA : colle la clé, elle est vérifiée puis rangée dans le Trousseau. */
export function CleGemini({ onActive }: { onActive?: () => void }) {
  const modele = useEtat(e => e.modele), [g, setG] = useState(''), [charge, setCharge] = useState(false), [err, setErr] = useState('');
  const activer = async () => { setCharge(true); setErr(''); try { const m = await testerCle(g.trim()); await garderSecret('gemini', g.trim()); maj({ modele: m, echec: null }); setG(''); onActive?.(); } catch (e) { setErr(e instanceof Error ? e.message : 'Clé refusée.'); } setCharge(false); };
  return <>{modele ? <Liste><Ligne icone="valide" titre="Clé active" detail={modele} droite={<Lien titre="Retirer" onPress={() => { void garderSecret('gemini', null); maj({ modele: null }); }} />} /></Liste> : <><Champ label="Clé API Gemini" value={g} onChangeText={setG} secureTextEntry placeholder="Colle la clé ici" textContentType="none" /><Bouton genre="principal" pleine titre="Vérifier et activer" inactif={g.trim().length < 20} attente={charge} onPress={() => void activer()} /></>}
    {!!err && <Avis ton="attention" titre="Clé non activée">{err}</Avis>}{!modele && <Lien titre="Créer une clé dans Google AI Studio" onPress={() => void Linking.openURL('https://aistudio.google.com/apikey')} />}
    <T v="detail" doux>En Europe, Google demande un projet avec facturation activée. En activant la clé, tu acceptes que tes séances, ton cœur, ton sommeil, ton poids et tes messages soient envoyés à Google pour te répondre. La clé reste dans le Trousseau de cet iPhone, chiffrée.</T></>;
}
