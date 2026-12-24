import { useState } from 'react';
import { Linking } from 'react-native';
import { NOM_MODELE, testerCle } from '@/services/claude';
import { maj, useEtat } from '@/services/etat';
import { garderSecret } from '@/services/kv';
import { Avis, Bouton, Lien, Ligne, Liste, T } from './base';
import { Champ } from './champ';
/** Brancher l'IA : colle la clé, elle est vérifiée puis rangée dans le Trousseau. */
export function CleClaude({ onActive }: { onActive?: () => void }) {
  const modele = useEtat(e => e.modele), [k, setK] = useState(''), [charge, setCharge] = useState(false), [err, setErr] = useState('');
  const activer = async () => { setCharge(true); setErr(''); try { const m = await testerCle(k.trim()); await garderSecret('claude', k.trim()); maj({ modele: m, echec: null }); setK(''); onActive?.(); } catch (e) { setErr(e instanceof Error ? e.message : 'Clé refusée.'); } setCharge(false); };
  return <>{modele ? <Liste><Ligne icone="valide" titre="Clé active" detail={NOM_MODELE} droite={<Lien titre="Retirer" onPress={() => { void garderSecret('claude', null); maj({ modele: null }); }} />} /></Liste> : <><Champ label="Clé API Claude" value={k} onChangeText={setK} secureTextEntry placeholder="sk-ant-…" textContentType="none" /><Bouton genre="principal" pleine titre="Vérifier et activer" inactif={k.trim().length < 20} attente={charge} onPress={() => void activer()} /></>}
    {!!err && <Avis ton="attention" titre="Clé non activée">{err}</Avis>}{!modele && <Lien titre="Créer une clé dans Claude Console" onPress={() => void Linking.openURL('https://platform.claude.com/keys/api-keys')} />}
    <T v="detail" doux>La clé se paie à l’usage : il faut du crédit sur le compte Claude Console, à part de l’abonnement Claude. En l’activant, tu acceptes que tes séances, ton cœur, ton sommeil, ton poids et tes messages soient envoyés à Anthropic pour te répondre. La clé reste dans le Trousseau de cet iPhone, chiffrée.</T></>;
}
