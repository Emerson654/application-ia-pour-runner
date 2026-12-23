#!/bin/zsh
# Double-clique sur ce fichier pour installer Foulée sur les iPhone branchés au Mac.
cd "$(dirname "$0")" || exit 1
export LANG=en_US.UTF-8
APP=build/Build/Products/Release-iphoneos/Foulee.app
PROFIL="$APP/embedded.mobileprovision"
fini() { echo; echo "Appuie sur Entrée pour fermer."; read -r; exit "$1"; }
rate() { echo; echo "Échec : $1"; [ -n "$2" ] && { echo "Envoie ces lignes à Claude :"; grep -E "error|Error|ERR|ERREUR" "$2" | sort -u | tail -6; }; fini 1; }
autorise() { [ -f "$PROFIL" ] && grep -a -q "$1" "$PROFIL"; }

echo "FOULÉE — installation"; echo
echo "1. Branche l’iPhone au Mac, déverrouille-le et garde-le déverrouillé."
echo "2. S’il le demande, touche « Se fier »."
echo "3. Mode développeur activé : Réglages › Confidentialité et sécurité › Mode développeur."
echo; echo "Un nouvel iPhone sera ajouté à ton compte développeur Apple."; echo "Appuie sur Entrée quand c’est prêt."; read -r

command -v node >/dev/null || rate "Node.js n’est pas installé (nodejs.org)."
mkdir -p build
[ -d node_modules/expo ] || { echo "Premier lancement : je télécharge les composants…"; npm ci --no-audit --no-fund > build/etape.log 2>&1 || rate "téléchargement des composants" build/etape.log; }
if [ ! -d ios/Pods ]; then
  echo "Je prépare le projet iPhone (quelques minutes)…"
  { CI=1 npx expo prebuild -p ios --no-install && (cd ios && pod install); } > build/etape.log 2>&1 || rate "préparation du projet iPhone" build/etape.log
fi

# Ton équipe Apple : lue dans le projet, sinon demandée une seule fois.
EQUIPE=$(cat .equipe-apple 2>/dev/null)
[ -z "$EQUIPE" ] && EQUIPE=$(grep -m1 -oE "DEVELOPMENT_TEAM = [A-Z0-9]{10}" ios/Foulee.xcodeproj/project.pbxproj | awk '{print $3}')
while [[ ! "$EQUIPE" =~ ^[A-Z0-9]{10}$ ]]; do echo "Ton Team ID (10 caractères, sur developer.apple.com/account) :"; read -r EQUIPE; done
echo "$EQUIPE" > .equipe-apple

LISTE=$(node outils/iphone.cjs lister 2>build/etape.log)
[ -z "$LISTE" ] && rate "aucun iPhone trouvé. Branche-le, déverrouille-le, touche « Se fier », puis relance." build/etape.log

# $1 : destination. Le reste : options en plus.
fabriquer() { local d="$1"; shift; xcodebuild -quiet -workspace ios/Foulee.xcworkspace -scheme Foulee -configuration Release -destination "$d" -derivedDataPath build -allowProvisioningUpdates "$@" DEVELOPMENT_TEAM="$EQUIPE" build > build/etape.log 2>&1 < /dev/null; }
# Oublie l'autorisation en cache pour qu'Xcode en redemande une avec le nouvel iPhone.
oublier() { local u; [ -f "$PROFIL" ] && u=$(grep -a -A1 "<key>UUID</key>" "$PROFIL" | grep -oE "[0-9a-f]{8}-[0-9a-f-]{27}") && rm -f "$HOME/Library/Developer/Xcode/UserData/Provisioning Profiles/$u.mobileprovision"; rm -f "$PROFIL"; }
VERSION="$(git rev-parse HEAD 2>/dev/null)$(git status --porcelain -- src app.json package-lock.json 2>/dev/null | shasum)"

echo "$LISTE" | while IFS='|' read -r -u 3 UDID NOM IOS; do
  echo; echo "→ $NOM (iOS $IOS)"
  if ! autorise "$UDID"; then
    echo "   J’ajoute cet iPhone à ton compte Apple…"
    fabriquer "id=$UDID" -destination-timeout 15 -allowProvisioningDeviceRegistration
    if ! autorise "$UDID"; then
      # Cet Xcode ne connaît pas ce modèle : il ne peut pas l'ajouter lui-même. L'ajout se fait une seule fois, sur le site d'Apple.
      printf "%s" "$UDID" | pbcopy
      echo; echo "   Cet iPhone est plus récent que ton Xcode : ajoute-le une fois sur la page Apple que j’ouvre."
      echo "   Son numéro est déjà copié. Platform : iOS. Device Name : le nom que tu veux. Device ID : Cmd+V."
      echo "   Clique sur Continue puis Register, et reviens ici appuyer sur Entrée."
      open "https://developer.apple.com/account/resources/devices/add"; read -r
      oublier
    fi
  fi
  if ! autorise "$UDID" || [ "$(cat build/version.txt 2>/dev/null)" != "$VERSION" ]; then
    echo "   Fabrication et signature (plusieurs minutes la première fois)…"
    if ! fabriquer "generic/platform=iOS"; then
      if grep -qE "PLA Update available|Program License Agreement" build/etape.log; then echo "   Apple a mis à jour son contrat développeur. J’ouvre la page : accepte-le, attends 5 minutes, puis relance."; open "https://developer.apple.com/account"; else echo "   Échec. Envoie ces lignes à Claude :"; grep -E "error|Error" build/etape.log | sort -u | tail -6; fi
      continue
    fi
    echo "$VERSION" > build/version.txt
  fi
  if ! autorise "$UDID"; then echo "   Apple ne reconnaît pas encore cet iPhone. Vérifie qu’il est dans la liste des appareils, attends quelques minutes et relance."; oublier; open "https://developer.apple.com/account/resources/devices/list"; continue; fi
  if node outils/iphone.cjs installer "$UDID" "$APP" 2>build/etape.log; then echo "   Installé ! Cherche l’icône Foulée sur l’iPhone."
  elif grep -qiE "locked|PasswordProtected" build/etape.log; then echo "   L’iPhone est verrouillé. Déverrouille-le et relance ce fichier."
  else echo "   L’installation n’a pas abouti. Envoie ces lignes à Claude :"; tail -4 build/etape.log; fi
done 3<&0 < /dev/tty
fini 0
