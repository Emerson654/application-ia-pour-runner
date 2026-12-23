from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
R='/home/user/foulee/project/'
f=instantiateVariableFont(TTFont(R+'fonts/FunnelDisplay-Variable.woff2'),{'wght':600})
gs,cm,hm=f.getGlyphSet(),f.getBestCmap(),f['hmtx']
up=f['head'].unitsPerEm;x=0;pen=SVGPathPen(gs,ntos=lambda v:f'{v:.1f}'.rstrip('0').rstrip('.'));S=100/up
for c in 'Foulée':
    g=cm[ord(c)];gs[g].draw(TransformPen(pen,(S,0,0,-S,x*S,0)));x+=hm[g][0]-up*.03
d=pen.getCommands();W=x*S
A=R+'assets/Logos/'
def w(n,s):open(A+n,'w').write(s)
C={'clair':('#C93621','#12212E'),'sombre':('#FF7E66','#EEF4F7')}
hill='M4 50C18 50 22 28 35 28s13 9 25 9v13a10 10 0 0 1-10 10H14A10 10 0 0 1 4 50z'
for t,(p,e) in C.items():
    w(f'marque-{t}.svg',f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="512" height="512"><path fill="{p}" d="{hill}"/><circle cx="35" cy="15" r="8" fill="{e}"/></svg>')
    w(f'logotype-{t}.svg',f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -88 {W+118:.0f} 112" width="{(W+118)*3:.0f}" height="336"><g transform="translate(0 -84) scale(1.4)"><path fill="{p}" d="{hill}"/><circle cx="35" cy="15" r="8" fill="{e}"/></g><path transform="translate(104 0)" fill="{e}" d="{d}"/></svg>')
IC={'clair':('#BFE1F6','#E6F3FB','#C93621','#12212E'),'sombre':('#1C4766','#143142','#FF7E66','#EEF4F7'),'teintee':('#1B1B1D','#0E0E10','#BDBDC2','#FFFFFF')}
for t,(a,b,p,e) in IC.items():
    w(f'icone-app-{t}.svg',f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024"><linearGradient id="c" x2="0" y2="1"><stop stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient><path fill="url(#c)" d="M0 0h1024v1024H0z"/><path fill="{p}" d="M0 800C230 800 330 480 560 480s250 150 464 150v394H0z"/><circle cx="560" cy="286" r="118" fill="{e}"/></svg>')
import os;os.makedirs(R+'assets/Illustrations',exist_ok=True)
AF={'clair':('#BFE1F6','#E6F3FB','#C93621','#90C1E4','#6394C9','#26343F'),'sombre':('#1C4766','#143142','#FF7E66','#2D648C','#305FA0','#17232C')}
for t,(a,b,p,c1,c2,c3) in AF.items():
    co=''.join(f'<path d="M{-20+i*26} 486C{70+i*22} {470-i*4} {150+i*14} {334-i*2} {226+i*7} {318+i*3}"/>' for i in range(3))
    open(R+f'assets/Illustrations/accueil-{t}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 470" width="1170" height="1410"><linearGradient id="c" x2="0" y2="1"><stop stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient><path fill="url(#c)" d="M0 0h390v470H0z"/><circle cx="262" cy="96" r="46" fill="{p}"/><path fill="{c1}" d="M0 250C70 250 120 160 190 160s110 60 200 50V470H0z"/><path fill="{c2}" d="M0 330c90 0 150-90 236-90s110 40 154 40V470H0z"/><path fill="{c3}" d="M0 420C80 420 130 300 220 300s120 80 170 80v90H0z"/><g fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="2.5">{co}</g></svg>')
G={'Logos':('Logos','- `marque-*` : le point au-dessus de la courbe. Coureur, soleil et jour présent à la fois.\n- `logotype-*` : la marque et le nom. Choisis `clair` sur fond blanc, `sombre` sur fond nuit.\n- `icone-app-*` : 1024 × 1024, sans coins arrondis (iOS les découpe). Trois variantes : claire, sombre, teintée.\n\nLaisse autour de la marque un espace égal au diamètre du point. Dans l’app, le logo n’apparaît que sur l’accueil.'),
'Icones':('Icônes','Grille de 24, trait de 1,75, bouts ronds. Dans ces fichiers le trait est bleu `#3f7fae`, lisible en clair comme en sombre. Dans l’app, utilise le composant `Icone` : il prend la couleur du texte.'),
'Salle':('Salle','Pièces isométriques à fond transparent, même échelle et même lumière (en haut à gauche). Les vues `salle-*` montrent trois états en clair et en sombre. Dans l’app, utilise le composant `Salle`, qui assemble les pièces et suit le thème.'),
'Ressentis':('Ressentis','Cinq pentes, de facile à très dur. Toujours accompagnées de leur mot.'),
'Illustrations':('Illustrations','`accueil-*` : le paysage du premier lancement. Une seule illustration pleine largeur par parcours.')}
for k,(t,s) in G.items(): open(R+f'assets/{k}/README.md','w').write(f'# {t}\n\n{s}\n')
