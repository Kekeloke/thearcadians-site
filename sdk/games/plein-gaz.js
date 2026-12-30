// Plein Gaz : constantes de règle et petits outils communs (CONTRAT §3). Un nombre de règle ne se change qu'ici, avec sa mesure avant et après.
// Unités : longueur en px de l'écran logique ; durée en pas d'update (36 par seconde de montre à « Normale ») ; vitesse en px par pas (1 = 36 px/s).
// Course : « J'accélère seul, je dirige. Le premier arrivé au bout des tours gagne. Un gros choc me fait perdre une pièce. »
// Au tracé : « Je trace mon coup, mon élan reste. Le premier au bout de ses tours de piste gagne. Trop vite au virage, je sors. »
// Aventure : « On remplit le contrat ensemble. Fini avant zéro, on passe. À zéro, l'essai est perdu. »
const PAS_S=36                             // pas par seconde de montre à « Normale »
const PERSONNE=-1,MACHINE=-3            // les auteurs qui ne sont pas une place : le mur ou le décor, la Régie
const TAU=Math.PI*2
const FAMILLES=['moteur','pneus','parechocs','reservoir']          // l'ordre ne change jamais : fiche, caisse, statistiques, aide
const OBJETS=['huile','grappin','mine','boulet','nitro','verins']
const LIEUX=['anneau','tremplin','epingles','digue','carriere','quais','croisement','zigzag']   // les cinq premiers à l'étape Terrain ; le saut du Tremplin est sur la grand-route : on peut miner sa réception
// Le cadre d'un circuit fait 200 x 150. Son coin est le même à tout effectif : a.field est toujours centré en (160, 101), et commence à 60 pour un
// joueur seul. Vérifié par une suite sur a.field ; c'est la seule position d'écran écrite dans le jeu.
const CADRE={x:60,y:26,l:200,h:150}
const PISTE={section:4,portes:8,fenetre:5,         // px entre deux sections ; portes par tour ; sections regardées de part et d'autre
glissiere:5,eau:3,                      // le centre d'un engin s'arrête 5 px après le bord ; là où il y a l'eau, il tombe à 3 px
file:8.2,recul:7,premiere:145,        // écart entre deux files de départ ; ligne moins 7 ; première caisse au plus tôt
rang:13,credit:3,rend:0.06,           // en course : px entre deux rangs de la grille ; ce recul est rendu trois fois, par 6 % de vitesse en plus (cirGrille)
entree:30,libre:12,                     // px autour d'une bouche du raccourci où l'on peut y entrer ; route toujours libre en travers
}// ----- Conduite (mesurée : outils/essai-conduite.js, mesures/conduite-1.txt) -----
const N={V:1.3,ACC:0.025,FREIN:0.045,BAS:0.35,           // pleine vitesse, accélération, ralentissement, plancher après un choc (part de V)
PRISE:0.12,TOURNE:0.15,VISE:0.32,ADH:0.26,      // prise (px/pas²), rotation la plus vive, réponse au pouce, adhérence de côté
LEVE0:0.9,LEVE1:1.75,LEVE:0.3,                    // au-delà de 52° d'écart l'engin lève le pied, 30 % au plus dès 100°
VIRE:2.6,D_VIRE:0.5,COURBE:0.04,                  // vitesse tenue en virage : moins 2,6 fois la rotation ; moitié en dérapant
POUSSE:14,P_ADH:0.25,H_ADH:0.12,H_TOURNE:0.3,   // poussé, l'engin dérive 14 pas ; dans l'huile, le pouce n'agit qu'à 30 %
RAIL0:1.25,RAIL1:1.75,RAIL:0.4,LOIN:17,RETIENT:1,        // sous 72° d'écart à la route, le pouce agit à 40 % ; à 100°, tout entier
DOS0:2,DOS1:2.5,DOS_V:0.5,                        // de 115 à 143° : tirer en arrière garde la route et freine à 50 %
MORT:0.2,GRACE:9,LACHE:0.7,                       // zone morte, passage par le centre, vitesse pouce levé
D_TOURNE:1.8,D_ADH:0.24,D_REND:0.62,D_V:0.97,D_LIGNE:0.8,D_SEUIL:0.45,D_1:14,D_2:30,D_MIN:0.018,D_ARC:0.35,           // pas du petit puis du grand turbo ; rotation qui charge ; la ROUTE a tourné de 20°
T_1:16,T_2:26,T_PLUS:7,T_V:1.18,T_ACC:0.075,  // les deux turbos, l'ajout par cran de réservoir à TOUT turbo, plafond, poussée
HERBE_V:0.6,HERBE_P:0.75,MUR:0.25,MUR_F:0.95,MAX:3,                                                // px par pas, après toutes les additions : aucun engin ne traverse un piège
}// NOTE 2026-12-30 : 45 px et 8 % ne rattrapaient rien. Mesuré à cinq IA égales, 12 courses : en tête à 92 % de la course, on gagnait 12 fois sur 12 ; à 90 px et 12 %, 9 fois, et la tête change 18 fois au lieu de 8. Le niveau 5 gagne encore 11 courses mêlées sur 13.
// NOTE 2026-12-30 : à deux, cela ne suffisait pas : semé de plus de 90 px, on ne revenait plus. IA égales, 64 courses par réglage : le meneur de la moitié gagnait 72 fois sur 100, celui des trois quarts 92 ; à 150 px et 18 %, 55 et 62. À cinq niveaux mêlés, 25 courses : le 5 en gagne 14, le 4 sept, le 1 aucune. La portée compte plus que la vitesse : 90 px et 18 % ne changent rien.
const ASPI={de:10,a:150,cote:8,pas:12,garde:18,fois:1.18}  // derrière un autre, dans son axe ; pas avant qu'elle prenne, pas gardés
const ENGIN={r:4,long:16,large:9.3,skin:14,k:0.75,foule:0.7}  // contact ; puis dessin (DIRECTION §6) : échelle, et échelle à sept et huit joueurs
const SAUTE={vol:25,min:0.83}                                     // pas de vol ; 30 px/s au moins à la lèvre, sinon on ne décolle pas
const RETOUR={dehors:1.2,part:0.5,abri:1.5}                     // s à la montre, part de V, s d'abri
// ----- Chocs et pièces -----
const CHOC={rebond:0.35,dos:0.35,ecarte:0.3,fort:0.67,cran:0.14,percute:0.45,   // fort : 24 px/s, + 5 par pare-chocs, trois n'arrêtent pas une Mine (0.17 : avec trois d'usine, plus rien ne tombait jamais) ; percute : la part de fort qui suffit quand « ça cogne », moins de la moitié pour qu'une case d'écart compte au tracé
poids:1.4/3,reste:0.6,repit:3,depart:2,mine:1.12,boulet:0.92,chute:0.92,loin:0.5,   // forces en px par pas ; loin : part de tour
}
const PIECE={max:6,cran:3,moteur:0.05,pneus:0.05,            // six attaches, trois crans, 5 % par cran
derriere:20,r:7,sol:5,clignote:1,protege:0.4, // tombe 20 px derrière ; prise à 7 px ; 5 s au sol ; son ancien maître attend 0,4 s
brule:26,                                             // pas de turbo quand il n'y a plus de place
}
const CAISSE={r:5,retour:1.2,montre:0.7,serre:9,                  // prise : plus de la moitié de l'écart, sinon un engin en vide deux d'un coup ; s avant de revenir, s de silhouette, px entre deux d'une rangée
range:{rares:2,normal:3,beaucoup:4},objets:{rares:1,normal:1,beaucoup:2},          // objets par rangée, le reste en pièces de familles différentes
dispute:1,                                            // objets de plus par rangée dès que le premier a fini de se monter (trois tours), toujours une pièce au moins
}// ----- Objets et route abîmée -----
// annonce : s entre l'appui et l'effet, une demi-seconde dès qu'il vise les autres (E11), presque rien quand il n'agit que sur moi.
// Un piège sert une fois, touche tout le monde, son poseur compris ; un seul par joueur : poser le suivant ôte le précédent.
const OBJET={parPartie:4,annonce:{huile:0.5,grappin:0.5,mine:0.5,boulet:0.5,nitro:0.15,verins:0.15},garde:6,sourd:0.25,derriere:9,recule:10,essais:12,       // px derrière l'engin ; un piège qui boucherait la route recule de 10 px, douze fois au plus
}
const HUILE={r:5.5,dure:1.5,pneus:0.3,charge:14}              // s de glisse, moins 0,3 par cran de pneus ; pas de charge offerts à qui dérape dedans
const GRAPPIN={loin:60,angle:0.35,dure:2,frein:0.3}           // px de route devant, radians, s, part de vitesse ôtée à la cible
const MINE={r:6,arme:0.6,tete:0.6}                              // s avant qu'elle prenne ; s de tête-à-queue
const BOULET={r:16,dure:3,ecarte:12}
const NITRO={dure:1.5,fois:1.35,braque:0.5}
const VERINS={chute:8}                                              // px autour de la retombée ; le vol est celui d'un saut (SAUTE.vol)
const TROU={r:5,max:8,coute:0.2,dure:0.5}
const RAIL={large:24}                                               // px de glissière qui cèdent d'un coup
const ROUTE={intacte:{trous:0,rail:0,depart:0},use:{trous:4,rail:2,depart:0},ruine:{trous:8,rail:1,depart:6}}// rail : au combien-ième choc fort au même endroit elle cède, 0 jamais ; depart : trous posés avant la course (a.fresh), jamais dans un virage
// ----- La course -----
const COURSE={duree:{courte:0.9,normale:1.2,longue:1.5},tours:6,           // part des tours du circuit (85, 115 et 150 s environ) ; six tours au moins
// NOTE 2026-12-30 : à 60 s, six joueurs finissaient en 1:05. Une explosion à chaque tour reste la règle ; ce sont des tours d'échauffement, comptés au bandeau, qui allongent.
calme:1,sauteS:80,plus:{courte:0,normale:1,longue:3},      // en élimination : un tour sans explosion au moins, 80 s de course au moins, et des tours calmes selon la longueur
ferme:10,saute:8,exaequo:2,moins:8,                             // s après le premier arrivé ; s après le premier passage d'un tour à explosion ; pas d'écart ; moins : DEPRECATED 2026-12, remplacé par calme, sauteS et plus, encore lu par 40
protege:2,bloque:36,avance:6,detour:0.5,                        // s sans rien perdre au départ ; pas sans 6 px de chemin avant un retour ; au-delà d'un demi-tour d'écart, on se traverse
place:0.3,ecart:6,                                                  // s et px avant que la place montrée change
}
const EQUIPE=[0,1,1,2,2,3,3]                                     // voitures à rentrer selon la plus petite équipe : la moitié, arrondie au-dessus
const FX_T=36,FX_MAX=24// ----- Au tracé -----
const TT={case:14,elan:5,base:2,premier:8,plafond:30,grace:1,presse:6,dort:2,ferme:2,limite:355,pire:26,   // limite : s à la montre, six minutes avec la scène de fin, quel que soit le chrono ; pire : px par coup, au plafond. L'une comme l'autre s'annonce « ferme » coups avant
roule:108,voir:36,                       // images d'un roulage, puis d'un coup d'œil : 144 en tout, 2,4 s à la montre (60 images par seconde, la rapidité ne joue pas ici ; révélation : 180 au plus)
derape:2,turbo:3,moteur:1,pneus:2,  // cases de travers qui font un dérapage ; arrivées ajoutées par un turbo, un cran de moteur, un cran de pneus
seuil:2,ecarte:2,huile:5,frein:2,grappin:5,issues:3,caisse:2,demi:0.5,   // cases de rapprochement d'un choc fort ; cases d'écart ; arrivées dans l'huile ; élan ôté par le grappin et sa portée, en cases
}// ----- L'aventure -----
const AV={essais:3,prepare:4,calme:6,gagne:2,rouge:20,                  // s
touche:4,toucheTous:6,etape:5,etapes:2,phase:15,              // s ôtées par un coup, et au plus une fois toutes les 6 s pour toute l'équipe ; s rendues par un tiers du compte, deux fois ; par une phase de boss
mou:2,lent:0.3,porte:12,lache:3,tient:40,annonce:1,voisin:30,   // sans joystick depuis 2 s : 30 % de vitesse, rien ne compte ; s ; px autour d'une caisse où chacun reçoit sa pièce
tire:[0,0.4,0.75,1,1,1,1,1,1],tireSeul:0.7,camion:0.45,compte:[0,0.55,1,1.4,1.65,1.9,2.1,2.35,2.6],foule:[0,3,4,5,5,7,7,7,7],boss:[0,0.65,1,1.3,1.55,1.75,1.95,2.15,2.35],ouverts:[0,1,1,2,2,3,3,3,3],      // objectifs ouverts à la fois sur la piste
difficulte:{facile:{temps:1.25,foule:-1,cadence:0.8,chasseur:2},normale:{temps:1,foule:0,cadence:1,chasseur:3},dure:{temps:0.95,foule:0,cadence:1.2,chasseur:4},terrible:{temps:0.9,foule:1,cadence:1.35,chasseur:5}},}// v : part de la vitesse d'un engin nu ; pc : chocs forts encaissés ; r : rayon ; poids : comme un engin ; or : la source.
const MACHINES={vigile:{v:0.95,pc:1,r:4,poids:1,menace:1,or:'vigile'},depanneuse:{v:0.9,pc:2,r:5,poids:1.5,menace:2,or:'depanneuse'},belier:{v:1.4,pc:3,r:5,poids:2.4,menace:3,or:'belier'},herse:{v:0.8,pc:2,r:5,poids:1.5,menace:2,or:'depanneuse'},guetteur:{v:1.1,pc:1,r:4,poids:1,menace:2,or:'vigile'},citerne:{v:0.4,pc:2,r:5,poids:1.9,menace:3,or:'depanneuse'},verrou:{v:0.7,pc:4,r:6,poids:2.4,menace:4,or:'belier'},chasseur:{v:1.15,pc:3,r:4,poids:1.5,menace:4,or:'belier'},}// Les boss : pc pour deux joueurs, x AV.boss[n], arrondi au-dessus ; phases : à quelle part du compte la suivante commence.
const BOSS={huissier:{v:0.4,pc:18,r:9,poids:9,phases:[0.5],crochet:90,relance:6},broyeuse:{v:0,pc:9,r:14,poids:99,phases:[0.5],tapis:0.3,change:8},lame:{v:0.5,pc:18,r:12,poids:99,phases:[0.34,0.67],recul:25,onde:40},collecteur:{v:0.7,pc:27,r:7,poids:12,phases:[0.37,0.74],garde:50},}
const CAMION={v:0.5,r:6,etape:0.75,bande:3},FOURGON={v:1.1,r:5,poids:99}   // étape : part de tour ; bande : s d'arrêt sur des pointes
// ----- Les IA (conception/ia.md §3) : cinq façons de conduire, jamais une vitesse de plus -----
const IA_NIV=[null,{part:0.7,main:7,tremble:0.2,faute:0.45,amp:0.8,derape:0.55,tard:9,voir:[22,36],pense:[40,64],loin:20,aveugle:0.45},{part:0.8,main:6,tremble:0.16,faute:0.36,amp:0.75,derape:0.7,tard:7,voir:[16,26],pense:[28,44],loin:35,aveugle:0.25},{part:0.9,main:5,tremble:0.12,faute:0.27,amp:0.7,derape:0.85,tard:5,voir:[10,16],pense:[16,26],loin:50,aveugle:0.1},{part:1,main:5,tremble:0.09,faute:0.18,amp:0.65,derape:0.95,tard:3,voir:[7,11],pense:[10,16],loin:70,aveugle:0.04},{part:1,main:4,tremble:0.06,faute:0.1,amp:0.6,derape:1,tard:2,voir:[5,8],pense:[7,11],loin:80,aveugle:0.02},]// Ce que vaut chaque chose, en secondes à l'arrivée ; x T : par tour qui reste.
const IA_VAUT={piece:0.2,plan:1.3,parechocs:0.1,presse:0.07,plein:0.15,objet:0.6,second:0.1,huile:-0.8,mine:-1.1,trou:-0.3,couloir:-0.25,belier:0.2,ecart:-0.02,coupe:0.5,rate:-1.6,tient:0.08,reussit:[0,0,0,0.75,0.85,0.92],seuil:0.1,}
const IA_BUDGET={choix:2,essais:1,duree:54,arrivees:240,front:40}   // par pas, toutes IA ensemble
const IA_TOURS=[null,{fond:1,oubli:0.33,fini:2},{fond:1,oubli:0.12,fini:2.2},{fond:2,oubli:0.06,fini:3},{fond:3,oubli:0.02,fini:4.5},{fond:4,oubli:0,fini:4.6}]
const IA_TACHES=[null,{prend:[4,7],rate:0.35},{prend:[2.5,4],rate:0.22},{prend:[1,2],rate:0.08},{prend:[0.5,1],rate:0.04},{prend:[0.3,0.6],rate:0.02}]// L'or du compte : la chance de chaque chose qu'on ouvre ou qu'on met hors d'état, à tout le monde pareil.
const OR={caisse:0.1,blindee:0.24,coffre:0.4,vigile:0.1,depanneuse:0.13,belier:0.16,boss:0.2}
const SCENE={gagne:2,seul:1.5}        // s : l'arrivée du vainqueur, au ralenti ; la fin de l'aventure
// Les titres : clé du compte dans s.faits[id], seuil. L'ordre est celui où on les donne (CONTRAT §9).
const TITRES=[['sursis',2],['coupes',3],['reprises',2],['derapages',6],['huiles',2],['chocs',4],['mines',2],['bains',2],['devine',2],['cordes',4]]// ----- Petits outils -----
const r2=(v)=>Math.round(v*100)/100,r4=(v)=>Math.round(v*10000)/10000
const borne=(v,a,b)=>(v<a?a:v>b?b:v)
const mod=(v,n)=>((v%n)+n)%n
const angle=(d)=>mod(d+Math.PI,TAU)-Math.PI
const loin2=(ax,ay,bx,by)=>(ax-bx)*(ax-bx)+(ay-by)*(ay-by)
const proche=(ax,ay,bx,by,r)=>loin2(ax,ay,bx,by)<r*r// La distance du point à la portion roulée pendant ce pas : à 3 px par pas, un piège de 5 px ne se saute pas entre deux images.
function trajet(q,x,y){const ax=q.x-q.vx,ay=q.y-q.vy,l=q.vx*q.vx+q.vy*q.vy,f=l>0?borne(((x-ax)*q.vx+(y-ay)*q.vy)/l,0,1):0
return Math.sqrt(loin2(ax+q.vx*f,ay+q.vy*f,x,y))}const sec=(a,v)=>Math.max(1,Math.ceil(a.realSeconds(v)))           // des secondes à la montre aux pas, à toute vitesse du jeu
const ref=(sorte,n)=>sorte+n                                      // 'j3' : place 3 ; 'm12' : machine 12
const corps=(s,r)=>(r===''?null:r.charAt(0)==='j'?s.pl[+r.slice(1)]:s.mac.find((m)=>m.n===+r.slice(1))||null)
const refDe=(q)=>(q.id>=0?'j'+q.id:'m'+q.n)
const allies=(a,i,j)=>i===j||a.variant==='aventure'||(a.side(i)>=0&&a.side(i)===a.side(j))
const fait=(s,id,cle,n)=>{if(id>=0)s.faits[id][cle]+=n===undefined?1:n}
const dit=(q,mot)=>{q.non=mot;q.nonT=29}                     // un refus, écrit près de l'engin 0,8 s et au téléphone
function fx(s,g,x,y,id,n){if(s.fx.length>=FX_MAX)s.fx.shift()
s.fx.push({g,x:r2(x),y:r2(y),t:FX_T,id:id===undefined?PERSONNE:id,n:n||0})}// Plein Gaz, les circuits : huit tracés dans les deux sens, suivi d'un engin, raccourci, sauts, portes, grille, ligne idéale, aperçu (CONTRAT §3, §4.1).
// Un circuit est une suite de sections tous les 4 px environ. « way » : chemin depuis la ligne, tours compris. « off » : écart en travers, positif à DROITE de
// la course (côté 1, « D »), négatif à gauche (côté -1, « G »). Rien d'ici n'écrit dans s, sauf cirSuit dans la fiche qu'on lui donne.
// NOTE 2026-12 : la source de vérité des tracés est ce fichier ; outils/circuits/donnees.js en est l'esquisse, avec deux vides plus courts.
// pts : coins [x, y, demi-largeur, rayon] dans le cadre de 200 x 150, le premier est la ligne. coupe : le raccourci. eau : étangs [x, y, rx, ry].
// caisses : [part du tour, nombre] ; retour : les mêmes à l'envers, écrites quand le miroir les tasserait. saut : { voie, a: part, l: px, route: 1 si une route passe dessous }. mer : à partir de quelle hauteur la mer borde la droite du
// cadre (-20 : partout autour). rocs [x, y, r], blocs [x, y, l, h]. temps : s d'un tour nu et bien mené (corde à 46 px/s).
const CIR_DATA={anneau:{nom:'Anneau',tours:11,temps:8.8,mer:30,pts:[[92,116,33],[122,116,33],[183,118,16,40],[184,16,14,34],[16,16,14,34],[17,118,16,40],[62,116,33]],coupe:[[184,60,7],[150,57,7,60],[100,60,7,60],[50,57,7,60],[16,60,7]],eau:[[100,41,42,7],[100,74.5,44,4.5]],caisses:[[0.32,3],[0.51,3],[0.8,3]]},croisement:{nom:'Croisement',tours:8,temps:11.8,mer:30,pts:[[34,84,33],[34,60,33],[34,15,14,20],[80,15,14,24],[130,135,14,24],[185,135,14,27],[185,15,14,27],[130,15,14,24],[80,135,14,24],[34,135,14,20],[34,106,33]],coupe:[[141,135,7],[141,15,7]],eau:[[159,75,8.5,32]],croise:[[105,75,46]],caisses:[[0.24,3],[0.48,3],[0.86,3]],retour:[[0.31,3],[0.52,3],[0.76,3]]},epingles:{nom:'Épingles',tours:8,temps:11.9,mer:78,pts:[[34,86,33],[34,60,33],[34,15,14,20],[185,15,14,20],[185,55,14,20],[88,55,14,20],[88,95,14,20],[185,95,14,20],[185,135,14,20],[34,135,14,20],[34,108,33]],coupe:[[122,55,7],[122,95,7]],saut:{voie:1,a:0.5,l:8},eau:[[154,75,20,3.5],[126,35,40,3.5],[126,115,40,3.5]],caisses:[[0.23,3],[0.51,3],[0.8,3]]},digue:{nom:'Digue',tours:10,temps:9.7,mer:-20,pts:[[120,116,33],[90,116,33],[18,127,15,26],[16,16,14,22],[58,16,14,18],[58,60,14,18],[134,60,14,18],[134,16,14,18],[184,16,14,24],[183,119,16,34],[146,116,33]],coupe:[[50,16,7],[142,16,7]],saut:{voie:1,a:0.5,l:20},eau:[[96,33.5,20,7.5],[37.8,58,3.6,24],[159,58,6,24]],caisses:[[0.29,3],[0.51,3],[0.8,3]]},carriere:{nom:'Carrière',tours:12,temps:8,mer:66,pts:[[84,34,33],[118,34,33],[179,30,20,30],[179,129,20,23],[140,129,20,32],[115,98,20,30],[85,98,20,30],[60,129,20,32],[21,129,20,23],[21,30,20,26],[56,34,33]],rocs:[[176,80,5],[100,101,5],[24,80,5]],caisses:[[0.34,3],[0.62,3],[0.86,3]],retour:[[0.31,3],[0.42,3],[0.66,3]]},quais:{nom:'Quais',tours:14,temps:7.2,mer:24,pts:[[108,116,33],[78,116,33],[24,119,23,28],[24,24,23,28],[176,24,23,28],[176,119,23,28],[138,116,33]],blocs:[[20,54,8,34],[50,20,34,8],[116,20,34,8],[172,54,8,34]],caisses:[[0.5,4],[0.83,4]]},tremplin:{nom:'Tremplin',tours:8,temps:11.4,mer:60,pts:[[34,86,33],[34,60,33],[34,15,14,20],[140,15,14,22],[140,135,14,22],[185,135,14,22],[185,50,14,22],[88,50,14,18],[88,135,14,18],[34,135,14,20],[34,108,33]],saut:{voie:0,a:0.6634,l:32,route:1},croise:[[140,50,46]],eau:[[114,88,9,18],[162.5,92,5,20]],caisses:[[0.24,3],[0.42,3],[0.8,3]]},zigzag:{nom:'Zigzag',tours:9,temps:10.6,mer:30,pts:[[116,116,33],[84,116,33],[17,124,15,24],[16,16,13,16.8],[50,16,13,16.8],[50,63,13,16.8],[84,63,13,16.8],[84,16,13,16.8],[118,16,13,16.8],[118,63,13,16.8],[152,63,13,16.8],[152,16,13,16.2],[185,16,13,16.2],[183,119,16,32],[142,116,33]],coupe:[[84,46,7],[118,46,7]],caisses:[[0.25,3],[0.5,3],[0.82,3]]},}// ----- Construire -----
const CIR_RAIDE=1                                                        // rondeur de la ligne idéale, mesurée au tour (outils/test-circuits.js --raide)
const cirL=(ax,ay,bx,by)=>Math.sqrt(loin2(ax,ay,bx,by))
const cirLong=(F)=>{const L=[0];for(let i=1;i<F.length;i++)L.push(L[i-1]+cirL(F[i-1][0],F[i-1][1],F[i][0],F[i][1]));return L}// Coins arrondis au rayon écrit, largeur qui passe en douceur d'un coin au suivant, puis sections à pas égaux. { total, pas, pts: [{x, y, tx, ty}], demi: [n] }
function cirTrace(P,boucle){const n=P.length,F=[],G=[],R=[],pts=[],demi=[]
P.forEach((p,i)=>{const a=boucle||i?P[mod(i-1,n)]:null,b=boucle||i<n-1?P[(i+1)%n]:null
if(!a||!b||!p[3]){R.push(F.length);F.push([p[0],p[1],p[2]]);return}const la=cirL(a[0],a[1],p[0],p[1]),lb=cirL(p[0],p[1],b[0],b[1]),ux=(p[0]-a[0])/la,uy=(p[1]-a[1])/la,vx=(b[0]-p[0])/lb,vy=(b[1]-p[1])/lb
const v=Math.atan2(ux*vy-uy*vx,ux*vx+uy*vy),s=v<0?-1:1,r=p[3],t=r*Math.tan(Math.abs(v)/2),k=Math.max(2,Math.ceil(Math.abs(v)/0.08))
const cx=p[0]-ux*t-uy*s*r,cy=p[1]-uy*t+ux*s*r,x=uy*s*r,y=-ux*s*r
for(let j=0;j<=k;j++){const h=v*j/k,c=Math.cos(h),e=Math.sin(h);if(j===(k+1>>1))R.push(F.length);F.push([cx+x*c-y*e,cy+x*e+y*c,p[2]])}})
if(boucle){R.push(F.length);F.push(F[0].slice())}let L=cirLong(F)
const doux=(f)=>f*f*(3-2*f)
for(let r=1;r<R.length;r++){const i0=R[r-1],i1=R[r];for(let i=i0+1;i<i1;i++)F[i][2]=F[i0][2]+(F[i1][2]-F[i0][2])*doux((L[i]-L[i0])/(L[i1]-L[i0]))}F.forEach((B,i)=>{if(i){const A=F[i-1],j=Math.ceil((L[i]-L[i-1])/2);for(let k=1;k<j;k++){const f=k/j;G.push([A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f,A[2]+(B[2]-A[2])*doux(f)])}}G.push(B)})
L=cirLong(G)
const total=L[L.length-1],N=Math.round(total/PISTE.section),pas=total/N,S=[]
for(let g=0,i=0;i<N+(boucle?0:1);i++){const d=Math.min(total,i*pas)
for(;g<L.length-2&&L[g+1]<d;g++);
const f=(d-L[g])/(L[g+1]-L[g]||1),A=G[g],B=G[g+1]
S.push([A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f]);demi.push(r2(A[2]+(B[2]-A[2])*f))}S.forEach((q,i)=>{const m=S.length,u=S[boucle?mod(i-1,m):Math.max(0,i-1)],v=S[boucle?(i+1)%m:Math.min(m-1,i+1)],l=cirL(u[0],u[1],v[0],v[1])||1;pts.push({x:r4(q[0]+CADRE.x),y:r4(q[1]+CADRE.y),tx:(v[0]-u[0])/l,ty:(v[1]-u[1])/l})})
return{total,pas,pts,demi,n:pts.length}}const cirTourne=(u,v)=>Math.atan2(u.tx*v.ty-u.ty*v.tx,u.tx*v.tx+u.ty*v.ty)// Un circuit entier. En plus du contrat : sortie (chemin où le premier virage est fini), nuG et nuD (1 : pas de bord à dessiner, une autre route ou une bouche
// touche là), aG (1 : la sortie du raccourci donne à gauche), mer (rectangles à peindre), vides[].route (1 : une route passe dessous, on n'y tombe pas).
function cirBati(cle,envers){const d=CIR_DATA[cle],tour=(l)=>[l[0]].concat(l.slice(1).reverse()),T=cirTrace(envers?tour(d.pts):d.pts,true),n=T.n,X=CADRE.x,Y=CADRE.y
const C={cle,nom:d.nom,envers:envers?1:0,n,pas:T.pas,total:T.total,tours:d.tours,temps:d.temps,demi:T.demi,pts:T.pts,bordG:[],bordD:[],eauG:[],eauD:[],nuG:[],nuD:[],lacs:(d.eau||[]).map((e)=>({x:e[0]+X,y:e[1]+Y,rx:e[2],ry:e[3]})),rocs:(d.rocs||[]).map((e)=>({x:e[0]+X,y:e[1]+Y,r:e[2]})),blocs:(d.blocs||[]).map((e)=>({x:e[0]+X,y:e[1]+Y,l:e[2],h:e[3]})),courte:null,vides:[],croise:(d.croise||[]).map((e)=>[e[0]+X,e[1]+Y,e[2]]),rangs:[],sortie:0,mer:d.mer<0?[{x:0,y:0,l:320,h:Y},{x:0,y:0,l:X,h:180},{x:0,y:Y+CADRE.h,l:320,h:180-Y-CADRE.h},{x:X+CADRE.l,y:0,l:60,h:180}]:[{x:X+CADRE.l,y:Y+d.mer,l:60,h:154-d.mer}]}// La sortie du premier virage : la route a tourné de 80°, plus 12 px pour se redresser.
let v=0,k=0
for(;k<n&&Math.abs(v)<80*Math.PI/180;k++)v+=cirTourne(T.pts[k],T.pts[(k+1)%n])
C.sortie=r2(k*T.pas+12)
if(d.coupe){const K=cirTrace(envers?d.coupe.slice().reverse():d.coupe,false),bout=(q)=>{let m=1e9,i=0;T.pts.forEach((u,j)=>{const e=loin2(u.x,u.y,q.x,q.y);if(e<m){m=e;i=j}});return i}
const i=bout(K.pts[0]),j=bout(K.pts[K.n-1]),P=K.pts,cote=(u,a,b)=>(b.y-a.y)*u.tx-(b.x-a.x)*u.ty<0?1:0
C.courte={pts:P,pas:K.pas,total:K.total,n:K.n,demi:d.coupe[0][2],de:i*T.pas,a:j*T.pas,deG:cote(T.pts[i],P[0],P[3]),aG:cote(T.pts[j],P[K.n-1],P[K.n-4])}}if(d.saut){const l=d.saut.voie?C.courte.total:T.total,m=(envers?1-d.saut.a:d.saut.a)*l;C.vides.push({de:r2(m-d.saut.l/2),a:r2(m+d.saut.l/2),voie:d.saut.voie,route:d.saut.route||0})}// À l'envers, une rangée tomberait trop près du départ : on la recule, personne ne l'a parce qu'il était bien placé.
const R=!envers?d.caisses:d.retour||d.caisses.map((e)=>[1-e[0],e[1]])
C.rangs=R.map((e)=>({way:Math.max(PISTE.premiere,r2(e[0]*T.total)),k:e[1]})).sort((a,b)=>a.way-b.way)
const vide=T.pts.map((u,i)=>C.vides.some((e)=>!e.voie&&i*T.pas>e.de&&i*T.pas<e.a)),L=C.lacs,ecart=Math.ceil(60/T.pas)
const mouille=(x,y)=>L.some((e)=>{const a=(x-e.x)/e.rx,b=(y-e.y)/e.ry;return a*a+b*b<1})||C.mer.some((e)=>x>=e.x&&x<e.x+e.l&&y>=e.y&&y<e.y+e.h)
for(const cote of[1,-1]){const bord=cote>0?C.bordD:C.bordG,eau=cote>0?C.eauD:C.eauG,nu=cote>0?C.nuD:C.nuG
T.pts.forEach((u,i)=>{const nx=-u.ty*cote,ny=u.tx*cote,w=T.demi[i],en=(r)=>[u.x+nx*r,u.y+ny*r],p=en(w+1),h=en(w+PISTE.glissiere),o=en(w),way=i*T.pas
let pres=99,ouvre=vide[i]
for(let z=ecart;z<=n-ecart;z++){const j=(i+z)%n,q=T.pts[j],dx=q.x-u.x,dy=q.y-u.y,r=w+T.demi[j]
if(vide[j]||dx>r+20||dx<-r-20||dy>r+20||dy<-r-20)continue
if(Math.min(loin2(p[0],p[1],q.x,q.y),loin2(h[0],h[1],q.x,q.y))<(T.demi[j]-1)*(T.demi[j]-1))ouvre=true
if(dx*nx+dy*ny>0)pres=Math.min(pres,cirL(o[0],o[1],q.x,q.y)-T.demi[j])}if(C.courte&&C.courte.pts.some((q)=>loin2(p[0],p[1],q.x,q.y)<49))ouvre=true
let lac=0
for(let r=2;r<11;r+=2){const e=en(w+r);if(mouille(e[0],e[1]))lac=1}// Le premier virage retient toujours : huit engins y arrivent ensemble, personne ne commence par un bain.
if(ouvre||way<C.sortie||way>T.total-40)lac=0
nu.push(ouvre?1:0);eau.push(lac);bord.push(ouvre?w+PISTE.glissiere:w+Math.max(-1.5,Math.min(lac?PISTE.eau:PISTE.glissiere,pres/2-ENGIN.r)))})// Un bout d'eau de moins de trois sections ne se lit pas : il redevient une glissière.
for(let i=0;i<n;i++)if(eau[i]&&!eau[mod(i-1,n)]){let l=1;for(;l<n&&eau[(i+l)%n];l++);if(l<3)for(let j=0;j<l;j++)eau[(i+j)%n]=0}bord.forEach((e,i)=>{if(!nu[i])bord[i]=Math.min(e,T.demi[i]+(eau[i]?PISTE.eau:PISTE.glissiere));bord[i]=r2(bord[i])})}return C}function cirTous(){const T={};for(const cle of LIEUX)for(const e of[0,1])T[e?cle+'-':cle]=cirBati(cle,e);return T}const CIRCUITS=cirTous()// ----- Lire et suivre -----
const cirDe=(s)=>CIRCUITS[s.cir.envers?s.cir.cle+'-':s.cir.cle]
const cirK=(C,voie)=>(voie?C.courte:C)
const cirI=(C,i,voie)=>(voie?borne(i,0,C.courte.n-1):mod(i,C.n))
function cirAu(C,way,voie){const K=cirK(C,voie),P=K.pts,i=voie?borne(Math.floor(way/K.pas),0,K.n-2):Math.floor(way/K.pas),f=way/K.pas-i,A=P[cirI(C,i,voie)],B=P[cirI(C,i+1,voie)]
const tx=A.tx+(B.tx-A.tx)*f,ty=A.ty+(B.ty-A.ty)*f,l=Math.sqrt(tx*tx+ty*ty)||1
return{x:A.x+(B.x-A.x)*f,y:A.y+(B.y-A.y)*f,tx:tx/l,ty:ty/l}}const cirPt=(C,voie)=>(d,e)=>{const p=cirAu(C,d,voie);return[p.x-p.ty*e,p.y+p.tx*e,Math.atan2(p.ty,p.tx)]}// Autour de sa dernière place seulement, 20 px de part et d'autre : ni un croisement ni une route voisine ne trompe le compteur de tours.
function cirSitue(C,x,y,way,voie){const K=cirK(C,voie),P=K.pts,k=Math.round(way/K.pas)
let m=1e9,w=way,off=0,s=0
for(let i=k-PISTE.fenetre;i<=k+PISTE.fenetre;i++){if(voie&&(i<0||i>=K.n))continue
const j=voie?i:mod(i,K.n),u=P[j],dx=x-u.x,dy=y-u.y,e=dx*dx+dy*dy
if(e<m){m=e;w=i*K.pas+dx*u.tx+dy*u.ty;off=dy*u.tx-dx*u.ty;s=j}}return{way:w,off,i:s}}// Le raccourci étale son chemin sur la portion qu'il saute : le classement reste vrai dedans, et faire demi-tour rend le chemin gagné.
const cirEtale=(K,cw)=>K.de+(K.a-K.de)*cw/K.total
function cirSuit(C,q){const K=C.courte,met=(voie,m,way,cw)=>{q.voie=voie;q.way=r4(way);q.off=r4(m.off);q.i=m.i;q.cw=r4(cw)}
if(K&&q.voie){const tour=Math.round((q.way-cirEtale(K,q.cw))/C.total)*C.total,e=cirSitue(C,q.x,q.y,q.cw,1),cw=borne(e.way,0,K.total),b=tour+(cw>K.total/2?K.a:K.de)
const m=cirSitue(C,q.x,q.y,cirSitue(C,q.x,q.y,b,0).way,0)// Revenu sur la grande route : au bout du raccourci, ou en débordant là où les deux se touchent encore. Jamais 50 px plus loin d'un coup : tomber en vol sur la branche d'à côté rendait 145 px.
if(Math.abs(m.off)<C.demi[m.i]&&(cw<12||cw>K.total-12||(Math.abs(e.off)>K.demi&&m.way<q.way+50)))met(0,m,m.way,0)
else met(1,e,tour+cirEtale(K,cw),cw)
return}const m=cirSitue(C,q.x,q.y,q.way,0)
if(K&&Math.abs(m.off)>C.demi[m.i])for(const[b,cw]of[[K.de,0],[K.a,K.total]]){const tour=Math.round((m.way-b)/C.total)*C.total
if(Math.abs(m.way-tour-b)>PISTE.entree)continue
const e=cirSitue(C,q.x,q.y,cw,1),w=borne(e.way,0,K.total)
if(Math.abs(e.off)<K.demi+2&&Math.abs(e.way-w)<2){met(1,e,tour+cirEtale(K,w),w);return}}met(0,m,m.way,0)}const cirDemi=(C,i,voie)=>(voie?C.courte.demi:C.demi[mod(i,C.n)])// Le raccourci n'a pas de rail : l'eau ou le vide l'accompagne des deux côtés.
function cirBord(C,i,cote,voie){if(voie)return{d:C.courte.demi+PISTE.eau,eau:true}
const j=mod(i,C.n)
return cote>0?{d:C.bordD[j],eau:C.eauD[j]===1}:{d:C.bordG[j],eau:C.eauG[j]===1}}// À lire après avoir avancé et suivi l'engin : le vide dont il vient de passer la lèvre, dans un sens ou dans l'autre. route : 1, on n'y tombe pas.
function cirVide(C,q){for(const e of C.vides){if(e.voie!==(q.voie?1:0))continue
const p=e.voie?q.cw:mod(q.way,C.total),t=cirK(C,e.voie).pts[cirI(C,q.i,e.voie)],v=q.vx*t.tx+q.vy*t.ty,avant=p-v
if((v>0&&avant<e.de&&p>=e.de&&avant>e.de-9)||(v<0&&avant>e.a&&p<=e.a&&avant<e.a+9))return e}return null}const cirPorte=(C,way)=>Math.max(0,Math.floor(way/C.total*PISTE.portes))
const cirReste=(s,C,q)=>Math.max(0,s.nt*C.total-q.way)// Reste-t-il PISTE.libre px d'un seul tenant, à côté de ce piège, des pièges voisins et d'un roc ? Deux pièges à moins d'une longueur d'engin se comptent ensemble.
function cirLibre(s,C,way,off,r){const p=cirAu(C,way,0),i=mod(Math.round(way/C.pas),C.n),d=C.demi[i],B=[[off-r,off+r]],T={huile:HUILE.r,mine:MINE.r,trou:TROU.r}
const met=(x,y,l,h,marge)=>{const dx=x-p.x,dy=y-p.y,le=Math.abs(p.tx)*l+Math.abs(p.ty)*h,tr=Math.abs(p.ty)*l+Math.abs(p.tx)*h,e=dy*p.tx-dx*p.ty
if(Math.abs(dx*p.tx+dy*p.ty)<r+le+marge&&Math.abs(e)<d+tr)B.push([e-tr,e+tr])}
for(const t of s.sol)if(Math.abs(mod(t.way-way+C.total/2,C.total)-C.total/2)<40)met(t.x,t.y,T[t.g]||r,T[t.g]||r,ENGIN.r*2)
for(const t of C.rocs)met(t.x,t.y,t.r,t.r,ENGIN.r)
for(const t of C.blocs)met(t.x+t.l/2,t.y+t.h/2,t.l/2,t.h/2,ENGIN.r)
B.sort((a,b)=>a[0]-b[0])
let de=-d,large=0
for(const[a,b]of B){large=Math.max(large,Math.min(a,d)-de);de=Math.max(de,b)}return Math.max(large,d-de)>=PISTE.libre}// ----- Le plus court chemin : un fil tendu entre les bords -----
// N : [{ x, y, nx, ny, lo, hi, o }], des portes en travers de la route, o l'écart cherché. raide 0 : le plus court ; plus haut : des courbes plus larges.
// boucle faux : la première porte est tenue, la dernière libre.
function cirTend(N,passes,raide,boucle){const n=N.length,X=N.map((q)=>q.x+q.nx*q.o),Y=N.map((q)=>q.y+q.ny*q.o)
for(let k=0;k<passes;k++)for(let i=boucle?0:1;i<n;i++){const q=N[i],a=boucle?(i||n)-1:i-1,b=boucle?(i+1)%n:Math.min(i+1,n-1)
let v
if(!boucle&&i===n-1)v=(X[a]-q.x)*q.nx+(Y[a]-q.y)*q.ny
else if(raide){const c=(a||n)-1,d=(b+1)%n,l=2+6*raide
v=(((X[a]+X[b])*(1+4*raide)-(X[c]+X[d])*raide)/l-q.x)*q.nx+(((Y[a]+Y[b])*(1+4*raide)-(Y[c]+Y[d])*raide)/l-q.y)*q.ny}else{const dx=X[b]-X[a],dy=Y[b]-Y[a],l=q.nx*dy-q.ny*dx;v=Math.abs(l)<0.01?q.o:((X[a]-q.x)*dy-(Y[a]-q.y)*dx)/l}q.o=borne(q.o+(v-q.o)*(raide?1.6:1.85),q.lo,q.hi)
X[i]=q.x+q.nx*q.o;Y[i]=q.y+q.ny*q.o}let l=0
for(let i=1;i<n;i++)l+=cirL(X[i-1],Y[i-1],X[i],Y[i])
return boucle?l+cirL(X[n-1],Y[n-1],X[0],Y[0]):l}const cirPortes=(C,i)=>{const u=C.pts[i],l=Math.max(0,C.demi[i]-ENGIN.r);return{x:u.x,y:u.y,nx:-u.ty,ny:u.tx,lo:-l,hi:l,o:0}}// Le départ décalé d'un stade : n places de front, chacune reculée jusqu'à ce que son plus court chemin à la sortie du premier virage vaille celui de la plus loin.
// NOTE 2026-12 : cela rend égal un engin SEUL. En peloton de huit, le couloir intérieur sort devant ; mélanger la longueur du couloir à la corde n'y a rien
// changé de sûr sur quatre circuits. Le remède est dans la conduite (se traverser les deux premières secondes), pas ici : outils/test-departs.js.
// NOTE 2026-12-30 : de front, huit engins entraient ensemble dans un virage de 32 px et roulaient en tas cinq secondes, sept visages cachés sur huit. En course (rangs), deux
// files voisines ne sont jamais au même rang. Rendre le recul une seule fois ne suffit pas, doubler coûte plus que la distance : le premier rang gagnait 18 courses sur 40.
// Rendu trois fois, étalé sur quelques tours, les trois rangs se valent : 45 courses à huit, 16, 18 et 16 victoires. À quatre, tous de front : deux rangs n'y
// découvraient aucun visage de plus et le second gagnait 8 courses sur 12.
const cirRang=(n,k)=>(n-1-k)%(n<5?1:3)
function cirGrille(C,n,rangs){const l=(way,off)=>{const p=cirAu(C,way,0),N=[{x:p.x,y:p.y,nx:-p.ty,ny:p.tx,lo:off,hi:off,o:off}]
const i0=Math.ceil((way+1.5)/C.pas),k=Math.floor(C.sortie/C.pas)-i0+1
for(let i=0;i<k;i++)N.push(cirPortes(C,mod(i0+i,C.n)))
return cirTend(N,140,0,false)}
const O=Array.from({length:n},(_,k)=>(k-(n-1)/2)*PISTE.file),W=O.map(()=>-PISTE.recul),L=O.map((o)=>l(-PISTE.recul,o)),but=Math.max(...L)
return O.map((off,k)=>{for(let j=0;j<5&&but-L[k]>0.02;j++){W[k]-=but-L[k];L[k]=l(W[k],off)}// Derrière la ligne la route se resserre : les files avec elle, personne ne part dans l'herbe.
const du=rangs?cirRang(n,k)*PISTE.rang:0,way=W[k]-du,p=cirAu(C,way,0),o=du?off*Math.min(1,(cirDemi(C,mod(Math.floor(way/C.pas),C.n),0)-ENGIN.r)/Math.max(1,-O[0])):off
return{x:r4(p.x-p.ty*o),y:r4(p.y+p.tx*o),h:r4(Math.atan2(p.ty,p.tx)),way:r4(way),off:r4(o),du:du*PISTE.credit}})}// La ligne d'un bon pilote : courte, mais assez ronde pour garder sa vitesse.
// NOTE 2026-12 : le contrat passe aussi la dotation d'usine. Mesuré à 15 % de moteur ou de pneus en plus : la meilleure ligne reste la même à 0,1 s près.
function cirCorde(C){const raide=CIR_RAIDE,N=C.pts.map((q,i)=>cirPortes(C,i))
cirTend(N,160,raide,true)// Un roc ou un conteneur : on passe du côté où l'on allait, s'il y reste de quoi conduire ; sinon de l'autre.
let gene=false
for(const t of C.rocs.map((e)=>({x:e.x,y:e.y,l:e.r,h:e.r})).concat(C.blocs.map((e)=>({x:e.x+e.l/2,y:e.y+e.h/2,l:e.l/2,h:e.h/2})))){let m=1e9,k=0
N.forEach((q,i)=>{const e=loin2(q.x,q.y,t.x,t.y);if(e<m){m=e;k=i}})
const c=N[k],e=(t.x-c.x)*c.nx+(t.y-c.y)*c.ny,tr=Math.abs(c.nx)*t.l+Math.abs(c.ny)*t.h+ENGIN.r+1,le=Math.abs(c.ny)*t.l+Math.abs(c.nx)*t.h+ENGIN.r
const droite=c.o>e?c.hi-e-tr>1:e-tr-c.lo<1
gene=true
N.forEach((q)=>{if(Math.abs((q.x-c.x)*-c.ny+(q.y-c.y)*c.nx)<le+4&&loin2(q.x,q.y,t.x,t.y)<(le+12)*(le+12)){const f=(t.x-q.x)*q.nx+(t.y-q.y)*q.ny;if(droite)q.lo=Math.min(q.hi,Math.max(q.lo,f+tr));else q.hi=Math.max(q.lo,Math.min(q.hi,f-tr))}})}if(gene)cirTend(N,160,raide,true)
return N.map((q)=>Math.round(q.o*10)/10)}// ----- L'aperçu de l'étape Terrain (SPEC §40.11) : 22 x 17 cases de 9 px, posées comme en partie -----
// r route, x raccourci, c caisse, d départ, e eau, b roc, s saut, « . » le lieu. Le nombre de caisses suit l'option. 90 et 52 l'appellent depuis leur crochet.
function cirPlan(a,cle,sol){const C=CIRCUITS[cle],opt=(a&&a.opt)||{},col=22,lig=17,T=9,X=CADRE.x+1,Y=CADRE.y-1.5,P=[]
const pres=(K,x,y)=>K!==null&&K.pts.some((q,i)=>proche(q.x,q.y,x,y,(K===C?C.demi[i]:K.demi)-0.5))
const lac=(e,x,y)=>Math.abs(x-e.x)<e.rx+2&&Math.abs(y-e.y)<Math.max(e.ry,5),roc=(l,h,u,v,x,y)=>x+T/2>l+2&&x-T/2<u-2&&y+T/2>h+2&&y-T/2<v-2
for(let r=0;r<lig;r++)for(let c=0;c<col;c++){const x=X+(c+0.5)*T,y=Y+(r+0.5)*T
const plein=C.rocs.some((e)=>roc(e.x-e.r,e.y-e.r,e.x+e.r,e.y+e.r,x,y))||C.blocs.some((e)=>roc(e.x,e.y,e.x+e.l,e.y+e.h,x,y))
P.push(pres(C,x,y)?plein?'b':'r':pres(C.courte,x,y)?'x':C.lacs.some((e)=>lac(e,x,y))||C.mer.some((e)=>x+4>e.x&&y>e.y&&y<e.y+e.h)?'e':'.')}const ici=(x,y)=>[borne(Math.floor((x-X)/T),0,col-1),borne(Math.floor((y-Y)/T),0,lig-1)],met=(x,y,l)=>{const q=ici(x,y);P[q[1]*col+q[0]]=l}
const large=C.demi[0]-4,d0=cirPt(C,0),k=CAISSE.range[opt.caisses]||3
for(let e=-large;e<=large;e+=4){const q=d0(0,e);met(q[0],q[1],'d')}for(const g of C.rangs)for(let i=0;i<k+g.k-3;i++){const q=d0(g.way,(i-(k+g.k-4)/2)*CAISSE.serre);met(q[0],q[1],'c')}for(const v of C.vides){const q=cirAu(C,(v.de+v.a)/2,v.voie);met(q.x,q.y,'s')}for(const z of sol||[])if(z.g==='trou')met(z.x,z.y,'t')     // route « Défoncée » : l'aperçu montre ses trous
const n=a&&a.players?borne(a.players.length,1,8):2
return{cols:col,rows:lig,plan:P.join(''),starts:cirGrille(C,n).map((q)=>ici(q.x,q.y))}}// Plein Gaz, 20 : la conduite (CONTRAT §4.2, §6.1). Le modèle mesuré est outils/conduite-modele.js : on ne change une formule d'ici qu'avec lui.
// « Le pouce montre où aller sur l'écran, l'engin y va et accélère seul. B tenu dans un virage : on glisse, on garde sa vitesse ; relâché, le turbo part. »
// Personne ne recule, personne ne reste planté : un mur fait glisser, une chute coûte 1,2 s, et un choc laisse toujours 35 % de la vitesse.
//
// La mémoire d'un engin se lit à la fin du pas. Une IA essaie ses coups en roulant une COPIE de sa fiche : conPas n'écrit alors que dans la copie,
// ni compte, ni son, ni effet (conVrai).
// Réglages propres à ce module, aucun ne donne d'avantage. bouche : 40° autour du raccourci, le pouce le demande ; levre : retour 14 px avant un vide ;
// touche : 12 px/s, en dessous un frottement ne s'entend pas ; corde : px du bord intérieur ; vire : 11° de route en 12 px, c'est un virage ; roc : px d'où l'on s'en écarte.
const CON={bouche:0.7,levre:14,touche:0.33,corde:3,vire:0.2,roc:40,vide:600}
function conEngin(x,y,h,way){return{x:r4(x),y:r4(y),h:r4(h),vx:0,vy:0,way:r4(way),off:0,i:0,voie:0,cw:0,vise:r4(h),vide:0,rh:r4(h),der:0,charge:0,arc:0,corde:0,turbo:0,tv:0,herbe:0,pousse:0,huile:0,tete:0,trou:0,air:0,dehors:0,abri:0,aspi:0,du:0,v:0,mur:0,frein:1,}}// ----- Où l'on est -----
const conVrai=(s,q)=>(q.id>=0?s.pl[q.id]===q:s.mac.includes(q))
const conSect=(C,q)=>{const l=q.voie?C.courte.pts:C.pts;return l[mod(q.i,l.length)]}// La route d px plus loin, du raccourci jusqu'à celle qu'il rejoint.
function conDevant(C,q,d){if(!q.voie)return cirAu(C,q.way+d,0)
const w=q.cw+d
return w<C.courte.total?cirAu(C,w,1):cirAu(C,C.courte.a+w-C.courte.total,0)}const conCap=(p)=>Math.atan2(p.ty,p.tx)// Le vide qu'on a sous les roues, ou null. Sert de filet à cirVide : une poussée peut y mener sans passer la lèvre. Le saut du Tremplin n'en est pas un, une route
// passe dessous : trop lent, on la traverse au sol, au milieu des autres.
function conDessous(C,q){const w=q.voie?q.cw:mod(q.way,C.total)
return C.vides.find((v)=>!v.route&&v.voie===q.voie&&w>=v.de&&w<v.a)||null}// Ce qui arrête l'engin de ce côté : la glissière, ou l'eau et le vide derrière elle si elle est tombée.
function conBord(s,C,q){const c=q.off>0?1:-1,b=cirBord(C,q.i,c,q.voie)
return!b.eau&&!q.voie&&objOuvert(s,q.i,c)?{d:cirDemi(C,q.i,0)+PISTE.eau,eau:true}:b}// ----- Le pouce -----
const conDos=(d)=>borne((Math.abs(d)-N.DOS0)/(N.DOS1-N.DOS0),0,1)// Près de la route, l'aide ramène le pouce vers elle, sans saut ; au ras du bord, un pouce resté trop longtemps vers le dehors ne fait que longer.
function conRail(d,bord){const m=Math.abs(d),bas=N.RAIL0*N.RAIL
const g=m<=N.RAIL0?m*N.RAIL:m>=N.RAIL1?N.RAIL1:bas+(N.RAIL1-bas)*(m-N.RAIL0)/(N.RAIL1-N.RAIL0)
return(d<0?-1:1)*g*(1-N.RETIENT*bord)*(1-conDos(d))}// À la bouche du raccourci, l'aide s'efface devant qui le montre du pouce : sinon elle le ramènerait sur la grand-route.
function conBouche(C,q,rh){if(!C.courte||q.voie)return false
const d=mod(q.way-C.courte.de+C.total/2,C.total)-C.total/2
if(Math.abs(d)>PISTE.entree)return false
const e=Math.abs(angle(q.vise-conCap(C.courte.pts[0])))
return e<CON.bouche&&e<Math.abs(angle(q.vise-rh))}const conLache=(q)=>q.vide>N.GRACE||q.arrive>0// Où le nez veut aller. Pouce levé, l'engin suit la route tout seul et revient au milieu ; un roc se contourne, du côté que montre le pouce.
// NOTE 2026-12 : sans ce détour, l'aide (40 % du pouce) menait un débutant droit dans les blocs des Quais, 34 chocs forts en neuf tours.
function conCible(C,q,rh,dv,demi){const lache=conLache(q),m=conContourne(C,q,lache?0:dv),colle=m!==null&&conColle(C,q)&&(m-q.off)*dv<0
if(lache)return rh-borne((q.off-(m===null?0:m))*0.05,-0.4,0.4)
if(conBouche(C,q,rh))return q.vise
return rh+(m===null?0:borne((m-q.off)*0.05,-0.4,0.4))+conRail(dv,colle?1:dv*q.off>0?borne(Math.abs(q.off)/demi*2-1,0,1):0)}// ----- Un pas -----
// e = { x, y, b } : le joystick et B. Rend le fait marquant du pas : '', 'sort', 'saute', 'pose', 'mur', 'derape', 'corde'.
function conPas(s,a,q,e){const C=cirDe(s),frein=q.frein,trou=q.trou>0
q.frein=1;q.mur=0
if(q.abri>0)q.abri--
if(trou)q.trou--
if(q.dehors>0){q.v=0
if(--q.dehors===0)conRevient(s,a,q)
return''}if(e.x*e.x+e.y*e.y>=N.MORT*N.MORT&&!q.arrive){q.vise=r4(Math.atan2(e.y,e.x));q.vide=0}else if(q.vide<CON.vide)q.vide++
if(q.air>0)return conVol(s,a,q,C)
conAspire(s,q)
let mot=''
if(q.tete>0)conToupie(a,q,C)
else mot=conRoule(s,a,q,C,!!e.b&&!q.arrive&&!trou,frein*(trou?1-TROU.coute:1))
conPlafond(q)
conAvance(s,q,C)
const v=cirVide(C,q)||conDessous(C,q)
if(v&&conElan(q)){conPorte(C,q,v);if(q.huile>0)conSouffle(a,q);conSaute(q,0);if(conVrai(s,q))son(s,'saut',{p:q.id});return'saute'}if(v&&!v.route){conSort(s,a,q);return'sort'}const touche=conMurs(s,a,q,C)
q.v=r4(Math.sqrt(q.vx*q.vx+q.vy*q.vy))
if(touche==='sort'||q.mur>=conMur(q))return touche
return mot||touche||conCorde(s,q,C)}function conAvance(s,q,C){const voie=q.voie,cw=q.cw
q.x=r4(q.x+q.vx);q.y=r4(q.y+q.vy)
cirSuit(C,q)
if(q.voie===voie)return
q.rh=r4(conCap(conSect(C,q)))                                     // on change de route : l'angle entre les deux n'est pas un virage pris
if(voie&&cw>C.courte.total/2&&conVrai(s,q))fait(s,q.id,'coupes')}const conElan=(q)=>q.vx*q.vx+q.vy*q.vy>=SAUTE.min*SAUTE.min// Qui a l'élan passe toujours : à 70 % de vitesse il manquerait 2 px sur le vide de la Digue, on les lui donne.
function conPorte(C,q,v){const w=q.voie?q.cw:mod(q.way,C.total),d=(v.a-w+1)/SAUTE.vol,n=Math.sqrt(q.vx*q.vx+q.vy*q.vy)
if(d>n){q.vx=r4(q.vx*d/n);q.vy=r4(q.vy*d/n)}}// En l'air : tout droit, rien ne touche, mais le nez tourne : posé dans l'axe, on repart ; le raccourci des Épingles débouche en travers et se gagne là. Retomber dans un vide est une chute, sauf avec l'élan : on finit alors de le passer.
function conVol(s,a,q,C){conAvance(s,q,C)
q.v=r4(Math.sqrt(q.vx*q.vx+q.vy*q.vy))
const rh=conCap(conDevant(C,q,q.v*N.LOIN)),n=conCible(C,q,rh,conLache(q)?0:angle(q.vise-rh),cirDemi(C,q.i,q.voie))
q.h=r4(angle(q.h+borne(angle(n-q.h)*N.VISE,-N.TOURNE,N.TOURNE)))
if(--q.air>0)return''
const v=conDessous(C,q)
if(v&&conElan(q)){q.air=1;return''}if(v||Math.abs(q.off)>conBord(s,C,q).d){conSort(s,a,q);return'sort'}q.rh=r4(conCap(conSect(C,q)))
return'pose'}// Une mine : le nez fait un tour, l'engin garde sa route à 35 %. Il ne sort jamais tout seul pendant qu'on n'a pas la main.
function conToupie(a,q,C){const u=conDevant(C,q,0),but=N.V*N.BAS,f=q.vx*u.tx+q.vy*u.ty,l=(q.vy*u.tx-q.vx*u.ty)*0.8,g=f>but?Math.max(but,f*0.8):Math.min(but,f+N.ACC)
q.tete--
q.h=r4(q.tete===0?conCap(u):angle(q.h+TAU/sec(a,MINE.tete)))
q.vx=r4(g*u.tx-l*u.ty);q.vy=r4(g*u.ty+l*u.tx)
q.turbo=0;q.der=0;q.charge=0;q.arc=0;q.corde=0;q.rh=r4(conCap(u))
if(q.pousse>0)q.pousse--}// L'aspiration : 12 pas dans l'axe d'un autre, 10 à 150 px derrière lui, puis 18 pas gardés. Qui suit roule plus vite, mais dans les pièges de celui qui mène. Active quand aspi >= ASPI.pas. La même pour tous, à toute place.
function conAspire(s,q){if(q.id<0)return
const la=!q.arrive&&!q.saute&&s.pl.some((p)=>p.id!==q.id&&!p.dehors&&!p.air&&!p.arrive&&!p.saute&&p.voie===q.voie&&p.way-q.way>=ASPI.de&&p.way-q.way<=ASPI.a&&Math.abs(p.off-q.off)<=ASPI.cote)
if(la)q.aspi=q.aspi>=ASPI.pas-1?ASPI.pas+ASPI.garde:q.aspi+1
else q.aspi=q.aspi>ASPI.pas?q.aspi-1:0}const conSouffle=(a,q)=>{if(q.id>=0)q.repit=Math.max(q.repit,sec(a,CHOC.repit))}// Le cœur : le nez tourne vers le pouce, la vitesse suit avec sa glisse. « reste » : la part de vitesse laissée par un câble ou un trou.
function conRoule(s,a,q,C,b,reste){const v=Math.sqrt(q.vx*q.vx+q.vy*q.vy),demi=cirDemi(C,q.i,q.voie),rh=conCap(conDevant(C,q,v*N.LOIN)),lache=conLache(q)
const dv=lache?0:angle(q.vise-rh),endormi=s.ensemble&&q.id>=0&&q.vide>sec(a,AV.mou)
let but=N.V*(lache?(endormi?AV.lent:N.LACHE):1)*(1-(1-N.DOS_V)*conDos(dv))
const ecart=angle(conCible(C,q,rh,dv,demi)-q.h),dehors=Math.abs(q.off)>demi,nitro=q.turbo>0&&q.tv===4,vrai=conVrai(s,q)
q.herbe=r2(borne(q.herbe+(dehors?0.08:-0.12),0,1))
const der=b&&v>N.V*N.D_SEUIL&&!dehors,huile=q.huile>0&&!der          // déraper traverse l'huile
// Une gêne à la fois : la glisse finie, trois secondes où rien d'autre ne prend. Sans cela, huile, câble puis mine s'enchaînaient en moins d'une seconde.
if(q.huile>0&&--q.huile===0)conSouffle(a,q)
const pneus=1+PIECE.pneus*pieCran(q,'pneus'),moteur=1+PIECE.moteur*pieCran(q,'moteur')
const tour=Math.min(N.TOURNE,N.PRISE*pneus*(1-(1-N.HERBE_P)*q.herbe)/Math.max(v,0.3))*(huile?N.H_TOURNE:1)*(der?N.D_TOURNE:1)*(nitro?NITRO.braque:1)
const w=borne(ecart*N.VISE,-tour,tour),vire=Math.abs(w)
q.h=r4(angle(q.h+w))// Le turbo se charge en tournant B tenu, et part au relâché. La ROUTE doit avoir tourné de 20° : en ligne droite ou en zigzag, rien.
let mot=''
if(der){q.der++;q.arc=r4(q.arc+angle(rh-q.rh))
if(vire>N.D_MIN&&++q.charge===N.D_1&&vrai){son(s,'derap',{p:q.id});if(q.id>=0)lecDis(s,a,q.id,'turbo')}}else{if(q.charge>=N.D_1&&Math.abs(q.arc)>=N.D_ARC&&!dehors&&!q.trou){const grand=q.charge>=N.D_2
conTurbo(q,grand?N.T_2:N.T_1,grand?2:1);mot='derape'
if(vrai){fait(s,q.id,'derapages');fait(s,q.id,'turbos');son(s,'relance',{p:q.id,step:pieCran(q,'moteur')+pieCran(q,'reservoir')});fx(s,'turbo',q.x,q.y,q.id,grand?2:1)}}q.der=0;q.charge=0;q.arc=0;q.corde=0}q.rh=r4(rh)// La vitesse rangée en avant (f) et de côté (l) ; le côté s'use, et en dérapage une part repart en avant.
const cx=Math.cos(q.h),cy=Math.sin(q.h)
let f=q.vx*cx+q.vy*cy,l=-q.vx*cy+q.vy*cx
const perdu=l*(der?N.D_ADH:N.ADH*(1-0.35*q.herbe)*(huile?N.H_ADH:q.pousse>0?N.P_ADH:1))
if(q.pousse>0)q.pousse--
l-=perdu
f+=Math.abs(perdu)*(der?N.D_REND:0.25)// Le moteur paie en ligne, les pneus en virage : part vaut 0 tout droit, 1 dès un virage de 32 px de rayon.
const part=Math.min(1,vire/N.COURBE)
but*=(1+(moteur-1)*(1-part)+(pneus-1)*part)*(1-N.VIRE*(der?N.D_VIRE:1)*vire)
if(q.turbo>0){q.turbo--;but*=nitro?NITRO.fois:N.T_V}else{q.tv=0;if(der)but*=vire>N.D_MIN?N.D_V:N.D_LIGNE}if(!der)but*=1-N.LEVE*borne((Math.abs(ecart)-N.LEVE0)/(N.LEVE1-N.LEVE0),0,1)
but*=(1-(1-N.HERBE_V)*q.herbe)*(q.aspi>=ASPI.pas?ASPI.fois:1)*(q.du>0?1+PISTE.rend:1)*reste
const acc=q.turbo>0?N.T_ACC:N.ACC*(1.25-0.5*borne(f/N.V,0,1))
f=f<but?Math.min(but,f+acc):Math.max(but,f-N.FREIN)
if(q.du>0)q.du=r4(Math.max(0,q.du-f*PISTE.rend/(1+PISTE.rend)))       // ce que ce pas a rendu du recul de son rang
q.vx=f*cx-l*cy;q.vy=f*cy+l*cx
return mot}// L'écart où passer à côté du roc qui vient, ou null si rien ne barre. Côté : le pouce s'il penche, sinon celui où l'on est, sinon le plus large.
function conContourne(C,q,dv){if(q.voie||!(C.rocs.length||C.blocs.length))return null
for(const o of conRocs(C)){if(!proche(q.x,q.y,o.x,o.y,CON.roc+o.r+Math.max(o.l,o.h)))continue
const p=cirSitue(C,o.x,o.y,q.way,0),u=C.pts[p.i],large=o.r+o.l*Math.abs(u.ty)+o.h*Math.abs(u.tx)+ENGIN.r+2,long=o.r+o.l*Math.abs(u.tx)+o.h*Math.abs(u.ty)
if(q.way>p.way+long||p.way-q.way>CON.roc+long||Math.abs(q.off-p.off)>=large)continue
return p.off+large*(Math.abs(dv)>CON.vire&&!conColle(C,q)?(dv>0?1:-1):Math.abs(q.off-p.off)>1?(q.off>p.off?1:-1):p.off>0?-1:1)}return null}// Au flanc d'un roc, comme au ras du bord : le pouce qui pousse dedans ne fait que longer.
const conColle=(C,q)=>conRocs(C).some((o)=>Math.abs(borne(q.x,o.x-o.l,o.x+o.l)-q.x)+Math.abs(borne(q.y,o.y-o.h,o.y+o.h)-q.y)<o.r+ENGIN.r+2)// Rocs et blocs au même format : un rectangle de demi-côtés (l, h) gonflé de r. Un roc rond a des côtés nuls.
const conRocs=(C)=>C.rocs.map((o)=>({x:o.x,y:o.y,l:0,h:0,r:o.r})).concat(C.blocs.map((o)=>({x:o.x+o.l/2,y:o.y+o.h/2,l:o.l/2,h:o.h/2,r:0})))// Un virage passé à moins de 3 px du bord intérieur en dérapant. Une fois par dérapage, et seulement s'il a chargé.
function conCorde(s,q,C){if(q.charge<N.D_1||q.corde)return''
const k=angle(conCap(conDevant(C,q,6))-conCap(conDevant(C,q,-6)))
if(Math.abs(k)<CON.vire||(k>0?q.off:-q.off)<cirDemi(C,q.i,q.voie)-CON.corde)return''
q.corde=1
if(conVrai(s,q))fait(s,q.id,'cordes')
return'corde'}// ----- Murs, eau, retour -----
// Additions finies, un seul plafond : à 3 px par pas, aucun engin ne traverse un piège ni une glissière.
function conPlafond(q){const v=Math.sqrt(q.vx*q.vx+q.vy*q.vy),k=v>N.MAX?N.MAX/v:1
q.vx=r4(q.vx*k);q.vy=r4(q.vy*k)}// Le mur glisse, il n'arrête pas : ce qui entre rebondit au quart, ce qui longe garde 95 %. (nx, ny) va vers le mur.
function conHeurte(q,nx,ny,trop){const vn=q.vx*nx+q.vy*ny
q.x=r4(q.x-nx*trop);q.y=r4(q.y-ny*trop)
if(vn<=0)return
const garde=1-(1-N.MUR_F)*borne(vn/0.4,0,1)
q.mur=r4(Math.max(q.mur,vn))
q.vx=r4((q.vx-vn*nx)*garde-nx*vn*N.MUR);q.vy=r4((q.vy-vn*ny)*garde-ny*vn*N.MUR)}function conMurs(s,a,q,C){const u=conSect(C,q)
for(const o of q.voie?[]:conRocs(C)){const px=borne(q.x,o.x-o.l,o.x+o.l),py=borne(q.y,o.y-o.h,o.y+o.h),r=ENGIN.r+o.r,dx=px-q.x,dy=py-q.y,d=Math.sqrt(dx*dx+dy*dy)
if(d>=r)continue// Le centre dans le bloc même : on ressort par où l'on est venu.
if(d<0.01)conHeurte(q,u.tx,u.ty,r);else conHeurte(q,dx/d,dy/d,r-d)
if(Math.abs(dx*u.tx+dy*u.ty)<0.8*d){cirSuit(C,q);continue}// De face, un roc renverrait en arrière sans fin : on glisse du côté où l'on est déjà, sinon vers le milieu.
const e=cirSitue(C,o.x,o.y,q.way,0).off,c=(Math.abs(q.off-e)>0.5?(q.off>e?1:-1):e>0?-1:1)*CHOC.ecarte
q.vx=r4(q.vx-u.ty*c);q.vy=r4(q.vy+u.tx*c);q.pousse=N.POUSSE
cirSuit(C,q)}const b=conBord(s,C,q),trop=Math.abs(q.off)-b.d
if(trop>0){if(b.eau){conSort(s,a,q);return'sort'}const c=q.off>0?1:-1,w=conSect(C,q),dur=q.mur
q.mur=0
conHeurte(q,-w.ty*c,w.tx*c,trop)// Le nez se remet dans le sens du mur : personne ne reste planté face à lui (E12).
if(q.mur>0)q.h=r4(angle(q.h+angle(conCap(w)-q.h)*0.12))
q.off=r4(c*b.d);q.mur=Math.max(q.mur,dur)}return q.mur>0?'mur':''}// Dehors 1,2 s : l'eau, un vide raté, une retombée hors de la route, une seule suite pour tous. Ni pièce ni objet perdus.
function conSort(s,a,q){if(q.dehors>0)return
q.dehors=sec(a,RETOUR.dehors)
q.vx=0;q.vy=0;q.v=0;q.turbo=0;q.tv=0;q.der=0;q.charge=0;q.arc=0;q.corde=0;q.air=0;q.huile=0;q.tete=0;q.trou=0;q.pousse=0;q.aspi=0
if(!conVrai(s,q))return
fait(s,q.id,'bains')
fx(s,'gerbe',q.x,q.y,q.id);son(s,'eau',{p:q.id})
if(q.id>=0)lecDis(s,a,q.id,'eau')}// Retour au milieu de la route, au même chemin, jamais plus loin ; du raccourci, à sa bouche ; d'un vide, juste avant la lèvre ; d'un roc, à côté.
function conRevient(s,a,q){const C=cirDe(s),recule=(m)=>Math.floor((q.way-m)/C.total)*C.total+m,vide=!q.voie&&conDessous(C,q)
const w=q.voie?recule(C.courte.de):vide?recule(vide.de)-CON.levre:Math.floor(q.way/C.pas)*C.pas,p=cirAu(C,w,0)
q.x=p.x;q.y=p.y;q.way=r4(w);q.voie=0;q.cw=0
q.off=0
const o=r4(conContourne(C,q,0)||0)
const h=conCap(p),v=N.V*RETOUR.part
q.x=r4(p.x-p.ty*o);q.y=r4(p.y+p.tx*o);q.off=o;q.h=r4(h);q.rh=q.h;q.vise=q.h;q.vx=r4(Math.cos(h)*v);q.vy=r4(Math.sin(h)*v);q.v=r4(v)
q.i=mod(Math.round(w/C.pas),C.n);q.herbe=0;q.dehors=0;q.air=0;q.abri=sec(a,RETOUR.abri)
if(conVrai(s,q)){fx(s,'revient',q.x,q.y,q.id);son(s,'revient',{p:q.id})}}// Un vol dure 25 pas, au tremplin comme aux Vérins (vole : 1). 30 remet vole à 0 après la retombée.
function conSaute(q,vole){q.air=SAUTE.vol;q.vole=vole?1:0;q.der=0;q.charge=0;q.arc=0;q.corde=0;q.tete=0;q.huile=0}// Le seul endroit où un turbo naît. Le plus long gagne, ils ne s'ajoutent pas ; la Nitro passe devant tous.
function conTurbo(q,pas,tv){const n=pas+N.T_PLUS*pieCran(q,'reservoir')
if(q.turbo>0&&tv!==4&&(q.tv===4||q.turbo>=n))return
q.turbo=n;q.tv=tv}// ----- Entre engins -----
const conRayon=(q)=>q.r||ENGIN.r
const conMasse=(q)=>(q.id>=0?1:q.poids||1)+CHOC.poids*pieCran(q,'parechocs')// NOTE 2026-12 : « Ça cogne » valait 16 px/s ; à quatre, 3 gros chocs par course contre 1,7 : la tuile ne changeait rien. À 11 px/s, 9. Elle ne parle que des
// engins : la glissière et les rocs gardent leur seuil (conMur), sinon la Carrière déshabillerait tout le monde.
const conMur=(q)=>CHOC.fort+CHOC.cran*pieCran(q,'parechocs')
const conSeuil=(a,q)=>conMur(q)-(a.opt.contact==='percute'?CHOC.fort*(1-CHOC.percute):0)
const conAbsent=(q)=>q.dehors>0||q.abri>0||q.arrive>0||q.saute>0// Une machine n'a pas de tours : le demi-tour d'écart ne se compte qu'entre deux places.
const conLoin=(s,p,q)=>p.id>=0&&q.id>=0&&Math.abs(p.way-q.way)>COURSE.detour*cirDe(s).total
const conAmis=(a,p,q)=>p.id>=0&&q.id>=0&&allies(a,p.id,q.id)// Les deux premières secondes, on se traverse : à huit, le couloir de la corde gagnait la bousculade du premier virage une fois sur deux ou plus (test-departs.js).
function conPasse(s,a,p,q){return(!s.ensemble&&!s.tours&&s.pas<sec(a,COURSE.protege))||p.air>0||q.air>0||a.opt.contact==='traverse'||!conVise(s,a,p,q)}// L'option « On se traverse » ne parle que des chocs : on se vise encore, sinon trois objets sur six ne feraient plus rien.
function conVise(s,a,p,q){return p!==q&&!conAbsent(p)&&!conAbsent(q)&&!conAmis(a,p,q)&&!conLoin(s,p,q)}// Une poussée pour un engin nu ; un lourd en reçoit moins. dv 1,2 l'écarte d'environ 12 px.
function conPousse(q,nx,ny,dv){if(q.dehors>0||q.air>0)return
const k=dv/conMasse(q)
q.vx+=nx*k;q.vy+=ny*k;q.pousse=N.POUSSE
conPlafond(q)}// Des équipiers se traversent, mais ne restent pas l'un sur l'autre : à huit, un pilote disparaissait derrière un autre dix secondes de suite. Ils se rangent côte à côte, sans rien
// perdre de leur vitesse ; au bord, seul celui qui a la place se pousse.
const CON_AMIS={pres:17,glisse:0.7}                              // px entre deux corps qui se lisent ; px par pas, chacun
function conCote(C,p,q,dx,dy,d,P,Q){if(conAbsent(p)||conAbsent(q)||p.air>0||q.air>0||p.voie||q.voie)return
const u=conSect(C,p),cote=dx*-u.ty+dy*u.tx,c=Math.abs(cote)>0.2?(cote>0?1:-1):p.id<q.id?1:-1,k=CON_AMIS.glisse*(1-d/CON_AMIS.pres)
const place=(o,sens)=>(o.off*sens<cirDemi(C,o.i,0)-ENGIN.r-2?k:0),kp=place(p,-c),kq=place(q,c)
P.x+=u.ty*c*kp;P.y-=u.tx*c*kp;Q.x-=u.ty*c*kq;Q.y+=u.tx*c*kq}// Tous ont avancé ; on additionne tous les chocs, puis on les applique : l'ordre des joueurs ne compte pas.
function conChocs(s,a){const C=cirDe(s),L=s.pl.concat(s.mac),suite=L.map(()=>({x:0,y:0,vx:0,vy:0}))
for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const p=L[i],q=L[j],r=conRayon(p)+conRayon(q)
let dx=q.x-p.x,dy=q.y-p.y,d=Math.sqrt(dx*dx+dy*dy)
if(d>=r||conPasse(s,a,p,q)){if(s.ensemble&&d<CON_AMIS.pres&&conAmis(a,p,q))conCote(C,p,q,dx,dy,d,suite[i],suite[j]);continue}const trop=r-d,ua=conSect(C,p),ub=conSect(C,q)
let tx=ua.tx+ub.tx,ty=ua.ty+ub.ty
const n=Math.sqrt(tx*tx+ty*ty)
if(n<0.1){tx=ua.tx;ty=ua.ty}else{tx/=n;ty/=n}if(d<0.01){dx=-ty;dy=tx;d=1}                          // l'un sur l'autre : on s'écarte en travers de la route
const nx=dx/d,ny=dy/d,mp=conMasse(p),mq=conMasse(q),pp=mq/(mp+mq),pq=mp/(mp+mq),P=suite[i],Q=suite[j]
P.x-=nx*trop*pp;P.y-=ny*trop*pp;Q.x+=nx*trop*pq;Q.y+=ny*trop*pq
const vn=(p.vx-q.vx)*nx+(p.vy-q.vy)*ny
if(vn<=0)continue// Par derrière, on ne donne pas sa vitesse à celui de devant : on glisse à côté, chacun d'un côté de la route.
const dos=Math.abs(nx*tx+ny*ty)>0.8,J=(1+CHOC.rebond)*vn/(1/mp+1/mq)*(dos?CHOC.dos:1)
P.vx-=J*nx/mp;P.vy-=J*ny/mp;Q.vx+=J*nx/mq;Q.vy+=J*ny/mq
if(dos){const large=p.off>0?-1:1,e=Math.abs(q.off-p.off)>0.01?q.off-p.off:p.way<q.way?-large:large,c=(e>0?1:-1)*CHOC.ecarte
P.vx+=ty*c*pp;P.vy-=tx*c*pp;Q.vx-=ty*c*pq;Q.vy+=tx*c*pq}const x=r2((p.x+q.x)/2),y=r2((p.y+q.y)/2)
s.chocs.push({a:refDe(p),b:refDe(q),force:r4(vn),x,y,dos})
if(vn>=CON.touche){son(s,'choc');if(vn<conSeuil(a,p)&&vn<conSeuil(a,q))fx(s,'choc',x,y,p.id,r2(vn))}}L.forEach((q,i)=>{const e=suite[i]
if(!e.x&&!e.y&&!e.vx&&!e.vy)return
q.x=r4(q.x+e.x);q.y=r4(q.y+e.y);q.vx+=e.vx;q.vy+=e.vy
if(e.vx||e.vy){q.pousse=N.POUSSE// Personne ne s'arrête sur un choc : pas de bouchon. Une machine lourde, elle, tient sa place.
const u=conSect(C,q),f=q.vx*u.tx+q.vy*u.ty,bas=N.V*N.BAS
if(q.id>=0&&f<bas){q.vx+=u.tx*(bas-f);q.vy+=u.ty*(bas-f)}}conPlafond(q)})}// Plein Gaz, 25 : caisses, pièces montées, et la seule porte d'un gros choc (CONTRAT §4.3, §6.2, §6.3).
// « Une caisse montre ce qu'elle donne. Une pièce se garde ; un gros choc fait tomber la dernière ; le premier qui passe la prend. »
// Tout se relève d'abord, tout s'applique ensuite : à prise égale, ni le numéro de place ni le classement ne départage.
//
// Une caisse éteinte garde un t que rien n'atteint : pour tout le monde, c'est une caisse qui ne revient pas.
// Réglages propres à ce module. repris : sans cette seconde, un engin entre deux caisses voisines prendrait les deux ; ouvre : d'une caisse
// blindée, le deuxième coup compte s'il est vraiment un deuxième coup ; bord : une pièce tombe sur la route, tout entière.
const PIE={morte:99999,repris:1,ouvre:0.6,bord:4,face:0.5,ecart:5,choc:350}// ----- Ce qu'on porte -----
const pieCran=(q,fam)=>Math.min(PIECE.cran,q.pieces.filter((f)=>f===fam).length+q.usine[fam])
const piePlace=(q,fam)=>q.pieces.length<PIECE.max&&pieCran(q,fam)<PIECE.cran// Une durée promise en secondes : à la montre en direct ; au tracé, elle vaut des coups entiers, comptés en images de roulage.
const pieDuree=(s,a,v,coups)=>(s.tours?TT.roule*(coups||1):sec(a,v))// En aventure, qui a posé son téléphone ne prend rien et ne reçoit rien.
const pieDort=(s,a,q)=>s.ensemble&&q.vide>sec(a,AV.mou)
const pieAbsent=(q)=>q.dehors>0||q.air>0||q.arrive>0||q.saute>0// ----- Les chances, écrites une fois : la partie les tire, le petit « i » les lit -----
// L'aventure ne montre pas ces réglages : ce qui reste coché d'une Course d'avant n'y vide ni les caisses, ni le contrat « Monte un moteur ».
const pieRegle=(a,cle)=>(a.variant==='aventure'?undefined:a.opt[cle])
const pieFamilles=(a)=>{const p=pieRegle(a,'pieces'),l=FAMILLES.filter((f)=>!Array.isArray(p)||p.includes(f));return l.length?l:FAMILLES}
const pieOption=(a)=>(CAISSE.range[pieRegle(a,'caisses')]?a.opt.caisses:'normal')// Combien d'objets dans une rangée de n caisses ; le reste en pièces. Sans aucun objet coché, que des pièces.
// NOTE 2026-12-30 : à un objet par rangée tout du long, chacun était plein à mi-course et plus personne n'avait de quoi gêner. On se monte trois tours, puis on se dispute la route.
const pieObjets=(s,a,n)=>(s.jour.length?Math.min(CAISSE.objets[pieOption(a)]+(!s.tours&&!s.ensemble&&s.phase>0?CAISSE.dispute:0),n-1):0)// Le contenu d'une caisse, d'après ses voisines : la rangée garde son compte d'objets et des familles différentes, mais on ne sait pas où.
function pieContenu(s,a,c){const L=s.caisses.filter((v)=>v.rang===c.rang),dedans=L.map((v)=>v.c),vides=dedans.filter((v)=>v==='').length
const manque=pieObjets(s,a,L.length)-dedans.filter((v)=>OBJETS.includes(v)).length
const neuf=(l)=>{const libre=l.filter((v)=>!dedans.includes(v));return a.pick(libre.length?libre:l)}
return a.rand()*vides<manque?neuf(s.jour):neuf(pieFamilles(a))}// SPEC §52, avec les arguments du SDK : of(s, a) et draw(s, a, id). Une caisse montre son contenu, d'où shown.
function pieOdds(s,a){// Les objets cochés, pas les quatre tirés : on lit ces chances avant la partie, et son tirage n'est pas encore fait.
const p={},F=pieFamilles(a),O=objCoches(a),met=(l,v)=>{for(const k of l)p[k]=(p[k]||0)+v/l.length}
if(!s.caisses.length)return[]
for(const c of s.caisses){const n=s.caisses.filter((v)=>v.rang===c.rang).length,o=pieObjets(s,a,n)/n
if(o>0)met(O,o/s.caisses.length)
met(F,(1-o)/s.caisses.length)}return[{id:'caisse',name:'Caisse',art:'item:caisse',shown:true,list:Object.keys(p).map((item)=>({item,p:p[item]}))}]}function pieTire(s,a){const c=s.caisses.find((v)=>v.t===0)
if(!c)return null
const r=[c.c]
pieOuvre(s,a,c,PERSONNE)
return r}// ----- Les caisses sur la route -----
function pieRangs(s,a){const C=cirDe(s),plus=CAISSE.range[pieOption(a)]-CAISSE.range.normal
s.caisses=[]
C.rangs.forEach((r,rang)=>{const n=borne(r.k+plus,CAISSE.range.rares,CAISSE.range.beaucoup),serre=Math.min(CAISSE.serre,2*(cirDemi(C,mod(Math.round(r.way/C.pas),C.n),0)-1)/(n-1))
for(let j=0;j<n;j++){const[x,y]=cirPt(C,0)(r.way,(j-(n-1)/2)*serre)
s.caisses.push({n:++s.num,x:r2(x),y:r2(y),way:r4(r.way),rang,c:'',t:0,pv:0,par:PERSONNE})}})
for(const c of s.caisses)c.c=a.fresh(()=>pieContenu(s,a,c))}// Au dernier tour du premier, ou au tracé dans son dernier demi-tour, plus aucune caisse : ce qu'on porte est tout ce qui reste.
function pieFinies(s){if(s.ensemble)return false
if(!s.tours)return s.phase===2
const l=cirDe(s).total
return s.pl.some((q)=>q.loin>=(s.nt-TT.demi)*l)}function pieOuvre(s,a,c,id){c.t=pieDuree(s,a,CAISSE.retour,TT.caisse);c.c='';c.par=id
if(c.pv>0)c.t=PIE.morte}const pieVeut=(q,c)=>!(q.obj&&OBJETS.includes(c.c))// La caisse que cet engin touche à ce pas, ou null. On attend qu'il soit à sa hauteur : en biais, il passe d'abord à 8 px d'une voisine.
function pieTouchee(s,a,q){let r=null,m=CAISSE.r
const neuf=pieDuree(s,a,CAISSE.retour,TT.caisse)-pieDuree(s,a,PIE.repris)
for(const c of s.caisses){if(c.t!==0||!pieVeut(q,c))continue
const d=trajet(q,c.x,c.y),passe=(q.x-c.x)*q.vx+(q.y-c.y)*q.vy>=0
if(d>=m||(!passe&&d>CAISSE.r*PIE.face))continue
if(s.caisses.some((v)=>v.rang===c.rang&&v.par===q.id&&v.t>neuf&&v.t<PIE.morte))continue
m=d;r=c}return r&&{c:r,d:m}}function piePris(s,a,id,c){const q=s.pl[id],quoi=c.c,blinde=c.pv>0// Blindée : le premier coup l'entame, elle se rouvre un instant plus tard à qui insiste.
if(c.pv>1){c.pv--;c.t=sec(a,PIE.ouvre);son(s,'choc');fx(s,'choc',c.x,c.y,id,CHOC.fort);return}pieOuvre(s,a,c,id)
fait(s,id,'pris')
son(s,'caisse')
orDe(s,a,blinde?'blindee':'caisse',id)
lecDis(s,a,id,'pris')
if(OBJETS.includes(quoi)){q.obj=quoi;q.objT=0
fx(s,'objet',c.x,c.y,id,OBJETS.indexOf(quoi));son(s,'choix',{p:id})
return}pieMonte(s,a,id,quoi,'caisse')// En aventure, rouler ensemble paie : la caisse donne sa pièce à chacun de ceux qui sont là.
if(s.ensemble)for(const p of s.pl)if(p.id!==id&&!pieAbsent(p)&&!pieDort(s,a,p)&&proche(p.x,p.y,c.x,c.y,AV.voisin))pieMonte(s,a,p.id,quoi,'caisse')}// de : 'caisse' ou 'chute'. Sans place pour elle, la pièce brûle : elle n'est jamais perdue, on file.
function pieMonte(s,a,id,fam,de){const q=s.pl[id],n=FAMILLES.indexOf(fam)
if(!piePlace(q,fam)){conTurbo(q,PIECE.brule,3)
fx(s,'brule',q.x,q.y,id,n);son(s,'relance',{p:id,step:pieCran(q,'moteur')+pieCran(q,'reservoir')})
return'brule'}q.pieces.push(fam)
fait(s,id,'pieces')
if(de==='chute')lecDis(s,a,id,'pris')
fx(s,'piece',q.x,q.y,id,n)
if(q.pieces.length===PIECE.max)son(s,'power',{step:7})
else son(s,'piece',{p:id,step:[0,4,7][pieCran(q,fam)-1]})
return'monte'}// ----- Perdre -----
// Une pièce tombe derrière, sur la route : jamais dans l'eau, un vide ou un roc, où personne ne pourrait la reprendre.
function pieOu(C,q,cote){const court=q.voie&&q.cw>PIECE.derriere
let w=court?q.cw-PIECE.derriere:q.voie?Math.floor(q.way/C.total)*C.total+C.courte.de:q.way-PIECE.derriere
for(const v of C.vides){const m=court?w:mod(w,C.total);if(!!v.voie===!!court&&m>v.de-PIE.bord&&m<v.a+PIE.bord)w-=m-v.de+PIE.bord}const p=cirAu(C,w,court?1:0),large=court?C.courte.demi:cirDemi(C,mod(Math.round(w/C.pas),C.n),0),off=borne(q.off+cote,PIE.bord-large,large-PIE.bord)
const dur=conRocs(C).some((o)=>proche(p.x-p.ty*off,p.y+p.tx*off,o.x,o.y,o.r+Math.max(o.l,o.h)+PIE.bord))
const e=dur?(off>0?PIE.bord-large:large-PIE.bord):off
return{x:r2(p.x-p.ty*e),y:r2(p.y+p.tx*e),way:r4(court?q.way-PIECE.derriere:w)}}function pieTombe(s,a,q,cote){// Une machine hors d'état laisse une pièce au hasard : elle n'en porte pas.
const g=q.pieces.length?q.pieces.pop():q.id<0?a.pick(FAMILLES):''
if(!g)return false
const p=pieOu(cirDe(s),q,cote||0),n=++s.num
s.chute.push({n,g,x:p.x,y:p.y,way:p.way,t:pieDuree(s,a,PIECE.sol,2),de:q.id})
if(q.id>=0){q.arrache.n=n;q.arrache.t=pieDuree(s,a,PIECE.protege);fait(s,q.id,'perdues')}fx(s,'perd',q.x,q.y,q.id,FAMILLES.indexOf(g))
return true}// Le départ : huit engins de front se frottent, personne n'y laisse rien.
const pieDepart=(s,a)=>!s.ensemble&&(s.tours?s.tt&&s.tt.coup<=1:s.pas<=sec(a,COURSE.protege))// Le liseré : rien de ce que font les autres ne prend. Les pièges et le Grappin l'interrogent aussi.
const pieAbri=(q)=>q.repit>0||q.abri>0||q.dehors>0||q.arrive>0||q.saute>0// La seule porte d'un choc fort. Chacun le subit avec ses pare-chocs à lui ; un piège, lui, ne connaît ni ami ni auteur.
function pieSubit(s,a,q,force,par,cause){if(q.id<0)return advTouche(s,a,q,force,par,cause)?'piece':''
const o=corps(s,par),auteur=o&&o.id>=0&&o.id!==q.id?o.id:PERSONNE
if(force<(cause==='rail'?conMur(q):conSeuil(a,q))||pieAbri(q)||pieDepart(s,a))return''
if(auteur>=0&&cause!=='mine'&&allies(a,q.id,auteur))return''
if(cause!=='rail'){fait(s,q.id,'chocs');fait(s,auteur,'chocs');fait(s,auteur,'forts')}q.repit=pieDuree(s,a,CHOC.repit)
if(cause==='choc'&&auteur>=0)objChoc(s,a,q)// La mine d'un coéquipier, ou la sienne, n'ôte pas de temps : un seul viderait l'horloge de toute l'équipe.
if(s.ensemble&&cause!=='rail'&&!(o&&o.id>=0))aveTouche(s,a,q.id)
if(q.obj){fx(s,'casse',q.x,q.y,q.id,OBJETS.indexOf(q.obj));son(s,'pare',{p:q.id})
lecDis(s,a,q.id,'casse',q.obj)                               // au téléphone : l'objet disparaissait sans un mot, et c'est lui qui vient de sauver la pièce
q.obj='';q.objT=0
return'objet'}const n=Math.min(q.pieces.length,a.opt.casse==='rien'?0:a.opt.casse==='deux'?2:1)
if(!n){q.vx=r4(q.vx*CHOC.reste);q.vy=r4(q.vy*CHOC.reste)
fx(s,'choc',q.x,q.y,q.id,r2(force));son(s,'hit',{p:q.id});sonVibre(s,q.id,200)
return'vitesse'}for(let k=0;k<n;k++)pieTombe(s,a,q,n>1?(k?PIE.ecart:-PIE.ecart):0)
son(s,'perd',{p:q.id});lecDis(s,a,q.id,'perdue')
return'piece'}// ----- Un pas -----
function piePas(s,a){for(const q of s.pl){if(q.repit>0)q.repit--;if(q.arrache.t>0)q.arrache.t--;if(q.obj)q.objT++}const finies=pieFinies(s),montre=pieDuree(s,a,CAISSE.montre)
for(const c of s.caisses){if(finies){c.t=PIE.morte;continue}if(c.t<=0||c.t>=PIE.morte)continue
c.t--
if(c.c===''&&c.t<=montre)c.c=pieContenu(s,a,c)}const la=s.pl.filter((q)=>!pieAbsent(q)&&!pieDort(s,a,q)),veut=[]
if(!finies)for(const q of la){const r=pieTouchee(s,a,q);if(r)veut.push({id:q.id,c:r.c,d:r.d,prend:piePris})}for(const c of s.chute){c.t--
for(const q of la){const d=trajet(q,c.x,c.y)
if(d<PIECE.r&&!(c.de===q.id&&q.arrache.t>0))veut.push({id:q.id,c,d,prend:pieReprend})}}// Deux au même instant : le plus près, au dixième de px ; à égalité, le sort.
for(const c of veut.map((v)=>v.c).filter((c,i,L)=>L.indexOf(c)===i)){const l=veut.filter((v)=>v.c===c),m=Math.min(...l.map((v)=>v.d)),t=l.filter((v)=>v.d<=m+0.1),v=t.length>1?a.pick(t):t[0]
v.prend(s,a,v.id,c)}s.chute=s.chute.filter((c)=>c.t>0)
s.caisses=s.caisses.filter((c)=>!(c.pv>0&&c.t>=PIE.morte))}function pieReprend(s,a,id,c){c.t=0
if(c.de!==id&&c.de>=0)fait(s,id,'reprises')
pieMonte(s,a,id,c.g,'chute')}// Plein Gaz, 30 : les six objets, les trous et la glissière (CONTRAT §4.4, §6.4, §6.5).
// « A lance ce que tu tiens. Ce qui vise les autres se voit une demi-seconde avant, et se pare d'un geste. »
// Aucun objet ne sait qui est premier. Un lancer raté coûte : on perd aussi l'objet qui aurait encaissé le prochain gros choc.
// Le liseré (répit, abri) arrête tout ce que font les autres ; le piège, lui, reste au sol. Un trou est à la route : il prend tout le monde.
//
// q.actT court du geste à la fin de l'effet, annonce comprise : au-dessus de objDure, on annonce encore.
// Réglages propres à ce module. ligne : rien au sol à moins de 40 px de l'arrivée ; machines : pièges de la Régie au sol à la fois ;
// touche : px de plus à la retombée des Vérins, car conChocs vient d'écarter à 8 px tout juste celui sur qui l'on tombe ;
// range : px dont un piège se range en travers avant de reculer ; marge : au moment de mordre, le Grappin pardonne une fois et demie l'axe et la portée du tir, sinon le moindre virage le ferait rater.
const OBJ={ligne:40,machines:6,marge:1.5,range:8,touche:1,refus:{vide:'Aucun objet',seul:'Personne devant',attends:'Attends un peu',etroit:'Trop étroit ici'}}// La poussée qui écarte un engin nu de BOULET.ecarte px : il dérive N.POUSSE pas, puis ses pneus reprennent.
const OBJ_USE=N.ADH*N.P_ADH,OBJ_RESTE=Math.pow(1-OBJ_USE,N.POUSSE)
const OBJ_ECARTE=BOULET.ecarte/((1-OBJ_RESTE)/OBJ_USE+OBJ_RESTE/N.ADH)
const OBJ_PIEGE={huile:HUILE.r,mine:MINE.r,trou:TROU.r}
const objCoches=(a)=>{const o=pieRegle(a,'objets');return OBJETS.filter((g)=>!Array.isArray(o)||o.includes(g))}
const objJour=(a)=>{const l=objCoches(a),t=a.fresh(()=>a.shuffle(l)).slice(0,OBJET.parPartie)
return OBJETS.filter((g)=>t.includes(g))}
const objAnnonce=(s,a,g)=>(s.tours?0:sec(a,OBJET.annonce[g]))
function objDure(s,a,g){if(g==='huile'||g==='mine')return 0
if(s.tours)return TT.roule
if(g==='verins')return SAUTE.vol
if(g==='nitro')return sec(a,NITRO.dure)
return sec(a,g==='boulet'?BOULET.dure:GRAPPIN.dure)}// Au tracé, on dérape par le choix de son arrivée ; en direct, B tenu.
const objDerape=(s,q)=>q.der>0||!!(s.tours&&q.id>=0&&s.tt&&s.tt.bouge&&s.tt.bouge[q.id]&&s.tt.bouge[q.id].derape)
const objNom=(a,id)=>(id>=0?a.players[id].name:'')
const objTous=(s)=>s.pl.concat(s.mac)
const objAbsent=(q)=>q.dehors>0||q.air>0||q.arrive>0||q.saute>0// ----- Lancer -----
// Le plus près devant, sur la route et dans l'axe du nez. Qui est à l'abri ne se vise pas : l'objet partirait pour rien.
function objVise(s,a,id){const q=s.pl[id],C=cirDe(s),portee=s.tours?TT.grappin*TT.case:GRAPPIN.loin
let r='',m=portee
for(const v of objTous(s)){if(v===q||!conVise(s,a,q,v)||v.air>0||pieAbri(v))continue
const d=mod(v.way-q.way,C.total)
if(d<=0||d>=m||(!s.tours&&!objAxe(q,v,1)))continue
m=d;r=refDe(v)}return r}const objAxe=(q,v,large)=>Math.abs(angle(Math.atan2(v.y-q.y,v.x-q.x)-q.h))<=GRAPPIN.angle*large
function objPeut(s,a,id){const q=s.pl[id],R=OBJ.refus
if(q.arrive||q.saute)return R.attends
if(!q.obj)return R.vide
if(pieDepart(s,a)||q.dehors>0||q.air>0||q.act)return R.attends// Un double appui ne dépense pas la caisse qu'on vient de prendre dans l'élan ; et rien ne se pose sur le raccourci.
if(!s.tours&&q.objT<sec(a,OBJET.sourd))return R.attends
if(q.voie&&(q.obj==='huile'||q.obj==='mine'))return R.etroit
if(q.obj==='grappin'&&!objVise(s,a,id))return R.seul
return''}// Rend vrai si l'objet part : l'appui est alors dépensé (a.used).
function objLance(s,a,id){const q=s.pl[id],non=objPeut(s,a,id)
if(non){if(q.non!==non||q.nonT<=0){dit(q,non);son(s,'refus',{p:id})}return false}const g=q.obj,sur=g==='grappin'?objVise(s,a,id):''
q.obj='';q.objT=0
q.act=g;q.actT=objAnnonce(s,a,g)+objDure(s,a,g)
if(g==='grappin')s.fils.push({de:id,sur,t:objDure(s,a,g),vise:objAnnonce(s,a,g),mord:0})
son(s,g,{p:id})// Au tracé, il n'y a pas d'annonce à voir : le piège tombe à mon point de départ, et l'on a tout le coup suivant pour le lire.
if(s.tours)objPart(s,a,q)
return true}// L'annonce est finie : l'objet agit.
function objPart(s,a,q){const g=q.act
if(g==='huile'||g==='mine'){q.act='';q.actT=0;if(!objPose(s,a,g,q,q.id)&&!q.obj)q.obj=g}else if(g==='nitro'){if(!s.tours)conTurbo(q,sec(a,NITRO.dure),4)}else if(g==='verins'){if(q.huile>0&&!s.tours)conSouffle(a,q);conSaute(q,1)}        // sauter hors de l'huile finit la glisse : même répit
else if(g==='boulet')q.frappes=[]}const objPrend=(s,a,q,v)=>v!==q&&!objAbsent(v)&&!pieAbri(v)&&conVise(s,a,q,v)
const objPres=(q,v,r)=>proche(q.x,q.y,v.x,v.y,r+Math.max(0,conRayon(v)-ENGIN.r))
function objEcarte(q,v,dv){const d=Math.sqrt(loin2(q.x,q.y,v.x,v.y)),u=d>0.01
conPousse(v,u?(v.x-q.x)/d:-Math.sin(q.h),u?(v.y-q.y)/d:Math.cos(q.h),dv)}// ----- Un pas -----
function objPas(s,a){// Tous avancent d'abord, puis tous frappent : deux Boulets qui se croisent se touchent tous les deux.
const coups=[]
for(const q of s.pl)if(q.act)objGeste(s,a,q,coups)
for(const c of coups)c()
objFils(s,a)// Le trou d'une mine se creuse une fois le sol relu, sinon il s'effacerait avec elle.
const trous=[]
s.sol=s.sol.filter((z)=>!objSol(s,a,z,trous))
for(const t of trous)objTrou(s,a,t.x,t.y,t.way)}function objGeste(s,a,q,coups){const g=q.act,d=objDure(s,a,g),annonce=!s.tours&&q.actT>d
if(q.dehors>0||q.arrive>0||q.saute>0){// Tombé à l'eau avant que l'objet parte : on le garde. Une chute prend du temps, rien d'autre.
if(annonce&&!q.obj&&!q.arrive&&!q.saute)q.obj=g
q.act='';q.actT=0;q.vole=0
s.fils=s.fils.filter((f)=>f.de!==q.id)
return}// Le Grappin finit avec son câble, qu'un autre module a pu ôter (la cible sort de la course).
if(g==='grappin'&&!s.fils.some((f)=>f.de===q.id)){q.act='';q.actT=0;return}if(q.actT>0)q.actT--
if(annonce){if(q.actT===d)objPart(s,a,q);return}if(g==='boulet'){for(const v of objTous(s))if(!q.frappes.includes(refDe(v))&&objPrend(s,a,q,v)&&objPres(q,v,BOULET.r)){q.frappes.push(refDe(v));coups.push(()=>objBoulet(s,a,q,v))}}else if(g==='verins'){if(q.air>0)return
q.act='';q.actT=0;q.vole=0
const L=objTous(s).filter((v)=>objPrend(s,a,q,v)&&objPres(q,v,VERINS.chute+OBJ.touche))
coups.push(()=>{fx(s,'onde',q.x,q.y,q.id,VERINS.chute);son(s,'choc')
for(const v of L){if(pieSubit(s,a,v,CHOC.chute,refDe(q),'chute')&&v.id>=0)lecDis(s,a,v.id,'verins',objNom(a,q.id));objEcarte(q,v,CHOC.chute)}if(objAbime(s,a))objTrou(s,a,q.x,q.y,q.way)})
return}if(g!=='grappin'&&q.actT===0)q.act=''}function objBoulet(s,a,q,v){fait(s,q.id,'boulets')
fx(s,'onde',v.x,v.y,q.id,ENGIN.r*2)
if(!pieSubit(s,a,v,CHOC.boulet,refDe(q),'boulet'))son(s,'choc')
if(v.id>=0)lecDis(s,a,v.id,'boulet',objNom(a,q.id))
objEcarte(q,v,OBJ_ECARTE)}// ----- Le Grappin : on vise, il mord, il tient. Déraper ou sauter le casse ; doublé, il se détend. -----
function objFils(s,a){const C=cirDe(s),portee=(s.tours?TT.grappin*TT.case:GRAPPIN.loin)*OBJ.marge// Un câble qui a mordu laisse le même répit que l'huile et le choc. Au tracé, 45 le compte en coups.
const souffle=(f,v)=>{if(f.mord&&v&&v.id>=0&&!s.tours)v.repit=Math.max(v.repit,sec(a,CHOC.repit))}
s.fils=s.fils.filter((f)=>{if(f.de<0)return true                                        // un crochet de la Régie : 55 le mène
const q=s.pl[f.de],v=corps(s,f.sur),lache=()=>{souffle(f,v);if(q.act==='grappin'){q.act='';q.actT=0}return false}
if(!v||!objPrend(s,a,q,v))return lache()
const d=mod(v.way-q.way,C.total)
if(!f.mord){if(f.vise>0&&--f.vise>0)return true
if(objDerape(s,v)||d<=0||d>portee||(!s.tours&&!objAxe(q,v,OBJ.marge))){fx(s,'pare',v.x,v.y,v.id);son(s,'pare',{p:v.id});return lache()}f.mord=1
fait(s,f.de,'grappins')
fx(s,'accroche',v.x,v.y,v.id);son(s,'accroche',{p:v.id})
if(v.id>=0)lecDis(s,a,v.id,'grappin',objNom(a,f.de))}if(objDerape(s,v)){fx(s,'pare',v.x,v.y,v.id);son(s,'pare',{p:v.id});return lache()}if(d>C.total/2||--f.t<=0)return lache()
v.frein=Math.min(v.frein,1-GRAPPIN.frein)
return true})}// ----- Ce qui est au sol -----
// Rend vrai quand la chose disparaît. Un piège sert une fois, à tous ceux qui y sont au même instant.
function objSol(s,a,z,trous){if(z.arme>0){z.arme--;return false}if(z.t>0&&--z.t===0)return true
const trou=z.g==='trou',L=objTous(s).filter((v)=>!objAbsent(v)&&(trou?!v.abri&&!v.trou:!pieAbri(v))&&trajet(v,z.x,z.y)<OBJ_PIEGE[z.g])
if(!L.length)return false
if(trou){for(const v of L){v.trou=pieDuree(s,a,TROU.dure);v.der=0;v.charge=0;v.arc=0;v.corde=0}return false}if(z.g==='mine'){objSaute(s,a,z,L);if(objAbime(s,a))trous.push(z)}else for(const v of L)objGlisse(s,a,z,v)
return true}function objGlisse(s,a,z,v){fx(s,'huile',z.x,z.y,v.id)
if(v.id>=0&&objDerape(s,v)){v.charge+=HUILE.charge;son(s,'pare',{p:v.id});return}    // déraper dedans : on passe, et le turbo monte
v.huile=s.tours?TT.roule:sec(a,Math.max(0,HUILE.dure-HUILE.pneus*pieCran(v,'pneus')))
if(z.de>=0&&z.de!==v.id&&!(v.id>=0&&allies(a,z.de,v.id)))fait(s,z.de,'huiles')
son(s,'hit',{p:v.id})
if(v.id>=0)lecDis(s,a,v.id,'huile',objNom(a,z.de))}function objSaute(s,a,z,L){fx(s,'boom',z.x,z.y,z.de);son(s,'boom')
for(const v of L){fait(s,v.id,'mines')
pieSubit(s,a,v,CHOC.mine,z.de>=0?ref('j',z.de):'','mine')
v.tete=pieDuree(s,a,MINE.tete)
if(v.id>=0)lecDis(s,a,v.id,'mine',objNom(a,z.de))}}// La route s'abîme-t-elle ? En aventure, seulement là où un contrat le demande (52 appelle objTrou).
const objAbime=(s,a)=>!s.ensemble&&(ROUTE[a.opt.route]||ROUTE.intacte).trous>0// Une place au sol pour un rayon r : au plus près d'ici en travers, sinon en reculant. Route jamais bouchée, ni ligne, ni rangée de caisses,
// ni vide. Au milieu d'une route de 28 px, un piège ne laisse que 8 px de chaque côté : il se range donc de 4 px, et l'on passe de l'autre.
function objPlace(s,C,way,off,r){for(let k=0;k<OBJET.essais;k++){const w=way-k*OBJET.recule,m=mod(w,C.total),d=Math.max(0,cirDemi(C,mod(Math.round(m/C.pas),C.n),0)-r),e=borne(off,-d,d)
if(m<OBJ.ligne||m>C.total-OBJ.ligne)continue
if(C.vides.some((v)=>!v.voie&&m>v.de-r-ENGIN.r&&m<v.a+r+ENGIN.r))continue
if(C.rangs.some((c)=>Math.abs(c.way-m)<CAISSE.r+r))continue
for(let j=0;j<=OBJ.range*2;j++){const o=e+Math.ceil(j/2)*((j%2===1)===(e>=0)?1:-1)      // d'abord vers le bord où il est déjà : le large reste libre
if(Math.abs(o)>d||!cirLibre(s,C,w,o,r))continue
const p=cirAu(C,w,0)
return{x:r2(p.x-p.ty*o),y:r2(p.y+p.tx*o),way:r4(w)}}}return null}// de : la place, ou MACHINE. Un seul piège par joueur. Rend vrai s'il est posé.
function objPose(s,a,g,q,de){const C=cirDe(s),court=q.voie===1,garde=s.sol.filter((z)=>z.g==='trou'||z.de!==de||de<0)
const avant=s.sol
s.sol=garde                                                     // l'ancien ne compte plus pour la largeur libre
const base=court?Math.floor(q.way/C.total)*C.total+C.courte.de:q.way
let p=g==='trou'?objPlace(s,C,base,q.off,TROU.r):objPlace(s,C,base-(s.tours?0:OBJET.derriere),court?0:q.off,OBJ_PIEGE[g])// NOTE 2026-12-30 : à la corde, 9 px de route n'en font que 5 à vol d'oiseau ; une huile sur cinq se prenait à l'instant même par qui la posait.
for(let k=1;k<5&&p&&!s.tours&&g!=='trou'&&proche(p.x,p.y,q.x,q.y,OBJ_PIEGE[g]+N.MAX);k++)p=objPlace(s,C,base-OBJET.derriere-4*k,court?0:q.off,OBJ_PIEGE[g])
if(!p){s.sol=avant;return false}if(g==='trou'){objCreuse(s,a,p);return true}// Au tracé, un piège prend au coup suivant : on le voit pendant tout un choix.
s.sol.push({n:++s.num,g,x:p.x,y:p.y,way:p.way,de,t:-1,arme:s.tours?TT.roule:g==='mine'?sec(a,MINE.arme):0})
const regie=s.sol.filter((z)=>z.de===MACHINE&&z.g!=='trou')
if(regie.length>OBJ.machines)s.sol.splice(s.sol.indexOf(regie[0]),1)
return true}function objCreuse(s,a,p){s.sol.push({n:++s.num,g:'trou',x:p.x,y:p.y,way:p.way,de:PERSONNE,t:-1,arme:0})
const l=s.sol.filter((z)=>z.g==='trou')
if(l.length>((!s.ensemble&&ROUTE[a.opt.route].trous)||TROU.max))s.sol.splice(s.sol.indexOf(l[0]),1)
if(s.pas>0)fx(s,'trou',p.x,p.y,PERSONNE)}function objTrou(s,a,x,y,way){const C=cirDe(s),m=cirSitue(C,x,y,way,0)
if(Math.abs(m.off)>cirDemi(C,m.i,0)+PISTE.glissiere)return
const p=objPlace(s,C,m.way,m.off,TROU.r)
if(p)objCreuse(s,a,p)}// Un gros choc entre deux engins creuse aussi : sans Mine ni Vérins parmi les objets, « S'abîme » ne faisait plus rien. Un seul trou par rencontre, juste derrière.
function objChoc(s,a,q){if(!objAbime(s,a))return
const x=q.x-Math.cos(q.h)*OBJET.derriere,y=q.y-Math.sin(q.h)*OBJET.derriere
if(!s.sol.some((z)=>z.g==='trou'&&proche(z.x,z.y,x,y,TROU.r*4)))objTrou(s,a,x,y,q.way)}// ----- La glissière -----
const objPresRail=(C,i,j)=>{const d=Math.abs(i-j)%C.n;return Math.min(d,C.n-d)*C.pas<=RAIL.large/2}
function objOuvert(s,i,cote){return s.rails.length>0&&s.rails.some((r)=>r.casse&&r.c===cote&&objPresRail(cirDe(s),r.i,i))}// Un choc de face contre elle, assez fort pour une pièce. Elle se plie, puis cède : l'eau s'ouvre à tous, pour toute la course.
function objRail(s,a,q,force){if(force<conMur(q))return
const C=cirDe(s),c=q.off>0?1:-1,max=s.ensemble?0:(ROUTE[a.opt.route]||ROUTE.intacte).rail
if(max>0&&!q.voie&&Math.abs(q.off)>=cirDemi(C,q.i,0)&&!cirBord(C,q.i,c,0).eau&&!objOuvert(s,q.i,c)){let r=s.rails.find((v)=>v.c===c&&!v.casse&&objPresRail(C,v.i,q.i))
if(!r){r={i:q.i,c,k:0,casse:0};s.rails.push(r)}if(++r.k>=max){r.casse=1;fx(s,'rail',q.x,q.y,q.id);son(s,'boom')}}pieSubit(s,a,q,force,'','rail')}// La course (CONTRAT §4.5, §6.6, §6.7) : départ, tours de piste, phases, arrivée, option « Dernier », place montrée. Le classement vient de
// 60 et de nulle part ailleurs ; rien ici ne regarde la place d'un joueur pour l'aider ou le gêner.
const BAT_LIGNE=40,BAT_DROIT=0.2,BAT_SERRE=1.2,BAT_LOIN=36  // un trou du départ : px autour de la ligne ; radians sur trois engins, au-delà c'est un virage, puis un virage trop serré ; px entre deux trous
const BAT_COMPTE=[4,2,2,0,0]                                    // le ton des cinq dernières secondes : 1, 2, 3, 4, 5 s avant
const BAT_MENACE=3                                                  // s de route avant la ligne où le dernier entend qu'il va sauter
const BAT_MONTE=3,BAT_DEMI=0.5                                    // tours du premier avant qu'on se gêne ; au tracé, part du dernier tour où l'on tient
const batSaute=(s,a)=>!s.tours&&!s.ensemble&&a.opt.dernier==='saute'// Parti sans que personne le remplace. Un sorti est « out » pour le noyau lui aussi, mais il a sa place au classement.
const batParti=(s,a,q)=>q.saute===0&&a.isOut(q.id)
const batRoule=(s,a,q)=>q.arrive===0&&q.saute===0&&!a.isOut(q.id)
const batVivant=(s,a,q)=>q.saute===0&&!a.isOut(q.id)// ----- Le départ -----
// Les tours : en direct, une part de ceux du circuit ; au tracé, un, deux ou trois, dans l'ordre des mêmes valeurs. En élimination, un par explosion
// et un tour calme avant la première, sans descendre sous COURSE.sauteS secondes ; la longueur ajoute des tours calmes.
// NOTE 2026-12-30 : un long circuit faisait un tour de moins au tracé, et « Courte » y valait « Normale ». TT.limite borne la durée à sa place.
function batTours(s,a,C){if(s.tours)return Math.max(1,Object.keys(COURSE.duree).indexOf(a.opt.duree)+1)
if(batSaute(s,a))return Math.max(a.players.length-1+COURSE.calme,Math.ceil(COURSE.sauteS/C.temps))+(COURSE.plus[a.opt.duree]||0)
return Math.max(COURSE.tours,Math.round(C.tours*(COURSE.duree[a.opt.duree]||1)))}function batInit(s,a){s.cir={cle:a.opt.circuit,envers:0}
const C=cirDe(s),grille=cirGrille(C,a.players.length,!s.tours&&!s.ensemble)
s.nt=batTours(s,a,C)
s.corde=cirCorde(C,{moteur:0,pneus:0,parechocs:0,reservoir:0})// La place sur la ligne se tire à chaque partie, revanche comprise : aucun siège n'a la sienne.
const rang=a.fresh(()=>a.shuffle(a.players.map((p)=>p.id)))
rang.forEach((id,k)=>{const g=grille[k],q=s.pl[id]
Object.assign(q,conEngin(r4(g.x),r4(g.y),r4(g.h),r4(g.way)),{off:r4(g.off),du:g.du,i:mod(Math.floor(g.way/C.pas),C.n)})
for(const f of FAMILLES)q.usine[f]=a.statOpt(a.players[id])[f]||0     // les montées d'usine de chacun, réglées à l'étape Stats
q.loin=q.way
q.porte=mod(cirPorte(C,q.way),PISTE.portes)})
s.ordre=rang
s.jour=objJour(a)
pieRangs(s,a)
batTrous(s,a,C)
s.saut.tour=batPremier(s,a)}// Route « Défoncée » : les trous sont là avant la course, jamais avant la première rangée de caisses, où huit engins roulent encore de front.
// NOTE 2026-12 : en ligne droite seulement, il n'en tenait qu'un ou deux sur les six promis, et parfois aucun sur la Digue. Un virage en reçoit donc
// aussi, à l'extérieur : la corde reste propre à qui la tient. De quatre à six par circuit.
function batTrous(s,a,C){const n=ROUTE[a.opt.route].depart,P=[]
if(!n)return
for(const i of a.shuffle(C.pts.map((p,k)=>k))){                // tous les voient dès le départ : « Rejouer » les rend tels quels (T10)
const way=i*C.pas,vire=batVire(C,way),m=cirDemi(C,i,0)-TROU.r
if(P.length>=n)break
if(way<PISTE.premiere||way>C.total-BAT_LIGNE||Math.abs(vire)>BAT_SERRE||P.some((w)=>Math.abs(w-way)<BAT_LOIN))continue
if(C.rangs.some((r)=>Math.abs(r.way-way)<PIECE.derriere)||C.vides.some((v)=>!v.voie&&way>v.de-BAT_LIGNE&&way<v.a+BAT_LIGNE))continue
const off=Math.abs(vire)>BAT_DROIT?(vire>0?-m:m):(a.rand()<0.5?-1:1)*(0.6+0.4*a.rand())*m
if(!cirLibre(s,C,way,off,TROU.r))continue
const p=cirAu(C,way,0)
objTrou(s,a,r4(p.x-p.ty*off),r4(p.y+p.tx*off),r4(way))
P.push(way)}}// De combien la route tourne sur la longueur de trois engins ; positif vers la droite de la course.
function batVire(C,way){const u=cirAu(C,way-ENGIN.long*1.5,0),v=cirAu(C,way+ENGIN.long*1.5,0)
return Math.atan2(u.tx*v.ty-u.ty*v.tx,u.tx*v.tx+u.ty*v.ty)}// ----- Un tour de piste -----
// Appelée une fois par pas en direct et en aventure, une fois par coup au tracé. Un tour se compte au plus loin où l'on est allé, jamais à la
// position : reculer après une chute ne rend pas un tour, repasser la ligne n'en donne pas un second.
function batTour(s,a,id){const q=s.pl[id],C=cirDe(s)
q.tourPas++
if(q.nonT>0&&--q.nonT===0)q.non=''
if(q.arrive>0||q.saute>0)return// NOTE 2026-12-30 : partie sans remplaçant, une voiture vide roulait encore sur son élan ; la ligne passée ainsi, son équipe gagnait. Vide, elle n'arrive plus.
if(!s.ensemble&&batParti(s,a,q))return
if(!s.tours&&!s.ensemble)batBloque(s,a,C,q)                    // en aventure on s'arrête exprès : préparation, plaque à tenir
if(q.way>q.loin)q.loin=q.way
const portes=cirPorte(C,q.loin),t=Math.max(0,Math.floor(portes/PISTE.portes))
q.porte=mod(portes,PISTE.portes)
if(t<=q.tour)return
const tete=!s.pl.some((o)=>o!==q&&o.tour>=t)
q.meilleur=q.meilleur>0?Math.min(q.meilleur,q.tourPas):q.tourPas
q.tour=t
q.tourPas=0
fait(s,id,'tours')
s.faits[id].meilleur=q.meilleur
if(s.ensemble)return
if(t>=s.nt)batArrive(s,a,C,q)
else if(tete&&t===s.nt-1){a.announce('DERNIER TOUR');son(s,'dernier')}else if(tete){fx(s,'tour',q.x,q.y,id,t);son(s,'tour')}}// Coincé : une seconde sans gagner six pixels, et l'on revient au milieu. Le compteur monte d'un par pas et rend ce que l'on avance, le long de la
// route : mesuré à la vitesse et non au chemin, un retour en arrière après une chute ne passe pas pour un blocage.
function batBloque(s,a,C,q){if(q.dehors>0||q.air>0||q.tete>0){q.bloc=0;return}const p=cirAu(C,q.voie?q.cw:q.way,q.voie),v=q.vx*p.tx+q.vy*p.ty
q.bloc=r2(Math.max(0,q.bloc+1-Math.max(0,v)*COURSE.bloque/COURSE.avance))
if(q.bloc<COURSE.bloque)return
q.bloc=0
conRevient(s,a,q)}function batArrive(s,a,C,q){q.arrive=finHeure(s,C,q)
q.obj=''
if(s.arrivee<0){s.arrivee=s.pas// En élimination, la dernière explosion ferme déjà la course : un seul compte à rebours à l'écran.
if(!batSaute(s,a))s.minuterie=!s.tours?sec(a,COURSE.ferme):s.minuterie>=0?s.minuterie:TT.ferme   // déjà annoncée à la limite, la fermeture ne se repousse pas
}son(s,'arrivee',{p:q.id})
a.tell(a.players[q.id],'Arrivé')}// ----- Un pas de course -----
function batPas(s,a){if(s.minuterie>0)s.minuterie--
for(const p of a.players)batTour(s,a,p.id)// Le geste qui décide se revoit : la voiture qui donne la course, seule ou en photo finish.
const cle=s.pl.some((q)=>q.arrive>0&&q.tourPas===0)?finDecisif(s,a).filter((id)=>s.pl[id].arrive>0):[]
if(cle.some((id)=>s.pl[id].tourPas===0)){a.highlight({who:cle[0],by:null,label:cle.length>1?'Photo finish':'Arrivée'})
s.vedette=cle[0]
for(const id of cle)if(s.pl[id].tourPas===0)fx(s,'gagne',s.pl[id].x,s.pl[id].y,id)}if(batSaute(s,a))batExplose(s,a,cirDe(s))
batPhase(s,a)
s.ordre=finRang(s,a).flat()
fait(s,s.ordre[0],'mene')
batPlaces(s,a)
const reste=s.minuterie>0?s.minuterie:s.saut.t
if(!s.tours)BAT_COMPTE.forEach((step,k)=>{if(reste===sec(a,k+1))son(s,'compte',{step})})}// Se monter, se gêner, tenir : le premier donne l'heure à tous. Elle n'avance que dans un sens.
function batPhase(s,a){const vus=s.pl.filter((q)=>batVivant(s,a,q)),tour=Math.max(0,...vus.map((q)=>q.tour))
let f=s.arrivee>=0||tour>=s.nt-1?2:tour>=BAT_MONTE?1:0
if(s.tours&&s.arrivee<0){const part=Math.max(0,...vus.map((q)=>q.way))/cirDe(s).total
f=part>=s.nt-BAT_DEMI?2:part>=s.nt/4?1:0}if(f>s.phase)s.phase=f}
/*
	* La place qu'on lit. Deux engins qui se frottent changent de rang dix fois par seconde : un dépassement ne se montre qu'à six pixels, tenus
	* trois dixièmes. Jamais deux fois la même place, sauf au départ, où tout le monde est premier.
	*/
function batPlaces(s,a){const devant=(p,q)=>(finClasse(a,p)!==finClasse(a,q)?finPasse(s,a,p,q)<0:p.arrive||p.saute?finOrdre(s,a,p,q)<0:p.way-q.way>=COURSE.ecart)
const tete=s.pl.find((q)=>q.place===1),depart=s.pl.every((q)=>q.place===1)
let change=s.tours
for(const q of s.pl){if(!s.pl.some((o)=>o!==q&&o.place<=q.place&&devant(q,o)))q.placeT=0
else if(q.placeT===0)q.placeT=sec(a,COURSE.place)
else if(--q.placeT===0)change=true}if(!change)return
const l=s.pl.slice().sort((p,q)=>p.place-q.place||s.ordre.indexOf(p.id)-s.ordre.indexOf(q.id))
for(let n=0;n<l.length;n++)for(let k=l.length-1;k>n;k--)if(devant(l[k],l[k-1]))l.splice(k-1,2,l[k],l[k-1])
l.forEach((q,k)=>{q.place=k+1;q.placeT=0})
if(!depart&&l[0]!==tete)son(s,'tete',{p:l[0].id})}// ----- L'option « Dernier » (§6.7) -----
// À n engins, les n - 1 derniers tours font chacun une explosion. Tout se déduit du nombre d'engins encore là : une égalité ou un départ se
// rattrape seul au tour suivant, et il n'en reste jamais plus d'un après la dernière ligne.
const batPremier=(s,a)=>Math.max(1,s.nt-s.pl.filter((q)=>batVivant(s,a,q)).length+2)// Combien sautent au tour que l'on dispute (s.saut.tour). lit. 70, 78.
const batNombre=(s,a)=>Math.max(0,s.pl.filter((q)=>batVivant(s,a,q)).length-1-(s.nt-s.saut.tour))
function batExplose(s,a,C){const S=s.saut,la=s.pl.filter((q)=>batVivant(s,a,q)),premier=batPremier(s,a)
if(la.length<2){S.t=-1;return}if(premier>S.tour){S.tour=premier;S.t=-1}                // quelqu'un est parti : la première explosion prévue tombe
const n=batNombre(s,a),passes=la.filter((q)=>q.tour>=S.tour),reste=la.filter((q)=>q.tour<S.tour).sort((p,q)=>p.way-q.way)
if(reste.length>0)batMenace(s,a,C,reste[0])
if(!passes.length)return
S.t=S.t<0?sec(a,COURSE.saute):S.t-1// NOTE 2026-12-30 : à la dernière ligne, il n'en reste qu'un. Deux engins passés ensemble finissaient « à égalité » dans le mode où l'on crie : au même
// pas, le nez le plus avancé gagne, puis le mieux monté, puis le sort. Une équipe entière qui reste a déjà gagné sans cela.
const finale=S.tour>=s.nt// Passés à deux pas près, ils sont ensemble : on attend ces deux pas avant de condamner celui qui suit.
const frais=!finale&&passes.some((q)=>q.tour===S.tour&&q.tourPas<COURSE.exaequo)
if(reste.length>n?S.t>0:frais&&reste.length>0)return
let k=Math.min(n,reste.length)
while(k>0&&k<reste.length&&finPasse(s,a,reste[k],reste[k-1])===0)k--
const perdus=finale?batFinale(s,a,la):reste.slice(0,k)
for(const q of s.pl){if(q.saute>0&&perdus.some((o)=>o.id===q.devine))fait(s,q.id,'devine')
q.devine=-1}let num=Math.max(0,...s.pl.map((q)=>q.saute))// Les numéros d'abord : le premier retiré changerait de groupe, et son ex aequo ne lui serait plus comparable.
const nums=perdus.map((q,j)=>(j===0||finPasse(s,a,q,perdus[j-1])!==0?++num:num))
for(const q of perdus)q.arrive=0
perdus.forEach((q,j)=>batRetire(s,a,q.id,nums[j],S.tour))// Celui qui vient d'y échapper : le dernier de ceux qui restent.
const sauves=la.filter((q)=>q.saute===0).sort((p,q)=>finOrdre(s,a,p,q))
if(perdus.length&&sauves.length>1){const q=sauves[sauves.length-1]
fait(s,q.id,'sursis')
if(q.menace===S.tour)a.tell(a.players[q.id],'Sauvé de peu')}S.tour++
S.t=-1}// Tous sauf le gagnant, le plus loin de la ligne d'abord. L'IA d'un parti saute la première : elle faisait lire « TU ES ÉLIMINÉ » à qui allait gagner.
function batFinale(s,a,la){const sort=a.shuffle(la.map((q)=>q.id))
return la.slice().sort((p,q)=>Number(finParti(s,q))-Number(finParti(s,p))||finOrdre(s,a,q,p)||p.way-q.way||p.pieces.length-q.pieces.length||sort.indexOf(p.id)-sort.indexOf(q.id)).slice(0,-1)}// L'alerte tombe une fois par tour et par personne. NOTE 2026-12-30 : doublé dans les trois dernières secondes, on sautait sans avoir été prévenu.
function batMenace(s,a,C,q){const d=s.saut.tour*C.total-q.way,seuil=N.V*PAS_S*BAT_MENACE
if(d>seuil||q.menace===s.saut.tour)return
q.menace=s.saut.tour
son(s,'menace',{p:q.id})
sonVibre(s,q.id,200)
a.tell(a.players[q.id],'Tu es dernier')}// Un engin sort. Il garde ses pièces et roule encore, pâle, sans rien toucher : ce qu'il tenait et ce qui le tenait s'en va avec lui.
function batRetire(s,a,id,num,tour){const q=s.pl[id],p=a.players[id]
q.saute=num
q.obj='';q.act='';q.actT=0;q.placeT=0;q.devine=-1
s.fils=s.fils.filter((f)=>f.de!==id&&f.sur!==refDe(q))
fx(s,'elimine',q.x,q.y,id)
if(objAbime(s,a))objTrou(s,a,q.x,q.y,q.way)                   // l'explosion marque la route, pour ceux qui restent
son(s,'elimine',{p:id})
sonVibre(s,id,350)
a.cause(p,'Dernier du tour '+tour,null)
a.took(null,p,'out')
a.eliminate(p)
a.tell(p,'TU ES ÉLIMINÉ')
a.highlight({who:id,by:null,label:'Explosion'})}// Sorti, A désigne le prochain : du dernier au premier, un appui après l'autre. Aucun effet sur la course, et plus rien une fois la ligne passée.
function batDesigne(s,a,id){const q=s.pl[id],l=s.ordre.filter((o)=>batVivant(s,a,s.pl[o])).reverse()
if(!q.saute||!l.length)return
if(s.saut.t>=0){dit(q,'Trop tard');son(s,'refus',{p:id});return}q.devine=l[(l.indexOf(q.devine)+1)%l.length]
son(s,'choix',{p:id})}// ----- La fin -----
// lit. Une arrivée attend deux pas avant de clore : qui passe avec elle a la même place, même à la dernière voiture d'une équipe.
function over(s,a){const roulent=s.pl.filter((q)=>batRoule(s,a,q)),camp=a.side(a.players[0]),la=s.pl.filter((q)=>!batParti(s,a,q))// Les autres sont partis sans personne à leur place : c'est joué. Sinon le noyau coupe deux secondes plus tard, sans titres ni bilan, sur des fiches fausses.
if(la.length<2||(la.length<s.pl.length&&camp>=0&&la.every((q)=>a.side(q.id)===a.side(la[0].id))))return true
if(batSaute(s,a)){const la=s.pl.filter((q)=>batVivant(s,a,q))
if(la.length<2||(camp>=0&&la.every((q)=>a.side(q.id)===a.side(la[0].id))))return true}if(!s.tours&&s.pl.some((q)=>q.arrive>0&&q.tourPas<COURSE.exaequo))return false
if(!roulent.length||s.minuterie===0||a.onlyBots(roulent.map((q)=>q.id)))return true
if(s.tours&&s.tt&&s.tt.coup>touPlafondCoups(s))return true
return camp>=0&&finEquipes(s,a).some((l)=>l.filter((q)=>q.arrive>0).length>=finBesoin(s,a))}// Plein Gaz : « Au tracé », le tour par tour (CONTRAT §7, conception/tours.md §8). Tous tracent en même temps, puis tout roule ensemble.
// Un coup : la phase commune du noyau (a.together) tant que s.tt.k vaut 0, puis TT.roule images de route et TT.voir images où l'on regarde.
// L'élan (ex, ey) se compte en cases de TT.case px, à l'écran. Une arrivée (cx, cy) est un changement d'élan : 0, 0 le garde tel quel.
// Une seule courbe sert au dessin, à la règle et aux IA : ce qu'on a vu en traçant est ce qui roule (E21). Aucun tirage, aucun ordre de place.
const TOU_POINTS=12                        // morceaux d'une courbe ; la sortie de route se juge à leurs bouts, pour l'annonce comme pour le roulage
const TOU_TANGENTE=0.35                    // part de la longueur où la courbe garde le nez d'avant, puis prend celui d'après
const TOU_DOS=-0.2                         // au-delà d'un quart de tour, l'engin recule droit au lieu de faire une boucle
const TOU_SAUT=3                           // cases au moins pour passer un vide, comme SAUTE.min en direct
const TOU_REDIT=14                         // images de joystick tenu avant que l'arrivée saute encore
const TOU_POUSSE=0.45                      // joystick : plus qu'un pouce posé, moins qu'une poussée franche
const TOU_SAGE=2                           // cases : l'élan de l'arrivée posée d'avance ; à 3, un téléphone posé gagnait 3 courses sur 14 contre trois IA de niveau 3, à 2 aucune sur 9
const TOU_SECOURS=7                        // s : une IA muette est finie d'office, personne n'attend une machine
const TOU_PENSE=8                          // s : ce qu'il reste au moins pour choisir quand la limite approche, sauf si le chrono est plus court
const TOU_LISSE=0.16                       // part de l'écart d'un choc rendue à chaque image : on voit la voiture partir
const touJoue=(s,a,id)=>{const q=s.pl[id];return!q.arrive&&!q.saute&&!a.isOut(id)}
const touChoix=()=>({cx:0,cy:0,fini:0,finiT:0,arme:0,dor:0,jx:0,jy:0,tient:0,touche:0})// Un coup à rouler. En plus du contrat : dx, dy écart déjà pris, px, py écart à prendre (chocs) ; fort : poussé, il peut sortir ;
// vus : déjà touchés ce coup ; cable, trou, reste : ce qui pèsera sur l'élan ; frappe : un gros choc ; lance : l'objet parti ce coup.
function touCoup(q,ex,ey,turbo,huile,gene){return{ax:q.x,ay:q.y,ah:q.h,ex,ey,bx:q.x,by:q.y,bh:q.h,sort:0,derape:0,turbo,huile,gene,dx:0,dy:0,px:0,py:0,fort:0,vus:[],cable:0,reste:1,frappe:0,trou:0,lance:''}}function touInit(s,a){batInit(s,a)
s.tt={coup:1,k:0,presse:0,horloge:0,choisi:a.players.map(touChoix),bouge:s.pl.map((q)=>touCoup(q,0,0,0,0,0)),bandeau:'',debut:0,durees:[]}
if(a.preview)return// NOTE 2026-12 : tous sur la même ligne au tracé. Le recul de cirGrille égalise la corde d'une conduite en direct ; compté en cases, il laissait le couloir intérieur gagner 10 % des parties à quatre (68 parties), contre 18 % sans lui (62). Le couloir extérieur y reste devant, 32 %.
const C=cirDe(s),way=Math.max(...s.pl.map((q)=>q.way))
for(const q of s.pl){const p=cirAu(C,way,0)
q.x=r4(p.x-p.ty*q.off)
q.y=r4(p.y+p.tx*q.off)
cirSuit(C,q)
q.loin=q.way}for(const p of a.players)touPlace(s,a,p.id)}// ----- La courbe -----
// Elle part dans le sens du nez et finit dans le sens du déplacement : le coup suivant repart sans cassure.
function touPoint(x,y,h,u,v,t){const dx=u-x,dy=v-y,l=Math.sqrt(dx*dx+dy*dy),co=Math.cos(h),si=Math.sin(h)
if(l<0.5||dx*co+dy*si<TOU_DOS*l)return[x+dx*t,y+dy*t]
const z=1-t,m=l*TOU_TANGENTE,b=3*z*z*t,c=3*z*t*t,d=t*t*t,w=z*z*z,f=1-TOU_TANGENTE
return[w*x+b*(x+co*m)+c*(x+dx*f)+d*u,w*y+b*(y+si*m)+c*(y+dy*f)+d*v]}// À l'arrêt, il pivote sur place : un engin rendu à la route le nez de travers aurait sinon à en sortir pour repartir.
const touCap=(e,u,v)=>(e.ex||e.ey?e.h:loin2(e.x,e.y,u,v)>1?Math.atan2(v-e.y,u-e.x):e.h)
function touNez(h,dx,dy){const l=Math.sqrt(dx*dx+dy*dy)
return l<0.5||dx*Math.cos(h)+dy*Math.sin(h)<TOU_DOS*l?h:Math.atan2(dy,dx)}// La même allure pour tous : départ et arrivée en douceur, donc deux engins se croisent au même instant quel que soit leur élan.
const touAllure=(k)=>{const t=borne(k/TT.roule,0,1);return 0.45*t+0.55*t*t*(3-2*t)}// L'engin est-il hors de la route ici ? w : son chemin d'avant. Un vide se passe avec TOU_SAUT cases d'élan, et l'on ne s'arrête pas dedans.
function touVide(C,q,w,l,bout){const p=q.voie?q.cw:mod(q.way,C.total)
for(const e of C.vides){if(e.route||e.voie!==(q.voie?1:0))continue
const av=p-(q.way-w)
if(p>e.de&&p<e.a&&(bout||l<TOU_SAUT))return true
if(av<=e.de&&p>=e.a&&p-av<TT.case*2&&l<TOU_SAUT)return true}return false}function touHors(C,q){if(Math.abs(q.off)>cirBord(C,q.i,q.off<0?-1:1,q.voie).d)return true
if(C.rocs.some((r)=>proche(q.x,q.y,r.x,r.y,r.r+ENGIN.r-1)))return true
return C.blocs.some((b)=>q.x>b.x-ENGIN.r+1&&q.x<b.x+b.l+ENGIN.r-1&&q.y>b.y-ENGIN.r+1&&q.y<b.y+b.h+ENGIN.r-1)}
/*
	* Un coup sur le papier. e = { x, y, h, ex, ey, way, off, i, voie, cw } : un engin arrêté et son élan. Rend le même état après le coup, avec
	* `sort` : 0, ou le morceau (1 à TOU_POINTS) où il quitte la route. Les IA l'enchaînent, la règle le roule, l'écran le dessine.
	*/
function touPapier(C,e,cx,cy){const nx=e.ex+cx,ny=e.ey+cy,u=e.x+nx*TT.case,v=e.y+ny*TT.case,l=Math.sqrt(nx*nx+ny*ny)
const q={x:e.x,y:e.y,way:e.way,off:e.off,i:e.i,voie:e.voie,cw:e.cw}
const h=touCap(e,u,v)
let sort=0
for(let k=1;k<=TOU_POINTS&&!sort&&l>0;k++){const p=touPoint(e.x,e.y,h,u,v,k/TOU_POINTS),w=q.way
q.x=p[0];q.y=p[1]
cirSuit(C,q)
if(touHors(C,q)||touVide(C,q,w,l,k===TOU_POINTS))sort=k}return{x:u,y:v,h:touNez(h,u-e.x,v-e.y),ex:nx,ey:ny,way:q.way,off:q.off,i:q.i,voie:q.voie,cw:q.cw,sort}}const touEtat=(s,id)=>{const q=s.pl[id],b=s.tt.bouge[id];return{x:q.x,y:q.y,h:q.h,ex:b.ex,ey:b.ey,way:q.way,off:q.off,i:q.i,voie:q.voie,cw:q.cw}}// ----- Les arrivées -----
// Vingt et une d'ordinaire. Dans l'huile, cinq. Un cran de moteur, un turbo, un Nitro armé en ajoutent devant ; les pneus, sur les côtés.
function touCases(s,a,id){const q=s.pl[id],b=s.tt.bouge[id],r=[],n=TT.base
if(b.huile)return[[0,0],[1,0],[0,1],[-1,0],[0,-1]]
for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++)if(Math.abs(i)+Math.abs(j)<n*2)r.push([i,j])
const co=Math.cos(q.h),si=Math.sin(q.h),long=Math.abs(co)>=Math.abs(si),dx=long?Math.sign(co):0,dy=long?0:Math.sign(si)
const met=(d,c)=>r.push([dx*d-dy*c,dy*d+dx*c])
const devant=pieCran(q,'moteur')*TT.moteur+(b.turbo>0?TT.turbo:0)+(touNitro(s,id)?TT.turbo:0),cotes=pieCran(q,'pneus')*TT.pneus
for(let k=0;k<devant;k++)met(n+1+Math.floor(k/3),[0,1,-1][k%3])
;[[n,n],[n,-n],[-n,n],[-n,-n],[0,n+1],[0,-n-1]].slice(0,cotes).forEach((c)=>met(c[0],c[1]))
return r}const touNitro=(s,id)=>s.tt.choisi[id].arme>0&&s.pl[id].obj==='nitro'// L'élan tenu : cinq cases, une de plus par moteur. Un turbo ou un Nitro en donne une de plus, le temps du coup.
const touPlafond=(s,id)=>TT.elan+pieCran(s.pl[id],'moteur')*TT.moteur+(s.tt.bouge[id].turbo>0?1:0)+(touNitro(s,id)?1:0)// Freiner reste permis à qui arrive trop vite d'un turbo : une arrivée plus lente que l'élan d'avant est toujours bonne.
function touTient(b,max,cx,cy){const x=b.ex+cx,y=b.ey+cy,l=x*x+y*y
return l<=max*max+0.01||l<b.ex*b.ex+b.ey*b.ey-0.01}// Vingt et une courbes par personne, demandées par la règle, le téléphone, l'écran et sept IA : gardées tant que rien de ce qu'elles lisent ne bouge.
// Garde pure : la clé dit tout ; la perdre ne change aucun résultat.
const touArrivees=(()=>{const garde=[];return(s,a,id)=>{const q=s.pl[id],b=s.tt.bouge[id]
const cle=[s.cir.cle,s.cir.envers,q.x,q.y,q.h,q.way,q.voie,b.ex,b.ey,b.turbo>0?1:0,b.huile,touNitro(s,id)?1:0,pieCran(q,'moteur'),pieCran(q,'pneus'),s.sol.map((o)=>o.g+o.x+':'+o.y).join('.')].join()
if(garde[id]&&garde[id].cle===cle)return garde[id].l
const C=cirDe(s),e=touEtat(s,id),max=touPlafond(s,id)
const l=touCases(s,a,id).map(([cx,cy])=>{const r=touPapier(C,e,cx,cy),h=s.sol.some((o)=>o.g==='huile'&&touFrole(e,r,o,HUILE.r))
return{cx,cy,x:r4(r.x),y:r4(r.y),ok:touTient(b,max,cx,cy),sort:r.sort>0,huile:h,way:r4(r.way),voie:r.voie,cw:r.cw}})
garde[id]={cle,l}
return l}})()// La courbe passe-t-elle sur cette chose ?
function touFrole(e,r,o,rayon){if(!proche(o.x,o.y,(e.x+r.x)/2,(e.y+r.y)/2,Math.sqrt(loin2(e.x,e.y,r.x,r.y))+rayon))return false
const h=touCap(e,r.x,r.y)
for(let k=1;k<=TOU_POINTS;k++){const p=touPoint(e.x,e.y,h,r.x,r.y,k/TOU_POINTS);if(proche(p[0],p[1],o.x,o.y,rayon+1))return true}return false}function touChemin(s,a,id,cx,cy){const e=touEtat(s,id),u=e.x+(e.ex+cx)*TT.case,v=e.y+(e.ey+cy)*TT.case,h=touCap(e,u,v),r=[]
for(let k=0;k<=TOU_POINTS;k++)r.push(touPoint(e.x,e.y,h,u,v,k/TOU_POINTS))
return r}
/*
	* L'arrivée posée d'avance : la plus avancée qui laisse TT.issues issues au coup suivant, avec l'élan ordinaire. Qui ne touche à rien roule donc
	* sans sortir, à TOU_SAGE cases d'élan au plus : on finit la course, on ne la gagne pas en répétant « Fini ». Elle ne regarde ni les pièges, ni les caisses, ni les autres : une personne qui choisit fait mieux.
	*/
function touSur(s,a,id){const C=cirDe(s),e=touEtat(s,id),max=TT.elan+pieCran(s.pl[id],'moteur')*TT.moteur,b=s.tt.bouge[id],long=(c)=>loin2(b.ex+c.cx,b.ey+c.cy,0,0)
const l=touArrivees(s,a,id).filter((c)=>c.ok&&!c.sort&&long(c)<=TOU_SAGE*TOU_SAGE).sort((u,v)=>v.way-u.way||Math.abs(u.cx)+Math.abs(u.cy)-Math.abs(v.cx)-Math.abs(v.cy))
let bon=null,mieux=0
for(const c of l){const r=touPapier(C,e,c.cx,c.cy)
let n=0
for(let i=-TT.base;i<=TT.base&&n<TT.issues;i++)for(let j=-TT.base;j<=TT.base&&n<TT.issues;j++){const x=r.ex+i,y=r.ey+j
if(Math.abs(i)+Math.abs(j)<TT.base*2&&x*x+y*y<=max*max+0.01&&x*Math.cos(r.h)+y*Math.sin(r.h)>-0.01&&!touPapier(C,r,i,j).sort)n++}if(n>mieux){mieux=n;bon=c}if(n>=TT.issues)break}if(bon)return[bon.cx,bon.cy]// Trop tard : freiner. La plus courte, le mur sera au même endroit mais l'arrêt ne coûte rien de plus.
const m=l.concat(touArrivees(s,a,id).filter((c)=>c.ok)).sort((u,v)=>(u.sort?1:0)-(v.sort?1:0)||long(u)-long(v))[0]
return m?[m.cx,m.cy]:[0,0]}function touPlace(s,a,id){if(!touJoue(s,a,id))return
const c=s.tt.choisi[id],v=touSur(s,a,id)
c.cx=v[0];c.cy=v[1]}// ----- Choisir -----
// L'arrivée voisine dans la direction de l'écran où l'on pousse. Les diagonales comptent : quatre poussées au pire.
function touSaute(s,a,id,x,y){const c=s.tt.choisi[id],n=Math.sqrt(x*x+y*y)
let bon=null,mieux=1e9
for(const o of touArrivees(s,a,id)){const dx=o.cx-c.cx,dy=o.cy-c.cy,l=Math.sqrt(dx*dx+dy*dy)
if(!o.ok||l===0)continue
const co=(dx*x+dy*y)/(l*n),v=l*(1+3*(1-co))
if(co>0.6&&v<mieux){mieux=v;bon=o}}if(!bon)return false
c.cx=bon.cx;c.cy=bon.cy
return true}
/*
	* Ce que fait une place pendant le choix : le joystick saute d'arrivée en arrivée, A arme ou range l'objet, B finit. « Fini » est ferme : c'est
	* ce qui rend la promesse vraie pour les autres. Une seconde de grâce, le temps de voir qu'on s'est trompé, et un geste le rouvre.
	*/
function touPrepare(s,a,p){const id=p.id,q=s.pl[id],c=s.tt.choisi[id]
if(!touJoue(s,a,id))return
const e=a.input(p),A=a.pressed(p,'a'),B=a.pressed(p,'b'),l=Math.sqrt(e.x*e.x+e.y*e.y),pousse=l>=TOU_POUSSE
const tourne=pousse&&c.tient>0&&e.x*c.jx+e.y*c.jy<0.7*l,neuf=pousse&&(c.tient===0||tourne)
if(c.fini)c.finiT++
if(pousse||A||B){c.touche=1;c.dor=0}const ferme=c.fini&&c.finiT>sec(a,TT.grace)
c.tient=pousse?(neuf?1:c.tient+1):0
if(neuf){c.jx=r2(e.x/l);c.jy=r2(e.y/l)}if(pousse&&!ferme&&(neuf||(!c.fini&&c.tient%TOU_REDIT===0))){if(neuf){c.fini=0;c.finiT=0}touSaute(s,a,id,e.x,e.y)}if(A&&!ferme)touArme(s,a,id)
if(B&&!c.fini){c.fini=1;c.finiT=0;son(s,'choix',{p:id});if(touArrivees(s,a,id).some((o)=>o.sort&&o.cx===c.cx&&o.cy===c.cy))sonVibre(s,id,200)}   // fini hors de la route : une seconde pour se reprendre
// Une IA muette ne se fait pas attendre. Le chrono compte pour elle comme pour tous.
if(p.level>0&&!c.fini&&s.tt.horloge>sec(a,TOU_SECOURS))c.fini=1}// Le Nitro armé ajoute des arrivées : rangé, l'arrivée qu'il offrait n'existe plus, on revient à la plus sûre.
function touArme(s,a,id){const q=s.pl[id],c=s.tt.choisi[id]
if(!q.obj||s.tt.coup===1){dit(q,q.obj?'Attends un peu':'Aucun objet');son(s,'refus',{p:id});return}c.arme=c.arme?0:1
son(s,'choix',{p:id})
if(!touArrivees(s,a,id).some((o)=>o.ok&&o.cx===c.cx&&o.cy===c.cy))touPlace(s,a,id)}const touDort=(s,id)=>s.tt.choisi[id].dor>=TT.dort
const touHumains=(s,a)=>a.players.filter((p)=>!(p.level>0)&&touJoue(s,a,p.id)&&a.connected(p))// Fini, et passé la seconde de grâce. Un absent n'est jamais attendu ; un endormi non plus, sauf si toute la table dort : le chrono court alors
// en entier, pour lui laisser le temps de revenir.
function touPrets(s,a){const T=s.tt,gens=touHumains(s,a),veille=gens.filter((p)=>!touDort(s,p.id)),pret=(id)=>T.choisi[id].fini&&T.choisi[id].finiT>=sec(a,TT.grace)
if(gens.length&&!veille.length)return gens.every((p)=>pret(p.id))
return veille.every((p)=>pret(p.id))&&a.players.every((p)=>!(p.level>0)||!touJoue(s,a,p.id)||T.choisi[p.id].fini)}
/*
	* L'heure du choix. Quand la moitié des humains a fini, il reste TT.presse secondes aux autres, un tiers du chrono au plus (4 s sur 12) : sans ce tiers,
	* rien ne pressait jamais au chrono d'office. Jamais au premier coup, jamais avant la moitié
	* du chrono, et ceux qu'on attend le lisent (M23). Sous douze secondes de chrono, rien ne presse : il est déjà court.
	*/
function touHeure(s,a){const T=s.tt,gens=touHumains(s,a).filter((p)=>!touDort(s,p.id)),tard=gens.filter((p)=>!T.choisi[p.id].fini),reste=a.turn.timeLeft,court=Math.min(TT.presse,a.turn.seconds/3)
T.horloge++
if(T.coup===1||!tard.length||tard.length*2>gens.length||a.turn.seconds<12)T.presse=0
else if(T.presse>1)T.presse--
else if(!T.presse&&reste<=a.turn.seconds/2&&reste>court){T.presse=Math.round(court*60)
for(const p of tard){a.tell(p,tard.length>1?'On vous attend':'On n\'attend que toi');sonVibre(s,p.id,60)}}// Toujours l'heure du coup : sans elle, le bandeau montrait celle de la partie (« 1492 s »).
a.clock(T.presse?T.presse/60:reste)
const bout=T.presse||Math.round(reste*60)
if(bout===180)for(const p of tard)sonVibre(s,p.id,200)}const TOU_ROULE=(TT.roule+TT.voir)/60    // s d'un coup où personne ne choisit
// Ce que dure un coup à cette table : le plus long des trois derniers, jamais moins que le temps de penser promis.
const touDure=(s,a)=>Math.max(Math.min(a.turn.seconds,TOU_PENSE)+TOU_ROULE,...s.tt.durees)
/*
	* Le choix le plus long qui tienne sous TT.limite. Avant la fermeture, on garde de quoi jouer les TT.ferme derniers coups à la même allure ; fermée,
	* les coups qui restent se partagent le temps. Une table lente de bout en bout n'y perd rien : seule une table rapide qui ralentit tout à la fin
	* est bornée, et chacun garde TOU_PENSE secondes.
	*/
function touReste(s,a){const l=TT.limite-a.t
return Math.floor((s.minuterie<0?l-TT.ferme*touDure(s,a):l/Math.max(1,s.minuterie))-TOU_ROULE)}// Le noyau donne la main à un joueur : on ouvre aussitôt la phase commune, et on la lui reprend (M13).
function touTour(s,p,a){if(!s.tours||s.scene>0||s.done)return
a.together(Math.min(TT.plafond,a.turn.seconds+(s.tt.coup===1?TT.premier:0),touReste(s,a)))
a.endTurn()}function touRevele(s){if(s.tours&&s.scene===0)s.tt.k=1}function touPas(s,a){const T=s.tt
if(a.turn.together){if(T.horloge===0){son(s,'trace');for(const p of a.players)if(touJoue(s,a,p.id))sonVibre(s,p.id,60)}for(const q of s.pl)if(q.nonT>0&&--q.nonT===0)q.non=''
iaPense(s,a)
for(const p of a.players)touPrepare(s,a,p)
touHeure(s,a)
if(touPrets(s,a)||T.presse===1||a.turn.timeLeft<0.05)a.endTurn(3)
return}if(T.k===0)return
touImage(s,a,T.k)
T.k++
if(T.k>TT.roule+TT.voir){touSuite(s,a);a.endTurn()}}// ----- Rouler -----
// Tout part à la même image : les tracés se figent, les objets armés se révèlent. Les pièges tombent là d'où je pars et ne prennent qu'au coup
// d'après : on les aura vus pendant tout un choix (M16).
function touDepart(s,a){const T=s.tt,C=cirDe(s)
for(const p of a.players){const id=p.id,q=s.pl[id],b=T.bouge[id],c=T.choisi[id]
if(!touJoue(s,a,id))continue
const e=touEtat(s,id),r=touPapier(C,e,c.cx,c.cy)// Travers de deux cases ou plus : un dérapage. Il laisse la gomme, casse un câble et donne un turbo au coup suivant.
b.derape=(e.ex||e.ey)&&Math.abs(c.cy*Math.cos(e.h)-c.cx*Math.sin(e.h))>=TT.derape-0.05?1:0
Object.assign(b,{ax:q.x,ay:q.y,ah:r4(touCap(e,r.x,r.y)),bx:r4(r.x),by:r4(r.y),bh:r4(r.h),sort:r.sort})
q.der=b.derape;q.tv=b.turbo>0?1:0;q.turbo=b.turbo>0?1:0;q.frein=1
fait(s,id,'coups')
if(b.derape)son(s,'derap',{p:id})
if(b.turbo>0){fait(s,id,'turbos');son(s,'relance',{p:id})}}// Tous sont prêts à rouler avant que le premier objet parte : un Grappin vise les mêmes places, qu'on soit J1 ou J8.
for(const p of a.players)if(touJoue(s,a,p.id)&&T.choisi[p.id].arme&&s.pl[p.id].obj)touLance(s,a,p.id)
son(s,'feu')}// 30 tient l'objet de bout en bout, dans les deux rythmes : un piège tombe à mon départ et s'arme au coup suivant, le reste dure ce coup-ci.
function touLance(s,a,id){const q=s.pl[id],g=q.obj
if(!objLance(s,a,id))return
s.tt.bouge[id].lance=g
if(g==='nitro'){q.turbo=1;q.tv=4}}
/*
	* L'image k du roulage : tous avancent, puis on relève tous les chocs avec les positions d'avant, puis on les applique ; caisses et pièges
	* ensuite, comme en direct. Appelée une fois par pas, k de 1 à TT.roule + TT.voir.
	*/
function touImage(s,a,k){if(k===1)touDepart(s,a)
if(k<=TT.roule){const la=a.players.filter((p)=>touJoue(s,a,p.id)).map((p)=>s.pl[p.id])
for(const q of la)touAvance(s,a,q,k)
touChocs(s,a,la.filter((q)=>!q.dehors))
piePas(s,a)
if(k===TT.roule)touPosee(s,a,la)
return}// Pendant qu'on regarde, une place par image cherche son arrivée d'avance : huit d'un coup feraient sauter l'image.
const id=k-TT.roule-1
if(id<s.pl.length&&touJoue(s,a,id))touPlace(s,a,id)}function touAvance(s,a,q,k){const b=s.tt.bouge[q.id],C=cirDe(s),ox=q.x,oy=q.y
if(q.dehors>0){q.vx=0;q.vy=0;q.v=0;return}const mx=b.px*TOU_LISSE,my=b.py*TOU_LISSE
b.px=r4(b.px-mx);b.py=r4(b.py-my);b.dx=r4(b.dx+mx);b.dy=r4(b.dy+my)
const t=touAllure(k),p=touPoint(b.ax,b.ay,b.ah,b.bx,b.by,t),n=touPoint(b.ax,b.ay,b.ah,b.bx,b.by,Math.min(1,t+0.02)),voie=q.voie,cw=q.cw,w=q.way
q.x=r4(p[0]+b.dx);q.y=r4(p[1]+b.dy)
q.vx=r4(q.x-ox);q.vy=r4(q.y-oy);q.v=r4(Math.sqrt(q.vx*q.vx+q.vy*q.vy))// Le nez suit la courbe ; en marche arrière il reste où il est.
const ux=n[0]-p[0],uy=n[1]-p[1]
q.h=t>=0.98?b.bh:ux*ux+uy*uy>1e-4?r4(touNez(q.h,ux*100,uy*100)):q.h
cirSuit(C,q)
if(voie&&!q.voie&&cw>C.courte.total/2&&q.way>=w)fait(s,q.id,'coupes')
const vide=C.vides.some((e)=>e.voie===(q.voie?1:0)&&(q.voie?q.cw:mod(q.way,C.total))>e.de-2&&(q.voie?q.cw:mod(q.way,C.total))<e.a+2)// Les Vérins tiennent l'air tout le coup : 30 le décompte.
if(q.act!=='verins'){if(vide&&!q.air)son(s,'saut',{p:q.id});q.air=vide?2:0}touBord(s,a,q,b,C,k)}// Seul un tracé qui sortait, ou un gros choc, fait sortir. Un simple frottement contre le bord ramène sur la route.
function touBord(s,a,q,b,C,k){const pousse=b.dx!==0||b.dy!==0,prevu=b.sort>0&&touAllure(k)>=b.sort/TOU_POINTS-1e-6
const bord=cirBord(C,q.i,q.off<0?-1:1,q.voie)
if(prevu&&!pousse){touSort(s,a,q,bord);return}if(!pousse||!touHors(C,q))return
if(prevu||b.fort){touSort(s,a,q,bord);return}const trop=Math.abs(q.off)-bord.d
if(trop<=0)return
const p=cirAu(C,q.voie?q.cw:q.way,q.voie),o=q.off<0?1:-1
b.dx=r4(b.dx-p.ty*o*trop);b.dy=r4(b.dy+p.tx*o*trop)
q.x=r4(q.x-p.ty*o*trop);q.y=r4(q.y+p.tx*o*trop)
cirSuit(C,q)}function touSort(s,a,q,bord){const b=s.tt.bouge[q.id]
if(bord.eau||q.voie||Math.abs(q.off)<bord.d)conSort(s,a,q)
else{// La glissière retient : même suite, un autre bruit, et elle plie sous le choc.
// Dehors d'abord : on n'y perd ni pièce ni objet, comme à l'eau.
q.dehors=TT.roule
objRail(s,a,q,conMur(q))
son(s,'choc3',{p:q.id});fx(s,'choc',q.x,q.y,q.id,CHOC.fort)}q.dehors=TT.roule;q.air=0;q.der=0;q.turbo=0;q.vx=0;q.vy=0;q.v=0
if(!b.sort)b.sort=TOU_POINTS}
/*
	* Les chocs de cette image, lus tous ensemble. Frotter écarte juste de ce qu'il faut. À TT.seuil cases de différence entre les deux élans (une de plus par
	* pare-chocs : conSeuil le dit), c'est un gros choc : TT.ecarte cases en tout, la plus grosse part au plus léger. Une fois par paire et par coup.
	*/
function touChocs(s,a,la){const T=s.tt,r=ENGIN.r*2,L=[]
const vite=(q)=>{const b=T.bouge[q.id];return[(b.bx-b.ax)/TT.case,(b.by-b.ay)/TT.case]}
for(let i=0;i<la.length;i++)for(let j=i+1;j<la.length;j++){const p=la[i],q=la[j],dx=q.x-p.x,dy=q.y-p.y,d=Math.sqrt(dx*dx+dy*dy)
if(d>=r||conPasse(s,a,p,q))continue// L'un sur l'autre au pixel près : ils s'écartent en travers de la route, chacun du côté d'où il venait.
const u=cirAu(cirDe(s),p.way,0),cote=p.off<=q.off?1:-1,nx=d>0.05?dx/d:-u.ty*cote,ny=d>0.05?dy/d:u.tx*cote
const v=vite(p),w=vite(q),ex=v[0]-w[0],ey=v[1]-w[1],force=ex*nx+ey*ny>0?r4(Math.sqrt(ex*ex+ey*ey)/TT.seuil*CHOC.fort):0,pb=conMasse(p)/(conMasse(p)+conMasse(q))
L.push({p,q,nx,ny,trop:r-d,pb,force,neuf:!T.bouge[p.id].vus.includes(q.id),dos:Math.abs(nx*u.tx+ny*u.ty)>0.8})}const pousse=(q,c,m,sens)=>{const b=T.bouge[q.id];b.dx=r4(b.dx+c.nx*m*sens);b.dy=r4(b.dy+c.ny*m*sens);q.x=r4(q.x+c.nx*m*sens);q.y=r4(q.y+c.ny*m*sens)}
for(const c of L){pousse(c.p,c,c.trop*(1-c.pb),-1);pousse(c.q,c,c.trop*c.pb,1)
if(!c.neuf)continue
const x=r2((c.p.x+c.q.x)/2),y=r2((c.p.y+c.q.y)/2),bp=T.bouge[c.p.id],bq=T.bouge[c.q.id]
bp.vus.push(c.q.id);bq.vus.push(c.p.id)
s.chocs.push({a:refDe(c.p),b:refDe(c.q),force:c.force,x,y,dos:c.dos?1:0})
if(c.force>0){fx(s,'choc',x,y,c.p.id,c.force);son(s,c.force>=CHOC.fort?'choc3':c.force>=CHOC.fort/2?'choc2':'choc1',{p:c.p.id})}// Au premier coup, tous partent côte à côte : on s'écarte, rien ne casse.
if(T.coup===1||c.force<Math.min(conSeuil(a,c.p),conSeuil(a,c.q)))continue
const l=TT.ecarte*TT.case
bp.px=r4(bp.px-c.nx*l*(1-c.pb));bp.py=r4(bp.py-c.ny*l*(1-c.pb));bq.px=r4(bq.px+c.nx*l*c.pb);bq.py=r4(bq.py+c.ny*l*c.pb)
bp.fort=1;bq.fort=1}// Foncer coûte aussi à qui fonce : chacun des deux est jugé avec son seuil, une fois toutes les paires relevées.
for(const c of L)if(c.neuf&&T.coup>1){touSubit(s,a,c.p,c.force,c.q);touSubit(s,a,c.q,c.force,c.p)}const avant=la.map((q)=>[q.vx,q.vy])
objPas(s,a)
la.forEach((q,n)=>touPese(s,a,q,avant[n]))}function touSubit(s,a,q,force,par){const b=s.tt.bouge[q.id],r=pieSubit(s,a,q,force,refDe(par),'choc')
if(r)b.frappe=1
if(r==='vitesse')b.reste=Math.min(b.reste,CHOC.reste)}
/*
	* Ce que les objets font en direct à la vitesse, lu et rendu en élan : 30 est le même code dans les deux rythmes, il pousse, freine et fait
	* tourner ; ici, une poussée devient un écart, un tête-à-queue la moitié de l'élan, un câble TT.frein cases de moins au coup suivant.
	*/
function touPese(s,a,q,v){const b=s.tt.bouge[q.id],dx=q.vx-v[0],dy=q.vy-v[1],d=Math.sqrt(dx*dx+dy*dy),l=Math.sqrt(v[0]*v[0]+v[1]*v[1])
if(q.tete>0){if(b.reste>TT.demi){b.reste=TT.demi;b.frappe=1}q.tete=0}if(d>0.05&&(l<0.01||Math.abs(dx*v[1]-dy*v[0])>0.02*d*l)){b.px=r4(b.px+dx/d*BOULET.ecarte);b.py=r4(b.py+dy/d*BOULET.ecarte);b.fort=1;b.frappe=1}else if(d>0.05&&dx*v[0]+dy*v[1]<0){b.reste=Math.min(b.reste,CHOC.reste);b.frappe=1}if(!q.der&&s.fils.some((f)=>f.sur===refDe(q)&&f.mord))b.cable=1
q.vx=v[0];q.vy=v[1];q.frein=1;q.pousse=0
if(q.trou>0)b.trou=1}// ----- La dernière image, puis le coup suivant -----
function touElan(s,q,b){if(q.dehors>0)return[0,0]
let x=(q.x-b.ax)/TT.case,y=(q.y-b.ay)/TT.case
const l=Math.sqrt(x*x+y*y),max=touPlafond(s,q.id),moins=(b.cable?TT.frein:0)+(b.trou?Math.round(TROU.coute*TT.elan):0),m=Math.min(1,max/Math.max(l,0.01))*b.reste*Math.max(0,l-moins)/Math.max(l,0.01)
x=Math.round(x*m);y=Math.round(y*m)
return[x||0,y||0]}// Sortis au même endroit : rendus de front, à une largeur d'engin l'un de l'autre, du milieu vers les bords.
function touRend(s,a,q){const C=cirDe(s)
conRevient(s,a,q)
const p=cirAu(C,q.way,0),large=cirDemi(C,q.i,0)-ENGIN.r,seul=(x,y)=>!s.pl.some((o)=>o!==q&&!o.dehors&&touJoue(s,a,o.id)&&proche(x,y,o.x,o.y,ENGIN.r*2))
for(let k=0;k<15;k++){// Trois de front, puis une rangée en arrière : jamais devant l'endroit où l'on est sorti.
const o=[0,1,-1][k%3]*PISTE.file,m=Math.floor(k/3)*PISTE.file,u=m?cirAu(C,q.way-m,0):p,x=u.x-u.ty*o,y=u.y+u.tx*o
if(Math.abs(o)>large||!seul(x,y))continue
q.x=r4(x);q.y=r4(y);q.h=r4(Math.atan2(u.ty,u.tx))
cirSuit(C,q)
break}q.abri=sec(a,RETOUR.abri)                 // vaut pour tout le coup suivant
}function touPosee(s,a,la){const T=s.tt,suite=s.pl.map((q)=>T.bouge[q.id])
for(const q of la){const b=T.bouge[q.id],v=touElan(s,q,b),dehors=q.dehors>0,res=pieCran(q,'reservoir')// Un dérapage tenu jusqu'au bout, ou une pièce de trop qui brûle : le turbo est pour le coup qui vient.
const neuf=(q.der>0&&!dehors&&!b.fort)||(q.turbo>0&&q.tv===3),turbo=neuf?1+res:dehors?0:Math.max(0,b.turbo-1)
if(q.der>0&&neuf)fait(s,q.id,'derapages')
const huile=q.huile>0&&!b.derape&&!dehors?1:0
q.abri=0
suite[q.id]=[v[0],v[1],turbo,huile,b.cable||b.trou||huile||b.reste<1?1:0]
Object.assign(q,{vx:0,vy:0,v:0,der:0,act:'',actT:0,vole:0,air:0,tete:0,trou:0,pousse:0,frein:1,charge:0,turbo,tv:turbo?1:0,huile})
q.repit=b.frappe||b.cable||huile||q.repit>0?TT.roule:0                                  // un coup de répit, le suivant
}for(const q of la)if(q.dehors>0)touRend(s,a,q)
s.fils=[]// Prise à n'importe quelle image, une caisse revient au départ du deuxième coup, et son contenu se lit pendant tout le choix d'avant.
const absente=TT.roule*TT.caisse
for(const c of s.caisses)if(c.t>0&&c.t<=absente)c.t=c.t>TT.roule?absente:1
batPas(s,a)
for(const q of la)T.bouge[q.id]=touCoup(q,...suite[q.id])}function touSuite(s,a){const T=s.tt
for(const p of a.players){const c=T.choisi[p.id]
if(p.level>0||!a.connected(p)||!touJoue(s,a,p.id))c.dor=0
else if(!c.touche&&++c.dor===TT.dort)a.tell(p,'Bouge pour revenir')
Object.assign(c,{fini:0,finiT:0,arme:0,tient:0,touche:0})}T.k=0;T.horloge=0;T.presse=0
T.coup++// Qui bouge sans jamais finir tenait la table neuf minutes. La course ferme donc à l'heure, au chemin parcouru, et le bandeau le dit deux coups avant.
// NOTE 2026-12-30 : chaque coup restant comptait pour un chrono entier ; au chrono 28, des coups de 6 s fermaient à 278 s, personne à l'arrivée.
// On compte la durée des derniers coups ; touReste tient la limite si la table ralentit ensuite.
T.durees=T.durees.concat(r2(a.t-T.debut)).slice(-3)
T.debut=r2(a.t)
const tard=a.t+(TT.ferme+1)*touDure(s,a)>=TT.limite
if(s.minuterie<0&&(tard||T.coup+TT.ferme>touPlafondCoups(s)))s.minuterie=TT.ferme}// Le plus de coups qu'une course puisse demander.
const touPlafondCoups=(s)=>Math.ceil(s.nt*cirDe(s).total/TT.pire)// ---------- 50 : l'aventure : l'horloge, les essais, le passage d'un contrat au suivant (préfixe ave) ----------
// Trois phrases : remplissez le contrat avant zéro, tous ensemble ; se faire toucher coûte 4 secondes ; à zéro, l'essai est perdu, vous en avez trois.
// Une seule façon de perdre, l'horloge : ni vie, ni camion à protéger d'une barre. On ne regarde qu'un nombre, à huit comme seul.
//
// s.av (tout naît dans aveInit) : n, etat ('prepare', 'roule', 'gagne', 'rate'), t (pas depuis le début de l'état), gens (ceux qui sont là au début
//   du contrat), horloge (pas), max (l'horloge au départ), but, fait, tiers (rallonges déjà données), essais, toucheT (pas avant qu'un coup coûte encore),
//   reste (machines encore à venir), choses, camions, taches (72), phaseBoss (55), dit (la phrase de fin), vus (55), file, liens, ligne, vient, rang,
//   depuis, rend, avant, vu (52), rendus (les essais viennent de revenir), avance (secondes gagnées depuis le départ).
const AVE_FIN=3                            // s entre l'essai perdu et le suivant : le temps de lire ce qui manquait
const AVE_RESTE=200                        // s de jeu : aucun contrat ne commence qu'on ne pourrait finir
const AVE_BIP=[0,2,4]                    // la hauteur des trois derniers coups avant le départ
const AVE_BOSS={huissier:"L'HUISSIER",broyeuse:'LA BROYEUSE',lame:'LA LAME',collecteur:'LE COLLECTEUR'}
const aveFige=(s)=>s.av!==null&&s.av.etat==='prepare'// Un téléphone posé depuis 16 s ne compte plus à l'essai suivant : à deux, il faisait rater treize contrats sur vingt-quatre à celui qui jouait.
const avePresents=(s,a)=>Math.max(1,a.players.filter((p)=>!a.isOut(p)&&(p.level>0||s.pl[p.id].vide<CON.vide)).length)
function aveInit(s,a){s.av={n:1,etat:'prepare',t:0,gens:1,horloge:0,max:0,but:0,fait:0,tiers:0,essais:AV.essais,toucheT:0,reste:0,choses:[],camions:[],taches:[],phaseBoss:0,dit:'',vus:[],vu:a.players.map(()=>0),file:[],liens:[],ligne:0,vient:0,rang:0,depuis:0,rend:[],avant:[],rendus:false,avance:0,}
a.stageRecord(Math.max(0,...a.players.map((p)=>aveLoin(a,p.id))))
a.goStage(a.opt.contrat)
aveOuvre(s,a,a.opt.contrat)              // en entier dès ici : l'aperçu et la première image ont de quoi se lire
}// Un contrat neuf, ou le même repris : rien de l'essai d'avant n'y reste (Z2). On compte ceux qui sont là maintenant, jamais en cours de route.
function aveOuvre(s,a,n){const v=s.av
Object.assign(v,{n,gens:avePresents(s,a),dit:''})
nivCharge(s,a)
v.max=sec(a,nivTemps(a,n))
v.horloge=v.max
avePasse(v,'prepare')}const avePasse=(v,etat)=>{v.etat=etat;v.t=0}
function aveStage(s,a,n){const k=n>0?n:a.stage,F=nivFiche(k)
aveOuvre(s,a,k)
a.stageInfo({title:F.nom,news:F.idee,art:F.art})}// ----- Le compte et l'horloge -----
// Le contrat avance. Un tiers du compte rend 5 s, deux fois ; un boss rend les siennes par phase (55).
function aveCompte(s,a,id,n){const v=s.av
if(v.etat!=='roule')return
v.fait=Math.min(v.but,v.fait+n)
if(nivFiche(v.n).boss)return
const tiers=Math.min(AV.etapes,Math.floor(v.fait*3/v.but+1e-9))
if(v.fait<v.but&&tiers>v.tiers){v.tiers=tiers;aveGagne(s,a,AV.etape,'')}}function aveGagne(s,a,secondes,mot){const v=s.av
if(v.etat!=='roule')return
v.horloge+=sec(a,secondes)
a.popup(160,34,'+'+secondes+' S','white')
if(mot)a.announce(mot,'white')
son(s,'sauf',{})}// Quelqu'un s'est fait avoir, ou le camion : 4 s de moins pour tous, une fois toutes les 3 s au plus. Une mêlée ne mange pas un contrat d'un coup.
function aveTouche(s,a,id){const v=s.av
if(!v||v.etat!=='roule')return
if(id>=0)nivPerd(s,id)
if(v.toucheT>0)return
v.toucheT=sec(a,AV.toucheTous)
v.horloge=Math.max(0,v.horloge-sec(a,AV.touche))
const q=id>=0?s.pl[id]:v.camions[0]
if(q)a.popup(q.x,q.y-10,'-'+AV.touche+' S','red')
son(s,'alarme',{})}// Les IA ne remplissent pas un contrat pour une équipe endormie : il attend qu'une personne touche son joystick. Sans personne (essai entre IA), rien à attendre.
function aveEveille(s,a){const gens=a.players.filter((p)=>!p.level&&!a.isOut(p))
return!gens.length||gens.some((p)=>nivActif(s,a,p.id))}// ----- Le déroulé -----
function avePas(s,a){const v=s.av
if(!v||s.done)return
v.t++
if(v.toucheT>0)v.toucheT--
a.clock(v.horloge/60)// Plus personne pour jouer : on ne regarde pas des IA finir le contrat entre elles (D8).
if(a.onlyBots()||a.timeLeft<4){closeGroup(s,a,false);return}for(const p of a.players)batTour(s,a,p.id)
if(v.etat==='prepare'){avePrepare(s,a,v);return}if(v.etat==='gagne'){if(v.t>=sec(a,AV.gagne))aveSuite(s,a,v);return}if(v.etat==='rate'){if(v.t>=sec(a,AVE_FIN))aveReprend(s,a,v);return}if(v.horloge>0)v.horloge--
s.phase=v.horloge<=sec(a,AV.rouge)?2:v.fait*3>=v.but?1:0
if(v.horloge>0&&v.horloge<=sec(a,3)&&v.horloge%sec(a,1)===0)son(s,'compte',{step:0})
if(v.fait>=v.but&&aveEveille(s,a))aveRempli(s,a,v)    // rempli au dernier instant : c'est rempli
else if(v.horloge<=0)aveRate(s,a,v)}function avePrepare(s,a,v){if(v.t===1){const F=nivFiche(v.n)
a.announce(v.essais<AV.essais?(v.essais>1?'RESTE '+v.essais+' ESSAIS':'DERNIER ESSAI'):v.rendus?AV.essais+' ESSAIS':F.boss?AVE_BOSS[F.boss]:'CONTRAT '+v.n,'white')
v.rendus=false}const fin=sec(a,AV.prepare),un=sec(a,1),k=Math.ceil((fin-v.t)/un)
if(k<=3&&k>0&&(fin-v.t)%un===0)son(s,'compte',{step:AVE_BIP[3-k]})
if(v.t<fin)return
avePasse(v,'roule')
son(s,'relance',{})}function aveRempli(s,a,v){const k=Math.round(v.horloge/a.realSeconds(1))
avePasse(v,'gagne')
v.avance+=k
v.dit=k>1?'Rempli, '+k+' s d\'avance':'Rempli à la dernière seconde'
v.liens=[]
a.announce('CONTRAT REMPLI','white')
for(const p of a.players)if(!p.level&&!a.isOut(p)){a.tell(p,k>1?k+' s d\'avance':'À une seconde près');fx(s,'gagne',s.pl[p.id].x,s.pl[p.id].y,p.id)}son(s,'sauf',{})}function aveRate(s,a,v){avePasse(v,'rate')
v.essais--
v.dit=nivManqueDit(s)
v.liens=[]
a.announce('TEMPS ÉCOULÉ','white')// Dire de combien : c'est ce qui donne envie de repartir.
for(const p of a.players)if(!p.level&&!a.isOut(p))a.tell(p,v.dit)
a.shake(0.3)
son(s,'alarme',{})}function aveSuite(s,a,v){if(a.stage>=a.stages){closeGroup(s,a,true);return}if(a.timeLeft<AVE_RESTE){closeGroup(s,a,false);return}// Vingt-quatre contrats sur les mêmes trois essais feraient payer au dernier chapitre une faute du premier.
if(nivFiche(v.n).boss){v.rendus=v.essais<AV.essais;v.essais=AV.essais}a.nextStage()}function aveReprend(s,a,v){if(v.essais<=0||a.timeLeft<AVE_RESTE){closeGroup(s,a,false);return}aveOuvre(s,a,v.n)}// ----- La progression : le contrat le plus loin, un record par Difficulté -----
const aveSauves=(a,id)=>{const m=(a.save(a.players[id])||{}).contrats;return m&&typeof m==='object'?m:{}}
const aveLoin=(a,id)=>{const k=aveSauves(a,id)[a.opt.difficulte];return Number.isInteger(k)&&k>0?Math.min(25,k):0}// Parti de plus loin, ou au ralenti, rien ne bouge (Z3). Tout remplir vaut un cran de plus que tomber au dernier.
function aveSauve(s,a,id){const compte=a.from===1&&(a.opt.rapidite||3)>=3,la=a.stage+(s.av.etat==='gagne'&&a.stage>=a.stages?1:0),k=compte?Math.max(aveLoin(a,id),la):aveLoin(a,id)
return{contrats:Object.assign({},aveSauves(a,id),k>0?{[a.opt.difficulte]:k}:{})}}// ---------- 52 : les 24 contrats de la Régie : ce qu'on fait, où, contre qui (préfixe niv) ----------
// Un contrat revient identique, qu'on y arrive, qu'on y parte ou qu'on le reprenne (Z2, Z23) : ses places sortent d'une graine à son numéro.
// Une seule façon de compter (aveCompte), une seule de perdre (l'horloge, 50). Qui ne tient pas son joystick ne compte jamais (T43) : l'engin
// avance tout seul, il ramasserait sinon les colis à notre place.
//
// s.av.choses : { n, g, x, y, way, t, de, pv, off }. pv 0 : absente, sauf porte (0 : ouverte) et plaque.
//   depot, quai, grille : fixes. colis : de = porteur, PERSONNE au sol, MACHINE volé (pv - 1 = numéro de la machine) ; t = pas de portage.
//   balise, cle : pv 1 allumée, sinon t = pas avant de se rallumer. mur (pv 3), coffre (pv 3), epave (pv 1) : t = pas avant le choc suivant.
//   saisi : t = pas depuis qu'on l'a accroché. plaque : t = pas tenue encore, de = qui. porte : t = passages à faire. pointes : posées par 55.
const NIV_SOL={prise:11,quai:11,balise:9,cle:8,bloc:6,saisi:10,bande:20,porte:6,pointes:7}   // rayons, en px ; bande : demi-longueur d'une plaque
const NIV_T={appui:1,balise:11,rend:3,porte:30,choc:10,vient:2.6,coupe:0.6,pointes:0.4,seul:7,pese:0.2}
const NIV_ELAN=0.85                        // part de la vitesse d'un engin nu : au-dessus, un mur cède d'un coup
const NIV_ECART=3.6                        // px par pas : l'épave poussée file vers le bord
const NIV_VISE=0.7                         // rad : le joystick vise l'épave, à 40 degrés près, ou il ne la pousse pas
const NIV_LOURD=0.6                        // vitesse avec une caisse de fonte sans deuxième moteur
const NIV_TENUE=[0,8,6,6,6,5,5,4.5,4.5]      // s où une plaque reste tenue après nous : seul, le temps d'aller à la porte
const NIV_PASSAGES=3                       // passages par porte à deux joueurs, x AV.compte
const NIV_EPAVES={13:6,14:4,15:4,16:7}    // à deux joueurs ; sans épave, le camion ferait la route sans nous
const NIV_COLIS=6                          // colis au sol au plus
const NIV_VUE=130                          // px : une épave paraît quand le camion en est à cette distance
const NIV_FOND=12                          // s, à une place : la Broyeuse n'est jamais à court d'épaves
// titre, idée, sorte, circuit, machines, combien à deux, secondes, compte à deux, boss, image, mots du compte (libellé, un seul, plusieurs)
const NIV_MOTS={colis:['Colis','Il manque 1 colis','Il manque {n} colis'],balise:['Balises','Il manque 1 balise','Il manque {n} balises'],cle:['Clés','Il manque 1 clé','Il manque {n} clés'],machine:['Hors course','Il en restait 1','Il en restait {n}'],sortie:['Sorties','Il manque 1 sortie','Il manque {n} sorties'],mur:['Murs','Il restait 1 mur','Il restait {n} murs'],engin:['Engins','Il manque 1 engin','Il manque {n} engins'],etape:['Étapes','Il manque 1 étape','Il manque {n} étapes'],tour:['Tours','Il manque 1 tour','Il manque {n} tours'],porte:['Portes','Il restait 1 porte','Il restait {n} portes'],coup:['Coups','Il restait 1 coup','Il restait {n} coups'],}
const NIV_LISTE=[['LA PREMIÈRE LIVRAISON','PRENDS, ROULE, DÉPOSE','livrer','digue',[],0,100,12,'','colis','colis'],['LES LACETS','LE DÉRAPAGE','balises','digue',[],0,105,24,'','balise','balise'],['TROP LOURD','MONTE UN MOTEUR','livrer','anneau',[],0,110,11,'','moteur','colis'],['CONTRÔLE','LES VIGILES','cogner','anneau',['vigile'],7,110,7,'','vigile','machine'],['LE PAYEUR',"L'HUILE",'cogner','digue-',['vigile'],5,115,4,'','huile','sortie'],["L'HUISSIER",'DÉRAPE POUR TE LIBÉRER','boss','anneau',['depanneuse'],3,120,0,'huissier','huissier','coup'],['LE MUR DE TÔLE','PRENDS TON ÉLAN','pousser','carriere',['vigile','depanneuse'],9,120,21,'','mur','mur'],['EN REMORQUE','LE GRAPPIN TIRE','tirer','quais',['vigile','depanneuse'],9,125,7,'','grappin','engin'],['LES BÉLIERS','ILS NE TOURNENT PAS','cogner','carriere',['belier','vigile'],10,125,6,'','belier','machine'],['LES CLÉS','TOUT LE MONDE LES VEUT','balises','quais-',['vigile','belier'],10,130,32,'','balise','cle'],['PIÈCES DÉTACHÉES','ELLES VOLENT, REPRENDS','livrer','quais',['depanneuse','belier'],11,130,12,'','depanneuse','colis'],['LA BROYEUSE','POUSSE TOUT DEDANS','boss','carriere',['depanneuse','belier'],9,140,0,'broyeuse','broyeuse','coup'],['LE CAMION','OUVRE-LUI LA ROUTE','escorter','croisement',['vigile','belier'],11,135,3,'','camion','etape'],['LA HERSE','ROULE SUR LES POINTES','escorter','tremplin',['herse','vigile'],8,140,3,'','herse','etape'],['LE GUETTEUR','SORS DE SON ROND','escorter','tremplin-',['guetteur','herse'],8,140,3,'','guetteur','etape'],['DEUX CAMIONS','PARTAGEZ-VOUS','escorter','croisement-',['vigile','depanneuse'],13,145,4,'','camion','etape'],['LES CITERNES','ELLES EXPLOSENT','cogner','croisement',['citerne','vigile'],13,150,8,'','citerne','machine'],['LA LAME','FRAPPE SES ROUES','boss','tremplin',['citerne','belier'],9,155,0,'lame','lame','coup'],['LES CHASSEURS','ILS CONDUISENT BIEN','devancer','epingles',['chasseur','vigile'],14,150,8,'','chasseur','tour'],['LE GRAND SAUT',"PASSE PAR-DESSUS L'EAU",'livrer','digue',['chasseur','depanneuse'],14,155,20,'','saut','colis'],['LES VERROUS','PRENDS-LES À REVERS','cogner','zigzag',['verrou','vigile'],9,160,3,'','verrou','machine'],['LA ROUTE CÈDE','CHAQUE COLIS, UN TROU','livrer','epingles-',['chasseur','herse'],15,160,20,'','trou','colis'],['LES QUATRE PORTES','TIENS LA PLAQUE','tenir','zigzag-',['verrou','guetteur'],10,165,4,'','plaque','porte'],['LE COLLECTEUR','DÉCROCHE SES REMORQUES','boss','anneau-',['chasseur','belier'],12,175,0,'collecteur','collecteur','coup'],]
const NIVEAUX=NIV_LISTE.map(([nom,idee,sorte,cir,mac,total,temps,base,boss,art,mot],k)=>({n:k+1,nom,idee,sorte,cir,mac,total,temps,base,boss,art:(boss?'signe:':'item:')+art,mot}))
const nivFiche=(n)=>NIVEAUX[borne(n,1,24)-1]
const nivGens=(s)=>borne(s.av.gens,1,8)
const nivNombre=(v,n)=>Math.ceil(v*AV.compte[n]-1e-9)// Le compte à faire : fixe pour les tours, les portes et les étapes ; un boss a le sien.
function nivCible(n,gens){const F=nivFiche(n)
if(F.boss)return Math.ceil(BOSS[F.boss].pc*AV.boss[gens]-1e-9)
if(F.sorte==='devancer'&&gens===1)return F.base-2          // seul, personne d'autre ne prend le tour qu'on vient de perdre
return F.sorte==='devancer'||F.sorte==='tenir'||F.sorte==='escorter'?F.base:nivNombre(F.base,gens)}const nivTemps=(a,n)=>nivFiche(n).temps*AV.difficulte[a.opt.difficulte].temps// Joystick lâché depuis 2 s, ou absent : l'engin roule encore, mais rien de ce qu'il touche ne compte.
const nivActif=(s,a,id)=>id>=0&&s.pl[id].vide<=sec(a,AV.mou)
const nivLibre=(q)=>q.air===0&&q.dehors===0
const nivDevant=(C,q,way)=>mod(way-q.way,C.total)                  // px de route jusqu'à un endroit
const nivTouche=(q,c,r)=>nivLibre(q)&&trajet(q,c.x,c.y)<r
const nivCible1=(F)=>(F.n===5?'fourgon':F.mac[0])                 // au contrat 'cogner', celles qui comptent
// ----- Poser -----
function nivChose(s,g,way,off,pv,t){const C=cirDe(s),p=cirAu(C,way,0),c={n:++s.num,g,x:r2(p.x-p.ty*off),y:r2(p.y+p.tx*off),way:r2(mod(way,C.total)),t:t||0,appui:0,de:PERSONNE,pv:pv===undefined?1:pv,off:r2(off)}
s.av.choses.push(c)
return c}// Le point (x, y) est-il hors d'un roc ou d'un conteneur, à `r` px près ?
const nivSec=(C,x,y,r)=>!C.rocs.some((o)=>proche(x,y,o.x,o.y,o.r+r))&&!C.blocs.some((o)=>x>o.x-r&&x<o.x+o.l+r&&y>o.y-r&&y<o.y+o.h+r)// Rien à moins de `m` px d'une rangée de caisses, de la ligne, d'un vide, d'une bouche de raccourci, d'un croisement ou d'une chose déjà là.
function nivVrai(s,C,way,m,autres){const w=mod(way,C.total),loin=(v)=>Math.min(mod(w-v,C.total),mod(v-w,C.total)),p=cirAu(C,w,0)
if(loin(0)<34||C.rangs.some((r)=>loin(r.way)<m)||C.croise.some((c)=>proche(p.x,p.y,c[0],c[1],c[2]*0.4+6)))return false
if(C.vides.some((v)=>!v.voie&&(loin(v.de)<30||loin(v.a)<30)))return false
if(C.courte&&(loin(C.courte.de)<14||loin(C.courte.a)<14))return false
return!autres||!s.av.choses.some((c)=>c.pv>0&&proche(p.x,p.y,c.x,c.y,24))}// De combien la route tourne ici, sur 32 px : positif, à droite.
const nivTourne=(C,way)=>{const i=Math.round(way/C.pas),u=C.pts[mod(i-4,C.n)],w=C.pts[mod(i+4,C.n)];return u.tx*w.ty-u.ty*w.tx}// L'endroit libre le plus près de `way`, en s'écartant de 4 px à chaque essai ; au pire, `way` lui-même. droit : en ligne, là où l'on vise
// sans lutter contre le virage.
function nivPlace(s,C,way,m,autres,droit){for(let k=0;k<90;k++){const w=way+(k%2?1:-1)*Math.ceil(k/2)*4;const p=cirAu(C,w,0);if(nivVrai(s,C,w,m,autres)&&nivSec(C,p.x,p.y,14)&&(!droit||k>60||Math.abs(nivTourne(C,w))<0.4))return mod(w,C.total)}return mod(way,C.total)}// Une place tirée de la graine du contrat : la k-ième est la même à chaque essai. D'un côté ou de l'autre de la route, 12 px restent libres.
function nivTire(s,a,k,r){const R=a.seeded('gaz/'+s.av.n+'/'+k),C=cirDe(s)
for(let j=0;j<40;j++){const way=R.rand()*C.total,cote=R.rand()<0.5?-1:1,d=Math.min(18,Math.max(0,cirDemi(C,Math.round(way/C.pas),0)-r-R.rand()*3)),p=cirAu(C,way,0)
if(nivVrai(s,C,way,16,true))for(const off of[cote*d,-cote*d])if(nivSec(C,p.x-p.ty*off,p.y+p.tx*off,r+3))return{way,off}}return{way:nivPlace(s,C,R.rand()*C.total,10,true),off:0}}// Les virages : là où la route tourne le plus, à 34 px l'un de l'autre au moins, avec le côté de la corde.
function nivVirages(C){const v=C.pts.map((p,i)=>{const u=C.pts[mod(i-4,C.n)],w=C.pts[(i+4)%C.n];return u.tx*w.ty-u.ty*w.tx}),l=[]
const rang=v.map((x,i)=>i).sort((i,j)=>Math.abs(v[j])-Math.abs(v[i])||i-j),pres=Math.round(34/C.pas)
for(const i of rang)if(Math.abs(v[i])>0.35&&l.every((j)=>Math.min(mod(i-j.i,C.n),mod(j.i-i,C.n))>=pres))l.push({i,cote:v[i]>0?1:-1})
return l.sort((u,w)=>u.i-w.i)}// ----- Bâtir un contrat, en entier : rien de l'essai d'avant n'y reste -----
function nivCharge(s,a){const v=s.av,F=nivFiche(v.n),n=nivGens(s),envers=F.cir.endsWith('-')?1:0
s.cir={cle:envers?F.cir.slice(0,-1):F.cir,envers}
const C=cirDe(s)
Object.assign(s,{nt:99,caisses:[],sol:[],chute:[],rails:[],fils:[],chocs:[],fx:[],mac:[],arrivee:-1,minuterie:-1,saut:{tour:0,t:-1},phase:0,jour:[]})
Object.assign(v,{choses:[],camions:[],taches:[],liens:[],file:[],reste:0,ligne:0,vient:0,rang:0,depuis:0,rend:a.players.map(()=>0),avant:a.players.map(()=>0),phaseBoss:0,but:nivCible(v.n,n),fait:0,tiers:0,toucheT:0})
const U={moteur:0,pneus:0,parechocs:0,reservoir:0},G=cirGrille(C,a.players.length)
s.corde=cirCorde(C,U)
s.jour=nivOutil(s)?[]:objJour(a)     // un Boulet pris dans une caisse gardait la main vide d'huile jusqu'à la fin du contrat
a.players.forEach((p,k)=>{const g=G[k],usine=s.pl[p.id].usine
s.pl[p.id]=Object.assign(jeuFiche(s,a,p.id,k),conEngin(g.x,g.y,g.h,g.way),{off:g.off,usine,pieces:nivPieces(v.n),obj:nivObjet(v.n)})})
pieRangs(s,a)
nivMonte(s,a,F,C,n)
nivFile(s,F,n)}// La dotation du numéro (Z2) : partir du 13 ou y arriver donne le même engin.
const nivPieces=(n)=>(n>18?FAMILLES.slice():n>12?['moteur','pneus','parechocs']:n>6?['moteur','parechocs']:n>2?['moteur']:[])
const nivOutil=(s)=>s.av&&(s.av.n===5||s.av.n===8)          // l'objet est l'outil du contrat, il revient en main
const nivObjet=(n)=>(n===8?'grappin':n>12||n===5?'huile':'')// Ce qui est là quand l'objectif s'allume. Les places d'un dépôt et d'un quai sont à un demi-tour l'une de l'autre : on roule plein, puis à vide.
function nivMonte(s,a,F,C,n){const v=s.av,T=C.total,D=AV.ouverts[n],cote=(w)=>(nivCote(C,w)||1)*5
const fixe=(g,w,m)=>{const p=nivPlace(s,C,w*T,m||24,true,true);return nivChose(s,g,p,cote(p),1,0)}
if(F.sorte==='livrer'){if(F.n===20){                        // les deux rives : le dépôt juste avant le saut, le quai juste après
const K=C.courte
nivChose(s,'depot',K.de-22,0);nivChose(s,'quai',K.a+22,0)}else if(F.n===11)fixe('quai',0.88)
else{fixe('depot',0.38);fixe('quai',0.88);if(n>4){fixe('depot',0.43);fixe('quai',0.93)}}if(F.n===11)for(let k=0;k<D+2;k++)nivSeme(s,a,'colis',5)}if(F.sorte==='balises'&&F.mot==='balise')for(const u of nivVirages(C))nivChose(s,'balise',u.i*C.pas,u.cote*(cirDemi(C,u.i,0)-4),1,0)
if(F.mot==='cle')for(let k=0;k<3+n;k++)nivSeme(s,a,'cle',5)
if(F.sorte==='pousser')for(let k=0;k<D+1;k++)nivSeme(s,a,'mur',6,3)
if(F.sorte==='tirer'){fixe('grille',0.88);if(n>1)fixe('grille',0.42);for(let k=0;k<D+1;k++)nivSeme(s,a,'saisi',6)}if(F.sorte==='tenir')nivPorte(s,a,C)
if(F.sorte==='escorter')for(let k=0;k<(F.n===16?2:1);k++)nivCamion(s,C,k)
if(F.n===18)nivCamion(s,C,0)         // la Lame ne regarde que lui
if(F.n===12)for(let k=0;k<D+2;k++)nivSeme(s,a,'epave',6)
if(F.n>3&&!F.boss)nivSeme(s,a,'coffre',5,3)
if(F.n===5)nivMachine(s,a,'fourgon',0.5*T)
if(F.boss)nivMachine(s,a,F.boss,0.5*T)}// Le côté large d'une route qui tourne : on y pose, la corde reste libre.
const nivCote=(C,way)=>(nivTourne(C,way)>0?-1:1)// Rien ne se pose sous quelqu'un : la place suivante de la même graine, six essais au plus.
function nivSeme(s,a,g,r,pv){let p=null
for(let k=0;k<6;k++){p=nivTire(s,a,++s.av.rang,r);const u=cirAu(cirDe(s),p.way,0);if(!s.pl.concat(s.mac).some((q)=>proche(q.x,q.y,u.x,u.y,26)))break}return nivChose(s,g,p.way,p.off,pv,0)}function nivMachine(s,a,sorte,way){const but=nivVise(s,a);return advNe(s,a,sorte,way,but)}function nivCamion(s,C,k){const w=k?C.total*0.5:30,p=cirAu(C,w,0)
s.av.camions.push({x:r2(p.x),y:r2(p.y),h:r4(Math.atan2(p.ty,p.tx)),way:r2(w),v:0,etapes:0,arret:0,de:r2(w),pose:0,bloque:0,n:++s.num})}// Une porte et sa plaque, à un demi-tour : tenir l'une, c'est ne pas passer l'autre. Les quatre tournent d'un huitième de piste.
function nivPorte(s,a,C){const v=s.av,k=v.rang++,w=nivPlace(s,C,(0.3+k*0.13)*C.total,14,true),u=nivPlace(s,C,(0.8+k*0.13)*C.total,24,true)
v.choses=v.choses.filter((c)=>c.g!=='plaque'&&c.g!=='porte')
nivChose(s,'plaque',u,0,1,0)
nivChose(s,'porte',w,0,1,nivNombre(NIV_PASSAGES,nivGens(s)))}// ----- Les machines : combien, dans quel ordre, par où -----
// Celles qui comptent sont réparties du début à la fin : on n'attend jamais la dernière sorte derrière dix autres.
function nivFile(s,F,n){const v=s.av,M=F.total?nivNombre(F.total,n):0,but=F.sorte==='cogner'&&F.n!==5?Math.min(M,v.but):F.sorte==='devancer'?Math.min(M,v.but+1):0
for(let k=0,j=0;k<M;k++){if(but?Math.floor((k+1)*but/M)>Math.floor(k*but/M):k%2===0)v.file.push(F.mac[0])
else v.file.push(F.mac.length>1?F.mac[1+j++%(F.mac.length-1)]:F.mac[0])}v.reste=v.file.length}const nivOrdinaire=(m)=>m.sorte in MACHINES// Au plus une machine de plus que nos engins sur le même dos : celle qui arrive vise le moins visé.
function nivVise(s,a){let m=0,note=1e9
for(const p of a.players){const k=s.mac.filter((o)=>o.but===p.id).length+mod(p.id+s.av.rang,a.players.length)*0.01;if(k<note){note=k;m=p.id}}return m}// Contrat 5 : deux Vigiles à la fois, pas plus. À quatre, ils finissaient l'huile avant que le fourgon n'arrive.
function nivRenfort(s,a,F,C){const v=s.av,D=AV.difficulte[a.opt.difficulte],la=s.mac.filter(nivOrdinaire).length
v.reste=v.file.length
if(v.vient>0)v.vient--
if(v.vient||!v.file.length||la>=(F.n===5?2:AV.foule[nivGens(s)]+D.foule)||v.t<sec(a,AV.calme))return// Ils volent, on ne les cogne que posés : à quatre au-dessus de la même route, il n'y avait plus où passer.
if(v.file[0]==='guetteur'&&s.mac.filter((m)=>m.sorte==='guetteur').length>1){v.file.push(v.file.shift());return}const sorte=v.file.shift(),tete=s.pl.reduce((x,q)=>(q.way>x.way?q:x),s.pl[0])
let way=tete.way-45                    // un Chasseur part dans notre dos : il doit nous passer, jamais nous attendre devant
if(sorte!=='chasseur'){                // l'entrée la plus loin de nous : personne ne la reçoit sur le nez
let bon=-1
for(const f of[0.16,0.36,0.56,0.76,0.94]){const p=cirAu(C,f*C.total,0),d=Math.min(...s.pl.map((q)=>loin2(q.x,q.y,p.x,p.y)));if(d>bon){bon=d;way=f*C.total}}}nivMachine(s,a,sorte,way)
v.reste=v.file.length
v.vient=sec(a,NIV_T.vient/D.cadence)}// Une machine ordinaire hors d'état (55). Perdue toute seule, elle ne compte pas : une autre vient, et le contrat reste faisable.
function nivTombe(s,a,m,id){const v=s.av,F=nivFiche(v.n)
for(const c of v.choses)if(c.de===MACHINE&&c.pv-1===m.n)nivLache(s,c,m)
if(F.sorte!=='cogner'||m.sorte!==nivCible1(F))return
if(id>=0&&nivActif(s,a,id))aveCompte(s,a,id,1)
else{v.file.unshift(m.sorte);v.reste=v.file.length}}// ----- Porter -----
const nivColis=(s,id)=>s.av.choses.find((c)=>c.g==='colis'&&c.de===id&&c.pv>0)||null// Lâché, un colis reste sur la route, juste derrière : n'importe qui le reprend.
function nivLache(s,c,q){const C=cirDe(s),w=q.way-14,p=cirAu(C,w,0),d=Math.max(0,cirDemi(C,Math.round(w/C.pas),0)-5),off=borne(q.off||0,-d,d)
Object.assign(c,{de:PERSONNE,pv:1,t:0,way:r2(mod(w,C.total)),off:r2(off),x:r2(p.x-p.ty*off),y:r2(p.y+p.tx*off)})}// Touché (aveTouche) : on lâche ce qu'on porte et ce qu'on tire.
function nivPerd(s,id){const v=s.av,c=nivColis(s,id)
if(c)nivLache(s,c,s.pl[id])
v.liens=v.liens.filter((l)=>l.id!==id)}const nivManque=(v)=>v.but-v.fait
const nivSemeSi=(s,a,g,r,pv)=>{const v=s.av;if(v.choses.filter((c)=>c.g===g&&c.pv>0).length<nivManque(v))nivSeme(s,a,g,r,pv)}
function nivLivrer(s,a,F,C,file){const v=s.av
for(const q of file){let c=nivColis(s,q.id)
const la=nivActif(s,a,q.id)
if(!c&&la){c=v.choses.find((o)=>o.g==='colis'&&o.pv>0&&o.de===PERSONNE&&nivTouche(q,o,NIV_SOL.prise))||null
if(!c&&v.choses.some((o)=>o.g==='depot'&&nivTouche(q,o,NIV_SOL.prise)))c=nivChose(s,'colis',q.way,0,1,0)
if(c){c.de=q.id;c.t=0;son(s,'caisse',{p:q.id});sonVibre(s,q.id,60)}}if(!c)continue
Object.assign(c,{x:r2(q.x),y:r2(q.y),way:r2(mod(q.way,C.total)),t:c.t+1})
if(F.n===3&&pieCran(q,'moteur')<2)q.frein=Math.min(q.frein,NIV_LOURD)// Un téléphone posé, ou un tour et demi sans passer au quai : le colis revient à la route.
if(q.vide>sec(a,AV.mou+AV.lache)||c.t>sec(a,NIV_T.porte)){nivLache(s,c,q);continue}if(!la||!v.choses.some((o)=>o.g==='quai'&&nivTouche(q,o,NIV_SOL.quai)))continue
c.pv=0
fait(s,q.id,'livres')
fx(s,'piece',q.x,q.y,q.id)
aveCompte(s,a,q.id,1)
if(F.n===11)nivSemeSi(s,a,'colis',5)// La route cède juste après le quai, d'un côté puis de l'autre : qui livre choisit où passera le suivant.
if(F.n===22){const w=q.way+22,p=cirAu(C,w,0),o=(v.fait%2?1:-1)*6;objTrou(s,a,r2(p.x-p.ty*o),r2(p.y+p.tx*o),r4(w))}}const sol=v.choses.filter((c)=>c.g==='colis'&&c.de===PERSONNE&&c.pv>0)
if(F.n!==11&&sol.length>NIV_COLIS)sol[0].pv=0
if(F.n===11)nivVole(s,a)}// Contrat 11 : une Dépanneuse ramasse ce qui traîne. Au premier choc elle rend tout, et au bout de 12 s elle le perd d'elle-même. off : ses points en le prenant.
function nivVole(s,a){const v=s.av
for(const m of s.mac){if(m.sorte!=='depanneuse'||!nivLibre(m))continue
const c=v.choses.find((o)=>o.g==='colis'&&o.de===MACHINE&&o.pv-1===m.n)
if(c){if(m.pv<c.off||++c.t>sec(a,AV.porte))nivLache(s,c,m)
else Object.assign(c,{x:r2(m.x),y:r2(m.y),way:r2(mod(m.way,cirDe(s).total))})
continue}const o=v.choses.find((u)=>u.g==='colis'&&u.pv>0&&u.de===PERSONNE&&proche(m.x,m.y,u.x,u.y,NIV_SOL.prise))
if(o){Object.assign(o,{de:MACHINE,pv:m.n+1,off:m.pv,t:0});son(s,'alarme',{})}}// Sa voleuse a disparu sans passer par nivTombe (tombée à l'eau, partie) : il est là où on l'a vu la dernière fois.
for(const c of v.choses)if(c.g==='colis'&&c.de===MACHINE&&!s.mac.some((m)=>m.n===c.pv-1))nivLache(s,c,{way:c.way+14,off:0})}// ----- Ce qui se cogne : murs, coffres, épaves -----
// Le choc écarte l'engin et rend sa force ; un mur ou un coffre cède d'un coup à pleine vitesse, sinon en trois.
// NOTE 2026-12 : le nez collé dessus, une seconde d'appui vaut un coup. Coincé entre un roc et un mur, on poussait sans fin sans qu'il cède.
function nivCogne(s,a,C,c){for(const q of s.pl){const r=ENGIN.r+NIV_SOL.bloc
if(!nivLibre(q)||c.pv<=0||!proche(q.x,q.y,c.x,c.y,r))continue
const d=Math.sqrt(loin2(q.x,q.y,c.x,c.y))||1,nx=(q.x-c.x)/d,ny=(q.y-c.y)/d,vn=-(q.vx*nx+q.vy*ny),la=nivActif(s,a,q.id),presse=la&&!c.t&&vn<=N.V*0.25&&++c.appui>sec(a,NIV_T.appui),compte=presse||(la&&vn>N.V*0.25&&!c.t)
if(compte){c.appui=0;c.pv=q.v>=N.V*NIV_ELAN?0:c.pv-1;c.t=NIV_T.choc;c.de=q.id;fx(s,'choc',c.x,c.y,q.id,vn)}if(c.pv<=0){q.vx*=NIV_T.coupe;q.vy*=NIV_T.coupe;nivCede(s,a,c,q);return}q.x=r4(c.x+nx*r);q.y=r4(c.y+ny*r)
if(vn>0)conPousse(q,nx,ny,vn*(1+CHOC.rebond)*conMasse(q))}}function nivCede(s,a,c,q){son(s,'boom',{p:q.id});sonVibre(s,q.id,200)
fx(s,'casse',c.x,c.y,q.id)
if(c.g==='coffre'){orDe(s,a,'coffre',q.id);pieMonte(s,a,q.id,a.pick(FAMILLES),'caisse');return}fait(s,q.id,'livres')
aveCompte(s,a,q.id,1)
nivSemeSi(s,a,'mur',6,3)}
/*
	* Une épave se pousse. Contrats du camion : on la vise et on pèse un cinquième de seconde, elle file hors de la route, perdue pour tout le monde.
	* NOTE 2026-12-30 : un simple contact suffisait. L'engin avance tout seul : quatre manettes secouées au hasard ouvraient la route au camion et
	* remplissaient les contrats 13 et 15. Il faut maintenant le vouloir ; un choc de travers rend l'engin, pas l'épave.
	* Contrat 12 : elle va où l'on appuie, le bord la retient, et c'est la Broyeuse (55) qui la mange, au compte de qui l'a poussée depuis moins de 3 s (de, t).
	*/
function nivPousse(s,a,F,C,c){const r=ENGIN.r+NIV_SOL.bloc
let bouge=!F.boss&&c.appui>sec(a,NIV_T.pese),tient=bouge
for(const q of s.pl){if(!nivLibre(q)||!proche(q.x,q.y,c.x,c.y,r))continue
const d=Math.sqrt(loin2(q.x,q.y,c.x,c.y))||1,nx=(c.x-q.x)/d,ny=(c.y-q.y)/d,p=r-d,la=nivActif(s,a,q.id)
if(la&&!F.boss&&Math.abs(angle(q.vise-Math.atan2(ny,nx)))<NIV_VISE){tient=true;c.de=q.id;c.appui++}if(la&&F.boss){c.x+=nx*p;c.y+=ny*p;c.de=q.id;c.t=sec(a,3);bouge=true;q.vx*=0.94;q.vy*=0.94}else{q.x=r4(q.x-nx*p);q.y=r4(q.y-ny*p)}}if(!tient)c.appui=0
if(!bouge)return
const l=cirSitue(C,c.x,c.y,c.way,0),bord=cirDemi(C,l.i,0)// Tapée par l'arrière, elle filait devant sans jamais dégager la route : elle s'échappe toujours vers le bord dont elle est la plus proche.
let off=F.boss?l.off:l.off+(l.off<0?-1:1)*NIV_ECART
if(Math.abs(off)>bord-1){if(F.boss)off=(off>0?1:-1)*(bord-1)
else{c.pv=0;fait(s,c.de,'livres');fx(s,'gerbe',c.x,c.y,c.de);son(s,'choc2',{p:c.de})}}const p=cirAu(C,l.way,0)
Object.assign(c,{way:r2(mod(l.way,C.total)),off:r2(off),x:r2(p.x-p.ty*off),y:r2(p.y+p.tx*off)})}// Ce qui sert dans tous les contrats, à chaque pas.
function nivChoses(s,a,F,C){const v=s.av
for(const c of v.choses){if(c.g!=='colis'&&c.g!=='saisi'&&c.g!=='plaque'&&c.g!=='porte'&&c.t>0)c.t--
if(c.pv<=0){if(c.g==='balise'&&!c.t)c.pv=1;continue}if(c.g==='mur'||c.g==='coffre')nivCogne(s,a,C,c)
else if(c.g==='epave')nivPousse(s,a,F,C,c)
else if(c.g==='pointes')for(const q of s.pl)if(c.pv>0&&nivTouche(q,c,NIV_SOL.pointes)){c.pv=0;q.vx*=NIV_T.pointes;q.vy*=NIV_T.pointes;fait(s,q.id,'livres');fx(s,'casse',c.x,c.y,q.id);sonVibre(s,q.id,200)}}if(s.pas%30===0)v.choses=v.choses.filter((c)=>c.pv>0||c.g==='balise'||c.g==='porte')// L'objet qui apprend le contrat revient en main : sans lui, le contrat ne se finirait plus.
const obj=nivOutil(s)?nivObjet(F.n):''
if(obj)for(const q of s.pl){if(q.obj||q.act)v.rend[q.id]=0;else if(++v.rend[q.id]>sec(a,NIV_T.rend)){q.obj=obj;q.objT=0;v.rend[q.id]=0;son(s,'caisse',{p:q.id})}}if(F.n===12){if(v.depuis>0)v.depuis--
else if(v.choses.filter((c)=>c.g==='epave'&&c.pv>0).length<AV.ouverts[nivGens(s)]+3){nivSeme(s,a,'epave',6);v.depuis=Math.round(sec(a,NIV_FOND)/nivGens(s))}}}// ----- Balises, clés, engins à tirer -----
function nivBalises(s,a,F,file){const v=s.av,g=F.mot
for(const c of v.choses)for(const q of file){if(c.g!==g||c.pv<=0||!nivActif(s,a,q.id)||!nivTouche(q,c,NIV_SOL[g]))continue
if(g==='balise'&&!q.der){nivPhrase(s,a,q.id,'Dérape en la frôlant','item:derapage');continue}c.pv=0;c.t=sec(a,NIV_T.balise)
fait(s,q.id,'livres')
fx(s,'piece',c.x,c.y,q.id);son(s,'piece',{p:q.id})
aveCompte(s,a,q.id,1)
if(g==='cle')nivSemeSi(s,a,'cle',5)}}// Un conseil au téléphone, une fois toutes les 12 s au plus par personne.
function nivPhrase(s,a,id,mot,art){const v=s.av
if(v.vu[id]&&s.pas-v.vu[id]<sec(a,12))return
v.vu[id]=s.pas
a.tell(a.players[id],mot,art?{art}:undefined)}// L'engin saisi que ce Grappin prendrait : devant, à 45 px au plus, le plus proche.
function nivPrise(s,a,id){const v=s.av,q=s.pl[id]
if(!v||q.obj!=='grappin'||!nivLibre(q)||v.liens.some((l)=>l.id===id))return null
let bon=null,m=45*45
for(const c of v.choses){if(c.g!=='saisi'||c.pv<=0)continue
const d=loin2(q.x,q.y,c.x,c.y)
if(d<m&&(d<200||Math.abs(angle(Math.atan2(c.y-q.y,c.x-q.x)-q.h))<1.2)){m=d;bon=c}}return bon}function nivAccroche(s,a,id){const v=s.av
if(!v||v.etat!=='roule'||!nivActif(s,a,id))return false
const c=nivPrise(s,a,id)
if(!c)return false
v.liens.push({id,n:c.n})
s.pl[id].non='';s.pl[id].nonT=0
son(s,'accroche',{p:id});sonVibre(s,id,60)
return true}// Le premier accroché mène, l'engin saisi suit ses traces ; chaque câble de plus rend de la vitesse à tous.
function nivTirer(s,a,C){const v=s.av
v.liens=v.liens.filter((l)=>{const q=s.pl[l.id];return!q.der&&nivLibre(q)&&q.obj==='grappin'&&q.vide<=sec(a,AV.mou+AV.lache)&&v.choses.some((c)=>c.n===l.n&&c.pv>0)})
for(const c of v.choses){if(c.g!=='saisi'||c.pv<=0)continue
const L=v.liens.filter((l)=>l.n===c.n)
if(!L.length)continue
const f=nivGens(s)===1?AV.tireSeul:AV.tire[Math.min(8,L.length)],q=s.pl[L[0].id],d=Math.sqrt(loin2(q.x,q.y,c.x,c.y))
for(const l of L)s.pl[l.id].frein=Math.min(s.pl[l.id].frein,f)
if(d>15){const k=(d-Math.min(d-15,3))/d,x=q.x+(c.x-q.x)*k,y=q.y+(c.y-q.y)*k,u=cirSitue(C,x,y,c.way,0)
Object.assign(c,{x:r2(x),y:r2(y),way:r2(mod(u.way,C.total)),off:r2(u.off)})}if(!v.choses.some((o)=>o.g==='grille'&&proche(o.x,o.y,c.x,c.y,NIV_SOL.saisi+6)))continue
c.pv=0
v.liens=v.liens.filter((l)=>l.n!==c.n)
for(const l of L)fait(s,l.id,'livres')
fx(s,'piece',c.x,c.y,q.id)
aveCompte(s,a,q.id,1)
nivSemeSi(s,a,'saisi',6)}}// ----- Le camion -----
const nivEtapes=(F)=>(F.n===16?2:F.boss?99:F.base)
function nivCamions(s,a,F,C){// Le chauffeur suit l'équipe : si personne ne roule, il ne roule pas non plus (T43).
if(!s.pl.some((q)=>nivActif(s,a,q.id))){for(const c of s.av.camions)c.v=0;return}const v=s.av,but=nivEtapes(F),n=nivGens(s),E=NIV_EPAVES[F.n]?Math.ceil(nivNombre(NIV_EPAVES[F.n],n)/v.camions.length):0
v.camions.forEach((c,k)=>{c.v=0
if(c.etapes>=but||(k&&n===1&&v.camions[0].etapes<but))return       // seul, le second attend que le premier soit garé
const L=but*CAMION.etape*C.total,w=c.de+L*(c.pose+0.5)/E
if(c.pose<E&&w-c.way<NIV_VUE){const R=a.seeded('gaz/'+F.n+'/route/'+k+'/'+c.pose),p=nivChose(s,'epave',w,(R.rand()<0.5?-1:1)*(1+R.rand()*5),1,0)
c.pose++;fx(s,'revient',p.x,p.y,PERSONNE)}if(c.arret>0){c.arret--;return}const devant=(o,d)=>{const e=mod(o.way-c.way+6,C.total);return e<d+6}
const B=v.choses.find((o)=>o.g==='epave'&&o.pv>0&&Math.abs(o.off)<CAMION.r+NIV_SOL.bloc&&devant(o,CAMION.r+NIV_SOL.bloc+3))// Z79 : au bout de NIV_T.seul secondes, il l'écarte lui-même, au pas. Personne ne reste bloqué pour une épave ratée deux fois.
if(B){if(++c.bloque<sec(a,NIV_T.seul))return
const p=cirAu(C,B.way,0)
B.off=r2(B.off+(B.off<0?-0.15:0.15));B.x=r2(p.x-p.ty*B.off);B.y=r2(p.y+p.tx*B.off)
return}c.bloque=0
for(const o of v.choses)if(o.g==='pointes'&&o.pv>0&&proche(o.x,o.y,c.x,c.y,CAMION.r+NIV_SOL.pointes)){o.pv=0;c.arret=sec(a,CAMION.bande);fx(s,'casse',c.x,c.y,PERSONNE);son(s,'alarme',{});return}// Celle qui le percute y reste : la même tournait autour de lui et reprenait 4 s à chaque passage, sans que personne y puisse rien.
const M=!v.toucheT&&s.mac.find((m)=>nivOrdinaire(m)&&nivLibre(m)&&proche(m.x,m.y,c.x,c.y,CAMION.r+(m.r||MACHINES[m.sorte].r)))
if(M){c.arret=sec(a,1);aveTouche(s,a,PERSONNE);fx(s,'choc',c.x,c.y,PERSONNE,1);advFini(s,a,M,PERSONNE);return}c.v=r4(CAMION.v*N.V)
c.way=r4(c.way+c.v)
const p=cirAu(C,c.way,0)
Object.assign(c,{x:r2(p.x),y:r2(p.y),h:r4(Math.atan2(p.ty,p.tx))})
if(F.boss||c.way-c.de<(c.etapes+1)*CAMION.etape*C.total)return
c.etapes++
fx(s,'gagne',c.x,c.y,PERSONNE)
aveCompte(s,a,PERSONNE,1)})}// ----- Devancer, tenir, piéger -----
// Le tour est à qui le finit le premier, nous ou eux. Un Chasseur qui en gagne un a fait son travail et s'en va : le suivant devra nous passer.
function nivDevancer(s,a,C,file){const v=s.av,tour=(q)=>Math.floor(q.way/C.total)
for(const q of file)if(nivActif(s,a,q.id)&&nivLibre(q)&&tour(q)>v.ligne){v.ligne=tour(q);fait(s,q.id,'livres');fx(s,'tour',q.x,q.y,q.id);son(s,'tour',{p:q.id});aveCompte(s,a,q.id,1)}const m=s.mac.find((o)=>o.sorte==='chasseur'&&nivLibre(o)&&tour(o)>v.ligne)
if(!m)return
v.ligne=tour(m)
fx(s,'revient',m.x,m.y,PERSONNE);son(s,'alarme',{})
s.mac=s.mac.filter((o)=>o!==m)
for(const p of a.players)if(!p.level)a.tell(p,'Tour au Chasseur',{art:'item:chasseur'})}function nivTenir(s,a,C,file){const v=s.av,P=v.choses.find((c)=>c.g==='plaque'),G=v.choses.find((c)=>c.g==='porte')
if(!P||!G)return
if(P.t>0)P.t--
for(const q of file)if(nivActif(s,a,q.id)&&nivTouche(q,P,NIV_SOL.bande)){if(!P.t)son(s,'choix',{p:q.id});P.t=sec(a,NIV_TENUE[nivGens(s)]);P.de=q.id}if(!P.t)P.de=PERSONNE
v.depuis++// Z79 : quarante secondes sans un passage, elle s'ouvre seule pour le suivant.
const ouvre=P.t>0||v.depuis>sec(a,AV.tient),passe=(w)=>Math.floor((w-G.way)/C.total)
G.pv=ouvre?0:1
for(const q of file){if(!nivLibre(q)||passe(q.way)<=passe(v.avant[q.id]))continue
if(!ouvre){q.vx*=NIV_T.coupe;q.vy*=NIV_T.coupe;fx(s,'choc',q.x,q.y,q.id,0.5);sonVibre(s,q.id,200);nivPhrase(s,a,q.id,'Plaque non tenue','item:plaque');continue}if(!nivActif(s,a,q.id))continue
v.depuis=0
fait(s,q.id,'livres')
fx(s,'piece',q.x,q.y,q.id);son(s,'piece',{p:q.id})
if(--G.t>0)continue
aveCompte(s,a,q.id,1)
if(nivManque(v)>0)nivPorte(s,a,C)
return}}// La ligne du fourgon, sue d'avance : le même côté au même endroit à chaque passage.
const nivLigne=(C,way)=>{const w=mod(way,C.total);return(Math.floor(w/120)%2?1:-1)*Math.min(9,cirDemi(C,mod(Math.round(w/C.pas),C.n),0)-FOURGON.r)}// Le fourgon de paie : il change de côté tous les 120 px, toujours pareil, et rien ne l'arrête que l'huile. but : qui a versé celle qu'il va toucher.
function nivFourgon(s,a,C){const v=s.av,m=s.mac.find((o)=>o.sorte==='fourgon')
if(!m)return
const place=(w,off)=>{const p=cirAu(C,w,0);Object.assign(m,{way:r4(w),off:r4(off),i:mod(Math.round(w/C.pas),C.n),x:r4(p.x-p.ty*off),y:r4(p.y+p.tx*off),vx:r4(p.tx*m.v),vy:r4(p.ty*m.v)});return p}
const bord=cirDemi(C,Math.round(m.way/C.pas),0)-FOURGON.r
if(m.t>0){m.t--;m.v=r4(m.v*0.9);m.h=r4(angle(m.h+(m.t>sec(a,1)?0.25*m.v:0)));place(m.way+m.v,m.off+((m.off>0?1:-1)*(bord+3)-m.off)*0.1);m.huile=0;return}const but=nivLigne(C,m.way)                                      // au même endroit à chaque passage : on l'apprend
m.v=r4(Math.min(FOURGON.v*N.V,m.v+N.ACC))
const p=place(m.way+m.v,m.off+borne(but-m.off,-0.6,0.6))
m.h=r4(Math.atan2(p.ty,p.tx)+(but-m.off)*0.02)
let h=s.sol.find((o)=>o.g==='huile'&&!o.arme&&proche(o.x,o.y,m.x,m.y,HUILE.r+FOURGON.r))
if(h){m.but=h.de;s.sol=s.sol.filter((o)=>o!==h)}else if(!m.huile){h=s.sol.find((o)=>o.g==='huile'&&proche(o.x,o.y,m.x,m.y,HUILE.r+FOURGON.r+4));if(h)m.but=h.de;return}Object.assign(m,{huile:0,t:sec(a,NIV_T.rend)})
if(m.but<0||!nivActif(s,a,m.but))return
fait(s,m.but,'livres')
fx(s,'huile',m.x,m.y,m.but);fx(s,'perd',m.x,m.y,m.but);son(s,'boom',{p:m.but})
aveCompte(s,a,m.but,1)}// ----- Un pas de contrat -----
function nivPas(s,a){const v=s.av
if(!v||v.etat!=='roule')return// Qui passe en premier alterne : deux engins sur le même colis au même pas n'ont pas toujours le même servi (I15).
const F=nivFiche(v.n),C=cirDe(s),file=s.pas%2?s.pl:s.pl.slice().reverse()
nivRenfort(s,a,F,C)
nivChoses(s,a,F,C)
if(v.camions.length)nivCamions(s,a,F,C)
switch(F.sorte){case'livrer':nivLivrer(s,a,F,C,file);break
case'balises':nivBalises(s,a,F,file);break
case'tirer':nivTirer(s,a,C);break
case'devancer':nivDevancer(s,a,C,file);break
case'tenir':nivTenir(s,a,C,file);break
case'cogner':if(F.n===5)nivFourgon(s,a,C);break
case'boss':advBossPas(s,a);break
default:break                           // pousser : nivCogne ; escorter : nivCamions
}for(const q of s.pl)v.avant[q.id]=q.way}// ----- Dire : ce que cette place peut faire de mieux, et où -----
// Le plus proche en roulant, jamais dans le dos : une chose qu'on vient de passer est à un tour.
function nivPres(C,q,L){let bon=null,m=1e9
for(const c of L){const d=nivDevant(C,q,c.way-4);if(d<m){m=d;bon=c}}return bon}function nivBut(s,a,id){const v=s.av,q=s.pl[id]
if(!v||v.etat==='gagne'||v.etat==='rate'||!q)return null
const F=nivFiche(v.n),C=cirDe(s),la=(g)=>v.choses.filter((c)=>c.g===g&&c.pv>0&&(c.g!=='colis'||c.de===PERSONNE))
const vers=(c,mot)=>(c?{x:c.x,y:c.y,way:r2(q.way+nivDevant(C,q,c.way)),mot}:null)
const mac=(sorte)=>nivPres(C,q,s.mac.filter((m)=>m.sorte===sorte&&nivLibre(m)))
if(nivColis(s,id)){if(F.n===3&&pieCran(q,'moteur')<2){const c=nivPres(C,q,s.caisses.filter((o)=>!o.t&&o.c==='moteur'));if(c&&nivDevant(C,q,c.way)<60)return vers(c,'Prends un moteur')}return vers(nivPres(C,q,la('quai')),'Dépose au quai')}if(v.liens.some((l)=>l.id===id))return vers(nivPres(C,q,la('grille')),'Tire jusqu\'à la grille')
switch(F.sorte){case'livrer':{const c=nivPres(C,q,la('colis'))||nivPres(C,q,la('depot'))
if(c)return vers(c,'Prends un colis')
const p=v.choses.find((o)=>o.g==='colis'&&o.de===MACHINE),m=p&&s.mac.find((o)=>o.n===p.pv-1)
return vers(m,'Cogne-la, elle a volé')}case'balises':return F.mot==='cle'?vers(nivPres(C,q,la('cle')),'Ramasse la clé'):vers(nivPres(C,q,la('balise')),'Dérape contre la balise')
case'cogner':{if(F.n===5)return vers(mac('fourgon'),'Lâche l\'huile devant lui')
const m=mac(F.mac[0])
return vers(m,m&&advFaible(s,m)?'Cogne-le maintenant':({vigile:'Cogne-le de côté',belier:'Écarte-toi, puis cogne',citerne:'Pousse-la loin des autres',verrou:'Prends-le à revers'})[F.mac[0]])}case'pousser':return vers(nivPres(C,q,la('mur')),'Enfonce le mur, à fond')
case'tirer':return vers(nivPres(C,q,la('saisi')),'Accroche l\'engin')
case'escorter':{const p=nivPres(C,q,la('pointes').concat(la('epave')))
return p?vers(p,p.g==='pointes'?'Roule sur les pointes':'Pousse l\'épave'):vers(v.camions.find((c)=>c.etapes<nivEtapes(F)),'Protège le camion')}case'devancer':return vers(Object.assign(cirAu(C,0,0),{way:0}),'Passe la ligne avant eux')
case'tenir':{const P=la('plaque')[0],G=v.choses.find((c)=>c.g==='porte')
if(!P||!G)return null// Une seule personne tient : la dernière qui l'a fait, sinon la mieux placée. Seul, on tient puis on passe.
const tient=P.t>0?P.de:s.pl.reduce((x,o)=>(nivDevant(C,o,P.way)<nivDevant(C,x,P.way)?o:x),s.pl[0]).id
return tient===id&&!(P.t>0&&s.pl.length===1)?vers(P,'Tiens la plaque'):vers(G,G.pv?'Attends l\'ouverture':'Passe la porte')}default:{const b=s.mac.find((m)=>m.sorte===F.boss)
if(F.n===12){const e=nivPres(C,q,la('epave'));if(e)return vers(e,'Pousse l\'épave dedans')}return vers(b,b&&advFaible(s,b)?'Frappe maintenant':({huissier:'Attends son crochet',broyeuse:'Pousse-lui une épave',lame:'Prends-la par l\'arrière',collecteur:'Frappe la remorque'})[F.boss])}}}// Ce qui manquait quand l'heure est tombée : une phrase entière, le nombre dedans.
function nivManqueDit(s){const v=s.av,k=Math.max(1,nivManque(v)),M=NIV_MOTS[nivFiche(v.n).mot];return k>1?M[2].replace('{n}',k):M[1]}const nivCompteMot=(n)=>NIV_MOTS[nivFiche(n).mot][0]// L'aperçu de l'étape Terrain : le circuit du contrat choisi. Le SDK appelle plan(s, a) ; plan(a) marche aussi.
function nivPlan(s,a){const A=a||s;return cirPlan(A,nivFiche(A.opt.contrat||1).cir)}// ---------- 55 : les machines de la Régie et ses quatre boss (préfixe adv) ----------
// Une seule grammaire pour les huit machines, et pour les boss : ROULE, ANNONCE une seconde au sol, FRAPPE, reste À DÉCOUVERT (un choc y compte double).
// Le joueur l'apprend une fois, au premier Vigile, et la lit partout (RS4). Toutes roulent par conPas, avec les mêmes glisses, sauts et chutes que nous :
// de l'huile, une poussée vers l'eau ou un Bélier attiré sur un Verrou marchent sans être écrits ici.
// « zone » est la règle ET le dessin (86) : ce qui est peint au sol est exactement ce qui sera frappé, et elle ne bouge plus une fois peinte.
// Une machine n'attaque jamais un engin déjà visé par une autre, ni pendant les 6 premières secondes.
// Réglages propres aux machines (revues/NOMBRES.md). Durées en s, longueurs en px, parts de vitesse. attend : entre deux gestes ; dure : la frappe ; ouvre : à découvert.
const ADV={roule:0,annonce:1,frappe:2,ouvert:3,du:3,bis:0.4,elan:2,souffle:2,vue:130,cone:0.35,regard:16,          // s où la suite d'un choc revient à son auteur ; s avant qu'un même joueur compte encore (elan : sur un boss, il faut se relancer) ; s où un boss qui change de phase n'encaisse rien ; cosinus d'un côté qui frappe
vigile:{attend:5,dure:1,ouvre:1.5,devant:24,pres:36,large:9,freine:0.35,r:10},depanneuse:{attend:6,dure:1.5,ouvre:1.5,loin:60,large:5,tire:0.7,fuit:10,lache:6},belier:{attend:4,dure:2.2,ouvre:2.5,pres:26,loin:110,large:5,long:130,calme:0.6},herse:{attend:5,dure:0.1,ouvre:1,bandes:5,entre:30,large:10,ligne:40},guetteur:{attend:8,vise:1.6,dure:2,ouvre:3,r:14,ralentit:0.6,saut:9,glisse:0.5,pres:14},citerne:{attend:5,ouvre:0.1,souffle:26,pousse:1.2},verrou:{attend:5,dure:0.35,ouvre:1.4,pres:42,long:26,large:7,tourne:0.05,bond:2.2,suit:0.35,face:1.2,voit:80},chasseur:{attend:7,dure:0.1,ouvre:0.8,base:0.9,cran:0.04,derriere:15,loin:48},huissier:{large:5,tire:5,retient:0.45,derape:12,cable:6,rate:2,seul:4,cote:6,travers:3},broyeuse:{marche:6,arret:4,prevenir:1.5,bouche:19,long:58,large:13,recrache:9,etouffe:40,aide:45,epave:2,seme:5,avant:[26,60],tas:2,glisse:0.8,portee:110},lame:{r:8,cote:7,serre:24,arret:1.5,retenue:2,retient:0.7,onde:7,leve:1.5,ouvre:1.6,contre:1.3,face:1,force:0.42,nombre:0.03},collecteur:{pas:24,r:6,pose:7,freine:0.2,dure:1,ouvre:3,attend:6,course:1.6,cale:0.45,cote:8,monte:8,force:0.3},}
const ADV_BOSS=['huissier','broyeuse','lame','collecteur']// Ce qu'on dit au premier geste qui nous vise, et dans l'aide : la parade, jamais une description. 20 signes au plus (a.tell).
const ADV_MOTS={vigile:['Vigile','Frappe-le de côté'],depanneuse:['Dépanneuse','Quitte sa ligne'],belier:['Bélier','Écarte-toi, cogne'],herse:['Herse','Évite ses pointes'],guetteur:['Guetteur','Sors de son rond'],citerne:['Citerne','Cogne et file'],verrou:['Verrou','Prends-le de dos'],chasseur:['Chasseur','Garde la corde'],fourgon:['Fourgon','Huile sa route'],huissier:["L'Huissier",'Dérape pour sortir'],broyeuse:['La Broyeuse','Pousse tout dedans'],lame:['La Lame','Frappe ses roues'],collecteur:['Le Collecteur','Frappe ses remorques'],}
const advNom=(sorte)=>(ADV_MOTS[sorte]?ADV_MOTS[sorte][0]:'Machine')
const advParade=(sorte)=>(ADV_MOTS[sorte]?ADV_MOTS[sorte][1]:'')
const advBoss=(m)=>ADV_BOSS.includes(m.sorte)
const advFiche=(sorte)=>BOSS[sorte]||MACHINES[sorte]||FOURGON// ----- Naître -----
// Une machine naît abritée 1,5 s : elle ne cogne personne en entrant, et personne ne l'attend à sa porte pour la cueillir.
function advNe(s,a,sorte,way,but){const C=cirDe(s),F=advFiche(sorte),p=cirAu(C,way,0),boss=ADV_BOSS.includes(sorte),pv=boss?Math.ceil(F.pc*AV.boss[borne(s.av.gens,1,8)]-1e-9):F.pc||1
const m=Object.assign(conEngin(p.x,p.y,Math.atan2(p.ty,p.tx),way),{id:-1,n:++s.num,sorte,pv,max:pv,usine:{moteur:0,pneus:0,parechocs:0,reservoir:0},pieces:[],poids:F.poids,r:sorte==='lame'?ADV.lame.r:F.r,ref:'',but:but===undefined?PERSONNE:but,but2:PERSONNE,obj:'',objT:0,act:'',actT:0,vole:0,repit:0,arrive:0,saute:0,tour:0,loin:way,temps:ADV.roule,t:0,phase:0,zone:null,zone2:null,coup:PERSONNE,coupT:0,tapes:[],pres:PERSONNE,prise:'',priseT:0,garde:sec(a,AV.tient),base:r4(way),sens:1,vit:F.v,pris:[],ligne:0,retenu:0,})
m.ref=refDe(m);m.i=mod(Math.round(way/C.pas),C.n)
m.t=boss?sec(a,2):Math.round(advAttend(a,m)*(0.5+(m.n%5)/10))
if(sorte==='broyeuse')advPoseBroyeuse(C,m)
else if(sorte==='collecteur')m.garde=0
if(!boss)m.abri=sec(a,RETOUR.abri)
s.mac.push(m)
return m}const advAttend=(a,m)=>sec(a,(ADV[m.sorte]&&ADV[m.sorte].attend?ADV[m.sorte].attend:5)/AV.difficulte[a.opt.difficulte||'normale'].cadence)// ----- Voir -----
const advCalme=(s,a)=>s.av.etat!=='roule'||s.av.t<sec(a,AV.calme)
const advEcart=(C,w,v)=>mod(w-v+C.total/2,C.total)-C.total/2          // px de route de v à w, par le plus court ; les tours ne comptent pas ici
const advActif=(s,a,id)=>id>=0&&s.pl[id].vide<=sec(a,AV.mou)
const advLa=(q)=>!conAbsent(q)
const advAttaque=(m)=>m.temps===ADV.annonce||m.temps===ADV.frappe
const advPrisPar=(s,m,id)=>s.mac.some((o)=>o!==m&&advAttaque(o)&&(o.but===id||o.but2===id))// Sa cible : la plus proche que personne d'autre ne vise ; un joueur qui tient son joystick d'abord, un absent ne sert pas d'appât.
function advChoisit(s,a,m,sauf){const C=cirDe(s);let b=PERSONNE,d=1e9
for(const q of s.pl){if(!advLa(q)||q.id===sauf||advPrisPar(s,m,q.id))continue
const e=Math.abs(advEcart(C,q.way,m.way))+(advActif(s,a,q.id)?0:400)+(q.repit>0?40:0)
if(e<d){d=e;b=q.id}}return b}// Le cosinus entre le nez de la machine et celui qui la touche : 1 devant, -1 derrière.
const advFace=(m,q)=>{const dx=q.x-m.x,dy=q.y-m.y,d=Math.sqrt(dx*dx+dy*dy)||1;return(Math.cos(m.h)*dx+Math.sin(m.h)*dy)/d}
function advDans(z,q){if(!z||q.air>0||!advLa(q))return false
if(z.g==='rond')return proche(q.x,q.y,z.x,z.y,z.r)
const c=Math.cos(z.h),n=Math.sin(z.h),dx=q.x-z.x,dy=q.y-z.y,u=dx*c+dy*n
return u>-z.r&&u<z.l+z.r&&Math.abs(dy*c-dx*n)<z.r+1}const advRond=(x,y,r)=>({g:'rond',x:r2(x),y:r2(y),h:0,l:0,r})
const advLigne=(x,y,h,l,r)=>({g:'ligne',x:r2(x),y:r2(y),h:r4(h),l:r2(l),r})// Où il sera dans t pas s'il garde sa ligne : c'est là qu'on vise. Changer de ligne, freiner ou déraper suffit donc toujours.
const advPrevu=(C,q,t)=>(q.voie||q.air>0?[q.x+q.vx*t,q.y+q.vy*t]:advSur(C,q.way+q.v*t,q.off))
const advSur=(C,way,off)=>{const p=cirAu(C,way,0);return[p.x-p.ty*off,p.y+p.tx*off]}// ----- Toucher une machine -----
// Un choc y compte double quand elle est à découvert, ou en travers dans l'huile : la même récompense pour toutes, à qui a attendu son moment.
const advDouble=(m)=>m.temps===ADV.ouvert||m.huile>0||(m.sorte==='lame'&&m.phase===2)// Ce que le dessin montre du doigt : cogner là, maintenant, vaut double (la Broyeuse : le tapis avance vers elle).
function advFaible(s,m){return m.pv>0&&!(m.repit>0)&&!(m.dehors>0)&&(m.sorte==='broyeuse'?m.sens>0:m.sorte!=='fourgon'&&advDouble(m))}// Le côté qui ne craint rien : le bouclier du Verrou tant qu'il tient, la lame de la Lame.
function advPare(m,q){if(m.sorte==='lame')return advFace(m,q)>Math.cos(ADV.lame.face)
return m.sorte==='verrou'&&m.garde>0&&advFace(m,q)>Math.cos(ADV.verrou.face)}// Vrai si toucher cette machine, là, maintenant, coûte au joueur. Partout ailleurs, on la cogne sans rien perdre : c'est ce qu'on lui demande.
function advFrappe(s,a,m,q){if(!m||m.pv<=0||m.dehors>0||q.repit>0)return false
const f=advFace(m,q)
if(m.sorte==='lame')return f>ADV.cone&&(m.temps===ADV.frappe||m.phase===2)
if(m.temps!==ADV.frappe)return false
if(m.sorte==='vigile')return f<-ADV.cone
return(m.sorte==='belier'||m.sorte==='verrou')&&f>ADV.cone}// Vrai si elle perd un point. par : 'j3' ou 'm12' ; un choc entre machines ne compte que si l'une d'elles vient d'un joueur (elle l'attaque, ou il l'a poussée).
function advTouche(s,a,m,force,par,cause){if(!m||m.pv<=0||m.dehors>0||m.abri>0||m.sorte==='fourgon'||m.act==='gonfle'||!s.mac.includes(m))return false
const q=par?corps(s,par):null,choc=cause==='choc'||cause==='saut'
let id=PERSONNE,bis=false
if(q&&q.id>=0){id=q.id
if(!advActif(s,a,id))return false
bis=advBoss(m)?(m.tapes[id]||0)>s.pas:m.coup===id&&m.coupT>sec(a,ADV.du-ADV.bis)
if(force>=CHOC.fort||m.coupT<=0||m.coup!==id){m.coup=id;if(!bis)m.coupT=sec(a,ADV.du)}}else if(q){id=q.coupT>0?q.coup:advAttaque(q)?q.but:PERSONNE
if(id<0)return false}else id=m.coupT>0?m.coup:PERSONNE
if(m.sorte==='broyeuse'||bis||m.repit>0||force<(m.sorte==='lame'?ADV.lame.force+ADV.lame.nombre*s.av.gens:conSeuil(a,m)))return false     // une roue cède plus vite qu'une caisse, moins quand on est toute une bande derrière
if(choc&&q&&advPare(m,q)){if(m.sorte==='lame')m.retenu=sec(a,ADV.lame.retenue)
son(s,'pare',{p:id});fx(s,'pare',(m.x+q.x)/2,(m.y+q.y)/2,id)
return false}if(q&&q.id<0)m.repit=sec(a,ADV.bis)               // deux machines l'une contre l'autre : un coup, pas un par image
const n=advDouble(m)?2:1
son(s,'hit',{p:id,step:n});fx(s,'choc',m.x,m.y,id,r2(force))
if(advBoss(m)){if(id>=0){for(let k=m.tapes.length;k<=id;k++)m.tapes.push(0);m.tapes[id]=s.pas+sec(a,ADV.elan)}for(let k=0;k<n;k++)advPerd(s,a,m,id);return true}m.pv=Math.max(0,m.pv-n)
advRend(s,a,m)
if(m.pv>0){if(m.temps===ADV.annonce)advEtape(m,ADV.roule,advAttend(a,m),'');return true}     // cognée pendant qu'elle vise, elle renonce
if(m.sorte==='citerne'){m.pv=1;advGonfle(s,a,m)}else advFini(s,a,m,id)
return true}// Hors d'état : elle laisse une pièce, et peut-être une pièce d'or. Une seule fois, par qui que ce soit qu'elle finisse.
function advFini(s,a,m,id){const qui=id>=0&&advActif(s,a,id)?id:PERSONNE
nivTombe(s,a,m,qui)
s.mac=s.mac.filter((o)=>o!==m)
fx(s,'boom',m.x,m.y,qui);son(s,'boom',{p:qui})
if(qui<0)return
advLaisse(s,a,m.prise||FAMILLES[m.n%FAMILLES.length],m.way,m.off)
if(MACHINES[m.sorte])orDe(s,a,MACHINES[m.sorte].or,qui)}// Une pièce au sol, toujours sur la route : tombée à l'eau, elle serait perdue pour tout le monde.
function advLaisse(s,a,g,way,off){const C=cirDe(s),d=Math.max(0,cirDemi(C,Math.round(way/C.pas),0)-PIECE.r),o=borne(off,-d,d),p=advSur(C,way,o)
s.chute.push({n:++s.num,g,x:r2(p[0]),y:r2(p[1]),way:r4(way),t:sec(a,PIECE.sol),de:PERSONNE})}function advRend(s,a,m){if(!m.prise)return;advLaisse(s,a,m.prise,m.way-10,m.off);m.prise='';m.priseT=0;son(s,'sauf',{})}// ----- Le rythme commun -----
function advEtape(m,temps,t,act){m.temps=temps;m.t=Math.max(1,Math.round(t));m.act=act;m.actT=m.t
if(!advBoss(m))m.phase=temps
if(temps!==ADV.annonce&&temps!==ADV.frappe){m.zone=null;m.zone2=null}}// Le début d'un geste : une seconde, la même à toutes les difficultés, et la parade écrite à qui est visé la première fois qu'il croise cette sorte.
function advAnnonce(s,a,m,zone,act,t){advEtape(m,ADV.annonce,sec(a,t||AV.annonce),act||'vise')
m.zone=zone
son(s,'alarme',{p:m.but})
const vus=s.av.vus
if(vus&&!vus.includes(m.sorte)&&m.but>=0){vus.push(m.sorte);for(const p of a.players)a.tell(p,advParade(m.sorte))}}const advPeut=(s,a,m)=>m.temps===ADV.roule&&m.t<=0&&!advCalme(s,a)&&m.but>=0// Un pas de conduite vers la route, à « loin » px devant et à l'écart « off ». frein : part de sa vitesse à elle.
function advRoule(s,a,m,off,frein,b){const C=cirDe(s),l=ADV.regard+m.v*6,d=Math.max(0,cirDemi(C,m.i,0)-(m.r||ENGIN.r)),p=advSur(C,m.way+l,borne(off,-d,d)),dx=p[0]-m.x,dy=p[1]-m.y,n=Math.sqrt(dx*dx+dy*dy)||1
m.frein=r4(m.frein*m.vit*frein)
const r=conPas(s,a,m,{x:dx/n,y:dy/n,b:!!b})
if(r==='sort'&&!advBoss(m)&&m.coupT>0&&s.mac.includes(m)){advFini(s,a,m,m.coup);return'fini'}return r}// Ce qui se tient hors de conPas (planté, en charge, en vol) garde les mêmes compteurs.
function advCompteurs(m){m.mur=0;m.frein=1;for(const k of['abri','huile','trou','pousse','tete'])if(m[k]>0)m[k]--}function advPose(C,m,x,y){const r=cirSitue(C,x,y,m.way,0)
m.vx=r4(x-m.x);m.vy=r4(y-m.y);m.v=r4(Math.sqrt(m.vx*m.vx+m.vy*m.vy));m.x=r4(x);m.y=r4(y);m.way=r4(r.way);m.off=r4(r.off);m.i=r.i;m.voie=0;m.cw=0}// ----- Les huit machines : chacune un seul geste, une seule parade -----
// Zélé : il se glisse devant et freine. Le contourner suffit ; de côté, un choc l'arrête.
function advVigile(s,a,m,q,dw){const R=ADV.vigile,C=cirDe(s)
if(m.temps===ADV.annonce){if(m.t<=0){advEtape(m,ADV.frappe,sec(a,R.dure),'freine');return advRoule(s,a,m,m.ligne,R.freine)}return advRoule(s,a,m,m.ligne,1)}if(m.temps===ADV.frappe){if(m.t<=0)advEtape(m,ADV.ouvert,sec(a,R.ouvre),'');return advRoule(s,a,m,m.ligne,R.freine)}if(m.temps===ADV.ouvert){if(m.t<=0)advEtape(m,ADV.roule,advAttend(a,m),'');return advRoule(s,a,m,m.off,0.4)}     // freins brûlés : il se traîne, c'est le moment
if(!q)return advRoule(s,a,m,0,0.7)
if(advPeut(s,a,m)&&dw<-10&&dw>-R.pres&&Math.abs(q.off-m.off)<R.large){m.ligne=m.off
const p=advSur(C,m.way+N.V*m.vit*sec(a,AV.annonce)+6,m.off)
advAnnonce(s,a,m,advRond(p[0],p[1],R.r))}return advRoule(s,a,m,q.off,dw>-8?1.2:dw<-R.pres?0.62:dw<-R.devant?0.85:1)}// Voleuse et lâche : une ligne au sol, un câble, ta dernière pièce, et elle file. Au premier choc, ou au bout de 10 s, elle rend tout.
function advDepanneuse(s,a,m,q,dw){const R=ADV.depanneuse
if(m.temps===ADV.annonce){if(m.t<=0){const pris=s.pl.filter((p)=>advDans(m.zone,p)).sort((u,v)=>loin2(u.x,u.y,m.x,m.y)-loin2(v.x,v.y,m.x,m.y))[0]
if(pris){m.but=pris.id;advEtape(m,ADV.frappe,sec(a,R.dure),'cable');m.zone=null;son(s,'accroche',{p:pris.id});lecDis(s,a,pris.id,'saisi')}else advEtape(m,ADV.ouvert,sec(a,R.ouvre),'')}return advRoule(s,a,m,m.off,0.85)}if(m.temps===ADV.frappe){if(!q||q.der>=R.lache||!advLa(q)){advEtape(m,ADV.ouvert,sec(a,R.ouvre),'');return advRoule(s,a,m,m.off,0.8)}q.frein=Math.min(q.frein,R.tire)
if(m.t<=0){advVole(s,a,m,q);advEtape(m,ADV.ouvert,sec(a,R.ouvre),'')}return advRoule(s,a,m,m.off,0.85)}if(m.temps===ADV.ouvert){if(m.t<=0)advEtape(m,ADV.roule,advAttend(a,m),'');return advRoule(s,a,m,m.off,m.prise?1.15:0.8)}if(m.prise){if(--m.priseT<=0)advRend(s,a,m);return advRoule(s,a,m,m.n%2?6:-6,1.15)}if(!q)return advRoule(s,a,m,0,0.7)
if(advPeut(s,a,m)){const C=cirDe(s),t=sec(a,AV.annonce),p=advPrevu(C,q,t),o=advSur(C,m.way+N.V*m.vit*0.85*t,m.off)
if(proche(p[0],p[1],o[0],o[1],R.loin-6))advAnnonce(s,a,m,advLigne(o[0],o[1],Math.atan2(p[1]-o[1],p[0]-o[0]),R.loin,R.large))}return advRoule(s,a,m,m.n%2?6:-6,dw>45?1.2:dw>18?1.05:0.7)}// Un objet tenu casse à la place de la pièce, comme pour tout choc : pieSubit reste la seule porte.
function advVole(s,a,m,q){if(pieSubit(s,a,q,CHOC.mine,m.ref,'machine')!=='piece')return
let c=null
for(const o of s.chute)if(o.de===q.id)c=o
if(!c)return
s.chute=s.chute.filter((o)=>o!==c)
m.prise=c.g;m.priseT=sec(a,ADV.depanneuse.fuit)}// Il ne sait pas tourner : la ligne se peint, il la suit jusqu'au mur. Planté 2,5 s ; à l'eau, il n'en revient pas.
function advBelier(s,a,m,q){const R=ADV.belier,C=cirDe(s)
if(m.temps===ADV.annonce){advCompteurs(m);m.vx=0;m.vy=0;m.v=0
m.h=r4(angle(m.h+borne(angle(m.zone.h-m.h),-0.25,0.25)))
if(m.t<=0){m.h=m.zone.h;advEtape(m,ADV.frappe,sec(a,R.dure),'charge');m.ligne=m.zone.l;son(s,'verins',{})}return''}if(m.temps===ADV.frappe){const huile=m.huile>0,v=N.V*m.vit
advCompteurs(m)
advPose(C,m,m.x+Math.cos(m.h)*v,m.y+Math.sin(m.h)*v)
m.ligne-=v
const b=cirBord(C,m.i,m.off>0?1:-1,0)
if(Math.abs(m.off)>b.d){if(b.eau||objOuvert(s,m.i,m.off>0?1:-1)){const id=m.coupT>0?m.coup:m.but;conSort(s,a,m);advFini(s,a,m,id);return'fini'}const p=advSur(C,m.way,m.off>0?b.d:-b.d);advPose(C,m,p[0],p[1]);m.ligne=0;fx(s,'choc',m.x,m.y,PERSONNE,1);son(s,'choc3',{})}if(m.ligne<=0||m.t<=0||huile){m.vx=0;m.vy=0;m.v=0;advEtape(m,ADV.ouvert,sec(a,R.ouvre),'plante')}return''}if(m.temps===ADV.ouvert){advCompteurs(m);m.vx=0;m.vy=0;m.v=0;if(m.t<=0)advEtape(m,ADV.roule,advAttend(a,m),'');return''}if(q&&advPeut(s,a,m)){let p=[q.x,q.y]
for(let k=0;k<4;k++)p=advPrevu(C,q,sec(a,AV.annonce)+Math.sqrt(loin2(p[0],p[1],m.x,m.y))/(N.V*m.vit))
const d=Math.sqrt(loin2(p[0],p[1],m.x,m.y)),h=Math.atan2(p[1]-m.y,p[0]-m.x)
if(d>R.pres&&d<R.loin){const l=advJusque(C,m,h,R.long);if(l>R.pres){advAnnonce(s,a,m,advLigne(m.x,m.y,h,l,R.large));return''}}}return advRoule(s,a,m,0,R.calme)}// Jusqu'où une ligne droite reste sur la route : le Bélier s'y plante, et la marque s'arrête là où il s'arrêtera.
function advJusque(C,m,h,max){let w=m.way
for(let l=0;l<max;l+=4){const r=cirSitue(C,m.x+Math.cos(h)*l,m.y+Math.sin(h)*l,w,0);w=r.way;if(Math.abs(r.off)>cirDemi(C,r.i,0)+PISTE.eau)return l}return max}// Méthodique : une bande de pointes, d'un bord puis de l'autre, jamais deux au même endroit. Il reste toujours un passage de l'autre côté.
function advHerse(s,a,m){const R=ADV.herse,C=cirDe(s)
if(m.temps===ADV.annonce&&m.t<=0){nivChose(s,'pointes',m.ligne,m.priseT,1,-1);son(s,'mine',{});advEtape(m,ADV.frappe,sec(a,R.dure),'')}else if(m.temps===ADV.frappe&&m.t<=0)advEtape(m,ADV.ouvert,sec(a,R.ouvre),'')
else if(m.temps===ADV.ouvert&&m.t<=0)advEtape(m,ADV.roule,advAttend(a,m),'')
else if(m.temps===ADV.roule&&m.t<=0&&!advCalme(s,a)){const w=m.way+30,d=cirDemi(C,Math.round(w/C.pas),0),off=m.sens*Math.max(0,d-R.large),L=s.av.choses.filter((c)=>c.g==='pointes'&&c.pv>0),p=advSur(C,w,off)
if(L.length<R.bandes&&Math.abs(advEcart(C,w,0))>R.ligne&&!L.some((c)=>proche(c.x,c.y,p[0],p[1],R.entre))&&!C.vides.some((v)=>!v.voie&&mod(w,C.total)>v.de-24&&mod(w,C.total)<v.a+24)){m.ligne=r4(mod(w,C.total));m.priseT=r2(off);m.sens=-m.sens
advAnnonce(s,a,m,advRond(p[0],p[1],R.large))}}return advRoule(s,a,m,m.temps===ADV.roule?0:m.priseT*0.5,1)}// Patient : il peint un rond où tu vas passer. Dedans une seconde plus tard, tu roules à 60 % pendant 2 s. Il se pose, et là on le cogne ; en vol, il faut sauter.
function advGuetteur(s,a,m,q,dw){const R=ADV.guetteur,C=cirDe(s)
advCompteurs(m)
if(m.temps===ADV.ouvert){m.air=0;m.vx=0;m.vy=0;m.v=0;if(m.t<=0)advEtape(m,ADV.roule,advAttend(a,m),'');return''}m.air=2
if(m.temps===ADV.annonce&&m.t<=0){m.pris=s.pl.filter((p)=>advDans(m.zone,p)).map((p)=>p.id)
for(const id of m.pris)aveTouche(s,a,id)
advEtape(m,ADV.frappe,sec(a,R.dure),'vise')
son(s,m.pris.length?'menace':'sauf',{})}else if(m.temps===ADV.frappe){for(const id of m.pris){const p=s.pl[id];if(advLa(p))p.frein=Math.min(p.frein,R.ralentit)}if(m.t<=0){m.pris=[];advEtape(m,ADV.ouvert,sec(a,R.ouvre),'pose');return''}}if(q&&m.temps===ADV.roule&&advPeut(s,a,m)&&Math.abs(dw)<34){const p=advSur(C,q.way+q.v*sec(a,R.vise),q.off*0.6);advAnnonce(s,a,m,advRond(p[0],p[1],R.r),'vise',R.vise)}      // 1 s ne suffisait pas : le rond fait 28 px de large
const v=N.V*m.vit,but=m.temps===ADV.roule&&q?borne(dw+12,-v,v):m.temps===ADV.roule?v*0.6:0,off=m.temps===ADV.roule&&q?q.off:m.off
const p=advSur(C,m.way+but,m.off+borne(off-m.off,-R.glisse,R.glisse)),t=cirAu(C,m.way,0)
advPose(C,m,p[0],p[1]);m.h=r4(angle(m.h+borne(angle(Math.atan2(t.ty,t.tx)-m.h),-0.12,0.12)))
return''}// Lente et pleine : elle sème de l'huile. Percée, elle gonfle une seconde, puis souffle tout à 26 px, machines comprises.
function advCiterne(s,a,m){const R=ADV.citerne
if(m.act==='gonfle'){m.zone.x=r2(m.x);m.zone.y=r2(m.y)
if(m.t<=0)return advSouffle(s,a,m)
return advRoule(s,a,m,m.off,0.6)}if(m.t<=0&&!advCalme(s,a)){objPose(s,a,'huile',m,MACHINE);m.t=advAttend(a,m)}return advRoule(s,a,m,0,1)}function advGonfle(s,a,m){m.but=m.coup;advAnnonce(s,a,m,advRond(m.x,m.y,ADV.citerne.souffle),'gonfle')}function advSouffle(s,a,m){const R=ADV.citerne,id=m.coup,touches=s.pl.concat(s.mac).filter((q)=>q!==m&&advLa(q)&&!(q.air>0)&&proche(q.x,q.y,m.x,m.y,R.souffle))
m.coupT=sec(a,ADV.du)
for(const q of touches){const d=Math.sqrt(loin2(q.x,q.y,m.x,m.y))||1
if(q.id>=0){conPousse(q,(q.x-m.x)/d,(q.y-m.y)/d,R.pousse);pieSubit(s,a,q,CHOC.boulet,m.ref,'machine')}else{advTouche(s,a,q,CHOC.mine,m.ref,'boom');conPousse(q,(q.x-m.x)/d,(q.y-m.y)/d,R.pousse)}}fx(s,'onde',m.x,m.y,PERSONNE,R.souffle)
advFini(s,a,m,id)
return'fini'}// Il barre la route, bouclier vers le plus proche ; il pivote moins vite qu'on ne le contourne. Au bout de 40 s le bouclier tombe, sans qu'on ait rien fait.
function advVerrou(s,a,m,q){const R=ADV.verrou,C=cirDe(s),r=cirSitue(C,m.x,m.y,m.way,0),b=cirBord(C,r.i,r.off>0?1:-1,0)
advCompteurs(m)
if(b.eau&&Math.abs(r.off)>b.d){const id=m.coupT>0?m.coup:PERSONNE;conSort(s,a,m);if(id>=0){advFini(s,a,m,id);return'fini'}return''}if(m.garde>0&&s.av.etat==='roule'&&--m.garde===0){son(s,'sauf',{});fx(s,'casse',m.x,m.y,PERSONNE)}let x=m.x,y=m.y
const d=q?Math.sqrt(loin2(q.x,q.y,m.x,m.y)):1e9
if(m.temps===ADV.annonce){if(m.t<=0){advEtape(m,ADV.frappe,sec(a,R.dure),'charge');son(s,'boulet',{})}}else if(m.temps===ADV.frappe){x+=Math.cos(m.h)*R.bond;y+=Math.sin(m.h)*R.bond
if(m.t<=0)advEtape(m,ADV.ouvert,sec(a,R.ouvre),'')}else if(m.temps===ADV.ouvert){if(m.t<=0)advEtape(m,ADV.roule,advAttend(a,m),'')}else{// Revenu à son poste, il se met en travers de qui arrive.
const e=advEcart(C,m.base,m.way),lim=Math.max(0,cirDemi(C,r.i,0)-m.r),off=borne(q&&d<R.voit?q.off:0,-lim,lim),p=advSur(C,m.way+borne(e,-0.6,0.6),m.off+borne(off-m.off,-R.suit,R.suit))
x=p[0];y=p[1]
if(q)m.h=r4(angle(m.h+borne(angle(Math.atan2(q.y-m.y,q.x-m.x)-m.h),-R.tourne,R.tourne)))
if(q&&advPeut(s,a,m)&&d<R.pres&&advFace(m,q)>0.8)advAnnonce(s,a,m,advLigne(m.x,m.y,m.h,R.long,R.large),'vise')}if(!m.act&&!(m.garde>0))m.act='ouvert'// Un bord dur l'arrête ; il ne passe jamais à travers une glissière.
const f=cirSitue(C,x,y,m.way,0),k=cirBord(C,f.i,f.off>0?1:-1,0).d-1
if(Math.abs(f.off)>k){const p=advSur(C,f.way,f.off>0?k:-k);x=p[0];y=p[1]}advPose(C,m,x,y)
return''}// Il conduit comme nous, à la corde. Il lâche son huile dans ta roue, et brûle les caisses que tu lui laisses.
function advCorde(s,m,part){const n=s.corde.length;return n?s.corde[mod(m.i+2,n)]*part:0}function advChasseur(s,a,m){const R=ADV.chasseur,niv=AV.difficulte[a.opt.difficulte||'normale'].chasseur,C=cirDe(s),t=cirAu(C,m.way+18,0),vire=Math.abs(angle(Math.atan2(t.ty,t.tx)-m.rh))>0.3
if(m.temps===ADV.annonce&&m.t<=0){objPose(s,a,'huile',m,MACHINE);advEtape(m,ADV.frappe,sec(a,R.dure),'')}else if(m.temps===ADV.frappe&&m.t<=0)advEtape(m,ADV.ouvert,sec(a,R.ouvre),'')
else if(m.temps===ADV.ouvert&&m.t<=0)advEtape(m,ADV.roule,advAttend(a,m),'')
else if(m.t<=0&&m.temps===ADV.roule&&!advCalme(s,a)){const suit=s.pl.find((q)=>advLa(q)&&advEcart(C,q.way,m.way)<-R.derriere&&advEcart(C,q.way,m.way)>-R.loin&&!advPrisPar(s,m,q.id))
if(suit){m.but=suit.id;const p=advSur(C,m.way+m.v*sec(a,AV.annonce)-OBJET.derriere,advCorde(s,m,IA_NIV[niv].part));advAnnonce(s,a,m,advRond(p[0],p[1],HUILE.r))}}const c=s.caisses.find((o)=>o.t===0&&!(m.air>0)&&proche(o.x,o.y,m.x,m.y,CAISSE.r))
if(c&&!m.ligne){m.ligne=sec(a,4);conTurbo(m,PIECE.brule,3);pieOuvre(s,a,c,PERSONNE);fx(s,'brule',c.x,c.y,PERSONNE)}else if(m.ligne>0)m.ligne--
return advRoule(s,a,m,advCorde(s,m,IA_NIV[niv].part),R.base+R.cran*niv,vire&&niv>2)}// ----- Un pas de toutes -----
const ADV_GESTE={vigile:advVigile,depanneuse:advDepanneuse,belier:advBelier,herse:advHerse,guetteur:advGuetteur,citerne:advCiterne,verrou:advVerrou,chasseur:advChasseur}
function advMachine(s,a,m){const C=cirDe(s)
if(m.coupT>0)m.coupT--
if(m.repit>0)m.repit--
if(m.t>0)m.t--// L'huile d'un joueur qui la fait glisser lui revient : c'est lui qui l'a posée là.
const h=s.sol.find((o)=>o.g==='huile'&&o.de>=0&&proche(o.x,o.y,m.x,m.y,14))
if(h)m.pres=h.de
if(m.huile>0&&m.coupT<=0&&m.pres>=0){m.coup=m.pres;m.coupT=sec(a,ADV.du)}// À l'eau, en toupie ou poussée en l'air : elle perd son geste, comme nous.
if(m.dehors>0||m.tete>0||(m.air>0&&m.sorte!=='guetteur')){if(advAttaque(m)&&m.act!=='gonfle')advEtape(m,ADV.ouvert,sec(a,1),'')
return advRoule(s,a,m,m.off,1)}const la=m.but>=0&&s.pl[m.but]&&advLa(s.pl[m.but])
if(m.temps===ADV.roule&&(!la||(s.pas+m.n*7)%PAS_S===0))m.but=advChoisit(s,a,m)
const q=m.but>=0?s.pl[m.but]:null// D'un saut, ou d'un bond de Vérins, on touche ce qui vole.
if(m.sorte==='guetteur'&&m.temps!==ADV.ouvert){const p=s.pl.find((o)=>o.air>0&&proche(o.x,o.y,m.x,m.y,ADV.guetteur.saut));if(p&&advTouche(s,a,m,CHOC.chute,refDe(p),'saut'))return''}return ADV_GESTE[m.sorte](s,a,m,q,q?advEcart(C,q.way,m.way):0)}// Appelée une fois par pas (90). Le fourgon est mené par 52, les boss par advBossPas ; pendant la préparation et la fête, tout se tait.
function advPas(s,a){if(!s.av||s.av.etat!=='roule'){for(const m of s.mac)advArret(m);return}const L=s.pas%2?s.mac:s.mac.slice().reverse()
for(const m of L.slice())if(ADV_GESTE[m.sorte]&&s.mac.includes(m))advMachine(s,a,m)}function advArret(m){m.vx=r4(m.vx*0.8);m.vy=r4(m.vy*0.8);m.v=r4(m.v*0.8);if(advAttaque(m))advEtape(m,ADV.roule,PAS_S,'')}// ----- Les quatre boss : un compte affiché, deux ou trois phases, une faiblesse par phase -----
// Un point ôté, une fois compté. Changer de phase rend 15 s, pose une pièce par joueur et laisse 2 s pour souffler.
function advPerd(s,a,m,id){if(m.pv<=0)return
const F=BOSS[m.sorte],reste=advRemorques(m)
m.pv--
aveCompte(s,a,id,1)
if(m.sorte==='collecteur'&&advRemorques(m)<reste)advDetache(s,a,m,reste)
if(m.pv<=0){son(s,'boom',{p:id});fx(s,'boom',m.x,m.y,id);advEtape(m,ADV.roule,1,'');orDe(s,a,'boss',id);return}if(m.phase>=F.phases.length||(m.max-m.pv)/m.max<F.phases[m.phase])return
m.phase++;s.av.phaseBoss=m.phase
advEtape(m,m.sorte==='lame'&&m.phase===2?ADV.ouvert:ADV.roule,sec(a,ADV.souffle),'');m.repit=sec(a,ADV.souffle);m.but=PERSONNE;m.but2=PERSONNE
aveGagne(s,a,AV.phase,advPhrase(m))
if(m.sorte==='collecteur'&&m.phase===2){m.vit=ADV.collecteur.course/1.4;const manque=Math.ceil(BOSS.collecteur.garde-s.av.horloge/sec(a,1));if(manque>0)aveGagne(s,a,manque,'')}a.players.forEach((p,k)=>advLaisse(s,a,FAMILLES[(k+m.phase)%FAMILLES.length],m.way+40+k*14,k%2?5:-5))}// 14 signes au plus : l'annonce au centre (a.announce, par aveGagne).
const ADV_PHRASES={huissier:['DEUX CROCHETS'],broyeuse:['TAPIS INVERSÉ'],lame:['ELLE FRAPPE','DEMI-TOUR'],collecteur:['IL VA PILER','IL EST SEUL']}
const advPhrase=(m)=>ADV_PHRASES[m.sorte][m.phase-1]||''
const advSort2=(a,m,v)=>sec(a,v/AV.difficulte[a.opt.difficulte||'normale'].cadence)// L'HUISSIER. Un crochet, puis deux ; pendant qu'il tire, ses flancs comptent double. On se libère en dérapant, ou un allié cogne le câble.
function advHuissier(s,a,m){const R=ADV.huissier,F=BOSS.huissier,q=m.but>=0?s.pl[m.but]:null,r=m.but2>=0?s.pl[m.but2]:null
if(m.huile>0&&m.temps===ADV.roule)advEtape(m,ADV.ouvert,sec(a,R.travers),'')
if(m.temps===ADV.roule&&m.t<=0&&!advCalme(s,a)){const C=cirDe(s),t=sec(a,AV.annonce),o=advSur(C,m.way+N.V*m.vit*t,m.off),sera=s.pl.map((p)=>advPrevu(C,p,t))
const pres=s.pl.filter((p)=>advLa(p)&&proche(sera[p.id][0],sera[p.id][1],o[0],o[1],F.crochet)).sort((u,v)=>(advActif(s,a,v.id)?1:0)-(advActif(s,a,u.id)?1:0)||loin2(u.x,u.y,m.x,m.y)-loin2(v.x,v.y,m.x,m.y))
if(pres.length){const l=(p)=>advLigne(o[0],o[1],Math.atan2(sera[p.id][1]-o[1],sera[p.id][0]-o[0]),F.crochet,R.large)
m.but=pres[0].id;m.but2=m.phase>0&&pres.length>1?pres[1].id:PERSONNE
advAnnonce(s,a,m,l(pres[0]));if(m.but2>=0)m.zone2=l(pres[1])}}else if(m.temps===ADV.annonce&&m.t<=0){const prend=(z,sauf)=>{const p=s.pl.filter((o)=>o.id!==sauf&&advDans(z,o)).sort((u,v)=>loin2(u.x,u.y,m.x,m.y)-loin2(v.x,v.y,m.x,m.y))[0];if(!p)return PERSONNE;son(s,'accroche',{p:p.id});lecDis(s,a,p.id,'saisi');return p.id}
m.but=prend(m.zone,PERSONNE);m.but2=m.zone2?prend(m.zone2,m.but):PERSONNE
advEtape(m,ADV.ouvert,sec(a,m.but>=0||m.but2>=0?R.tire:R.rate),'cable')}else if(m.temps===ADV.ouvert){if(m.act==='cable'){if(q&&advTient(s,a,m,q))m.but=PERSONNE
if(r&&advTient(s,a,m,r))m.but2=PERSONNE
if(m.but<0&&m.but2<0){m.act='';m.t=Math.min(m.t,sec(a,R.rate))}}if(m.t<=0){m.but=PERSONNE;m.but2=PERSONNE;advEtape(m,ADV.roule,advSort2(a,m,m.phase>0&&s.av.gens===1?R.seul:F.relance),'')}}// Il tient un bord, puis l'autre : deux engins passent toujours de l'autre côté.
const cote=Math.floor(s.pas/sec(a,9))%2?1:-1
advRoule(s,a,m,cote*R.cote,m.temps===ADV.ouvert?0.5:1)}// Un engin au bout du câble. Rend vrai quand il est libre, ou quand il est arrivé au plateau.
function advTient(s,a,m,q){const R=ADV.huissier
if(!advLa(q))return true
const libre=q.der>=R.derape,ami=s.pl.find((p)=>p!==q&&advLa(p)&&!(p.air>0)&&advActif(s,a,p.id)&&advFil(m,q,p)<R.cable)
if(libre||ami){son(s,'sauf',{p:q.id});fx(s,'casse',q.x,q.y,ami?ami.id:q.id);return true}q.frein=Math.min(q.frein,R.retient)
if(m.t>0)return false
pieSubit(s,a,q,CHOC.mine,m.ref,'machine')
return true}// Distance d'un engin au câble, hors de ses deux bouts : passer à côté du boss ou de l'ami ne coupe rien.
function advFil(m,q,p){const dx=q.x-m.x,dy=q.y-m.y,l=dx*dx+dy*dy,f=l>0?((p.x-m.x)*dx+(p.y-m.y)*dy)/l:0
return f<0.2||f>0.85?1e9:Math.sqrt(loin2(p.x,p.y,m.x+dx*f,m.y+dy*f))}// LA BROYEUSE. Fixe, au bord de la route, un tapis en travers. Aucun choc ne l'entame : elle avale ce qu'on pousse, et ce qu'on attire.
function advPoseBroyeuse(C,m){// Une droite, sans eau ni roc devant, et la place la plus dégagée de l'autre côté : elle ne mord jamais sur la route d'à côté.
let best=-1e9,w=m.way,off=cirDemi(C,m.i,0)+ADV.broyeuse.bouche-3
for(let i=0;i<C.n;i++){const x=i*C.pas,p=C.pts[i],u=cirAu(C,x-22,0),v=cirAu(C,x+22,0),vire=Math.abs(u.tx*v.ty-u.ty*v.tx),loin=Math.abs(advEcart(C,x,0))
if(vire>0.45||loin<50)continue
const caisses=C.rangs.some((r)=>Math.abs(advEcart(C,x,r.way))<20)?12:0
for(const c of[1,-1])for(let e=13;e<=16;e++){const o=c*(C.demi[i]+e),q=advSur(C,x,o)
if(cirBord(C,i,c,0).eau||q[0]<CADRE.x+12||q[0]>CADRE.x+CADRE.l-12||q[1]<CADRE.y+14||q[1]>CADRE.y+CADRE.h-8)continue// Un roc sur le tapis arrêterait les épaves.
const nx=-p.ty*-c,ny=p.tx*-c
if(C.rocs.some((r)=>{const dx=r.x-q[0],dy=r.y-q[1],u=dx*nx+dy*ny;return u>0&&u<ADV.broyeuse.long+r.r&&Math.abs(dx*ny-dy*nx)<ADV.broyeuse.large+r.r}))continue
let libre=24
for(let k=0;k<C.n;k+=2)libre=Math.min(libre,Math.sqrt(loin2(q[0],q[1],C.pts[k].x,C.pts[k].y))-C.demi[k])
const note=Math.min(libre,19)*4+e-vire*10-caisses-Math.abs(advEcart(C,x,m.way))*0.02
if(note>best){best=note;w=x;off=o}}}const i=mod(Math.round(w/C.pas),C.n),c=off>0?1:-1,q=advSur(C,w,off),t=cirAu(C,w,0)
Object.assign(m,{x:r4(q[0]),y:r4(q[1]),way:r4(w),off:r4(off),i,h:r4(Math.atan2(-t.tx*c,t.ty*c)),base:r4(w),sens:0,garde:0})}// Où l'on est sur le tapis : u px devant sa bouche, v en travers. Le tapis dessiné (86) part d'elle sur 58 px, 26 de large.
function advTapis(m,q){const c=Math.cos(m.h),n=Math.sin(m.h),dx=q.x-m.x,dy=q.y-m.y;return{u:dx*c+dy*n,v:Math.abs(dy*c-dx*n)}}function advBroyeuse(s,a,m){const R=ADV.broyeuse,F=BOSS.broyeuse,C=cirDe(s),actifs=s.pl.filter((q)=>advActif(s,a,q.id)&&advLa(q))// Le tapis. Phase 1 : vers elle 6 s, arrêté 4. Phase 2 : il change de sens toutes les 8 s, à l'arrêt 1,5 s avant, flèches retournées.
if(m.t<=0){if(m.phase===0){m.sens=m.sens?0:1;m.t=sec(a,m.sens?R.marche:R.arret)}else if(m.sens){m.ligne=-m.sens;m.sens=0;m.t=sec(a,R.prevenir);son(s,'alarme',{})}else{m.sens=m.ligne||1;m.t=sec(a,F.change-R.prevenir)}}m.temps=ADV.roule;m.act='';m.garde++
const tire=(q,k)=>{const p=advTapis(m,q);if(p.u<0||p.u>R.long||p.v>R.large)return false;q.x=r4(q.x-Math.cos(m.h)*F.tapis*k*m.sens);q.y=r4(q.y-Math.sin(m.h)*F.tapis*k*m.sens);return p.u<R.bouche}
for(const q of s.pl){if(!advLa(q)||q.air>0)continue
const mange=tire(q,1);cirSuit(C,q)
if(!mange)continue
pieSubit(s,a,q,CHOC.mine,m.ref,'machine');aveTouche(s,a,q.id);conSort(s,a,q)
if(m.retenu<=0&&s.mac.length<AV.foule[borne(s.av.gens,1,8)]){m.retenu=sec(a,R.recrache);advNe(s,a,'belier',m.way+50,q.id)}}if(m.retenu>0)m.retenu--// Les machines : poussées, attirées, peu importe comment ; il faut seulement que quelqu'un joue.
for(const o of s.mac.slice()){if(o===m||!advLa(o)||o.air>0)continue
const mange=tire(o,1)
if(!mange||!actifs.length)continue
const id=o.coupT>0?o.coup:o.but
if(id<0||!advActif(s,a,id))continue
s.mac=s.mac.filter((e)=>e!==o);nivTombe(s,a,o,PERSONNE)
advAvale(s,a,m,id,o.sorte==='belier'?2:1,o)}// Il reste toujours de quoi la nourrir à portée d'un élan : des épaves, avant son tapis.
const pres=(c)=>{const d=advEcart(C,m.way,c.way);return c.g==='epave'&&c.pv>0&&d>0&&d<R.avant[1]+15}
if(++m.vit>sec(a,R.seme)/borne(s.av.gens,1,8)&&s.av.choses.filter(pres).length<R.tas+s.av.gens/2){m.vit=0;const w=mod(m.way-R.avant[0]-a.rand()*(R.avant[1]-R.avant[0]),C.total)
if(nivSec(C,...advSur(C,w,0),12))nivChose(s,'epave',w,(m.off>0?1:-1)*a.rand()*9,1,0)}// Une épave tapée glisse sur sa lancée jusqu'au tapis : rond contre rond, la pousser sans la perdre demandait dix tours.
// Il faut l'avoir tapée, ou travailler à côté : sinon une équipe immobile gagnerait.
for(const c of s.av.choses){if(c.g!=='epave'||c.pv<=0)continue
if(c.t>0&&c.de>=0&&advActif(s,a,c.de)){const d=advEcart(C,m.way,c.way)
if(d>0&&d<R.portee){const w=mod(c.way+Math.min(R.glisse,d),C.total),off=c.off+borne((m.off>0?6:-6)-c.off,-0.15,0.15),u=advSur(C,w,off);if(nivSec(C,u[0],u[1],6))Object.assign(c,{way:r2(w),off:r2(off),x:r2(u[0]),y:r2(u[1])})}}const lance=c.de>=0&&advActif(s,a,c.de)
const q=actifs.slice().sort((u,v)=>loin2(u.x,u.y,c.x,c.y)-loin2(v.x,v.y,c.x,c.y))[0]
if(q&&(lance||proche(q.x,q.y,c.x,c.y,R.aide))&&tire(c,R.epave)){c.pv=0;advAvale(s,a,m,lance?c.de:q.id,1,c)}}// Elle s'étouffe seule après 40 s sans rien avaler (Z79) : une équipe qui joue avance toujours.
if(m.garde>sec(a,R.etouffe)&&actifs.length)advAvale(s,a,m,actifs[0].id,1,m)}function advAvale(s,a,m,id,n,o){m.garde=0;son(s,'boom',{p:id});fx(s,'choc',o.x,o.y,id,1.5);for(let k=0;k<n;k++)advPerd(s,a,m,id)}// LA LAME. Large comme un côté de la route, elle ne regarde que le camion. De face on ne lui fait rien, mais on la retient : 30 % de moins pendant 2 s.
function advLame(s,a,m){const R=ADV.lame,F=BOSS.lame,C=cirDe(s),c=s.av.camions[0]
if(m.retenu>0)m.retenu--
if(m.phase===2)return advContre(s,a,m)
const cote=Math.floor(s.pas/sec(a,11))%2?1:-1,d=c?advEcart(C,c.way,m.way):1e9// Elle rattrape le camion : 4 s de moins, puis elle recule le temps qu'il reparte. Jamais deux fois sans qu'on ait pu la retenir.
if(m.temps===ADV.roule&&d>0&&d<R.serre&&!advCalme(s,a)){aveTouche(s,a,PERSONNE);fx(s,'choc',c.x,c.y,PERSONNE,1.2);m.ligne=Math.round(F.recul/(F.v*N.V))+sec(a,R.arret)}if(m.temps===ADV.annonce){advCompteurs(m);m.vx=0;m.vy=0;m.v=0
if(m.t>0)return
for(const q of s.pl)if(advDans(m.zone,q)){conPousse(q,Math.cos(m.zone.h),Math.sin(m.zone.h),1.2);pieSubit(s,a,q,CHOC.boulet,m.ref,'machine')}fx(s,'onde',m.x+Math.cos(m.h)*24,m.y+Math.sin(m.h)*24,PERSONNE,16);son(s,'boulet',{})
advEtape(m,ADV.ouvert,sec(a,R.ouvre),'')
return}if(m.temps===ADV.ouvert){if(m.t<=0)advEtape(m,ADV.roule,advSort2(a,m,R.onde),'')}else if(m.phase===1&&m.t<=0&&!advCalme(s,a)){// L'onde part tout droit devant : se ranger derrière elle, ou sauter.
advAnnonce(s,a,m,advLigne(m.x,m.y,m.h,F.onde,14),'leve',R.leve)
return}if(m.ligne>0){m.ligne--;advRoule(s,a,m,m.off,0.05);return}// Loin derrière, elle force l'allure ; tout près, elle garde la sienne : le camion la voit toujours venir.
advRoule(s,a,m,cote*R.cote,(d>90?1.3:1)*(m.retenu>0?R.retient:1)*(m.temps===ADV.ouvert?0.4:1))}// Troisième phase : à contresens, d'un seul côté, sa marque peinte devant elle. L'autre moitié de la route est toujours libre.
function advContre(s,a,m){const R=ADV.lame,C=cirDe(s),v=BOSS.lame.v*N.V*R.contre*(m.retenu>0?R.retient:1)*(m.temps===ADV.ouvert?0:1)
advCompteurs(m)// Quelqu'un pris entre elle et le bord : au bout d'une seconde elle l'écarte de la route, il revient aussitôt.
// NOTE 2026-12 : elle et quatre engins sont restés bloqués l'un par l'autre plus d'une minute ; ni elle ni eux ne pouvaient céder.
m.ligne=m.temps===ADV.roule&&m.v<0.15?m.ligne%PAS_S+1:0
if(m.ligne===PAS_S)for(const q of s.pl)if(advLa(q)&&!(q.air>0)&&proche(q.x,q.y,m.x,m.y,BOSS.lame.r+ENGIN.r+6)){aveTouche(s,a,q.id);conSort(s,a,q)}const cote=m.sens>=0?1:-1,t=cirAu(C,m.way,0),h=Math.atan2(-t.ty,-t.tx),p=advSur(C,m.way-v,m.off+borne(cote*R.cote-m.off,-0.3,0.3))
advPose(C,m,p[0],p[1])
m.h=r4(angle(m.h+borne(angle(h-m.h),-0.09,0.09)))
if(m.temps===ADV.ouvert&&m.t<=0){m.sens=m.off>=0?1:-1;advEtape(m,ADV.roule,1,'charge');son(s,'menace',{})}if(m.temps===ADV.roule)m.zone=advLigne(m.x+Math.cos(m.h)*R.r,m.y+Math.sin(m.h)*R.r,m.h,22,R.r)}// LE COLLECTEUR. Un tracteur, quatre remorques à 24 px. Chaque remorque perdue devient un tremplin ; puis le tracteur, seul, fait la course.
function advRemorques(m){return m.sorte==='collecteur'?borne(Math.ceil((BOSS.collecteur.pc*m.pv/m.max-7)/5-1e-9),0,4):0}function advRemorque(C,m,k){const p=cirAu(C,m.way-ADV.collecteur.pas*k,0);return{x:p.x,y:p.y,tx:p.tx,ty:p.ty,way:m.way-ADV.collecteur.pas*k}}function advDetache(s,a,m,k){const C=cirDe(s),w=advRemorque(C,m,k).way,d=cirDemi(C,Math.round(w/C.pas),0)
nivChose(s,'tremplin',mod(w,C.total),(k%2?1:-1)*Math.min(ADV.collecteur.cote,Math.max(0,d-6)),1,-1)
son(s,'relance',{})}function advCollecteur(s,a,m){const R=ADV.collecteur,C=cirDe(s),n=advRemorques(m)// Ses remorques, engin par engin : on est repoussé, et un choc fort compte. Pendant un coup de frein, coller coûte.
for(let k=1;k<=n;k++){const o=advRemorque(C,m,k)
for(const q of s.pl){const r=R.r+ENGIN.r
if(!advLa(q)||q.air>0||!proche(q.x,q.y,o.x,o.y,r))continue
const dx=q.x-o.x,dy=q.y-o.y,d=Math.sqrt(dx*dx+dy*dy)||1,nx=dx/d,ny=dy/d,force=-((q.vx-o.tx*m.v)*nx+(q.vy-o.ty*m.v)*ny)
q.x=r4(q.x+nx*(r-d));q.y=r4(q.y+ny*(r-d));cirSuit(C,q)
if(force<=0)continue
conPousse(q,nx,ny,force*(1+CHOC.rebond))
if(m.temps===ADV.frappe&&nx*o.tx+ny*o.ty<-0.5)pieSubit(s,a,q,CHOC.mine,m.ref,'machine')
else if(force>=R.force)advTouche(s,a,m,Math.max(force,CHOC.fort),refDe(q),'attache')     // une attache cède à une bonne poussée : elle roule presque aussi vite que nous
if(m.pv<=0)return}}for(const c of s.av.choses)if(c.g==='tremplin'&&c.pv>0)for(const q of s.pl)if(advLa(q)&&!(q.air>0)&&q.v>=SAUTE.min&&proche(q.x,q.y,c.x,c.y,R.monte)){conSaute(q,0);son(s,'saut',{p:q.id})}const pret=m.temps===ADV.roule&&m.t<=0&&!advCalme(s,a)
if(m.phase<2){if(m.temps===ADV.ouvert){if(m.t<=0)advEtape(m,ADV.roule,advSort2(a,m,m.phase?R.attend:R.pose),'')}else if(m.phase===0&&pret){advPointes(s,a,m,C,n);m.t=advSort2(a,m,R.pose)}// Feux stop une seconde, puis il pile : ses propres Chasseurs s'y écrasent aussi. Ensuite, tout le train est à découvert.
else if(m.phase===1&&pret){m.but=PERSONNE;advAnnonce(s,a,m,null,'freine')}else if(m.temps===ADV.annonce&&m.t<=0)advEtape(m,ADV.frappe,sec(a,R.dure),'freine')
else if(m.temps===ADV.frappe&&m.t<=0)advEtape(m,ADV.ouvert,sec(a,R.ouvre),'')
advRoule(s,a,m,0,m.temps===ADV.frappe?R.freine:m.temps===ADV.ouvert?0.7:1)
return}// Seul, il file à la corde, huile derrière lui ; et son moteur cale, toutes les 6 s : c'est là qu'on le prend.
if(m.temps===ADV.annonce&&m.t<=0){objPose(s,a,'huile',m,MACHINE);advEtape(m,ADV.ouvert,sec(a,R.ouvre),'')}else if(m.temps===ADV.ouvert&&m.t<=0)advEtape(m,ADV.roule,advSort2(a,m,R.attend),'')
else if(pret){const p=advSur(C,m.way+m.v*sec(a,AV.annonce)-OBJET.derriere,m.off);m.but=PERSONNE;advAnnonce(s,a,m,advRond(p[0],p[1],HUILE.r))}advRoule(s,a,m,advCorde(s,m,0.9),m.temps===ADV.ouvert?R.cale:1)}// Des pointes sous la dernière remorque, d'un bord puis de l'autre ; cinq au plus, le passage reste de l'autre côté.
function advPointes(s,a,m,C,n){const H=ADV.herse,L=s.av.choses.filter((c)=>c.g==='pointes'&&c.pv>0),w=m.way-ADV.collecteur.pas*(n+1),d=cirDemi(C,Math.round(w/C.pas),0),off=m.sens*Math.max(0,d-H.large),p=advSur(C,w,off)
if(L.length>=H.bandes||Math.abs(advEcart(C,w,0))<H.ligne||L.some((c)=>proche(c.x,c.y,p[0],p[1],H.entre)))return
nivChose(s,'pointes',mod(w,C.total),off,1,-1);m.sens=-m.sens||1;son(s,'mine',{})}const ADV_BOSS_PAS={huissier:advHuissier,broyeuse:advBroyeuse,lame:advLame,collecteur:advCollecteur}// Appelée une fois par pas par 52, dans un contrat de boss.
function advBossPas(s,a){const m=s.mac.find(advBoss)
if(!m||!s.av||s.av.etat!=='roule'||m.pv<=0)return
if(m.coupT>0)m.coupT--
if(m.repit>0)m.repit--
if(m.t>0)m.t--// NOTE 2026-12 : poussé au bord de l'eau, l'Huissier y retombait à chaque pas : arrêté, jamais touchable, le contrat ne pouvait plus se finir.
if(m.dehors>0&&m.sorte!=='broyeuse'){const C=cirDe(s),d=Math.max(0,cirDemi(C,m.i,0)-m.r-2),p=advSur(C,m.way,borne(m.off,-d,d)),u=cirAu(C,m.way,0);advPose(C,m,p[0],p[1]);m.vx=r4(u.tx*N.V*0.4);m.vy=r4(u.ty*N.V*0.4);m.v=r4(N.V*0.4)}m.dehors=0;m.tete=0;m.trou=0                       // ni l'eau, ni une mine, ni un trou ne prennent un boss : l'huile, si
ADV_BOSS_PAS[m.sorte](s,a,m)}// La fin (CONTRAT §4.8, §9 ; SPEC §57) : un seul classement, celui de la ligne, puis titres, bilan, or et règlement. Le podium, les paris et les
// grades lisent a.standings, dite une fois. Rien d'autre que la ligne ne change une place : ni pièces, ni chocs, ni or, ni siège.
const FIN_COUP=1000                                                 // au tracé, px de chemin au-delà de la ligne qui tiennent dans une heure
const FIN_REPLI='RIEN À DÉCLARER'// Les mots de TITRES (00), par compte ; leurs définitions sont dans howto.titles (90), écrites pareil, accents compris.
const FIN_TITRES={sursis:'SURSIS',coupes:'COURT-CIRCUIT',reprises:'FERRAILLEUR',derapages:'TOUT EN TRAVERS',huiles:'PÉTROLIER',chocs:'CONSTAT AMIABLE',mines:'DÉMINEUR',bains:'PIED MARIN',devine:'VOYANT',cordes:'À LA CORDE',}
const FIN_ENSEMBLE=['coupes','derapages','huiles','bains','cordes']   // ceux qui ont un sens quand on roule tous ensemble
const finFaits=()=>({tours:0,pris:0,pieces:0,perdues:0,reprises:0,derapages:0,turbos:0,coupes:0,chocs:0,forts:0,huiles:0,mines:0,boulets:0,grappins:0,bains:0,cordes:0,sursis:0,devine:0,livres:0,coups:0,mene:0,meilleur:0,or:0,place:0,})// ----- Le classement -----
// L'heure d'une arrivée. En direct, le pas. Au tracé, le coup et sa part : qui finit plus loin derrière la ligne l'a passée plus tôt.
const finHeure=(s,C,q)=>(s.tours?r4(s.tt.coup+1-borne(q.way-s.nt*C.total,1,FIN_COUP-1)/FIN_COUP):s.pas)// Quatre groupes, jamais mêlés : arrivés, encore en route, sortis, partis pour de bon (le noyau range ces derniers entre eux).
const finClasse=(a,q)=>(q.arrive>0?3:q.saute>0?1:a.isOut(q.id)?0:2)// L'ordre strict : négatif si p est devant q.
function finOrdre(s,a,p,q){const c=finClasse(a,p),d=finClasse(a,q)
return c!==d?d-c:c===3?p.arrive-q.arrive:c===2?q.way-p.way:c===1?q.saute-p.saute:0}// Le même, à la tolérance près : 0 quand l'œil ne départage pas. Deux pas en direct, un quart de case au tracé.
function finPasse(s,a,p,q){const d=finOrdre(s,a,p,q),c=finClasse(a,p)
if(c!==finClasse(a,q)||c<2)return d
if(c===2)return Math.abs(d)<=(s.tours?TT.case/4:COURSE.exaequo*N.V)?0:d
if(s.tours)return Math.floor(p.arrive)===Math.floor(q.arrive)&&Math.abs(d)<=TT.case/4/FIN_COUP+1e-6?0:d
return Math.abs(d)<=COURSE.exaequo?0:d}// Chacun à son rang, les ex aequo ensemble. On se compare au premier du groupe, jamais au voisin : huit engins à deux pas l'un de l'autre ne sont pas
// tous premiers. `net` : sans tolérance, seule une égalité exacte fait une même place.
function finRang(s,a,de,net){const l=(de||s.pl).slice().sort((p,q)=>finOrdre(s,a,p,q)),r=[]
for(const q of l){const g=r[r.length-1]
if(g&&(net?finOrdre:finPasse)(s,a,s.pl[g[0]],q)===0)g.push(q.id)
else r.push([q.id])}return r}
/*
	* Parti pour de bon, une IA à sa place : sa voiture roule et garde son rang sur la route, mais il finit derrière ceux qui restent, le premier parti
	* dernier (D-465). NOTE 2026-12-30 : le noyau seul le savait ; quand elle passait la première, la couronne, la fiche, le ralenti et « Gagné de »
	* parlaient d'elle pendant que le titre nommait un autre. s.partis : -1 une personne tient la place, sinon le pas de son départ. En équipes, elle compte.
	*/
function finPartis(s,a){if(finCamps(a))return
for(const p of a.players)if(!p.bot)s.partis[p.id]=-1;else if(s.partis[p.id]<0&&s.pl[p.id].saute===0)s.partis[p.id]=s.pas}const finParti=(s,q)=>s.partis[q.id]>0// NOTE 2026-12-30 : toutes les personnes sorties, « Explose » s'arrête aussitôt, et deux IA côte à côte finissaient premières ensemble alors que « le seul
// qui reste gagne ». Leur rang sur la piste les départage. Entre machines seulement : aucune place d'une personne, donc ni or, ni pari, ni grade, n'en bouge.
const finMachines=(s,a)=>batSaute(s,a)&&!finCamps(a)&&s.pl.every((q)=>finClasse(a,q)!==2||a.players[q.id].bot)
function finVrais(s,a){const r=finRang(s,a,s.pl.filter((q)=>!finParti(s,q)),finMachines(s,a)),l=s.pl.filter((q)=>finParti(s,q)).sort((p,q)=>s.partis[q.id]-s.partis[p.id])
l.forEach((q,k)=>{if(k>0&&s.partis[l[k-1].id]===s.partis[q.id])r[r.length-1].push(q.id);else r.push([q.id])})
return r}
/*
	* Par équipes, la première qui rentre la moitié de la plus petite : la même voiture compte des deux côtés, donc 1 contre 3 reste juste. Une place
	* partie sans remplaçant n'est plus attendue. En élimination, une seule voiture suffit, il n'en reste pas plus.
	*/
const finEquipes=(s,a)=>[0,1].map((c)=>s.pl.filter((q)=>a.side(q.id)===c&&finClasse(a,q)>0).sort((p,q)=>finOrdre(s,a,p,q)))
const finBesoin=(s,a)=>(batSaute(s,a)?1:EQUIPE[Math.max(1,Math.min(...finEquipes(s,a).map((l)=>l.length)))])
const finCamps=(a)=>a.side(a.players[0])>=0
function finGagne(s,a){                                             // -1 l'équipe 0, 1 l'équipe 1, 0 égalité
// Une équipe où il n'y a plus personne, pas même une IA, ne gagne pas, même une voiture rentrée.
const la=[0,1].map((c)=>s.pl.some((q)=>a.side(q.id)===c&&!batParti(s,a,q)))
if(la[0]!==la[1])return la[0]?-1:1
const k=finBesoin(s,a)-1,[u,v]=finEquipes(s,a)
if(!u[k]||!v[k])return u[k]?-1:v[k]?1:0
return finPasse(s,a,u[k],v[k])}function finPlaces(s,a){if(!finCamps(a))return finVrais(s,a)
const g=finGagne(s,a),l=[0,1].map((c)=>finRang(s,a).flat().filter((id)=>a.side(id)===c))
return g===0?[l[0].concat(l[1])]:g<0?l:[l[1],l[0]]}// Les voitures qui font le résultat : les premières arrivées, ou celle qui remplit le compte de son équipe. 40 y marque le ralenti.
function finDecisif(s,a){if(!finCamps(a))return finVrais(s,a)[0]
const g=finGagne(s,a),k=finBesoin(s,a)-1
return finEquipes(s,a).filter((l,c)=>l[k]&&(g===0||c===(g<0?0:1))).map((l)=>l[k].id)}// ----- Titres et bilan -----
/*
	* Un porteur par titre, un titre par joueur, du plus rare au plus courant. « Le plus » reste vrai : un titre va au plus grand compte, ou ne sort
	* pas. À compte égal, à qui n'en a pas encore, puis à qui finit le plus loin ; jamais au siège (ensemble, une main qui tourne).
	*/
function giveTitles(s,a){const l=s.pl.slice().sort((p,q)=>(s.ensemble?(p.id+s.pas)%s.pl.length-(q.id+s.pas)%s.pl.length:finOrdre(s,a,q,p))),donne=a.players.map(()=>FIN_REPLI)
for(const[cle,seuil]of TITRES){if(s.ensemble&&!FIN_ENSEMBLE.includes(cle))continue
const max=Math.max(...s.faits.map((f)=>f[cle]))
const q=max>=seuil?l.find((o)=>s.faits[o.id][cle]===max&&donne[o.id]===FIN_REPLI):null
if(q)donne[q.id]=FIN_TITRES[cle]}for(const p of a.players)a.award(p,donne[p.id])}// Des pas en secondes de montre, une décimale, à la française : le moteur de langues la réécrit (LG8).
const finSec=(a,pas)=>(pas*100/a.realSeconds(100)).toFixed(1).replace('.',',')
/*
	* Le record d'un circuit, en pas, dans la sauvegarde : { piste: { anneau: 330 } }. Il ne bouge qu'à armes égales, engin nu au départ et vitesse
	* « Normale » au moins : plus lent, on a plus de temps pour tout.
	*/
const finRecords=(a,p)=>{const v=(a.save(p)||{}).piste;return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}
const finVrai=(s,a,p)=>!s.tours&&!s.ensemble&&(a.opt.rapidite||3)>=3&&s.pl[p.id].meilleur>0&&FAMILLES.every((f)=>!s.pl[p.id].usine[f])
const finBat=(s,a,p)=>{const v=finRecords(a,p)[s.cir.cle];return finVrai(s,a,p)&&Number.isInteger(v)&&s.pl[p.id].meilleur<v}// Les parties finies : 78 y lit s'il faut encore donner des conseils.
const finParties=(a,p)=>{const n=(a.save(p)||{}).parties;return(Number.isInteger(n)&&n>0?n:0)+1}
function finNotes(s,a,p){const f=s.faits[p.id],t=s.pl[p.id].meilleur,notes=[]
if(s.ensemble){if(f.livres>0)notes.push('Gestes utiles : '+Math.min(99,f.livres))}else if(t>0)notes.push(s.tours?'Meilleur tour : '+t+' coups':(finBat(s,a,p)?'Record battu : ':'Meilleur tour : ')+finSec(a,t)+' s')
notes.push('Pièces '+Math.min(99,f.pieces)+', perdues '+Math.min(99,f.perdues))
return notes}// La ligne commune dit de combien : c'est ce qu'on se répète avant de relancer.
function finLigne(s,a){const r=finVrais(s,a),u=s.pl[r[0][0]],v=r[1]&&!finParti(s,s.pl[r[1][0]])&&s.pl[r[1][0]]
if(finCamps(a)||u.arrive===0)return''
if(r[0].length>1)return'Photo finish'
if(!v||v.arrive===0)return''
if(!s.tours)return'Gagné de '+finSec(a,v.arrive-u.arrive)+' s'
const n=Math.floor(v.arrive)-Math.floor(u.arrive)
return n<1?'Gagné dans le même coup':n<2?"Gagné d'un coup":'Gagné de '+n+' coups'}function finBilan(s,a){for(const p of a.players)a.bilan(p,{notes:finNotes(s,a,p)})
const line=s.ensemble?'':finLigne(s,a)
if(line)a.bilan(null,{line})}// ----- L'or -----
// La seule porte de l'or. Affronté, celui d'une IA disparaît ; ensemble, il va à une personne, chacune son tour : le noyau choisit, et l'éclat
// part de l'engin qui le reçoit. Sans place connue (une machine perdue seule), une main qui tourne.
function orDe(s,a,source,id){if(!a.goldDrop(source))return false
const p=a.players[id>=0?id:s.num%a.players.length],qui=a.coinFor(p).id,q=s.pl[qui]
if(!a.coin(p))return false
fait(s,qui,'or')
fx(s,'or',q.x,q.y,qui)
son(s,'coin',{p:qui})
return true}// ----- Finir -----
// Aucune partie ne finit avant 5 secondes de montre (D3) : les pas qui manquent encore, avec une petite marge.
const early=(a)=>a.realSeconds(5.1)-Math.round(a.t*60)
const timeUp=(a)=>a.timeLeft<a.realSeconds(SCENE.gagne)/60+0.1// Temps 1 : la course est jouée. Les places, les titres, puis la scène. Rien n'est encore payé.
function finish(s,a){if(s.scene>0||s.done)return
let l,places// Parti pendant le 3, 2, 1, personne n'a jamais tenu sa place sous nos yeux : seul le noyau sait qu'il finit dernier. On relit donc ses gagnants.
for(let tours=0;tours<=a.players.length;tours++){l=finPlaces(s,a)
places=a.players.map(()=>l.length)
let n=1
for(const g of l){for(const id of g)places[id]=n;n+=g.length}if(finCamps(a))l.forEach((g,k)=>{for(const id of g)places[id]=k+1})
a.standings(places)
const tete=a.winners().map((p)=>p.id)
const neufs=finCamps(a)?[]:l[0].filter((id)=>!tete.includes(id)&&!finParti(s,s.pl[id]))
if(!neufs.length)break
for(const id of neufs)s.partis[id]=1}// Celui que le ralenti devait montrer est parti depuis : on revoit celui qui gagne.
if(s.vedette>=0&&!finCamps(a)&&!l[0].includes(s.vedette)&&s.pl[l[0][0]].arrive>0&&s.pl.every((q)=>q.saute===0))a.highlight({who:l[0][0],by:null,label:'Arrivée'})// Personne à l'arrivée, personne n'a sauté : la fin au temps se revoit sur celui qui menait.
if(s.pl.every((q)=>q.saute===0&&(q.arrive===0||finParti(s,q))))a.highlight({who:finDecisif(s,a)[0],by:null,label:'Temps écoulé'})
const rang=finVrais(s,a)
let k=1
for(const g of rang){for(const id of g)s.pl[id].place=k;k+=g.length}places.forEach((v,id)=>{s.faits[id].place=v})
s.ordre=rang.flat()
s.minuterie=-1
s.saut.t=-1
giveTitles(s,a)
s.scene=Math.max(a.realSeconds(SCENE.gagne),early(a))}// Ce que la page du compte montre (« Meilleur contrat », W26), écrit par les trois modes : une sauvegarde née d'une course l'oubliait.
//   `contrats` garde un cran de plus une fois l'aventure finie, le compte s'arrête au vingt-quatrième.
const finMeilleur=(c)=>Math.min(24,Math.max(0,...Object.values(c).filter((v)=>Number.isInteger(v))))// Temps 2 : la scène finie, un appel règle tout, un autre clôt.
function ending(s,a){if(s.done||--s.scene>0)return
s.scene=1                                                         // le noyau peut rappeler update : la porte reste fermée
s.done=true
finBilan(s,a)
a.settle(null,(p)=>{const l=finRecords(a,p),v=l[s.cir.cle],t=s.pl[p.id].meilleur
return{parties:finParties(a,p),record:finMeilleur(aveSauves(a,p.id)),piste:Object.assign({},l,finVrai(s,a,p)&&!(Number.isInteger(v)&&v<=t)?{[s.cir.cle]:t}:{})}})
a.end()}// Ensemble : ni place, ni pari, ni grade. Un départ plus loin ou au ralenti ne bouge pas la progression : aveSauve (50) en juge, le bilan le dit.
function closeGroup(s,a,gagne){if(s.done||early(a)>0)return                                  // trop tôt (D3) : 50 le redemande au pas suivant
s.done=true
giveTitles(s,a)
finBilan(s,a)
a.bilan(null,{line:gagne&&a.from===1?'Les 24 contrats remplis':'Contrat '+a.stage+' sur 24'})
a.settle(null,(p)=>{const garde=aveSauve(s,a,p.id);return Object.assign({parties:finParties(a,p),record:finMeilleur(garde.contrats)},garde)})
if(gagne)a.win()
else a.lose()}// 70-ia.js : cinq façons de conduire (CONTRAT §15). Une IA rend un pouce, A et B, et roule par la même règle que nous : jamais une vitesse, une chance ou une vue de plus.
// Une seule monnaie, la seconde gagnée à l'arrivée : une pièce, un trou, un coup porté se comparent, et un nombre de règle changé change ses choix sans une ligne de plus.
// Rien ne dépend de la place, de l'écart ni de qui est humain. Rien ne lit p.bot : l'IA qui tient la place d'un absent a p.level > 0 et p.bot faux.
// Techniques, jamais prêtées en dessous : aller chercher une caisse (2), un plan, l'aspiration, le raccourci (3), garder son objet, compter le raccourci (4), attendre le bon moment, savoir ce que vaut chaque pièce (5).
// Réglages de conduite, communs aux cinq niveaux ; ce qui les sépare est dans IA_NIV (00).
// vue : px devant ; droite et virage : la route tourne de tant sur tant de px ; entree : px avant un virage où l'on s'y met ; marge : px gardés avec le bord.
const IA_REG={vue:17,coin:32,elan:40,tente:0.5,apres:45,plusTard:0.25,coins:0.75,sur:34,tourne:0.55,entree:24,marge:3,colle:0.08,prise:2,evite:3,suit:[14,45],bouche:60,but:70,calme:10,delai:[3,9],garde:20,seuil2:0.05,seuil3:0.25,attend:0.08,encore:8,objets:1.5,corps:26,franc:0.12,colles:18,fuit:36,jalon:54,pose:0.3,}
const IA_COULOIRS=[0,-4,4,-8,8,-13,13]           // px à côté de sa ligne ; 0 : la ligne elle-même
const IA_LONG={huile:[-50,-9],mine:[-50,-9]}    // où doit être un rival, en px de route, pour qu'un piège lâché maintenant le concerne
// La mémoire d'une IA, créée pleine : rien ne s'y ajoute en route. e : ce que rend son pouce ; voit : numéro sous lequel elle a vu les choses posées (vu, vuT : la relève) ;
// dec : px à côté de sa ligne ; vir : virage en cours (son sens) ; tire : pas d'appui restants sur A ; retard : pas avant d'appuyer ; vise : la charge à laquelle elle lâche B ; cap, vers, frole : une tâche tout près, son écart à la route, et s'il faut l'approcher en glissant ; m : à 72, au tracé et en aventure.
function iaFiche(){return{e:{x:0,y:0,b:0},tire:0,voit:0,pense:0,plan:'',but:-1,voie:0,faute:0,seed:0,niv:0,oeil:0,vu:0,vuT:0,dec:0,vir:0,derape:0,tard:0,suite:0,main:0,retard:0,calme:0,cible:'',cibleT:0,colle:0,fuit:0,ecart:0,coup:0,jalon:0,jalonT:0,cable:0,vise:0,cap:0,vers:0,frole:0,m:null}}// Son hasard à elle, semé une fois : ce qu'elle décide ne dépend pas des tirages des autres.
function iaDe(I){I.seed=(Math.imul(I.seed,1103515245)+12345)>>>0
return(I.seed>>>8)/16777216}const iaEntre=(I,f)=>Math.round(f[0]+iaDe(I)*(f[1]-f[0]))// Toujours la même réponse pour le même piège, sans rien retenir : qui ne l'a pas vu roule dedans, et au tour suivant aussi.
const iaRemarque=(I,n)=>n<I.voit&&(Math.imul((n*7919+I.oeil)>>>0,2654435761)>>>0)/4294967296>=IA_NIV[I.niv].aveugle
const iaTours=(s,a,C,q)=>(a.variant==='aventure'?3:Math.max(0,cirReste(s,C,q)/C.total))// ----- La route -----
// De combien la route tourne sur les 34 px qui suivent, avec son signe : positif vers la droite de la course.
function iaCourbe(C,way){const p=C.pts[mod(Math.round(way/C.pas),C.n)],u=C.pts[mod(Math.round((way+IA_REG.sur)/C.pas),C.n)]
return Math.atan2(p.tx*u.ty-p.ty*u.tx,p.tx*u.tx+p.ty*u.ty)}const iaTourne=(C,way)=>{const t=iaCourbe(C,way);return Math.abs(t)>IA_REG.tourne?(t>0?1:-1):0}// La ligne droite devant, en px, 140 au plus.
function iaDroite(C,way){let d=0
while(d<140&&!iaTourne(C,way+d))d+=10
return d}// De l'eau tout près, d'un côté ou de l'autre : là où gêner quelqu'un lui coûte le plus.
const iaEau=(C,way)=>{const i=mod(Math.round(way/C.pas),C.n);return C.eauG[i]+C.eauD[i]>0}// Un roc ou un conteneur à moins de 34 px de ce point de la route. Même le distrait ne roule pas droit dessus : là, chacun prend la vraie ligne.
const iaRoc=(C,i)=>{const u=C.pts[i];return C.rocs.some((r)=>proche(u.x,u.y,r.x,r.y,34))||C.blocs.some((r)=>proche(u.x,u.y,r.x+r.l/2,r.y+r.h/2,38))}// Sa ligne à ce chemin, l'écart et la borne qui la garde sur la route : sa part de la ligne idéale. Puis le même écart, son couloir ajouté.
function iaLigne(s,C,I,way){const i=mod(Math.round(way/C.pas),C.n)
return[(s.corde[i]||0)*(iaRoc(C,i)?1:IA_NIV[I.niv].part),Math.max(1,cirDemi(C,i,0)-IA_REG.marge)]}const iaEcart=(l,dec)=>borne(l[0]+dec,-l[1],l[1])// Le point que vise le pouce.
function iaPoint(s,C,q,I,dec){const c=C.courte,vue=IA_REG.coin
if(c&&(q.voie===1||I.voie===1)){const d=q.voie===1?q.cw+(q.cw>c.total-40?vue:IA_REG.vue):mod(q.way+vue-c.de+60,C.total)-60
if(d>=0&&(q.voie===1||d<60)){const u=d<c.total?cirAu(C,d,1):cirAu(C,c.a+d-c.total,0);return[u.x,u.y]}}const w=q.way+IA_REG.vue,u=cirAu(C,w,0),o=iaEcart(iaLigne(s,C,I,w),dec)
return[u.x-u.ty*o,u.y+u.tx*o]}// ----- Ce que vaut chaque chose, en secondes à l'arrivée -----
// Ce qu'une pièce de plus gagne VRAIMENT, en secondes par tour (mesuré : cinq circuits, trois crans, niveau 5). Le tacticien le sait ; les autres les croient égales.
const IA_SAIT={moteur:0.3,pneus:0.33,reservoir:0.12,parechocs:0.05}// c : une caisse, une pièce au sol, ou sa seule clé. Une caisse d'objet ne se prend pas quand on en tient un.
function iaVaut(s,a,id,c){const g=typeof c==='string'?c:c.c||c.g,q=s.pl[id],C=cirDe(s),T=iaTours(s,a,C,q)
if(OBJETS.indexOf(g)>=0)return q.obj?0:Math.min(IA_VAUT.objet,0.25*T)
if(FAMILLES.indexOf(g)<0)return IA_VAUT.second
if(!piePlace(q,g))return IA_VAUT.plein
const I=s.ia[id],niv=I?I.niv:0
let n=0
if(g==='parechocs')for(const r of s.pl)if(r.id!==id&&Math.abs(r.way-q.way)<60&&conVise(s,a,q,r))n++
if(niv===5){// Six attaches seulement : plus l'engin se remplit, plus une pièce tiède y prend la place d'une bonne.
const manque=2*PIECE.cran-pieCran(q,'moteur')-pieCran(q,'pneus'),serre=IA_SAIT[g]<IA_VAUT.piece&&manque>=PIECE.max-q.pieces.length
return(IA_SAIT[g]+IA_VAUT.presse*n)*T-(serre?IA_SAIT.moteur*Math.max(0,T-1.5)*q.pieces.length/PIECE.max:0)}return(g==='parechocs'?IA_VAUT.parechocs+IA_VAUT.presse*n:IA_VAUT.piece)*T*(I&&I.plan===g?IA_VAUT.plan:1)}// Ce que coûte un gros choc à q : son objet, sinon sa dernière pièce, sinon son élan.
const iaPerte=(s,a,q,T)=>(q.obj?0.5:q.pieces.length&&a.opt.casse!=='rien'?0.3+IA_VAUT.piece*T:0.5)// Les choses devant elle, avec leur prix : { w px devant, o écart, r rayon, v secondes, n numéro, k rangée de caisses ou -1, l sa ligne à cet endroit }. Rien de ce qu'un joueur ne verrait pas.
function iaChoses(s,a,C,q,I,k){const L=[],loin=k.loin,t=CAISSE.montre
const ajoute=(x,y,way,r,v,n,k)=>{const w=mod(way-q.way+20,C.total)-20
if(w>3)L.push({w,o:cirSitue(C,x,y,q.way+w,0).off,r,v,n,k:k===undefined?-1:k})}
const pres=(way,d)=>mod(way-q.way,C.total)<d
if(I.niv>1){                                                              // le distrait ne va rien chercher : il prend ce qui est sur sa route
for(const c of s.caisses)if(pres(c.way,loin*IA_REG.objets)&&(c.t===0||(I.niv>3&&c.t<sec(a,t)&&c.t<mod(c.way-q.way,C.total)/N.V)))ajoute(c.x,c.y,c.way,CAISSE.r,iaVaut(s,a,q.id,c),c.n,c.rang)
for(const c of s.chute)if(c.n<I.voit&&pres(c.way,loin*IA_REG.objets)&&!(q.arrache.n===c.n&&q.arrache.t>6))ajoute(c.x,c.y,c.way,PIECE.r,iaVaut(s,a,q.id,c),c.n)}for(const c of s.sol)if(pres(c.way,loin)&&iaRemarque(I,c.n))ajoute(c.x,c.y,c.way,c.g==='huile'?HUILE.r:c.g==='mine'?MINE.r:TROU.r,c.g==='huile'&&I.niv===5&&I.vir&&I.derape?0:IA_VAUT[c.g],c.n)// Entre deux rangées, on a le temps de changer de couloir : seule la première compte vraiment.
const tot=L.reduce((m,c)=>(c.v>0?Math.min(m,c.w):m),999)+IA_REG.apres
for(const c of L)if(c.w>tot)c.v*=IA_REG.plusTard// Un roc, un conteneur : tout le monde les voit, même le distrait.
for(const c of conRocs(C))if(proche(q.x,q.y,c.x,c.y,60))ajoute(c.x,c.y,cirSitue(C,c.x,c.y,q.way+30,0).way,c.r+Math.min(c.l,c.h)+ENGIN.r,-0.6,-1)
for(const c of L)c.l=iaLigne(s,C,I,q.way+c.w)
return L}// Les rivaux qu'elle peut toucher, par chemin : d px devant elle (négatif : derrière). Une machine de la Régie en est un.
function iaRivaux(s,a,C,q){const L=[]
for(const r of s.ensemble?s.mac:s.pl)if(r!==q&&!r.arrive&&!r.saute&&!(r.dehors>0)&&conVise(s,a,q,r))L.push({q:r,d:r.way-q.way,o:r.off-q.off,l:iaLigne(s,C,s.ia[q.id],r.way)})
return L}// Un couloir est jugé en entier : ce qu'il ramasse, ce qu'il heurte, ce qu'il gêne. Un rival mieux placé prend la caisse avant moi.
function iaNote(s,a,C,q,I,L,R,dec){const n=I.niv
let note=-Math.abs(dec)*Math.abs(IA_VAUT.ecart)+(Math.abs(dec-I.dec)<1?IA_REG.colle:0)
for(const c of L){const e=Math.abs(iaEcart(c.l,dec)-c.o)
if(c.v<0&&c.k<0){if(e<c.r+IA_REG.evite)note+=c.v;continue}if(e>c.r-IA_REG.prise)continue
if(c.k>=0&&L.some((d)=>d.k===c.k&&d.n!==c.n&&Math.abs(iaEcart(d.l,dec)-d.o)<e))continue   // d'une rangée, on n'ouvre que la plus proche
let part=1
if(n>2&&c.v>0)for(const r of R)if(r.d>0&&r.d<c.w&&Math.abs(r.q.off-c.o)<CAISSE.r)part=n===5?0.1:0.4
note+=c.v*part}for(const r of R){if(r.d<=2||r.d>IA_REG.suit[1])continue
const e=Math.abs(iaEcart(r.l,dec)-r.q.off)
if(r.d<IA_REG.corps&&e<9){if(a.opt.contact==='traverse')continue// Le lourd pousse le léger vers l'eau ; les autres passent à côté.
const lourd=n>3&&conMasse(q)>conMasse(r.q)+0.8&&iaEau(C,r.q.way)
note+=lourd?IA_VAUT.belier:IA_VAUT.couloir*(r.d<IA_REG.suit[0]?1.5:1)}else if(n>2&&r.d>=IA_REG.corps&&e<ASPI.cote/2&&iaDroite(C,q.way)>40)note+=0.12        // rester dans son aspiration, tant que c'est tout droit
}return note}// Le raccourci : ce qu'il gagne (des px en moins contre deux angles droits, 0,75 s mesurée), ce que coûte de le rater, les caisses qu'on laisse. Le 3 ne compte pas : plein, il y va une fois sur deux.
function iaCoupe(s,a,C,q,I){if(I.niv<3||I.calme>0)return 0// Un vide juste après l'angle droit : l'élan n'y est qu'une fois sur deux (Épingles, 3 bains par course). Aucune ne le tente.
if(C.vides.some((v)=>v.voie===1&&v.de<IA_REG.elan))return 0
const T=iaTours(s,a,C,q),p=IA_VAUT.reussit[I.niv],long=mod(C.courte.a-C.courte.de,C.total)
if(I.niv===3)return(q.pieces.length>=PIECE.max-1||T<1)&&iaDe(I)<IA_REG.tente?1:0
const gagne=(long-C.courte.total)/(N.V*PAS_S)-IA_REG.coins
let laisse=0
for(const r of C.rangs){if(mod(r.way-C.courte.de,C.total)>long)continue
let m=0
for(const c of s.caisses)if(c.t<sec(a,CAISSE.retour)&&Math.abs(mod(c.way-r.way+30,C.total)-30)<12)m=Math.max(m,iaVaut(s,a,q.id,c))
if(m>IA_VAUT.plein)laisse+=m                                           // une pièce qui brûlerait ne vaut pas le détour
}return gagne*p+IA_VAUT.rate*(1-p)-laisse>IA_VAUT.seuil?1:0}// ----- L'objet : combien de secondes un rival y perd, comparées à ce que vaut l'objet gardé (il encaisse le prochain gros choc) -----
// Ce que vaut un coup lancé maintenant ; av : la même question, tant de px plus loin.
function iaCoup(s,a,C,q,I,L,R,av){const n=I.niv,T=iaTours(s,a,C,q),way=q.way+av
const poids=(r)=>(r.q.repit>0||r.q.abri>0?0:(Math.abs(r.d)<70?1:0.4)*(I.cibleT>0&&I.cible===refDe(r.q)?0.4:1))   // pas d'acharnée : une autre cible d'abord
let mieux=0,qui='',somme=0
const garde=(r,v)=>{if(v>mieux){mieux=v;qui=refDe(r.q)}}
if(n>1&&a.side(q.id)>=0)for(const r of s.pl){                        // un piège ou une onde touche aussi mon équipe : pas si l'un des miens est là
const d=r.way-q.way
if(r!==q&&allies(a,q.id,r.id)&&(q.obj==='boulet'?proche(q.x,q.y,r.x,r.y,BOULET.r+8):(q.obj==='huile'||q.obj==='mine')&&d<-9&&d>-45))return 0}if(q.obj==='huile'||q.obj==='mine'){const serre=iaTourne(C,way+IA_LONG.huile[1])||iaTourne(C,way)||iaEau(C,way)          // dans un virage, on ne peut plus l'éviter
const[de,a1]=IA_LONG[q.obj]
for(const r of R)if(r.d>de&&r.d<a1&&Math.abs(r.o)<14)garde(r,(q.obj==='huile'?0.8:0.6+iaPerte(s,a,r.q,T))*(n>3&&serre?0.85:n>3?0.35:0.5)*poids(r))// Personne derrière : un piège attend. Posé dans un virage, il sert au tour suivant ; à deux, une IA gardait le sien jusqu'à l'arrivée.
return!mieux&&n>2&&serre&&q.objT>sec(a,IA_REG.garde/2)&&s.pl.some((r)=>r!==q&&!r.arrive&&!r.saute&&!allies(a,q.id,r.id))?IA_REG.pose:mieux}if(q.obj==='grappin'){const c=corps(s,objVise(s,a,q.id))
if(c)garde({q:c,d:c.way-q.way},(GRAPPIN.frein*GRAPPIN.dure+(n>3&&iaTourne(C,c.way)?0.35:0)+0.1)*poids({q:c,d:c.way-q.way}))
return mieux}if(q.obj==='boulet'){for(const r of R)if(proche(q.x,q.y,r.q.x,r.q.y,BOULET.r+6)&&(n<4||CHOC.boulet>=conSeuil(a,r.q))){const v=iaPerte(s,a,r.q,T)*0.8*poids(r);somme+=v;garde(r,v)}return somme}if(q.obj==='nitro')return(n===2?1:borne((iaDroite(C,way)-30)/60,-1,1))*NITRO.dure*(NITRO.fois-1)*(q.turbo>0?0.2:1)// Les Vérins : passer par-dessus ce qui m'attend, ou retomber sur quelqu'un. 25 pas de vol font 32 px.
const vol=SAUTE.vol*N.V
for(const c of L)if(c.v<0&&c.w<vol&&c.w>6&&Math.abs(c.o-q.off)<c.r+5)mieux=Math.max(mieux,-c.v)
for(const r of R)if(n>2&&Math.abs(r.d)<VERINS.chute*0.7&&Math.abs(r.o)<VERINS.chute&&CHOC.chute>=conSeuil(a,r.q))garde(r,iaPerte(s,a,r.q,T)*0.7*poids(r))
return iaTourne(C,q.way+vol)&&n>2&&mieux<0.7?0:mieux             // retomber dans un virage envoie dehors
}// Ce que vaut l'objet gardé en main : la chance d'un gros choc, multipliée par ce qu'il m'éviterait.
function iaBouclier(s,a,C,q,R){let danger=0.1
for(const r of R){if(r.d<0&&r.d>-45&&r.q.obj)danger=Math.max(danger,0.35)
if(Math.abs(r.d)<14&&Math.abs(r.o)<14&&conMasse(r.q)>conMasse(q)+0.4)danger+=0.2}return Math.min(0.8,danger)*(q.pieces.length?0.3+IA_VAUT.piece*iaTours(s,a,C,q):0.2)}function iaObjet(s,a,C,q,I,L,R){if(!q.obj||I.calme>0||I.retard>0||I.niv===1||q.act||objPeut(s,a,q.id)!=='')return
const n=I.niv,T=iaTours(s,a,C,q),v=iaCoup(s,a,C,q,I,L,R,0)
let seuil=n===2?IA_REG.seuil2:n===3?IA_REG.seuil3:iaBouclier(s,a,C,q,R)// Un objet s'use : gardé trop longtemps, au dernier demi-tour, ou quand le dernier va sortir, elle accepte la moitié.
if(q.objT>sec(a,IA_REG.garde))seuil*=0.5
if(T<0.5||(a.opt.dernier==='saute'&&q.place>=s.pl.filter((r)=>!r.saute).length))seuil*=0.4
if(v<=seuil||v<=0)return
if(n===5&&T>0.3&&Math.max(iaCoup(s,a,C,q,I,L,R,24),iaCoup(s,a,C,q,I,L,R,47))>v+IA_REG.attend)return   // un meilleur endroit arrive
I.retard=Math.max(1,Math.round(iaEntre(I,IA_NIV[n].voir)/2))              // le temps d'appuyer
}// A : le délai écoulé, la main appuie deux pas. Le distrait lance au hasard, cible ou pas ; un engin sorti désigne qui sautera.
function iaAppuie(s,a,q,I){if(I.tire>0)I.tire--
if(I.cibleT>0)I.cibleT--
if(I.niv===1&&I.retard===0&&q.obj&&I.calme===0)I.retard=sec(a,IA_REG.delai[0]+iaDe(I)*(IA_REG.delai[1]-IA_REG.delai[0]))
if(q.saute>0&&q.devine<0&&I.retard===0)I.retard=sec(a,3)
if(!q.obj&&!(q.saute>0))I.retard=0                                    // il vient de casser à sa place : plus rien à lancer
if(I.retard>0&&--I.retard===0){I.tire=2
if(q.obj==='grappin'){I.cible=objVise(s,a,q.id);I.cibleT=sec(a,IA_REG.encore)}}}// ----- Conduire -----
// Une fois par virage : sa faute, son dérapage, son retard. Jamais trois fautes de suite.
function iaVirage(I,k){I.suite=iaDe(I)<k.faute&&I.suite<2?I.suite+1:0
I.faute=I.suite?(iaDe(I)<0.5?-1:1)*k.amp*(0.5+0.5*iaDe(I)):0
I.derape=iaDe(I)<k.derape?1:0
I.tard=Math.round(iaDe(I)*k.tard)}// Un vide à sauter dans les 45 px : tout droit, sans déraper, sinon l'élan manque à la lèvre.
function iaLevre(C,q){for(const v of C.vides)if(v.voie===q.voie&&mod(v.de-(q.voie===1?q.cw:q.way)+4,C.total)<49)return true
return false}// Tient-elle B : dans le virage, jusqu'à la charge voulue, jamais quand un turbo pousse.
const iaGlisse=(C,q,I,t)=>t>0&&iaTourne(C,q.way)!==0&&q.charge<t&&q.turbo<=0&&q.v>N.V*0.5&&!iaLevre(C,q)// Une attaque peinte au sol où elle sera quand elle partira : l'écart le plus proche qui n'y est pas, une fois le temps de la voir passé. null : rien à fuir.
function iaFuit(s,a,C,q,I){if(I.niv<2||q.voie||q.air>0)return null
for(const m of s.mac){if(m.temps!==ADV.annonce||!m.zone||sec(a,(ADV[m.sorte]&&ADV[m.sorte].vise)||AV.annonce)-m.t<IA_NIV[I.niv].voir[1])continue
const w=q.way+q.v*Math.max(0,m.t),z=Object.assign({},m.zone,{r:m.zone.r+2}),d=cirDemi(C,mod(Math.round(w/C.pas),C.n),0)-IA_REG.marge,la=(o)=>{const p=advSur(C,w,o);return advDans(z,{x:p[0],y:p[1],dehors:0,arrive:0,saute:0,air:0})}
if(!la(q.off))continue
for(const e of[8,12,16,20,26])for(const c of q.off>0?[-1,1]:[1,-1])if(Math.abs(q.off+c*e)<=d&&!la(q.off+c*e))return q.off+c*e}return null}// En aventure, la tâche passe avant les couloirs : dans les 70 derniers px, sa ligne va droit au but. Une balise se frôle en glissant, même en ligne droite.
function iaTache(s,a,C,q,I){const t=iamTache(s,a,q.id),d=t?mod(t.way-q.way+6,C.total):999// Un conteneur au milieu de la route sépare les deux côtés : on choisit le sien avant lui.
// Au bout d'un câble : le sien casse si elle dérape, celui de l'Huissier ne casse que comme ça.
I.cable=s.av.liens.some((l)=>l.id===q.id)?-1:I.niv>1&&s.mac.some((m)=>m.act==='cable'&&(m.but===q.id||m.but2===q.id))?1:0
I.cap=d<IA_REG.but||(d<IA_REG.but*2&&iaRoc(C,mod(Math.round(t.way/C.pas),C.n)))?1:0
if(I.cap){I.vers=r2(cirSitue(C,t.x,t.y,q.way+d-6,0).off);I.dec=r2(I.vers-iaLigne(s,C,I,t.way)[0]);I.but=t.n===undefined?-1:t.n}I.frole=I.cap&&t.geste==='derape'&&d<IA_REG.entree+6?1:0
const z=iaFuit(s,a,C,q,I)
if(z!==null){I.cap=1;I.frole=0;I.vers=r2(z);I.dec=r2(z-iaLigne(s,C,I,q.way)[0])}}// Le choix, tous les `pense` pas : raccourci, couloir, objet.
function iaChoisit(s,a,C,q,I,k){const L=iaChoses(s,a,C,q,I,k),R=iaRivaux(s,a,C,q)
if(C.courte&&!s.ensemble){const d=mod(C.courte.de-q.way,C.total)
if(q.voie===1||(d>IA_REG.bouche&&d<C.total-PISTE.entree))I.voie=0
else if(I.voie===0&&d<IA_REG.bouche&&d>IA_REG.vue)I.voie=iaCoupe(s,a,C,q,I)?1:-1       // un choix par bouche, tenu jusqu'au bout
}if(!I.cap){let mieux=-99,dec=0,bon=null
const juge=(d)=>{const v=iaNote(s,a,C,q,I,L,R,d);if(v>mieux+0.001){mieux=v;dec=d}}
for(const d of IA_COULOIRS)juge(d)
for(const c of L)if(c.v>0&&(!bon||c.v>bon.v))bon=c             // et droit sur la meilleure chose, quand aucun couloir n'y passe
if(bon)juge(r2(bon.o-bon.l[0]))
I.dec=dec
I.but=bon?bon.n:-1}if(!s.ensemble||!nivOutil(s))iaObjet(s,a,C,q,I,L,R)                 // l'huile du fourgon et le Grappin des remorques ne servent qu'au contrat : iamAppuie
}// Le nez contre un mur, une épave ou un roc : à l'arrêt, l'appui ne casse rien et n'écarte rien. Elle glisse du côté libre, puis reprend.
// NOTE 2026-12 : sans cela, deux IA de niveau 3 poussaient le même mur de tôle pendant sept secondes, l'une dans l'autre.
function iaDecolle(s,C,q,I){if(I.fuit>0){I.fuit--;return}if(q.v>N.V*0.6)I.coup=0
I.colle=q.v<N.V*0.15&&!(q.air>0)&&!(q.arrive>0)&&q.huile<=0&&s.pas>90?I.colle+1:0// Tenue par une machine qui pousse, elle roule encore sans avancer : huit pixels de route en une seconde et demie, sinon elle passe de l'autre côté.
// NOTE 2026-12 : quatre IA de niveau 5 sont restées une minute contre la Lame, l'une sur l'autre.
if(q.way>I.jalon+8||q.way<I.jalon-60||q.dehors>0){I.jalon=r2(q.way);I.jalonT=0}else I.jalonT++
if(I.colle<IA_REG.colles&&I.jalonT<IA_REG.jalon)return
I.jalonT=0
let pres=26*26,o=0
const juge=(x,y)=>{const e=loin2(q.x,q.y,x,y);if(e<pres){pres=e;o=cirSitue(C,x,y,q.way,0).off}}
if(s.av)for(const c of s.av.choses)if(c.pv>0&&(c.g==='mur'||c.g==='coffre'||c.g==='epave'))juge(c.x,c.y)
for(const m of s.mac)juge(m.x,m.y)
for(const c of conRocs(C))juge(c.x,c.y)
const bord=Math.max(1,cirDemi(C,q.i,0)-IA_REG.marge),sens=(o>=q.off?-1:1)*(I.coup++%2?-1:1)      // coincée entre deux choses : un côté, puis l'autre
I.ecart=r2(borne(q.off+sens*14,-bord,bord))
if(Math.abs(I.ecart-q.off)<4)I.ecart=r2(borne(q.off-sens*18,-bord,bord))
I.colle=0;I.fuit=IA_REG.fuit;I.main=0}// Le pouce, tous les `main` pas ; b ne bouge qu'avec lui, sauf le lâcher du dérapage.
function iaPouce(s,C,q,I,k){const vir=q.voie===1?0:iaTourne(C,q.way)||iaTourne(C,q.way+8)||iaTourne(C,q.way+16)||iaTourne(C,q.way+IA_REG.entree)
if(vir!==I.vir){I.vir=vir;I.vise=N.D_2;if(vir)iaVirage(I,k);else I.faute=0}iaDecolle(s,C,q,I)
if(--I.main<=0){I.main=k.main
const roc=iaRoc(C,mod(Math.round((q.way+IA_REG.vue)/C.pas),C.n)),fuit=I.fuit>0&&q.voie!==1,cap=(I.cap||fuit)&&q.voie!==1?cirAu(C,q.way+10,0):null,o=I.dec+(I.vir&&!roc?I.faute*cirDemi(C,q.i,q.voie):0),p=iaPoint(s,C,q,I,o)// NOTE 2026-12 : vers une chose posée au bord, le pouce tire franchement. Trop doux, l'aide de la route le ramenait au milieu, et le même mur se manquait dix tours de suite.
const h=(cap?Math.atan2(cap.ty,cap.tx)+borne(((fuit?I.ecart:I.vers)-q.off)*IA_REG.franc*(fuit?2:1),fuit?-1.6:-1.1,fuit?1.6:1.1):Math.atan2(p[1]-q.y,p[0]-q.x))+(iaDe(I)+iaDe(I)-1)*k.tremble
I.e.x=r4(Math.cos(h));I.e.y=r4(Math.sin(h))}// Une fois lâché, le turbo part : elle ne reprend B qu'une fois qu'il est fini. Dans l'huile, qui sait déraper s'en sort.
const huile=q.huile>0&&I.niv>2// Aux deux bouts du raccourci, un angle droit : la glisse tourne plus court.
const c=C.courte,coin=c&&I.voie===1&&!iaLevre(C,q)&&Math.abs(angle(Math.atan2(I.e.y,I.e.x)-q.h))>0.35&&(q.voie===1?q.cw>c.total-40||q.cw<30:mod(q.way-c.de+30,C.total)<60)
if(s.ensemble&&s.av.liens.some((l)=>l.id===q.id)){I.e.b=0;return}      // un engin au bout du câble : déraper le lâcherait
I.e.b=coin||I.frole||(I.derape&&iaGlisse(C,q,I,I.vise+I.tard))||(huile&&q.charge<N.D_2)?1:0
if(I.cable)I.e.b=I.cable>0?1:0}// ----- Les deux rappels -----
// Une place reprise en cours de route : elle lit l'engin tel qu'il est, garde l'objet et prend le long chemin dix secondes. L'ami retrouve ce qu'il avait.
function iaPrend(s,a,p,q){const I=s.ia[p.id]=s.ia[p.id]||iaFiche(),k=IA_NIV[p.level]
if(!I.seed){I.seed=1+Math.floor(a.rand()*1000000000);I.oeil=Math.floor(iaDe(I)*1000000)}I.niv=p.level
I.voit=I.vu=s.num                                                          // ce qui est déjà posé, elle l'a sous les yeux
I.pense=Math.round(iaDe(I)*k.pense[0])
if(p.level>2&&!I.plan){const f=pieFamilles(a);I.plan=f[Math.min(f.length-1,Math.floor(iaDe(I)*f.length))]}if(s.pas>2&&q.loin>0)I.calme=sec(a,IA_REG.calme)}// Au tracé : le même joystick que nous, une poussée puis un relâché, jusqu'à l'arrivée voulue ; A l'objet, B « Fini ».
function iaTraceCoup(s,a,p,I){const c=s.tt.choisi[p.id],e=I.e,r=iamTrace(s,a,p.id)
e.x=e.y=e.b=0
if(I.tire>0)I.tire--
if(!r||c.fini||s.pas%8>2)return
const x=r.cx-c.cx,y=r.cy-c.cy,l=Math.sqrt(x*x+y*y)
if(l>0.01){e.x=r4(x/l);e.y=r4(y/l)}else if(!!r.arme!==!!c.arme){if(I.tire<=0)I.tire=2}else if(r.fini)e.b=1}// Dans update, avant les commandes. IA_BUDGET borne les choix de toutes les IA ensemble ; qui attend garde sa conduite.
function iaPense(s,a){const n=a.players.length,fige=s.ensemble&&aveFige(s),C=cirDe(s)
let choix=IA_BUDGET.choix
for(let j=0;j<n;j++){const p=a.players[(j+s.pas)%n],q=s.pl[p.id]                           // un tour qui avance : aucune place ne choisit toujours la première
if(!(p.level>0)){if(s.ia[p.id])s.ia[p.id]=null;continue}          // l'humain a repris la main
if(!s.ia[p.id]||s.ia[p.id].niv!==p.level)iaPrend(s,a,p,q)
const I=s.ia[p.id],k=IA_NIV[p.level]
if(s.tours){iaTraceCoup(s,a,p,I);continue}if(fige){I.e.x=I.e.y=I.e.b=0;continue}if(I.calme>0)I.calme--
if(--I.vuT<=0){I.voit=I.vu;I.vu=s.num;I.vuT=iaEntre(I,k.voir)}  // un fait neuf met ce temps-là à entrer dans sa tête
if(q.dehors>0)continue
if(s.ensemble)iaTache(s,a,C,q,I)
if(--I.pense<=0&&choix>0&&!(q.arrive>0)){choix--
iaChoisit(s,a,C,q,I,k)
I.pense=iaEntre(I,k.pense)}iaAppuie(s,a,q,I)
iaPouce(s,C,q,I,k)}}// Rappel `bot` : ne fait que lire (A7). Une place qui vient d'être reprise n'a pas encore de mémoire : elle suit la route.
function iaMain(s,a,p){const I=s.ia&&s.ia[p.id]// Pendant que tout roule, iaPense se tait : son dernier « Fini » resterait enfoncé et finirait le coup suivant avant qu'elle l'ait pensé.
if(!I||(s.tours&&(!a.turn.together||!s.tt.horloge||s.tt.choisi[p.id].fini)))return{x:0,y:0,a:false,b:false}
return{x:I.e.x,y:I.e.y,a:I.tire>0,b:I.e.b>0}}// Plein Gaz : les IA d'« Au tracé » et de l'aventure (CONTRAT §15, conception/ia.md §11 et §12). 70 appelle iamTrace et iamTache à chaque pas
// depuis iaPense ; tout ce qu'elles retiennent vit dans s.ia[id].m. Elles passent par les mêmes arrivées et le même joystick qu'une personne.
// Elles ne lisent ni le choix ni l'objet armé d'un autre : son coup se devine à son élan, que tout le monde voit.
// Au tracé, une façon de jouer par niveau : 1 voit le coup présent et se trompe, 2 fait un détour pour une caisse, 3 regarde deux coups et évite
// les chocs, 4 en regarde trois et garde ses issues, 5 en regarde quatre et cherche le choc qu'il gagne.
// Aventure : le même volant à tout niveau ou presque ; l'écart vient de la tâche, prise tard, ratée, refaite.
// Les poids de ses choix, en coups (1 coup = une avance de 5 cases). Aucun n'est une règle du jeu : ils disent ce qu'elle croit, pas ce qui arrive.
const IAM={sort:-2.5,arret:-0.9,mure:-1.2,juste:-0.4,elan:1/12,reste:1.2,arc:13,         // sortir, n'avoir aucune issue, une ou deux ; élan gardé ; coups épargnés par l'arrivée ; px entre deux points jugés
regarde:[0,4,8,10,12,12],caisse:[0,0,1.4,1.8,2.2,2.4],                  // fins de chemin dont on compte les issues ; goût des caisses
huile:-0.8,mine:-1.5,trou:-0.3,travers:0.2,                             // le dernier : un dérapage donne un turbo
touche:-0.25,fort:-0.6,vire:-1,doute:0.6,gagne:0.45,                  // choc prévu, choc fort que je ne tiens pas, choc fort tout court (28 px d'écart à deux : souvent la route n'y suffit pas), part de confiance, choc gagné (5)
bouclier:0.1,menace:0.25,lourd:0.2,tour:0.3,garde:0.5,use:5,loin:90, // valeur de l'objet gardé ; coups sans lancer avant de baisser son seuil ; px d'un rival à portée
ose:[0,2.6,2.8,3.4,3.9,9],retenue:0.6,                                     // cases d'élan qu'elle ose ; coups ôtés par case de trop
place:20,                                                                  // ce que pèse de se mettre à la place d'un rival, en arrivées jugées
arme:8,voit:0.55,presse:0.75,front:8,bouche:80,                                   // pas laissés au Nitro armé ; parts du chrono où elle finit ; chemins gardés au moins
}// Aventure : pas sans avancer avant de lâcher une tâche, pas où elle ne la reprend pas, px qui la donnent à l'humain, px d'un geste raté.
const IAM_TACHE={lasse:240,banni:300,humain:60,rate:13,porteurs:0.5,vise:40}// ==================== Ce que les deux modes partagent ====================
const iamMemoire=()=>({g:0,coup:-1,d:0,fin:0,p:0,k:0,front:[],suite:[],mx:[0,0,-99],pret:0,arme:0,objC:0,delai:0,arrets:0,sur:0,riv:[],n:0,pas:-1,chrono:1,vise:[0,0],tache:'',depuis:0,prend:0,mieux:0,banni:'',banniT:0,rate:0,dernier:0,})
function iamM(s,a,id){const q=s.ia[id]
if(!q.m)q.m=iamMemoire()
if(!q.m.g)q.m.g=1+Math.floor(a.rand()*2147483000)      // semée une fois, dans update ; ensuite son hasard à elle, que rien d'autre ne lit
return q.m}function iamDe(m){m.g=m.g*48271%2147483647;return m.g/2147483647}const iamEntre=(m,l)=>l[0]+(l[1]-l[0])*iamDe(m)// La même réponse à chaque appel, sans rien ranger : ce piège-là, cette IA-là, elle l'a vu ou non.
const iamSort=(u,v)=>{const x=Math.sin(u*12.9898+v*78.233)*43758.5453;return x-Math.floor(x)}
const iamNiv=(a,id)=>borne(a.players[id].level||3,1,5)
const iamDehors=(q)=>q.arrive>0||q.saute>0// ==================== Au tracé ====================
// ----- Le coup en pensée : la courbe de la règle (touPoint), jugée tous les 13 px au lieu de douze fois. Le premier coup vient toujours de touArrivees. -----
function iamCourbe(x,y,h,u,v){const n=Math.max(3,Math.ceil(Math.sqrt(loin2(x,y,u,v))/IAM.arc)),r=[]
for(let k=1;k<=n;k++)r.push(touPoint(x,y,h,u,v,k/n))
return r}// Un roc ou un entrepôt : le même contact que la règle (touHors).
function iamMur(C,x,y){for(const r of C.rocs)if(proche(x,y,r.x,r.y,r.r+ENGIN.r-1))return true
for(const b of C.blocs)if(x>b.x-ENGIN.r+1&&x<b.x+b.l+ENGIN.r-1&&y>b.y-ENGIN.r+1&&y<b.y+b.h+ENGIN.r-1)return true
return false}// Où finit cette courbe sur la route, et si elle en sort. Un raccourci n'est jamais pris exprès au tracé : trop étroit pour une case de 14 px.
// NOTE 2026-12 : le même suivi que cirSitue, sans fenêtre ni objet rendu par point. Mille fois par choix, cirSitue seul coûtait 6 ms par pas.
function iamRoule(C,pts,way){const P=C.pts,n=C.n
let k=Math.round(way/C.pas),w=way,off=0
const loin=(i,x,y)=>{const u=P[mod(i,n)];return(x-u.x)*(x-u.x)+(y-u.y)*(y-u.y)}
for(const p of pts){const x=p[0],y=p[1]
let m=loin(k,x,y)
for(const sens of[1,-1])for(let i=0;i<6;i++){const e=loin(k+sens,x,y);if(e>=m)break;m=e;k+=sens}const j=mod(k,n),u=P[j],dx=x-u.x,dy=y-u.y
w=k*C.pas+dx*u.tx+dy*u.ty
off=dy*u.tx-dx*u.ty
if(off>C.bordD[j]||-off>C.bordG[j]||iamMur(C,x,y))return{way:w,off,sort:1}}return{way:w,off,sort:0}}// Le raccourci vaut deux coups par tour à qui sait l'enchaîner. Seule l'IA de niveau 5 le lit, avec la courbe exacte de la règle, et seulement à
// ses abords : partout ailleurs, la pensée rapide suffit. de : un chemin en pensée, sa voie en 12 et son chemin dans le raccourci en 13.
const iamPres=(C,niv,de)=>{const K=C.courte,w=mod(de[4],C.total);return niv===5&&K!==null&&(de[12]>0||(w>K.de-IAM.bouche&&w<K.de+20))}
const iamExact=(C,de,u,v)=>touPapier(C,{x:de[0],y:de[1],h:de[5],ex:de[2],ey:de[3],way:de[4],off:0,i:0,voie:de[12],cw:de[13]},(u-de[0])/TT.case-de[2],(v-de[1])/TT.case-de[3])// Une pièce, en coups gagnés par tour de piste qui reste. Pas iaVaut : ici, un moteur n'est qu'une arrivée de plus, et l'élan passe rarement cinq.
const IAM_PRIX={moteur:0.2,pneus:0.12,parechocs:0.08,reservoir:0.08,objet:0.12,plein:0.1}
const iamPrix=(s,q,g,T)=>(OBJETS.includes(g)?IAM_PRIX.objet:piePlace(q,g)?IAM_PRIX[g]:IAM_PRIX.plein)*T// Ce qu'il y a sur la route devant elle, en coups : [x, y, rayon, valeur, coups avant d'être là, numéro]. Une caisse en silhouette (t = 1) sera là quand
// ça roulera ; plus loin, au coup d'après.
function iamChoses(s,a,id,niv,C){const q=s.pl[id],r=[],bout=q.way+IA_TOURS[niv].fond*84+20,vu=(n)=>iamSort(n,id+1)>=IA_NIV[niv].aveugle
const devant=(o)=>{const w=q.way+mod(o.way-q.way+20,C.total)-20;return w<bout}
for(const o of s.sol)if(devant(o)&&vu(o.n))r.push([o.x,o.y,(o.g==='mine'?MINE.r:o.g==='huile'?HUILE.r:TROU.r)+1,IAM[o.g]||IAM.trou,0,o.n])
if(!IAM.caisse[niv])return r
const T=borne(cirReste(s,C,q)/C.total,0,2)
for(const c of s.caisses)if(devant(c)&&!(q.obj&&OBJETS.includes(c.c)))r.push([c.x,c.y,CAISSE.r,iamPrix(s,q,c.c,T)*IAM.caisse[niv],c.t>1?1:0,c.n])
for(const c of s.chute)if(devant(c)&&FAMILLES.includes(c.g))r.push([c.x,c.y,PIECE.r,iamPrix(s,q,c.g,T)*IAM.caisse[niv],0,c.n])
return r}// Les rivaux à portée et leur coup probable : [place, x, y, avance en x, avance en y, chemin]. Leur élan se lit sur la piste ; rien d'autre n'est lu.
// Dès le 3, elle se met à leur place : le coup le plus avancé qui leur laisse des issues.
// NOTE 2026-12 : mesuré sur 579 coups, « ils gardent leur élan » tombait à moins de 9 px 9 fois sur 100, « au plus loin » 24, ce coup-là 47. Le 3 fuyait des chocs qui n'arrivaient jamais et finissait derrière le 2.
const iamDevine=(()=>{const garde=[];return(s,a,id)=>{const q=s.pl[id],b=s.tt.bouge[id],cle=[s.cir.cle,s.cir.envers,q.x,q.y,q.h,q.way,b.ex,b.ey,b.turbo,b.huile,q.pieces.length].join()      // garde pure : la clé dit tout
if(!garde[id]||garde[id].cle!==cle)garde[id]={cle,v:touSur(s,a,id)}
return garde[id].v}})()
function iamRivaux(s,a,id,niv){const q=s.pl[id],r=[]
if(niv<2||s.tt.coup<2)return r      // au premier coup, un choc ne coûte rien à personne
for(const p of a.players){const o=s.pl[p.id]
if(p.id===id||iamDehors(o)||conPasse(s,a,q,o)||!proche(q.x,q.y,o.x,o.y,IAM.loin))continue
let bon=null,mieux=-1e9
const l=touArrivees(s,a,p.id),sur=niv>2?iamDevine(s,a,p.id):[0,0]
iamCompte(s,s.ia[id].m,l.length+(niv>2?IAM.place:0))
for(const c of l){if(!c.ok)continue
const v=(c.sort?-60:0)-10*(Math.abs(c.cx-sur[0])+Math.abs(c.cy-sur[1]))
if(v>mieux){mieux=v;bon=c}}if(bon)r.push([p.id,o.x,o.y,r2(bon.x-o.x),r2(bon.y-o.y),r2(o.way)])}return r}// Ce que coûte ou rapporte de croiser quelqu'un au même instant. Le même seuil que la règle : TT.seuil cases, plus un quart par cran de pare-chocs.
// NOTE 2026-12 : un gros choc écarte les deux, même celui qui le gagne ; compté trop bas, le tacticien sortait deux fois plus que le niveau 4 et finissait derrière lui.
const iamSeuil=(q)=>TT.seuil*(1+pieCran(q,'parechocs')*CHOC.cran/CHOC.fort)
function iamChoc(s,id,m,niv,pts){const q=s.pl[id],n=pts.length,fin=pts[n-1]
let v=0
for(const w of m.riv)for(let k=0;k<n;k++){const t=(k+1)/n
if(!proche(pts[k][0],pts[k][1],w[1]+w[3]*t,w[2]+w[4]*t,ENGIN.r*2+1))continue
const f=Math.sqrt(loin2(fin[0]-q.x,fin[1]-q.y,w[3],w[4]))/TT.case,o=s.pl[w[0]]
const moi=f>=iamSeuil(q)&&!q.repit,lui=f>=iamSeuil(o)&&!o.repit,vire=f>=Math.min(iamSeuil(q),iamSeuil(o))
v+=(moi?IAM.fort*(q.obj||!q.pieces.length?0.6:1):IAM.touche)*IAM.doute+(vire?IAM.vire*IAM.doute*2*(1-conMasse(q)/(conMasse(q)+conMasse(o))):0)
if(niv===5&&lui&&!moi)v+=IAM.gagne
break}return v}// Un chemin en pensée : [x, y, élan x, élan y, chemin fait, nez, note, cx, cy, dernière chose prise, clos, rang]. cx et cy : son
// premier coup. vrai : l'arrivée telle que la règle la donne, au premier coup ; ensuite, la pensée suffit.
// La note du rang ajoute l'élan gardé : il ne vaut que parce que le coup d'après existe.
function iamJuge(s,id,m,niv,C,choses,de,u,v,p,vrai){const h=de[5],pts=iamCourbe(de[0],de[1],h,u,v),r=vrai||(iamPres(C,niv,de)?iamExact(C,de,u,v):iamRoule(C,pts,de[4])),sort=r.sort
let note=de[6]+(r.way-de[4])/(TT.case*TT.elan),pris=de[9],clos=0
if(sort){note+=IAM.sort;clos=1}else{for(const c of choses)if(c[4]<=p&&c[5]!==pris&&pts.some((z)=>proche(z[0],z[1],c[0],c[1],c[2]))){note+=c[3];pris=c[5]}if(!p&&niv>=3&&m.riv.length)note+=iamChoc(s,id,m,niv,pts)}const ex=(u-de[0])/TT.case,ey=(v-de[1])/TT.case,dx=ex-de[2],dy=ey-de[3]
if(!clos&&niv>=3&&Math.abs(dx*Math.sin(h)-dy*Math.cos(h))>=TT.derape-0.05)note+=IAM.travers// La bouche du raccourci est un cul-de-sac pour qui ne le prend pas : le coin intérieur barre la route, quatre coups perdus à en ressortir.
if(!clos&&niv<5&&vrai&&vrai.voie&&!s.pl[id].voie)note+=IAM.mure// Rester sur place coûte plus, à la longue, que sortir : sans cela, un nez contre le bord ne repartait jamais.
if(!clos&&ex*ex+ey*ey<0.3)note+=IAM.arret
if(!clos&&r.way>=s.nt*C.total){clos=1;note+=IAM.reste*(IA_TOURS[niv].fond-p)}// Le prudent lève le pied, comme quelqu'un qui débute : c'est ce qui sépare les niveaux, une case à côté ne coûtait rien et une sortie presque rien.
const l=Math.sqrt(ex*ex+ey*ey)
note-=Math.max(0,l-IAM.ose[niv])*IAM.retenue
const rang=note+(clos?0:l*IAM.elan)
return[r2(u),r2(v),r2(ex),r2(ey),r2(r.way),r2(touNez(h,u-de[0],v-de[1])),r2(note),de[7],de[8],pris,clos,r2(rang),r.voie||0,r.voie?r2(r.cw):0]}// Les meilleurs seulement, un seul par arrivée et par élan : sans cela, quarante chemins finissent au même point.
function iamGarde(l,n,max){if(l.length>=max&&l[l.length-1][11]>=n[11])return
const la=l.findIndex((o)=>Math.abs(o[0]-n[0])<1&&Math.abs(o[1]-n[1])<1&&Math.abs(o[2]-n[2])<0.3&&Math.abs(o[3]-n[3])<0.3)
if(la>=0){if(l[la][11]>=n[11])return;l.splice(la,1)}let k=l.length
while(k>0&&l[k-1][11]<n[11])k--
l.splice(k,0,n)
if(l.length>max)l.pop()}// Les 21 changements d'élan de tout le monde ; le bonus d'un moteur ou d'un turbo n'est compté qu'au premier coup, par touArrivees.
function iamSuites(de,max){const r=[]
const co=Math.cos(de[5]),si=Math.sin(de[5])
for(let i=-TT.base;i<=TT.base;i++)for(let j=-TT.base;j<=TT.base;j++){if(Math.abs(i)===TT.base&&Math.abs(j)===TT.base)continue
const x=de[2]+i,y=de[3]+j
if(x*x+y*y<=max*max+0.01&&x*co+y*si>-1.5)r.push([de[0]+x*TT.case,de[1]+y*TT.case])}return r}// ----- La recherche, étalée : IA_BUDGET.arrivees jugées par pas, toutes IA ensemble. Aucune ne lit le choix d'une autre : l'ordre ne change rien. -----
function iamReste(s){let n=IA_BUDGET.arrivees
for(const q of s.ia)if(q&&q.m&&q.m.pas===s.pas)n-=q.m.n
return n}function iamCompte(s,m,n){if(m.pas!==s.pas){m.pas=s.pas;m.n=0}m.n+=n}function iamOuvre(s,a,id,m,niv,C){const q=s.pl[id],c=s.tt.choisi[id]
m.coup=s.tt.coup
m.d=s.pas
m.chrono=Math.max(1,a.turn.timeLeft)
m.fin=Math.min(sec(a,IA_TOURS[niv].fini*(0.9+0.2*iamDe(m))),Math.round(m.chrono*60*IAM.voit))
m.p=0;m.k=0;m.pret=0;m.sur=0;m.front=[];m.suite=[]
m.mx=[c.cx,c.cy,-99]
m.objC=q.obj?m.objC+1:0
if(m.objC===1)m.delai=1+Math.floor(iamDe(m)*4)
m.riv=iamRivaux(s,a,id,niv)
m.arme=q.obj==='nitro'&&s.tt.coup>1&&iamNitro(s,m,q,niv,C)?1:0}function iamCherche(s,a,id,m,niv,C){const q=s.pl[id],k=IA_TOURS[niv],choses=iamChoses(s,a,id,niv,C),vmax=TT.elan+pieCran(q,'moteur')*TT.moteur
const nb=s.ia.reduce((n,o,i)=>n+(o&&!iamDehors(s.pl[i])?1:0),0)||1
const large=Math.floor(borne(m.fin*IA_BUDGET.arrivees*0.6/(nb*k.fond*24),IAM.front,IA_BUDGET.front))
let reste=iamReste(s)
if(reste<=0)return// Compter les issues pèse autant qu'une image de recherche : jamais les deux au même pas, sinon le premier choix d'une course se voit à l'écran.
if(m.p>=k.fond){iamTranche(s,m,niv,C,vmax,null);return}if(!m.p){const l=touArrivees(s,a,id).filter((c)=>c.ok),b=s.tt.bouge[id]
if(!l.length){m.pret=1;return}const de=[q.x,q.y,b.ex,b.ey,q.way,q.h,0,0,0,-1,0,0,q.voie,q.cw]// Arrêtée deux coups de suite, elle part, quitte à sortir : la règle la remettra au milieu de la route.
m.arrets=b.ex*b.ex+b.ey*b.ey<0.3&&s.tt.coup>2?m.arrets+1:0
for(const c of l){if(niv>1&&iamDe(m)<k.oubli)continue
if(m.arrets>1&&!(c.cx||c.cy))continue
de[7]=c.cx;de[8]=c.cy
iamGarde(m.suite,iamJuge(s,id,m,niv,C,choses,de,c.x,c.y,0,c),large)}iamCompte(s,m,l.length)// Tout oublié ou tout dehors : l'arrivée posée d'avance par la règle, celle de qui ne touche à rien.
if(!m.suite.length){m.pret=1;return}m.p=1;m.k=0;m.front=m.suite;m.suite=[]
m.mx=[m.front[0][7],m.front[0][8],m.front[0][11]]// Poussée dans le raccourci, elle en sort un coup à la fois : le chemin des coups d'après se lit sur la grande route.
if(k.fond===1||(q.voie&&niv<5))iamTranche(s,m,niv,C,vmax,l)
return}while(m.k<m.front.length&&reste>0){const de=m.front[m.k++]
if(de[10]){iamGarde(m.suite,de,large);continue}const l=iamSuites(de,vmax)
for(const c of l)iamGarde(m.suite,iamJuge(s,id,m,niv,C,choses,de,c[0],c[1],m.p,null),large)
const n=l.length*(iamPres(C,niv,de)?2:1)
reste-=n
iamCompte(s,m,n)}if(m.k<m.front.length)return
m.front=m.suite;m.suite=[];m.k=0;m.p++
m.mx=[m.front[0][7],m.front[0][8],m.front[0][11]]}// Les derniers en lice : combien d'issues leur reste-t-il au coup d'après ? C'est ce qui fait lever le pied avant le virage.
function iamTranche(s,m,niv,C,vmax,l){let bon=m.front[0],mieux=-1e9
m.front.slice(0,IAM.regarde[niv]).forEach((n)=>{let v=n[11]
if(!n[10]){let libres=0
const exact=iamPres(C,niv,n)
for(const c of iamSuites(n,vmax)){iamCompte(s,m,exact?2:1);if(!(exact?iamExact(C,n,c[0],c[1]):iamRoule(C,iamCourbe(n[0],n[1],n[5],c[0],c[1]),n[4])).sort)libres++;if(libres>=TT.issues)break}v+=!libres?IAM.mure:libres<TT.issues?IAM.juste:0}if(v>mieux){mieux=v;bon=n}})
let cx=bon[7],cy=bon[8]// Le distrait : son doigt s'arrête une case trop loin, une fois sur trois. Jamais exprès dans le mur : on le verrait tricher à l'envers.
if(niv===1&&l&&iamDe(m)<IA_TOURS[1].oubli){const v=l.filter((c)=>!c.sort&&Math.abs(c.cx-cx)+Math.abs(c.cy-cy)===1)
if(v.length){const c=v[Math.floor(iamDe(m)*v.length)];cx=c.cx;cy=c.cy}}m.mx=[cx,cy,r2(mieux)]
m.front=[];m.suite=[]
m.pret=1}// ----- Son objet : elle l'arme si le coup rapporte plus que l'objet gardé ne protège. Même question à tout niveau, lue plus ou moins finement. -----
const iamDroit=(C,way,de,a)=>{const p=cirAu(C,way+de,0),q=cirAu(C,way+a,0);return Math.abs(angle(Math.atan2(q.ty,q.tx)-Math.atan2(p.ty,p.tx)))}// Le Nitro s'arme avant de choisir : il ajoute des arrivées. Il lui faut une ligne droite, sauf quand elle le traîne depuis trop longtemps.
function iamNitro(s,m,q,niv,C){if(niv===1)return m.objC>m.delai
return iamDroit(C,q.way,15,niv>2?130:80)<(m.objC>IAM.use?1:0.35)}function iamBouclier(s,a,id,m,niv,C){const q=s.pl[id],T=Math.max(0,cirReste(s,C,q))/C.total
let d=IAM.bouclier
for(const w of m.riv){const o=s.pl[w[0]]
if(o.obj&&w[5]<q.way&&d<0.35)d+=IAM.menace
if(conMasse(o)>conMasse(q)&&proche(o.x,o.y,q.x,q.y,30)&&d<0.5)d+=IAM.lourd}return d*(IAM.tour*T+IAM.garde)}// Ce que rapporte l'objet armé ce coup-ci, en coups.
function iamCoup(s,a,id,m,niv,C){const q=s.pl[id],u=m.vise||[0,0]
let v=0// Un piège touche aussi les siens : elle regarde qui la suit avant de poser.
if(q.obj==='huile'||q.obj==='mine'){for(const p of a.players){const o=s.pl[p.id];if(niv>2&&p.id!==id&&allies(a,id,p.id)&&q.way-o.way>0&&q.way-o.way<60)return 0}for(const w of m.riv){const d=q.way-w[5]
if(d<4||d>100)continue
const axe=Math.abs(s.pl[w[0]].off-q.off)<9
v=Math.max(v,-IAM[q.obj]*(niv===2?0.4:axe?0.55:0.2)+(niv>3&&iamDroit(C,q.way,-10,25)>0.3?0.2:0))}}else if(q.obj==='grappin'){let pres=1e9
for(const w of m.riv){const d=w[5]-q.way;if(d>0&&d<TT.grappin*TT.case&&d<pres){pres=d;v=0.6*(niv>2&&iamDroit(C,w[5],10,60)>0.5?0.5:0.8)}}}else if(q.obj==='boulet'){for(const w of m.riv)for(let t=0.25;t<=1;t+=0.25)if(proche(q.x+u[0]*t,q.y+u[1]*t,w[1]+w[3]*t,w[2]+w[4]*t,BOULET.r)){v+=s.pl[w[0]].pieces.length?0.4:0.25;break}}else if(q.obj==='verins'){for(const o of s.sol)if(iamSort(o.n,id+1)>=IA_NIV[niv].aveugle)for(let t=0.2;t<=1;t+=0.2)if(proche(q.x+u[0]*t,q.y+u[1]*t,o.x,o.y,8))v=0.8
if(niv>2&&m.mx[2]<0)v=Math.max(v,0.5)}return v}function iamArme(s,a,id,m,niv,C){if(s.tt.coup<2||!s.pl[id].obj)return 0
if(niv===1)return m.objC>m.delai?1:0
const v=iamCoup(s,a,id,m,niv,C),seuil=niv<4?0.2:iamBouclier(s,a,id,m,niv,C)// Un objet gardé toute la course n'amuse personne : passé cinq coups, elle se contente de moins ; passé huit, de presque rien.
return v>(m.objC>IAM.use+3?0:m.objC>IAM.use?seuil/2:seuil)?1:0}// Rend l'arrivée qu'elle veut, l'objet qu'elle arme et si elle dit « Fini » maintenant. À appeler à chaque pas du choix.
function iamTrace(s,a,id){const q=s.pl[id],niv=iamNiv(a,id),m=iamM(s,a,id)
if(iamDehors(q)||!a.turn.together)return{cx:0,cy:0,arme:0,fini:iamDehors(q)?1:0}
const C=cirDe(s)// Une seule cherche à la fois : quarante chemins pèsent, l'état doit rester petit. L'attente ne change aucun choix.
const libre=!s.ia.some((o,i)=>o&&o.m&&i!==id&&o.m.front.length)
if(m.coup!==s.tt.coup){if(iamReste(s)<=0)return{cx:s.tt.choisi[id].cx,cy:s.tt.choisi[id].cy,arme:0,fini:0};iamOuvre(s,a,id,m,niv,C)}const age=s.pas-m.d,tard=a.turn.timeLeft<m.chrono*(1-IAM.presse)
if(!m.pret&&libre&&(!m.arme||s.tt.choisi[id].arme||age>IAM.arme)){iamCherche(s,a,id,m,niv,C)
if(m.pret){const c=touArrivees(s,a,id).find((o)=>o.cx===m.mx[0]&&o.cy===m.mx[1])
m.vise=c?[r2(c.x-q.x),r2(c.y-q.y)]:[0,0]
if(q.obj!=='nitro')m.arme=iamArme(s,a,id,m,niv,C)// Le tacticien finit tôt quand sa ligne croise celle d'un autre et qu'il a les pare-chocs pour l'imposer ; sinon il laisse les autres parler.
if(niv===5&&m.riv.some((w)=>proche(q.x,q.y,w[1],w[2],40)&&pieCran(q,'parechocs')>pieCran(s.pl[w[0]],'parechocs')))m.fin=Math.min(m.fin,sec(a,2.8))}}return{cx:m.mx[0],cy:m.mx[1],arme:m.arme,fini:(m.pret&&age>=m.fin)||tard?1:0}}// ==================== L'aventure ====================
// Une IA, une tâche : s.av.taches dit qui fait quoi, et deux IA ne visent la même chose que si elle demande du monde. Elle roule ensuite avec la
// main de 70, au même volant. Le niveau se voit à la tâche : prise tard, ratée d'une largeur d'engin, refaite au tour d'après.
const iamHumains=(s,a,id)=>a.players.filter((p)=>p.id!==id&&!p.level&&!(s.pl[p.id].dehors>0))
const iamEveille=(s,a,h)=>s.pl[h.id].vide<sec(a,AV.mou)
const iamPorte=(s,id)=>s.av.choses.some((o)=>o.g==='colis'&&o.de===id&&o.pv>0)// Px de route jusqu'à cette chose, en roulant ; ce qu'on vient de passer est à un tour.
const iamRoute=(C,q,way)=>mod(way-q.way-4,C.total)+4// La même, pour choisir : une chose tout près mais de l'autre côté de la route ne se prend plus qu'au tour suivant.
const iamLoin=(C,q,o)=>{const d=iamRoute(C,q,o[3]);return d<60&&!proche(q.x,q.y,o[1],o[2],d*1.2)?d+C.total:d}// Ce qu'il y a à faire : [clé, x, y, chemin, geste, combien d'IA à la fois, presse]. La clé est 'c' ou 'm' et son numéro.
function iamListe(s,a,id,niv){const v=s.av,f=nivFiche(v.n),L=[],q=s.pl[id],C=cirDe(s),porte=iamPorte(s,id),lie=v.liens&&v.liens.some((l)=>l.id===id)
const chose=(g,geste,max,presse)=>{for(const o of v.choses)if(o.g===g&&o.pv>0&&(g!=='colis'||o.de===PERSONNE))L.push(['c'+o.n,o.x,o.y,o.way,geste,max,presse])}// Une machine bouge : dès le niveau 4, elle va où la machine SERA, une seconde plus loin au plus.
const machine=(m,geste,max,presse)=>{const t=niv>3?Math.min(PAS_S,Math.sqrt(loin2(q.x,q.y,m.x,m.y))/N.V):0
L.push(['m'+m.n,m.x+m.vx*t,m.y+m.vy*t,m.way+(m.v||0)*t,geste,max,presse])}
if(lie){chose('grille','',9,9);return L}if(porte){chose('quai','',9,9);return L}const boss=f.sorte==='boss'&&s.mac.find((m)=>BOSS[m.sorte])// La Broyeuse ne craint aucun choc, et son tapis avale qui s'en approche : on ne vise que ses épaves.
if(boss&&boss.sorte!=='broyeuse')machine(boss,'cogne',9,advFaible(s,boss)?3:1)
if(f.sorte==='livrer'){const nb=a.players.filter((p)=>p.level).length,chargees=a.players.filter((p)=>p.level&&iamPorte(s,p.id)).length
if(chargees<Math.ceil(nb*IAM_TACHE.porteurs)){chose('colis','',1,3);chose('depot','',3,2)}}chose('balise','derape',1,3);chose('cle','',1,3)
chose('mur','cogne',2,2);chose('epave','cogne',1,f.sorte==='escorter'?3:2)
if(q.obj==='grappin')chose('saisi','tire',2,3)
if(f.sorte==='tirer'&&L.length)return iamPermis(s,id,L)      // son Grappin est là : courir après une machine le ferait casser
chose('pointes','',1,f.sorte==='escorter'?3:0.5)// Une seule tient la plaque, la première : les autres visent la porte pendant qu'elle est tenue.
if(f.sorte==='tenir'){const tenue=v.choses.some((o)=>o.g==='plaque'&&o.t>PAS_S)
chose('plaque','',1,tenue?1:3)
for(const o of v.choses)if(o.g==='porte'&&o.t>0)L.push(['c'+o.n,o.x,o.y,o.way,'',8,tenue?3:0.5])}if(niv>1&&f.sorte!=='cogner')chose('coffre','cogne',2,0.5)
if(niv===2)for(const c of s.caisses)if(!c.t)L.push(['c'+c.n,c.x,c.y,c.way,'',1,1])// Les machines : le contrat d'abord ; ailleurs, celle qui colle à un humain, et de plus près encore s'il porte quelque chose.
for(const m of s.mac){if(m===boss||m.dehors>0||m.sorte==='fourgon')continue
let presse=f.sorte==='cogner'&&m.sorte===f.mac[0]?3:0.8
if(v.choses.some((o)=>o.g==='colis'&&o.de===MACHINE&&o.pv-1===m.n))presse=3       // elle emporte un colis : un choc, elle le rend
if(niv>3)for(const h of iamHumains(s,a,id))if(proche(m.x,m.y,s.pl[h.id].x,s.pl[h.id].y,45))presse+=iamPorte(s,h.id)?1.5:0.6
machine(m,'cogne',MACHINES[m.sorte]&&MACHINES[m.sorte].pc>1?2:1,presse)}return iamPermis(s,id,L)}function iamPermis(s,id,L){const m=s.ia[id].m;return L.filter((t)=>t[0]!==m.banni||m.banniT<s.pas)}// Les deux contrats qui s'apprennent avec un objet : verser l'huile devant le fourgon, accrocher l'engin saisi. A part par la main de 70, comme le reste.
function iamAppuie(s,a,id,q){// Un appui, puis un relâché : A tenu sans fin ne comptait qu'une fois, et un premier essai refusé laissait l'engin passer devant sa prise.
if(s.pas%8)return
if(q.obj==='grappin'&&nivPrise(s,a,id))s.ia[id].tire=2
if(nivFiche(s.av.n).n!==5)return
const m=q.obj==='huile'&&s.mac.find((o)=>o.sorte==='fourgon')
if(!m)return
const d=mod(q.way-m.way,cirDe(s).total)// Il change de côté toujours aux mêmes endroits : dès le niveau 3, elle connaît sa ligne et verse d'avance ; avant, seulement quand il arrive.
if(d>25&&d<(iamNiv(a,id)>2?460:90)&&Math.abs(q.off-nivLigne(cirDe(s),q.way-12))<6&&!s.sol.some((o)=>o.g==='huile'&&proche(o.x,o.y,q.x,q.y,70)))s.ia[id].tire=2}// Rend où aller et comment, ou null : rien à faire, elle court et offre son aspiration.
function iamTache(s,a,id){const v=s.av,q=s.pl[id],niv=iamNiv(a,id),k=IA_TACHES[niv],m=iamM(s,a,id)
if(!v||v.etat!=='roule'){m.tache='';m.prend=0;return null}iamAppuie(s,a,id,q)
if(nivFiche(v.n).sorte==='devancer')return null                  // contre les Chasseurs, sa tâche est de courir
const C=cirDe(s)
if(nivFiche(v.n).n===5){                                        // le fourgon : rouler sur sa ligne, l'huile en main
if(!q.obj)return null
const w=q.way+30,l=advSur(C,w,nivLigne(C,w))
return{x:r2(l[0]),y:r2(l[1]),way:w,mot:'',geste:''}}const L=iamListe(s,a,id,niv)
let t=L.find((o)=>o[0]===m.tache)
if(t){const d=iamRoute(C,q,t[3])
if(d<m.mieux-6){m.mieux=d;m.depuis=s.pas}// Manquée d'une largeur d'engin : passé à côté, elle refait le tour et ne se trompe plus.
if(d>C.total*0.6&&m.mieux<40){m.mieux=d;m.rate=0}if(s.pas-m.depuis>IAM_TACHE.lasse){m.banni=m.tache;m.banniT=s.pas+IAM_TACHE.banni;t=null}}if(!t){v.taches=v.taches.filter((o)=>o.id!==id)
if(m.tache!==''||!m.prend){m.tache='';m.prend=s.pas+(iamPorte(s,id)?1:sec(a,iamEntre(m,k.prend)))}if(s.pas<m.prend)return null
let mieux=-1e9
const hum=iamHumains(s,a,id).filter((h)=>iamEveille(s,a,h))
for(const o of L){const pris=v.taches.filter((x)=>x.n===+o[0].slice(1)).length
if(pris>=o[5])continue// Celle qu'un humain est en train d'atteindre est à lui ; à deux, il vaut mieux l'aider.
const lui=hum.some((h)=>proche(s.pl[h.id].x,s.pl[h.id].y,o[1],o[2],IAM_TACHE.humain))
if(lui&&o[5]===1)continue
const n=o[6]*3-iamLoin(C,q,o)/45+(lui&&o[5]>1&&o[5]<9?1.5:0)+iamDe(m)*0.1
if(n>mieux){mieux=n;t=o}}if(!t){m.prend=s.pas+12;return null}m.tache=t[0];m.depuis=s.pas;m.prend=0;m.mieux=iamRoute(C,q,t[3])
m.rate=iamDe(m)<k.rate?(iamDe(m)<0.5?-1:1):0
v.taches.push({id,n:+t[0].slice(1)})}let cote=m.rate,geste=t[4]
if(geste==='derape'&&!cote)s.ia[id].derape=1
if(iamLaisse(s,a,id,m)&&proche(q.x,q.y,t[1],t[2],IAM_TACHE.vise*2)){cote=cote||1;geste='loin'}const p=cirAu(C,t[3],0),o=cote*IAM_TACHE.rate
return{x:r2(t[1]-p.ty*o),y:r2(t[2]+p.tx*o),way:t[3],mot:'',geste,n:+t[0].slice(1)}}// Le dernier geste d'un contrat appartient aux gens : elle passe à côté pendant 3 s. S'ils sont là et dorment tous, elle ne finit jamais à leur place.
function iamLaisse(s,a,id,m){if(s.av.but-s.av.fait>1){m.dernier=0;return false}const h=iamHumains(s,a,id)
if(!h.length)return false
if(!m.dernier)m.dernier=s.pas
return s.pas-m.dernier<sec(a,AV.lache)||!h.some((p)=>iamEveille(s,a,p))}// ===== 75 : le son. Un groupe de scène au bord d'une route chaude, et un atelier derrière (conception/son.md) =====
// Tous les modules appellent son() et sonVibre() ; ils rangent, sonJoue() tranche une fois par pas : le plus grave de deux faits du même
// instant n'est connu qu'à la fin. Aucun limiteur ici : au-delà de huit par seconde, le SDK trie par SON_FICHE.prio (H2).
// Aucun ronron de moteur (H4) : à huit, c'est un aspirateur. La basse de la musique le joue pour tous, relance dit le reste.
// ----- Qui varie, qui a sa hauteur, qui passe devant -----
// 'derap' et 'choc' sont des noms de travail : trois variantes à tour de rôle, le même bruit fatigue en une minute (H13).
const SON_DERAPS=['derap1','derap2','derap3'],SON_CHOCS=['choc1','choc2','choc3']// Crans de moteur et de réservoir réunis, de 0 à 6 : au troisième tour, on entend que l'engin a changé. Toujours dans la gamme des places (Y13).
const SON_RELANCE=[0,2,4,7,9,12,12]// À la hauteur de la place : ce qui arrive à quelqu'un. relance et piece n'y sont pas, leur hauteur dit déjà le cran (un son, un sens, H9).
const SON_PLACE=['hit','perd','accroche','grappin','nitro','pare','revient','tete','arrivee','refus']// Passent même pendant un silence voulu : la règle de la course, et l'arrivée des suivants.
const SON_REGLE=['power','dernier','menace','elimine','compte','trace','alarme','arrivee']// Le malheur de quelqu'un ne se tait que pour un fait plus grave qui lui arrive à lui : deux engins qui se cognent s'entendent tous les deux.
const SON_MAL=['hit','perd','eau','accroche']// Une machine de la Régie conduit comme nous (20), sans ces quatre bruits : ils disent « un joueur vient de réussir ».
const SON_JOUEUR=['derap','relance','saut','revient']// Le même coup reçu par une machine est une réussite pour nous : de la tôle, jamais le son de ma perte (H9).
const SON_MACHINE={hit:'choc',accroche:'choc'}
const SON_PILOTE=['derap','relance','choix','refus']// Un fait, un son : le premier fait taire les autres du même pas.
const SON_TAIT={elimine:['eau','boom','hit','perd','tete','menace'],dernier:['tour','tete'],arrivee:['tour','tete'],menace:['tete'],eau:['hit','choc'],boom:['hit','choc'],perd:['hit','choc'],hit:['choc'],accroche:['hit','grappin'],pare:['hit','choc','boom'],nitro:['relance'],piece:['caisse'],choix:['caisse'],power:['caisse','piece'],   // la caisse qui donne : on entend ce qu'elle donne
}
const SON_ECART={tete:4,derap:1,relance:0.5,power:10},SON_SERIE=1,SON_CALME={elimine:0.6,arrivee:0.5}   // s à la montre : entre deux du même nom, pour enchaîner l'or, de silence
// ----- Ranger -----
const sonNeuf=()=>({file:[],vib:[],libre:[],derap:0,choc:0,serie:0,qui:PERSONNE,serieT:-999,vu:{tete:-999,derap:-999,relance:-999,power:-999},calme:0})// L'état naît avec son: {} (CONTRAT §3) : la première demande le remplit.
const sonDe=(s)=>{if(!s.son.file)s.son=sonNeuf();return s.son}// La seule porte des sons du jeu. o.p : une place, ou PERSONNE ; o.step : 0 à 12, ou les crans réunis pour 'relance'.
function son(s,nom,o){const p=o&&o.p!==undefined?o.p:null,step=(o&&o.step)||0,f=sonDe(s).file
if(p!==null&&p<0&&SON_JOUEUR.includes(nom))return// NOTE 2026-12 : mesuré à huit IA, gomme et turbos faisaient à eux seuls 6,6 demandes par seconde et couvraient les chocs. « C'est chargé » et « ça
// part » ne renseignent que leur pilote : une IA n'en a pas besoin, et seul contre sept, on n'entend plus que les siens. Au tracé, pareil pour « fini ».
if(p>=0&&s.ia[p]&&SON_PILOTE.includes(nom))return
const x={nom:(p!==null&&p<0&&SON_MACHINE[nom])||nom,p:p===null||p<0?PERSONNE:p,step}// Sans hauteur de place, deux fois le même nom au même pas ne font qu'un bruit : le plus haut.
const y=f.find((z)=>z.nom===x.nom&&(z.p===x.p||!SON_PLACE.includes(x.nom)))
if(!y)f.push(x)
else if(step>y.step)y.step=step}// La vibration d'une place. Le SDK n'en joue qu'une à la fois et ignore la suivante : dans un même pas, la plus longue, donc la plus grave, passe.
function sonVibre(s,id,ms){if(id<0)return
const l=sonDe(s).vib,v=l.find((x)=>x.id===id)
if(!v)l.push({id,ms})
else if(ms>v.ms)v.ms=ms}// ----- Trancher -----
const sonSeTait=(x,file)=>file.some((y)=>SON_TAIT[y.nom]&&SON_TAIT[y.nom].includes(x.nom)&&(y.nom==='elimine'||y.p===x.p||!SON_MAL.includes(x.nom)))// Une fois par pas, tout à la fin, scène de fin comprise.
function sonJoue(s,a){const S=sonDe(s),file=S.file,vib=S.vib
S.file=[];S.vib=[]// La victime le sent même quand le son se tait. NOTE 2026-12-30 (C17) : le SDK jette une vibration tant que la précédente dure ; la caisse ou le
// turbo faisait taire le coup reçu juste après. Un coup attend donc la place, une demi-seconde au plus ; le reste se tait.
for(const p of a.players)if(S.libre.length<=p.id)S.libre.push(0)
for(const v of vib){const p=a.players[v.id],libre=S.libre[v.id]
if(!p)continue
if(s.pas>=libre){a.rumble(p,v.ms);S.libre[v.id]=s.pas+Math.ceil(v.ms*0.06)+7}else if(v.ms>=200&&libre-s.pas<16)sonVibre(s,v.id,v.ms)}for(const x of file){if(sonSeTait(x,file)||(s.pas<S.calme&&!SON_REGLE.includes(x.nom)))continue
let nom=x.nom,step=x.step
if(SON_ECART[nom]){if(s.pas-S.vu[nom]<sec(a,SON_ECART[nom])){if(nom!=='power')continue
nom='piece';step=12                        // à huit, « tout est monté » revient souvent : le grand départ reste rare, la pièce sonne au plus haut
}else S.vu[nom]=s.pas}if(nom==='derap')nom=SON_DERAPS[S.derap++%3]
else if(nom==='choc')nom=SON_CHOCS[S.choc++%3]
else if(nom==='relance')step=SON_RELANCE[borne(step,0,6)]
else if(nom==='coin'){S.serie=x.p===S.qui&&s.pas-S.serieT<sec(a,SON_SERIE)?Math.min(12,S.serie+1):0
S.serieT=s.pas;S.qui=x.p;step=S.serie}// Le cri de la pièce remplit le trou : après une explosion, et après le premier arrivé.
if(nom==='elimine'||(nom==='arrivee'&&s.arrivee===s.pas))S.calme=s.pas+sec(a,SON_CALME[nom])
if(x.p>=0&&SON_PLACE.includes(nom))a.sfx(nom,step?{seat:x.p,step}:{seat:x.p})
else if(step)a.sfx(nom,step)
else a.sfx(nom)}}// La tension, pour a.intensity : à 1, « Dernier tour » remplace « Plein gaz ». Seulement des états qui durent, jamais l'écart entre deux engins, qui clignote.
function sonTension(s){if(s.ensemble){if(s.av.etat!=='roule')return 0.5
const m=s.mac.find((x)=>BOSS[x.sorte]&&x.pv>0)
return s.phase===2||(m&&m.phase>=BOSS[m.sorte].phases.length)?1:0.5}const sortis=s.pl.filter((q)=>q.saute>0).length
return s.phase===2||s.arrivee>=0||(sortis>0&&s.pl.length-sortis<=3)?1:0.5}// ----- La boîte à sons : 46 noms sur 48 -----
// Ce qui monte me sert, ce qui descend me coûte. Deux triangles qui frottent : moteur ; bruit bref et grave : tôle ; triangle qui glisse sous
// 900 Hz : gomme ; suite de bruits secs : clé à choc ; sinus de cloche : la règle de la course. Ni onde carrée ni dents de scie (Q11).
// H7 veut ce bloc en toutes lettres dans Arcadian.game : 90 écrit « sound: SON_FICHE, » et construire.js l'y recopie tel quel.
// ---------- 78 : ce que l'écran et le téléphone disent à chacun (préfixe lec, SPEC §83) ----------
// La fiche, le moment, le conseil, les repères, les boutons, les annonces, les messages, et la place des pseudos.
//
// Une phrase n'est dite que si elle est vraie à l'instant où elle paraît : chacune interroge la règle elle-même (objPeut, objVise, conVise,
// piePlace, touArrivees), jamais une copie. Tout lit, sauf lecPas, qui tient la mémoire des conseils dans s.lec : aucune règle ne la regarde.
// Longueurs tenues (Y45) : nom de ligne 12 signes, conseil 26, raison 40, refus 16.
const LEC={parait:120,part:140,virage:65,mene:45,      // px devant l'engin : un conseil paraît, puis s'en va (à 47 px/s, 90 px ne laissaient que 1,9 s pour lire) ; entrée d'un virage ; où mène la flèche
suit:60,lache:80,boulet:34,chute:[18,46],  // px d'un rival qu'un objet toucherait, lache : quand le conseil est déjà là
appris:100,leve:1.5,courbe:0.5,droite:0.3,  // px roulés en dirigeant ; s pouce levé ; radians de route sur 30 px : un virage, une ligne droite
tient:2.5,renonce:12,garde:4,                 // s : un conseil se lit, puis se tait s'il n'est pas suivi ; « Garde ton objet » une seule fois
tours:3,parties:2,su:2,sauts:4,bond:30,   // au-delà, on sait ; sauts : cibles d'un contrat atteintes ; bond : px d'un but qui change
repere:12,nomme:6,serre:4,                    // s d'un repère au départ, puis d'une chose neuve ; joueurs au-delà desquels la fiche se serre
}
const LEC_FAM={moteur:'Moteur',pneus:'Pneus',parechocs:'Pare-chocs',reservoir:'Réservoir'}
const LEC_OBJ={huile:'Huile',grappin:'Grappin',mine:'Mine',boulet:'Boulet',nitro:'Nitro',verins:'Vérins'}
const LEC_A={huile:"Lâcher l'huile",grappin:'Accrocher',mine:'Poser la mine',boulet:'Lancer le boulet',nitro:'Foncer',verins:'Sauter'}
const LEC_FAIS={huile:"Lâche l'huile",grappin:'Accroche',mine:'Pose la mine',boulet:'Lance le boulet',nitro:'Fonce',verins:'Saute'}
const LEC_ARME={huile:"l'huile",grappin:'le grappin',mine:'la mine',boulet:'le boulet',nitro:'la nitro',verins:'les vérins'}// Au singulier devant un compte, comme « Tour 3/8 » : au pluriel, « Balises 12/22 » passe les douze signes et « Machines 10/12 » aussi.
const LEC_COMPTE={livrer:['Colis','item:colis'],balises:['Balise','item:balise'],cogner:['Cible','item:vigile'],pousser:['Mur','item:mur'],tirer:['Épave','item:epave'],escorter:['Étape','item:camion'],devancer:['Tour','item:chasseur'],tenir:['Porte','item:plaque'],boss:['Coups','item:horloge']}
const LEC_POURQUOI={livrer:'Un colis déposé avance le contrat',balises:'Chaque balise compte pour tous',cogner:'Hors d\'état, elle compte pour tous',pousser:'Prends de l\'élan avant de taper',tirer:'À plusieurs, elle vient plus vite',escorter:'Le camion attend que la route soit libre',devancer:'Devant eux à la ligne, le tour compte',tenir:'Tiens-la pendant que l\'autre passe',boss:'C\'est là qu\'il encaisse'}// Le contrat des plaques donne deux rôles à la même équipe : la raison suit l'ordre, pas le contrat.
const LEC_MOTIF={'Attends l\'ouverture':'Quelqu\'un doit tenir la plaque','Passe la porte':'Elle ne reste pas ouverte'}
const LEC_BOSS={huissier:'Huissier',broyeuse:'Broyeuse',lame:'Lame',collecteur:'Collecteur'}
const lecS=(a,pas)=>Math.max(0,pas)/a.realSeconds(100)*100                 // des pas aux secondes à la montre
const lecRoule=(q)=>q.arrive===0&&q.saute===0
const lecChoix=(s)=>s.tours&&s.tt!==null&&s.tt.k===0                     // au tracé : on choisit, rien ne roule
const lecTete=(s)=>s.pl.reduce((m,q)=>Math.max(m,q.tour),0)                  // tours finis par le plus avancé
const lecCompte=(mot,n,max)=>mot+' '+n+'/'+max// ----- La fiche -----
// L'usine et les pièces se lisent ensemble : ce qui compte est le cran, pas d'où il vient.
// Muette : le noyau tient toute hausse pour un gain, et passer 1er à 2e s'affichait « +1 » en vert (regard neuf, 30/12).
// Celui qui va exploser : sa place passe au rouge, l'explosion à la place du podium. Le mot « Dernier » reste jaune : le SDK n'a qu'une couleur d'état.
const lecRang=(s,a,q)=>{const d=lecDernier(s,a)===q;return{id:'place',art:d?'signe:explose':'signe:place',label:'Place',n:q.place,tone:d?'bad':'accent',note:'sur '+s.pl.length,quiet:true}}
const lecTour=(s,q)=>({id:'tour',art:'signe:tour',label:'Tour',n:Math.min(q.tour+1,s.nt),max:s.nt,tone:'muted',quiet:true})
const lecFamilles=(q)=>FAMILLES.map((f)=>({id:f,art:'item:'+f,label:LEC_FAM[f],n:pieCran(q,f),max:PIECE.cran}))// La caisse, pas le moteur : « moteur 6 » se lisait « mon moteur est au niveau 6 » (regard neuf, 30/12).
const lecPieces=(q)=>({id:'pieces',art:'item:malle',label:'Équipement',n:q.pieces.length,max:PIECE.max})// L'élan en cases, celui que le prochain coup garde : la longueur du dernier déplacement.
function lecElan(s,q){const b=s.tt&&s.tt.bouge[q.id],n=b?Math.max(Math.abs(b.ex),Math.abs(b.ey)):0
return{id:'elan',art:'signe:elan',label:'Élan',n:Math.round(n),quiet:true}}function lecLignes(s,a,q){const peu=s.pl.length<3
if(s.ensemble){// Le compte de l'équipe est au bandeau, une fois pour tous : sur huit fiches, il se lisait comme le sien (v1).
const v=s.av
return(peu?lecFamilles(q):[lecPieces(q)]).concat(v?[{id:'essais',art:'signe:essai',label:'Essais',n:v.essais,max:AV.essais,quiet:true}]:[])}// Au tracé à deux, « Tour » cède sa ligne : la bande le dit déjà, et six lignes sont la borne (Y44).
// NOTE 2026-12-30 : à cinq et plus aussi. Sans leur nom, la place, le rond du tour et son nombre se lisaient d'un trait, « 501 ».
const serre=s.pl.length>LEC.serre,rang=lecRang(s,a,q)
if(s.tours)return peu?[rang,lecElan(s,q),...lecFamilles(q)]:serre?[rang,lecPieces(q),lecElan(s,q)]:[rang,lecTour(s,q),lecPieces(q),lecElan(s,q)]
return peu?[rang,lecTour(s,q),...lecFamilles(q)]:serre?[rang,lecPieces(q)]:[rang,lecTour(s,q),lecPieces(q)]}// Dernier en élimination : le seul mot qui se pose sur une fiche, sans temps, donc sans la griser. À l'eau, rien : 1,2 s ne vaut pas d'effacer ses nombres.
function lecEtat(s,a,q){if(q.saute>0)return null                                                       // le noyau écrit « Éliminé » lui-même
if(q.arrive>0)return{text:'Arrivé'}
return lecDernier(s,a)===q?{text:'Dernier'}:lecChoix(s)&&s.tt.choisi[q.id].fini?{text:'Fini'}:null}function lecPanneau(s,a,p){const q=s.pl[p.id]
if(!q)return{life:null,rows:[],has:[],role:null,status:null}
const o=q.obj||(q.act&&q.act!=='pose'&&LEC_OBJ[q.act]?q.act:'')
return{life:null,rows:lecLignes(s,a,q),has:(o&&lecRoule(q)?[{id:'objet',art:'item:'+o,label:LEC_OBJ[o]}]:[]).concat(s.av&&nivColis(s,q.id)?[{id:'colis',art:'item:colis',label:'Colis'}]:[]),role:null,lead:!s.ensemble&&q.place===1&&q.saute===0&&s.pl.every((r)=>r===q||r.place>1),status:s.ensemble?null:lecEtat(s,a,q),}}// ----- L'option « Dernier » : qui saute si l'on passait la ligne maintenant -----
const lecSaute=(s,a)=>!s.tours&&!s.ensemble&&a.opt.dernier==='saute'// Seulement dans un tour qui explose : avant, dernier ne coûte rien, et l'anneau rouge ne doit rien promettre de faux.
const lecEnCourse=(s)=>s.pl.filter(lecRoule).sort((p,q)=>p.place-q.place||s.ordre.indexOf(p.id)-s.ordre.indexOf(q.id))   // la place montrée : l'ordre vrai change dix fois par seconde
function lecDernier(s,a){if(!lecSaute(s,a)||s.saut.tour<=0||s.scene>0||lecTete(s)<s.saut.tour-1)return null
const l=lecEnCourse(s)// Le premier passé, seuls comptent ceux qui n'ont pas franchi la ligne, et leur vraie distance : la place montrée retarde de trois dixièmes.
if(s.saut.t>=0)return l.filter((q)=>q.tour<s.saut.tour).reduce((m,q)=>(m&&m.way<=q.way?m:q),null)
return l.length>1?l[l.length-1]:null}// ----- Le moment : où en est la course du premier, et ce qui vient. La fiche parle de moi, la bande parle de tous -----
// NOTE 2026-12-29 : « Tour 10 sur 12 » passe les douze signes ; à dix tours et plus, la forme courte.
const lecEnTour=(n,max)=>(max>9?'Tour '+n+'/'+max:'Tour '+n+' sur '+max)// NOTE 2026-12-30 : sans `of`, donc sans barre. Elle se remplissait jusqu'à l'étape d'après et se lisait comme l'avancée de la course ; elle ne sert plus qu'à un temps qui s'écoule.
const lecTours=(art,label,left)=>({art,label,left:Math.max(1,left),unit:'tours'})
const lecSecs=(a,art,label,pas,de)=>({art,label,left:lecS(a,pas),of:Math.max(1,lecS(a,de))})
function lecMoment(s,a){if(s.scene>0||s.done)return{now:{art:'signe:arrivee',label:s.ensemble?'Fin':'Arrivée'},next:null,hot:false,clock:false}// On compte en tours : la durée du bandeau n'est qu'un filet, et « 3:12 » se lisait comme le temps qui reste (SPEC Y51).
const m=s.ensemble?lecMomentAve(s,a):lecMomentCourse(s,a)
return m&&{...m,clock:false}}function lecMomentCourse(s,a){const fini=lecTete(s),n=Math.min(fini+1,s.nt),dernier=n>=s.nt
const now=s.tours?(lecChoix(s)?{art:'signe:trace',label:'Trace'}:{art:'signe:elan',label:'Ça roule'}):{art:'signe:tour',label:dernier?'Dernier tour':lecEnTour(n,s.nt)}
if((s.arrivee>=0||(s.tours&&s.minuterie>0))&&!lecSaute(s,a)){   // au tracé, la limite de temps ferme aussi sans arrivée
const rentres=lecRentres(s,a)||(s.tours?now:{art:'signe:arrivee',label:'Arrivée'})// Au tracé, on ferme après un nombre de coups : « 2 tours » se lirait en tours de piste. Le mot le dit donc lui-même.
if(s.tours){const c=Math.max(1,s.minuterie);return{now:rentres,next:{art:'signe:ferme',label:c>1?'Fin, '+c+' coups':'Dernier coup',here:true},hot:true}}return{now:rentres,next:lecSecs(a,'signe:ferme','Fermeture',s.minuterie,sec(a,COURSE.ferme)),hot:true}}if(lecSaute(s,a)&&s.saut.tour>0&&s.arrivee<0){// Qui, pas seulement quand : « ZOE dans 1 tour », l'explosion dessinée devant. Douze signes, la borne du bandeau.
const q=lecDernier(s,a),qui=q?Array.from(a.players[q.id].name).slice(0,12).join(''):'Explosion'
if(s.saut.t>=0)return{now,next:{art:'signe:explose',label:qui,left:lecS(a,s.saut.t)},hot:true}
return{now,next:lecTours('signe:explose',qui,s.saut.tour-fini),hot:s.saut.tour-fini<2}}// Au tracé, le présent dit s'il faut tracer ou regarder : le tour vient à côté, au même mot qu'en Course.
if(s.tours)return{now,next:{art:dernier?'signe:dernier':'signe:tour',label:dernier?'Dernier tour':lecEnTour(n,s.nt),here:true},hot:false}
if(dernier)return{now,next:{art:'signe:arrivee',label:'Arrivée',here:true},hot:false}// La première bascule : on se monte, puis les caisses donnent surtout de quoi se gêner (pieObjets). Ni « Plus d'objets », qui se lit aussi « il n'y en a plus », ni « Objets » : il y en a déjà.
if(fini<BAT_MONTE&&s.jour.length&&a.opt.caisses!=='rares')return{now,next:lecTours('item:caisse','Bagarre',BAT_MONTE-fini),hot:false}
return{now,next:lecTours('signe:dernier','Dernier tour',s.nt-n),hot:false}}// En équipes, c'est le nombre de voitures rentrées qui gagne : celui de l'équipe la plus avancée.
function lecRentres(s,a){const l=[],vu=[]
for(const q of s.pl){const c=a.side(q.id);if(c<0)return null;l[c]=(l[c]||0)+1;vu[c]=(vu[c]||0)+(q.arrive>0?1:0)}return{art:'signe:arrivee',label:lecCompte('Rentrées',Math.max(...vu.map((v)=>v||0)),EQUIPE[Math.min(...l.filter((v)=>v>0),EQUIPE.length-1)])}}function lecMomentAve(s,a){const v=s.av
if(!v)return null
const f=nivFiche(v.n),m=LEC_COMPTE[f.sorte]||LEC_COMPTE.cogner
if(v.etat==='gagne')return{now:{art:m[1],label:'Rempli'},next:null,hot:false}
if(v.etat==='rate')return{now:{art:'signe:essai',label:v.essais>0?'Nouvel essai':'Fin'},next:null,hot:true}
if(v.etat==='prepare')return{now:{art:m[1],label:f.boss?LEC_BOSS[f.boss]:'Contrat '+v.n},next:lecSecs(a,'signe:tour','Départ',sec(a,AV.prepare)-v.t,sec(a,AV.prepare)),hot:false}
return{now:{art:f.boss?'signe:'+f.boss:m[1],label:lecCompte(m[0],Math.floor(v.fait),v.but)},next:lecSecs(a,'item:horloge','Fin',v.horloge,v.max||sec(a,f.temps)),hot:lecS(a,v.horloge)<=AV.rouge}}// ----- Les conseils : une seule chose, faisable maintenant ; ce qu'on sait ne se redit pas -----
// Chacun rend { art, text, why, at } ou null. `tenu` : il est déjà à l'écran, il s'en va donc plus loin qu'il n'est venu.
const lecDit=(art,text,why,at)=>({art,text,why,at:at||null})
const lecEnPiste=(s,q)=>lecRoule(q)&&q.dehors===0&&q.tete===0
const lecDevant=(C,q,way)=>mod(way-q.way,C.total)                          // px de route jusque-là, toujours positif
// NOTE 2026-12-30 : dans le raccourci, elle visait tout droit au-delà de sa sortie, hors de la piste ; conDevant suit la route jusqu'au bout.
const lecPoint=(C,q,d)=>{const p=conDevant(C,q,d);return[r2(p.x),r2(p.y)]}
function lecTourne(C,way){const u=cirAu(C,way,0),v=cirAu(C,way+30,0);return Math.abs(angle(Math.atan2(v.ty,v.tx)-Math.atan2(u.ty,u.tx)))}function lecDiriger(s,a,q,C){if(q.loin>=LEC.appris&&q.vide<=sec(a,LEC.leve))return null
return lecDit('signe:tour','Dirige vers la flèche',"L'engin accélère tout seul",lecPoint(C,q,LEC.mene))}// La plus facile de la prochaine rangée, celle qui s'ouvrira vraiment : un objet en main ferme les fûts, une famille pleine brûle la pièce.
function lecCaisse(s,a,q,C,tenu){if(s.faits[q.id].pris>=LEC.su||q.voie||s.phase>1)return null// Une caisse vide compte si elle rouvre avant que j'y sois, une fois sa silhouette montrée : avant, son contenu n'est pas tiré.
const l=s.caisses.filter((c)=>c.t<=Math.min(sec(a,CAISSE.montre),lecDevant(C,q,c.way)/N.V)&&(LEC_FAM[c.c]?piePlace(q,c.c):!q.obj)).map((c)=>{const o=cirSitue(C,c.x,c.y,c.way,0).off;return{c,o,d:lecDevant(C,q,c.way),e:Math.abs(o-q.off),p:0}}).filter((v)=>{v.p=lecPrise(s,C,q,v)?1:0;return v.d<(tenu?LEC.part:LEC.parait)&&(tenu||!v.p)}).sort((u,v)=>u.p-v.p||(u.c.rang===v.c.rang?u.e-v.e:u.d-v.d))
if(!l.length)return null// Déjà conseillée, elle reste tant qu'elle est pleine : la flèche et l'image passaient d'une caisse à l'autre trois fois par rangée.
const M=tenu&&s.lec?s.lec.pl[q.id]:null,c=((M&&l.find((v)=>v.c.x===M.cx&&v.c.y===M.cy))||l[0]).c
return lecDit('item:'+c.c,'Prends une caisse',LEC_FAM[c.c]?'Une pièce, que tu gardes':'Un objet, à lancer',[c.x,c.y])}// Un rival y roule déjà tout droit, devant moi : elle sera vide quand j'y serai. Sans cela, à huit, quatre caisses conseillées sur cinq étaient prises.
const lecPrise=(s,C,q,v)=>s.pl.some((r)=>{const w=r===q||!lecRoule(r)||r.voie?0:lecDevant(C,q,r.way);return w>0&&w<v.d&&Math.abs(r.off-v.o)<CAISSE.r})// L'entrée du virage, pas le virage : le geste se commence avant.
function lecDeraper(s,a,q,C,tenu){const F=s.faits[q.id]
if(F.turbos>=LEC.su||F.pris<1||q.voie||q.huile||q.air)return null
if(q.der)return lecDit('item:derapage','Dérape dans le virage','Tiens, puis lâche : tu accélères',lecPoint(C,q,LEC.mene/2))
for(let d=0;d<=LEC.virage+(tenu?PISTE.section*2:0);d+=PISTE.section*2)if(lecTourne(C,q.way+d)>LEC.courbe)return lecDit('item:derapage','Dérape dans le virage','Tiens, puis lâche : tu accélères',lecPoint(C,q,d+ENGIN.long/2))
return null}// Le verbe du bouton, au seul instant où l'objet en main toucherait quelqu'un.
function lecLancer(s,a,q,C,tenu){if(!q.obj||(s.lec&&s.lec.pl[q.id].jet>=LEC.su)||objPeut(s,a,q.id))return null
const o=q.obj,dit=(why,r)=>lecDit('item:'+o,LEC_FAIS[o],why,r?[r2(r.x),r2(r.y)]:null),nom=(r)=>a.players[r.id].name
if(o==='nitro'){for(let d=0;d<LEC.suit;d+=PISTE.section*3)if(lecTourne(C,q.way+d)>LEC.droite)return null;return dit('La ligne est droite devant toi',null)}if(o==='grappin'){const r=corps(s,objVise(s,a,q.id));return r&&r.id>=0?dit(nom(r)+' est juste devant',r):null}let bon=null
for(const r of s.pl){if(r===q||!lecRoule(r)||!conVise(s,a,q,r))continue
const d=r.way-q.way,pres=Math.sqrt(loin2(q.x,q.y,r.x,r.y))
const va=o==='boulet'?pres<LEC.boulet:o==='verins'?d>LEC.chute[0]&&d<LEC.chute[1]:d<-ENGIN.long/2&&d>-(tenu?LEC.lache:LEC.suit)
if(va&&(!bon||pres<bon.pres))bon={r,pres}}if(!bon)return null
return dit(o==='boulet'?nom(bon.r)+' est tout près':o==='verins'?'Retombe sur '+nom(bon.r):nom(bon.r)+' te suit de près',bon.r)}const lecGarder=(s,a,q)=>(q.obj&&s.faits[q.id].perdues>0?lecDit('item:'+q.obj,'Garde ton objet','Il casse à la place de ta pièce'):null)// Élimination : il revient à chaque fois, même à qui sait. C'est la seule chose qui presse.
function lecDoubler(s,a,q,C,tenu){if(lecDernier(s,a)!==q)return null// Le plus proche devant, et encore bon à prendre : qui a franchi la ligne ne se double plus.
const r=lecEnCourse(s).filter((o)=>o.way>q.way&&(s.saut.t<0||o.tour<s.saut.tour)).reduce((m,o)=>(m&&m.way<=o.way?m:o),null)
return!r||r.way-q.way>(tenu?LEC.lache:LEC.suit)?null:lecDit('signe:explose','Double '+a.players[r.id].name,'Le dernier explose à la ligne',[r2(r.x),r2(r.y)])}// Seule parade à donner tout de suite : le câble tient deux secondes, et rien d'autre ne dit qu'il se casse.
function lecCasser(s,a,q){return!q.der&&s.fils.some((f)=>f.de>=0&&f.mord&&f.sur===refDe(q))?lecDit('item:derapage','Dérape pour te libérer','Un Grappin te freine'):null}function lecDesigner(s,a,q){if(!lecSaute(s,a)||q.saute===0||q.devine>=0||s.pl.filter(lecRoule).length<2)return null
return lecDit('signe:explose','Désigne qui va sauter','Un pronostic, rien de plus')}// ----- Les conseils au tracé et en aventure -----
const lecMien=(s,a,id)=>{const c=s.tt.choisi[id];return touArrivees(s,a,id).find((v)=>v.cx===c.cx&&v.cy===c.cy)||null}
function lecChoisir(s,a,q){if(!lecChoix(s)||s.tt.choisi[q.id].fini||(s.lec&&s.lec.pl[q.id].geste))return null
const v=lecMien(s,a,q.id)
return lecDit('signe:trace','Choisis ton arrivée','Plus loin, tu iras plus vite',v&&[v.x,v.y])}const lecFinir=(s,a,q)=>(lecChoix(s)&&!s.tt.choisi[q.id].fini&&(!s.lec||s.lec.pl[q.id].geste)?lecDit('signe:fini','Finis ton coup','Tout roule dès que chacun a fini'):null)
function lecFreiner(s,a,q){if(!lecChoix(s)||s.tt.choisi[q.id].fini)return null
const v=lecMien(s,a,q.id)
return v&&v.sort?lecDit('signe:trace','Freine avant le virage','Trop vite, tu sors de la route',[borne(v.x,a.field.x+8,a.field.x+a.field.w-8),borne(v.y,a.field.y+8,a.field.y+a.field.h-8)]):null}function lecBut(s,a,q){const v=s.av,b=v&&(v.etat==='roule'||v.etat==='prepare')?nivBut(s,a,q.id):null
if(!b||!b.mot)return null
const f=nivFiche(v.n)
return lecDit((LEC_COMPTE[f.sorte]||LEC_COMPTE.cogner)[1],b.mot,b.why||LEC_MOTIF[b.mot]||LEC_POURQUOI[f.sorte]||'',[r2(b.x),r2(b.y)])}// L'ordre est la priorité. fois : combien de tours (de coups, de contrats) différents il peut paraître ; toujours : jamais tu par l'expérience ; tard : dit aussi
// après le troisième tour, car les objets et les Grappins viennent surtout là.
const LEC_LISTE=[{va:lecCasser,fois:3,presse:1,tard:1},{va:lecDoubler,toujours:1},{va:lecDiriger},{va:lecCaisse},{va:lecLancer,fois:3,tard:1},{va:lecDeraper},{va:lecGarder,fois:1,dure:1,tard:1},{va:lecDesigner,toujours:1,hors:1},{va:lecFreiner,fois:4,tours:1},{va:lecChoisir,fois:2,tours:1},{va:lecFinir,fois:2,tours:1},{va:lecBut,toujours:1,ave:1},]// ----- La mémoire des conseils (s.lec), seule chose que ce module écrit -----
// c : le conseil en cours, sa place dans LEC_LISTE, -1 aucun ; de : pas où il a paru ; bx, by : sa cible en aventure ; vu : en combien
// d'endroits il a paru ; muet : à partir d'où il peut reparler (LEC_FINI : jamais) ; ou : tour, coup ou contrat de sa dernière fois.
const LEC_FINI=999
const lecZeros=(v)=>LEC_LISTE.map(()=>v)
const lecInit=(a)=>({pl:a.players.map(()=>({c:-1,de:0,bx:0,by:0,cx:0,cy:0,sauts:0,vu:lecZeros(0),ou:lecZeros(-1),muet:lecZeros(0),las:lecZeros(0),jet:0,obj:'',geste:0,coup:0,vise:0})),neuf:[]})
const lecIci=(s,q)=>(s.tours?s.tt.coup:s.ensemble?(s.av?s.av.n:0):q.tour)
const lecSait=(a,id)=>((a.save(id)||{}).parties||0)>=LEC.parties
function lecPeut(s,a,q,k,tenu){const L=LEC_LISTE[k]
if(!!L.tours!==s.tours||!!L.ave!==s.ensemble||(L.hors?q.saute===0:q.arrive>0||q.saute>0||(!s.tours&&!lecEnPiste(s,q))))return null
if(!L.toujours&&(lecSait(a,q.id)||(!s.tours&&!L.tard&&q.tour>=LEC.tours)))return null
return L.va(s,a,q,cirDe(s),tenu)}function lecPas(s,a){if(!s.lec||s.scene>0||s.done)return
for(const q of s.pl)if(!a.players[q.id].bot&&(s.pas+q.id*2)%5===0)lecSuit(s,a,q,s.lec.pl[q.id])
if(s.pas%5===0)lecNeuves(s)}function lecSuit(s,a,q,M){const ici=lecIci(s,q)// Un objet parti : il quitte la main et agit. Cassé par un choc, il la quitte sans agir.
if(M.obj&&!q.obj&&q.act===M.obj)M.jet++
M.obj=q.obj
if(lecChoix(s)){const c=s.tt.choisi[q.id],v=c.cx*100+c.cy
if(M.coup!==s.tt.coup){M.coup=s.tt.coup;M.vise=v;M.geste=0}else if(v!==M.vise)M.geste=1}if(M.c>=0){const L=LEC_LISTE[M.c],v=lecPeut(s,a,q,M.c,true),age=s.pas-M.de
if(v&&L.ave)lecAvance(s,M,v.at)
if(!v)M.c=-1
else if(L.dure&&age>sec(a,LEC.garde)){M.muet[M.c]=LEC_FINI;M.c=-1}else if(age>sec(a,LEC.renonce)||M.sauts>=LEC.sauts){// Pas suivi en douze secondes : il se tait jusqu'au tour d'après, puis pour toujours. On n'insiste pas auprès d'un adulte.
M.muet[M.c]=!L.toujours&&++M.las[M.c]>=LEC.su?LEC_FINI:ici+1
M.c=-1;M.sauts=0}else if(age<sec(a,LEC.tient)&&(L.presse||!lecPeut(s,a,q,0,false))){if(v.at){M.cx=v.at[0];M.cy=v.at[1]}return}}for(let k=0;k<LEC_LISTE.length;k++){const L=LEC_LISTE[k]
if(k!==M.c&&(ici<M.muet[k]||(L.fois&&M.ou[k]!==ici&&M.vu[k]>=L.fois)))continue
const v=lecPeut(s,a,q,k,k===M.c)
if(!v)continue
if(v.at){M.cx=v.at[0];M.cy=v.at[1]}if(k!==M.c){if(M.c>=0&&LEC_LISTE[M.c].dure)M.muet[M.c]=LEC_FINI;M.c=k;M.de=s.pas;M.sauts=0;if(M.ou[k]!==ici){M.ou[k]=ici;M.vu[k]++}}return}M.c=-1}// En aventure, la cible qui saute ailleurs dit que la tâche est faite : le compte repart, et après deux aller-retour on se tait jusqu'au contrat suivant.
function lecAvance(s,M,at){if(M.bx&&loin2(M.bx,M.by,at[0],at[1])>LEC.bond*LEC.bond){M.sauts++;M.de=s.pas}M.bx=at[0];M.by=at[1]}// NOTE 2026-12-30 : au large d'un virage, la route touche le bord : la flèche montrait un point caché sous les panneaux (Y46). La mémoire (s.lec), elle, garde le vrai point.
function lecVise(a,v){if(!v||!v.at)return v
const f=a.field
return Object.assign({},v,{at:[borne(v.at[0],f.x+4,f.x+f.w-4),borne(v.at[1],f.y+4,f.y+f.h-4)]})}function lecConseil(s,a,p){const q=s.pl[p.id],M=s.lec&&s.lec.pl[p.id]
if(!q||s.scene>0||s.done)return null
if(M)return M.c<0?null:lecVise(a,lecPeut(s,a,q,M.c,true))
for(let k=0;k<LEC_LISTE.length;k++){const v=lecPeut(s,a,q,k,false);if(v)return lecVise(a,v)}return null}// ----- Les repères : le nom d'une chose, la première fois qu'elle paraît -----
const LEC_CHOSES={depot:'Dépôt',quai:'Quai',grille:'Grille',plaque:'Plaque',saisi:'Engin saisi',epave:'Épave',mur:'Mur',balise:'Balise',cle:'Clé',pointes:'Pointes',coffre:'Coffre',porte:'Porte'}
const LEC_IMAGE={depot:'item:colis',quai:'item:colis',grille:'item:epave',plaque:'item:plaque',saisi:'item:epave',epave:'item:epave',mur:'item:mur',balise:'item:balise',cle:'item:balise',pointes:'item:herse',coffre:'item:caisse',porte:'item:plaque'}
const LEC_SOL={huile:'Huile',mine:'Mine',trou:'Trou'}
const lecListe=(s)=>s.sol.concat(s.av?s.av.choses:[],s.mac)
const lecSorte=(c)=>c.sorte||c.g
function lecNeuves(s){for(const c of lecListe(s)){const g=lecSorte(c);if(!s.lec.neuf.some((v)=>v.g===g))s.lec.neuf.push({g,n:c.n,t:s.pas})}}function lecNomme(c){const g=lecSorte(c),signe=LEC_BOSS[g]
if(LEC_SOL[g])return{text:LEC_SOL[g],art:'item:'+g,r:8}
if(LEC_CHOSES[g])return{text:LEC_CHOSES[g],art:LEC_IMAGE[g],r:9}
if(signe)return{text:signe,art:'signe:'+g,r:BOSS[g].r+6}
return MACHINES[g]?{text:advNom(g),art:'item:'+g,r:11}:null}function lecReperes(s,a){if(s.scene>0||s.done)return[]
const C=cirDe(s),l=[]
if(C.courte&&!s.ensemble&&(s.tours?s.tt.coup<2:s.pas<sec(a,LEC.repere))){const p=C.courte.pts[Math.min(C.courte.pts.length-1,Math.round(C.courte.pts.length*0.4))];l.push({x:p.x,y:p.y,r:9,text:'Raccourci',art:'item:raccourci'})}// Les plus neuves d'abord ; trois noms à la fois au plus, au-delà ils cachent ce qu'ils nomment.
const tout=lecListe(s),neuf=s.lec?s.lec.neuf.filter((v)=>s.pas-v.t<sec(a,LEC.nomme)).reverse():[]
for(const v of neuf){const c=tout.find((o)=>o.n===v.n&&lecSorte(o)===v.g),m=c&&l.length<3?lecNomme(c):null;if(m)l.push({x:c.x,y:c.y,...m})}return l.concat(lecZones(s,C))}// Ce qu'aucun nom ne couvre : les pièges d'abord, puis la ligne, les lèvres d'un saut, les caisses.
function lecZones(s,C){const l=s.sol.map((c)=>({x:c.x,y:c.y,r:7})),ligne=cirAu(C,0,0)
for(const e of[-22,0,22])l.push({x:r2(ligne.x-ligne.ty*e),y:r2(ligne.y+ligne.tx*e),r:12})
for(const v of C.vides){const p=cirAu(C,(v.de+v.a)/2,v.voie);l.push({x:r2(p.x),y:r2(p.y),r:12})}return l.concat(s.caisses.map((c)=>({x:c.x,y:c.y,r:6})),s.chute.map((c)=>({x:c.x,y:c.y,r:6}))).slice(0,32)}// ----- Les deux boutons : ce qu'ils font à cet instant, ou pourquoi ils refusent -----
const lecNon=(text,art,no)=>({text,art,ok:false,no})// Ce qui rend les deux boutons muets, quel que soit l'objet : le mot est celui de l'aide.
const lecSourd=(q)=>(q.arrive>0?'Arrivé':q.dehors>0?"À l'eau":q.tete>0?'Tête-à-queue':'')
function lecGestes(s,a,p){const q=s.pl[p.id]
if(!q||s.scene>0||s.done)return{}
if(q.saute>0)return lecGestesSorti(s,a,q)
return s.tours?lecGestesTours(s,a,q):{a:lecA(s,a,q),b:lecB(s,a,q)}}function lecA(s,a,q){const o=q.obj||q.act,art=o?'item:'+o:null,text=LEC_A[o]||'Utiliser',no=lecSourd(q)
if(no)return lecNon(text,art,no)// Contrats où l'on tire un engin saisi : le Grappin y mord sans rival devant, et l'on ne tire qu'un câble à la fois.
if(lecTire(s,q))return lecNon(text,art,'Déjà accroché')
if(s.av&&nivPrise(s,a,q.id))return{text,art,ok:true}
if(q.air>0)return lecNon(text,art,"En l'air")
if(!q.obj)return q.act?lecNon(text,art,'Déjà parti'):lecNon(text,null,'Aucun objet')// Le quart de seconde où un double appui ne compte pas : un appui y est gardé, le bouton n'a rien à refuser.
const non=!s.tours&&!q.voie&&q.objT<sec(a,OBJET.sourd)&&!pieDepart(s,a)?(o==='grappin'&&!objVise(s,a,q.id)?OBJ.refus.seul:''):objPeut(s,a,q.id)
return non?lecNon(text,art,non):{text,art,ok:true}}// Le turbo prêt se voit d'abord sur l'engin ; le bouton le redit à qui baisse les yeux.
// NOTE 2026-12-30 : « Tiens : ça charge » est parti. La fiche du téléphone suit de deux à cinq dixièmes, la charge en dure quatre : il se lisait trop tard.
// Quatre turbos réussis : on sait, le bouton cesse de changer de mot à chaque virage ; la vibration et l'engin disent encore « lâche ».
const lecTire=(s,q)=>!!s.av&&s.av.liens.some((l)=>l.id===q.id)
function lecB(s,a,q){const no=lecSourd(q)||(q.air>0?"En l'air":q.huile>0&&!q.der?'Tu glisses':'')
if(no)return lecNon('Déraper','item:derapage',no)
if(lecTire(s,q))return{text:'Lâcher le câble',art:'item:derapage',ok:true}
return{text:!q.der||s.faits[q.id].turbos>=LEC.su*2||lecSait(a,q.id)||q.charge<N.D_1?'Déraper':'Lâche : turbo',art:'item:derapage',ok:true}}// Un sorti garde un geste, sans effet sur la course (B18) : son bouton dit qui il désigne.
function lecGestesSorti(s,a,q){const b=lecNon('Déraper','item:derapage','Éliminé')
if(s.saut.t>=0)return{a:lecNon('Désigner','signe:explose','Trop tard'),b}
const reste=s.pl.filter(lecRoule).length
return{a:reste>1?{text:q.devine<0?'Désigner':'Changer : '+a.players[q.devine].name,art:'signe:explose',ok:true}:lecNon('Désigner','signe:explose','Plus personne'),b}}function lecGestesTours(s,a,q){const art=q.obj?'item:'+q.obj:null,c=s.tt.choisi[q.id],arme=q.obj?(c.arme?'Ranger ':'Armer ')+LEC_ARME[q.obj]:"Armer l'objet"
if(q.arrive>0)return{a:lecNon(arme,art,'Arrivé'),b:lecNon('Fini','signe:fini','Arrivé')}
if(!lecChoix(s))return{a:lecNon(arme,art,'Ça roule'),b:lecNon('Fini','signe:fini','Ça roule')}// Une seconde de grâce, puis le trait est ferme : le bouton dit laquelle des deux.
const v=lecMien(s,a,q.id),A=c.fini?lecNon(arme,art,'Coup fini'):q.obj?{text:arme,art,ok:true}:lecNon(arme,null,'Aucun objet')
return{a:A,b:c.fini?lecNon('Fini','signe:fini','Coup fini'):{text:v&&v.sort?'Fini : tu vas sortir':'Fini',art:'signe:fini',ok:true}}}// ----- Les messages d'un seul téléphone, avec leur vibration (20 signes, G1) -----
const LEC_MAINS={huile:['Huile','Ton huile'],mine:['Mine','Ta mine'],grappin:['Grappin',''],boulet:['Boulet','']}
const LEC_VIBRE={eau:350,perdue:350,casse:350,pris:60,turbo:40}
const LEC_PEU={eau:["À l'eau",'item:eau'],perdue:['Pièce perdue','item:malle'],saisi:['Accroché : dérape','item:derapage']}// « Mine d'Anna », « Mine de Sam » : deux phrases entières, chacune avec son trou, pour les six langues.
const lecDe=(mot,nom)=>mot+('AEIOUYÉÈÊÀÂÎÔÛŒ'.includes(nom.charAt(0).toUpperCase())?" d'":' de ')+nom// NOTE 2026-12-30 : par sonVibre, qui garde la plus grave du pas ; et rien à un éliminé, dont l'engin roule encore : son téléphone vibrait à chaque virage.
function lecDis(s,a,id,quoi,nom){const p=a.players[id]
if(!p||s.pl[id].saute>0)return
sonVibre(s,id,LEC_VIBRE[quoi]||200)
const peu=LEC_PEU[quoi]
if(peu){a.tell(p,peu[0],{art:peu[1]});return}if(quoi==='casse'){a.tell(p,'Ton objet a encaissé',{art:'item:'+nom});return}if(!nom||(!LEC_MAINS[quoi]&&quoi!=='verins'))return
const dit=(n)=>(quoi==='verins'?'Écrasé par '+n:nom===p.name&&LEC_MAINS[quoi][1]?LEC_MAINS[quoi][1]:lecDe(LEC_MAINS[quoi][0],n)),entier=dit(nom)
a.tell(p,entier.length>20?dit(nom.slice(0,8)):entier,{art:'item:'+quoi})             // huit signes : le SDK reconnaît encore le pseudo
}// ---------- 79 : la matière et la lumière, communes à tous les dessins (préfixe lum) ----------
// Une corniche rouge au bord de la mer, avant le coucher du soleil, dessinée comme une affiche : des aplats francs, un seul soleil en haut à
// droite, de longues ombres coupées net. Une chose vaut deux tons, un dessus et un flanc ; jamais de contour, de dégradé, ni de g.light : c'est
// ce qui sépare ce jeu de ses voisins, et ce qui coûte le moins au téléphone. Choix et raisons : DIRECTION.md.
//
// Tout prend `g` d'abord. H est l'heure (lumHeure) : elle porte les teintes du lieu et la longueur des ombres. Un dessin qui se fait sa propre
// ombre ou sa propre palette vient d'un autre jeu : il passe par ici.
// Ce qui ne change jamais avec l'heure.
const LUM={nuit:'#190d1c',panneau:'#241229',panneau2:'#402347',encre:'#fff1dc',sourd:'#bda3b4',eteint:'#4c3152',    // habillage
soleil:'#ffb53a',soleilLo:'#c2571f',braise:'#ff6a2b',braiseLo:'#96361b',ivoire:'#ffe7c2',ivoireLo:'#c99a7c',acier:'#d9d3da',acierLo:'#7d6d86',gomme:'#8d7a97',gommeLo:'#150b1a',noir:'#120914',violet:'#7a52d1',violetLo:'#4a2f8f',violetHi:'#cdb6ff',danger:'#ff3d2e',dangerLo:'#9c1f2a',bon:'#5fe08e',ecume:'#d8f1e4',}// Une matière par famille de pièces, la même sur l'engin, au sol, dans la fiche et au téléphone : on la reconnaît avant sa forme.
const LUM_PIECE={moteur:[LUM.braise,LUM.braiseLo],pneus:[LUM.ivoire,LUM.ivoireLo],parechocs:[LUM.acier,LUM.acierLo],reservoir:[LUM.soleil,LUM.soleilLo],}// Trois heures, une par phase : se monter, se gêner, en finir. ox et oy : d'où part l'ombre, par pixel de haut. Le soleil ne change pas de côté.
// La route reste assez sombre pour qu'aucune des dix couleurs de Skin n'y tombe sous 3,2 pour 1 : l'éclaircir se paie en joueurs perdus.
const LUM_HEURES=[{ox:-1.1,oy:0.55,terre:'#9c4a32',terre2:'#b05c3b',terre3:'#7f3a2c',falaise:'#66293a',mer:'#15525f',mer2:'#206a74',reflet:'#a6dccd',route:'#3a2a40',trace:'#2a1d30',marque:'#5f4768',bord:'#d9ae8b'},{ox:-1.5,oy:0.7,terre:'#8f3b2b',terre2:'#a64d33',terre3:'#74302a',falaise:'#5c2033',mer:'#0b3844',mer2:'#14586a',reflet:'#ffc98c',route:'#38243f',trace:'#24142a',marque:'#5b4163',bord:'#cf9a78'},{ox:-2,oy:0.85,terre:'#672a31',terre2:'#7f3634',terre3:'#50212c',falaise:'#3f1730',mer:'#0b2535',mer2:'#143c50',reflet:'#ff9a5c',route:'#2d1c36',trace:'#1c0f23',marque:'#523a5c',bord:'#b97e6c'},]
const lumMix=(a,b,k)=>{let out='#'
for(let i=1;i<7;i+=2)out+=Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')
return out}// Six pas d'une heure à la suivante, calculés une fois : le calque du sol se refait douze fois par course, jamais à chaque image.
const LUM_PAS=6
const LUM_TABLE=Array.from({length:LUM_PAS*2+1},(z,i)=>{const A=LUM_HEURES[Math.min(1,Math.floor(i/LUM_PAS))],B=LUM_HEURES[Math.min(2,Math.floor(i/LUM_PAS)+1)],k=i===LUM_PAS*2?1:(i%LUM_PAS)/LUM_PAS,o={soir:i/LUM_PAS}
for(const c of Object.keys(A))o[c]=typeof A[c]==='number'?A[c]+(B[c]-A[c])*k:lumMix(A[c],B[c],k)
return o})// v : 0 au départ, 1 quand on se gêne, 2 au dernier tour ; entre deux, l'heure glisse. Un seul appel par image, dans draw.
const lumHeure=(v)=>LUM_TABLE[Math.max(0,Math.min(LUM_PAS*2,Math.round(v*LUM_PAS)))]// Les tons d'un joueur : c la couleur, cl le dessus que touche le soleil, lo le flanc, b le filet (seconde couleur d'un Skin à dégradé), nom son pseudo.
const lumTons=(()=>{const garde={};return(c,b)=>{const cle=c+(b||'')
return garde[cle]||(garde[cle]={c,cl:lumMix(c,'#fff3d6',0.3),lo:lumMix(c,'#22061f',0.5),mi:lumMix(c,'#22061f',0.3),b:b||LUM.ivoire,nom:lumMix(c,'#ffffff',0.42),voile:lumMix(c,'#16081a',0.8)})}})()// ---------- Les formes ----------
// Un dessin s'écrit dans son repère (+x devant), puis lumPose le tourne et le place. Il ne passe jamais par g.rotate : l'ombre tournerait avec lui.
const lumPose=(P,x,y,a=0,k=1)=>{const c=Math.cos(a)*k,s=Math.sin(a)*k;return P.map((q)=>[x+q[0]*c-q[1]*s,y+q[0]*s+q[1]*c])}
const lumBoite=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]
const lumRond=(r,n=8,aplat=1)=>Array.from({length:n},(z,i)=>{const a=(i+0.5)/n*Math.PI*2;return[Math.cos(a)*r,Math.sin(a)*r*aplat]})
const lumHaut=(P,z)=>P.map((q)=>[q[0],q[1]-z])// Enveloppe convexe : un volume monté ne coûte ainsi que deux formes, son flanc et son dessus.
function lumCoque(P){const p=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]),x=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])
const demi=(l)=>{const h=[];for(const q of l){let tour=0;while(tour++<200&&h.length>1&&x(h[h.length-2],h[h.length-1],q)<=0)h.pop();h.push(q)}h.pop();return h}
return demi(p).concat(demi(p.reverse()))}// P : l'emprise au sol, convexe, déjà posée. z0 et z1 : bas et haut du volume, en pixels.
function lumVol(g,P,z0,z1,dessus,flanc){g.poly(lumCoque(lumHaut(P,z0).concat(lumHaut(P,z1))),flanc);g.poly(lumHaut(P,z1),dessus)}// Une roue debout : sa bande de roulement, puis le flanc tourné vers nous et sa jante. pose place des points [en avant, de côté] comptés du moyeu ; R : rayon ;
// ca : cosinus du cap, qui dit quel flanc se voit ; bande : largeur du filet clair. En boîtes, tout engin se lisait « jouet en carton ».
function lumRoue(g,pose,R,w,k,ca,c,bande=0){const n=k>1.1?16:8,pr=ca>=0?w/2:-w/2
const rond=(e,f=1)=>pose(Array.from({length:n},(z,i)=>[Math.cos((i+0.5)*Math.PI*2/n)*R*f,e])).map((q,i)=>[q[0],q[1]-R*(1+Math.sin((i+0.5)*Math.PI*2/n)*f)*0.86*k])
g.poly(lumCoque(rond(-w/2).concat(rond(w/2))),c[0])
if(bande)g.poly(lumCoque(rond(-bande/2).concat(rond(bande/2))),c[2])
if(Math.abs(ca)>0.15){g.poly(rond(pr),c[1]);g.poly(rond(pr,0.5),c[2])}}// L'ombre portée, la seule du jeu. z : de combien la chose est en l'air (saut, vérins) ; l'ombre se décolle et montre où l'on retombe.
function lumOmbre(g,H,P,haut,z=0,k=0.5){const D=P.map((q)=>[q[0]+H.ox*z,q[1]+H.oy*z])
g.push();g.alpha(k);g.poly(lumCoque(D.concat(D.map((q)=>[q[0]+H.ox*haut,q[1]+H.oy*haut]))),LUM.noir);g.pop()}// ---------- La route : tout reçoit pt(d, e), le point à la distance d de la ligne et à l'écart e du milieu, rendu [x, y, angle] ----------
// Trois bords, trois sens, jamais mélangés : ivoire et braise, la corde d'un virage ; soleil et noir, on tombe à l'eau ; acier, on tape et on reste.
const lumXY=(q)=>[q[0],q[1]]
const lumTranche=(pt,d0,d1,e0,e1)=>[pt(d0,e0),pt(d1,e0),pt(d1,e1),pt(d0,e1)].map(lumXY)// s : -1 ou 1, le côté ; m : demi-largeur de la route.
function lumVibreur(g,pt,d0,d1,s,m){const n=Math.max(2,Math.round((d1-d0)/5)),l=(d1-d0)/n;for(let i=0;i<n;i++)g.poly(lumTranche(pt,d0+i*l,d0+(i+1)*l,s*(m-0.4),s*(m+2.2)),i&1?LUM.ivoire:LUM.braise)}function lumBordEau(g,pt,d0,d1,s,m){const n=Math.max(2,Math.round((d1-d0)/6)),l=(d1-d0)/n,P=[]
for(let i=0;i<=Math.min(60,n*2);i++)P.push(lumXY(pt(d0+(d1-d0)*i/Math.min(60,n*2),s*(m+1.1))))
g.path(P,LUM.soleil,2.6)
for(let i=0;i<n;i++){const a=d0+(i+0.3)*l;g.poly([pt(a,s*(m-0.2)),pt(a+l*0.4,s*(m-0.2)),pt(a+l*0.65,s*(m+2.4)),pt(a+l*0.25,s*(m+2.4))].map(lumXY),LUM.panneau)}}// La glissière : un rail d'acier et son flanc. Cassée, on ne dessine rien : le bord jaune de dessous dit que l'on tombe désormais.
function lumGlissiere(g,H,pt,d0,d1,s,m){const P=[],n=Math.max(2,Math.min(40,Math.round((d1-d0)/6)))
for(let i=0;i<=n;i++)P.push(lumXY(pt(d0+(d1-d0)*i/n,s*(m+1.2))))
g.push();g.alpha(0.5);g.path(P.map((q)=>[q[0]+H.ox*2,q[1]+H.oy*2]),LUM.noir,1.8);g.pop()
g.path(P,LUM.acierLo,2);g.path(lumHaut(P,1.6),LUM.acier,1.5)}function lumChevrons(g,H,pt,d,n=2){for(let k=0;k<n;k++){const p=pt(d+k*6,0);g.poly(lumPose([[-3,-6],[0,-6],[4,0],[0,6],[-3,6],[1,0]],p[0],p[1],p[2]),H.marque)}}function lumDamier(g,pt,d,m){const n=Math.round(m*2/3.3),l=m*2/n;for(let i=0;i<n;i++)for(let j=0;j<2;j++)g.poly(lumTranche(pt,d+j*3-3,d+j*3,-m+i*l,-m+(i+1)*l),(i+j)&1?LUM.ivoire:LUM.noir)}// ---------- La vitesse ----------
// Trois lames à la couleur du joueur, longues comme sa vitesse : f de 0 à 1. À l'arrêt, rien. L'aspiration : les mêmes, en ivoire.
function lumLames(g,x,y,a,f,T,k=1,coul=''){if(f<=0.05)return
for(const[e,l,w]of[[-5,1,2.6],[5,0.75,2.6],[0,1.3,4]]){const A=lumPose([[-8,e],[-8-(9+f*17)*l,e]],x,y,a,k);g.push();g.alpha(e?0.8:0.55);g.blade(A[0][0],A[0][1],A[1][0],A[1][1],coul||(e?T.c:T.cl),w*k,0);g.pop()}}// Le dérapage : deux traits de gomme sur le sol (P : les points déjà roulés) ; la terre qui vole derrière les roues, en quatre éclats.
function lumGomme(g,P,k=0.7){if(P.length>1){g.push();g.alpha(k);g.path(P,LUM.noir,1.5);g.pop()}}function lumPoussiere(g,H,x,y,a,r,f=1){for(let i=0;i<4;i++){const q=r*(0.6+i*0.16)*f;if(q>0.2){g.push();g.alpha(0.75-i*0.18);g.poly(lumPose(lumRond(q,6,0.7),x-Math.cos(a)*i*r*1.1,y-Math.sin(a)*i*r*1.1,0),H.bord);g.pop()}}}// Pas de phares : en aplat, deux essais ont donné des plaques grises posées sur la route. Le nez pointu dit où l'on va.
// ---------- Les coups : bref, local, posé ENTRE les deux engins, jamais sur un visage (F52) ----------
// f descend de 1 à 0 ; force de 0 à 1 règle la taille (AD6). a.motion à 0 : appeler avec f = 0,7 fixe.
function lumChoc(g,x,y,force,f,t=0){const r=3.2+force*3.4,E=(q)=>Array.from({length:18},(z,i)=>{const a=i*Math.PI/9+t,m=i&1?q*0.45:q*(0.8+0.1*((i*5)%4));return[x+Math.cos(a)*m,y+Math.sin(a)*m*0.9]})
if(f>0.25){g.poly(E(r),LUM.braise);g.poly(E(r*0.6),LUM.ivoire)}for(let i=0;i<7;i++){const a=i*0.9+t,d=r*(1+(1-f)*1.6);g.blade(x+Math.cos(a)*d,y+Math.sin(a)*d*0.9,x+Math.cos(a)*(d+r*f),y+Math.sin(a)*(d+r*f)*0.9,LUM.soleil,1.3*f+0.2,0)}}function lumGerbe(g,x,y,f){ // tombé à l'eau : une couronne d'écume et une onde ; le Skin reste visible au milieu
g.push();g.scale(1,0.45);g.ring(x,y/0.45,8+(1-f)*7,LUM.ecume,1.2*f+0.3);g.pop()// Des paquets d'eau ouverts en corolle, chacun sa goutte partie devant : huit lames fines et droites se lisaient « touffe d'herbe ».
g.push();g.alpha(0.35*f);g.ellipse(x,y,7,3,LUM.ecume);g.pop()
for(let i=0;i<7;i++){const c=Math.cos(Math.PI+(i+0.5)*Math.PI/7),h=(4+9*f)*(1-0.45*c*c)*(i&1?0.75:1),X=x+c*7,Y=y+1.2-Math.abs(c)*0.8
g.poly([[X-2.3,Y],[X+c*2.4-1.5,Y-h*0.62],[X+c*5-0.5,Y-h],[X+c*5+0.7,Y-h*0.96],[X+c*2.4+1.7,Y-h*0.46],[X+2.3,Y]],LUM.ecume);g.circle(X+c*(7+4*(1-f)),Y-h-1.6,0.5+0.7*f,LUM.ecume)}}// ---------- Ce qu'on prend : deux règles, deux silhouettes (F24). dessin(g, x, y, r) pose le contenu, le même qu'à la fiche ----------
// La malle carrée, jaune : une PIÈCE qui se monte. Le fût rond, violet : un OBJET à lancer. r : demi-côté, 4,5 en course.
function lumMalle(g,H,x,y,r,dessin){const P=lumBoite(x-r,y-r*0.8,r*2,r*1.6),h=r*0.55
lumOmbre(g,H,P,h*1.4);lumVol(g,P,0,h,LUM.soleil,LUM.soleilLo)
g.rect(x-r*0.74,y-r*0.56-h,r*1.48,r*1.12,LUM.panneau);if(dessin)dessin(g,x,y-h,r*0.5)}function lumFut(g,H,x,y,r,dessin){const P=lumPose(lumRond(r,12,0.84),x,y),h=r*0.55
lumOmbre(g,H,P,h*1.4);lumVol(g,P,0,h,LUM.violetHi,LUM.violet)
g.ellipse(x,y-h,r*0.76,r*0.62,LUM.violetLo);if(dessin)dessin(g,x,y-h,r*0.5)}// Une chose tombée : ce qui la tient au sol, et le temps qui lui reste, f de 1 à 0. Son dessin vient par-dessus.
function lumTombee(g,H,x,y,r,f,coul=LUM.soleil){lumOmbre(g,H,lumPose(lumRond(r*0.8,6,0.6),x,y+r*0.5),r*0.7);g.arc(x,y,r*1.6,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(0.02,f),coul,0.8)}// Un repère au sol a son trait, clair ou à la couleur de son maître (AD1) : départ, retour en piste, répit, portée d'une mine.
function lumAnneau(g,x,y,r,coul,w=0.9,k=1){g.push();g.alpha(k);g.scale(1,0.7);g.ring(x,y/0.7,r,coul,w);g.pop()}// ---------- Les mots ----------
function lumNom(g,texte,x,y,T,k=0.72){ // sur un voile à 0,5, jamais une plaque (AD1) ; à dessiner en dernier
const w=(g.dit?g.dit(texte):texte).length*6*k+3
g.push();g.alpha(0.5);g.rect(x-w/2,y-1.4,w,7*k+2.8,T.voile);g.pop();g.text(texte,x,y,T.nom,{size:k,align:'center',name:true})}// Les chiffres de course, signature du jeu : penchés de 0,22, coupés droit. Pour la couverture, la ligne d'arrivée et la fin. Rien à traduire.
const LUM_CHIFFRES=[[[0,0,1,0,1,1,0,1,0,0]],[[0.25,0,0.65,0,0.65,1]],[[0,0,1,0,1,0.5,0,0.5,0,1,1,1]],[[0,0,1,0,1,1,0,1],[0.25,0.5,1,0.5]],[[0,0,0,0.6,1,0.6],[0.8,0,0.8,1]],[[1,0,0,0,0,0.5,1,0.5,1,1,0,1]],[[1,0,0,0,0,1,1,1,1,0.5,0,0.5]],[[0,0,1,0,0.45,1]],[[0,0,1,0,1,1,0,1,0,0],[0,0.5,1,0.5]],[[1,0.5,0,0.5,0,0,1,0,1,1,0,1]],]
function lumChiffre(g,n,x,y,w,h,e,coul){const s=(px,py)=>[x+px*w+(0.5-py)*h*0.22,y+py*h],m=e/2,i0=m*0.22
for(const t of LUM_CHIFFRES[n])for(let i=0;i<t.length-3;i+=2){const a=s(t[i],t[i+1]),b=s(t[i+2],t[i+3])
if(t[i+1]===t[i+3]){const d=Math.sign(b[0]-a[0])*m;g.poly([[a[0]-d+i0,a[1]-m],[b[0]+d+i0,b[1]-m],[b[0]+d-i0,b[1]+m],[a[0]-d-i0,a[1]+m]],coul)}else g.poly([[a[0]-m,a[1]],[a[0]+m,a[1]],[b[0]+m,b[1]],[b[0]-m,b[1]]],coul)}}// ---------- 80 : le lieu, la route, et l'ordre de toutes les couches (préfixe dpi, CONTRAT §4.11 et §12) ----------
// Une corniche rouge au bord de l'eau, en aplats. La route est aux joueurs : rien de vif n'y est peint, et son bord dit ce qui arrive à qui le touche :
// braise et ivoire, la corde d'un virage ; soleil et noir, on tombe ; rail d'acier, on tape et on reste. Rien ici n'écrit dans s ni ne décide d'une règle.
// Un seul pays, une chose en plus par circuit (DIRECTION §8). plus : dessins posés à la main, en px du cadre ; arbres : combien de cyprès au plus.
const DPI_LIEU={anneau:{arbres:5,plus:[['tribune',0,136,14,13]]},croisement:{arbres:6,plus:[['feu',83,75,0,0],['feu',127,75,0,0]]},epingles:{arbres:5,plus:[]},digue:{arbres:3,plus:[]},carriere:{arbres:5,plus:[]},quais:{arbres:3,plus:[['caisson',62,56,22,8],['caisson',64,68,22,8],['caisson',112,58,8,18]]},tremplin:{arbres:5,plus:[]},zigzag:{arbres:8,plus:[]},}
const DPI_CYPRES='#1f3f3c',DPI_CYPRES_HI='#47705a'      // vert d'eau : en prune et en pointe, on lisait des lames plantées dans la terre
const dpiHasard=(n)=>{const v=Math.sin(n*127.1+11.7)*43758.5453;return v-Math.floor(v)}        // le même décor à chaque image, sans tirage
// ----- La géométrie, calculée une fois par circuit : elle ne dépend que de lui, jamais de la partie -----
// Suites de sections qui vérifient f, en boucle : [première, nombre].
function dpiSuites(n,f){const L=[]
let d=0
for(;d<n&&f(d);d++);
if(d===n)return[[0,n]]
for(let j=1;j<=n;j++){const i=(d+j)%n;if(!f(i))continue;if(L.length&&(L[L.length-1][0]+L[L.length-1][1])%n===i)L[L.length-1][1]++;else L.push([i,1])}return L}// Le ruban entre deux écarts (e0 et e1 : fonctions de la section), en morceaux qui se recouvrent d'un rien : pas de joint visible. Un point toutes les
// demi-sections : au dehors d'un virage serré, une section entière se voyait comme une facette.
function dpiRuban(C,i0,l,e0,e1){const L=[],m=l>=C.n?C.n:l-1
const P=(j,f)=>{const i=mod(i0+Math.floor(j),C.n),k=(i+1)%C.n,z=j-Math.floor(j),u=C.pts[i],v=C.pts[k],e=z?(f(i)+f(k))/2:f(i),tx=z?(u.tx+v.tx)/2:u.tx,ty=z?(u.ty+v.ty)/2:u.ty;return[u.x+(v.x-u.x)*z-ty*e,u.y+(v.y-u.y)*z+tx*e]}
for(let a=0;a<m;a+=14){const b=Math.min(m,a+14.5),A=[],B=[]
for(let j=a;j<=b;j+=0.5){A.push(P(j,e0));B.push(P(j,e1))}if(A.length>1)L.push(A.concat(B.reverse()))}return L}// Les écarts se donnent comme si la route faisait 14 de demi-largeur partout : au-delà du milieu, ils suivent sa vraie largeur (33 à la ligne).
function dpiPt(C){const pt=cirPt(C,0)
return(d,e)=>{const q=mod(d,C.total)/C.pas,i=Math.floor(q)%C.n,w=C.demi[i]+(C.demi[(i+1)%C.n]-C.demi[i])*(q-Math.floor(q));return pt(mod(d,C.total),e+Math.sign(e)*(w-14))}}const dpiEnMer=(C,p)=>C.mer.some((m)=>p[0]>m.x&&p[0]<m.x+m.l&&p[1]>m.y&&p[1]<m.y+m.h)?1:0// Ce qui ne change jamais se trace une fois et se recopie : le bord de seize circuits coûterait sinon plus cher que huit engins.
function dpiNote(f){const L=[]
f({poly:(P,c)=>L.push([P,c,0]),path:(P,c,l)=>L.push([P,c,l])})
return L}const dpiRejoue=(g,L)=>{for(const[P,c,l]of L)if(l)g.path(P,c,l);else g.poly(P,c)}// Un tronçon de glissière en points, 60 au plus par tracé.
function dpiRail(G,c,de,a){const L=[],k=Math.ceil((a-de)/150),l=(a-de)/k,q=Math.max(1,Math.ceil(l/2.6))
if(l>1.5)for(let j=0;j<k;j++)L.push(Array.from({length:q+1},(z,i)=>lumXY(G.pt(de+l*(j+i/q),c*15.2))))
return L}function dpiBati(C){const n=C.n,G={pt:dpiPt(C),bord:[],epaule:[],rive:[],lacs:[],grille:[],route:[],trace:[],coins:[],rails:[],eaux:[],droites:[],arbres:[]}
const saute=(i)=>C.vides.some((v)=>!v.voie&&i*C.pas>v.de-1&&i*C.pas<v.a+1),w=(i)=>C.demi[i]
for(const[i,l]of dpiSuites(n,(j)=>!saute(j))){G.bord.push(...dpiRuban(C,i,l,(j)=>-w(j)-1.3,(j)=>w(j)+1.3));G.epaule.push(...dpiRuban(C,i,l,(j)=>-w(j)-6,(j)=>w(j)+6));G.route.push(...dpiRuban(C,i,l,(j)=>-w(j),w))}// La courbure, prise sur quatre sections : elle place les vibreurs, la gomme et les chevrons.
const K=C.pts.map((u,i)=>{const p=C.pts[mod(i-2,n)],q=C.pts[(i+2)%n];return Math.atan2(p.tx*q.ty-p.ty*q.tx,p.tx*q.tx+p.ty*q.ty)/(4*C.pas)})
const T=cirCorde(C,{moteur:0,pneus:0,parechocs:0,reservoir:0}).map((e,i)=>borne(e,4.4-w(i),w(i)-4.4))      // la bande sombre EST la bonne trajectoire : la suivre s'apprend en regardant
for(const[i,l]of dpiSuites(n,(j)=>!saute(j)))G.trace.push(...dpiRuban(C,i,l,(j)=>T[j]-3.6,(j)=>T[j]+3.6))
const NU=[C.nuG,C.nuD],EAU=[C.eauG,C.eauD]
for(const k of[0,1]){const c=k?1:-1,coin=(i)=>K[i]*c>0.018&&w(i)<24&&Math.abs(K[i])*w(i)<0.9&&!NU[k][i]&&!EAU[k][i],court=(z)=>C.pas*Math.max(0.25,1-Math.abs(K[mod(z,n)])*w(mod(z,n)))
const S=dpiSuites(n,coin).filter((q)=>{let v=0;for(let j=0;j<q[1];j++)v+=court(q[0]+j);return v>12})
const corde=(i)=>S.some((q)=>mod(i-q[0],n)<q[1])
for(const[i,l]of S){ // des dents de même taille à l'œil : au creux d'un virage, le bord est plus court que le milieu
const long=[0]
for(let j=0;j<l;j++)long.push(long[j]+court(i+j))
const m=Math.max(2,Math.round(long[l]/4.2)),D=[]
for(let v=0,j=0;v<=m;v++){const but=long[l]*v/m;for(let h=0;h<l&&j<l-1&&long[j+1]<but;h++)j++;D.push((i+j+(but-long[j])/(long[j+1]-long[j]))*C.pas)}G.coins.push({c,D})}for(const[i,l]of dpiSuites(n,(j)=>!NU[k][j]&&!EAU[k][j]&&!corde(j)))if(l>1)G.rails.push({c,de:(i-(l<n?0.4:0))*C.pas,a:(i+l-(l<n?0.6:0))*C.pas})
for(const[i,l]of dpiSuites(n,(j)=>!NU[k][j]&&!!EAU[k][j]))if(l>2)G.eaux.push({c,de:i*C.pas,a:(i+l-1)*C.pas,mer:dpiEnMer(C,G.pt((i+l/2)*C.pas,c*25)),f:dpiRuban(C,i,l,(j)=>c*(w(j)-2),(j)=>{const b=l<n?Math.min(mod(j-i,n),l-1-mod(j-i,n)):9;return c*(w(j)+Math.min(7,1.5+b*1.6))})})}// Le filet de rive, peint des deux côtés : il dit « route » d'un coup d'œil et en montre la largeur. Il s'ouvre là où une autre route arrive.
const net=(i,k)=>!saute(i)&&!NU[k][i]&&C.croise.every((e)=>!proche(e[0],e[1],C.pts[i].x,C.pts[i].y,30))
for(const k of[0,1])for(const[i,l]of dpiSuites(n,(j)=>net(j,k)))if(l>3)G.rive.push(...dpiRuban(C,i,l,(j)=>(k?1:-1)*(w(j)-3),(j)=>(k?1:-1)*(w(j)-2.3)))// Un lac va jusqu'au bord où l'on tombe : son ovale et ce bord ne font qu'une seule rive. Posés l'un sur l'autre, ils laissaient des pointes de terre.
G.lacs=C.lacs.map((e)=>lumPose(lumRond(1,20),0,0).map((q)=>[e.x+q[0]*e.rx,e.y+q[1]*e.ry]))
for(const r of G.eaux)if(!r.mer&&C.lacs.length){const m=G.pt((r.de+r.a)/2,r.c*15),D=C.lacs.map((e)=>loin2(0,0,(m[0]-e.x)/(e.rx+4),(m[1]-e.y)/(e.ry+4))),q=D.indexOf(Math.min(...D)),k=Math.max(2,Math.round((r.a-r.de)/7))
for(let j=0;j<=k;j++)G.lacs[q].push(lumXY(G.pt(r.de+(r.a-r.de)*j/k,r.c*13)))}G.lacs=G.lacs.map(lumCoque)// Les virages (pour la gomme) et les lignes droites (pour les chevrons), loin de tout ce qui se lit déjà au sol.
G.ideal=T
G.virages=dpiSuites(n,(i)=>Math.abs(K[i])>0.02&&w(i)<26).filter((q)=>q[1]>4).map(([i,l])=>({de:i*C.pas,l:l*C.pas,c:K[(i+(l>>1))%n]>0?1:-1}))
const libre=(i,k=0.008)=>{const d=i*C.pas,u=C.pts[i];return Math.abs(K[i])<k&&d>16&&d<C.total-24&&!saute(i)&&C.rangs.every((r)=>Math.abs(r.way-d)>15)&&C.croise.every((e)=>!proche(e[0],e[1],u.x,u.y,30))&&C.rocs.every((r)=>!proche(r.x,r.y,u.x,u.y,17))&&C.blocs.every((b)=>!proche(b.x+b.l/2,b.y+b.h/2,u.x,u.y,32))&&C.vides.every((v)=>v.voie||d<v.de-26||d>v.a+16)}
for(const[i,l]of dpiSuites(n,(j)=>libre(j)))if(l>4)G.droites.push((i+(l>>1))*C.pas-3)// Le sens se lit de partout : la Digue et la Carrière, sans vraie ligne droite, n'avaient qu'un ou deux chevrons pour tout le tour. Jamais plus près que 85 px.
for(const k of[0.008,0.02,0.045])for(let i=0;i<n;i++)if(libre(i,k)&&G.droites.every((e)=>{const v=mod(i*C.pas-3-e,C.total);return Math.min(v,C.total-v)>85}))G.droites.push(i*C.pas-3)
G.arbres=dpiArbres(C)
G.fixe=dpiNote((g)=>{lumDamier(g,cirPt(C,0),0,C.demi[0])
for(const v of G.coins)for(let i=0;i<v.D.length-1;i++)g.poly(lumTranche(G.pt,v.D[i],v.D[i+1],v.c*13.6,v.c*16.2),i&1?LUM.ivoire:LUM.braise)
for(const e of G.eaux){const k=Math.ceil((e.a-e.de)/160),l=(e.a-e.de)/k;for(let j=0;j<k;j++)lumBordEau(g,G.pt,e.de+l*j,e.de+l*(j+1),e.c,14)}})
for(const r of G.rails)r.P=dpiRail(G,r.c,r.de,r.a)
return G}const dpiDedans=(C,x,y)=>{let d=false;C.pts.forEach((p,i)=>{const q=C.pts[(i+1)%C.n];if((p.y>y)!==(q.y>y)&&x<p.x+(y-p.y)/(q.y-p.y)*(q.x-p.x))d=!d});return d}// Les cyprès cherchent seuls les coins de terre où ni leur pied ni leur pointe ne touche la route : aucun engin ne passe devant une cime.
function dpiArbres(C){const max=DPI_LIEU[C.cle].arbres,L=[]
const loin=(x,y)=>{let d=99
C.pts.forEach((u,i)=>{d=Math.min(d,Math.sqrt(loin2(x,y,u.x,u.y))-C.demi[i])})
if(C.courte)for(const u of C.courte.pts)d=Math.min(d,Math.sqrt(loin2(x,y,u.x,u.y))-9)
for(const e of C.lacs)d=Math.min(d,(Math.sqrt(loin2(0,0,(x-e.x)/e.rx,(y-e.y)/e.ry))-1)*Math.min(e.rx,e.ry))
if(C.mer.length>1&&!dpiDedans(C,x,y))d=0
for(const p of DPI_LIEU[C.cle].plus)d=Math.min(d,Math.max(CADRE.x+p[1]-x,x-CADRE.x-p[1]-p[3],CADRE.y+p[2]-6-y,y-CADRE.y-p[2]-p[4]))
for(const m of C.mer)if(x>m.x-4&&x<m.x+m.l&&y>m.y-4&&y<m.y+m.h)d=0
return d}
const Q=[]
for(let x=62;x<259;x+=4)for(let y=38;y<176;y+=3)if(loin(x,y)>2.5)for(const r of[6,5,4,3.2])if(loin(x,y-r*0.7)>r*0.56+1.6&&loin(x,y-r*1.4)>r*0.5+1.6&&loin(x,y-r*2.7)>2){Q.push([x,y,r]);break}Q.sort((a,b)=>b[2]-a[2]||dpiHasard(a[0]*7+a[1])-dpiHasard(b[0]*7+b[1]))
for(const q of Q)if(L.length<max&&L.every((o)=>loin2(o[0],o[1],q[0],q[1])>190))L.push(q)// Les plus grands ont un petit à côté, quand la terre le permet : deux tailles font un bosquet, une seule faisait une rangée de quilles.
return L.map((q)=>q.concat(q[2]>4.5&&loin(q[0]+q[2]*0.85,q[1]+1.5)>3.6&&loin(q[0]+q[2]*0.85,q[1]-q[2])>3.6?1:0)).sort((a,b)=>a[1]-b[1])}// Les seize au chargement prendraient une seconde sur un petit appareil : chacun se trace à sa première image, puis se garde. Ce n'est pas de l'état :
// le même circuit rend toujours le même tracé, et l'oublier ne changerait rien à l'image.
const dpiGeo=(()=>{const garde=[];return(C)=>{let q=garde.find((e)=>e[0]===C);if(!q){q=[C,dpiBati(C)];garde.push(q)}return q[1]}})()// ----- L'heure : trois soirs, un par phase -----
// Elle se lit dans le chemin du premier, sans mémoire : la même image avant et après une reprise. Trois secondes de glissement, environ 140 px de route.
function dpiHeure(s,a){if(s.av&&s.ensemble){const max=s.av.max||3600,reste=s.av.horloge||0,t=sec(a,3)
return borne((max-reste-max/3)/t,0,1)+(max>0?borne((sec(a,AV.rouge)+t-reste)/t,0,1):0)*(max-reste>max/3?1:0)}const L=cirDe(s).total
let loin=0
for(const q of s.pl)loin=Math.max(loin,q.loin)
return borne((loin-L*s.nt/4)/140,0,1)+borne((loin-L*(s.nt-1))/140,0,1)}// ----- Le lieu -----
const dpiVers=(P,x,y)=>P.map((q)=>[q[0]+x,q[1]+y])// La mer, vue du haut de la falaise : la tranche ne se montre qu'au nord de l'eau, là où la terre s'arrête face à nous.
function dpiMer(g,C,H){if(!C.mer.length)return
const tout=C.mer.length>1,y0=tout?0:C.mer[0].y// Une île (Digue) : l'eau de tous les côtés, la terre au milieu. Ailleurs, une côte qui descend à droite.
const P=tout?null:[[324,y0-20],[300,y0-15],[286,y0-5],[266,y0-2],[260,y0+9],[261,150],[254,164],[243,172],[240,184],[324,184]]
if(tout){g.rect(0,0,320,180,H.mer);g.push();g.alpha(0.5);dpiRayons(g,H.mer2);g.pop()
const w=(k)=>(i)=>C.demi[i]+k,B=dpiRuban(C,0,C.n,(i)=>-C.demi[i]-4,w(4)),T=C.pts.filter((q,i)=>i%3===0).map((q)=>[q.x,q.y])
for(const Q of B)g.poly(dpiVers(Q,0,7),H.falaise)
for(const Q of B)g.poly(dpiVers(Q,0,2),H.terre3)
for(const Q of B)g.poly(Q,H.terre)
g.poly(T,H.terre)
return}g.poly(P,H.falaise);g.poly(dpiVers(P,1,9),H.mer)
g.push();g.alpha(0.55);g.poly([[324,y0+12],[284,y0+20],[270,y0+44],[324,y0+26]],H.mer2);g.poly([[324,y0+46],[266,y0+78],[262,y0+100],[324,y0+62]],H.mer2);g.pop()}// Un seul foyer, hors champ, en haut à droite : le soleil.
function dpiRayons(g,coul){for(const[a,b]of[[1.62,1.72],[1.83,1.9],[2.02,2.14],[2.25,2.31],[2.42,2.54],[2.68,2.76],[2.9,3.02]])g.poly([[336,-14],[336+Math.cos(a)*470,-14+Math.sin(a)*470],[336+Math.cos(b)*470,-14+Math.sin(b)*470]],coul)}function dpiCypres(g,H,x,y,r){const w=r*0.56,h=r*2.6,bas=lumMix(DPI_CYPRES,H.falaise,0.12+H.soir*0.16),haut=lumMix(DPI_CYPRES_HI,H.falaise,0.05+H.soir*0.24)
g.push();g.alpha(0.42);g.poly([[x-w*0.7,y-0.6],[x+w*0.7,y+0.8],[x+H.ox*h*0.5+w*0.6,y+H.oy*h*0.5+1],[x+H.ox*h*0.85,y+H.oy*h*0.85],[x+H.ox*h*0.5-w*0.6,y+H.oy*h*0.5-1]],LUM.noir);g.pop()
g.rect(x-0.5,y-1,1,2,H.falaise)
g.poly([[x-w*0.55,y-0.4],[x-w,y-h*0.26],[x-w*0.72,y-h*0.62],[x,y-h],[x+w*0.72,y-h*0.62],[x+w,y-h*0.26],[x+w*0.55,y-0.4]],bas)
g.poly([[x+w*0.55,y-0.4],[x+w*0.05,y-h*0.3],[x+w*0.2,y-h*0.64],[x,y-h],[x+w*0.72,y-h*0.62],[x+w,y-h*0.26]],haut)}// P : la rive, convexe. La tranche de terre ne se voit qu'au nord, comme au bord de la mer.
function dpiLac(g,H,P){let y0=999,y1=-999,x0=999,x1=-999
for(const q of P){y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0])}const h=y1-y0,t=Math.min(3,h*0.2),cx=(x0+x1)/2,cy=(y0+y1)/2,l=x1-x0,G=(k)=>P.map((q)=>[cx+(q[0]-cx)*(1+2*k/l),cy+(q[1]-cy)*(1+2*k/h)])
g.poly(G(1.5),H.falaise);g.poly(G(0.3).map((q)=>[q[0],y0+t+(q[1]-y0)*(h-t)/h]),H.mer)}// Le décor propre à un circuit. Rien n'y brille : une chose claire, sur l'écran, est un joueur, un danger ou une chose à prendre.
function dpiPlus(g,C,H){for(const[quoi,x,y,l,h]of DPI_LIEU[C.cle].plus){const X=CADRE.x+x,Y=CADRE.y+y
if(quoi==='tribune'){ // un auvent rayé et trois rangs serrés dessous : clairsemés, les spectateurs se lisaient « coccinelles »
lumOmbre(g,H,lumBoite(X,Y-2,l,h+2),9)
lumVol(g,lumBoite(X,Y,l,h),0,1.2,H.terre3,H.falaise)
for(let i=0;i<3;i++){const y=Y+2+i*3.3
g.rect(X+0.6,y+1.2,l-1.2,1.5,lumMix(H.bord,H.falaise,0.45))
for(let j=0;j<7;j++)g.rect(X+1+j*(l-2.6)/6.4+(i&1)*0.7,y-0.3,1.2,1.7,lumMix([LUM.ivoire,LUM.braise,LUM.gomme,LUM.soleil][Math.floor(dpiHasard(i*7+j)*4)],H.falaise,0.42))}for(let j=0;j<6;j++){const x0=X-1+j*(l+2)/6,w=(l+2)/6;g.poly([[x0+1.2,Y-8],[x0+w+1.2,Y-8],[x0+w,Y+0.6],[x0,Y+0.6]],lumMix(j&1?LUM.ivoire:LUM.braise,H.falaise,0.36))}g.rect(X-1,Y+0.6,l+2,1,H.falaise)}else if(quoi==='caisson'){const P=lumBoite(X,Y,l,h);lumOmbre(g,H,P,6);lumVol(g,P,0,6,H.terre3,H.falaise)}else if(quoi==='feu'){const P=lumBoite(X-1.4,Y-1.4,2.8,2.8);lumOmbre(g,H,P,9);lumVol(g,P,0,9,LUM.acier,LUM.acierLo);g.rect(X-0.7,Y-9.7,1.4,1.4,LUM.braise)}}}function dpiObstacles(g,C,H){for(const r of C.rocs){ // un roc taillé : trois pans, posé sur la route ; le contact est rond, le dessin tient dedans
const P=lumPose([[1,0.05],[0.5,0.86],[-0.55,0.83],[-1,0.1],[-0.6,-0.8],[0.45,-0.89]],r.x,r.y,r.x,r.r),z=r.r*0.7
lumOmbre(g,H,P,z*1.4);lumVol(g,P,0,z,H.terre2,H.falaise);g.poly(lumHaut([P[1],P[2],P[3],[r.x,r.y]],z),H.terre);g.poly(lumHaut([P[3],P[4],[r.x,r.y]],z),H.terre3)}for(const b of C.blocs){ // un conteneur : ses nervures disent la tôle
const P=lumBoite(b.x,b.y,b.l,b.h),long=b.l>b.h,k=Math.round(Math.max(b.l,b.h)/6)
lumOmbre(g,H,P,7);lumVol(g,P,0,6,H.terre3,H.falaise)
for(let i=1;i<k;i++)if(long)g.rect(b.x+b.l*i/k-0.35,b.y-5.4,0.7,b.h-1.2,H.falaise);else g.rect(b.x+0.6,b.y-6+b.h*i/k-0.35,b.l-1.2,0.7,H.falaise)}}// ----- La route -----
// Le raccourci : une passerelle à un engin, filets jaunes, planches en travers. Au-dessus d'un vide, elle s'arrête sur deux lèvres d'acier.
function dpiCourte(g,C,H,dessous){const K=C.courte,pt=cirPt(C,1),v=C.vides.find((e)=>e.voie),B=v?[[0,v.de],[v.a,K.total]]:[[0,K.total]],n=(l)=>Math.max(1,Math.round(l/6))
for(const[de,a]of B){const L=(e)=>Array.from({length:n(a-de)+1},(z,i)=>lumXY(pt(de+(a-de)*i/n(a-de),e))),bande=(e)=>L(-e).concat(L(e).reverse())
if(dessous){g.poly(dpiVers(bande(K.demi+1.2),0,4),H.falaise);g.poly(bande(K.demi+1.6),LUM.soleil);continue}g.poly(bande(K.demi),lumMix(lumMix(H.route,H.marque,0.55),H.falaise,0.25))
for(let d=de+5;d<a-3;d+=9)g.poly(lumTranche(pt,d,d+0.8,-K.demi,K.demi),H.trace)}// Deux chevrons à l'entrée : plancher sombre et nu, le raccourci avait l'air fermé.
if(!dessous&&(!v||v.de>30))for(const d of[17,22.5]){const p=pt(d,0);g.poly(lumPose([[-3,-5],[-0.4,-5],[3,0],[-0.4,5],[-3,5],[0.4,0]],p[0],p[1],p[2],0.85),LUM.soleil)}// Une passerelle sans saut ne disait pas par où on la prend.
if(!v&&!dessous)lumChevrons(g,Object.assign({},H,{marque:lumMix(H.marque,LUM.ivoire,0.16)}),pt,K.total*0.3)
if(v&&!dessous){dpiLevre(g,H,pt,v.de,-1,K.demi);dpiLevre(g,H,pt,v.a,1,K.demi)}}// Une lèvre : la tôle qui lance, relevée du côté du vide. cote : -1 avant le vide, 1 après. À la réception, elle est nue : on n'y décolle pas.
function dpiLevre(g,H,pt,d,cote,m){const P=lumTranche(pt,d,d+cote*7,-m,m)
if(cote>0){g.poly(P,LUM.acierLo);return}g.poly(dpiVers(lumTranche(pt,d,d-1.6,-m,m),0,2),LUM.panneau);g.poly(P,LUM.acier)
for(const e of[-0.5,0.5])g.poly([pt(d-6,e*m-2.4),pt(d-4,e*m-2.4),pt(d-1.2,e*m),pt(d-4,e*m+2.4),pt(d-6,e*m+2.4),pt(d-3.2,e*m)].map(lumXY),LUM.acierLo)}// Les bords. Une glissière pliée se tord vers le dehors ; tombée, elle découvre l'eau et le jaune : on lit qu'on n'est plus tenu.
function dpiBords(g,C,H,rails){const G=dpiGeo(C),m=RAIL.large/2,R=rails.map((r)=>({c:r.c,d:r.i*C.pas,casse:r.casse}))
dpiRejoue(g,G.fixe)
const F=[]
for(const r of G.rails){// Les coupures de ce rail, là où un choc l'a touché, ramenées dans son propre chemin (il peut passer la ligne).
const X=R.filter((q)=>q.c===r.c).map((q)=>r.de+mod(q.d-r.de+m,C.total)-m).filter((d)=>d>r.de-m&&d<r.a+m).sort((p,q)=>p-q)
if(!X.length){F.push(...r.P);continue}let d=r.de
for(const x of X.concat([r.a+m])){const b=Math.min(r.a,x-m);if(b>d)F.push(...dpiRail(G,r.c,d,b));d=Math.max(d,x+m)}}// Même rail que lumGlissiere, mais toutes les ombres, puis tous les flancs, puis tous les dessus : les raccords ne se voient pas.
g.push();g.alpha(0.5);for(const P of F)g.path(dpiVers(P,H.ox*2,H.oy*2),LUM.noir,1.8);g.pop()
for(const P of F)g.path(P,LUM.acierLo,2)
for(const P of F)g.path(lumHaut(P,1.6),LUM.acier,1.5)
for(const r of R){const p=(d,e,z)=>{const q=G.pt(r.d+d,r.c*(15.2+e));return[q[0],q[1]-z]}
if(r.casse){lumBordEau(g,G.pt,r.d-m,r.d+m,r.c,14)
for(const s of[-1,1]){g.path([p(s*(m+1),0,1.6),p(s*(m-2),1.2,1.4),p(s*(m-4.5),4,0.6)],LUM.acier,1.5)}}else{const Z=[[-m,0],[-7,0.6],[-3,2],[0,2.8],[3,2],[7,0.6],[m,0]]
g.path(Z.map((q)=>p(q[0],q[1],0)),LUM.acierLo,2);g.path(Z.map((q)=>p(q[0],q[1],1.6)),LUM.acier,1.5)
for(const s of[-1,1]){const A=p(s*3,-3.4,0),B=p(s*9,-1.4,0);g.blade(A[0],A[1],B[0],B[1],H.marque,1.1,0)}}}}// L'eau ouverte par un rail tombé : une entaille dans la terre, peinte avant la route.
function dpiEntailles(g,C,H,rails){const G=dpiGeo(C),m=RAIL.large/2
for(const r of rails)if(r.casse){const F=(e0,k)=>[-m,-m/2,0,m/2,m].map((d)=>lumXY(G.pt(r.i*C.pas+d,r.c*e0))).concat([[m-2,0.8],[3,1],[-4,0.9],[-m+2,0.75]].map(([d,f])=>lumXY(G.pt(r.i*C.pas+d,r.c*(15+f*k)))))
g.poly(F(13,8),H.falaise);g.poly(dpiVers(F(13,7),0,1.6),H.mer)}}// La gomme reste : à chaque tour du premier, un virage de plus en garde la marque, trois passages au plus. Au dernier tour, la route a vécu. Chaque trace
// part de la bonne trajectoire et s'en va vers le dehors : c'est par là qu'on sort trop vite.
function dpiUsure(g,C,H,tour){const G=dpiGeo(C),pt=cirPt(C,0)
g.push();g.alpha(0.42)
G.virages.forEach((v,k)=>{for(let j=0;j<3;j++){const h=dpiHasard(k*9.7+j*3.1+C.n),l=24+h*20,d0=v.de+v.l*(0.25+j*0.22)-6,dehors=4+h*5
if(tour<1+j*2+(k&1))continue
for(const e of[-2,2])g.path(Array.from({length:9},(z,i)=>{const t=i/8,d=d0+l*t,m=Math.max(4,cirDemi(C,Math.floor(d/C.pas),0)-3);return lumXY(pt(d,borne(G.ideal[mod(Math.round(d/C.pas),C.n)]+(j-1)*2-v.c*t*t*dehors,-m,m)+e))}),LUM.noir,1.2)}})
g.pop()}// Autour d'un trou, le bitume est fendu : on voit la route mourir, et on voit le trou de plus loin. Des fentes, donc un trait foncé (AD1).
function dpiFentes(g,H,sol){for(const o of sol)if(o.g==='trou')for(let i=0;i<4;i++){const h=dpiHasard(o.n+i*1.7),a=i*TAU/4+h*1.2,r=TROU.r,l=r+3.5+h*5
g.path([[o.x+Math.cos(a)*r*0.7,o.y+Math.sin(a)*r*0.6],[o.x+Math.cos(a+0.25)*(r+l)/2,o.y+Math.sin(a+0.25)*(r+l)/2*0.9],[o.x+Math.cos(a-0.1)*l,o.y+Math.sin(a-0.1)*l*0.9]],H.trace,0.9)}}// Le lieu et sa route. sans e, rien n'a encore servi : c'est l'image de l'aide, de la couverture et des tuiles.
function dpiFond(g,C,H,e={rails:[],sol:[],tour:0,debut:0}){const G=dpiGeo(C),ptL=cirPt(C,0),rails=e.rails.filter((r)=>!(r.c>0?C.eauD:C.eauG)[r.i]&&!(r.c>0?C.nuD:C.nuG)[r.i])   // un rail n'existe que là où rien d'autre ne tient le bord
g.rect(0,0,320,180,H.terre);dpiRayons(g,H.terre2);if(C.mer.length<2)for(const P of G.epaule)g.poly(P,H.terre3)
dpiMer(g,C,H)
for(const r of G.eaux)if(!r.mer&&!C.lacs.length)for(const P of r.f)g.poly(P,H.falaise)
for(const P of G.lacs)dpiLac(g,H,P)
for(const r of G.eaux)if(r.mer||!C.lacs.length)for(const P of r.f)g.poly(r.mer?P:dpiVers(P,0,1.8),H.mer)
for(const l of C.lacs)if(l.rx>l.ry)for(const[x,y,k]of[[-0.45,0.25,0.4],[0.2,-0.1,0.3]])g.rect(l.x+x*l.rx,l.y+y*l.ry+0.6,l.rx*k,0.8,H.reflet,0.4)
dpiPlus(g,C,H)
for(const q of G.arbres){if(q[3])dpiCypres(g,H,q[0]+q[2]*0.85,q[1]+1.5,q[2]*0.62);dpiCypres(g,H,q[0],q[1],q[2])}for(const v of C.vides)if(v.voie){const p=cirPt(C,1),F=lumTranche(p,v.de-5,v.a+5,-13,13);if(C.mer.length<2)g.poly(F,H.falaise);g.poly(dpiVers(F,0,1.6),H.mer)}dpiEntailles(g,C,H,rails)
if(C.courte)dpiCourte(g,C,H,true)
for(const P of G.bord)g.poly(P,H.bord)
if(C.courte)dpiCourte(g,C,H,false)
for(const P of G.route)g.poly(P,H.route)
for(const P of G.trace)g.poly(P,lumMix(H.route,H.trace,0.6))
for(const P of G.rive)g.poly(P,H.marque)// Les places de départ restent peintes toute la course, comme sur un vrai circuit : la ligne se trouve sans chercher.
if(e.places)for(const q of G.grille[e.places]||(G.grille[e.places]=cirGrille(C,e.places,true)))g.path(lumPose([[7,-3.2],[10.6,-3.2],[10.6,3.2],[7,3.2]],q.x,q.y,q.h),H.marque,0.8)
dpiUsure(g,C,H,e.tour);dpiFentes(g,H,e.sol)
const Q=Object.assign({},H,{marque:lumMix(H.marque,LUM.ivoire,e.debut?0.4:0.16)})   // plus tard, plus sourds, mais encore lus à 693 px de large
for(const d of G.droites)lumChevrons(g,Q,ptL,d)
for(const v of C.vides)if(!v.voie){dpiLevre(g,H,ptL,v.de,-1,C.demi[Math.floor(v.de/C.pas)]);dpiLevre(g,H,ptL,v.a,1,C.demi[Math.ceil(v.a/C.pas)%C.n])}dpiBords(g,C,H,rails);dpiObstacles(g,C,H)}// Le soleil sur l'eau : le seul mouvement du lieu, lent, et rien du tout si l'on a demandé moins de mouvement.
function dpiReflets(g,C,H,a){if(!C.mer.length)return
const m=C.mer[C.mer.length-1],tout=C.mer.length>1
for(let i=0;i<9;i++){const h=dpiHasard(i+3),y=(tout?30:m.y+16)+h*(tout?140:m.h-24),l=10+dpiHasard(i+40)*16,x=tout&&i%2?4+h*40-l/2:268+dpiHasard(i+20)*34
g.push();g.alpha(0.5+(a.motion===0?0:0.3*Math.sin(a.t*0.9+i*2.1)));g.rect(x+(a.motion===0?0:Math.sin(a.t*0.35+i)*3),y,l,1.2,H.reflet,0.6);g.pop()}}// ----- Toute l'image, dans l'ordre du CONTRAT §12 : la seule fonction que draw appelle -----
function dpiTout(g,s,a){const C=cirDe(s),H=lumHeure(dpiHeure(s,a))
let tour=0
for(const q of s.pl)tour=Math.max(tour,q.tour)
if(s.tours)tour*=3                                                 // deux tours de piste seulement : la route s'use trois fois plus vite
g.clear(LUM.nuit)
g.layer('sol',()=>dpiFond(g,C,H,{rails:s.rails,sol:s.sol,tour,debut:s.pas<sec(a,10)?1:0,places:s.tours||s.ensemble?0:a.players.length}))
dpiReflets(g,C,H,a)
dobSol(g,s,a,H)
if(s.ensemble)davSous(g,s,a,H)
if(s.tours)dtoSous(g,s,a,H)
dobCaisses(g,s,a,H);dobChutes(g,s,a,H)// Les pseudos SOUS les engins : un nom qui glisse d'un côté à l'autre ne passe jamais sur un visage (refus du chef de chantier, 29/12).
denOmbres(g,s,a,H);denNoms(g,s,a);denTous(g,s,a,H)
dobHaut(g,s,a,H)
if(s.ensemble)davHaut(g,s,a)
if(s.tours)dtoSur(g,s,a)}// ---------- 82 : ce qui se prend, ce qui se pose et ce qui éclate (préfixe dob), tout lit, rien n'écrit dans s ----------
// Un objet est un seul ton ivoire sur violet, une pièce porte sa matière : on sait à quelle famille on a affaire avant d'en lire la forme.
// Le cercle d'un danger est un vrai cercle, au rayon exact de la règle : lumAnneau, écrasé, mentirait d'un tiers en hauteur.
// Ordre des couches (CONTRAT §12) : dobSol, dobCaisses, dobChutes passent SOUS les engins, dobHaut dessus. Le câble et la moitié arrière du
// Boulet restent donc dessous : rien ne passe sur un visage.
const dobF=(P,x,y,r)=>P.map((q)=>[x+q[0]*r,y+q[1]*r])
const dobMiroir=(P)=>P.concat(P.slice().reverse().map((q)=>[-q[0],q[1]]))// Un trou dans un polygone, sans forme de plus : le bord du dehors, puis celui du dedans à l'envers, reliés par une couture.
const dobPerce=(A,B)=>A.concat([A[0]],[B[0]],B.slice().reverse())
const dobEtoile=(n,r0,r1,a0=0)=>Array.from({length:n*2},(z,i)=>{const a=a0+i*Math.PI/n,r=i&1?r1:r0;return[Math.cos(a)*r,Math.sin(a)*r]})
const dobPointes=(n,r0,r1)=>Array.from({length:n},(z,i)=>{const a=(i+0.5)*TAU/n-Math.PI/2;return[[-0.3,r1],[-0.17,r1],[-0.08,r0],[0.08,r0],[0.17,r1],[0.3,r1]].map(([d,r])=>[Math.cos(a+d)*r,Math.sin(a+d)*r])}).flat()// ----- Les formes, sur un carré de demi-côté 1 -----
const DOB_P={// Un bloc vu de côté : couvre-culasse, corps, ventilateur à gauche, sortie à droite. Le voyant d'un tableau de bord, que tout conducteur connaît.
moteur:[[-0.52,-0.86],[0.36,-0.86],[0.36,-0.6],[0.1,-0.6],[0.1,-0.42],[0.4,-0.42],[0.62,-0.14],[0.62,0],[0.74,0],[0.74,-0.26],[1,-0.26],[1,0.62],[0.74,0.62],[0.74,0.36],[0.62,0.36],[0.62,0.8],[-0.26,0.8],[-0.5,0.5],[-0.66,0.5],[-0.66,0.2],[-0.82,0.2],[-0.82,0.46],[-1,0.46],[-1,-0.28],[-0.82,-0.28],[-0.82,-0.04],[-0.66,-0.04],[-0.66,-0.42],[-0.26,-0.42],[-0.26,-0.6],[-0.52,-0.6]],// NOTE 2026-12 : une barre de tôle et ses deux attaches, vers la voiture. En pointe, le regard neuf lisait « pont » ou « casque » ; pieds en bas, « table ».
parechocs:dobMiroir([[0,-0.2],[0.28,-0.2],[0.28,-0.74],[0.6,-0.74],[0.6,-0.2],[0.84,-0.14],[1,0.1],[1,0.62],[0.78,0.62],[0.7,0.44],[0,0.44]]),// Une bouteille sous pression, son col et son robinet.
reservoir:[[-0.13,-0.74],[0.13,-0.74],[0.13,-0.62],[0.36,-0.52],[0.5,-0.34],[0.54,-0.12],[0.54,0.84],[0.42,1],[-0.42,1],[-0.54,0.84],[-0.54,-0.12],[-0.5,-0.34],[-0.36,-0.52],[-0.13,-0.62]],}
const DOB_O={huile:[[0,-1],[0.3,-0.52],[0.6,-0.04],[0.7,0.32],[0.56,0.7],[0.26,0.94],[-0.06,0.98],[-0.4,0.86],[-0.64,0.58],[-0.7,0.26],[-0.56,-0.12],[-0.28,-0.52]],// Un corps rond et plein, six percuteurs courts. Des dents larges en faisaient un engrenage, un grand trou une barre de bateau.
mine:dobPerce(dobPointes(6,1,0.7),lumRond(0.2,8)),// Une hampe et des crocs qui reviennent vers la corde. Tournés vers l'avant, ils se lisaient « clé anglaise ».
grappin:dobMiroir([[0,1],[-0.18,0.68],[-0.6,0.52],[-0.9,0.14],[-0.96,-0.24],[-0.74,-0.6],[-0.74,-0.22],[-0.62,0.06],[-0.42,0.24],[-0.14,0.34],[-0.14,-0.6],[0,-0.6]]),// Un engin de profil, en l'air ; son ressort se dessine dessous. Une flèche sur un plateau ne disait rien à personne.
verins:[[-1,-0.62],[-0.62,-0.7],[-0.42,-1],[0.02,-1],[0.2,-0.66],[1,-0.44],[1,-0.22],[-1,-0.22]],}
const DOB_CHEVRON=[[-0.5,-0.86],[-0.06,-0.86],[0.56,0],[-0.06,0.86],[-0.5,0.86],[0.12,0]]// Une face et, dès 14 px, sa tranche d'un dixième plus bas : la chose prend de l'épaisseur dans une tuile, et reste nette dans une caisse.
function dobFace(g,P,x,y,r,c,lo){if(r>=7)g.poly(dobF(P,x,y+r*0.13,r),lo);g.poly(dobF(P,x,y,r),c)}// Une pièce seule, de 7 à 60 px (T : son côté). Le même dessin dans la caisse, au sol, à la fiche, au téléphone et dans l'aide.
function dobPiece(g,fam,x,y,T){const r=T/2,M=LUM_PIECE[fam],gros=r>=7
if(!M)return
if(fam==='pneus'){// De trois quarts dès qu'il y a la place : une bande de roulement et son flanc, sinon la seule roue, jantée d'ivoire.
if(gros){const w=r*0.46
g.poly(lumCoque(dobF(lumRond(0.92,16),x+w*0.5,y,r).concat(dobF(lumRond(0.92,16),x-w*0.5,y,r))),LUM.gomme)
for(let i=0;i<6;i++){const a=-1.15+i*0.46,c=Math.cos(a)*r*0.92,d=Math.sin(a)*r*0.92;g.line(x-w*0.42+c,y+d,x+w*0.42+c,y+d,LUM.acierLo,r*0.09)}const X=x-w*0.5
g.circle(X,y,r*0.9,lumMix(LUM.gomme,LUM.nuit,0.35));g.circle(X,y,r*0.72,M[0]);g.circle(X,y,r*0.54,LUM.soleil)
for(let i=0;i<5;i++){const a=i*TAU/5-1.57;g.blade(X,y,X+Math.cos(a)*r*0.48,y+Math.sin(a)*r*0.5,LUM.soleilLo,r*0.1,r*0.2)}g.circle(X,y,r*0.15,LUM.gomme)}else{ // la même roue de trois quarts en petit : bande claire, flanc noir, jante. Un anneau seul se lisait « écrou »
g.poly(lumCoque(dobF(lumRond(0.96,14),x+r*0.3,y,r).concat(dobF(lumRond(0.96,14),x-r*0.24,y,r))),LUM.gomme)
g.circle(x-r*0.24,y,r*0.86,LUM.gommeLo);g.circle(x-r*0.24,y,r*0.55,M[0]);g.circle(x-r*0.24,y,r*0.2,LUM.gommeLo)}return}dobFace(g,DOB_P[fam],x,y,r,M[0],M[1])
if(fam==='reservoir'){g.rect(x-r*0.54,y+r*0.12,r*1.08,r*0.3,LUM.ivoire);g.rect(x-r*0.24,y-r*0.98,r*0.66,r*0.26,LUM.acier)
if(gros){g.rect(x+r*0.4,y-r*1.02,r*0.16,r*0.34,LUM.acierLo);g.poly(dobF([[-0.42,-0.14],[-0.3,-0.4],[-0.24,-0.38],[-0.3,-0.1],[-0.3,0.02],[-0.42,0.02]],x,y,r),LUM.ivoire)}}if(!gros)return
if(fam==='moteur'){for(let i=0;i<3;i++)g.rect(x-r*0.44+i*r*0.32,y-r*0.22,r*0.17,r*0.7,M[1])
g.rect(x-r*0.52,y-r*0.86,r*0.88,r*0.12,LUM.ivoire);g.rect(x-r,y-r*0.28,r*0.18,r*0.74,LUM.acier)}if(fam==='parechocs'){g.poly(dobF([[-0.84,-0.14],[-0.6,-0.2],[0.6,-0.2],[0.84,-0.14],[0.92,-0.02],[-0.92,-0.02]],x,y,r),LUM.ivoire)// Barré de jaune : tout en acier, il se confondait avec un bout de glissière.
for(const e of[-0.44,0,0.44])g.poly(dobF([[e-0.02,-0.02],[e+0.24,-0.02],[e+0.04,0.44],[e-0.22,0.44]],x,y,r),LUM.soleil)
for(const e of[-0.44,0.44]){g.circle(x+e*r,y-r*0.5,r*0.07,M[1])}}}// Un objet seul : un ton ivoire, une tranche en plus quand il est grand. T : son côté.
function dobObjet(g,cle,x,y,T){const r=T/2,c=LUM.ivoire,lo=LUM.ivoireLo
if(cle==='nitro'){for(const d of[-0.44,0.4])dobFace(g,DOB_CHEVRON,x+d*r,y,r,c,lo);return}if(cle==='boulet'){// Trois maillons et la courbe qu'elle décrit : avec deux, on lisait « bombe ». Elle tourne, elle n'explose pas.
for(const q of[-0.84,-0.54,-0.24])g.ring(x+q*r,y+(q+0.02)*r,r*0.17,c,r*0.13)
if(r>=7)g.circle(x+r*0.32,y+r*0.43,r*0.58,lo)
g.circle(x+r*0.32,y+r*0.32,r*0.58,c)
g.arc(x-r*0.2,y-r*0.2,r*1.12,-0.62,0.08,c,r*0.15)
if(r>=7)g.arc(x+r*0.32,y+r*0.32,r*0.37,-1.2,0.3,LUM.encre,r*0.11)
return}if(!DOB_O[cle])return
if(cle==='grappin'){ // lancé vers le bas à droite ; l'anneau et sa corde restent derrière
const W=(P)=>lumPose(P,x+r*0.12,y+r*0.12,-0.72,r),[A]=W([[0,-0.72]])
g.path(W([[0,-0.86],[0.26,-1.06],[0.02,-1.3]]),c,r*0.13);g.ring(A[0],A[1],r*0.17,c,r*0.13)
if(r>=7)g.poly(W(DOB_O.grappin).map((q)=>[q[0],q[1]+r*0.13]),lo)
g.poly(W(DOB_O.grappin),c);return}if(cle==='verins'){g.path([[-0.4,0.16],[0.4,0.28],[-0.4,0.48],[0.4,0.62],[-0.4,0.84]].map((q)=>[x+q[0]*r,y+q[1]*r]),r>=7?lo:c,r*0.14);g.rect(x-r*0.62,y+r*0.84,r*1.24,r*0.16,c)
for(const s of[-0.6,0.6])g.circle(x+s*r,y-r*0.16,r*0.23,c)}dobFace(g,DOB_O[cle],x,y,r,c,lo)// L'œil rouge de la vraie mine : sans lui, on voyait un engrenage ou un volant.
if(cle==='mine'){g.circle(x,y,r*0.4,LUM.danger);g.circle(x,y,r*0.16,LUM.encre)}if(cle==='huile'&&r>=7)g.arc(x,y+r*0.26,r*0.42,1.7,3,lo,r*0.14)}const dobEstPiece=(c)=>FAMILLES.indexOf(c)>=0
const dobQuoi=(g,c,x,y,T)=>(c==='or'?g.picto('gold',x,y,T*0.5):dobEstPiece(c)?dobPiece(g,c,x,y,T):dobObjet(g,c,x,y,T))// ---------- Au sol : huile, mine, trou, et ce qui va tomber ----------
const dobTon=(a,id)=>{const p=a.players[id];return p?lumTons(p.color,p.colorB):null}
const dobMaitre=(a,id)=>{const T=dobTon(a,id);return T?T.c:LUM.danger}   // la Régie signe en rouge
// À qui est ce piège : une hampe et une flamme. Le trou de l'option n'a pas de maître, donc pas de fanion.
function dobFanion(g,x,y,c){g.line(x,y,x,y-7.4,LUM.acierLo,0.7);g.poly([[x+0.2,y-7.6],[x+5,y-6],[x+0.2,y-4.2]],c)}// Une flaque de rayon HUILE.r : le bord violet dit « objet », les lobes et les gouttes « liquide », le reflet « ça glisse ». n la tourne.
function dobHuile(g,x,y,r,n=0){const P=(k,dx,dy)=>Array.from({length:22},(z,i)=>{const b=i*TAU/22,q=(0.93+0.13*Math.sin(b*3+n)+0.08*Math.sin(b*5+n*2))*r*k;return[x+dx+Math.cos(b)*q,y+dy+Math.sin(b)*q]})
g.poly(P(1,0,0),LUM.violet);g.poly(P(0.76,-0.35,0.45),LUM.gommeLo)
g.poly(dobF([[-0.56,0],[-0.36,-0.3],[0.02,-0.44],[0.42,-0.36],[0.5,-0.14],[0.16,-0.18],[-0.2,-0.04],[-0.42,0.18]],x,y,r),LUM.violetHi)
for(const[b,d,q]of[[n+0.7,1.32,0.17],[n+3.6,1.3,0.12]])g.circle(x+Math.cos(b)*r*d,y+Math.sin(b)*r*d,r*q,LUM.violet)}// La mine : corps à k fois sa taille ; f, de 0 à 1, ce qui est armé. L'anneau est la portée de la règle.
function dobMine(g,H,x,y,f,bat=1){const C=lumPose(dobPointes(6,4.1,2.9),x,y),D=lumHaut(C,1.5)
if(f<1){g.push();g.alpha(0.35);g.ring(x,y,MINE.r,LUM.danger,0.8);g.pop();g.arc(x,y,MINE.r,-Math.PI/2,-Math.PI/2+TAU*Math.max(0.02,f),LUM.danger,1)}else g.ring(x,y,MINE.r,LUM.danger,1)
lumOmbre(g,H,lumPose(lumRond(2.9,8),x,y),1.6);g.poly(C,LUM.acierLo);g.poly(D,LUM.acier)
g.circle(x,y-1.5,1.5,f<1?LUM.dangerLo:LUM.danger);if(f>=1&&bat>0)g.circle(x,y-1.5,0.8*bat,LUM.ivoire)}// Le trou : la paroi que le soleil touche, puis le noir. Deux éclats de bitume le distinguent d'une flaque.
const DOB_TROU=[[-1,0.06],[-0.74,-0.52],[-0.2,-0.86],[0.42,-0.78],[0.7,-0.36],[1,0.02],[0.66,0.62],[0.08,0.7],[-0.36,0.94],[-0.8,0.6]]
function dobTrou(g,H,x,y,r,n=0){const P=lumPose(DOB_TROU,0,0,n*1.7)
g.poly(dobF(P,x,y,r),LUM.gomme);g.poly(dobF(P,x+r*0.13,y-r*0.17,r*0.8),LUM.noir)
for(const[b,d]of[[2.5+n,1.3],[5.4+n,1.24]])g.poly(lumPose([[-0.8,-0.5],[0.5,-0.7],[0.8,0.5],[-0.4,0.6]],x+Math.cos(b)*r*d,y+Math.sin(b)*r*d,b,r*0.2),LUM.gomme)}// Où tombera l'objet qu'on arme : derrière l'engin, au rayon qu'il aura.
function dobDerriere(q){return[q.x-Math.cos(q.h)*OBJET.derriere,q.y-Math.sin(q.h)*OBJET.derriere]}function dobSol(g,s,a,H){for(const o of s.sol)if(o.g==='trou')dobTrou(g,H,o.x,o.y,TROU.r,o.n%7)
for(const o of s.sol){if(o.g!=='huile')continue
const k=o.t>0?borne(o.t/12,0.2,1):1
dobHuile(g,o.x,o.y,HUILE.r*k,o.n%11);if(o.de!==PERSONNE)dobFanion(g,o.x+2.5,o.y-1.5,dobMaitre(a,o.de))}const arme=sec(a,MINE.arme)
for(const o of s.sol){if(o.g!=='mine')continue// Le voyant bat, plus vite quand un engin approche : le danger se voit avant l'anneau.
let d=9999
for(const q of s.pl)if(!q.air&&!q.saute)d=Math.min(d,loin2(q.x,q.y,o.x,o.y))
dobMine(g,H,o.x,o.y,o.arme>0?1-o.arme/arme:1,a.motion?0.5+0.5*Math.sin(s.pas*(d<1600?0.45:0.17)):1)
if(o.de!==PERSONNE)dobFanion(g,o.x+2,o.y-3,dobMaitre(a,o.de))}for(const q of s.pl.concat(s.mac)){if((q.act!=='huile'&&q.act!=='mine')||q.actT<=0||q.dehors)continue
const[x,y]=dobDerriere(q),r=q.act==='mine'?MINE.r:HUILE.r,c=q.act==='mine'?LUM.danger:LUM.violetHi,f=borne(q.actT/sec(a,OBJET.annonce[q.act]),0,1)
g.push();g.alpha(0.3);g.circle(x,y,r,c);g.pop();g.arc(x,y,r,-Math.PI/2,-Math.PI/2+TAU*(1-f*0.96),c,1)}}// ---------- Les caisses et ce qui est tombé ----------
// Prise, la caisse laisse sa place peinte au sol ; une seconde avant de revenir, son contenu y paraît déjà ; éteinte pour de bon, la place grise.
const dobMarque=(o)=>(dobEstPiece(o.c)||o.c===''?lumBoite(o.x-4.5,o.y-3.6,9,7.2):lumPose(lumRond(4.3,12,0.84),o.x,o.y))
const dobEteint=(s,o)=>o.t>9999||pieFinies(s)    // la règle est à 25 : ici, on ne fait que la montrer
function dobCaisses(g,s,a,H){const montre=sec(a,CAISSE.montre)
for(const o of s.caisses){if(dobEteint(s,o)){g.push();g.alpha(0.55);g.poly(dobMarque(o),H.marque);g.pop();continue}if(o.t<=0)continue
const f=o.t<montre?1-o.t/montre:0
g.push();g.alpha(0.3+0.2*f);g.poly(dobMarque(o),f?(dobEstPiece(o.c)?LUM.soleilLo:LUM.violet):LUM.noir);g.pop()
if(f){g.push();g.alpha(0.35+0.6*f);dobQuoi(g,o.c,o.x,o.y,5.8);g.pop()}}// Les ombres d'abord, toutes : dans une rangée serrée, celle d'une caisse tomberait sur le contenu de sa voisine.
const L=s.caisses.filter((q)=>q.t===0&&!dobEteint(s,q)).sort((b,c)=>b.y-c.y)
for(const o of L)lumOmbre(g,H,dobMarque(o),3.4)
for(const o of L)dobCaisse(g,o)}const DOB_POSE={ox:0,oy:0}                        // une heure sans ombre : la sienne est déjà au sol
function dobCaisse(g,o){const pose=(g2,x,y,r)=>dobQuoi(g2,o.c,x,y,r*2.5)
if(dobEstPiece(o.c))lumMalle(g,DOB_POSE,o.x,o.y,4.4,pose);else lumFut(g,DOB_POSE,o.x,o.y,4.4,pose)// Blindée (aventure) : une ferrure d'acier par coup qu'elle encaisse encore, sur le flanc, jamais sur le contenu.
for(let i=0;i<(o.pv||0);i++)g.rect(o.x-3.4+i*4,o.y+1.4,2.8,1.7,LUM.acier)}// Une chose au sol, avec le temps qui lui reste. Elle retombe d'un bond : l'œil suit le bond, et trouve la pièce.
function dobChutes(g,s,a,H){const tout=sec(a,PIECE.sol),fin=sec(a,PIECE.clignote)
for(const o of s.chute){const age=tout-o.t,z=a.motion&&age>=0&&age<12?Math.sin(age/12*Math.PI)*7:0,vif=o.t<fin&&a.motion?0.7+0.3*Math.sin(o.t*0.5):1
lumTombee(g,H,o.x,o.y,3.6,o.t/tout,o.t<fin?LUM.braise:LUM.soleil)
g.push();g.alpha(vif)
if(o.g==='malle')lumMalle(g,H,o.x,o.y+1-z,3.6,(g2,x,y,r)=>g2.rect(x-r*0.7,y-r*0.8,r*1.4,r*1.6,LUM.ivoire));else if(o.g==='fut')lumFut(g,H,o.x,o.y+1-z,3.6,(g2,x,y,r)=>g2.circle(x,y,r*0.7,LUM.ivoire));else dobQuoi(g,o.g,o.x,o.y-0.6-z,7.6)
g.pop()}dobCables(g,s,a)
for(const q of s.pl.concat(s.mac))if(q.act==='boulet'&&q.actT>0)dobBoulet(g,s,a,H,q,0)
for(const q of s.pl)if(q.air>0&&q.vole)dobRetombee(g,a,q)// Le souffle d'un turbo et la gerbe passent SOUS les engins : dessus, ils couvraient le visage de celui qui suit, ou de celui qui surnage.
dobEffets(g,s,a,H,1)}// ---------- Ce qui est lancé ----------
// Le câble, du nez du tireur à l'arrière de la cible : tendu, il est droit ; pendant la visée, il n'est qu'un pointillé.
function dobBouts(s,f){const p=s.pl[f.de],q=corps(s,f.sur)
if(!p||!q)return null
return[p.x+Math.cos(p.h)*7,p.y+Math.sin(p.h)*7,q.x-Math.cos(q.h)*7,q.y-Math.sin(q.h)*7,q]}function dobCables(g,s,a){for(const f of s.fils){const b=dobBouts(s,f),T=dobTon(a,f.de)
if(!b||!T)continue
const[x0,y0,x1,y1]=b,h=Math.atan2(y1-y0,x1-x0),l=Math.sqrt(loin2(x0,y0,x1,y1))
if(f.vise>0){for(let d=2;d<l-2&&d<70;d+=5)g.line(x0+Math.cos(h)*d,y0+Math.sin(h)*d,x0+Math.cos(h)*(d+2),y0+Math.sin(h)*(d+2),T.c,0.8);continue}g.push();g.alpha(0.4);g.line(x0,y0+1.6,x1,y1+1.6,LUM.noir,1);g.pop()
g.line(x0,y0,x1,y1,T.c,1.5);g.poly(lumPose(DOB_O.grappin.map((q)=>[q[1],q[0]]),x1,y1,h,3.4),LUM.acier)}}// Le Boulet : sa zone est un vrai cercle de BOULET.r, et la masse roule contre son bord intérieur. avant : 0 sous les engins, 1 dessus.
function dobBoulet(g,s,a,H,q,avant){const dure=sec(a,BOULET.dure),total=dure+sec(a,OBJET.annonce.boulet),c=dobMaitre(a,q.id),lance=q.actT<=dure// Violet, la famille des objets : en rouge, ce cercle se confondait avec celui du dernier qui va exploser (regard neuf, 30/12).
if(!avant){const f=lance?1:borne((total-q.actT)/Math.max(1,total-dure),0,1)
g.push();g.alpha(0.16);g.circle(q.x,q.y,BOULET.r,LUM.violetHi);g.pop();g.arc(q.x,q.y,BOULET.r,-Math.PI/2,-Math.PI/2+TAU*Math.max(0.03,f),LUM.violetHi,1.1)}const b=(total-q.actT)*0.34,d=lance?BOULET.r-2.9:6+(BOULET.r-9)*borne((total-q.actT)/Math.max(1,total-dure),0,1),x=q.x+Math.cos(b)*d,y=q.y+Math.sin(b)*d
if((Math.sin(b)>0)!==(avant===1))return
if(lance&&a.motion){g.push();g.alpha(0.45);g.arc(q.x,q.y,d,b-1.15,b-0.2,LUM.acier,2.4);g.pop()}for(let i=0;i<4;i++){const e=6+(d-8.5)*(i+0.5)/4;g.circle(q.x+Math.cos(b)*e,q.y+Math.sin(b)*e,0.85,c)}lumOmbre(g,H,lumPose(lumRond(2.6,8),x,y),2,1);g.circle(x,y,2.9,LUM.acierLo);g.circle(x+0.35,y-0.55,2.2,LUM.acier)}// Les Vérins : où l'engin retombe (il vole tout droit), au rayon de la règle, et un anneau qui s'y referme avec lui.
function dobRetombee(g,a,q){const x=q.x+q.vx*q.air,y=q.y+q.vy*q.air,f=borne(q.air/SAUTE.vol,0,1)
g.push();g.alpha(0.16+0.2*(1-f));g.circle(x,y,VERINS.chute,LUM.danger);g.pop();g.ring(x,y,VERINS.chute,LUM.danger,1)
if(a.motion){g.push();g.alpha(0.7);g.ring(x,y,VERINS.chute+f*9,dobMaitre(a,q.id),0.9);g.pop()}}// ---------- Les effets : f descend de 1 à 0, k monte de 0 à 1. Brefs, locaux, au ras du sol ou sur les côtés, jamais sur un visage (F52, AD6) ----------
// n lames en couronne, de r0 à r1 ; de et ouvre : l'arc qu'elles couvrent.
function dobLames(g,x,y,n,r0,r1,w,c,de=0,ouvre=TAU){for(let i=0;i<n;i++){const b=de+(i+0.5)*ouvre/n-(ouvre<TAU?ouvre/2:0),m=0.8+0.2*((i*5)%3)/2;g.blade(x+Math.cos(b)*r0,y+Math.sin(b)*r0,x+Math.cos(b)*r1*m,y+Math.sin(b)*r1*m,c,w,0)}}// n morceaux qui sautent et retombent, chacun son angle et sa vitesse ; c : ses teintes, à tour de rôle.
function dobMorceaux(g,x,y,n,loin,t,k,c,de=0){for(let i=0;i<n;i++){const b=de+i*TAU/n+(i%3)*0.3,d=loin*(0.6+0.4*((i*7)%5)/4)*(1-(1-k)*(1-k)),z=Math.sin(k*Math.PI)*loin*0.45
g.poly(lumPose([[-1,-0.6],[0.7,-0.9],[1,0.5],[-0.5,0.8]],x+Math.cos(b)*d,y+Math.sin(b)*d*0.8-z,b+k*5,t*(1-k*0.45)),c[i%c.length])}}// La fumée est un aplat, comme le reste : quatre pans qui s'écartent et s'effacent.
function dobFumee(g,x,y,r,k,c){for(let i=0;i<4;i++){const b=i*TAU/4+0.6,d=r*(0.35+k*0.8);g.push();g.alpha(0.5*(1-k));g.poly(lumPose(lumRond(r*(0.42+k*0.3+(i%2)*0.1),7),x+Math.cos(b)*d,y+Math.sin(b)*d*0.75-k*3,b),c);g.pop()}}// Ce qu'on vient de prendre file de sa place jusqu'à l'engin, en rapetissant : on voit QUI l'a pris.
function dobFile(g,s,o,quoi,k){const q=s.pl[o.id],m=borne(k*2.6,0,1)
if(!q||m>=1)return
dobQuoi(g,quoi,o.x+(q.x-o.x)*m,o.y+(q.y-o.y)*m-Math.sin(m*Math.PI)*5,7.5*(1-m*0.55))}const dobBase=(s,o)=>{const q=s.pl[o.id];return q?[q.x,q.y+2,q.h]:[o.x,o.y,0]}// Une force vient en px par pas (jusqu'à 3) ou en px par seconde : les deux se lisent.
const dobForce=(n)=>(n>0?borne(n<=4?n/1.6:n/58,0.15,1):0.5)
const DOB_FX={choc:(g,s,a,H,o,f,k)=>{const v=dobForce(o.n),m=borne(1-k*2.4,0,1);if(m>0)lumChoc(g,o.x,o.y,v,m,o.x%1);if(v>0.35)dobMorceaux(g,o.x,o.y,v>0.7?6:4,9+v*6,1.1,k,[LUM.acier,LUM.soleil,LUM.acierLo],o.y%3)},boom:(g,s,a,H,o,f,k)=>{dobFumee(g,o.x,o.y,8,k,H.bord)
if(k<0.45){const m=1-k*1.6;g.poly(dobF(dobEtoile(9,1,0.55,k),o.x,o.y,8*m),LUM.danger);g.poly(dobF(dobEtoile(9,1,0.5,0.3+k),o.x,o.y,6*m),LUM.soleil);g.poly(dobF(dobEtoile(7,1,0.5,k*2),o.x,o.y,3.6*m),LUM.ivoire)}dobLames(g,o.x,o.y,9,6+k*9,6+k*9+7*f,1.8*f,LUM.braise);dobMorceaux(g,o.x,o.y,7,15,1.5,k,[LUM.acier,LUM.gomme,LUM.noir],0.4)},onde:(g,s,a,H,o,f,k)=>{const R=o.n||BOULET.r,m=borne(k*2.4,0.15,1),e=1-k;g.push();g.alpha(0.9*e);g.ring(o.x,o.y,R*m,LUM.ivoire,0.4+1.8*e);g.pop();dobLames(g,o.x,o.y,10,R*m,R*m+4*e,1.4*e,LUM.braise);},perd:(g,s,a,H,o,f,k)=>{if(k<0.5)dobLames(g,o.x,o.y,7,4+k*10,8+k*14,1.6*(1-k*2),LUM.braise);dobMorceaux(g,o.x,o.y,6,13,1.3,k,[LUM.acier,LUM.soleil,LUM.braise],0.8)},casse:(g,s,a,H,o,f,k)=>{if(k<0.5)dobLames(g,o.x,o.y,7,4+k*10,8+k*12,1.6*(1-k*2),LUM.violetHi);dobMorceaux(g,o.x,o.y,7,12,1.3,k,[LUM.violetHi,LUM.violet,LUM.ivoire],0.2)},piece:(g,s,a,H,o,f,k)=>{const q=s.pl[o.id],c=q&&q.pieces.length?q.pieces[q.pieces.length-1]:'';if(!c)return;dobFile(g,s,o,c,k);if(k>0.35&&k<0.8){const[x,y]=dobBase(s,o),m=(k-0.35)/0.45;dobLames(g,x,y,8,9+m*4,15+m*6,2.4*(1-m),LUM_PIECE[c][0])}},objet:(g,s,a,H,o,f,k)=>{const q=s.pl[o.id];if(q&&q.obj)dobFile(g,s,o,q.obj,k);if(k>0.35&&k<0.8){const[x,y]=dobBase(s,o),m=(k-0.35)/0.45;dobLames(g,x,y,8,9+m*4,15+m*6,2.4*(1-m),LUM.violetHi)}},or:(g,s,a,H,o,f,k)=>{dobFile(g,s,o,'or',k);if(k>0.35&&k<0.8){const[x,y]=dobBase(s,o),m=(k-0.35)/0.45;dobLames(g,x,y,6,9+m*4,14+m*5,2*(1-m),LUM.soleil)}},// Un turbo part de l'arrière : un éventail bref, à la couleur du joueur, puis les lames de l'engin (84) prennent le relais.
turbo:(g,s,a,H,o,f,k)=>{if(k>0.5)return;const[x,y,h]=dobBase(s,o),b=h+Math.PI,X=x+Math.cos(b)*8,Y=y-2+Math.sin(b)*8,m=k*2;dobLames(g,X,Y,5,1+m*3,9+m*7,2.6*(1-m),LUM.soleil,b,1.5);dobLames(g,X,Y,3,0,6+m*4,1.8*(1-m),LUM.ivoire,b,0.8)},brule:(g,s,a,H,o,f,k)=>{if(k>0.7)return;const[x,y,h]=dobBase(s,o),b=h+Math.PI,X=x+Math.cos(b)*8,Y=y-2+Math.sin(b)*8,m=k/0.7;dobLames(g,X,Y,7,1+m*4,12+m*8,3*(1-m),LUM.braise,b,1.9);dobLames(g,X,Y,4,0,8+m*5,2*(1-m),LUM.soleil,b,1)},gerbe:(g,s,a,H,o,f,k)=>lumGerbe(g,o.x,o.y,f),revient:(g,s,a,H,o,f,k)=>{const T=dobTon(a,o.id);g.push();g.alpha(f);g.ring(o.x,o.y,6+10*f,T?T.cl:LUM.ivoire,1);g.pop()},huile:(g,s,a,H,o,f,k)=>{const[x,y]=dobBase(s,o);dobMorceaux(g,x,y,6,12,1.3,k,[LUM.gommeLo,LUM.violet,LUM.violetHi],0.5)},accroche:(g,s,a,H,o,f,k)=>{if(k<0.5)dobLames(g,o.x,o.y,6,2,7+k*6,1.6*(1-k*2),LUM.acier)},pare:(g,s,a,H,o,f,k)=>{if(k<0.6){const h=dobBase(s,o)[2];dobLames(g,o.x,o.y,7,4+k*5,10+k*8,1.8*(1-k/0.6),LUM.acier,h,2.6)}},rail:(g,s,a,H,o,f,k)=>{dobLames(g,o.x,o.y,6,3+k*9,8+k*12,1.4*f,LUM.ivoire);dobMorceaux(g,o.x,o.y,8,17,2,k,[LUM.acier,LUM.acierLo],0.1)},trou:(g,s,a,H,o,f,k)=>{dobFumee(g,o.x,o.y,5,k,H.bord);dobMorceaux(g,o.x,o.y,6,11,1.4,k,[LUM.gomme,H.trace],0.6)},elimine:(g,s,a,H,o,f,k)=>{const T=dobTon(a,o.id)||lumTons(LUM.danger)
dobFumee(g,o.x,o.y,12,k,H.bord)
if(k<0.45){const m=1-k*1.5;g.poly(dobF(dobEtoile(11,1,0.6,k),o.x,o.y+2,12*m),LUM.braise);g.poly(dobF(dobEtoile(9,1,0.55,0.4),o.x,o.y+2,8*m),LUM.soleil);g.poly(dobF(dobEtoile(9,1,0.5,k*2),o.x,o.y+2,4.6*m),LUM.ivoire)}dobLames(g,o.x,o.y,11,9+k*15,9+k*15+12*f,2.4*f,LUM.soleil);dobMorceaux(g,o.x,o.y,11,25,2.1,k,[T.c,LUM.acier,T.lo,LUM.gomme],0.3)},tour:(g,s,a,H,o,f,k)=>{if(k<0.6){const[x,y]=dobBase(s,o);dobLames(g,x,y,10,9+k*9,16+k*12,2.4*(1-k/0.6),LUM.ivoire)}},gagne:(g,s,a,H,o,f,k)=>{if(k<0.7){const[x,y]=dobBase(s,o);dobLames(g,x,y,10,9+k*9,16+k*12,2.4*(1-k/0.7),LUM.bon)}},}
const dobRien=(g,s,a,H,o,f,k)=>{if(k<0.5)dobLames(g,o.x,o.y,6,5+k*8,9+k*12,1.3*(1-k*2),dobMaitre(a,o.id))}
function dobEffets(g,s,a,H,dessous){for(const o of s.fx){const f=a.motion?borne(o.t/FX_T,0,1):0.7;if((o.g==='turbo'||o.g==='brule'||o.g==='gerbe')===!!dessous&&f>0&&(a.motion||o.t>FX_T/2))(DOB_FX[o.g]||dobRien)(g,s,a,H,o,f,1-f)}}function dobHaut(g,s,a,H){for(const q of s.pl.concat(s.mac))if(q.act==='boulet'&&q.actT>0)dobBoulet(g,s,a,H,q,1)// La visée du Grappin : quatre équerres à la couleur du tireur, qui se ferment autour de l'engin sans toucher le pilote.
for(const f of s.fils){const b=f.vise>0?dobBouts(s,f):null
if(!b)continue
const q=b[4],r=10.5+5*(a.motion?borne(f.vise/sec(a,OBJET.annonce.grappin),0,1):0),c=dobMaitre(a,f.de)
for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]])g.path([[q.x+u*r,q.y-2+v*(r-4.5)],[q.x+u*r,q.y-2+v*r],[q.x+u*(r-4.5),q.y-2+v*r]],c,1.4)}// Moins de mouvement demandé : la forme de l'impact reste une demi-seconde, sans bouger.
dobEffets(g,s,a,H,0)}// ---------- 84 : les engins, leurs pilotes et leurs pseudos (préfixe den) ----------
// Tout LIT l'état, sauf denNomsPas, qui fait glisser les pseudos à la fin d'un pas. Un seul dessin d'engin, denEngin : la piste, le tracé, l'aide,
// les tuiles d'options et la couverture passent tous par lui, sinon une pièce ne se reconnaîtrait plus d'un écran à l'autre.
//
// Une pièce change la SILHOUETTE et porte SA matière ; le fuselage seul porte la couleur du joueur. Le Skin ne tourne jamais, ne rapetisse jamais
// sous 14 et rien ne passe sur son visage : c'est lui qu'on cherche des yeux, pas la voiture. Le contact (ENGIN.r) ne suit pas le dessin.
// Largeur et longueur d'une roue, au cran 0, 1, 2, 3 ; repère local : +x devant, l'engin nu va de -9,2 à 12,4.
const DEN_ROUE=[[2.5,4.8],[3.1,5.2],[3.7,5.8],[4.4,6.4]]
const DEN_ESSIEU=[-7,7.2],DEN_ECART=[4.3,3.9]// Les pilotes d'une image (U13) : « toi », puis les autres dans l'ordre du SPEC. Couleurs de sdk/kernel/skins.js, qu'un jeu ne peut pas lire :
// g.skinAt prend l'indice, le fuselage a besoin de la teinte. Si la bibliothèque change une couleur, cette table suit.
const DEN_QUI=[['bobine',0,'#1dd7a8',''],['cepe',1,'#e79fc7',''],['piaf',2,'#007fff',''],['crapouille',9,'#8ebc6c','#0f7f86'],['fusee',6,'#cc47ac','#ffb36b'],['gambette',5,'#b6a3ff',''],['tournicot',8,'#f08d0e','#cf2f50'],['pincor',4,'#e63d33',''],]
const DEN_IA=['boulon',3,'#fff164','']// denPilote(0) : « toi » ; 1 à 7 : les autres ; -1 : une IA. À étaler dans o : { ...denPilote(0), x, y, h, T }.
const denPilote=(k)=>{const q=k<0?DEN_IA:DEN_QUI[k%DEN_QUI.length];return{skin:q[0],no:q[1],c:q[2],b:q[3],robot:k<0}}
const denCompte=(pieces,fam)=>{let n=0;for(const f of pieces||[])if(f===fam)n++;return Math.min(PIECE.cran,n)}
const denTaille=(a)=>ENGIN.long*(a.players.length>6?ENGIN.foule/ENGIN.k:1)
const denEchelle=(o)=>(o.T||ENGIN.long)/ENGIN.long*ENGIN.k// Ce qui touche le sol : les lames de vitesse et l'ombre. À part, pour que l'ombre de l'un ne passe jamais sur le pilote de l'autre.
function denSous(g,H,o){const k=denEchelle(o),z=o.haut||0,w=DEN_ROUE[denCompte(o.pieces,'pneus')][0],T=lumTons(o.c,o.b)
if(o.vite)lumLames(g,o.x,o.y-z,o.h,o.vite,T,k)
if(o.aspi)lumLames(g,o.x,o.y-z,o.h,0.8,T,k*1.15,LUM.ivoire)// En l'air l'ombre se décolle, mais d'un tiers seulement : au vrai soleil elle tombait 16 px à côté, et c'est elle qui dit où l'on retombe.
lumOmbre(g,H,lumPose([[-10,-4.4-w],[9,-4.2-w],[13,0],[9,4.2+w],[-10,4.4+w]],o.x,o.y,o.h,k),3.4*k,z*0.3,0.42)}// o = { x, y, h, T, c, b, skin, step, pieces, usine, obj, der, turbo, haut, voile } (CONTRAT §4.11) ; T : longueur de l'engin nu, 16 en course.
// skin : une place ou un joueur (g.skin), ou l'id d'un Skin avec no, sa couleur de 0 à 9 (g.skinAt) ; null : personne au volant.
// der : côté du dérapage ; turbo : flammes, 1 pour le grand, 1,6 pour la Nitro ; haut : px en l'air ; voile : 0 net, 1 presque effacé ; step : s, pour ce qui vacille.
// En plus : vite 0 à 1 (lames), aspi, braque (rad), charge 0 à 2 (éclats aux roues), abime (nez plié), sol faux (ombre déjà faite), dir, pose, crown, robot, u.
// phares : ignoré, il n'y en a pas (DIRECTION §4).
function denEngin(g,H,o){const k=denEchelle(o),a=o.h,z0=o.haut||0,t=o.step||0,u=o.u||(o.T>=14?Math.max(ENGIN.skin,o.T*0.875):(o.T||ENGIN.long)*0.875),T=lumTons(o.c,o.b),M=LUM_PIECE
const m=denCompte(o.pieces,'moteur'),p=denCompte(o.pieces,'pneus'),pc=denCompte(o.pieces,'parechocs'),r=denCompte(o.pieces,'reservoir'),[w,lr]=DEN_ROUE[p],cos=Math.cos(a),sin=Math.sin(a)
const P=(q)=>lumPose(q,o.x,o.y-z0,a,k),pale=o.voile||0// Pâle : les teintes rejoignent celle de la route, au lieu de passer en transparence, où l'on voyait les essieux à travers le pilote.
const te=(c)=>(pale?lumMix(c,H.route,0.6*pale):c),vo=(q,b,h,c)=>lumVol(g,P(q),b*k,h*k,te(c[0]),te(c[1])),plat=(q,z,c)=>g.poly(lumHaut(P(q),z*k),te(c))
if(o.sol!==false)denSous(g,H,o)// Les roues : les deux du fond d'abord, les deux de devant par-dessus tout, dans l'ordre où l'œil les voit.
const roues=[]
for(const i of[0,1])for(const c of[-1,1]){const y=c*(DEN_ECART[i]+w/2);roues.push([DEN_ESSIEU[i],y,DEN_ESSIEU[i]*sin+y*cos])}roues.sort((q,n)=>q[2]-n[2])
const roue=([rx,ry])=>{const br=rx>0?o.braque||0:0
lumRoue(g,(Q)=>P(lumPose(Q,rx,ry,br)),lr/2,w,k,Math.cos(a+br),[te(LUM.gomme),te(LUM.gommeLo),te(p?M.pneus[0]:LUM.acierLo)],p?0.5+p*0.55:0)}
roue(roues[0]);roue(roues[1])
for(const rx of DEN_ESSIEU)plat(lumBoite(rx-0.7,-4.6,1.4,9.2),1.6,LUM.acierLo)
const obus=(c)=>{if(!r)return
const R=1+r*0.45,a0=r>1?-3.8:-0.6,y=c*5.4
vo([[a0,y-R],[3,y-R],[4.4,y],[3,y+R],[a0,y+R]],0.8,2+r*0.9,M.reservoir)
if(r>2)plat(lumBoite(-0.8,y-R,1.6,R*2),4.7,LUM.ivoire)}
const pres=cos>=0?1:-1            // le flanc tourné vers nous passe devant le fuselage
const etrave=()=>{if(pc===1)vo(lumBoite(12,-4.6,1.8,9.2),0.8,2.6,M.parechocs)
if(pc===2)vo([[10.6,-7],[13.6,-6],[14.8,0],[13.6,6],[10.6,7]],0.6,3.2,M.parechocs)
if(pc===3){vo([[8.6,-9],[12.4,-8],[17.4,0],[12.4,8],[8.6,9]],0.4,4,M.parechocs);for(const c of[-1,1])plat([[12.6,c*5.2],[15.2,c*2.6],[12.2,c*2.2]],4,M.parechocs[1])}}
const moteur=()=>{if(m)vo(lumBoite(-13.4,-2.2-m*0.45,4.8,4.4+m*0.9),1.6,3.6+m*1.1,M.moteur)
if(m>1){const l=m>2?5.8:4.4,e=m>2?3:2.4;for(const c of[-1,1])vo(lumBoite(-12.4-l,c*e-0.9,l,1.8),2,3.8,M.parechocs)}if(m>2)vo(lumBoite(-12.9,-1.8,3.4,3.6),6.9,8.4,[LUM.ivoire,LUM.ivoireLo])}
obus(-pres)
if(sin<0)etrave();else moteur()      // le bout qui s'éloigne de nous passe derrière
// Le nez se plie quand on vient de prendre un gros coup : la victime se reconnaît, même une seconde après l'éclat (F54).
const nez=o.abime?[[9.4,-2.9],[11,0.9],[8.6,2.5]]:[[12.4,-1.5],[12.4,1.5]]// Un aileron à sa couleur tant qu'aucun pare-chocs n'est monté : nu, le fuselage seul se lisait « planche à repasser ».
if(!pc&&!o.abime)vo([[9.6,-5],[11.6,-5],[12.6,0],[11.6,5],[9.6,5]],0.6,1.7,[T.cl,T.lo])
vo([[-9,-3.1],[-5.4,-4.5],[0,-4.5],...nez,[0,4.5],[-5.4,4.5],[-9,3.1]],0.8,3.4,[T.c,T.lo])
const jour=sin+cos>0?-1:1        // la moitié du dessus que touche le soleil, en haut à droite, quel que soit le cap
plat(o.abime?[[0,jour*4.4],[8,jour*2.7],[8,0],[0,0]]:[[0,jour*4.4],[12.4,jour*1.5],[12.4,0],[0,0]],3.4,T.cl)
if(o.abime)plat([[7.4,-3],[9.4,-2.9],[11,0.9],[8.6,2.5],[8.2,0.2]],3.5,LUM.acier);else plat(lumBoite(3,-0.75,9,1.5),3.45,T.b)// Une montée d'usine : un filet de sa matière en travers du nez, rien de plus. Elle ne tombe pas, elle ne doit pas passer pour une pièce.
if(o.usine){let i=0;for(const f of FAMILLES)if(o.usine[f]>0)plat(lumBoite(4.8+i++*1.8,-2.3,1,4.6),3.5,M[f][0])}obus(pres)
if(sin<0)moteur();else etrave()
if(o.turbo>0)for(const y of m>2?[-3,3]:m>1?[-2.4,2.4]:[0]){const x0=m>1?-17.2:m?-13.6:-9.4,l=(4+o.turbo*9)*(1+0.16*Math.sin(t*40+y)),[A,B]=P([[x0,y],[x0-l,y]]),e=2.6*k
g.blade(A[0],A[1]-e,B[0],B[1]-e,LUM.braise,(2.6+o.turbo)*k,0);g.blade(A[0],A[1]-e,(A[0]+B[0])/2,(A[1]+B[1])/2-e,LUM.ivoire,(1.3+o.turbo*0.5)*k,0)}// Les éclats d'une roue du fond passent derrière le pilote : dessinés après, ils lui tombaient sur le visage.
const eclat=(q)=>{if(o.charge&&q[0]<0)denEclat(g,P([[q[0]-2,q[1]]])[0],k,o.charge,a,t)}
eclat(roues[0]);eclat(roues[1])
denPilotage(g,o,P([[-3.4,0]])[0],u,k,T,cos,te)
roue(roues[2]);roue(roues[3])
if(o.obj)denPorte(g,o.obj,P,k,sin)
eclat(roues[2]);eclat(roues[3])}// Le pilote, debout au volant. Le rebord du siège cache ses pieds et l'ombre que le SDK pose dessous, jamais son visage.
function denPilotage(g,o,S,u,k,T,cos,te){const yb=S[1]-3.4*k+(o.tasse||0),R=u*0.4,e=u/14
if(o.skin!==null&&o.skin!==undefined){const v={dir:o.dir!==undefined?o.dir:cos>0.55?0:cos<-0.55?1:2,t:0.4}
if(o.pose!==undefined)v.pose=o.pose
if(o.crown!==undefined)v.crown=o.crown
if(o.robot!==undefined)v.robot=o.robot
if(o.voile){g.push();g.alpha(1-0.5*o.voile)}if(typeof o.skin==='string')g.skinAt(o.skin,o.no===undefined?o.c:o.no,S[0],yb-u*0.39,u,v)
else g.skin(o.skin,S[0],yb-u*0.39,u,v)
if(o.voile)g.pop()}g.poly([[-1,-1.2],[1,-1.2],[1,0.9],[0.8,1.9],[-0.8,1.9],[-1,0.9]].map((q)=>[S[0]+q[0]*R,yb+q[1]*e]),te(T.mi))
g.rect(S[0]-R,yb-1.5*e,R*2,0.7*e,te(T.cl))}// L'objet qu'on tient : un petit fût violet arrimé, le même signe qu'à la fiche. Sur le nez, ou sur l'arrière quand le nez passe derrière le pilote.
function denPorte(g,cle,P,k,sin){const q=P([[sin<-0.5?-10.4:7.4,0]])[0],r=3.5*k,y=q[1]-3.6*k
g.ellipse(q[0],y,r,r*0.86,LUM.violet);g.ellipse(q[0],y-1.2*k,r,r*0.86,LUM.violetHi);g.ellipse(q[0],y-1.2*k,r*0.8,r*0.68,LUM.violetLo)
dobObjet(g,cle,q[0],y-1.2*k,r*1.25)}// Le dérapage chargé : des éclats aux roues arrière, jaunes au petit turbo, plus longs et blancs au cœur au grand. On sait quand lâcher sans lire.
function denEclat(g,q,k,n,a,t){const l=(n>1?7:4.4)*k,bat=Math.sin(t*30)*0.25
for(const d of[-0.75,0,0.75]){const b=a+Math.PI+d+bat;g.blade(q[0],q[1]-k,q[0]+Math.cos(b)*l,q[1]-k+Math.sin(b)*l,n>1?LUM.braise:LUM.soleil,2.2*k,0)}g.circle(q[0],q[1]-k,(n>1?1.7:1.1)*k,LUM.ivoire)}// ---------- Ce qu'un joueur montre, tiré de sa fiche ----------
// De front, les engins sont à 8,2 px et les Skins larges de 15 : un sur deux recule de 7 px au dessin, le temps que la file s'étire. En course à cinq ou plus, la grille a ses rangs.
// La règle n'en sait rien, et le décalage fond en une seconde et demie.
function denRecul(s,q){if(q.way>40||s.ensemble||(!s.tours&&s.pl.length>4)||q.tour>0)return 0
let rang=0
for(const n of s.pl)if(n.off<q.off)rang++
return rang%2?7*borne(1-(q.way+7)/40,0,1):0}// Où l'engin se voit : dans l'eau il reste où il est tombé, puis paraît, pâle, là où il va repartir (F46 : personne ne disparaît).
function denOu(s,a,q){if(q.dehors>0){const f=q.dehors/sec(a,RETOUR.dehors)
if(f>0.45)return{x:q.x,y:q.y,h:q.h,haut:0,eau:(f-0.45)/0.55}
const p=cirAu(cirDe(s),q.way,0)
return{x:p.x,y:p.y,h:Math.atan2(p.ty,p.tx),haut:0,eau:0,revient:1}}const d=denRecul(s,q),h=q.huile>0&&q.tete<=0?q.h+Math.sin(q.huile*0.32)*0.5:q.h
return{x:q.x-Math.cos(q.h)*d,y:q.y-Math.sin(q.h)*d,h,haut:q.air>0?Math.sin(borne(q.air/SAUTE.vol,0,1)*Math.PI)*11:0,eau:0}}// Le o de denEngin pour la place p.
function denFiche(s,a,p,ou){const q=s.pl[p.id],nitro=q.act==='nitro'||(q.turbo>0&&q.tv===4),T=q.tv===2?1:0.65,roule=borne((q.v/N.V-0.35)*0.62,0,0.55),tourne=q.der?-q.der*0.4:borne(angle(q.vise-q.h),-0.45,0.45)
return{x:ou.x,y:ou.y,h:ou.h,haut:ou.haut,T:denTaille(a),c:p.color,b:p.colorB,skin:p.id,step:a.motion===0?0:a.t+p.id,pieces:q.pieces,usine:q.usine,obj:q.saute?'':q.obj,der:q.der,turbo:q.dehors>0?0:nitro?1.6:q.turbo>0?T:0,vite:q.dehors>0||q.saute?0:Math.min(1,roule+(nitro?0.45:q.turbo>0?0.3:0)),aspi:q.aspi>=ASPI.pas&&q.dehors<=0,braque:tourne,charge:q.der&&q.charge>=N.D_2?2:q.der&&q.charge>=N.D_1?1:0,abime:q.repit>0&&q.abri<=0,voile:q.saute?1:ou.revient?0.7:0,crown:denTete(s,q),robot:false,sol:false,// Contre le bord du haut, le bandeau coupait le visage, et cachait la couronne du premier : le pilote s'assoit plus bas, l'engin ne bouge pas.
// Ensemble, 4 px au plus : plus bas, une chose qui le frôle lui couvrait ce qui restait du visage (contrat 24, trois à sept fois une demi-seconde par partie, plus aucune depuis).
tasse:s.ensemble?borne(a.field.y+11-ou.y+ou.haut,0,4):borne(a.field.y+(denTete(s,q)?16:13)-ou.y+ou.haut,0,7),}}// La couronne : une seule tête, et seulement quand le classement veut dire quelque chose.
const denTete=(s,q)=>!s.ensemble&&s.pl.length>1&&q.place===1&&s.ordre[0]===q.id&&(q.tour>0||q.arrive>0)&&!q.saute// Sous les engins : gomme, poussière, anneaux, ombres, lames.
function denOmbres(g,s,a,H){const C=cirDe(s),dernier=lecDernier(s,a),presse=dernier&&s.saut.t>=0     // le même que sur la fiche et au bandeau
for(const p of a.players)if(!s.pl[p.id].dehors&&!s.pl[p.id].saute)denGomme(g,s,C,H,s.pl[p.id],a)
for(const p of a.players){const q=s.pl[p.id],ou=denOu(s,a,q)
if(ou.eau)continue
if(dernier===q)lumAnneau(g,ou.x,ou.y,12+(a.motion===0||!presse?0:Math.sin(a.t*9)),LUM.danger,presse?1.6:1)
else if(q.abri>0||q.repit>0)denRepit(g,ou,q.abri>0?q.abri/sec(a,RETOUR.abri):q.repit/sec(a,CHOC.repit))
if(q.saute){g.push();g.alpha(0.4)}denSous(g,H,denFiche(s,a,p,ou))
if(q.saute)g.pop()}}// Rien ne peut me faire perdre une pièce tant que l'anneau n'est pas vide : il se vide à vue.
function denRepit(g,ou,f){lumAnneau(g,ou.x,ou.y,11.5,LUM.ivoire,0.7,0.28);g.push();g.alpha(0.9);g.scale(1,0.7);g.arc(ou.x,ou.y/0.7,11.5,-Math.PI/2,-Math.PI/2+TAU*borne(f,0.02,0.999),LUM.ivoire,1.3);g.pop()}// Les traces ne sont pas dans l'état : elles se redessinent d'après le chemin déjà fait, longues comme la charge, et s'effacent pendant le turbo.
function denGomme(g,s,C,H,q,a){const glisse=q.huile>0&&!q.air,sortie=!q.der&&q.turbo>0&&q.tv>0&&q.tv<3,total=(q.tv===2?N.T_2:N.T_1)+N.T_PLUS*pieCran(q,'reservoir')
const l=q.der?Math.min(46,6+q.charge*1.35):glisse?26:sortie?34:0,d0=sortie?Math.max(0,total-q.turbo)*1.4:0,k=sortie?borne(q.turbo/total,0,1)*0.6:0.65
if(l>4&&l>d0){const w0=q.voie?q.cw:q.way,T=denTaille(a)/ENGIN.long*ENGIN.k
for(const e of[-4.6,4.6]){const L=d0>0?[]:lumPose([[-7,e]],q.x,q.y,q.h,T)
for(let d=Math.max(9,d0);d<=l+9;d+=5){const p=cirAu(C,w0-d,q.voie),o=q.off+e*0.75+(glisse?Math.sin(d*0.35)*2:0);L.push([p.x-p.ty*o,p.y+p.tx*o])}if(L.length>1){g.push();g.alpha(glisse?0.8:k);g.path(L,glisse?LUM.violetLo:LUM.noir,1.5);g.pop()}}}if((q.der||q.herbe>0)&&!q.air&&q.v>0.4){const p=lumPose([[-9,q.der?q.der*5:0]],q.x,q.y,q.h,ENGIN.k)[0];lumPoussiere(g,H,p[0],p[1],q.h,q.der?2.6:2)}}// Les engins, du haut vers le bas, machines de la Régie comprises (davMachines rend [{ y, trace }]).
function denTous(g,s,a,H){const L=a.players.map((p)=>{const q=s.pl[p.id],ou=denOu(s,a,q);return{y:ou.y+(q.saute?-400:0),trace:()=>denJoueur(g,s,a,H,p,q,ou)}}),M=s.mac.length||s.av?davMachines(g,s,a,H):[]
for(const m of Array.isArray(M)?M.concat(L).sort((q,n)=>q.y-n.y):L.sort((q,n)=>q.y-n.y))m.trace()}function denJoueur(g,s,a,H,p,q,ou){if(ou.eau){ // à l'eau : l'engin a coulé, le pilote surnage au milieu d'une onde. La gerbe, brève, est un effet (82)
const T=lumTons(p.color,p.colorB),u=ENGIN.skin,y=ou.y+3*(1-ou.eau)
lumAnneau(g,ou.x,y,9+(1-ou.eau)*5,LUM.ecume,1.1,0.4+0.5*ou.eau);lumAnneau(g,ou.x,y,7,LUM.ecume,0.8,0.5)
g.skin(p,ou.x,y-u*0.34,u,{dir:2,pose:'triste',robot:false});g.poly(lumPose([[-0.62,0],[0.62,0],[0.8,0.26],[0.3,0.42],[-0.3,0.42],[-0.8,0.26]],ou.x,y-1,0,u*0.66),H.mer);g.poly(lumPose([[-2,-1.2],[5,-0.5],[5,0.5],[-2,1.2]],ou.x+6,y+2,-0.4),T.c)
return}const o=denFiche(s,a,p,ou)
denEngin(g,H,o)
if(o.abime)denFumee(g,o)}// Un engin qui vient d'encaisser fume : deux bouffées qui montent de l'arrière, jamais devant le pilote.
function denFumee(g,o){const q=lumPose([[-13,0]],o.x,o.y-(o.haut||0),o.h,ENGIN.k)[0]
for(const i of[0,1]){const f=(o.step*1.1+i*0.5)%1;g.push();g.alpha(0.75*(1-f));g.poly(lumPose(lumRond(2+f*3,7),q[0]-Math.cos(o.h)*f*5,q[1]-4-f*8),LUM.sourd);g.pop()}}// ---------- Les pseudos ----------
// La place d'un nom vit dans s.noms (x, y : son milieu ; c : le rang de l'endroit choisi), sinon il sauterait d'un côté à l'autre dès que deux engins
// se croisent. Un pas sur huit chacun rechoisit, avec un avantage à la place qu'il tient ; à chaque pas il suit son engin, puis ceux qui se
// touchent s'écartent. Deux noms l'un sur l'autre n'en disent aucun des deux.
const DEN_NOM={tous:8,perdu:64,trajet:0.045,garde:1.4,suit:0.2,vite:3.2,bas:9,haut:17,cote:10,saute:95}
const denNomK=(a)=>(a.players.length>4?0.72:0.82)// Demi-largeur et demi-hauteur du voile de g.tag ; en équipes, le signe du camp devant le nom compte.
const denNomBoite=(a,p)=>{const t=denNomK(a);return[Math.min(8,p.name.length)*3*t+(a.side(p.id)>=0?7:2.5),3.5*t+1.6]}// Les endroits d'un nom, du meilleur au pire : dessous, dessus, à côté, puis plus loin, où un trait le relie.
const DEN_LIEUX=[[0,1,0],[0,-1,0.5],[1,0,0.7],[-1,0,0.7],[0.7,1,0.4],[-0.7,1,0.4],[0.7,-1,0.8],[-0.7,-1,0.8],[0,1.8,2],[0,-1.6,2.4],[1,0.8,1.2],[-1,0.8,1.2],[1,-0.8,1.4],[-1,-0.8,1.4],[1.7,0,3],[-1.7,0,3],[0.8,2.4,3.4],[-0.8,2.4,3.4],[0,-2.3,3.8]]
const denNomEn=(B,q,c)=>{const[dx,dy]=DEN_LIEUX[c];return[q.x+dx*(DEN_NOM.cote+B[0]),q.y+(dy>0?dy*(DEN_NOM.bas+B[1]):dy*(DEN_NOM.haut+B[1]))-(dy?0:3)]}
const denNomBorne=(a,B,x,y)=>{const f=a.field;return[borne(x,f.x+3+B[0],f.x+f.w-3-B[0]),borne(y,f.y+2+B[1],Math.min(f.y+f.h,172)-1-B[1])]}// Part commune de deux boîtes, de 0 à 1.
const denCroise=(x,y,w,h,X,Y,W,Z)=>{const u=Math.min(w+W-Math.abs(x-X),2*Math.min(w,W)),v=Math.min(h+Z-Math.abs(y-Y),2*Math.min(h,Z));return u>0&&v>0?0.35+0.65*u*v/(4*Math.min(w,W)*Math.min(h,Z)):0}// Le corps tel qu'on le voit : en l'air, le nom monte avec lui, sinon il lui passait sur le visage.
const denCorps=(s,a,q)=>{const o=denOu(s,a,q);return{x:o.x,y:o.y-o.haut}}// À appeler une fois à la fin de chaque pas (90) : la seule fonction de dessin qui écrit.
function denNomsPas(s,a){const J=a.players,B=J.map((p)=>denNomBoite(a,p)),O=J.map((p)=>denCorps(s,a,s.pl[p.id]))
for(let i=s.noms.length;i<J.length;i++)s.noms.push({x:0,y:0,c:0})
J.forEach((p,i)=>{const n=s.noms[p.id];if(loin2(n.x,n.y,O[i].x,O[i].y)>DEN_NOM.saute*DEN_NOM.saute){const v=denNomBorne(a,B[i],...denNomEn(B[i],O[i],n.c));n.x=v[0];n.y=v[1]}})// V : où chaque nom va, pour que les autres l'évitent là-bas et pas là où il passe. À huit, un seul nom rechoisit par pas : tous d'un coup
// coûtaient huit fois plus et bougeaient ensemble.
const V=J.map((p,i)=>denNomBorne(a,B[i],...denNomEn(B[i],O[i],s.noms[p.id].c)))
J.forEach((p,i)=>{if((s.pas+i)%DEN_NOM.tous===0){s.noms[p.id].c=denNomChoix(s,J,B,O,V,i,a);V[i]=denNomBorne(a,B[i],...denNomEn(B[i],O[i],s.noms[p.id].c))}})
J.forEach((p,i)=>{const n=s.noms[p.id],q=s.pl[p.id],v=V[i],roule=!q.dehors&&!s.tours&&s.pas>0&&q.v>0
n.x+=roule?q.vx*0.8:0;n.y+=roule?q.vy*0.8:0// En changeant de côté il glisse, il ne saute pas : l'œil le suit.
const ex=v[0]-n.x,ey=v[1]-n.y,e=Math.sqrt(ex*ex+ey*ey)||1,k=Math.min(DEN_NOM.suit,DEN_NOM.vite/e+0.03)// Deux noms qui se barrent la route ne se lâchent plus : au-delà de 64 px, il se repose d'un coup là où il allait.
if(e>DEN_NOM.perdu){n.x=v[0];n.y=v[1]}else{n.x+=ex*k;n.y+=ey*k}const d=denNomBorne(a,B[i],n.x,n.y);n.x=d[0];n.y=d[1]})
for(let k=0;k<4;k++)for(let i=1;i<J.length;i++)for(let j=0;j<i;j++)denNomEcarte(a,s.noms[J[i].id],B[i],s.noms[J[j].id],B[j])
for(const n of s.noms){n.x=r2(n.x);n.y=r2(n.y)}}// Au départ, et chaque fois qu'on repose tout le monde (contrat suivant), les noms sont déjà rangés avant la première image.
function denNomsPose(s,a){const pas=s.pas
for(const n of s.noms){n.x=0;n.y=0;n.c=0}for(let k=0;k<64;k++){s.pas=pas+k;denNomsPas(s,a)}s.pas=pas}function denNomChoix(s,J,B,O,V,i,a){const me=J[i].id,[w,h]=B[i]// Ce qu'un nom ne doit pas couvrir, seulement tout près : un piège, qu'on n'aurait pas vu ; une caisse, dont le contenu se choisit de loin ;
// une machine, qui se peint par-dessus les noms.
const Z=[],pose=(z,l,m,k,y)=>{if(Math.abs(z.x-O[i].x)<48+l&&Math.abs(z.y-O[i].y)<42+m)Z.push([z.x,y,l,m,k])}
for(const z of s.sol)pose(z,6,5,9,z.y)
for(const z of s.caisses)if(!(z.t>0))pose(z,5,5,3,z.y)
for(const m of s.mac){const r=advFiche(m.sorte).r;pose(m,r+3,r+2,8,m.y-r/2)}let mieux=0,prix=1e9
for(let c=0;c<DEN_LIEUX.length;c++){const v=denNomEn(B[i],O[i],c),[x,y]=denNomBorne(a,B[i],v[0],v[1])
let d=DEN_LIEUX[c][2]-(c===s.noms[me].c?DEN_NOM.garde:0)+0.25*(Math.abs(x-v[0])+Math.abs(y-v[1]))+DEN_NOM.trajet*(Math.abs(x-s.noms[me].x)+Math.abs(y-s.noms[me].y))
for(let j=0;j<J.length&&d<prix;j++){const o=O[j]
if(Math.abs(o.x-O[i].x)>110)continue
d+=14*denCroise(x,y,w,h,o.x,o.y-6,6.5,8)+4*denCroise(x,y,w,h,o.x,o.y+2,9,5)
if(j===i)continue
d+=30*denCroise(x,y,w,h,V[j][0],V[j][1],B[j][0],B[j][1])
if(loin2(x,y,o.x,o.y)<loin2(x,y,O[i].x,O[i].y))d+=3          // plus près d'un autre que de moi : on le lirait à lui
}for(const z of Z)if(d<prix)d+=z[4]*denCroise(x,y,w,h,z[0],z[1],z[2],z[3])
if(d<prix){prix=d;mieux=c}}return mieux}// Deux voiles qui se touchent se repoussent par le chemin le plus court, moitié chacun ; au bord du cadre, celui qui peut bouger fait tout.
function denNomEcarte(a,n,B,m,D){const u=B[0]+D[0]+1-Math.abs(n.x-m.x),v=B[1]+D[1]+0.8-Math.abs(n.y-m.y)
if(u<=0||v<=0)return
const dx=u<v?(n.x>=m.x?u:-u):0,dy=u<v?0:(n.y>=m.y?v:-v),p=denNomBorne(a,B,n.x+dx/2,n.y+dy/2),q=denNomBorne(a,D,m.x-dx/2,m.y-dy/2)
n.x=p[0];n.y=p[1];m.x=q[0];m.y=q[1]}// Sous les engins (80) : un visage passe avant un nom. Loin de son engin, un trait à sa couleur ramène à lui ; un refus s'écrit contre le nom, 0,8 s.
function denNoms(g,s,a){for(const p of a.players){const n=s.noms[p.id],q=s.pl[p.id]
if(!n)continue
const ou=denCorps(s,a,q),[w,h]=denNomBoite(a,p),T=lumTons(p.color,p.colorB),cy=ou.y-4,x0=borne(ou.x,n.x-w,n.x+w),y0=borne(cy,n.y-h,n.y+h),d=Math.sqrt(loin2(x0,y0,ou.x,cy))// Le trait s'arrête au bord du corps : il ne raye jamais un visage.
if(d>18){g.push();g.alpha(0.7);g.blade(x0,y0,ou.x+(x0-ou.x)*12/d,cy+(y0-cy)*12/d,T.nom,0.9,0.5);g.pop()}if(q.saute){g.push();g.alpha(0.6)}g.tag(p,n.x,n.y)
if(q.saute)g.pop()
if(q.nonT>0&&q.non&&!q.saute&&!p.bot){      // le refus d'un sorti ne regarde que lui : son téléphone le dit ; celui d'une IA, personne
const t=0.7,l=(g.dit?g.dit(q.non):q.non).length*3*t+2,v=n.y+(n.y<ou.y?-1:1)*(h+3.4)// NOTE 2026-12-30 : en bas de piste, le refus passait sous la marge que coupent certaines télés (Y2) ; au-dessus du nom, il cacherait le visage : il va à côté.
const cote=v>167.5||v<a.field.y+3.5,y=cote?n.y:v,x=borne(cote?n.x+(n.x>a.field.x+a.field.w/2?-1:1)*(w+l+1):n.x,a.field.x+3+l,a.field.x+a.field.w-3-l)
g.push();g.alpha(0.5);g.rect(x-l,y-3.2,l*2,6.4,T.voile);g.pop();g.text(q.non,x,y-2.45,LUM.encre,{size:t,align:'center'})}}}// ---------- 85 : le dessin d'Au tracé (préfixe dto). CONTRAT §7 et §12, conception/tours.md §6 ----------
// Un trait se lit par sa FORME, jamais par sa seule couleur : des chevrons qui filent, je réfléchis ; un ruban plein et une coche, c'est fini, il ne
// cédera plus. Une croix rouge : là je sors. Deux chevrons braise au bout, tant qu'on cherche : aucune issue au coup d'après. Une étoile
// en deux couleurs : ici, au même instant, deux engins se touchent si rien ne bouge. Personne n'est « moi » sur un écran commun : l'éventail entier (21 points) ne
// paraît qu'à deux humains au plus ; au-delà, seulement les quatre points où le pouce peut sauter, sinon 168 points font du bruit.
// Rien n'est gardé d'une image à l'autre (A3) : les courbes, les sorties et les issues viennent de 45 à chaque fois. Ce qu'on voit EST la règle (E21).
const DTO_CIBLE=[[0,-1],[1,0],[0,1],[-1,0]]// Deux fois plus longue que large : presque équilatérale, une flèche de travers se lisait dans le mauvais sens.
const DTO_FLECHE=[[10.5,0],[-5,-4.6],[-1.6,0],[-5,4.6]]
const DTO_COCHE=[[-1.8,0.1],[-0.4,1.6],[2.4,-1.6]]                                // debout dans la flèche, quel que soit son sens
const DTO_PLACES=[[0,-20],[14,-13],[-14,-13],[15,3],[-15,3],[0,13]]          // où l'objet révélé peut paraître autour de son engin
const dtoHomme=(a,id)=>!(a.players[id].level>0)                                     // comme 45 : une place reprise par une IA n'est plus attendue
const dtoLarge=(a,l)=>l.filter((id)=>dtoHomme(a,id)).length<3                         // assez peu d'humains pour l'éventail entier
const dtoChoix=(s,a)=>!!(s.tt&&a.turn&&a.turn.together)
const dtoCligne=(a,v)=>(a.motion===0?0:Math.sin(a.t*v)*(a.motion===undefined?1:a.motion))// Reste-t-il une arrivée sur la route au coup suivant ? r : l'état rendu par touPapier. Mêmes conditions que l'arrivée posée d'avance (touSur).
function dtoIssue(s,a,C,id,r){const max=TT.elan+pieCran(s.pl[id],'moteur')*TT.moteur,co=Math.cos(r.h),si=Math.sin(r.h),l=[]
for(let i=-TT.base;i<=TT.base;i++)for(let j=-TT.base;j<=TT.base;j++){const x=r.ex+i,y=r.ey+j,v=x*x+y*y
if(Math.abs(i)+Math.abs(j)<TT.base*2&&v<=max*max+0.01&&x*co+y*si>-0.01)l.push([i,j,v])}// En freinant d'abord : la première issue suffit, et c'est presque toujours la plus courte.
return l.sort((u,v)=>u[2]-v[2]).some((o)=>!touPapier(C,r,o[0],o[1]).sort)}// Ce qu'on montre d'une place qui choisit : sa courbe P, le morceau où elle quitte la route (coupe), et si elle va trop vite pour la suite.
// « Trop vite » ne se dit qu'à qui peut encore freiner : jusqu'à 21 courbes à juger, le plus cher de tout ce dessin.
function dtoPlan(s,a,id){const c=s.tt.choisi[id],C=cirDe(s),P=touChemin(s,a,id,c.cx,c.cy),r=touPapier(C,touEtat(s,id),c.cx,c.cy)
return{id,P,sort:r.sort>0,coupe:r.sort||P.length-1,vite:!r.sort&&!c.fini&&dtoHomme(a,id)&&!dtoIssue(s,a,C,id,r)}}// ---------- Les traits ----------
const dtoLoin=(p,q)=>Math.sqrt(loin2(p[0],p[1],q[0],q[1]))// Le point à la distance d le long d'une ligne, et son angle ; null au-delà du bout.
function dtoAu(P,d){for(let i=1;i<P.length;i++){const l=dtoLoin(P[i-1],P[i])
if(d<=l&&l>0){const f=d/l;return[P[i-1][0]+(P[i][0]-P[i-1][0])*f,P[i-1][1]+(P[i][1]-P[i-1][1])*f,Math.atan2(P[i][1]-P[i-1][1],P[i][0]-P[i-1][0])]}d-=l}return null}const dtoLong=(P)=>{let l=0;for(let i=1;i<P.length;i++)l+=dtoLoin(P[i-1],P[i]);return l}
const dtoAngle=(P)=>{const n=P.length;return n<2?0:Math.atan2(P[n-1][1]-P[n-2][1],P[n-1][0]-P[n-2][0])}// Fini : un ruban plein, fin sous les roues et large à l'arrivée ; il dit d'un coup d'œil dans quel sens et jusqu'où.
function dtoRuban(g,P,w0,w1,coul){const G=[],D=[],n=P.length
if(n<2)return
for(let i=0;i<n;i++){const u=P[Math.max(0,i-1)],v=P[Math.min(n-1,i+1)],l=dtoLoin(u,v)||1,w=(w0+(w1-w0)*i/(n-1))/2,nx=-(v[1]-u[1])/l*w,ny=(v[0]-u[0])/l*w
G.push([P[i][0]+nx,P[i][1]+ny]);D.unshift([P[i][0]-nx,P[i][1]-ny])}g.poly(G.concat(D),coul)}// Il réfléchit : des chevrons à angles vifs, un tous les 7 px, qui filent vers l'arrivée.
function dtoTirets(g,P,coul,file,k){const L=dtoLong(P)-4
for(let d=9+file*7,n=0;d<L&&n<22;d+=7,n++){const p=dtoAu(P,d)
if(p)g.poly(lumPose([[-1.8,-1.5],[0.4,-1.5],[2.4,0],[0.4,1.5],[-1.8,1.5],[-0.2,0]],p[0],p[1],p[2],k),coul)}}function dtoCroix(g,x,y,r,w){for(const e of[1,-1])g.path([[x-r,y-r*e],[x+r,y+r*e]],LUM.danger,w)}// L'arrivée : une flèche pleine et sa coche, ou creuse tant qu'il cherche.
function dtoPointe(g,s,a,id,f,ang){const c=s.tt.choisi[id],T=lumTons(a.players[id].color,a.players[id].colorB),homme=dtoHomme(a,id)
const presse=!c.fini&&homme&&s.tt.presse>0                                       // on n'attend plus que lui : sa flèche bat, en ivoire
const A=lumPose(DTO_FLECHE,f[0],f[1],ang,(homme?1:0.85)*(presse?1.12+dtoCligne(a,6)*0.12:1))
if(c.fini){g.poly(A,T.c);g.path(DTO_COCHE.map((p)=>[f[0]+p[0]-Math.cos(ang)*0.4,f[1]+p[1]-Math.sin(ang)*0.4]),LUM.nuit,1.2)}else{g.push();g.alpha(presse?0.85:0.4);g.poly(A,T.c);g.pop();g.path(A,presse?LUM.ivoire:T.cl,presse?1.2:1,true)}}// Une place qui choisit. Fini : un ruban ; sinon des chevrons, et les points où elle peut encore aller.
function dtoTrace(g,s,a,plan,large){const id=plan.id,c=s.tt.choisi[id],T=lumTons(a.players[id].color,a.players[id].colorB),P=plan.P,n=P.length
const homme=dtoHomme(a,id),ang=dtoAngle(P),f=P[n-1],route=plan.sort?P.slice(0,plan.coupe+1):P
if(!c.fini&&homme){// À deux au plus : à cinq, ces lames ivoire sans maître sortaient de la route et se lisaient comme des trajets.
if(large)dtoElan(g,s.pl[id],s.tt.bouge[id].ex,s.tt.bouge[id].ey)
for(const t of touArrivees(s,a,id)){if(!t.ok||(t.cx===c.cx&&t.cy===c.cy))continue
const pres=DTO_CIBLE.some((v)=>t.cx===c.cx+v[0]&&t.cy===c.cy+v[1]),r=pres?2:1
if(!pres&&(!large||t.sort))continue
if(t.sort)dtoCroix(g,t.x,t.y,1.3,0.9)
else{g.push();g.alpha(pres?1:0.4);g.poly([[t.x-r,t.y],[t.x,t.y-r],[t.x+r,t.y],[t.x,t.y+r]],T.cl);g.pop()}}}if(c.fini)dtoRuban(g,route,1.2,3.2,T.c)
else dtoTirets(g,route,T.cl,a.motion===0?0:mod(a.t*0.8,1),homme?1:0.8)
if(plan.sort){const x=P[plan.coupe];dtoCroix(g,x[0],x[1],3.6,2);return}dtoPointe(g,s,a,id,f,ang)// Contre le bord du cadre, l'avertissement passe derrière la flèche : dessous, la bande du haut le couperait.
const px=f[0]+Math.cos(ang)*19,py=f[1]+Math.sin(ang)*19,dos=px<CADRE.x||px>CADRE.x+CADRE.l||py<CADRE.y||py>CADRE.y+CADRE.h
if(plan.vite)for(const k of dos?[-9,-13]:[11.5,15.5])g.poly(lumPose([[-2,-4.4],[0.4,-4.4],[3.4,0],[0.4,4.4],[-2,4.4],[1,0]],f[0]+Math.cos(ang)*k,f[1]+Math.sin(ang)*k,ang,0.8),LUM.braise)}// Où deux tracés d'à présent se touchent au même instant : les points de même rang des deux courbes, et leur milieu. Rend les rencontres.
function dtoRencontres(s,a,l){const R=[]
for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const A=l[i],B=l[j],p=s.pl[A.id],q=s.pl[B.id]
if(loin2(p.x,p.y,q.x,q.y)>40000||conPasse(s,a,p,q))continue
const n=Math.min(A.P.length,B.P.length,Math.min(A.coupe,B.coupe)+1)
for(let k=2;k<n*2-1;k++){const u=k>>1,v=Math.min(n-1,u+(k&1)),au=(P)=>[(P[u][0]+P[v][0])/2,(P[u][1]+P[v][1])/2],x=au(A.P),y=au(B.P)
if(loin2(x[0],x[1],y[0],y[1])>=ENGIN.r*ENGIN.r*4)continue// La force se compte comme dans touChocs : le rapprochement, en cases, dans l'axe du contact.
const fa=A.P[A.P.length-1],fb=B.P[B.P.length-1],d=Math.max(0.05,dtoLoin(x,y)),dx=(fa[0]-p.x)-(fb[0]-q.x),dy=(fa[1]-p.y)-(fb[1]-q.y)
const force=(dx*(y[0]-x[0])+dy*(y[1]-x[1]))/d/TT.case/TT.seuil*CHOC.fort
R.push({x:(x[0]+y[0])/2,y:(x[1]+y[1])/2,ang:Math.atan2(y[1]-x[1],y[0]-x[0]),i:A.id,j:B.id,fort:s.tt.coup>1&&force>=Math.min(conSeuil(a,p),conSeuil(a,q))})
break}}return R}// Le choc annoncé n'est pas le choc (lumChoc) : une étoile en deux moitiés, chacune à la couleur de qui vient de ce côté. Grande et sur fond
// braise si une pièce peut tomber, petite si l'on s'écarte seulement. Au sol, sous les engins : elle ne couvre jamais un visage.
function dtoHeurt(g,s,a,m){// Trop près d'un engin, elle disparaîtrait dessous : elle glisse à 15 px de lui, du côté où le choc aura lieu.
for(const p of a.players){const q=s.pl[p.id],dx=m.x-q.x,dy=m.y-q.y,l=Math.sqrt(dx*dx+dy*dy)
if(l<15&&touJoue(s,a,p.id)){const ux=l>1?dx/l:Math.cos(q.h),uy=l>1?dy/l:Math.sin(q.h);m.x=q.x+ux*15;m.y=q.y+uy*15}}const k=(m.fort?8:4.6)*(1+dtoCligne(a,7)*0.07),E=(r,de,n)=>Array.from({length:n},(z,i)=>{const v=de+i*Math.PI/8,l=i&1?r*0.5:r;return[Math.cos(v)*l,Math.sin(v)*l]})
if(m.fort)g.poly(lumPose(E(k*1.42,0,16),m.x,m.y,m.ang),LUM.braise)
for(const[id,de]of[[m.i,Math.PI/2],[m.j,-Math.PI/2]])g.poly(lumPose(E(k,de,9),m.x,m.y,m.ang),lumTons(a.players[id].color,a.players[id].colorB).cl)
if(m.fort)g.poly(lumPose(E(k*0.42,0,16),m.x,m.y,m.ang),LUM.ivoire)}// ---------- Pendant que ça roule ----------
// Le morceau t0 à t1 de la courbe qui roule, par la fonction même de la règle, décalé de ce que les chocs ont déjà poussé ; e : à côté, en px.
function dtoArc(b,t0,t1,dx,dy,e){const P=[],n=Math.max(2,Math.ceil((t1-t0)*12))
for(let i=0;i<=n;i++){const t=t0+(t1-t0)*i/n,p=touPoint(b.ax,b.ay,b.ah,b.bx,b.by,t),q=touPoint(b.ax,b.ay,b.ah,b.bx,b.by,t+0.02),l=Math.max(0.01,dtoLoin(p,q))
P.push([p[0]+dx-(q[1]-p[1])/l*e,p[1]+dy+(q[0]-p[0])/l*e])}return P}function dtoRoule(g,s,a,id){const q=s.pl[id],b=s.tt.bouge[id],T=lumTons(a.players[id].color,a.players[id].colorB),t=touAllure(s.tt.k),fin=b.sort?b.sort/TOU_POINTS:1
if(loin2(b.ax,b.ay,b.bx,b.by)<TT.case*TT.case/4)return
if(b.derape&&t>0.08)for(const e of[-3.2,3.2])lumGomme(g,dtoArc(b,0,Math.min(t,fin),0,0,e),0.6)
if(b.sort){const x=touPoint(b.ax,b.ay,b.ah,b.bx,b.by,fin);dtoCroix(g,x[0],x[1],3.6,2)}if(q.dehors>0||t>fin-0.06)return
const P=dtoArc(b,t,fin,b.dx,b.dy,0),z=P[P.length-1]
dtoRuban(g,P,1,2.6,T.mi)
if(!b.sort)g.poly(lumPose(DTO_FLECHE,z[0],z[1],b.bh,0.85),T.mi)}// ---------- Les deux portes, appelées par 80 ----------
// Sous les engins et les caisses. Ceux qui ont fini d'abord, les humains qui cherchent en dernier : leur trait est celui qui doit se voir.
function dtoSous(g,s,a,H){if(!s.tt||s.scene>0)return
const l=a.players.map((p)=>p.id).filter((id)=>touJoue(s,a,id))
if(!dtoChoix(s,a)){for(const id of l)dtoRoule(g,s,a,id);return}const poids=(id)=>(s.tt.choisi[id].fini?0:dtoHomme(a,id)?2:1),large=dtoLarge(a,l)
const plans=l.slice().sort((u,v)=>poids(u)-poids(v)||u-v).map((id)=>dtoPlan(s,a,id))// Une IA qui cherche change d'avis dix fois : son tracé reste en retrait tant qu'il n'est pas fini, celui d'une personne passe devant.
for(const p of plans){const flou=!dtoHomme(a,p.id)&&!s.tt.choisi[p.id].fini;if(flou){g.push();g.alpha(0.45)}dtoTrace(g,s,a,p,large);if(flou)g.pop()}// Se frôler ne coûte rien : au-delà de deux engins, seuls les gros chocs s'annoncent, sinon un peloton se couvre d'étoiles et l'on ne voit plus son trait.
for(const m of dtoRencontres(s,a,plans))if(m.fort||l.length<3)dtoHeurt(g,s,a,m)}// Au-dessus des engins, sous les pseudos : dès que ça roule, l'objet que chacun avait armé. Tout le reste passe dessous, sinon il barre un visage.
function dtoSur(g,s,a){if(!s.tt||s.scene>0)return
const la=a.players.filter((p)=>touJoue(s,a,p.id))
if(dtoChoix(s,a)){// Une arrivée posée sur une caisse repasse au-dessus d'elle : c'est justement celle qu'on vise. Jamais au-dessus d'un engin.
for(const{id}of la){const c=s.tt.choisi[id],P=touChemin(s,a,id,c.cx,c.cy),f=P[P.length-1]
if(la.some((p)=>proche(f[0],f[1],s.pl[p.id].x,s.pl[p.id].y-5,15))||!s.caisses.some((k)=>k.t===0&&proche(f[0],f[1],k.x,k.y,11)))continue
if(!touPapier(cirDe(s),touEtat(s,id),c.cx,c.cy).sort)dtoPointe(g,s,a,id,f,dtoAngle(P))}return}if(s.tt.k<1||s.tt.k>30)return
const H=lumHeure(dpiHeure(s,a))
for(const p of la)dtoRevele(g,s,a,p.id,H)}// Où l'élan mène si l'on ne corrige rien : une lame ivoire devant le nez et un repère au bout. C'est la règle « ton élan reste », dessinée.
function dtoElan(g,q,ex,ey){const l=Math.sqrt(ex*ex+ey*ey)*TT.case
if(l<TT.case*1.5)return
const ux=ex*TT.case/l,uy=ey*TT.case/l,x=q.x+ux*l,y=q.y+uy*l
g.push();g.alpha(0.55);g.blade(x-ux*3,y-uy*3,q.x+ux*11,q.y+uy*11,LUM.ivoire,1.4,0.4);g.path([[x-3,y],[x,y-3],[x+3,y],[x,y+3]],LUM.ivoire,0.8,true);g.pop()}// Du côté où il ne couvre le visage de personne, choisi sur la ligne de départ du coup : il ne saute pas pendant que ça roule.
function dtoPlace(s,a,id){const de=(i)=>{const b=s.tt.bouge[i];return b?[b.ax,b.ay]:[s.pl[i].x,s.pl[i].y]},moi=de(id),F=a.field||{x:CADRE.x,y:CADRE.y,w:CADRE.l,h:CADRE.h}
let mieux=DTO_PLACES[0],note=-1
for(const p of DTO_PLACES){const x=moi[0]+p[0],y=moi[1]+p[1]
if(x<F.x+6||x>F.x+F.w-6||y<CADRE.y+7||y>F.y+F.h-7)continue
let d=400
for(const o of a.players)if(o.id!==id){const u=de(o.id);d=Math.min(d,loin2(x,y,u[0],u[1]-5))}if(d>note+20){note=d;mieux=p}}return mieux}// La seule surprise du mode : ce que chacun avait armé. Il jaillit du dos de l'engin et tient une demi-seconde, avant même que l'effet parte.
function dtoRevele(g,s,a,id,H){const q=s.pl[id],c=s.tt.choisi[id],cle=c.arme?q.obj||q.act:q.act,k=s.tt.k
if(!cle||q.dehors>0)return
const p=dtoPlace(s,a,id),f=a.motion===0?1:Math.min(1,k/7),r=4.6*f*(k<7&&a.motion!==0?1.2:1)
if(r<1)return
const x=q.x+p[0]*f,y=Math.max(CADRE.y+6,q.y+p[1]*f),T=lumTons(a.players[id].color,a.players[id].colorB)
g.blade(x,y,q.x+p[0]*0.3,q.y+p[1]*0.3,T.cl,r*1.1,0.6)                      // la pointe dit de quel engin il sort
lumFut(g,H,x,y,r,(h,u,v,z)=>dobObjet(h,cle,u,v,z*2,a))}// ---------- 86 : l'aventure à l'image : huit machines, quatre boss, ce qu'on livre, pousse ou garde (préfixe dav) ----------
// La Régie est d'acier nu et de gomme, sans couleur de personne ; son seul regard est une fente rouge à l'avant. Ce qui la distingue d'un joueur se
// voit de loin : pas de Skin, pas de couleur, des masses carrées. Huit silhouettes que l'on sépare en gris (F24), chacune faite d'après son geste.
// Un coup qui vient se lit au sol, en rouge, à sa vraie taille ; l'endroit où cogner porte partout le même signe, deux coins ivoire qui se referment.
const DAV_A=[LUM.acier,LUM.acierLo],DAV_G=[LUM.gomme,LUM.gommeLo],DAV_S=[LUM.acierLo,LUM.eteint],DAV_P=[LUM.panneau2,LUM.panneau],DAV_D=[LUM.danger,LUM.dangerLo]
const DAV_I=[LUM.ivoire,LUM.ivoireLo],DAV_J=[LUM.soleil,LUM.soleilLo],DAV_B=[LUM.braise,LUM.braiseLo],DAV_ROUILLE=['#8d5a55','#54303c']
const DAV_LIGNE=90,DAV_PAS=24// Un corps : une liste de volumes [emprise, bas, haut, [dessus, flanc], étage]. Chacun est posé, puis tous sont peints du fond vers nous : une
// machine se dessine ainsi une fois et se lit dans tous les sens. Bas égal à haut : un aplat, une seule forme.
function davCorps(g,x,y,h,k,L){const T=L.map((v)=>{const P=lumPose(v[0],x,y,h,k);return{v,P,o:(v[4]||0)*1e4+P.reduce((n,q)=>n+q[1],0)/P.length}}).sort((a,b)=>a.o-b.o)
for(const{v,P}of T)if(v[5]){const r=v[5];lumRoue(g,(Q)=>lumPose(Q.map((q)=>[q[0]+r[0],q[1]+r[1]]),x,y,h,k),r[2]/2,r[3],k,Math.cos(h),[LUM.gomme,LUM.gommeLo,LUM.acierLo])}else if(v[1]===v[2])g.poly(lumHaut(P,v[2]*k),v[3][0]);else lumVol(g,P,v[1]*k,v[2]*k,v[3][0],v[3][1])}const davBloc=(x0,x1,m,b,t,c,e)=>[[[x0,-m],[x1,-m],[x1,m],[x0,m]],b,t,c,e]
const davCuve=(x0,x1,m,b,t,c,e,p=2)=>[[[x0+p,-m],[x1-p,-m],[x1,p-m],[x1,m-p],[x1-p,m],[x0+p,m],[x0,m-p],[x0,p-m]],b,t,c,e]
const davRoues=(X,m,l,w,z=3)=>X.flatMap((x)=>[-1,1].map((s)=>[lumBoite(x-l/2,s*m-w/2,l,w),0,z,DAV_G,0,[x,s*m,l,w]]))      // le sixième champ : une roue ronde (lumRoue)
const davFente=(x,m,z,e)=>[lumBoite(x,-m,1.5,m*2),z,z,DAV_D,e]// Une barre entre deux points hauts : bras de grue, vérin, câble. Rend ses deux bouts à l'écran.
function davBras(g,x,y,h,k,p,q,w,c){const[A,B]=lumPose([p,q],x,y,h,k)
A[1]-=p[2]*k;B[1]-=q[2]*k;g.blade(A[0],A[1],B[0],B[1],c,w*k,w*k*0.8);return[A,B]}const davCroc=(g,x,y,r,c)=>g.path([[x,y-r],[x,y+r*0.2],[x-r*0.5,y+r*0.8],[x-r*1.1,y+r*0.3]],c,r*0.42)// ---------- Les huit machines, dans leur repère (+x devant), à l'échelle d'un engin ----------
const DAV_HUIT={// Petit fourgon de contrôle, carré comme un formulaire : une rampe plus large que lui barre la route.
vigile:()=>[...davRoues([-6,6],5.6,4.4,2.4),davBloc(-9.5,9.5,5,1,4.4,DAV_A,1),davFente(7.6,4.2,4.4,2),davBloc(-6.5,3.5,3.9,4.4,7,DAV_S,3),davBloc(-2.6,0.2,8,7,8.8,DAV_A,4),[lumBoite(-2.2,-7.4,2,3.6),8.8,8.8,DAV_D,5],[lumBoite(-2.2,3.8,2,3.6),8.8,8.8,DAV_D,5]],// Long plateau vide, cabine tout à l'avant : le bras et son croc se dessinent à part.
depanneuse:()=>[...davRoues([-10,-5,8],5.6,4.2,2.4),davBloc(-15,4,5,1.4,2.8,DAV_S,1),[lumBoite(-14,-3.4,16,6.8),2.8,2.8,DAV_P,2],davBloc(4,13,5.2,1,7.4,DAV_A,2),davFente(10.6,4,7.4,3),davBloc(-3,1.4,2.2,2.8,5.6,DAV_A,3)],// Une étrave plus large que tout le reste, deux tuyères : elle ne sait qu'aller tout droit.
belier:()=>[...davRoues([-8,1],5.2,5,3),davBloc(-11,4,4,1.2,5,DAV_S,1),davBloc(-14.5,-10,3.2,2,4.4,DAV_G,1),davBloc(-6,1,2.7,5,7.4,DAV_A,2),davFente(-0.8,2.2,7.4,3),[[[3,-9.6],[7,-10.4],[13.4,-2.6],[13.4,2.6],[7,10.4],[3,9.6]],0.4,6,DAV_A,3],[[[7.4,-7.6],[9,-6],[9,6],[7.4,7.6]],6,6,DAV_S,4]],// Un tracteur court et son rouleau à pointes.
herse:()=>[...davRoues([5],5,5,3),davRoues([-3],5.4,6.4,3,4)[0],davRoues([-3],5.4,6.4,3,4)[1],davBloc(-6,10,3.6,1.2,4.6,DAV_A,1),davFente(7.6,3,4.6,2),davBloc(-6,0,3.6,4.6,8,DAV_S,2),davBloc(-10,-6,1.2,1.4,2.6,DAV_G,1)],// Une cellule entre deux rotors ; les disques viennent par-dessus.
guetteur:()=>[[[[-8,-1.6],[2,-2.4],[8,-1],[8,1],[2,2.4],[-8,1.6]],0,3,DAV_A,1],davBloc(-1.4,1.8,10,1.2,2.2,DAV_S,0),[[[-10,-4],[-7.4,-3.4],[-7.4,3.4],[-10,4]],1.6,3,DAV_S,1],davFente(3.6,1.6,3,2)],// Une cuve basse et ronde, cerclée, avec sa cabine : lourde, lente, pleine.
citerne:()=>[...davRoues([-11,-5.5,8],5.4,4.2,2.4),davBloc(5.2,12,4.6,1,6,DAV_S,1),davFente(9.6,3.6,6,2),davCuve(-14,5,6,1.6,7,DAV_A,1,3.4),[lumBoite(-13,-2.4,16.6,2),7,7,[LUM.ivoire],2],[lumBoite(-9.6,-6,1.4,12),7,7,DAV_S,3],[lumBoite(-1.4,-6,1.4,12),7,7,DAV_S,3],[[[-7.4,0],[-5,-2.4],[-2.6,0],[-5,2.4]],7,7,DAV_D,4]],// Un bloc haut derrière un bouclier ; vu de dos, il est nu.
verrou:(o)=>[...davRoues([-6,5],6.6,5.6,3),davBloc(-9,7,6,1,7,DAV_S,1),davBloc(-6,3.6,4.2,7,10.4,DAV_A,2),davFente(0.6,3.4,10.4,3),davBloc(-11,-9,4,2,5.6,DAV_B,1),...(o.act==='ouvert'?[]:[[[[8,-10.4],[11,-9],[12.4,-3],[12.4,3],[11,9],[8,10.4]],0.4,10,DAV_A,3],[lumBoite(9,-4.6,1.2,9.2),10,10,DAV_D,4]])],// Le même châssis que nous, en tôle nue, sans pilote : une verrière fendue de rouge, une dérive.
chasseur:()=>[...davRoues([-7,7.2],5.8,5.4,3.2,3.6),davBloc(-7.7,-6.3,4.6,1,1.6,DAV_S,0),davBloc(6.5,7.9,4.6,1,1.6,DAV_S,0),[[[-10,-4],[0,-4.2],[13.4,-1.2],[13.4,1.2],[0,4.2],[-10,4]],0.8,3.6,DAV_A,1],[[[-3,0],[13,0],[13.4,1.2],[0,4.2],[-3,4]],3.6,3.6,DAV_S,2],[[[-5,-2.4],[2,-2],[5.4,0],[2,2],[-5,2.4]],3.6,6,DAV_P,3],[lumBoite(0.4,-1.8,1.4,3.6),6,6,DAV_D,4],davBloc(-13,-9.6,3,1.8,5,DAV_G,2),davBloc(-12.4,-10,6.6,6.4,7.4,DAV_A,5)],// Le fourgon de paie : un coffre roulant, sa porte ronde sur le toit.
fourgon:()=>[...davRoues([-8.6,7],6,5,2.6),davBloc(-13,5,6,1,7.4,DAV_I,1),davBloc(5,12.4,5.2,1,5,DAV_S,1),davFente(9.6,4,5,2),[lumPose(lumRond(4,10),-4.4,0),7.4,8.6,DAV_J,3],[lumPose(lumRond(1.6,6),-4.4,0),8.6,8.6,DAV_P,4]],}// Ce qui tourne, pend ou fume, par-dessus le corps. t : le temps du dessin ; z : hauteur de vol, en pixels.
const DAV_HUIT_PLUS={depanneuse(g,x,y,h,k,o){const B=davBras(g,x,y,h,k,[-1,0,5],[-15,0,o.act==='cable'?8:14],2.6,LUM.acier)[1]
if(o.act!=='cable'){g.path([B,[B[0],B[1]+5*k]],LUM.acierLo,0.8*k);davCroc(g,B[0],B[1]+7*k,2.8*k,LUM.ivoire)}},belier(g,x,y,h,k,o,H){if(o.act==='charge')for(const s of[-1.8,1.8]){const[A,B]=lumPose([[-14,s],[-25,s]],x,y-2.4*k,h,k);g.blade(A[0],A[1],B[0],B[1],LUM.braise,3*k,0);g.blade(A[0],A[1],(A[0]+B[0])/2,(A[1]+B[1])/2,LUM.ivoire,1.4*k,0)}if(o.act==='plante')for(let i=0;i<3;i++){const f=mod(o.t*0.8+i/3,1),p=lumPose([[-3,(i-1)*2]],x,y,h,k)[0];g.push();g.alpha(0.6*(1-f));g.poly(lumPose(lumRond((2+f*3.4)*k,7,0.8),p[0]+H.ox*f*5,p[1]-(7+f*9)*k),H.bord);g.pop()}},herse(g,x,y,h,k){ // le rouleau : un cylindre sombre et trois rangs de dents claires, d'un seul tenant
const R=lumPose(lumBoite(-14.4,-10,5,20),x,y,h,k);lumVol(g,R,0.6*k,4*k,LUM.gomme,LUM.gommeLo)
for(const r of[-14,-11.2]){const P=[];for(let i=0;i<7;i++){const e=-9.8+i*2.8;P.push([r,e],[r-2.6,e+1.4])}P.push([r,9.8]);g.poly(lumHaut(lumPose(P,x,y,h,k),4.4*k),LUM.ivoire)}},guetteur(g,x,y,h,k,o){for(const s of[-1,1]){const p=lumPose([[0.2,s*10.4]],x,y,h,k)[0],a=o.act==='pose'?0.5:o.t*17*s
p[1]-=3.4*k
if(o.act!=='pose'){g.push();g.alpha(0.3);g.poly(lumPose(lumRond(7*k,14,0.82),p[0],p[1]),LUM.ivoire);g.pop()}for(const b of[a,a+Math.PI/2]){const c=Math.cos(b)*7*k,d=Math.sin(b)*5.8*k;g.blade(p[0]-c,p[1]-d,p[0]+c,p[1]+d,LUM.acier,0.7*k,1.5*k)}g.poly(lumPose(lumRond(1.7*k,6),p[0],p[1]),LUM.panneau2)}},}// ---------- Les quatre boss : au pixel, leur demi-largeur suit BOSS.r. o.reste : roues ou mâchoires encore bonnes ----------
const DAV_GRANDS={// L'Huissier : une dépanneuse haute comme quatre engins, un parvis d'acier devant, une tourelle à deux flèches derrière.
huissier:(o)=>[...davRoues([-14,-7,11],7.8,6,3.2,4),davBloc(-20,5,7.4,1.6,4,DAV_S,1),[lumBoite(-19,-5.4,11,10.8),4,4,DAV_P,2],davBloc(5,17,7.6,1.4,11,DAV_A,2),[lumBoite(7,-5.8,4.4,11.6),11,11,DAV_P,3],davFente(13.8,5.8,11,3),davBloc(17,19.4,8.6,0.8,5,DAV_I,2),[lumPose(lumRond(5,8),-4,0),4,8.4,DAV_A,3],[lumPose(lumRond(2.6,8),-4,0),8.4,8.4,o.act==='cable'?DAV_B:DAV_P,4]],// La Broyeuse : un puits de béton d'acier ouvert sur le ciel, sa bouche tournée vers le tapis.
broyeuse:(o)=>[[lumRond(17,8),0,7,DAV_S,1],[lumRond(16,8),7,11,DAV_A,2],[lumRond(12.4,8),11,11,[LUM.gommeLo],3],[[[8,-9],[20,-11],[20,-8],[8,-6]],0,8,DAV_A,2],[[[8,6],[20,8],[20,11],[8,9]],0,8,DAV_A,2],davBloc(-17,-13.6,3.4,11,19,DAV_G,4),[lumBoite(-16.6,-2.2,2.6,4.4),19,19,o.phase?DAV_B:DAV_P,5]],// La Lame : un long cou d'acier, une lame large comme la route, six roues qu'on lui crève une à une.
lame:(o)=>{const z=o.act==='leve'?6:0,R=[]
for(let i=0;i<6;i++){const x=[-15,-7.6,5][i>>1],s=i&1?1:-1,bon=i>=6-o.reste;R.push([lumBoite(x-3.6,s*8-1.9,7.2,3.8),0,bon?4.6:1.2,bon?DAV_G:[LUM.eteint,LUM.gommeLo],0,bon?[x,s*8,7.2,3.8]:0])}return[...R,davBloc(-19,-3,5.4,2,6.4,DAV_S,2),davBloc(-3,12,1.9,3,6,DAV_A,2),davBloc(-9,-1.6,5,6.4,13,DAV_A,3),[lumBoite(-8,-4,2.8,8),13,13,DAV_P,4],davFente(-3.8,4,13,4),davBloc(-18,-10.6,3.6,6.4,8.6,DAV_G,3),[[[11.4,-14.6],[14.4,-14.6],[17,-7],[17,7],[14.4,14.6],[11.4,14.6],[13.4,7],[13.4,-7]],z,z+7.6,DAV_A,3],[[[13.9,-13.8],[16.2,-7],[16.2,7],[13.9,13.8],[14.8,7],[14.8,-7]],z+7.6,z+7.6,DAV_I,4]]},// Le Collecteur : un tracteur au long nez, deux cheminées, un pare-buffle.
collecteur:()=>[...davRoues([-10,-5,9],6.2,4.6,2.6,3.6),davBloc(-14,0,4,1.4,4,DAV_S,1),davBloc(-2,13,4,1.4,7,DAV_A,2),[lumBoite(2,-1,10.6,2),7,7,DAV_S,3],davBloc(-6.4,1.6,6.2,1.4,11.4,DAV_A,2),[lumBoite(-5.4,-4.4,3.4,8.8),11.4,11.4,DAV_P,4],davFente(-0.6,5,11.4,4),davBloc(13,15.4,6.6,0.6,5.6,DAV_I,2),davBloc(-8.6,-6.8,6.4,3,4,DAV_S,2),[lumPose(lumRond(1.2,6),-7.6,-5),4,14.4,DAV_G,4],[lumPose(lumRond(1.2,6),-7.6,5),4,14.4,DAV_G,4]],// Une remorque : une cage longue, trois travées, un engin saisi qu'on devine dans chacune.
remorque:()=>[...davRoues([-6.6,-1.6],5.6,4,2.4),davBloc(-10,10,5.8,1.6,8.4,DAV_A,1),[lumBoite(-9,-4.8,18,9.6),8.4,8.4,DAV_P,2],...[-6.2,0,6.2].map((x)=>[lumPose([[-2.2,-2.2],[1,-2.2],[2.4,0],[1,2.2],[-2.2,2.2]],x,0),8.4,8.4,[LUM.ivoireLo],3]),...[-3.1,3.1].map((x)=>[lumBoite(x-0.6,-5.8,1.2,11.6),8.4,8.4,DAV_A,4]),davBloc(10,13.4,0.9,1.6,3,DAV_A,0)],}
const DAV_GRANDS_PLUS={huissier(g,x,y,h,k,o){ // deux flèches : la seconde ne se déplie qu'à la phase 2 ; au câble, elles visent leur prise
for(const s of o.phase?[-1,1]:[1]){const c=s>0?o.vers:o.vers2,a=c===undefined||c===null?s*0.5+Math.PI:angle(c-h),q=[-4+Math.cos(a)*17,Math.sin(a)*17,c==null?21:13],B=davBras(g,x,y,h,k,[-4,0,8.4],q,3,LUM.acier)
g.blade(B[0][0],B[0][1]-1,B[1][0],B[1][1]-0.6,LUM.ivoire,0.9*k,0.6*k)
if(c==null){g.path([B[1],[B[1][0],B[1][1]+6*k]],LUM.acierLo,0.8*k);davCroc(g,B[1][0],B[1][1]+8.6*k,3.4*k,LUM.ivoire)}}},broyeuse(g,x,y,h,k,o){ // deux cylindres à dents qui tournent l'un vers l'autre ; braise dès qu'elle s'emballe
const z=9.6*k,v=o.sens===0?0:(o.sens||1)*o.t*(o.phase?7:4)
for(const s of[-1,1]){const R=lumPose(lumBoite(s*4.6-3.4,-8.4,6.8,16.8),x,y-z,h,k);g.poly(R,s>0?LUM.acierLo:LUM.gomme)
for(let i=0;i<3;i++){const u=mod(i/3+v*0.1*-s,1),e=s*4.6+(u-0.5)*6.4,P=[];for(let j=0;j<5;j++){const f=-7.6+j*3.4+(i&1)*0.8;P.push([e-0.5,f],[e+1.3,f+0.9],[e-0.5,f+1.8])}g.poly(lumPose(P,x,y-z,h,k),o.phase?LUM.braise:LUM.ivoire)}}const A=lumPose([[14.4,-5],[14.4,5]],x,y-11*k,h,k);g.blade(A[0][0],A[0][1],A[1][0],A[1][1],o.mort?LUM.acierLo:LUM.danger,1.6*k,1.6*k)},lame(g,x,y,h,k,o){ // une roue crevée fume ; elle ne revient pas
for(let i=0;i<6-o.reste;i++){const p=lumPose([[[-15,-7.6,5][i>>1],(i&1?1:-1)*8.6]],x,y,h,k)[0],f=mod(o.t*0.6+i*0.37,1);g.push();g.alpha(0.5*(1-f));g.poly(lumPose(lumRond((1.6+f*2.4)*k,6,0.8),p[0]-f*3,p[1]-(2+f*7)*k),LUM.gomme);g.pop()}},}
const DAV_CORPS={...DAV_HUIT,...DAV_GRANDS},DAV_PLUS={...DAV_HUIT_PLUS,...DAV_GRANDS_PLUS}// [arrière, avant, demi-largeur, hauteur] : l'ombre, et de quoi poser un signe à côté sans le mesurer deux fois.
const DAV_TAILLE={vigile:[-9.5,9.5,7,6],depanneuse:[-15,13,6.6,6],belier:[-14.5,13,9,6],herse:[-16,10,9,6],guetteur:[-10,8,13,3],citerne:[-14,12,6.6,7],verrou:[-11,12,9.4,9.6],chasseur:[-13,13.4,7,5],fourgon:[-13,12.4,7,7],huissier:[-20,19,9,10],broyeuse:[-17,20,14,11],lame:[-19,17,13,10],collecteur:[-14,15,7,10],remorque:[-10,11,6.6,8.4],}
const DAV_BOSS=['huissier','broyeuse','lame','collecteur']
const davEchelle=(sorte)=>(DAV_BOSS.includes(sorte)||sorte==='remorque'?1:ENGIN.k)
function davOmbre(g,H,sorte,x,y,h,k,z=0){const[d,v,m,t]=DAV_TAILLE[sorte],e=m*0.7
lumOmbre(g,H,lumPose(sorte==='broyeuse'?lumRond(17,8):[[d,-m],[v-3,-m],[v,-e],[v,e],[v-3,m],[d,m]],x,y,h,k),t*k*0.8,z,0.5)}// Une machine, un boss ou une remorque. o : { k, t, act, phase, reste, sens, vers, vers2, z, mort, ombre: false si elle est déjà au sol }. T n'est à personne.
function davMachine(g,H,sorte,x,y,h,T,o){const q=o||{},k=q.k||davEchelle(sorte),p={...q,act:q.act||'',phase:q.phase||0,t:q.t||0,reste:q.reste===undefined?6:q.reste}
const z=q.z!==undefined?q.z:sorte==='guetteur'&&p.act!=='pose'?11*k:0,f=p.act==='gonfle'?1.1+0.08*Math.sin(p.t*26):1
if(q.ombre!==false)davOmbre(g,H,sorte,x,y,h,k*f,z)
const L=DAV_CORPS[sorte](p);if(q.mort)for(const v of L)if(v[3]===DAV_D)v[3]=DAV_P
davCorps(g,x,y-z,h,k*f,L)
if(DAV_PLUS[sorte])DAV_PLUS[sorte](g,x,y-z,h,k*f,p,H)
if(p.act==='freine')for(const s of[-1,1]){const d=DAV_TAILLE[sorte],b=lumPose([[d[0]-0.4,s*d[2]*0.62]],x,y-3*k,h,k)[0];g.poly(lumPose(lumRond(2.2*k,6),b[0],b[1]),LUM.danger)}      // feux stop : qui colle va s'y écraser
}// ---------- Ce qu'on prend, pousse, tire, garde. Au pixel ; o : { t, f, pv, l, tenu }. Sur la route on roule dessus : c'est plat ----------
// Deux couleurs de sol, un seul sens chacune : ivoire, on prend ici ; vert, on amène ici.
const DAV_PLAT=['depot','quai','grille','plaque','pointes']
function davCoins(g,x,y,h,l,m,c,w=1.2){for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]])g.path(lumPose([[i*(l-4),j*m],[i*l,j*m],[i*l,j*(m-4)]],x,y,h),c,w)}const davChevron=(g,x,y,h,d,c,r=4)=>g.poly(lumPose([[d-2,-r],[d,-r],[d+r*0.7,0],[d,r],[d-2,r],[d+r*0.7-2,0]],x,y,h),c)
const DAV_CHOSES={colis(g,H,x,y,h){davCorps(g,x,y,h,1,[[lumBoite(-3.4,-2.8,6.8,5.6),0,4,DAV_I,0],[lumBoite(-0.8,-2.8,1.6,5.6),4,4,DAV_B,1]])},depot(g,H,x,y,h,o){g.push();g.alpha(0.55);g.poly(lumPose(lumBoite(-9,-8,18,16),x,y,h),LUM.panneau2);g.pop();davCoins(g,x,y,h,10,9,LUM.ivoire);for(const[d,e,z]of[[-3.6,-2.6,0],[3.6,-2.6,0],[0,3,0]]){const p=lumPose([[d,e]],x,y,h)[0];DAV_CHOSES.colis(g,H,p[0],p[1]-z,h,o)}},quai(g,H,x,y,h,o){g.push();g.alpha(0.3);g.poly(lumPose(lumBoite(-9,-8,18,16),x,y,h),LUM.bon);g.pop();davCoins(g,x,y,h,10,9,LUM.bon);const d=mod((o.t||0)*6,5);for(const s of[0,Math.PI])davChevron(g,x,y,h+s,-8.4+d*0.8,LUM.bon)},grille(g,H,x,y,h,o){DAV_CHOSES.quai(g,H,x,y,h,o);for(const s of[-1,1]){const p=lumPose([[0,s*12]],x,y,h)[0];lumOmbre(g,H,lumPose(lumRond(1.8,6),p[0],p[1]),9);lumVol(g,lumPose(lumRond(1.8,6),p[0],p[1]),0,10,LUM.bon,LUM.acierLo)}},balise(g,H,x,y,h,o){if(o.pv===0){lumVol(g,lumPose(lumRond(2.6,6,0.8),x,y),0,1.4,LUM.sourd,LUM.eteint);return}      // frôlée : il n'en reste que le pied, elle se rallumera
lumOmbre(g,H,lumPose(lumRond(2.2,6,0.8),x,y),6);lumVol(g,lumPose(lumRond(2.6,6,0.8),x,y),0,2,LUM.ivoire,LUM.ivoireLo);lumVol(g,lumPose(lumRond(1.4,6,0.8),x,y),2,5.4,LUM.braise,LUM.braiseLo);lumVol(g,lumPose(lumRond(1.4,6,0.8),x,y),5.4,8,LUM.ivoire,LUM.ivoireLo)},cle(g,H,x,y){const c=LUM.ivoire;lumOmbre(g,H,lumPose(lumRond(2.6,6,0.7),x,y+2),3);g.ring(x-2.4,y-3,1.9,c,1.3);g.path([[x-0.6,y-3],[x+4.6,y-3],[x+4.6,y-1]],c,1.3);g.rect(x+1.8,y-3,1.2,2.2,c)},coffre(g,H,x,y,h){davCorps(g,x,y,h,1,[[lumBoite(-5,-4.4,10,8.8),0,6,DAV_A,0],[lumBoite(-4,-3.4,8,6.8),6,6,DAV_S,1],[lumPose(lumRond(2.5,8),0,0),6,7,DAV_J,2],[lumBoite(-0.5,-0.5,1,1),7,7,DAV_P,3]])},mur(g,H,x,y,h,o){ // trois panneaux de tôle : chaque choc en couche un
const l=(o.l||16)/3,n=o.pv===undefined?3:o.pv,L=[]
for(let i=0;i<3;i++){const e=(i-1.5)*l,b=i<3-n;L.push([[[b?-6:-2,e+0.3],[2,e+0.3],[2,e+l-0.3],[b?-6:-2,e+l-0.3]],0,b?1.4:8.6,i===1?DAV_S:DAV_A,0]);if(!b)L.push([lumBoite(-2,e+l*0.36,4,l*0.28),8.6,8.6,DAV_B,1])}davCorps(g,x,y,h,1,L)},epave(g,H,x,y,h){davCorps(g,x,y,h,ENGIN.k,[[[[-9,-4.6],[6,-5],[10,-2],[9,3.4],[-8,5]],0,3.6,DAV_ROUILLE,0],[[[-5,-3],[2,-3.2],[3,2.6],[-5,3]],3.6,3.6,[LUM.gommeLo],1],[[[4,-4],[12,-6],[13,1],[5,3.4]],3.4,4.4,DAV_ROUILLE,2],...davRoues([-6.2,7],5.6,5,2.4).slice(0,3)])},saisi(g,H,x,y,h){davCorps(g,x,y,h,ENGIN.k,[...davRoues([-7,7.2],5.4,4.4,2.2),[[[-9,-3.6],[1,-3.8],[12.4,-1.5],[12.4,1.5],[1,3.8],[-9,3.6]],0.8,3.6,DAV_G,1],[lumBoite(-5,-2.2,5,4.4),3.6,3.6,DAV_P,2],[lumBoite(4.8,-7.6,4.6,3),2,4.6,DAV_J,3],[lumBoite(-8.4,4,4,3.4),2,4.6,DAV_J,3]])},// Une bande de route entière, longue comme la règle (NIV_SOL.bande de part et d'autre). o.pt : la route sous elle ; sans route (l'aide), un rectangle.
plaque(g,H,x,y,h,o){const l=o.pt?NIV_SOL.bande:12,m=o.m||10,pt=o.pt||((d,e)=>{const q=lumPose([[d,e]],x,y,h)[0];return[q[0],q[1],h]}),w=o.pt?o.way:0,p=o.tenu,n=4
const tour=(u,v)=>{const P=[];for(let i=0;i<=n;i++)P.push(lumXY(pt(w-u+2*u*i/n,-v)));for(let i=n;i>=0;i--)P.push(lumXY(pt(w-u+2*u*i/n,v)));return P}
g.push();g.alpha(p?0.3:0.5);g.poly(tour(l,m),p?LUM.bon:LUM.acierLo);g.pop()
for(const s of[-1,1])g.path([lumXY(pt(w+s*l,-m)),lumXY(pt(w+s*l,m))],p?LUM.bon:LUM.ivoire,1.8)
for(const s of[-1,1])for(const d of[0.72,0.38]){const q=pt(w+s*l*d,0);davChevron(g,q[0],q[1],q[2]+(s>0?Math.PI:0),0,p?LUM.bon:LUM.ivoire,Math.min(5,m*0.5))}if(p&&o.f){g.push();g.alpha(0.35);g.poly(tour(l-2,(m-1)*Math.min(1,o.f)),LUM.bon);g.pop()}        // le vert se referme : à rien, la porte retombe
},porte(g,H,x,y,h,o){ // une barrière en travers ; ouverte, ses deux bras sont dressés
const m=(o.l||30)/2,ferme=o.pv!==0
for(const s of[-1,1]){const q=lumPose([[0,s*m]],x,y,h)[0],P=lumPose(lumBoite(-2.2,-2.2,4.4,4.4),q[0],q[1],h);lumOmbre(g,H,P,6);lumVol(g,P,0,7,LUM.acier,LUM.acierLo)
const b=ferme?lumPose([[0,s*0.6]],x,y,h)[0]:[q[0],q[1]-m*0.95],z=5.4
for(let i=0;i<4;i++){const u=i/4,v=(i+1)/4;g.blade(q[0]+(b[0]-q[0])*u,q[1]-z+(b[1]-q[1])*u,q[0]+(b[0]-q[0])*v,q[1]-z+(b[1]-q[1])*v,i&1?LUM.ivoire:ferme?LUM.danger:LUM.bon,2.2,2.2)}}},pointes(g,H,x,y,h,o){const m=(o.l||20)/2,P=[],n=7;for(let i=0;i<n;i++){const e=-m+(i+0.1)*2*m/n;P.push([1.4,e],[-3.2,e+m/n],[1.4,e+1.8*m/n])}P.push([1.4,m]);g.poly(lumPose(lumBoite(0.4,-m,2.4,m*2),x,y,h),LUM.gommeLo);g.poly(lumPose(P,x,y-0.8,h),LUM.ivoire)},tremplin(g,H,x,y,h){ // une remorque ouverte : elle ne porte plus rien, on saute dessus
const[A,B,C,D]=lumPose([[-11,-6.4],[10,-6.4],[10,6.4],[-11,6.4]],x,y,h),haut=(p,z)=>[p[0],p[1]-z]
g.poly(lumCoque([A,B,C,D,haut(B,8),haut(C,8)]),LUM.acierLo);g.poly([A,haut(B,8),haut(C,8),D],LUM.acier)
for(const u of[0.24,0.56]){const m=(p,q,k)=>[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-8-p[1])*k],a=m(A,B,u),b=m(D,C,u),n=[(m(A,B,u+0.24)[0]+m(D,C,u+0.24)[0])/2,(m(A,B,u+0.24)[1]+m(D,C,u+0.24)[1])/2],e=(p,q,k)=>[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k];g.path([e(a,b,0.18),n,e(a,b,0.82)],LUM.soleil,1.8)}},// Le camion est à nous : bâche au soleil, cabine ivoire, aucune fente rouge.
camion(g,H,x,y,h){davCorps(g,x,y,h,0.8,[...davRoues([-9,-4,9],6,4.4,2.6),davBloc(-14,4.6,6.2,1.4,8.6,DAV_J,1),...[-9.4,-4.4,0.6].map((e)=>[lumBoite(e-0.6,-6.2,1.2,12.4),8.6,8.6,DAV_I,2]),davBloc(5.4,13,5.4,1.2,6.8,DAV_I,1),[lumBoite(8.4,-4,2.6,8),6.8,6.8,DAV_P,2]])},horloge(g,H,x,y,h,o){const f=o.f===undefined?0.7:o.f,r=o.r||8;lumOmbre(g,H,lumPose(lumRond(r,12),x,y),3);g.circle(x,y,r,LUM.ivoire);g.circle(x,y,r*0.8,LUM.panneau);g.pie(x,y,r*0.66,-Math.PI/2,-Math.PI/2+TAU*Math.min(0.999,f),f<0.2?LUM.danger:LUM.soleil);g.rect(x-r*0.18,y-r*1.32,r*0.36,r*0.34,LUM.ivoire)},}
const DAV_POSE={colis:[3.4,2.8,4],cle:0,coffre:[5,4.4,6],mur:1,epave:[7,3.8,3],saisi:[7,4,3],camion:[11,5,7],tremplin:[11,6.4,6],fourgon:0}// Une chose, avec son ombre ; ombre: false si elle est déjà au sol. Pour l'aide (88) comme pour la piste.
function davChose(g,H,cle,x,y,h=0,o={}){if(!DAV_CHOSES[cle])return false
const q=DAV_POSE[cle],m=(o.l||16)/2
if(q&&o.ombre!==false)lumOmbre(g,H,lumPose(q===1?lumBoite(-1.3,-m,2.6,m*2):lumBoite(-q[0],-q[1],q[0]*2,q[1]*2),x,y,h),q===1?8:q[2])
DAV_CHOSES[cle](g,H,x,y,h,o);return true}// ---------- Ce que l'état dit d'une machine ----------
const davMax=(s,m)=>m.max||Math.ceil((BOSS[m.sorte]||MACHINES[m.sorte]||{pc:1}).pc*(BOSS[m.sorte]?AV.boss[borne(s.av?s.av.gens:2,1,8)]:1))// Roues de la Lame, remorques du Collecteur : lues dans son seul compte, jamais dans un second.
const davReste=(s,m)=>(m.sorte==='lame'?Math.ceil(6*m.pv/davMax(s,m)):m.sorte==='collecteur'?borne(Math.ceil((27*m.pv/davMax(s,m)-7)/5-0.001),0,4):0)
function davRemorque(s,m,k){const p=cirAu(cirDe(s),m.way-DAV_PAS*k,0);return{x:p.x,y:p.y,h:Math.atan2(p.ty,p.tx)}}// Qui porte ce colis : une place, ou la machine qui l'a volé (52 : de MACHINE, son numéro dans pv).
const davPorteur=(s,c)=>(c.g!=='colis'?null:c.de>=0?s.pl[c.de]||null:c.de===MACHINE?s.mac.find((m)=>m.n===c.pv-1)||null:null)
const davPl=(s,id)=>(id>=0&&s.pl[id]?s.pl[id]:null)
const davVers=(s,m,id)=>{const q=m.act==='cable'?davPl(s,id):null;return q?Math.atan2(q.y-m.y,q.x-m.x):null}
const davVol=(m)=>(m.air>0?Math.sin(Math.PI*borne(m.air/SAUTE.vol,0,1))*9:m.sorte==='guetteur'&&m.act!=='pose'?11*ENGIN.k:0)
const davO=(s,m)=>({t:s.pas/PAS_S,act:m.act,phase:BOSS[m.sorte]?m.phase:0,reste:davReste(s,m),sens:m.sens,vers:davVers(s,m,m.but),vers2:davVers(s,m,m.but2),z:davVol(m),mort:m.pv<=0,ombre:false})
const davEcho=(a,t,v)=>(a.motion===0?0.5:0.5+0.5*Math.sin(t*v))     // un battement lent, figé si l'on a coupé les mouvements
// ---------- Au sol ----------
// Le coup qui vient : la zone EST la règle. Un voile, un bord net, et le rouge qui la remplit pendant la seconde d'annonce : pleine, ça frappe.
function davZone(g,z,f,t){if(z.g==='rond'){const r=z.r;g.push();g.alpha(0.2);g.circle(z.x,z.y,r,LUM.danger);g.alpha(0.34);g.circle(z.x,z.y,Math.max(0.5,r*f),LUM.danger);g.pop();g.ring(z.x,z.y,r,LUM.danger,1.1);return}const P=(d0,d1,m)=>lumPose([[d0,-m],[d1,-m],[d1,m],[d0,m]],z.x,z.y,z.h)
g.push();g.alpha(0.2);g.poly(P(0,z.l,z.r),LUM.danger);g.alpha(0.34);g.poly(P(0,Math.max(0.5,z.l*f),z.r),LUM.danger);g.pop()
g.path(P(0,z.l,z.r),LUM.danger,0.9,true)
for(let i=0;i<3;i++)davChevron(g,z.x,z.y,z.h,z.l*(0.24+i*0.27)+mod(t*14,6),LUM.danger,Math.min(3.4,z.r*0.7))}function davAnnonce(g,s,a,m){if(!m.zone&&!m.zone2&&m.act!=='vise')return
const but=davPl(s,m.but),tout=sec(a,AV.annonce),f=m.act==='vise'||m.temps===ADV.annonce?borne(1-m.t/tout,0,1):1
const h=but?Math.atan2(but.y-m.y,but.x-m.x):m.h,Z=m.zone?[m.zone,m.zone2]:m.zone2?[m.zone2]:[{g:'ligne',x:m.x,y:m.y,h:m.sorte==='belier'?m.h:h,l:m.sorte==='huissier'?BOSS.huissier.crochet:m.sorte==='belier'?DAV_LIGNE:40,r:m.r||5}]
for(const z of Z)if(z)davZone(g,z,f,s.pas/PAS_S)}function davTapis(g,s,m){ // devant la bouche, à la taille de la règle (ADV.broyeuse) ; les chevrons vont où il emporte
const sens=m.sens===undefined?1:m.sens,t=s.pas/PAS_S,C=cirDe(s),r=ADV.broyeuse.large,d0=ADV.broyeuse.bouche-2,P=(a,b,u)=>lumPose(lumBoite(a,-u,b-a,u*2),m.x,m.y,m.h)
let l=12,w=m.way      // il s'arrête au bord de la route : au-delà, personne ne roule
for(let i=0;i<24&&l<ADV.broyeuse.long;i++){const p=lumPose([[d0+l+4,0]],m.x,m.y,m.h)[0],q=cirSitue(C,p[0],p[1],w,0);if(Math.abs(q.off)>cirDemi(C,q.i,0))break;w=q.way;l+=4}g.poly(P(d0,d0+l,r),LUM.gommeLo);g.poly(P(d0,d0+l,r-2),LUM.eteint)
for(let i=0;i<4;i++){const d=d0+4+mod(i/4-sens*t*0.45,1)*(l-8);davChevron(g,...lumPose([[d,0]],m.x,m.y,m.h)[0],m.h+(sens<0?0:Math.PI),-1,sens?LUM.ivoire:LUM.sourd,6)}for(const u of[-r,r-1.4])g.poly(lumPose(lumBoite(d0,u,l,1.4),m.x,m.y,m.h),LUM.acierLo)}const davVoit=(c)=>c.pv!==0||c.g==='porte'||c.g==='plaque'||c.g==='balise'
const davAngle=(s,c)=>{if(c.h!==undefined)return c.h;const p=cirAu(cirDe(s),c.way,0);return Math.atan2(p.ty,p.tx)}
function davOc(s,a,c){const C=cirDe(s),m=cirDemi(C,mod(Math.round(c.way/C.pas),C.n),0)
if(c.g==='plaque')return{tenu:c.t>0,f:c.t/sec(a,NIV_TENUE[borne(s.av.gens,1,8)]),pt:cirPt(C,0),way:c.way,m}
return{t:s.pas/PAS_S,pv:c.pv,l:{porte:m*2+4,mur:14,pointes:NIV_SOL.pointes*2}[c.g],ombre:false}}function davSous(g,s,a,H){if(!s.av)return
const t=s.pas/PAS_S
for(const m of s.mac)if(m.sorte==='broyeuse')davTapis(g,s,m)
for(const c of s.av.choses)if(DAV_PLAT.includes(c.g)&&davVoit(c))davChose(g,H,c.g,c.x,c.y,davAngle(s,c),davOc(s,a,c))// Pendant les quatre secondes de préparation, l'objectif s'allume : un anneau se referme sur chaque chose à faire.
if(s.av.etat==='prepare'){const f=davEcho(a,t,5);for(const c of s.av.choses)if(davVoit(c)&&c.g!=='pointes')lumAnneau(g,c.x,c.y,13+4*f,LUM.soleil,1.4)}for(const c of s.av.choses){const q=DAV_POSE[c.g];if(q&&davVoit(c)&&!davPorteur(s,c))lumOmbre(g,H,lumPose(q===1?lumBoite(-2,-7,4,14):lumBoite(-q[0],-q[1],q[0]*2,q[1]*2),c.x,c.y,davAngle(s,c)),q===1?8:q[2])}for(const c of s.av.camions)lumOmbre(g,H,lumPose(lumBoite(-11,-5,22,10),c.x,c.y,c.h),7)
for(const m of s.mac){if(m.dehors>0)continue
davOmbre(g,H,m.sorte,m.x,m.y,m.h,davEchelle(m.sorte),davVol(m))
for(let k=m.sorte==='collecteur'?davReste(s,m):0;k>0;k--){const r=davRemorque(s,m,k);davOmbre(g,H,'remorque',r.x,r.y,r.h,1)}}for(const m of s.mac)if(!(m.dehors>0))davAnnonce(g,s,a,m)}// ---------- Debout : rendu à 84, qui trie tout le monde du fond vers nous ----------
function davMachines(g,s,a,H){const L=[];if(!s.av)return L
for(const m of s.mac){if(m.dehors>0){L.push({y:m.y,trace:()=>lumGerbe(g,m.x,m.y,borne(m.dehors/sec(a,RETOUR.dehors),0,1))});continue}L.push({y:m.y,trace:()=>{if(m.sorte==='chasseur'||m.act==='charge')lumLames(g,m.x,m.y,m.h,m.act==='charge'?1:0.5,{c:LUM.acierLo,cl:LUM.acier},ENGIN.k)
davMachine(g,H,m.sorte,m.x,m.y,m.h,null,davO(s,m))
if(m.prise){const p=lumPose([[-7,0]],m.x,m.y,m.h,ENGIN.k)[0];dobPiece(g,m.prise,p[0],p[1]-5,7)}    // la pièce volée voyage à la vue de tous
}})
for(let k=m.sorte==='collecteur'?davReste(s,m):0;k>0;k--){const r=davRemorque(s,m,k);L.push({y:r.y,trace:()=>davMachine(g,H,'remorque',r.x,r.y,r.h,null,{ombre:false})})}}for(const c of s.av.choses){if(DAV_PLAT.includes(c.g)||!davVoit(c))continue
const q=davPorteur(s,c),p=q?lumPose([[-9,0]],q.x,q.y-4,q.h)[0]:[c.x,c.y]     // porté : sur l'arrière de l'engin, jamais devant le visage
L.push({y:q?q.y+(Math.sin(q.h)>0?-0.1:0.1):c.y,trace:()=>davChose(g,H,c.g,p[0],p[1],q?q.h:davAngle(s,c),davOc(s,a,c))})}// Un câble passe sous ses deux bouts : jamais sur un visage, et le croc se voit au ras de l'engin pris.
const fil=(x,y,q,c)=>L.push({y:Math.min(y,q.y)-0.5,trace:()=>davCable(g,x,y,q,c)})
for(const l of s.av.liens||[]){const c=s.av.choses.find((q)=>q.n===l.n),q=davPl(s,l.id),p=a.players.find((z)=>z.id===l.id);if(c&&q)fil(q.x,q.y,c,p?p.color:LUM.ivoire)}for(const m of s.mac)if(m.act==='cable'&&!(m.dehors>0))for(const id of[m.but,m.but2]){const q=davPl(s,id),gros=m.sorte==='huissier';if(!q)continue
const h=Math.atan2(q.y-m.y,q.x-m.x),x=m.x-Math.cos(m.h)*(gros?4:11)+(gros?Math.cos(h)*17:0),y=m.y-Math.sin(m.h)*(gros?4:11)+(gros?Math.sin(h)*17-13:-6)
fil(x,y,q,LUM.acier)}for(const c of s.av.camions)L.push({y:c.y,trace:()=>davChose(g,H,'camion',c.x,c.y,c.h,{ombre:false})})
return L}// ---------- Par-dessus : câbles, points faibles, comptes ----------
function davCable(g,x0,y0,q,c){const h=Math.atan2(q.y-y0,q.x-x0),x=q.x-Math.cos(h)*7,y=q.y+1-Math.sin(h)*5;g.path([[x0,y0],[x,y]],LUM.acierLo,1.5);g.path([[x0,y0-0.5],[x,y-0.5]],c,0.7);davCroc(g,x,y,2.6,LUM.ivoire)}// Où cogner : deux coins ivoire qui se referment sur l'endroit. Un seul signe pour toutes les machines et les quatre boss.
function davFaible(g,x,y,r,f){const e=r+3*f;for(const s of[-1,1]){g.blade(x+s*(e+6),y-5,x+s*e,y,LUM.ivoire,0.6,2);g.blade(x+s*(e+6),y+5,x+s*e,y,LUM.ivoire,0.6,2)}}function davFaibles(s,m){const p=(d,e,z)=>{const q=lumPose([[d,e]],m.x,m.y,m.h,davEchelle(m.sorte))[0];return[q[0],q[1]-z]},n=davReste(s,m)
if(m.sorte==='huissier')return[p(-6,-9,3),p(-6,9,3)]
if(m.sorte==='broyeuse')return[]      // son tapis montre déjà la bouche : un second signe s'y perdait
if(m.sorte==='lame')return n>0?[p([-15,-7.6,5][(6-n)>>1],((6-n)&1?1:-1)*8,2)]:[]      // les roues cèdent dans l'ordre, de l'arrière vers l'avant
if(m.sorte==='collecteur'){if(!n)return[p(-13,0,3)];const a=davRemorque(s,m,n),b=n>1?davRemorque(s,m,n-1):m;return[[(a.x+b.x)/2,(a.y+b.y)/2-3]]}return m.sorte==='verrou'&&m.act!=='ouvert'?[p(-11,0,3)]:[p(0,0,4)]}function davJauge(g,s,m){ // le compte d'un boss : une barre à crans, un cran ivoire là où il change de façon de faire
const M=davMax(s,m),l=40,x=borne(m.x-l/2,CADRE.x+2,CADRE.x+CADRE.l-l-2),y=Math.max(CADRE.y+3,m.y-(m.sorte==='broyeuse'?34:30))
g.push();g.alpha(0.5);g.rect(x-1,y-1,l+2,4.6,LUM.dangerLo);g.pop();g.rect(x,y,l*borne(m.pv/M,0,1),2.6,LUM.danger)
for(const f of BOSS[m.sorte].phases)g.rect(x+l*(1-f)-0.4,y-1.6,0.9,5.8,LUM.ivoire)}function davHaut(g,s,a){if(!s.av)return
const t=s.pas/PAS_S,f=davEcho(a,t,7)
for(const m of s.mac){if(m.dehors>0||m.pv<=0)continue
if(advFaible(s,m))for(const p of davFaibles(s,m))davFaible(g,p[0],p[1],BOSS[m.sorte]?6:9,f)
if(BOSS[m.sorte])davJauge(g,s,m)
else if(davMax(s,m)>1&&m.sorte!=='fourgon')g.vitals(m.x,Math.max(CADRE.y,m.y-(m.sorte==='verrou'?16:14)-davVol(m)),m.pv,davMax(s,m),{shape:'dot',size:1.7,color:LUM.danger})}for(const c of s.av.choses)if(c.g==='coffre'&&c.pv>0)g.vitals(c.x,Math.max(CADRE.y,c.y-11),c.pv,3,{shape:'dot',size:1.7,color:LUM.soleil})
for(const c of s.av.camions)if(c.arret>0){g.rect(c.x-2.6,c.y-17,1.8,5.6,LUM.ivoire);g.rect(c.x+0.8,c.y-17,1.8,5.6,LUM.ivoire)}      // il attend : ouvrez-lui la route
}// L'emblème d'un boss, pour le choix du contrat et l'aide : lui-même, de trois quarts, sur un disque de nuit.
function davSigne(g,cle,x,y,r){if(!DAV_BOSS.includes(cle))return false;g.poly(lumPose(lumRond(r,8),x,y),LUM.panneau2);davMachine(g,lumHeure(1),cle,x+r*0.04,y+r*0.12,0.7,null,{k:r/(cle==='huissier'?27:25),ombre:false,phase:1,t:0.4});return true}// ---------- 87 : un picto par notion (préfixe pic) ----------
// Une seule image par chose : au téléphone, dans la fiche, dans l'aide, dans la bande du haut et dans les options. Ce qui existe sur la piste est
// dessiné par la fonction de la piste (82, 84, 86), agrandie : ce qu'on apprend ici est ce qu'on verra. Seuls les signes (tour, arrivée, fini…)
// sont inventés ici, en trois masses au plus, reconnus à leur silhouette à dix-huit pixels.
//
//   picDessine(g, cle, x, y, T, a)   cle : 'item:mine', 'signe:tour' ou la clé nue ; T : le côté du carré, centré en (x, y). Faux si elle n'est pas d'ici.
// Une heure sans ombre portée : sur le fond d'une fiche elle ne tombe sur rien, et sortirait du carré.
const PIC_H=Object.assign({},lumHeure(0.5),{ox:0,oy:0})// Un dessin fait à la taille de la piste, agrandi k fois, son point (cx, cy) au milieu du carré.
function picGrand(g,x,y,k,cx,cy,f){g.push();g.translate(x,y);g.scale(k,k);g.translate(-cx,-cy);f(g);g.pop()}// Un crayon qui hérite de l'autre et n'en change que quelques gestes. Hériter, et non recopier : le validateur prête un crayon sans liste de gestes, sa copie est vide.
function picCrayon(g,noms,f){const d={};for(const n of noms)d[n]={value:(...q)=>f(n,q)};return Object.create(g,d)}// Une teinte changée en route : la tranche ivoire d'un objet devient violette, la couleur du fût dont il sort.
const picTeinte=(g,de,vers)=>picCrayon(g,['poly','path','ring','circle','arc','rect','line','ellipse'],(n,q)=>g[n](...q.map((v)=>(v===de?vers:v))))// Les choses de 86 posent leur ombre elles-mêmes ; sans sol, il n'en restait qu'une tache noire.
const picSansOmbre=(g)=>picCrayon(g,['poly'],(n,q)=>{if(q[1]!==LUM.noir)g.poly(...q)})
const picObjet=(g,cle,x,y,T)=>dobObjet(picTeinte(g,LUM.ivoireLo,LUM.violet),cle,x,y,T)// Un engin et son pilote : large de T, haut de 1,2 T. (x, y) est le milieu du tout, casque compris, et non le point que suit la règle.
const picEngin=(g,x,y,T,h,qui,plus)=>denEngin(g,PIC_H,{...denPilote(qui),x:x-Math.cos(h)*T*0.07,y:y+T*0.34,h,T,step:0.4,sol:false,...plus})// Une flèche qui suit une suite de points ; w : sa largeur, sa tête fait deux fois et demie autant.
function picFleche(g,P,w,c){const n=P.length,a=Math.atan2(P[n-1][1]-P[n-2][1],P[n-1][0]-P[n-2][0]),[x,y]=P[n-1],l=w*1.5
g.path(P.slice(0,-1).concat([[x-Math.cos(a)*l*0.9,y-Math.sin(a)*l*0.9]]),c,w)
g.poly(lumPose([[0,0],[-l,-w*1.25],[-l,w*1.25]],x,y,a),c)}const picArc=(x,y,r,a,b,n=14,k=1)=>Array.from({length:n+1},(z,i)=>{const t=a+(b-a)*i/n;return[x+Math.cos(t)*r,y+Math.sin(t)*r*k]})// Un drapeau à damier, sa hampe à gauche ; r : la moitié de sa hauteur. Le tissu fait une vague : deux rangs de cases à peine décalés.
function picDrapeau(g,x,y,r,c=LUM.ivoire,d=LUM.eteint){const L=r*1.5,h=r*1.16,x0=x-r*0.72,y0=y-r*0.94,v=(u)=>Math.sin(u*Math.PI*1.5)*r*0.14
g.rect(x0-r*0.16,y-r,r*0.17,r*2,LUM.acier);g.rect(x0-r*0.03,y-r,r*0.06,r*2,LUM.acierLo)
for(let i=0;i<4;i++)for(let j=0;j<3;j++){const a=x0+L*i/4,b=x0+L*(i+1)/4,p=y0+h*j/3,q=h/3
g.poly([[a,p+v(i/4)],[b,p+v((i+1)/4)],[b,p+q+v((i+1)/4)],[a,p+q+v(i/4)]],(i+j)&1?d:c)}}// La boucle d'un tour de piste : elle part d'un damier et y revient. L'unité de tout ce qui se compte en tours.
function picBoucle(g,x,y,r,c,w=0.27){const e=r*w,R=r-e/2
g.path(picArc(x,y,R,0.42-Math.PI/2,Math.PI*1.5-0.72,26),c,e)
const a=Math.PI*1.5-0.72,p=[x+Math.cos(a)*R,y+Math.sin(a)*R]
g.poly(lumPose([[r*0.42,0],[-r*0.06,-r*0.33],[-r*0.06,r*0.33]],p[0],p[1],a+Math.PI/2+0.16),c)
for(let i=0;i<4;i++)for(let j=0;j<2;j++)g.rect(x+r*0.06+j*r*0.13,y-r*1+i*r*0.105-r*0,r*0.13,r*0.105,(i+j)&1?LUM.gommeLo:LUM.ivoire)}// Un bout de route pour ce qui ne se comprend que sur elle : à pans coupés, de demi-côté 1.
const PIC_DALLE=[[-1,-0.62],[-0.62,-1],[0.62,-1],[1,-0.62],[1,0.62],[0.62,1],[-0.62,1],[-1,0.62]]
const picDalle=(g,x,y,r,c)=>g.poly(dobF(PIC_DALLE,x,y,r),c)// ---------- Les notions de la piste : chacune reçoit son milieu et son demi-côté r ----------
const PIC_CHOSES={// Les deux contenants côte à côte : carré et jaune, une pièce ; rond et violet, un objet.
caisse(g,x,y,r){lumFut(g,PIC_H,x+r*0.42,y+r*0.52,r*0.56,(q,u,v,k)=>dobObjet(q,'mine',u,v,k*2.3))
lumMalle(g,PIC_H,x-r*0.34,y-r*0.02,r*0.66,(q,u,v,k)=>dobPiece(q,'moteur',u,v,k*2.4))},malle:(g,x,y,r)=>lumMalle(g,PIC_H,x,y+r*0.24,r*0.92,(q,u,v,k)=>dobPiece(q,'moteur',u,v,k*2.4)),fut:(g,x,y,r)=>lumFut(g,PIC_H,x,y+r*0.24,r*0.92,(q,u,v,k)=>dobObjet(q,'nitro',u,v,k*2.3)),trou(g,x,y,r){picDalle(g,x,y,r*0.96,PIC_H.marque);dobTrou(g,PIC_H,x,y+r*0.03,r*0.66,1)},// La route, le bord jaune et noir, l'eau derrière : le bord dit « ici, rien ne retient ».
eau(g,x,y,r){const pt=(d,e)=>[x+d*0.94-e*0.34,y-r*0.18+d*0.34+e*0.94,0.35]
picDalle(g,x,y,r*0.96,PIC_H.mer2);g.poly([[-0.96,-0.6],[-0.6,-0.96],[0.6,-0.96],[0.96,-0.6],[0.96,0.17],[-0.96,-0.52]].map((q)=>[x+q[0]*r,y+q[1]*r]),PIC_H.marque)
picGrand(g,x,y,r/13,0,0,(q)=>lumBordEau(q,(d,e)=>[d*0.94-e*0.34,-2.1+d*0.34+e*0.94,0.35],-12.4,12.4,1,0))
const c=pt(0,r*0.62);picGrand(g,c[0]-r*0.1,c[1]-r*0.06,r/16,0,0,(q)=>lumGerbe(q,0,0,0.9))},// Deux bouts de route, leur lèvre d'acier, le vide entre eux, et l'arc de celui qui passe.
saut(g,x,y,r){for(const s of[-1,1]){g.poly([[0.98,0.2],[0.34,0.2],[0.34,0.86],[0.98,0.86]].map((q)=>[x+s*q[0]*r,y+q[1]*r]),PIC_H.falaise);g.poly([[1,-0.02],[0.32,-0.02],[0.32,0.3],[1,0.3]].map((q)=>[x+s*q[0]*r,y+q[1]*r]),PIC_H.marque);g.poly([[0.5,-0.02],[0.28,-0.14],[0.28,0.2],[0.5,0.3]].map((q)=>[x+s*q[0]*r,y+q[1]*r]),LUM.acier)}g.poly([[-0.34,0.62],[0.34,0.62],[0.34,0.86],[-0.34,0.86]].map((q)=>[x+q[0]*r,y+q[1]*r]),PIC_H.mer2)
picFleche(g,picArc(x,y+r*0.02,r*0.74,Math.PI*1.08,Math.PI*1.9,14,1.15),r*0.17,LUM.ivoire)},derapage(g,x,y,r){for(const d of[0,0.34])g.path([[-0.94+d*0.8,0.96],[-0.86+d,0.6],[-0.62+d,0.36],[-0.2+d,0.26]].map((q)=>[x+q[0]*r,y+q[1]*r]),LUM.gomme,r*0.13)
picEngin(g,x+r*0.16,y-r*0.1,r*1.42,-0.62,0,{charge:2,braque:0.5})},// Le long détour gris, et tout droit la passerelle à filets jaunes.
raccourci(g,x,y,r){const P=(l)=>l.map((q)=>[x+q[0]*r,y+q[1]*r])
g.path(P([[-0.62,0.96],[-0.76,0.3],[-0.72,-0.4],[-0.3,-0.8],[0.3,-0.8],[0.72,-0.4],[0.76,0.3],[0.62,0.96]]),LUM.acierLo,r*0.36)
for(const d of[-0.3,0.3])g.path(P([[-0.72,0.3+d],[0.72,0.3+d]]),LUM.soleil,r*0.1)
picFleche(g,P([[-0.66,0.3],[0.8,0.3]]),r*0.24,LUM.ivoire)},aspiration(g,x,y,r){for(const[u,v,c]of[[-0.98,0.34,1],[-0.72,0.98,1],[-0.06,0.4,0]])lumLames(g,x+u*r*0.42+r*0.12,y+v*r*0.42+r*0.42,-0.5,c?0.2:0.05,{c:LUM.ivoire,cl:LUM.ivoire},r/26)
picEngin(g,x-r*0.36,y+r*0.3,r*0.94,-0.5,0);picEngin(g,x+r*0.5,y-r*0.36,r*0.94,-0.5,1)},glissiere(g,x,y,r){picDalle(g,x,y,r*0.96,PIC_H.marque)
picGrand(g,x,y+r*0.1,r/8.4,0,0,(q)=>{const pt=(d,e)=>[d*0.9,d*-0.42+e,-0.43];lumGlissiere(q,PIC_H,pt,-8.6,8.6,1,-1.2);for(const d of[-6,0,6]){const p=pt(d,0);q.rect(p[0]-0.7,p[1],1.4,3,LUM.acierLo)}})},engin:(g,x,y,r)=>picEngin(g,x,y,r*1.62,0.5,0,{pieces:['moteur','pneus','parechocs','reservoir']}),}// ---------- L'aventure : les choses et les machines de 86, au cap où chacune se reconnaît le mieux ----------
// [demi-taille en px de piste, milieu x, milieu y, cap, options], mesurés par outils/test-art.js --boites : de quoi remplir le carré sans en sortir.
const PIC_AV={colis:[6.3,0,-2,0.5],depot:[14.5,0,0,0.5],quai:[14.5,0,0,0.5],grille:[16,0,-4,0.5],balise:[5.7,0,-3.5,0],cle:[5.3,0.2,-3,0],coffre:[9.5,0,-3,0.5],mur:[13.7,0,-4.3,0.62,{l:20}],epave:[10,0.6,-1.9,-0.5],saisi:[10.3,0,-2.1,-0.6],plaque:[16.2,0,0,-0.4],porte:[14.3,0,-3.4,1.2,{l:24,pv:1}],pointes:[10.6,0,-0.4,1.1,{l:20}],tremplin:[13.4,0,-3.6,-0.3],camion:[12.9,-0.5,-3.5,0.42],horloge:[9.6,0,-1.3,0,{f:0.7}],}// k : les machines hautes ou pendues à un bras demandent plus de place que leur emprise.
const PIC_MAC={vigile:[13.9,0,-3.6],depanneuse:[16.9,-1.5,-5.5],belier:[14.1,-0.6,-1],herse:[14.9,-3.9,-5.2],guetteur:[15.2,0.1,-3.3],citerne:[14.3,-1.1,-3.3],verrou:[15.2,1.1,-2.1],chasseur:[15.6,-0.9,-4],fourgon:[15.3,-0.5,-3.9]}
function picMachine(g,sorte,x,y,r){const[d,cx,cy]=PIC_MAC[sorte]
picGrand(g,x,y,r/d,cx,cy,(q)=>davMachine(q,PIC_H,sorte,0,0,0.5,null,{k:1,z:0,ombre:false,t:0.4}))}// ---------- Les signes : ce qui n'est pas une chose de la piste ----------
const PIC_SIGNES={// La place : trois marches, la première au soleil. Aucun chiffre, la fiche l'écrit à côté.
place(g,x,y,r){for(const[d,h,c,lo]of[[-0.64,0.86,LUM.acier,LUM.acierLo],[0.64,0.56,LUM.gomme,LUM.eteint],[0,1.5,LUM.soleil,LUM.soleilLo]]){const w=r*0.62,t=y+r*0.86-h*r;g.rect(x+d*r-w/2,t,w,h*r,lo);g.rect(x+d*r-w/2,t,w,r*0.3,c)}g.poly(dobF(dobEtoile(5,0.3,0.13,-Math.PI/2),x,y-r*0.02+r*0.02,r),LUM.ivoire)},tour:(g,x,y,r)=>picBoucle(g,x,y,r,LUM.ivoire),// Le dernier : la même boucle, en braise, le drapeau dedans. La forme change autant que la couleur.
dernier(g,x,y,r){picBoucle(g,x,y,r,LUM.braise,0.22);picDrapeau(g,x+r*0.06,y+r*0.06,r*0.5)},arrivee:(g,x,y,r)=>picDrapeau(g,x,y,r*0.96),// La fermeture : une barrière baissée.
ferme(g,x,y,r){g.rect(x-r*0.98,y+r*0.74,r*0.62,r*0.2,LUM.acierLo);g.rect(x-r*0.86,y-r*0.5,r*0.36,r*1.28,LUM.acier);g.rect(x-r*0.86,y-r*0.5,r*0.13,r*1.28,LUM.acierLo)
for(let i=0;i<5;i++){const a=-0.98+i*0.392,b=a+0.392,s=0.1;g.poly([[a+s,-0.34],[b+s,-0.34],[b-s,0.14],[a-s,0.14]].map((q)=>[x+borne(q[0],-0.98,0.98)*r,y+q[1]*r]),i&1?LUM.ivoire:LUM.danger)}g.circle(x-r*0.68,y-r*0.66,r*0.2,LUM.danger)},explose(g,x,y,r){const E=(k,t)=>dobF(dobEtoile(9,k,k*0.52,t),x,y,r);g.poly(E(1,0.1),LUM.danger);g.poly(E(0.74,0.32),LUM.braise);g.poly(E(0.46,0.1),LUM.ivoire)},// Tracer son coup : des pointillés, puis l'endroit où l'on arrive.
trace(g,x,y,r){const P=(t)=>[x+(-0.86+1.3*t)*r,y+(0.86-0.2*t-1.08*t*t)*r]
for(let i=0;i<4;i++)g.path([P(i*0.23),P(i*0.23+0.13)],LUM.ivoire,r*0.2)
const[u,v]=P(1);g.ring(u+r*0.06,v-r*0.12,r*0.4,LUM.soleil,r*0.17);g.circle(u+r*0.06,v-r*0.12,r*0.15,LUM.ivoire)},// L'élan : un cadran et son aiguille. Le double chevron est déjà la nitro, et les pastilles vertes du SDK ne sont pas de la palette.
elan(g,x,y,r){const arc=(a,b)=>{const l=[];for(let i=0;i<=6;i++){const t=Math.PI*(1+a+(b-a)*i/6);l.push([x+Math.cos(t)*r*0.86,y+r*0.42+Math.sin(t)*r*0.86])}return l}
g.path(arc(-0.08,0.62),LUM.ivoire,r*0.26);g.path(arc(0.76,1.08),LUM.braise,r*0.26)
g.path([[x,y+r*0.42],[x+r*0.42,y-r*0.2]],LUM.soleil,r*0.22);g.circle(x,y+r*0.42,r*0.22,LUM.soleil)},fini:(g,x,y,r)=>g.path([[-0.72,0.06],[-0.2,0.58],[0.76,-0.56]].map((q)=>[x+q[0]*r,y+q[1]*r]),LUM.bon,r*0.36),// Les essais : trois feux de départ, un éteint par échec. En jetons ronds et jaunes, ils passaient pour de l'or.
essai(g,x,y,r){g.poly(dobF([[-0.4,-0.98],[0.4,-0.98],[0.52,-0.86],[0.52,0.86],[0.4,0.98],[-0.4,0.98],[-0.52,0.86],[-0.52,-0.86]],x,y,r),LUM.gomme);for(const[v,c]of[[-0.62,LUM.eteint],[0,LUM.bon],[0.62,LUM.bon]]){g.circle(x,y+v*r,r*0.27,c);g.rect(x+r*0.34,y+(v-0.27)*r,r*0.42,r*0.13,LUM.acier)}},}
const picNue=(cle)=>(cle.indexOf(':')<0?cle:cle.slice(cle.indexOf(':')+1))// Ce qui débordait de son carré, ou n'y était pas au milieu : [réduction, écart x, écart y], en centièmes du carré.
const PIC_CADRE={derapage:[0.83,-6,10.5],raccourci:[0.9,0,4],aspiration:[0.86,-3,9],huissier:[0.89,0,-9.5],broyeuse:[0.95,0,-5]}
function picDessine(g,cle,x,y,T){const c=picNue(cle),q=PIC_CADRE[c]
if(!q)return picSeul(g,c,x,y,T/2)
let vrai=false
picGrand(g,x,y,q[0],x+q[1]*T/100,y+q[2]*T/100,(d)=>{vrai=picSeul(d,c,x,y,T/2)})
return vrai}function picSeul(g,c,x,y,r){if(dobEstPiece(c))dobPiece(g,c,x,y,r*(c==='pneus'?1.76:1.84))
else if(OBJETS.indexOf(c)>=0)picObjet(g,c,x,y-r*0.05,r*1.8)
else if(PIC_CHOSES[c])PIC_CHOSES[c](g,x,y,r)
else if(PIC_SIGNES[c])PIC_SIGNES[c](g,x,y,r)
else if(PIC_MAC[c])picMachine(g,c,x,y,r)
else if(PIC_AV[c]){const[d,cx,cy,h,o]=PIC_AV[c];picGrand(picSansOmbre(g),x,y,r/d,cx,cy,(q)=>davChose(q,PIC_H,c,0,0,h,{ombre:false,...o}))}else if(DAV_BOSS.indexOf(c)>=0)davSigne(g,c,x,y,r*0.95)
else return false
return true}// ---------- 88 : les images de l'avant-partie et de l'aide (préfixe art) ----------
// Repère 100 × 100 pour opt:, item:, signe: ; 320 × 180 pour mode:, tip:, cover (ces deux derniers sont au module 89). Aucun mot dans l'image.
// Une tuile montre la vraie chose, par la fonction qui la dessine en partie, un seul sujet, grand, sans fond : la tuile du SDK en est déjà un.
// Une quantité répète sa chose et se compte du regard ; « aucun » est la chose éteinte et barrée. La clé sans valeur montre l'option, jamais
// l'image d'une de ses valeurs : sinon elle semble déjà réglée.
// n copies au plus large, rangées pour être comptées : f(x, y, r, i).
const ART_RANGS=[[],[[50,50,46]],[[25,50,24],[75,50,24]],[[25,27,24],[75,27,24],[50,75,24]],[[25,26,24],[75,26,24],[25,75,24],[75,75,24]]]
const artRepete=(n,f)=>ART_RANGS[n].forEach((q,i)=>f(q[0],q[1],q[2],i))
function artBarre(g,f){g.push();g.alpha(0.38);f();g.pop();g.line(14,82,86,18,LUM.danger,9)}// Deux choses qui vont ensemble : la grande derrière, la petite devant.
function artPaire(g,b,c){picDessine(g,b,39,40,76);picDessine(g,c,74,73,50)}// ---------- Étape Terrain ----------
// Le vrai circuit, vu de haut, sur un pan de son pays : la route, l'eau où l'on tombe, le raccourci, la ligne et le sens.
const ART_PLAN={x:3,y:14,k:0.448}
function artPlan(g,C){const H=lumHeure(0),G=dpiGeo(C),ile=C.mer.length>1,w=211,h=161,c=14
g.push();g.translate(ART_PLAN.x,ART_PLAN.y);g.scale(ART_PLAN.k,ART_PLAN.k);g.translate(5.5-CADRE.x,5.5-CADRE.y)
const X=CADRE.x-5.5,Y=CADRE.y-5.5,B=[[X+c,Y],[X+w-c,Y],[X+w,Y+c],[X+w,Y+h-c],[X+w-c,Y+h],[X+c,Y+h],[X,Y+h-c],[X,Y+c]]
g.poly(B,ile?H.mer:H.terre)
if(ile)g.poly(C.pts.filter((q,i)=>i%3===0).map((q)=>[q.x,q.y]),H.terre)
else for(const m of C.mer)g.poly([[m.x-1,m.y],[X+w,m.y],[X+w,Y+h-c],[X+w-c,Y+h],[m.x-1,Y+h]],H.mer)
for(const P of G.lacs)g.poly(P,H.mer2)
if(C.courte){const P=C.courte.pts.map((q)=>[q.x,q.y]);g.path(P,LUM.soleil,20);g.path(P,H.route,13)}for(const v of C.vides)if(!v.voie)g.poly(lumTranche(cirPt(C,0),v.de-4,v.a+4,-18,18),H.mer2)
for(const P of G.bord)g.poly(P,H.bord)
for(const P of G.route)g.poly(P,H.route)
for(const v of C.vides){const pt=cirPt(C,v.voie),m=v.voie?8:14;if(v.voie)g.poly(lumTranche(pt,v.de,v.a,-13,13),H.mer2);for(const d of[v.de-4,v.a])g.poly(lumTranche(pt,d,d+4,-m,m),LUM.acier)}for(const e of G.eaux){const n=Math.max(2,Math.round((e.a-e.de)/8)),P=[];for(let i=0;i<=n;i++)P.push(lumXY(G.pt(e.de+(e.a-e.de)*i/n,e.c*15.5)));g.path(P,LUM.soleil,3.6)}for(const q of C.rocs)g.poly(lumPose(lumRond(q.r,7),q.x,q.y),H.terre3)
for(const q of C.blocs)g.rect(q.x,q.y,q.l,q.h,H.terre3)
const pt=cirPt(C,0),m=C.demi[0]
for(let i=0;i<6;i++)for(let j=0;j<2;j++)g.poly(lumTranche(pt,j*6-6,j*6,-m+i*m/3,-m+(i+1)*m/3),(i+j)&1?LUM.ivoire:LUM.noir)
picFleche(g,Array.from({length:10},(z,i)=>lumXY(pt(10+i*5.4,0))),7,LUM.ivoire)
g.pop()}// Un virage et sa flèche : « la route à suivre », sans en montrer une.
function artVirage(g){const P=[[22,79],[22,66],[30,52],[50,46],[70,40],[78,28],[78,21]],H=PIC_H
g.path(P,H.bord,35);g.path(P,H.route,30)
for(let i=0;i<6;i++)for(let j=0;j<2;j++)g.rect(7+i*5,74+j*5,5,5,(i+j)&1?LUM.ivoire:LUM.noir)
picFleche(g,[[22,69],[22,66],[30,53],[50,46],[70,40],[78,28],[78,12]],7,LUM.ivoire)}// Un pan de route au bord de l'eau : 0 intact, 1 le premier trou et le rail plié, 2 trois trous et le rail tombé.
function artRoute(g,n){const H=PIC_H,pt=(d,e)=>[50+d,30+e,0],rail=(l,w)=>{g.path(l.map((q)=>[q[0],q[1]+3]),LUM.acierLo,w);g.path(l,LUM.acier,w*0.78)}
g.poly([[14,4],[86,4],[97,15],[97,30],[3,30],[3,15]],H.mer2);for(const q of[[16,13,20],[58,19,26]])g.rect(q[0],q[1],q[2],2,H.reflet,1)
g.poly([[3,28],[97,28],[97,86],[86,97],[14,97],[3,86]],H.marque)
if(n<2){const y=29;rail(n?[[5,y],[38,y],[52,y-9],[66,y-1],[95,y]]:[[5,y],[95,y]],7)}else{picGrand(g,50,29,2.4,0,0,(q)=>lumBordEau(q,(d,e)=>[d,e,0],-12,12,1,-1));rail([[5,29],[22,29],[30,39]],7);rail([[78,31],[86,29],[95,29]],7)}if(!n)for(const x of[26,52])g.poly(dobF(DOB_CHEVRON,x+10,64,21),LUM.gomme)
for(const q of[[],[[50,66,23]],[[29,57,15],[70,60,17],[45,83,12]]][n])dobTrou(g,H,q[0],q[1],q[2],q[0]%5)}const artMalle=(g,c,x,y,r)=>(dobEstPiece(c)?lumMalle(g,PIC_H,x,y+r*0.24,r*0.94,(q,u,v,k)=>dobPiece(q,c,u,v,k*2.4)):lumFut(g,PIC_H,x,y+r*0.24,r*0.94,(q,u,v,k)=>dobObjet(q,c,u,v,k*2.4)))
const ART_CAISSES={rares:['moteur','huile'],normal:['moteur','pneus','huile'],beaucoup:['moteur','pneus','huile','nitro']}// Ce que la case ajoute aux caisses : la chose, grande, qui sort de son contenant. Bas et large, il dit sa famille sans prendre la place.
function artSort(g,c){if(dobEstPiece(c))lumMalle(g,PIC_H,50,68,37);else lumFut(g,PIC_H,50,68,37)
picDessine(g,c,50,36,70)}// ---------- Étape Règles ----------
// Un cadran à sept parts de quatre secondes : ce qui est allumé est le temps de choisir.
function artCadran(g,n){g.rect(44,1,12,9,LUM.ivoire);g.circle(50,54,44,LUM.ivoire);g.circle(50,54,38,LUM.panneau)
for(let i=0;i<7;i++)g.poly(picArc(50,54,33,-Math.PI/2+(i+0.08)*TAU/7,-Math.PI/2+(i+0.92)*TAU/7,6).concat(picArc(50,54,17,-Math.PI/2+(i+0.86)*TAU/7,-Math.PI/2+(i+0.14)*TAU/7,5)),i<n?LUM.soleil:LUM.eteint)}const ART_MACHINES=['vigile','depanneuse','belier','verrou'],ART_DURS=['facile','normale','dure','terrible'],ART_DUREES=['courte','normale','longue']// Une route de plus en plus longue, du départ au damier. NOTE 2026-12 : une, deux ou trois boucles se lisaient « un tour » en Course, où l'on en fait dix.
function artLongueur(g,n){const y0=50-(n-1)*15,P=[],x=(k)=>(k%2?84:14)
for(let k=0;k<n;k++)P.push([x(k),y0+k*30],[x(k+1),y0+k*30])
g.path(P,PIC_H.bord,24);g.path(P,PIC_H.route,18)
picFleche(g,P.slice(0,-1).concat([[x(n)+(n%2?-20:20),y0+(n-1)*30]]),6,LUM.ivoire)
const X=x(n)-6,Y=y0+(n-1)*30-9
for(let i=0;i<2;i++)for(let j=0;j<3;j++)g.rect(X+i*6,Y+j*6,6,6,(i+j)&1?LUM.noir:LUM.ivoire)}const ART_CONTACT={// L'un est pâle : il passe au travers.
traverse(g){picEngin(g,37,41,56,0.45,1,{voile:0.75});picEngin(g,60,60,58,-0.45,0)},// L'un derrière l'autre, au contact ; les chevrons disent qui avance de force.
pousse(g){for(const[i,x]of[[0,50],[1,64],[2,78]]){g.push();g.alpha(0.45+i*0.27);g.poly(dobF(DOB_CHEVRON,x,84,12),LUM.ivoire);g.pop()}picEngin(g,72,40,47,0,1);picEngin(g,28,40,47,0,0)},// De face : l'éclat, et une pièce qui saute.
percute(g){picEngin(g,26,58,44,-0.2,0);picEngin(g,74,58,44,Math.PI+0.2,1);artChoc(g,50,62,2.3);dobPiece(g,'pneus',51,17,25)},}
const artChoc=(g,x,y,k)=>picGrand(g,x,y,k,0,0,(q)=>lumChoc(q,0,0,1,0.75,0.2))// ---------- Ce qu'on perd, qui sort ----------
const ART_CASSE={rien(g){artBarre(g,()=>dobPiece(g,'moteur',57,58,74));artChoc(g,30,30,1.9)},une(g){artChoc(g,30,30,1.9);dobPiece(g,'moteur',57,58,74)},deux(g){artChoc(g,30,30,1.9);dobPiece(g,'moteur',68,32,56);dobPiece(g,'pneus',33,72,52)},}
const ART_DERNIER={continue(g){lumLames(g,34,62,0,0.12,lumTons('#1dd7a8',''),1.7);picEngin(g,60,50,70,0,0)},saute(g){picDessine(g,'explose',50,50,100);picEngin(g,50,46,48,-0.7,0,{abime:1})},}// La clé sans valeur, puis chaque valeur. v : le texte après « = », ou ''.
const ART_OPT={circuit:(g,v)=>(v?artPlan(g,CIRCUITS[v]):artVirage(g)),route(g,v){if(v)artRoute(g,['intacte','use','ruine'].indexOf(v));else{picDessine(g,'glissiere',50,30,60);dobTrou(g,PIC_H,50,70,26,1)}},caisses(g,v){if(v)artRepete(ART_CAISSES[v].length,(x,y,r,i)=>artMalle(g,ART_CAISSES[v][i],x,y,r));else picDessine(g,'caisse',50,50,96)},pieces:(g,v)=>(v?artSort(g,v):artRepete(4,(x,y,r,i)=>dobPiece(g,FAMILLES[i],x,y,r*1.86))),objets(g,v){if(v)artSort(g,v);else OBJETS.forEach((c,i)=>picObjet(g,c,18+(i%3)*32,30+Math.floor(i/3)*40,29))},duree(g,v){if(v)artLongueur(g,ART_DUREES.indexOf(v)+1);else picDrapeau(g,50,50,46)},contact(g,v){if(v)ART_CONTACT[v](g);else{picEngin(g,25,32,42,0,0);picEngin(g,75,32,42,Math.PI,1);picFleche(g,[[50,82],[16,82]],8,LUM.ivoire);picFleche(g,[[50,82],[84,82]],8,LUM.ivoire)}},casse(g,v){if(v)ART_CASSE[v](g);else{picEngin(g,40,52,66,0.35,0,{abime:1,pieces:['moteur','pneus']});dobPiece(g,'parechocs',79,22,34)}},dernier(g,v){if(v)ART_DERNIER[v](g);else{picEngin(g,77,24,38,-0.45,2);picEngin(g,50,45,38,-0.45,1);g.ring(24,72,23,LUM.danger,4);picEngin(g,24,68,34,-0.45,0)}},chrono:(g,v)=>(v?artCadran(g,v/4):picDessine(g,'horloge',50,50,96)),difficulte(g,v){if(v)artRepete(ART_DURS.indexOf(v)+1,(x,y,r,i)=>picMachine(g,ART_MACHINES[i],x,y,r));else picMachine(g,'chasseur',50,50,46)},contrat(g,v){if(v)artContrat(g,+v);else artPaire(g,'horloge','colis')},}// Une montée d'usine : la pièce, répétée une fois par cran.
function artStat(g,fam,v){if(v==='0')artBarre(g,()=>dobPiece(g,fam,50,50,84))
else if(v)artRepete(+v,(x,y,r)=>dobPiece(g,fam,x,y,r*1.84))
else{dobPiece(g,fam,50,42,76);for(let i=0;i<3;i++)g.rect(20+i*21,88,18,8,LUM_PIECE[fam][0])}}// Un contrat : ce qu'on y rencontre pour la première fois (52). Quand cette chose agit sur une autre, les deux.
const ART_DEUX={3:['colis','moteur'],5:['fourgon','huile'],8:['saisi','grappin'],16:['camion','camion'],20:['saut','colis'],22:['trou','colis']}
function artContrat(g,n){if(ART_DEUX[n])artPaire(g,ART_DEUX[n][0],ART_DEUX[n][1]);else picDessine(g,n===10?'cle':nivFiche(n).art,50,50,96)}// ---------- Les trois modes : trois instants vrais, sur trois circuits, à trois heures ----------
// Une vue rapprochée du vrai lieu. (cx, cy) : le point de piste au milieu de l'image, en px du circuit ; k : de combien on s'approche.
function artVue(g,cle,v,cx,cy,k,f){const C=CIRCUITS[cle],H=lumHeure(v),pt=cirPt(C,0),X=borne(cx,160/k,320-160/k),Y=borne(cy,90/k,180-90/k)
picGrand(g,160,90,k,X,Y,(q)=>{dpiFond(q,C,H);f(q,H,(qui,d,e,h,plus)=>{const p=pt(d,e);return artQui(qui,p[0],p[1],p[2]+(h||0),plus)},pt,C)})}const artQui=(qui,x,y,h,plus)=>({...denPilote(qui),x,y,h,T:16,step:0.4,...plus,sol:false})// Des engins sur la route, peints comme en partie : toutes les ombres, puis du fond vers nous.
function artMeute(g,H,L,plus){for(const o of L)denSous(g,H,o)
L.map((o)=>[o.y,()=>denEngin(g,H,o)]).concat(plus||[]).sort((a,b)=>a[0]-b[0]).forEach((q)=>q[1]())}const ART_A={motion:0,t:0.4,players:[0,1,2,3,4,5,6,7].map((k)=>{const q=denPilote(k);return{id:k,name:'',color:q.c,colorB:q.b}})}// La courbe d'un coup au tracé, de d0 à d1, qui glisse de l'écart e0 à e1.
const artCourbe=(pt,d0,d1,e0,e1)=>Array.from({length:13},(z,i)=>{const u=i/12;return lumXY(pt(d0+(d1-d0)*u,e0+(e1-e0)*u*u*(3-2*u)))})
const ART_MODE={// La Course : on se tire, on se cogne, une pièce vole, un autre coupe par-dessus l'eau.
battle(g){artVue(g,'epingles',1,178,101,2.55,(q,H,en,pt,C)=>{const h=pt(247,6),m=pt(318,-6),p=cirPt(C,1)(21,0)
dobHuile(q,h[0],h[1],HUILE.r,2);dobMine(q,H,m[0],m[1],1)
for(const[c,e]of[['pneus',-9],['nitro',0],['moteur',9]]){const u=pt(341,e);lumOmbre(q,H,dobMarque({c,x:u[0],y:u[1]}),3.4);dobCaisse(q,{c,x:u[0],y:u[1],pv:0})}const L=[en(0,392,-3,0,{pieces:['moteur','moteur','pneus','parechocs'],vite:1,turbo:1}),en(1,421,-5,0.1,{pieces:['pneus','reservoir']}),en(2,398,8,0.12,{pieces:['parechocs','parechocs','moteur'],vite:0.5}),en(7,415,8,0.5,{abime:1,pieces:['reservoir']}),en(4,254,3,0.75,{der:1,pieces:['moteur']}),en(5,281,-4,0,{pieces:['pneus','pneus','moteur'],vite:0.8,obj:'boulet'}),artQui(3,p[0],p[1],p[2],{haut:9,pieces:['reservoir','reservoir'],vite:0.6}),]
dobCables(q,{pl:L,mac:[],fils:[{de:0,sur:'j1',t:40,vise:0}]},ART_A)
artMeute(q,H,L)
const c=pt(407,9);lumChoc(q,c[0],c[1]-3,0.7,0.75,0.3);dobPiece(q,'moteur',c[0]+30,c[1]+1,9)})},// Au tracé : tout est arrêté, chacun a dessiné son coup ; le mien cherche encore, et l'un d'eux va trop vite.
tours(g){artVue(g,'digue',0,150,78,2.4,(q,H,en,pt)=>{const L=[en(0,287,-4,0,{pieces:['moteur','pneus']}),en(1,227,2,0,{pieces:['parechocs']}),en(2,267,7,0,{pieces:['moteur']}),en(3,345,-5,0,{pieces:['reservoir','pneus']})]
const T=[[1,236,250,3,-7],[2,274,315,7,8],[3,352,377,-5,3]]
for(const[k,a,b,e0,e1]of T){const P=artCourbe(pt,a,b,e0,e1),t=lumTons(L[k].c,L[k].b),f=P[12],w=dtoAngle(P)
dtoRuban(q,P,1.2,3.2,t.c);q.poly(lumPose(DTO_FLECHE,f[0],f[1],w),t.c);q.path(DTO_COCHE.map((u)=>[f[0]+u[0],f[1]+u[1]]),LUM.nuit,1.2)}const P=artCourbe(pt,294,324,-4,-3),t=lumTons(L[0].c,''),f=P[12]
dtoTirets(q,P,t.c,0,1);q.path(lumPose(DTO_FLECHE,f[0],f[1],dtoAngle(P)),LUM.ivoire,1.2,true)
for(const[d,e]of[[-9,-7],[-9,9],[0,11],[10,-7],[10,7]]){const u=pt(326+d,e-3);q.poly([[u[0]-2,u[1]],[u[0],u[1]-2],[u[0]+2,u[1]],[u[0],u[1]+2]],t.cl)}artMeute(q,H,L)})},// L'aventure : une machine grande comme la route, et toute l'équipe dessus.
aventure(g){artVue(g,'carriere',2,160,132,2.4,(q,H)=>{const L=[artQui(0,189,128,Math.PI-0.15,{pieces:['moteur','moteur','parechocs','parechocs'],vite:1,turbo:1}),artQui(1,112,137,0,{pieces:['parechocs','pneus'],vite:0.6}),artQui(2,203,150,Math.PI+0.5,{pieces:['moteur','reservoir'],vite:0.7}),artQui(3,123,156,-0.55,{pieces:['pneus','pneus','moteur'],vite:0.5})]
artMeute(q,H,L,[[134,()=>davMachine(q,H,'lame',156,134,Math.PI-0.25,null,{phase:1,t:0.4})]])
lumChoc(q,176,129,1,0.75,0.2)})},}
const artMode=(g,mode)=>{if(ART_MODE[mode])ART_MODE[mode](g)}// Comme PIC_CADRE : les tuiles qui débordaient, remises au milieu ; mesuré par outils/test-art.js --boites.
const ART_CADRE={pieces:[0.94,1.5,3],'objets=boulet':[0.95,0,-1.5],contact:[0.87,2,-3],'contact=traverse':[0.88,-7,2.5],'contact=pousse':[0.94,-3.5,1],'contact=percute':[0.87,2,-1.5],casse:[0.92,-5,3],dernier:[0.96,-2.5,-1.5],'dernier=continue':[0.95,-3,-2],'dernier=saute':[0.95,0.5,1],'pneus=2':[0.95,0,0],'pneus=3':[0.95,0,1],'reservoir=3':[0.95,0,2],}// La seule porte (art.draw de 90 ; la liste des clés : outils/cles-art.js). Une clé inconnue ne dessine rien : le SDK montre alors son repli, et le validateur la nomme.
function artDessine(g,cle,a){const[sorte,reste]=cle.split(':'),[id,v]=(reste||'').split('=')
if(sorte==='cover')arcCouverture(g,a)
else if(sorte==='tip')arcAstuce(g,+id,a)
else if(sorte==='mode')artMode(g,id)
else if(sorte==='opt'){const q=ART_CADRE[reste],f=(d)=>{if(FAMILLES.indexOf(id)>=0)artStat(d,id,v);else if(ART_OPT[id])ART_OPT[id](d,v||'')}
if(q)picGrand(g,50,50,q[0],50+q[1],50+q[2],f);else f(g)}else picDessine(g,id,50,50,96)}// ---------- 89 : la couverture et les deux astuces (préfixe arc) ----------
// arcCouverture(g, a) : la clé 'cover', trois usages, accueil du groupe, page « Rejoindre », image de partage. arcAstuce(g, n, a) : 'tip:0' et 'tip:1'.
// Tout est figé, rien n'est tiré : la fabrique compare deux rendus (Q6).
//
// L'image dit le jeu en une scène : un virage de corniche au soleil couchant, le nôtre le prend en travers, l'autre a sauté la barrière. La piste vue
// du dessus, essayée d'abord sur le papier, faisait un plan ; une affiche de grand prix se regarde au ras de la route. D'où cette petite caméra : la
// route, les engins et leurs ombres sont posés dans le même espace, sinon l'œil sent le collage.
//
// Cadrage (Q10, §53.2) : ciel et falaise dans le tiers du haut, titre à gauche dès 34, pilotes sous 60. Partage : 6 px rognés en haut et en bas, le
// monogramme sur les 30 px du coin bas droit.
// Monde : X à droite, D la profondeur, Z la hauteur ; unités de l'engin (22 de long). L'horizon est à ARC_CAM.y.
const ARC_CAM={f:200,z:16,x:160,y:88}
const arcVu=(q)=>{const k=ARC_CAM.f/Math.max(9,q[1]);return[ARC_CAM.x+q[0]*k,ARC_CAM.y+(ARC_CAM.z-q[2])*k]}
const arcSol=(X,D)=>arcVu([X,D,0])// Le soleil des volumes vient de la droite et un peu de face : dans son dos, tout l'engin serait noir.
const ARC_SOLEIL=[0.62,-0.18,0.76]// ---------- Un engin en volume : mêmes pièces, mêmes matières que denEngin, vues de près ----------
// e = { X, D, Z, cap, tangue, roule, braque } ; rend la fonction qui passe du repère de l'engin (devant, côté, haut) au monde.
function arcPose(e){const c=Math.cos(e.cap),s=Math.sin(e.cap),ct=Math.cos(e.tangue||0),st=Math.sin(e.tangue||0),cr=Math.cos(e.roule||0),sr=Math.sin(e.roule||0)
return([x,y,z])=>{const y1=y*cr-z*sr,z1=y*sr+z*cr,x2=x*ct-z1*st,z2=x*st+z1*ct;return[e.X+x2*c-y1*s,e.D+x2*s+y1*c,(e.Z||0)+z2]}}const arcMilieu=(P)=>P.reduce((m,q)=>[m[0]+q[0]/P.length,m[1]+q[1]/P.length,m[2]+q[2]/P.length],[0,0,0])
const arcMoins=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],arcFois=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const arcCroix=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]// Un prisme convexe : B l'emprise du bas, H celle du haut, déjà dans le monde ; ton = [soleil, plein, ombre]. Seules les faces tournées vers nous coûtent.
function arcPrisme(g,B,H,ton){const c=arcMilieu(B.concat(H)),F=B.map((q,i)=>[q,B[(i+1)%B.length],H[(i+1)%B.length],H[i]])
F.push(H,B)
for(const f of F){let n=arcCroix(arcMoins(f[1],f[0]),arcMoins(f[2],f[0]));const m=arcMilieu(f)
if(arcFois(n,arcMoins(m,c))<0)n=n.map((v)=>-v)
const l=Math.sqrt(arcFois(n,n))
if(!l||arcFois(n,arcMoins([0,0,ARC_CAM.z],m))<=0)continue
const e=arcFois(n,ARC_SOLEIL)/l
g.poly(f.map(arcVu),ton[e>0.5?0:e>-0.12?1:2])}}const arcBoite=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]// La roue : la bande de roulement, sa bande ivoire, puis la joue tournée vers nous.
function arcRoue(g,W,r,l,x,y,br,ton){const cb=Math.cos(br),sb=Math.sin(br),cote=(e,R)=>Array.from({length:18},(z,i)=>{const a=i*TAU/18,u=Math.cos(a)*R;return arcVu(W([x+u*cb-e*sb,y+u*sb+e*cb,r+Math.sin(a)*R]))})
const o=(e)=>W([x-e*sb,y+e*cb,r]),pres=arcFois(arcMoins(o(1),o(0)),arcMoins([0,0,ARC_CAM.z],o(0)))>0?1:-1,e=pres*l/2
g.poly(lumCoque(cote(-e,r).concat(cote(e,r))),LUM.gomme)
g.poly(lumCoque(cote(-e*0.42,r*1.01).concat(cote(e*0.42,r*1.01))),LUM.ivoire)
g.poly(lumCoque(cote(e*0.44,r).concat(cote(e,r))),LUM.acierLo)
g.poly(cote(e,r),LUM.gommeLo);g.poly(cote(e*1.02,r*0.56),ton||LUM.acier);g.poly(cote(e*1.04,r*0.24),LUM.acierLo)}// L'ombre au sol, coupée net, tirée à l'opposé du soleil de l'image.
function arcOmbre(g,W,P,haut,k=0.55){const Q=[]
for(const q of P)for(const z of[0,haut]){const m=W([q[0],q[1],z]);Q.push(arcSol(m[0]-m[2]*1.5,m[1]-m[2]*0.5))}g.push();g.alpha(k);g.poly(lumCoque(Q),LUM.noir);g.pop()}// e, plus : c, b (couleurs), skin, no, u (taille du Skin en unités de l'engin), pose, dir, sans : une roue arrachée (0 à 3), feu 0 à 1.
function arcEngin(g,e){const W=arcPose(e),T=lumTons(e.c,e.b),M=LUM_PIECE,L=[],corps=[T.cl,T.c,T.lo],tri=(c)=>[lumMix(c[0],'#fff3d6',0.35),c[0],c[1]]
const met=(q,fais,avance=0)=>{const m=W(q);L.push([m[1]-avance,fais])}
const bloc=(B,z0,z1,ton,H=B,av=0)=>{const m=arcMilieu(B.map((q)=>[q[0],q[1],(z0+z1)/2]));met(m,()=>arcPrisme(g,B.map((q)=>W([q[0],q[1],z0])),H.map((q)=>W([q[0],q[1],z1])),ton),av)}
const acier=tri(M.parechocs),braise=tri(M.moteur),or=tri(M.reservoir)
for(const[i,x,y,r,l]of[[0,-8,-7.2,4.1,5],[1,-8,7.2,4.1,5],[2,7.6,-6.6,3.5,3.8],[3,7.6,6.6,3.5,3.8]])if(e.sans!==i)met([x,y,r],()=>arcRoue(g,W,r,l,x,y,i>1?e.braque||0:0),0.5)
bloc(arcBoite(-8.8,-5,1.4,10),3.4,4.6,acier);bloc(arcBoite(7,-5,1.2,10),2.8,3.8,acier)// Le fuselage : un coin, bas et pointu devant ; le capot en deux pans, le filet du Skin sur l'arête.
bloc([[-9,-3.6],[2,-3.9],[2,3.9],[-9,3.6]],1.4,5.6,corps,[[-8.6,-3],[2,-3.2],[2,3.2],[-8.6,3]])
bloc([[2,-3.9],[13.4,-1.7],[13.4,1.7],[2,3.9]],1.4,5.6,corps,[[2,-3.2],[12.6,-0.9],[12.6,0.9],[2,3.2]],0.6)
met([5,0,5.7],()=>g.poly([[2.2,-0.8,5.65],[12.4,-0.35,5.65],[12.4,0.35,5.65],[2.2,0.8,5.65]].map((q)=>arcVu(W(q))),T.b),3)
for(const c of[-1,1])bloc([[-4.6,c*3.8],[3.4,c*3.8],[5,c*5],[3.4,c*6.2],[-4.6,c*6.2]],1.6,4.4,or,undefined,0.2)
for(const c of[-1,1])bloc(arcBoite(-1.4,c*5-1.35,1.8,2.7),1.5,4.6,[LUM.ivoire,LUM.ivoire,LUM.ivoireLo],undefined,0.4)// L'étrave à deux dents, la mécanique derrière le pilote, sa prise d'air plus haute que lui ne l'est au volant.
bloc([[10.6,-7.4],[13.4,-6.6],[16.6,0],[13.4,6.6],[10.6,7.4]],0.7,2.9,acier,undefined,0.6)
bloc(arcBoite(-14.4,-3.4,5,6.8),2.4,7,braise);bloc(arcBoite(-13.6,-2,3.4,4),7,9.6,[LUM.ivoire,LUM.ivoire,LUM.ivoireLo])
for(const c of[-1,1])bloc(arcBoite(-18.6,c*3-0.9,5,1.8),3.2,5,acier)
if(e.feu)for(const c of[-1,1])met([-19,c*3,4],()=>{const A=arcVu(W([-18.6,c*3,4.1])),B=arcVu(W([-18.6-12*e.feu,c*3.4,4.6])),k=ARC_CAM.f/W([-18,0,4])[1];g.blade(A[0],A[1],B[0],B[1],LUM.braise,3*k,0);g.blade(A[0],A[1],(A[0]+B[0])/2,(A[1]+B[1])/2,LUM.ivoire,1.7*k,0)})// Le pilote, tel quel : le bord du siège, passé devant lui, cache ses pieds.
const siege=arcVu(W([-3,0,5.4])),k=ARC_CAM.f/W([-3,0,5])[1],u=e.u*k
met([-3,0,6],()=>g.skinAt(e.skin,e.no,siege[0],siege[1]-u*0.36,u,{dir:e.dir||0,t:1,...(e.pose?{pose:e.pose}:{})}),0.1)
bloc([[0.4,-3],[2.6,-3],[2.6,3],[0.4,3]],5.4,7.2,corps,[[0.2,-2.6],[1.4,-2.6],[1.4,2.6],[0.2,2.6]],1.2)
L.sort((p,q)=>q[0]-p[0])
for(const q of L)q[1]()}// ---------- Le lieu ----------
// Le milieu de la route, du fond vers nous ; ARC_L sa demi-largeur. Le virage tourne autour de la falaise, la mer est dehors.
const ARC_ROUTE=[[-150,640],[-70,430],[-6,270],[30,170],[38,112],[22,74],[-14,48],[-60,32],[-120,20]],ARC_L=21
const ARC_AXE=(()=>{const o=[],R=ARC_ROUTE,at=(i)=>R[Math.max(0,Math.min(R.length-1,i))]
for(let i=0;i<R.length-1;i++)for(let k=0;k<6;k++){const t=k/6,[a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)],f=(n)=>0.5*(2*b[n]+(c[n]-a[n])*t+(2*a[n]-5*b[n]+4*c[n]-d[n])*t*t+(3*b[n]-a[n]-3*c[n]+d[n])*t*t*t)
o.push([f(0),f(1)])}o.push(R[R.length-1])
return o.map((q,i)=>{const p=o[Math.max(0,i-1)],n=o[Math.min(o.length-1,i+1)],h=Math.atan2(n[1]-p[1],n[0]-p[0]);return[q[0],q[1],h]})})()// Le point i de l'axe (nombre à virgule), à l'écart e : positif vers la mer.
const arcRoute=(i,e,z=0)=>{const n=Math.min(ARC_AXE.length-2,Math.floor(i)),t=i-n,a=ARC_AXE[n],b=ARC_AXE[n+1],v=(k)=>a[k]+(b[k]-a[k])*t;return[v(0)-Math.sin(v(2))*e,v(1)+Math.cos(v(2))*e,z]}
const arcBande=(i0,i1,e0,e1)=>{const P=[],Q=[];for(let k=0;k<=24;k++){const i=i0+(i1-i0)*k/24;P.push(arcVu(arcRoute(i,e0)));Q.push(arcVu(arcRoute(i,e1)))}return P.concat(Q.reverse())}
const ARC_H=LUM_TABLE[9]                                    // entre « on se gêne » et le dernier tour
const ARC_ASTRE=[252,62,36]// Le ciel : le soleil bas et ses rayons, en trois tons ; la mer et son chemin de lumière.
function arcCiel(g){const[x,y,r]=ARC_ASTRE
g.rect(0,0,320,92,'#b8412a')
for(const[a,b]of[[-3.1,-2.93],[-2.74,-2.6],[-2.42,-2.24],[-2.02,-1.9],[-1.7,-1.5],[-1.28,-1.16],[-0.92,-0.72],[-0.45,-0.3]])g.poly([[x,y],[x+Math.cos(a)*330,y+Math.sin(a)*330],[x+Math.cos(b)*330,y+Math.sin(b)*330]],'#cd5230')
g.circle(x,y,r+17,'#e8702f');g.circle(x,y,r,LUM.soleil)// Deux nuages en lames : ils coupent le soleil comme sur une vieille affiche de grand prix.
for(const[cx,cy,l,h]of[[212,38,74,3],[286,27,58,2.4],[176,22,46,2]])g.poly([[cx-l/2,cy],[cx-l*0.2,cy-h],[cx+l*0.36,cy-h*0.7],[cx+l/2,cy+h*0.2],[cx+l*0.1,cy+h*0.8]],'#8f2f2e')
g.rect(0,ARC_CAM.y-0.5,320,100,ARC_H.mer);g.rect(0,ARC_CAM.y-0.5,320,5,ARC_H.mer2)
for(let i=0;i<9;i++){const l=44-i*2.6+(i%3)*9,X=x+((i*7)%5-2)*5,Y=90.5+i*3.1+i*i*0.35;g.rect(X-l/2,Y,l,0.9+i*0.16,i%2?LUM.braise:LUM.soleil)}}// La falaise : des pans debout le long de la corde, de moins en moins hauts vers le fond ; c'est elle qui porte le titre.
function arcCypres(g,x,y,h){ // deux tons, l'arête du côté du soleil ; l'ombre file vers nous, à gauche
g.push();g.alpha(0.45);g.poly([[x-h*0.13,y],[x+h*0.13,y],[x-h*0.75,y+h*0.34]],LUM.noir);g.pop()
g.poly([[x,y-h],[x+h*0.15,y-h*0.24],[x+h*0.06,y],[x-h*0.06,y],[x-h*0.15,y-h*0.24]],'#3d1a30');g.poly([[x,y-h],[x+h*0.15,y-h*0.24],[x+h*0.06,y],[x+h*0.02,y-h*0.2]],'#7d3634')}function arcCap(g){ // l'autre bout de la baie : il donne la distance, et une tribune y attend l'arrivée
g.poly([[150,88],[150,66],[172,71],[184,69],[193,76],[203,78],[211,84],[222,88]],'#7a2b2f');g.poly([[184,69],[193,76],[203,78],[211,84],[222,88],[196,88]],'#94372f')}function arcFalaise(g){const haut=[9,22,13,30,24,46,38,60,52,66,58,70,62],ton=[ARC_H.terre2,ARC_H.terre3,ARC_H.terre,ARC_H.falaise]
for(let k=0;k<12;k++){const i0=4+k*3.2,i1=i0+3.2,A=arcRoute(i0,-26),B=arcRoute(i1,-26),C=arcRoute(i1,-38,haut[k+1]+14),E=arcRoute(i0,-38,haut[k]+14),m=arcRoute((i0+i1)/2,-29,(haut[k]+haut[k+1])/3)
g.poly([A,B,C,E].map(arcVu),ton[(k*2+1)%4===1?2:1]);g.poly([A,m,E].map(arcVu),ton[k%2?0:2]);g.poly([m,C,E].map(arcVu),ton[k%2?2:0])}}// La barrière jaune et noire : elle dit qu'on tombe derrière. Couchée et brisée là où l'autre est passé.
function arcBarriere(g,i0,i1,pas){const h=4.6,h0=1,P=(u,z)=>arcVu(arcRoute(u,ARC_L+2,z)),n=24,pan=(z0,z1,c)=>{const A=[],B=[];for(let k=0;k<=n;k++){const u=i0+(i1-i0)*k/n;A.push(P(u,z0));B.push(P(u,z1))}g.poly(A.concat(B.reverse()),c)}
pan(h0,h,LUM.soleil)
for(let i=i0;i<i1-pas*0.7;i+=pas)g.poly([P(i+pas*0.1,h0),P(i+pas*0.55,h0),P(i+pas*0.85,h),P(i+pas*0.4,h)],LUM.panneau)
pan(h,h+0.7,LUM.ivoire)}function arcLieu(g){arcCiel(g);arcCap(g);g.poly(arcBande(0,54,-40,-20),ARC_H.terre3);arcFalaise(g)
for(const[x,y,h]of[[155,67,13],[160.5,69,9],[189,74,8]])arcCypres(g,x,y,h)// Le bord extérieur tombe à pic : la tranche de la falaise descend droit, en pans, jusqu'à la mer.
const T=[];for(let k=0;k<=18;k++)T.push(arcVu(arcRoute(22+k,ARC_L+6.5)))
for(let k=0;k<18;k++){const p=T[k],q=T[k+1];g.poly([p,q,[q[0]-3,q[1]+66],[p[0]-3,p[1]+66]],k%3?ARC_H.falaise:'#5e2a40')}g.poly(arcBande(12,54,ARC_L,ARC_L+6.8),ARC_H.terre2)
g.poly(arcBande(12,54,-ARC_L,ARC_L),ARC_H.route);g.poly(arcBande(12,54,-9,6),ARC_H.trace)
g.poly(arcBande(12,54,ARC_L-1.2,ARC_L),ARC_H.bord)
for(let i=17;i<46;i+=0.8)g.poly(arcBande(i,i+0.8,-ARC_L-1.6,-ARC_L+1),Math.round(i/0.8)%2?LUM.ivoire:LUM.braise)}// Une lame couchée sur la route, large au milieu, effilée aux deux bouts.
function arcFile(g,i0,i1,e,w,c){const P=[],Q=[];for(let n=0;n<=16;n++){const u=n/16,i=i0+(i1-i0)*u,l=w*Math.sin(u*Math.PI)/2;P.push(arcVu(arcRoute(i,e-l)));Q.push(arcVu(arcRoute(i,e+l)))}g.poly(P.concat(Q.reverse()),c)}// Des éclats : un quadrilatère biscornu par morceau, deux tons, jamais un rond.
function arcEclat(g,x,y,r,a,c,lo){g.poly(lumPose([[-1,-0.5],[0.7,-0.62],[1,0.4],[-0.6,0.6]],x,y+r*0.3,a,r),lo);g.poly(lumPose([[-1,-0.5],[0.7,-0.62],[1,0.4],[-0.6,0.6]],x,y,a,r),c)}function arcFume(g,x,y,r,c,k=1){g.push();g.alpha(k);g.poly(lumPose(lumRond(r,8,0.8),x,y,0.3),c);g.pop()}// ---------- Le titre : des lettres à pans coupés, penchées comme les chiffres de course ----------
// Dessiné, parce qu'agrandie la police du jeu se lit comme un afficheur. Case de 14 de haut ; un trou est relié au bord par une fente sans épaisseur.
const ARC_LETTRES={P:[9.6,[[0,0],[7.4,0],[9.6,2.2],[9.6,7.4],[7.4,9.6],[3.4,9.6],[3.4,14],[0,14],[0,3],[3.4,3],[3.4,6.7],[6.2,6.7],[6.2,3],[0,3]]],L:[8,[[0,0],[3.4,0],[3.4,10.8],[8,10.8],[8,14],[0,14]]],E:[8.4,[[0,0],[8.4,0],[8.4,3.1],[3.4,3.1],[3.4,5.5],[7.4,5.5],[7.4,8.4],[3.4,8.4],[3.4,10.9],[8.4,10.9],[8.4,14],[0,14]]],I:[3.4,[[0,0],[3.4,0],[3.4,14],[0,14]]],N:[10,[[0,14],[0,0],[3.4,0],[6.7,7.4],[6.7,0],[10,0],[10,14],[6.7,14],[3.4,6.6],[3.4,14]]],G:[10.4,[[2.4,0],[10.4,0],[10.4,3.2],[4.2,3.2],[3.4,4],[3.4,10],[4.2,10.8],[7,10.8],[7,9],[5.2,9],[5.2,6.2],[10.4,6.2],[10.4,14],[2.4,14],[0,11.6],[0,2.4]]],A:[10.4,[[0,14],[0,2.4],[2.4,0],[8,0],[10.4,2.4],[10.4,14],[7,14],[7,10.6],[3.4,10.6],[3.4,7.6],[7,7.6],[7,4],[6.2,3.2],[4.2,3.2],[3.4,4],[3.4,14]]],Z:[10.2,[[0,0],[10.2,0],[10.2,3.6],[4.4,10.8],[10.2,10.8],[10.2,14],[0,14],[0,10.4],[5.8,3.2],[0,3.2]]],}
function arcMot(g,mot,x,y,k,c,lo,e){const P=[]
for(const m of mot){const L=ARC_LETTRES[m];P.push(L[1].map((q)=>[x+q[0]*k+(14-q[1])*k*0.22,y+q[1]*k]));x+=(L[0]+1.5)*k}// Le flanc : la lettre glissée vers le bas à gauche, du côté de l'ombre, comme tout le reste de l'image.
for(const p of P)for(let i=0;i<p.length;i++){const q=p[i],n=p[(i+1)%p.length];g.poly([q,n,[n[0]-e,n[1]+e*0.55],[q[0]-e,q[1]+e*0.55]],lo)}for(const p of P)g.poly(p.map((q)=>[q[0]-e,q[1]+e*0.55]),lo)
for(const p of P)g.poly(p,c)}function arcTitre(g){for(const[y,l,w]of[[101,24,5],[111,34,7],[122,18,5]])g.poly([[40-l,y],[50,y],[50-w*0.22,y+w],[40-l-w*0.22,y+w]],y===111?LUM.braise:LUM.soleil)
arcMot(g,'PLEIN',47,60,2,LUM.ivoire,LUM.braiseLo,3)
arcMot(g,'GAZ',42,92,3.1,LUM.soleil,LUM.braiseLo,4)}// ---------- La couverture ----------
// Un requin au volant, pas un de nos personnages ronds : à trois mètres et en 120 px, une mâchoire et un aileron se reconnaissent encore, et l'adulte à
// qui l'on tend l'image n'y voit pas un jeu d'enfant (D-619). « Toi est Bobine » (U13) vaut pour une image qui explique ; ici personne n'est « toi ».
function arcCouverture(g,a){g.clear(LUM.nuit);arcLieu(g)
const nous={X:18.5,D:68,cap:Math.PI+0.5,braque:-0.35,c:'#1dd7a8',b:'',skin:'rasoir',no:0,u:16,dir:1,feu:1}
const lui={X:66,D:116,Z:14,cap:-0.3,tangue:-0.42,roule:-0.35,c:'#007fff',b:'',skin:'braisille',no:2,u:14,dir:0,sans:3,feu:0.5}
const loin={X:14,D:205,cap:-1.2,c:'#e63d33',b:'',skin:'pincor',no:4,u:15,dir:0}
arcOmbre(g,arcPose(loin),[[-14,-8],[13,-8],[13,8],[-14,8]],5);arcEngin(g,loin)
arcBarriere(g,10,22,1)// La vitesse, couchée sur la route : trois lames qui filent vers nous.
for(const[i0,i1,e,w]of[[32,45,14,2.6],[34,50,-14.5,2.2]])arcFile(g,i0,i1,e,w,ARC_H.marque)// La barrière a cédé : ses planches volent avec lui, une roue part de son côté.
for(const[x,y,r,d,c]of[[262,114,4.6,0.5,0],[287,121,4,-0.7,1],[274,122,2.8,1.4,0],[303,116,2.8,0.2,0],[251,108,2.4,-0.4,1]])arcEclat(g,x,y,r,d,c?LUM.panneau2:LUM.soleil,c?LUM.noir:LUM.soleilLo)
arcEngin(g,lui)
arcRoue(g,arcPose({X:75,D:112,Z:-1,cap:-0.55,tangue:0,roule:0.55}),3.5,3.8,0,0,0)
arcOmbre(g,arcPose(nous),[[-18,-8],[13,-8],[17,0],[13,8],[-18,8]],6)// La poussière sort des roues arrière, derrière nous et devant le vide.
const nuage=[[293,121,4],[286,124,5.5],[277,124,7],[268,125,9],[281,130,5.5],[272,133,6]]
for(const[x,y,r]of nuage)arcFume(g,x,y,r,'#a8705c');for(const[x,y,r]of nuage)arcFume(g,x+0.8,y-1.6,r*0.8,'#e3bd9a')
arcEngin(g,nous)
arcBarriere(g,29.4,42,0.8)
arcTitre(g)}// ---------- Les deux astuces : vues du dessus, avec les vrais engins de la piste ----------
// tip:0 « Dérape au virage : en relâchant, un turbo part » ; tip:1 « Garde ton objet : au gros choc, il casse avant ta pièce ». Textes à 90.
const arcCourbe=(x,y,r,a0,a1,n=30)=>Array.from({length:n+1},(z,i)=>{const a=a0+(a1-a0)*i/n;return[x+Math.cos(a)*r,y+Math.sin(a)*r]})
const arcAnneau=(g,x,y,r0,r1,a0,a1,c)=>g.poly(arcCourbe(x,y,r0,a0,a1).concat(arcCourbe(x,y,r1,a1,a0)),c)
function arcVirage(g,H){const x=160,y=236,r0=92,r1=196
g.clear(H.terre);for(let i=0;i<6;i++)g.poly([[340,-20],[340+Math.cos(2+i*0.2)*480,-20+Math.sin(2+i*0.2)*480],[340+Math.cos(2.09+i*0.2)*480,-20+Math.sin(2.09+i*0.2)*480]],H.terre2)
arcAnneau(g,x,y,r0-3,r1+3,-Math.PI,0,H.bord);arcAnneau(g,x,y,r0,r1,-Math.PI,0,H.route);arcAnneau(g,x,y,r0+34,r1-30,-Math.PI,0,H.trace)
for(let i=0;i<16;i++)arcAnneau(g,x,y,r0-5,r0+2,-2.42+i*0.106,-2.42+(i+1)*0.106,i%2?LUM.ivoire:LUM.braise)
return{x,y,au:(a,r)=>[x+Math.cos(a)*r,y+Math.sin(a)*r]}}function arcAstuce(g,n,a){const H=LUM_HEURES[1]
if(n===0){const C=arcVirage(g,H),A=C.au(-2.02,148),B=C.au(-0.86,150),pieces=['moteur','pneus','reservoir']// La gomme derrière celui qui glisse, trois chevrons, puis la flamme : on lit de gauche à droite.
for(const r of[133,158])g.path(arcCourbe(C.x,C.y,r,-2.95,-2.2,20),LUM.noir,5)
for(let i=0;i<3;i++){const h=-1.62+i*0.09,p=C.au(h,146);g.poly(lumPose([[-5,-13],[0,-13],[8,0],[0,13],[-5,13],[3,0]],p[0],p[1],h+Math.PI/2),i===2?LUM.soleil:i?LUM.soleilLo:H.marque)}for(const[d,r,k]of[[-2.38,172,8.5],[-2.45,163,7],[-2.47,175,6],[-2.54,169,4.5]]){const p=C.au(d,r);arcFume(g,p[0],p[1],k,H.bord)}denEngin(g,H,{...denPilote(0),x:A[0],y:A[1],h:-2.02+Math.PI/2+0.6,T:66,pieces,der:1,charge:2,braque:-0.4,step:1,dir:0})
denEngin(g,H,{...denPilote(0),x:B[0],y:B[1],h:-0.86+Math.PI/2,T:66,pieces,turbo:1.6,vite:1,step:1,dir:0})
return}g.clear(H.terre);g.rect(0,26,320,132,H.bord);g.rect(0,29,320,126,H.route);g.rect(0,62,320,58,H.trace)
for(const x of[22,40])g.poly(lumPose([[-6,-14],[0,-14],[9,0],[0,14],[-6,14],[3,0]],x,92),H.marque)
denEngin(g,H,{...denPilote(7),x:70,y:106,h:0.06,T:88,pieces:['parechocs','parechocs','parechocs'],vite:0.8,step:1,dir:0})
denEngin(g,H,{...denPilote(0),x:226,y:102,h:0.1,T:88,pieces:['moteur','pneus','pneus','reservoir','reservoir'],step:1,dir:0})
g.push();g.translate(150,112);g.scale(2.3);lumChoc(g,0,0,1,0.9);g.pop()// Le fût, ouvert en deux, et l'objet qu'il portait : c'est lui qui a pris le coup, les pièces n'ont pas bougé.
for(const[x,y,r,d,c]of[[127,60,11,-0.6,0],[164,56,10,2.5,0],[118,40,4.6,0.9,1],[168,34,4.4,-0.3,1],[134,20,4,1.8,1],[157,17,3.4,0.6,1]])arcEclat(g,x,y,r,d,c?LUM.violet:LUM.violetHi,c?LUM.violetLo:LUM.violet)
dobObjet(g,'boulet',145,40,27)}// ===== 90 : contrat avec le SDK et aiguillage (CONTRAT §3, §5, §10, §14) =====
// Les règles vivent dans leurs modules ; ici, l'ordre d'un pas et tous les textes de l'avant-partie et de l'aide.
// ----- État -----
// La fiche d'une place. Refaite à chaque contrat de l'aventure (52) : rien de l'essai d'avant ne doit y rester.
function jeuFiche(s,a,id){return Object.assign(conEngin(160,100,0,0),{id,pieces:[],usine:{moteur:0,pneus:0,parechocs:0,reservoir:0},obj:'',objT:0,act:'',actT:0,vole:0,repit:0,arrache:{n:0,t:0},porte:0,loin:0,bloc:0,tour:0,tourPas:0,meilleur:0,arrive:0,saute:0,menace:0,place:1,placeT:0,devine:PERSONNE,non:'',nonT:0,jx:0,jy:0,jb:0,})}function jeuInit(a){// `pl` d'abord : le validateur lit la première liste de n fiches qu'il trouve.
const s={pl:[],tours:a.variant==='tours',ensemble:a.variant==='aventure',pas:0,phase:0,scene:0,done:false,cir:{cle:a.opt.circuit||'anneau',envers:0},nt:0,corde:[],caisses:[],sol:[],chute:[],rails:[],fils:[],chocs:[],jour:[],ordre:a.players.map((p)=>p.id),arrivee:-1,minuterie:-1,saut:{tour:0,t:-1},mac:[],faits:a.players.map(finFaits),ia:a.players.map((p)=>(p.level?iaFiche():null)),tt:null,av:null,partis:a.players.map(()=>0),vedette:PERSONNE,num:0,fx:[],son:sonNeuf(),noms:a.players.map(()=>({x:0,y:0,c:0})),lec:lecInit(a),}
for(const p of a.players)s.pl.push(jeuFiche(s,a,p.id))
if(s.ensemble)aveInit(s,a)
else if(s.tours)touInit(s,a)
else batInit(s,a)
denNomsPose(s,a)
return s}// ----- Un pas -----
// Les places se lisent dans un sens un pas sur deux : personne n'agit toujours avant les autres (I15).
function jeuDirect(s,a){iaPense(s,a)
const file=s.pas%2?a.players:a.players.slice().reverse(),fige=s.ensemble&&aveFige(s)
for(const p of file){const q=s.pl[p.id],e=a.input(p)
q.jx=r2(e.x);q.jy=r2(e.y);q.jb=e.b?1:0// Sorti par une explosion : le même bouton désigne le prochain. En course, un appui un peu tôt attend l'objet (C15).
if(q.saute>0){if(a.pressed(p,'a'))batDesigne(s,a,p.id)}else if(!fige&&a.pressed(p,'a',{keep:OBJET.garde})&&((s.ensemble&&nivAccroche(s,a,p.id))||objLance(s,a,p.id)))a.used(p,'a')}if(!fige)for(const p of file){const q=s.pl[p.id];conPas(s,a,q,q.arrive>0?{x:0,y:0,b:0}:{x:q.jx,y:q.jy,b:q.jb})}if(s.ensemble)advPas(s,a)
conChocs(s,a)
for(const c of s.chocs){jeuChoc(s,a,c,c.a,c.b);jeuChoc(s,a,c,c.b,c.a)}// Arrivé ou éliminé, on roule encore, mais on n'ouvre plus la glissière sous ceux qui courent.
for(const p of file){const q=s.pl[p.id];if(q.mur>0&&!(q.dehors>0)&&!q.arrive&&!q.saute)objRail(s,a,q,q.mur)}objPas(s,a)
piePas(s,a)
if(s.ensemble){nivPas(s,a);avePas(s,a)}else batPas(s,a)}// Un choc se paie des deux côtés. Une machine ne coûte rien là où l'on nous demande de la cogner (advFrappe).
function jeuChoc(s,a,c,moi,lui){const q=corps(s,moi),m=corps(s,lui)
if(!q||!m)return
if(moi.charAt(0)==='m')advTouche(s,a,q,c.force,lui,'choc')
else if(lui.charAt(0)!=='m'||advFrappe(s,a,m,q))pieSubit(s,a,q,c.force,lui,'choc')}function jeuUpdate(s,a){s.pas++
for(const e of s.fx)e.t--
s.fx=s.fx.filter((e)=>e.t>0)
s.chocs=[]
if(s.done)return
if(s.scene>0){if(s.tours)a.endTurn(3)
ending(s,a)
sonJoue(s,a)
return}if(!s.ensemble)finPartis(s,a)
if(s.tours)touPas(s,a)
else jeuDirect(s,a)
if(!s.ensemble&&s.scene===0&&!s.done&&(over(s,a)||timeUp(a)))finish(s,a)
a.intensity(sonTension(s))
lecPas(s,a)
sonJoue(s,a)
denNomsPas(s,a)}// ----- Relais : le SDK appelle avec l'état devant, les modules ont leurs propres signatures -----
const jeuPlan=(s,a)=>cirPlan(a,a.opt.circuit,s.sol)// L'or des machines n'existe qu'en aventure, celui des caisses partout (J21).
const jeuOr=(s,a,source)=>(s.ensemble||source==='caisse'?orDe(s,a,source,0):null)
function jeuContrat(s,a,n){aveStage(s,a,n);denNomsPose(s,a)}// ----- La fiche -----
Arcadian.game({
	title: 'Plein Gaz',
	tagline: 'Arrache les pièces des autres, passe la ligne',
	genre: ['course', 'arene'],
	tags: ['voitures', 'route', 'chocs', 'derapage', 'vue-du-dessus'],
	render: 'flat',
	controls: 'stick+ab',
	cast: 'skins',
	save: true,
	grades: { max: 10 },
	account: { record: 'Meilleur contrat' },
	pace: true,
	players: { min: 2, max: 8, fair: [2, 3, 4, 5, 6, 7, 8] },
	// Secondes de jeu, à six pas sur dix : 217 s à la montre au plus à « Normale ». La Course finit d'elle-même bien avant.
	duration: 130,
	durations: { base: 115, battle: 115, tours: 240, aventure: 3600 },
	palette: { encre: '#190d1c', panneau: '#402347', ivoire: '#fff1dc', sourd: '#bda3b4', soleil: '#ffb53a', braise: '#ff6a2b', bon: '#5fe08e', danger: '#ff3d2e', lagon: '#39b8c9' },
	// NOTE 2026-12-29 (D-616) : aucun trait autour des choses, ni ici ni dans les dessins ; la lumière et l'ombre font les formes.
	theme: {
		trait: false, font: { title: 'signal', text: 'systeme' }, lettering: 'technical', radius: 1, border: 0, sides: ['soleil', 'lagon'],
		colors: { bg: 'encre', panel: 'panneau', ink: 'ivoire', muted: 'sourd', accent: 'soleil', accent2: 'braise', good: 'bon', bad: 'danger' },
	},
	art: {
		keys: [
			'cover', 'mode:battle', 'mode:tours', 'mode:aventure', 'tip:0', 'tip:1', 'opt:circuit', 'opt:circuit=anneau', 'opt:circuit=tremplin', 'opt:circuit=epingles', 'opt:circuit=digue',
			'opt:circuit=carriere', 'opt:route', 'opt:route=intacte', 'opt:route=use', 'opt:route=ruine', 'opt:caisses', 'opt:caisses=rares', 'opt:caisses=normal', 'opt:caisses=beaucoup',
			'opt:pieces', 'opt:pieces=moteur', 'opt:pieces=pneus', 'opt:pieces=parechocs', 'opt:pieces=reservoir', 'opt:objets', 'opt:objets=huile', 'opt:objets=grappin', 'opt:objets=mine',
			'opt:objets=boulet', 'opt:objets=nitro', 'opt:objets=verins', 'opt:duree', 'opt:duree=courte', 'opt:duree=normale', 'opt:duree=longue', 'opt:contact', 'opt:contact=traverse',
			'opt:contact=pousse', 'opt:contact=percute', 'opt:casse', 'opt:casse=rien', 'opt:casse=une', 'opt:casse=deux', 'opt:dernier', 'opt:dernier=continue', 'opt:dernier=saute',
			'opt:moteur', 'opt:moteur=0', 'opt:moteur=1', 'opt:moteur=2', 'opt:moteur=3', 'opt:pneus', 'opt:pneus=0', 'opt:pneus=1', 'opt:pneus=2', 'opt:pneus=3', 'opt:parechocs',
			'opt:parechocs=0', 'opt:parechocs=1', 'opt:parechocs=2', 'opt:parechocs=3', 'opt:reservoir', 'opt:reservoir=0', 'opt:reservoir=1', 'opt:reservoir=2', 'opt:reservoir=3', 'opt:chrono',
			'opt:chrono=4', 'opt:chrono=8', 'opt:chrono=12', 'opt:chrono=16', 'opt:chrono=20', 'opt:chrono=24', 'opt:chrono=28', 'opt:contrat', 'opt:contrat=1', 'opt:contrat=2', 'opt:contrat=3',
			'opt:contrat=4', 'opt:contrat=5', 'opt:contrat=6', 'opt:contrat=7', 'opt:contrat=8', 'opt:contrat=9', 'opt:contrat=10', 'opt:contrat=11', 'opt:contrat=12', 'opt:contrat=13',
			'opt:contrat=14', 'opt:contrat=15', 'opt:contrat=16', 'opt:contrat=17', 'opt:contrat=18', 'opt:contrat=19', 'opt:contrat=20', 'opt:contrat=21', 'opt:contrat=22', 'opt:contrat=23',
			'opt:contrat=24', 'opt:difficulte', 'opt:difficulte=facile', 'opt:difficulte=normale', 'opt:difficulte=dure', 'opt:difficulte=terrible', 'item:moteur', 'item:pneus', 'item:parechocs',
			'item:reservoir', 'item:huile', 'item:grappin', 'item:mine', 'item:boulet', 'item:nitro', 'item:verins', 'item:caisse', 'item:malle', 'item:trou', 'item:eau', 'item:saut',
			'item:derapage', 'item:raccourci', 'item:aspiration', 'item:glissiere', 'item:horloge', 'item:colis', 'item:balise', 'item:mur', 'item:epave', 'item:camion', 'item:plaque',
			'item:vigile', 'item:depanneuse', 'item:belier', 'item:herse', 'item:guetteur', 'item:citerne', 'item:verrou', 'item:chasseur', 'signe:huissier', 'signe:broyeuse', 'signe:lame',
			'signe:collecteur', 'signe:place', 'signe:tour', 'signe:dernier', 'signe:arrivee', 'signe:ferme', 'signe:explose', 'signe:trace', 'signe:fini', 'signe:essai', 'signe:elan',
		],
		draw: artDessine,
	},
	gold: {
		// Les mêmes nombres que OR (00), écrits en toutes lettres : le SDK les montre avant la partie (J21).
		sources: [
			{ id: 'caisse', name: 'Caisse', p: 0.1, art: 'item:caisse', group: 'Caisses' },
			{ id: 'blindee', name: 'Blindée', p: 0.24, art: 'item:caisse', group: 'Caisses' },
			{ id: 'coffre', name: 'Coffre', p: 0.4, art: 'item:caisse', group: 'Caisses' },
			{ id: 'vigile', name: 'Légères', p: 0.1, art: 'item:vigile', group: 'Machines' },
			{ id: 'depanneuse', name: 'Moyennes', p: 0.13, art: 'item:depanneuse', group: 'Machines' },
			{ id: 'belier', name: 'Lourdes', p: 0.16, art: 'item:belier', group: 'Machines' },
			{ id: 'boss', name: 'Boss', p: 0.2, art: 'signe:huissier', group: 'Machines' },
		],
		draw: jeuOr,
	},
	// En aventure, chaque caisse porte son contenu dessiné et rien ne s'y règle : pas de chances à lire (F48).
	odds: { by: ['caisses', 'pieces', 'objets'], of: pieOdds, draw: pieTire },
	stats: {
		moteur: { label: 'Moteur', picto: 'opt:moteur' }, pneus: { label: 'Pneus', picto: 'opt:pneus' },
		parechocs: { label: 'Pare-chocs', picto: 'opt:parechocs' }, reservoir: { label: 'Réservoir', picto: 'opt:reservoir' },
	},
	pages: ['terrain', 'reglages', 'mort', 'depart'],
	variants: {
		battle: {
			label: 'Course', tagline: 'Un virage de trop, et tout bascule',
			players: { min: 2, max: 8, fair: [2, 3, 4, 5, 6, 7, 8] }, sides: { sizes: [2, 3, 4] }, bets: { min: 0, max: 100000, default: 10 },
			terrain: { layout: 'circuit', parts: ['route', 'caisses', 'pieces', 'objets'], plan: jeuPlan, legend: {
				r: ['route', '#3a2a40', 'sol'], d: ['depart', '#ffe7c2', 'sol'], c: ['caisse', '#ffb53a', 'rond'], s: ['saut', '#d9d3da', 'sol'], x: ['raccourci', '#c2571f', 'sol'],
				e: ['eau', '#15525f', 'sol'], t: ['trou', '#120b16', 'rond'], b: ['mur', '#7d6d86', 'bloc'], '.': ['mur', '#9c4a32', 'sol'],
			} },
		},
		tours: {
			label: 'Au tracé', tagline: 'Trace ton coup, tout roule ensemble',
			mode: 'mixed', turn: { seconds: 12, option: 'chrono' }, duration: 1500,
			players: { min: 2, max: 8, fair: [2, 3, 4, 5, 6, 7, 8] }, sides: { sizes: [2, 3, 4] }, bets: { min: 0, max: 100000, default: 10 },
			terrain: { layout: 'circuit', parts: ['route', 'caisses', 'pieces', 'objets'], plan: jeuPlan, legend: {
				r: ['route', '#3a2a40', 'sol'], d: ['depart', '#ffe7c2', 'sol'], c: ['caisse', '#ffb53a', 'rond'], s: ['saut', '#d9d3da', 'sol'], x: ['raccourci', '#c2571f', 'sol'],
				e: ['eau', '#15525f', 'sol'], t: ['trou', '#120b16', 'rond'], b: ['mur', '#7d6d86', 'bloc'], '.': ['mur', '#9c4a32', 'sol'],
			} },
			howto: {
				aim: 'Finis la course devant les autres',
				pad: { stick: "Choisir l'arrivée", a: "Armer l'objet", b: 'Finir' },
				// L'image d'une astuce suit son rang, la même dans les trois modes : le dérapage d'abord, l'objet qui casse à la place d'une pièce ensuite.
				tips: ['Freine tôt : ton élan change de deux cases par coup', 'Garde un objet : il casse avant ta pièce'],
				// Les mêmes choses, dites en cases et en coups (M15). Pas d'aspiration : elle n'existe qu'en direct.
				items: [
					{ art: 'item:caisse', kind: 'tresor', name: 'Caisse', says: 'Carrée : une pièce. Ronde : un objet' },
					{ art: 'item:malle', kind: 'tresor', name: 'Pièce tombée', says: 'Au premier qui passe. Reste deux coups' },
					{ art: 'item:moteur', kind: 'bonus', group: "Pièces d'engin", name: 'Moteur', says: "Une case d'élan en plus" },
					{ art: 'item:pneus', kind: 'bonus', name: 'Pneus', says: 'Deux arrivées de plus sur les côtés' },
					{ art: 'item:parechocs', kind: 'bonus', name: 'Pare-chocs', says: 'Encaisse des chocs plus forts' },
					{ art: 'item:reservoir', kind: 'bonus', name: 'Réservoir', says: 'Le turbo dure un coup de plus' },
					{ art: 'item:huile', kind: 'sort', group: 'Objets', name: 'Huile', says: 'Qui roule dedans glisse' },
					{ art: 'item:grappin', kind: 'sort', name: 'Grappin', says: 'Freine celui de devant' },
					{ art: 'item:mine', kind: 'sort', name: 'Mine', says: 'Explose sous qui roule dessus, ton équipe aussi' },
					{ art: 'item:boulet', kind: 'sort', name: 'Boulet', says: 'Tourne autour de toi et cogne' },
					{ art: 'item:nitro', kind: 'sort', name: 'Nitro', says: 'Fonce droit devant' },
					{ art: 'item:verins', kind: 'sort', name: 'Vérins', says: 'Saute. Écrase à la retombée' },
					{ art: 'item:derapage', kind: 'role', group: 'Conduite', name: 'Dérapage', says: 'Deux cases de travers : un turbo au coup suivant' },
					{ art: 'item:raccourci', kind: 'sol', group: 'La route', name: 'Raccourci', says: 'Plus court, mais très étroit' },
					{ art: 'item:saut', kind: 'sol', name: 'Saut', says: 'Prends-le vite, sinon tu tombes' },
					{ art: 'item:trou', kind: 'sol', name: 'Trou', says: 'Te ralentit. Coupe le dérapage' },
					{ art: 'item:glissiere', kind: 'sol', name: 'Glissière', says: 'Cède aux gros chocs' },
					{ art: 'item:eau', kind: 'sol', name: 'Eau', says: "Tu tombes, et repars à l'arrêt" },
				],
			},
		},
		aventure: {
			label: 'Aventure', tagline: 'Un contrat, une horloge, une équipe',
			format: 'adventure', goal: 'coop', stages: 24, duration: 3600, players: { min: 1, max: 8 },
			terrain: { parts: ['contrat'], plan: nivPlan, legend: {
				r: ['route', '#3a2a40', 'sol'], d: ['depart', '#ffe7c2', 'sol'], c: ['caisse', '#ffb53a', 'rond'], s: ['saut', '#d9d3da', 'sol'], x: ['raccourci', '#c2571f', 'sol'],
				e: ['eau', '#15525f', 'sol'], b: ['mur', '#7d6d86', 'bloc'], '.': ['mur', '#9c4a32', 'sol'],
			} },
			howto: {
				aim: 'Remplissez le contrat avant zéro',
				tips: ['Tiens Déraper au virage, puis lâche : un turbo part', 'Regarde qui arrive : chaque machine a son point faible'],
				// Z69 : chaque contrat fixe ses pièces et ses objets, rien ne s'y coche ; l'aide les nomme quand même, on les ramasse ici aussi.
				items: [
					{ art: 'item:horloge', kind: 'sol', name: 'Horloge', says: 'Pour tous. Un coup reçu : 4 s de moins' },
					{ art: 'item:moteur', kind: 'bonus', group: "Pièces d'engin", name: 'Moteur, réservoir', says: 'Plus de vitesse, des turbos plus longs' },
					{ art: 'item:pneus', kind: 'bonus', name: 'Pneus, pare-chocs', says: 'Virages plus serrés, chocs mieux encaissés' },
					{ art: 'item:caisse', kind: 'tresor', name: 'Caisse', says: 'Carrée : une pièce. Ronde : un objet' },
					{ art: 'item:huile', kind: 'sort', group: 'Objets', name: 'Huile', says: 'Fait glisser la machine derrière toi' },
					{ art: 'item:grappin', kind: 'sort', name: 'Grappin', says: 'Freine une machine, tire un engin' },
					{ art: 'item:mine', kind: 'sort', name: 'Mine', says: 'Explose sous qui roule dessus' },
					{ art: 'item:boulet', kind: 'sort', name: 'Boulet', says: 'Tourne autour de toi et cogne' },
					{ art: 'item:nitro', kind: 'sort', name: 'Nitro', says: 'Fonce droit devant' },
					{ art: 'item:verins', kind: 'sort', name: 'Vérins', says: 'Saute. Écrase à la retombée' },
					{ art: 'item:colis', kind: 'sol', group: 'Contrats', name: 'Colis', says: 'Prends-le, dépose-le au quai' },
					{ art: 'item:balise', kind: 'sol', name: 'Balise', says: 'Dérape en la frôlant' },
					{ art: 'item:mur', kind: 'sol', name: 'Mur', says: "Prends de l'élan, puis cogne" },
					{ art: 'item:epave', kind: 'sol', name: 'Épave', says: 'Pousse-la hors de la route' },
					{ art: 'item:camion', kind: 'sol', name: 'Camion', says: 'Dégagez la route devant lui' },
					{ art: 'item:plaque', kind: 'sol', name: 'Plaque', says: 'Reste dessus : la porte est ouverte' },
					{ art: 'item:vigile', kind: 'malus', group: 'La Régie', name: 'Vigile', says: 'Cogne-le de côté' },
					{ art: 'item:depanneuse', kind: 'malus', name: 'Dépanneuse', says: 'Sors de la ligne, ou dérape' },
					{ art: 'item:belier', kind: 'malus', name: 'Bélier', says: 'Écarte-toi, puis cogne' },
					{ art: 'item:herse', kind: 'malus', name: 'Herse', says: 'Cogne-la, évite ses pointes' },
					{ art: 'item:guetteur', kind: 'malus', name: 'Guetteur', says: 'Sors du rond, cogne-le au sol' },
					{ art: 'item:citerne', kind: 'malus', name: 'Citerne', says: 'Cogne, puis éloigne-toi' },
					{ art: 'item:verrou', kind: 'malus', name: 'Verrou', says: 'Un devant, un derrière' },
					{ art: 'item:chasseur', kind: 'malus', name: 'Chasseur', says: 'Garde la corde' },
				],
			},
		},
	},
	options: {
		circuit: {
			type: 'choice', choices: ['anneau', 'tremplin', 'epingles', 'digue', 'carriere'], default: 'anneau', page: 'terrain', modes: ['battle', 'tours'],
			label: 'Circuit', hint: 'La route à suivre',
			labels: { anneau: 'Anneau', tremplin: 'Tremplin', epingles: 'Épingles', digue: 'Digue', carriere: 'Carrière' },
			hints: { anneau: 'Large et rapide, pour commencer', tremplin: 'Un saut au-dessus de la route', epingles: 'Des virages serrés, presque sans répit', digue: "De l'eau presque tout du long", carriere: 'Large, avec des rocs au milieu' },
		},
		// Trous et glissière vont ensemble : une route s'abîme en entier ou pas du tout.
		route: {
			type: 'choice', choices: ['intacte', 'use', 'ruine'], default: 'use', page: 'terrain', modes: ['battle', 'tours'],
			label: 'Route', hint: 'Les trous et la glissière',
			labels: { intacte: 'Intacte', use: "S'abîme", ruine: 'Défoncée' },
			hints: { intacte: 'Ni trou, ni glissière qui cède', use: 'Mines et gros chocs la creusent', ruine: 'Des trous dès le départ' },
		},
		caisses: {
			type: 'choice', choices: ['rares', 'normal', 'beaucoup'], default: 'normal', page: 'terrain', modes: ['battle', 'tours'],
			label: 'Caisses', hint: 'Combien par rangée',
			labels: { rares: 'Peu', normal: 'Normal', beaucoup: 'Beaucoup' },
			hints: { rares: 'Deux par rangée', normal: 'Trois par rangée', beaucoup: 'Quatre par rangée' },
		},
		pieces: {
			type: 'set', choices: ['moteur', 'pneus', 'parechocs', 'reservoir'], default: ['moteur', 'pneus', 'parechocs', 'reservoir'], min: 2, page: 'terrain', modes: ['battle', 'tours'],
			label: "Pièces d'engin", hint: 'Ce que donnent les caisses',
			labels: { moteur: 'Moteur', pneus: 'Pneus', parechocs: 'Pare-chocs', reservoir: 'Réservoir' },
			hints: { moteur: 'Plus vite en ligne droite', pneus: 'Tourne plus serré, glisse moins', parechocs: 'Encaisse des chocs plus forts', reservoir: 'Turbos et Nitro plus longs' },
		},
		objets: {
			type: 'set', choices: ['huile', 'grappin', 'mine', 'boulet', 'nitro', 'verins'], default: ['huile', 'grappin', 'mine', 'boulet', 'nitro', 'verins'], min: 0, page: 'terrain', modes: ['battle', 'tours'],
			label: 'Objets', hint: 'Quatre au plus par partie',
			labels: { huile: 'Huile', grappin: 'Grappin', mine: 'Mine', boulet: 'Boulet', nitro: 'Nitro', verins: 'Vérins' },
			hints: { huile: 'Fait glisser celui qui suit', grappin: 'Freine celui de devant', mine: 'Explose sous qui roule dessus', boulet: 'Cogne tout autour de toi', nitro: 'Fonce droit devant', verins: 'Saute par-dessus les autres' },
		},
		contrat: {
			type: 'range', min: 1, max: 24, default: 1, stage: true, marks: { boss: [6, 12, 18, 24] }, page: 'terrain', modes: ['aventure'],
			label: 'Contrat', hint: "Où commence l'aventure",
		},
		duree: {
			type: 'choice', choices: ['courte', 'normale', 'longue'], default: 'normale', page: 'reglages', modes: ['battle', 'tours'],
			label: 'Longueur', hint: 'Le nombre de tours de piste',
			labels: { courte: 'Courte', normale: 'Normale', longue: 'Longue' },
			hints: { courte: 'Vite réglée', normale: 'Le temps de se monter', longue: 'Le temps de tout reperdre' },
			// M17 : tours de piste, pas de table. Un, deux ou trois au tracé (batTours).
		},
		contact: {
			type: 'choice', choices: ['traverse', 'pousse', 'percute'], default: 'pousse', page: 'reglages', modes: ['battle', 'tours'],
			label: 'Contact', hint: 'Ce que fait un choc',
			labels: { traverse: 'On se traverse', pousse: 'On se pousse', percute: 'Ça cogne' },
			hints: { traverse: 'Seuls les objets te touchent', pousse: 'Seul un gros choc coûte', percute: 'Un petit choc coûte déjà' },
		},
		// J14 : une attente se dit en secondes ; un mot ne dirait pas combien de temps on a.
		chrono: {
			type: 'range', min: 4, max: 28, step: 4, default: 12, page: 'reglages', modes: ['tours'],
			label: 'Chrono', hint: 'Le temps pour choisir',
			labels: { 4: '4 secondes', 8: '8 secondes', 12: '12 secondes', 16: '16 secondes', 20: '20 secondes', 24: '24 secondes', 28: '28 secondes' },
		},
		difficulte: {
			type: 'choice', choices: ['facile', 'normale', 'dure', 'terrible'], default: 'normale', page: 'reglages', modes: ['aventure'],
			label: 'Difficulté', hint: 'Le temps et les machines',
			labels: { facile: 'Facile', normale: 'Normale', dure: 'Dure', terrible: 'Très dure' },
			hints: { facile: 'Plus de temps, moins de machines', normale: 'Le compte est juste', dure: 'Moins de temps, machines plus vives', terrible: 'Peu de temps, plus de machines' },
		},
		casse: {
			type: 'choice', choices: ['rien', 'une', 'deux'], default: 'une', page: 'mort', modes: ['battle', 'tours'],
			label: 'Gros choc', hint: "Ce qui tombe de l'engin",
			labels: { rien: 'Rien', une: 'Une pièce', deux: 'Deux pièces' },
			hints: { rien: 'Aucune pièce ne tombe', une: 'La dernière posée', deux: 'Les deux dernières posées' },
		},
		dernier: {
			type: 'choice', choices: ['continue', 'saute'], default: 'continue', from: { saute: 3 }, page: 'mort', modes: ['battle'],
			label: 'Le dernier', hint: "Ce qui l'attend à chaque tour",
			labels: { continue: 'Continue', saute: 'Explose' },
			hints: { continue: 'Personne ne sort en route', saute: 'Le seul qui reste gagne' },
		},
		/*
			* Rien de tout cela en aventure : ses 24 contrats sont chiffrés pour des engins égaux, et le record compte les contrats remplis.
			* Une montée d'usine compte comme une pièce, mais ne tombe pas ; à zéro partout, tout se joue sur la route.
			*/
		moteur: {
			type: 'range', min: 0, max: 3, default: 0, stat: 'moteur', page: 'depart', modes: ['battle', 'tours'],
			label: 'Moteur', hint: "Montée d'usine : ne tombe pas",
			labels: { 0: "D'origine", 1: '1 cran', 2: '2 crans', 3: '3 crans' },
		},
		pneus: {
			type: 'range', min: 0, max: 3, default: 0, stat: 'pneus', page: 'depart', modes: ['battle', 'tours'],
			label: 'Pneus', hint: "Montée d'usine : ne tombe pas",
			labels: { 0: "D'origine", 1: '1 cran', 2: '2 crans', 3: '3 crans' },
		},
		parechocs: {
			type: 'range', min: 0, max: 3, default: 0, stat: 'parechocs', page: 'depart', modes: ['battle', 'tours'],
			label: 'Pare-chocs', hint: "Montée d'usine : ne tombe pas",
			labels: { 0: "D'origine", 1: '1 cran', 2: '2 crans', 3: '3 crans' },
		},
		reservoir: {
			type: 'range', min: 0, max: 3, default: 0, stat: 'reservoir', page: 'depart', modes: ['battle', 'tours'],
			label: 'Réservoir', hint: "Montée d'usine : ne tombe pas",
			labels: { 0: "D'origine", 1: '1 cran', 2: '2 crans', 3: '3 crans' },
		},
	},
	sound:
{
	recipes: {
		blip: [['noise', 7000, 2600, 0, 0.03, 0.8], ['tone', 'triangle', 1174.66, 1108, 0, 0.045, 0.9], ['tone', 'sine', 2093, 1990, 0, 0.03, 0.4]],
		power: [['tone', 'triangle', 98, 293.66, 0, 1.1, 0.8], ['tone', 'triangle', 104, 311, 0, 1.1, 0.6], ['tone', 'triangle', 196, 587.33, 0.05, 0.95, 0.45], ['noise', 900, 4200, 0, 0.9, 0.5], ['noise', 9000, 1200, 0, 0.12, 0.7], ['tone', 'triangle', 110, 45, 0, 0.3, 0.9], ['tone', 'triangle', 329.63, 329.63, 0, 0.9, 0.4]],
		derap1: [['tone', 'triangle', 740, 622, 0, 0.2, 0.3], ['tone', 'triangle', 790, 659, 0.01, 0.2, 0.25], ['noise', 3600, 1500, 0, 0.24, 0.35]],
		derap2: [['tone', 'triangle', 680, 587, 0, 0.23, 0.3], ['tone', 'triangle', 727, 622, 0.01, 0.23, 0.25], ['noise', 3300, 1400, 0, 0.26, 0.35]],
		derap3: [['tone', 'triangle', 806, 659, 0, 0.17, 0.3], ['tone', 'triangle', 858, 698, 0.01, 0.17, 0.25], ['noise', 3900, 1600, 0, 0.21, 0.35]],
		relance: [['tone', 'triangle', 196, 440, 0, 0.36, 0.6], ['tone', 'triangle', 207, 466, 0, 0.36, 0.45], ['noise', 700, 2800, 0, 0.3, 0.4], ['noise', 6000, 2400, 0.02, 0.04, 0.4]],
		saut: [['noise', 1100, 220, 0, 0.12, 0.6], ['tone', 'triangle', 140, 70, 0, 0.12, 0.6], ['tone', 'sine', 520, 480, 0.03, 0.05, 0.2]],
		choc1: [['noise', 2600, 380, 0, 0.09, 0.7], ['tone', 'triangle', 185, 92, 0, 0.1, 0.65], ['tone', 'sine', 610, 570, 0, 0.09, 0.3], ['tone', 'sine', 897, 850, 0, 0.06, 0.2]],
		choc2: [['noise', 2300, 340, 0, 0.1, 0.7], ['tone', 'triangle', 165, 82, 0, 0.11, 0.65], ['tone', 'sine', 545, 510, 0, 0.1, 0.3], ['tone', 'sine', 801, 760, 0, 0.06, 0.2]],
		choc3: [['noise', 3000, 420, 0, 0.08, 0.7], ['tone', 'triangle', 208, 104, 0, 0.09, 0.65], ['tone', 'sine', 684, 640, 0, 0.08, 0.3], ['tone', 'sine', 1005, 950, 0, 0.05, 0.2]],
		hit: [['noise', 1800, 260, 0, 0.14, 0.8], ['tone', 'triangle', 392, 220, 0, 0.16, 0.8], ['tone', 'triangle', 370, 208, 0.15, 0.18, 0.75], ['tone', 'triangle', 349, 98, 0.32, 0.34, 0.8], ['noise', 2600, 700, 0.3, 0.3, 0.35]],
		perd: [['noise', 5000, 900, 0, 0.05, 0.8], ['tone', 'sine', 784, 740, 0, 0.12, 0.6], ['tone', 'sine', 1152, 1090, 0, 0.09, 0.4], ['tone', 'sine', 587, 550, 0.17, 0.13, 0.6], ['noise', 4000, 800, 0.17, 0.04, 0.6], ['tone', 'sine', 440, 400, 0.31, 0.24, 0.65], ['tone', 'triangle', 196, 98, 0.31, 0.3, 0.7], ['noise', 3000, 500, 0.31, 0.09, 0.6]],
		eau: [['noise', 700, 3400, 0, 0.1, 0.7], ['noise', 3400, 260, 0.08, 0.6, 0.85], ['tone', 'triangle', 196, 60, 0.05, 0.4, 0.8], ['tone', 'sine', 330, 160, 0.34, 0.12, 0.45], ['tone', 'sine', 262, 130, 0.5, 0.14, 0.4]],
		revient: [['noise', 500, 2000, 0, 0.16, 0.35], ['tone', 'triangle', 196, 196, 0.12, 0.09, 0.5], ['tone', 'triangle', 293.66, 293.66, 0.2, 0.16, 0.5]],
		caisse: [['noise', 4200, 500, 0, 0.08, 0.7], ['tone', 'triangle', 330, 150, 0, 0.07, 0.6], ['noise', 2600, 400, 0.07, 0.12, 0.5], ['tone', 'triangle', 247, 120, 0.07, 0.06, 0.4]],
		piece: [['noise', 6500, 2600, 0, 0.022, 0.6], ['noise', 6500, 2600, 0.04, 0.022, 0.6], ['noise', 7000, 2800, 0.08, 0.022, 0.6], ['noise', 7500, 3000, 0.12, 0.022, 0.65], ['tone', 'triangle', 196, 293.66, 0, 0.17, 0.5], ['tone', 'triangle', 392, 392, 0.17, 0.3, 0.6], ['tone', 'triangle', 587.33, 587.33, 0.17, 0.26, 0.45], ['noise', 3000, 600, 0.17, 0.05, 0.6]],
		coin: [['noise', 8000, 4000, 0, 0.012, 0.35], ['tone', 'sine', 1318.51, 1318.51, 0, 0.05, 0.4], ['tone', 'sine', 1975.53, 1975.53, 0.045, 0.14, 0.4]],
		huile: [['noise', 900, 320, 0, 0.14, 0.6], ['tone', 'sine', 260, 150, 0, 0.12, 0.6], ['tone', 'sine', 220, 120, 0.12, 0.13, 0.55], ['noise', 1200, 260, 0.14, 0.3, 0.5]],
		mine: [['noise', 6000, 1800, 0, 0.03, 0.7], ['tone', 'triangle', 246.94, 220, 0, 0.06, 0.6], ['noise', 7500, 2400, 0.16, 0.03, 0.8], ['tone', 'sine', 987.77, 987.77, 0.16, 0.16, 0.6], ['tone', 'triangle', 164.81, 150, 0.16, 0.08, 0.6]],
		boom: [['noise', 2400, 70, 0, 0.8, 0.95], ['tone', 'triangle', 130, 38, 0, 0.55, 0.95], ['noise', 10000, 1500, 0, 0.06, 0.8], ['tone', 'sine', 610, 540, 0.12, 0.2, 0.25], ['noise', 3600, 600, 0.3, 0.12, 0.35], ['noise', 3000, 500, 0.5, 0.1, 0.3]],
		grappin: [['noise', 5000, 1500, 0, 0.05, 0.7], ['tone', 'triangle', 392, 880, 0, 0.2, 0.5], ['noise', 3000, 7000, 0.03, 0.2, 0.45], ['noise', 6000, 5000, 0.09, 0.015, 0.4], ['noise', 6000, 5000, 0.14, 0.015, 0.4], ['noise', 6000, 5000, 0.18, 0.015, 0.4]],
		accroche: [['noise', 5500, 1200, 0, 0.05, 0.9], ['tone', 'sine', 784, 760, 0, 0.16, 0.7], ['tone', 'sine', 1152, 1110, 0, 0.1, 0.45], ['tone', 'triangle', 392, 196, 0.08, 0.5, 0.7], ['tone', 'triangle', 415, 208, 0.08, 0.5, 0.55], ['noise', 1400, 500, 0.1, 0.4, 0.4]],
		nitro: [['noise', 1200, 9000, 0, 0.14, 0.6], ['noise', 6000, 900, 0.12, 0.6, 0.65], ['tone', 'triangle', 196, 587.33, 0, 0.3, 0.7], ['tone', 'triangle', 207, 622, 0, 0.3, 0.5], ['tone', 'triangle', 587.33, 392, 0.3, 0.4, 0.45]],
		boulet: [['noise', 5000, 2000, 0, 0.03, 0.6], ['noise', 5000, 2000, 0.07, 0.03, 0.6], ['noise', 5200, 2000, 0.13, 0.03, 0.6], ['noise', 5400, 2000, 0.18, 0.03, 0.6], ['tone', 'triangle', 110, 164.81, 0.2, 0.45, 0.85], ['noise', 400, 1500, 0.2, 0.22, 0.6], ['noise', 1500, 350, 0.42, 0.24, 0.6]],
		verins: [['noise', 5500, 1200, 0, 0.09, 0.7], ['tone', 'triangle', 98, 330, 0.04, 0.26, 0.7], ['noise', 1200, 5200, 0.1, 0.3, 0.45]],
		pare: [['noise', 4500, 1800, 0, 0.03, 0.6], ['tone', 'triangle', 392, 392, 0, 0.09, 0.6], ['tone', 'sine', 1174.66, 1174.66, 0.03, 0.3, 0.55], ['tone', 'sine', 1725, 1715, 0.03, 0.18, 0.3]],
		tete: [['noise', 5000, 1800, 0, 0.03, 0.4], ['tone', 'triangle', 392, 392, 0, 0.08, 0.55], ['tone', 'triangle', 587.33, 587.33, 0.08, 0.08, 0.55], ['tone', 'triangle', 784, 784, 0.16, 0.26, 0.55]],
		tour: [['tone', 'sine', 880, 878, 0, 0.6, 0.6], ['tone', 'sine', 1786, 1780, 0, 0.35, 0.3], ['tone', 'sine', 2640, 2630, 0, 0.18, 0.2], ['noise', 6000, 2500, 0, 0.02, 0.5]],
		dernier: [['tone', 'sine', 880, 878, 0, 0.3, 0.9], ['tone', 'sine', 1786, 1780, 0, 0.25, 0.5], ['tone', 'sine', 880, 878, 0.24, 0.3, 0.9], ['tone', 'sine', 1786, 1780, 0.24, 0.25, 0.5], ['tone', 'sine', 880, 878, 0.48, 1.3, 1], ['tone', 'sine', 1786, 1780, 0.48, 0.8, 0.55], ['tone', 'triangle', 440, 440, 0.48, 1.1, 0.6], ['noise', 7000, 2500, 0.48, 0.04, 0.8]],
		menace: [['tone', 'triangle', 164.81, 164.81, 0, 0.16, 1], ['tone', 'triangle', 174.61, 174.61, 0, 0.16, 0.9], ['tone', 'triangle', 164.81, 164.81, 0.3, 0.14, 1], ['tone', 'triangle', 174.61, 174.61, 0.3, 0.14, 0.9], ['tone', 'triangle', 329.63, 659.26, 0.52, 0.42, 0.9], ['tone', 'triangle', 349.23, 698.46, 0.52, 0.42, 0.75], ['noise', 700, 5000, 0.52, 0.4, 0.5]],
		elimine: [['noise', 11000, 2000, 0, 0.08, 1], ['noise', 3200, 60, 0.02, 1.5, 1], ['tone', 'triangle', 150, 36, 0, 0.9, 1], ['tone', 'triangle', 392, 98, 0.05, 0.6, 0.6], ['tone', 'sine', 610, 520, 0.35, 0.3, 0.4], ['noise', 4000, 600, 0.55, 0.14, 0.45], ['tone', 'sine', 455, 410, 0.8, 0.3, 0.35], ['noise', 3000, 400, 0.85, 0.16, 0.35]],
		compte: [['noise', 8000, 3000, 0, 0.03, 0.9], ['tone', 'triangle', 493.88, 480, 0, 0.09, 1], ['tone', 'triangle', 246.94, 235, 0, 0.16, 0.9], ['tone', 'sine', 1480, 1440, 0, 0.05, 0.5]],
		arrivee: [['noise', 2500, 6500, 0, 0.16, 0.4], ['tone', 'triangle', 392, 392, 0.02, 0.1, 0.6], ['tone', 'triangle', 392, 392, 0.13, 0.1, 0.6], ['tone', 'triangle', 784, 784, 0.24, 0.45, 0.55], ['tone', 'triangle', 587.33, 587.33, 0.24, 0.45, 0.45]],
		trace: [['noise', 3000, 1600, 0, 0.1, 0.6], ['noise', 3400, 1700, 0.13, 0.12, 0.6], ['tone', 'triangle', 329.63, 329.63, 0, 0.12, 0.9], ['tone', 'triangle', 493.88, 493.88, 0.13, 0.55, 0.95], ['tone', 'triangle', 246.94, 246.94, 0.13, 0.5, 0.7], ['tone', 'sine', 987.77, 987.77, 0.13, 0.3, 0.45]],
		feu: [['noise', 9000, 1500, 0, 0.06, 0.8], ['tone', 'triangle', 110, 220, 0, 0.5, 0.8], ['tone', 'triangle', 117, 233, 0, 0.5, 0.6], ['tone', 'triangle', 329.63, 440, 0, 0.35, 0.5], ['noise', 800, 3200, 0, 0.45, 0.5]],
		refus: [['tone', 'triangle', 196, 185, 0, 0.08, 0.8], ['tone', 'triangle', 208, 196, 0, 0.08, 0.6], ['noise', 900, 350, 0, 0.05, 0.6], ['tone', 'triangle', 185, 155, 0.11, 0.14, 0.8], ['tone', 'triangle', 196, 165, 0.11, 0.14, 0.6]],
		alarme: [['tone', 'triangle', 659.26, 659.26, 0, 0.12, 1], ['tone', 'triangle', 698.46, 698.46, 0, 0.12, 0.8], ['tone', 'triangle', 659.26, 659.26, 0.19, 0.12, 1], ['tone', 'triangle', 698.46, 698.46, 0.19, 0.12, 0.8], ['tone', 'triangle', 659.26, 440, 0.38, 0.4, 1], ['tone', 'triangle', 698.46, 466, 0.38, 0.4, 0.8], ['noise', 2600, 500, 0.38, 0.12, 0.6]],
		sauf: [['tone', 'triangle', 196, 196, 0, 0.9, 0.75], ['tone', 'triangle', 293.66, 293.66, 0.05, 0.9, 0.7], ['tone', 'triangle', 392, 392, 0.1, 0.9, 0.65], ['tone', 'triangle', 587.33, 587.33, 0.15, 1, 0.6], ['noise', 5000, 1500, 0, 0.04, 0.5], ['tone', 'triangle', 98, 98, 0, 0.7, 0.6]],
		clic: [['noise', 4000, 1500, 0, 0.02, 0.5], ['tone', 'triangle', 392, 330, 0, 0.04, 0.55]],
		page: [['noise', 900, 3200, 0, 0.1, 0.45], ['tone', 'triangle', 196, 220, 0.06, 0.09, 0.5]],
		choix: [['noise', 5000, 2000, 0, 0.02, 0.5], ['tone', 'triangle', 329.63, 329.63, 0, 0.07, 0.55], ['tone', 'triangle', 493.88, 493.88, 0.07, 0.15, 0.55]],
		mise: [['tone', 'sine', 1174.66, 1160, 0, 0.05, 0.5], ['noise', 6000, 2500, 0, 0.02, 0.5], ['tone', 'sine', 1567.98, 1550, 0.07, 0.12, 0.5], ['tone', 'triangle', 196, 165, 0.07, 0.07, 0.5]],
		cagnotte: [['tone', 'sine', 1174.66, 1174.66, 0, 0.07, 0.45], ['tone', 'sine', 1318.51, 1318.51, 0.08, 0.07, 0.45], ['tone', 'sine', 1567.98, 1567.98, 0.16, 0.07, 0.45], ['tone', 'sine', 1975.53, 1975.53, 0.24, 0.3, 0.45], ['tone', 'triangle', 392, 392, 0.24, 0.4, 0.5], ['tone', 'triangle', 587.33, 587.33, 0.24, 0.4, 0.4]],
		grade: [['tone', 'triangle', 164.81, 164.81, 0, 0.15, 0.6], ['tone', 'triangle', 246.94, 246.94, 0.14, 0.15, 0.6], ['tone', 'triangle', 329.63, 329.63, 0.28, 0.15, 0.6], ['tone', 'triangle', 493.88, 493.88, 0.42, 0.7, 0.6], ['tone', 'triangle', 659.26, 659.26, 0.42, 0.7, 0.5], ['noise', 3000, 500, 0.42, 0.08, 0.5]],
		win: [['tone', 'triangle', 164.81, 164.81, 0, 0.4, 0.7], ['tone', 'triangle', 392, 392, 0, 0.18, 0.7], ['tone', 'triangle', 493.88, 493.88, 0.2, 0.18, 0.7], ['tone', 'triangle', 587.33, 587.33, 0.4, 0.18, 0.7], ['tone', 'triangle', 659.26, 659.26, 0.6, 1.2, 0.7], ['tone', 'triangle', 493.88, 493.88, 0.6, 1.2, 0.55], ['tone', 'triangle', 164.81, 164.81, 0.6, 1.1, 0.7], ['noise', 9000, 2500, 0.6, 0.5, 0.45]],
		lose: [['tone', 'triangle', 329.63, 329.63, 0, 0.26, 0.6], ['tone', 'triangle', 293.66, 293.66, 0.24, 0.26, 0.6], ['tone', 'triangle', 246.94, 246.94, 0.48, 0.26, 0.6], ['tone', 'triangle', 164.81, 82, 0.72, 1.1, 0.75], ['tone', 'triangle', 174, 87, 0.72, 1.1, 0.55], ['noise', 1400, 200, 0.72, 0.9, 0.4]],
	},
	prio: {
		blip: 5, power: 5, dernier: 5, menace: 5, elimine: 5, compte: 5, trace: 5, alarme: 5,
		hit: 4, perd: 4, eau: 4, boom: 4, accroche: 4, feu: 4, sauf: 4,
		piece: 3, huile: 3, mine: 3, grappin: 3, nitro: 3, boulet: 3, verins: 3, pare: 3, tete: 3, tour: 3, arrivee: 3, refus: 3,
		clic: 3, page: 3, choix: 3, mise: 3, cagnotte: 3, grade: 3, win: 3, lose: 3,
		relance: 2, choc1: 2, choc2: 2, choc3: 2, revient: 2, caisse: 2,
		derap1: 1, derap2: 1, derap3: 1, saut: 1, coin: 1,
	},
	gain: { blip: 4, relance: -2, coin: -2, nitro: -1, win: -1, clic: 2, page: 2 },
	music: { lobby: 'gaz-choix.mp3', play: 'gaz-course.mp3', tense: 'gaz-dernier.mp3', podium: 'gaz-podium.mp3' },
	loops: { lobby: [0.3, 57.9], play: [0.3, 128.3], tense: [0.3, 34.586] },
	credits: [
		{ file: 'gaz-choix.mp3', title: 'Contact', author: 'The Arcadian', source: 'https://thearcadians.io/jeux/plein-gaz.html', license: 'CC0-1.0' },
		{ file: 'gaz-course.mp3', title: 'Plein gaz', author: 'The Arcadian', source: 'https://thearcadians.io/jeux/plein-gaz.html', license: 'CC0-1.0' },
		{ file: 'gaz-dernier.mp3', title: 'Dernier tour', author: 'The Arcadian', source: 'https://thearcadians.io/jeux/plein-gaz.html', license: 'CC0-1.0' },
		{ file: 'gaz-podium.mp3', title: 'Moteur coupé', author: 'The Arcadian', source: 'https://thearcadians.io/jeux/plein-gaz.html', license: 'CC0-1.0' },
	],
},

	howto: {
		aim: "Passe la ligne d'arrivée en premier",
		pad: { stick: 'Diriger', a: "Lancer l'objet", b: 'Déraper' },
		tips: ['Tiens Déraper au virage, puis lâche : un turbo part', 'Garde un objet : il casse avant ta pièce'],
		// Y53 : 24 lignes et 200 mots par mode, une image par ligne (Z15). Le reste est dit par le guide (78), à l'instant où il sert.
		items: [
			{ art: 'item:caisse', kind: 'tresor', name: 'Caisse', says: 'Carrée : une pièce. Ronde : un objet' },
			{ art: 'item:malle', kind: 'tresor', name: 'Pièce tombée', says: 'Un gros choc en fait tomber une. À qui la prend' },
			{ art: 'item:moteur', kind: 'bonus', group: "Pièces d'engin", name: 'Moteur', says: '5 % plus vite. Trois au plus, six pièces en tout' },
			{ art: 'item:pneus', kind: 'bonus', name: 'Pneus', says: 'Tourne plus serré, glisse moins' },
			{ art: 'item:parechocs', kind: 'bonus', name: 'Pare-chocs', says: 'Encaisse des chocs plus forts' },
			{ art: 'item:reservoir', kind: 'bonus', name: 'Réservoir', says: 'Turbos et Nitro plus longs' },
			{ art: 'item:huile', kind: 'sort', group: 'Objets', name: 'Huile', says: 'Qui roule dedans glisse' },
			{ art: 'item:grappin', kind: 'sort', name: 'Grappin', says: 'Freine celui de devant' },
			{ art: 'item:mine', kind: 'sort', name: 'Mine', says: 'Explose sous qui roule dessus, ton équipe aussi' },
			{ art: 'item:boulet', kind: 'sort', name: 'Boulet', says: 'Tourne autour de toi et cogne' },
			{ art: 'item:nitro', kind: 'sort', name: 'Nitro', says: 'Fonce droit devant' },
			{ art: 'item:verins', kind: 'sort', name: 'Vérins', says: 'Saute. Écrase à la retombée' },
			{ art: 'item:derapage', kind: 'role', group: 'Conduite', name: 'Dérapage', says: 'Relâche en sortie : un turbo part' },
			{ art: 'item:aspiration', kind: 'role', name: 'Aspiration', says: 'Derrière un autre, dans son axe : 18 % plus vite' },
			{ art: 'item:raccourci', kind: 'sol', group: 'La route', name: 'Raccourci', says: 'Plus court, mais très étroit' },
			{ art: 'item:saut', kind: 'sol', name: 'Saut', says: 'Prends-le vite, sinon tu tombes' },
			{ art: 'item:trou', kind: 'sol', name: 'Trou', says: 'Te ralentit. Coupe le dérapage' },
			{ art: 'item:glissiere', kind: 'sol', name: 'Glissière', says: 'Cède aux gros chocs' },
			{ art: 'item:eau', kind: 'sol', name: 'Eau', says: 'Tu tombes, et reviens à mi-vitesse' },
		],
		titles: {
			SURSIS: "A échappé de peu à l'explosion, le plus souvent",
			'COURT-CIRCUIT': 'A réussi le plus de raccourcis',
			FERRAILLEUR: 'A ramassé le plus de pièces des autres',
			'TOUT EN TRAVERS': 'A réussi le plus de dérapages',
			PÉTROLIER: 'A fait glisser le plus de monde',
			'CONSTAT AMIABLE': 'A pris et donné le plus de chocs forts',
			DÉMINEUR: 'A roulé sur le plus de mines',
			'PIED MARIN': "Est tombé à l'eau le plus souvent",
			VOYANT: 'A le mieux deviné qui allait exploser',
			'À LA CORDE': 'A pris le plus de virages au plus court',
			'RIEN À DÉCLARER': 'Aucun chiffre au-dessus des autres',
		},
		shared: 'RIEN À DÉCLARER',
	},
	init: jeuInit,
	stage: jeuContrat,
	turnStart: touTour,
	togetherEnd: touRevele,
	update: jeuUpdate,
	draw(s, g, a) { dpiTout(g, s, a) },
	bot(s, p, a) { return iaMain(s, a, p) },
	// Ce qu'on lit sans rien savoir du jeu : module 78 (SPEC §83).
	panel(s, p, a) { return lecPanneau(s, a, p) },
	moment: lecMoment,
	guide(s, p, a) { return lecConseil(s, a, p) },
	marks: lecReperes,
	acts(s, p, a) { return lecGestes(s, a, p) },
})
