import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, View } from 'react-native';
import { lirePortrait } from '@/services/coach';
import { lire, maj, useEtat } from '@/services/etat';
import { testerCle } from '@/services/gemini';
import { garderSecret } from '@/services/kv';
import { cles, connecter, deconnecter, type CleStrava } from '@/services/strava';
import { Avis, Bouton, Lien, Ligne, Liste, Page, Section, T } from '@/ui/base';
import { Champ } from '@/ui/champ';
export default function Cles() {
  const modele = useEtat(e => e.modele), [g, setG] = useState(''), [id, setId] = useState(''), [sec, setSec] = useState(''), [st, setSt] = useState<CleStrava | null>(null), [charge, setCharge] = useState<'g' | 's' | null>(null), [errG, setErrG] = useState(''), [errS, setErrS] = useState('');
  useEffect(() => { void cles().then(setSt); }, []);
  const gemini = async () => { setCharge('g'); setErrG(''); try { const m = await testerCle(g.trim()); await garderSecret('gemini', g.trim()); maj({ modele: m }); setG(''); if (lire().courses.length >= 5 && !lire().portrait) void lirePortrait().catch(() => undefined); } catch (e) { setErrG(e instanceof Error ? e.message : 'Clé refusée.'); } setCharge(null); };
  const strava = async () => { setCharge('s'); setErrS(''); try { const c = await connecter(id.trim(), sec.trim()); if (c) { setSt(c); setId(''); setSec(''); } } catch (e) { setErrS(e instanceof Error ? e.message : 'Connexion refusée.'); } setCharge(null); };
  return <Page titre="Clés et connexions">
    <Section titre="Coach IA, avec Gemini">{modele ? <Liste><Ligne icone="valide" titre="Clé active" detail={modele} droite={<Lien titre="Retirer" onPress={() => { void garderSecret('gemini', null); maj({ modele: null }); }} />} /></Liste> : <><Champ label="Clé API Gemini" value={g} onChangeText={setG} secureTextEntry placeholder="Colle la clé ici" textContentType="none" /><Bouton genre="principal" pleine titre="Vérifier et activer" inactif={g.trim().length < 20} attente={charge === 'g'} onPress={() => void gemini()} /></>}
      {!!errG && <Avis ton="attention" titre="Clé non activée">{errG}</Avis>}<T v="detail" doux>La clé se crée dans Google AI Studio. En Europe, Google demande un projet avec facturation activée. En l’activant, tu acceptes que tes séances, ton cœur, ton sommeil, ton poids et tes messages soient envoyés à Google pour te répondre.</T><Lien titre="Ouvrir Google AI Studio" onPress={() => void Linking.openURL('https://aistudio.google.com/apikey')} /></Section>
    <Section titre="Strava">{st?.relance ? <Liste><Ligne icone="chaussure" titre={`Connecté${st.nom ? ` : ${st.nom}` : ''}`} detail="Voir les activités" onPress={() => router.push('/strava')} /><Ligne icone="fermer" titre="Déconnecter" onPress={() => { void deconnecter().then(() => setSt(null)); }} /></Liste> : <><Champ label="ID client" value={id} onChangeText={setId} keyboardType="number-pad" placeholder="123456" /><Champ label="Secret client" value={sec} onChangeText={setSec} secureTextEntry placeholder="Colle le secret ici" textContentType="none" /><Bouton pleine titre="Connecter Strava" inactif={!/^\d+$/.test(id.trim()) || sec.trim().length < 20} attente={charge === 's'} onPress={() => void strava()} /><Lien titre="Ouvrir la page API de Strava" onPress={() => void Linking.openURL('https://www.strava.com/settings/api')} /></>}
      {!!errS && <Avis ton="attention" titre="Strava">{errS}</Avis>}
      <Avis titre="Pour que le coach lise tes courses">Importe ton archive : le coach IA lit toutes tes stats Strava depuis la création du compte. La clé ci-dessus, elle, sert seulement à l’affichage, car Strava interdit de l’utiliser avec une IA.</Avis><View><Bouton pleine icone="distance" titre="Importer mon historique" onPress={() => router.push('/historique')} /></View></Section>
    <T v="note" doux>Les clés restent dans le Trousseau de cet iPhone, chiffrées.</T></Page>;
}
