// Carton Plein : constantes de règle et petits outils communs (CONTRAT §2.11, §4.1).
// Un nombre de règle ne se change qu'ici, avec sa mesure avant et après dans mesures/.
const PAS_S=36                             // pas par seconde de montre à « Normale »
const ENERGIE=6,PRIME_MAX=7      // une vie de nuit par château entamé : sept rivaux au plus, donc jamais de gain perdu en silence (Z13)
const PV={garde:2,gardeRempart:3,mur:3,tourelle:4,mine:3,piege:1,cristal:8,rocher:2,coffre:3}
const PRIX={mur:1,tourelle:3,mine:3,reparer:1,piege:2,voie:2,niveau:[0,0,2,3]}   // niveau[n] : éclats pour atteindre n
const MAX={pierre:9,eclat:6,biens:10,tourelles:3,mines:1,pieges:2,tirs:32,tas:24,zones:12,fx:20}
const DEPART={pierre:6,eclat:0}
const NOMBREUX={joueurs:6,pierre:9}   // à six et plus, moins de rochers chacun : la bourse part pleine
// NOTE 2026-12-29 (D-617) : une seule distance autour d'un fortin. On n'y bâtissait pas à moins de 3 cases, mais tout le reste s'y comptait à 2,5.
const CHEZ_SOI=2.5                         // cases : vie qui remonte, abri des tourelles, veille des gardes, et personne d'autre n'y bâtit
const VIT=[0,3,4,5,6,7]               // cases par s, selon la statistique Vitesse de la place
const VIT_GARDE=0.9,VIT_OMBRE=1.2,LENT=0.6
const CORPS=0.34                           // rayon d'un personnage, en cases
const MARTEAU={pousse:5,leve:18,cycle:25,porteeVoir:0.75,porteeTouche:0.9}   // repos : cycle − lever, 6 au moins
const TOUR={portee:[0,3,3,3],porteeRempart:[0,3,4,5],cibles:[0,1,2,3],vise:18,viseOmbre:43,cadence:72,vol:9,eveil:18}
const GARDE={cadence:65,naissance:288}
const MINE={cadence:180,reserve:4,allie:2},SOURCE={periode:504,reserve:4}   // periode divisée par n
const COEUR={ferme:432,calme:288,refait:18,souffle:2,eclats:3,suite:1}// Pas de répit après un coup reçu : gardes, marteau et tourelles tombaient à deux pas d'écart, cinq d'énergie en un quart de seconde.
const REPIT=14
const OISIF=720                            // pas sans toucher sa manette : ses gardes perdus ne renaissent plus
const TOMBE={abri:1.5,donneur:720},RUINE=216,SOCLE={reste:54},RAMASSE=1.2,TAS={pret:14,dure:432}
const PIEGE={arret:0.8,claque:18,cache:72,voir:2.5}
const ROCHER={repousse:900,pierres:2},COFFRE={premier:612,periode:720,annonce:108}     // periode : par coffre de la tournée
// NOTE 2026-12-28 : douze secondes de protection au départ, visibles sur chacun. À trois et de cinq à huit joueurs, on perdait sa première
// vie entre 4 et 9 s, avant d'avoir compris où l'on était (B19 : 10 à 45 s). Qui s'en prend à un rival y renonce aussitôt.
const TREVE=12
const T_ASSAUT=1440,T_FIN={tot:3240,normale:4320,tard:5400},SAUT=360
const USURE={mur:360,fin:1080}        // compté depuis s.fin0, comme la nuit
const NUIT={debut:1080,palier:1692,tient:0.15,ferme:2052,fin:2160,dehors:43,partout:25}// Ce que vaut chaque mot d'une option (§8.1).
const ATTENTE={court:3,moyen:5,long:9}                              // secondes à la montre
const PERTE={rien:0,quart:0.25,moitie:0.5,troisquarts:0.75,tout:1}
const TOURNEE={aucun:0,rares:1440,normal:720,foison:360}          // pas entre deux tournées, par coffre
const ROCHERS={aucune:0,peu:0.08,normal:0.15,beaucoup:0.25,partout:0.35}   // part des cases libres d'un joueur
const TAILLE={base:9,pas:2}                                           // largeur ou hauteur = base + pas × cran
// clair : part du terrain encore éclairée à chaque tour de nuit. NOTE 2026-12-28 : la dernière, 0,06, est la seule case du milieu, et elle
// reste. Le clair finissait à 0 : tous tombaient à la même cloche, et un départage caché (énergie, distance) désignait le gagnant une
// fois sur deux. Une case, un seul corps dessus : qui la tient gagne, et tout le monde le voit.
const TT={chrono:20,premier:8,plafond:30,presse:8,cache:3,battement:60,temps:3,pierre:9,mine:{tour:3,reserve:6},source:0.75,phase0:4,phase1:5,fin:{tot:7,normale:11,tard:15},usure:[0.5,1],clair:[0.4,0.15,0.06],dehors:[1,2,3],coffre:{rares:4,normal:2,foison:1}}
const AV={coeur:8,reprises:3,rendre:5,renduMax:2,bourse:30,tourelles:[0,6,5,4,4,3,3,3,3],murs:[0,10,6,4,4,4,4,4,4],prepare:900,accalmie:420,hate:1.6,ecran:28,nombre:[0,0.6,1,1.35,1.7,2.1,2.4,2.7,3],difficulte:{tranquille:0.7,vive:1,rude:1.3,terrible:1.6}}
const CHOSE={mur:1,tourelle:2,mine:3,rocher:4,coffre:5,ruine:6}   // valeurs du champ g d'une case
const BELIER=1,REMPART=2,OMBRE=3
const FX_T=36                              // vie d'un effet à dessiner : son champ t part de là et descend à 0
const r2=(v)=>Math.round(v*100)/100
const dist2=(x1,y1,x2,y2)=>(x1-x2)*(x1-x2)+(y1-y2)*(y1-y2)
const colDe=(s,k)=>k%s.C
const ligDe=(s,k)=>Math.floor(k/s.C)
const dansGrille=(s,c,r)=>c>=0&&r>=0&&c<s.C&&r<s.R
const caseDe=(s,x,y)=>{const c=Math.floor(x),r=Math.floor(y)
return dansGrille(s,c,r)?r*s.C+c:-1}
const centre=(s,k)=>[colDe(s,k)+0.5,ligDe(s,k)+0.5]
const autour=(s,k,liste)=>{const c=colDe(s,k),r=ligDe(s,k),out=[]
for(const[dc,dr]of liste)if(dansGrille(s,c+dc,r+dr))out.push((r+dr)*s.C+c+dc)
return out}
const voisines=(s,k)=>autour(s,k,[[1,0],[-1,0],[0,1],[0,-1]])
const dalles=(s,k)=>autour(s,k,[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]])// Une demi-seconde vraie aux cinq vitesses du jeu : ce qui prévient ne raccourcit pas quand la partie accélère (E11).
const signe=(a,n)=>Math.max(n,Math.ceil(a.realSeconds(0.5))+1)// Le joystick fixe et le clavier ne donnent jamais de diagonale : toute la règle raisonne en quatre directions (E19).
const franche=(x,y)=>{if(x*x+y*y<0.04)return[0,0]
return Math.abs(x)>=Math.abs(y)?[x<0?-1:1,0]:[0,y<0?-1:1]}
const equipe=(a,id)=>{if(a.variant==='aventure')return 0
const c=a.side(id)
return c<0?id:c}
const amis=(a,i,j)=>i===j||(i>=0&&j>=0&&equipe(a,i)===equipe(a,j))
const maitre=(o)=>(o.vole?o.vole.de:o.de)
/*
	* Les techniques (T25, D-159) : six gestes que les règles permettent déjà, nommés à l'instant où ils réussissent, au-dessus de qui les fait (84,
	* dgeGestes). Rien d'autre ne les lit que l'image et un titre de fin : ni une place, ni l'or, ni une IA.
	*/
const GESTES={moment:'Sans défense',defend:'Repoussé',reprise:'Reprise',piege:'Guet-apens',deux:'Coup double',voleur:'Butin repris'}
const GESTE_DUREE=1.6                      // secondes vraies à l'écran
function geste(s,id,cle,tard){if(id<0||!s.pl[id]||!s.pl[id].enJeu)return
s.ges[id]={cle,t:s.pas+(tard||0)}
s.faits[id].gestes++}// quoi et n : ce qui a été pris et combien, pour l'image qui monte (84, dgePrise). L'or a déjà la sienne, celle du SDK.
const fx=(s,g,x,y,id,quoi,n)=>{if(s.fx.length>=MAX.fx)s.fx.shift()
const e={g,x:r2(x),y:r2(y),t:FX_T,id}
if(quoi&&quoi!=='piece'){e.quoi=quoi;if(quoi==='pierre'||quoi==='eclat')e.n=n}if(g==='coup'&&n>1)e.n=n                                 // un coup double se dessine double (84, dzEffet)
s.fx.push(e)}// ===== Terrain : cinq dessins, bases, filons, rochers, sources (CONTRAT §2.1, §4.2) =====
// Le dessin d'un terrain, à toute taille : deux miroirs, bord nu, d'un seul tenant (SPEC §40.13).
// '#' arrête la marche et les tirs, '~' la marche seulement.
const terrain=(id,C,R)=>{const cx=(C-1)/2,cy=(R-1)/2,barres=[],out=[]
for(let k=3;k<=cx-3;k+=3)barres.push(k)
barres.push(cx)                                              // Ravins : la barre du milieu a son passage au centre
const A=cx-(cx>=9?5:4),B=cy>=6?3:2        // Île : demi-côtés de l'étang
const mx=Math.min(cx-3,cx>=11?7:6),m0=cy===5?2:3,my=[3,3,4,5][cy-4]
for(let r=0;r<R;r++){let l=''
for(let c=0;c<C;c++){const x=Math.min(c,C-1-c),y=Math.min(r,R-1-r),X=cx-x,Y=cy-y
let w=false
if(x<2||y<2){l+='.';continue}               // le bord et l'anneau des cœurs restent nus
if(id==='prairie')w=(x===4&&y===3)||(X===3&&y===2)||(cx>=9&&x===7&&Y===1)// Gué une case plus au bord à 19 de large : l'eau et les Couloirs n'y différaient que de 7 % de cases pleines (Z62, 8 au moins).
if(id==='gues')w=(y===cy&&X>=2&&x!==(cx===9?4:5))||(x===cx&&Y>=2)
if(id==='ile')w=((X===A&&Y<=B)||(Y===B&&X<=A))&&X!==0&&Y!==0// Une masse de chaque côté du milieu, à contourner ; le milieu même reste nu, la nuit y laisse sa dernière lumière.
if(id==='monts')w=(x>=3&&x<=mx&&y>=m0&&y<=my)||(y===my&&X<=1)
const i=id==='ravins'?barres.indexOf(x):-1
if(i>=0)w=(barres.length-1-i)%2===0?y!==cy:cy<6||y!==cy-2
l+=!w?'.':id==='gues'||id==='ile'?'~':'#'}out.push(l)}return out}// Dans ce module, T = { C, R } tient lieu de s pour les outils de 00-tete : le terrain se bâtit avant que s existe.
// L'image d'une case par une symétrie du rectangle : 'h' gauche-droite, 'v' haut-bas, 'c' demi-tour, '' elle-même.
const terImage=(T,k,sym)=>{const c=colDe(T,k),r=ligDe(T,k)
return(sym==='v'||sym==='c'?T.R-1-r:r)*T.C+(sym==='h'||sym==='c'?T.C-1-c:c)}// Qui copie qui : { de, sym } dit que la base i est l'image de la base `de`. L'égalité stricte vient de là, et de rien
// d'autre : tout ce qui se choisit (filon, rocher, glissement) se choisit une fois par groupe, puis se recopie.
const terCopies=(T,n,dep)=>{if(n===2)return[{de:0,sym:''},{de:0,sym:'c'}]
if(n===4)return[{de:0,sym:''},{de:0,sym:'h'},{de:0,sym:'c'},{de:0,sym:'v'}]
const k=dep.map(([c,r])=>r*T.C+c)
return k.map((x,i)=>{const j=dep.halfTurn?k.indexOf(terImage(T,x,'c')):-1
return j>=0&&j<i?{de:j,sym:'c'}:{de:i,sym:''}})}// Les cases de l'anneau juste derrière le bord, dans l'ordre du tour.
const terAnneau=(T)=>{const out=[],C=T.C,R=T.R
for(let c=1;c<=C-2;c++)out.push(C+c)
for(let r=2;r<=R-2;r++)out.push(r*C+C-2)
for(let c=C-3;c>=1;c--)out.push((R-2)*C+c)
for(let r=R-3;r>=2;r--)out.push(r*C+1)
return out}
const terEcart=(T,k,autres)=>{const[x,y]=centre(T,k)
let m=Infinity
for(const o of autres){const[u,v]=centre(T,o);m=Math.min(m,dist2(x,y,u,v))}return Math.sqrt(m)}// Le cœur se pose sur l'anneau, en face du départ ; trop près d'un autre (5 cases), il glisse de 2 cases au plus.
const terCoeurs=(T,dep,copies)=>{const tour=terAnneau(T),P=tour.length,n=dep.length
const rang=dep.map(([c,r])=>tour.indexOf(Math.min(T.R-2,Math.max(1,r))*T.C+Math.min(T.C-2,Math.max(1,c))))
const glisse=dep.map(()=>0)
const lieu=(d)=>rang.map((q,i)=>tour[(q+d[copies[i].de]+P)%P])
const pire=(d,i)=>{const l=lieu(d);return terEcart(T,l[i],l.filter((k,j)=>j!==i))}// Quatre passages : chacun ne bouge que si les autres l'y poussent encore, et cela se pose bien avant le quatrième.
for(let tourne=0;tourne<4;tourne++){for(let i=0;i<n;i++){if(copies[i].de!==i||pire(glisse,i)>=5)continue
let mieux=pire(glisse,i),garde=glisse[i]
for(const d of[0,1,-1,2,-2]){const essai=glisse.slice()
essai[i]=d
const e=pire(essai,i)
if(e>mieux+1e-9){mieux=e;garde=d}}glisse[i]=garde}}// NOTE 2026-12-28 : à huit, sur 102 parties entre IA égales, les deux angles les plus à l'écart gagnaient 22 % chacun et les quatre
// bases du milieu 7 %, prises entre deux voisins et vis-à-vis d'un troisième. Chacun glisse donc encore, de 2 cases au plus en
// tout, pour que tous soient entourés pareil : une base du milieu gagne de l'air, un angle en perd. À 2 et 4, les miroirs suffisent.
// Jamais deux cœurs plus serrés qu'avant ce glissement, ni à moins de 5 cases quand la place y est.
const serre=(l)=>Math.min(...l.map((k,i)=>terEcart(T,k,l.filter((o,j)=>j!==i)))),sol=Math.min(5,serre(lieu(glisse)))
const presse=(l)=>l.map((k,i)=>l.reduce((v,o,j)=>(j===i?v:v+Math.exp(-terEcart(T,k,[o])/3)),0))
const juge=(d)=>{const l=lieu(d),v=presse(l),m=v.reduce((x,y)=>x+y,0)/n
return v.reduce((x,y)=>x+(y-m)*(y-m),0)/m/m+(serre(l)<sol-1e-9?9:0)}
for(let tourne=0;n>4&&tourne<5;tourne++){for(let i=0;i<n;i++){if(copies[i].de!==i)continue
let mieux=juge(glisse),garde=glisse[i]
for(const d of[0,1,-1,2,-2]){const essai=glisse.slice()
essai[i]=d
const e=juge(essai)
if(e<mieux-1e-9){mieux=e;garde=d}}glisse[i]=garde}}return lieu(glisse)}// Vers l'intérieur du terrain depuis un cœur de l'anneau. Dans un angle, les deux sens se valent : on prend le long
// côté, le même pour les quatre angles, sinon les miroirs ne seraient plus égaux.
const terDedans=(T,k)=>{const c=colDe(T,k),r=ligDe(T,k)
if(c===1)return[1,0]
if(c===T.C-2)return[-1,0]
return[0,r===1?1:-1]}// Les trois socles : les dalles du côté du terrain. Dans un angle, c'est la diagonale qui regarde le terrain.
const terSocles=(T,k)=>{const c=colDe(T,k),r=ligDe(T,k),[dx,dy]=terDedans(T,k)
if((r===1||r===T.R-2)&&dx){const y=r===1?1:-1
return[k+dx,k+dx+y*T.C,k+y*T.C]}return dx?[k+dx-T.C,k+dx,k+dx+T.C]:[k-1+dy*T.C,k+dy*T.C,k+1+dy*T.C]}
/*
	* À 2 et 4, deux sources sur la colonne du centre : chaque cœur en a une près, l'autre loin. Sinon trois : le centre, et deux cases en
	* miroir, celles qui rapprochent le plus les joueurs entre eux, sur leur première source d'abord, sur la somme des trois ensuite. NOTE
	* 2026-12-27 : à huit, trois colonnes fixes mettaient les angles à 7 pas et les autres à 5. `marche` : les distances depuis chaque cœur.
	*/
const terSources=(T,n,coeurs,marche,sol)=>{const m=(T.C-1)/2,mid=(T.R-1)/2*T.C+m
if(n===2||n===4)return[T.C+m,(T.R-2)*T.C+m]
const loin=(k)=>terEcart(T,k,coeurs),ecart=(l)=>Math.max(...l)-Math.min(...l)
let bon=[mid-m+5,mid,mid+m-5],mieux=Infinity
for(let k=0;k<mid;k++){const c=colDe(T,k),r=ligDe(T,k)
if(c<1||r<1||c>T.C-2||sol[k]!=='.'||loin(k)<3.5)continue
for(const sym of['c','h']){const j=terImage(T,k,sym)
if(sol[j]!=='.'||loin(j)<3.5||terEcart(T,k,[j,mid])<4||terEcart(T,j,[mid])<4)continue
const d=marche.map((l)=>[l[k],l[j],l[mid]].sort((x,y)=>x-y))
if(d.some((l)=>l[0]<0))continue
const note=3*ecart(d.map((l)=>l[0]))+ecart(d.map((l)=>l[0]+l[1]+l[2]))+0.1*Math.max(...d.map((l)=>l[0]))
if(note<mieux-1e-9){mieux=note;bon=[k,mid,j]}}}return bon}// Rochers de chacun : une part de ses cases libres, un de plus au moins à chaque valeur, sinon deux réglages d'un petit
// terrain joueraient la même partie (J22).
const terQuota=(libres,cle)=>{let q=0
if(!ROCHERS[cle])return 0
for(const v of['peu','normal','beaucoup','partout']){q=Math.max(q+1,Math.round(ROCHERS[v]*libres))
if(v===cle)break}return q}// Un mur chassé par une base ou par une source se repose dans la case libre la plus proche de la sienne, avec ses images, tant que
// le terrain garde moins de huit murs, vingt pour Monts. NOTE 2026-12-28 : à sept en 17 x 9, quatre terrains sur cinq finissaient vides, donc pareils ;
// à huit en 17 x 11, Monts valait Prairie, et sur 19 x 11 il n'en différait encore que de 6 % (8 au moins, D-324). Un mur reposé ne coupe jamais le terrain (E12).
const terRepose=(a,T,id,dessin,sol,pris,bases)=>{const images=(k)=>['','h','v','c'].map((y)=>terImage(T,k,y)),quart=[]
for(let r=2;r<=(T.R-1)/2;r++)for(let c=2;c<=(T.C-1)/2;c++)quart.push(r*T.C+c)
const loin=(k,q)=>dist2(colDe(T,k),ligDe(T,k),colDe(T,q),ligDe(T,q)),refus=[]
for(const k of quart){if(dessin[k]==='.'||sol[k]!=='.')continue// Prairie sème des pierres isolées, Ravins dresse des barres debout, le reste entasse : c'est ce qui les distingue encore.
const mur=(q)=>sol[q]!=='.',debout=(q)=>mur(q-T.C)||mur(q+T.C),flanc=(q)=>mur(q-1)||mur(q+1)
const colle=(q)=>(id==='prairie'?(debout(q)||flanc(q)?9:0):id==='ravins'?(flanc(q)?9:debout(q)?-9:0):flanc(q)?-9:id==='monts'&&debout(q)?9:0)
const rangs=quart.filter((q)=>sol[q]==='.'&&!refus.includes(q)&&!images(q).some((i)=>pris[i])).map((q)=>[loin(k,q)+colle(q),q]).sort((x,y)=>x[0]-y[0]||x[1]-y[1])
for(const[,q]of rangs){if(sol.filter((x)=>x!=='.').length>=(id==='monts'?20:8))return
for(const i of images(q))sol[i]=dessin[k]
if(terOuvert(a,T,sol,bases.map((b)=>b.k),bases[0].seuil))break
for(const i of images(q))sol[i]='.'
refus.push(q)}}}// Tout le terrain d'une partie. Les bases sortent dans l'ordre des départs, pas dans celui des places : terPlace tire.
// Un mur du dessin tombé sur une base ou près d'une source s'ôte avec ses images, pour garder les deux miroirs.
// NOTE 2026-12-28 : les départs des tours s'écartent comme en direct ; un mode mixte compte pour du temps réel (O9).
const terBase=(a,C,R,id,n,sides)=>{const T={C,R},dessin=terrain(id,C,R),sol=dessin.join('').split('')
const dep=a.rimStarts(C,R,n,{rows:dessin,solid:'#~',live:true,sides})
const copies=terCopies(T,n,dep),coeurs=terCoeurs(T,dep,copies)
const pris=new Array(C*R).fill(false)                     // cases où ni filon ni rocher ne se posent
const nu=(k)=>{pris[k]=true;for(const y of['','h','v','c'])sol[terImage(T,k,y)]='.'}
const bases=coeurs.map((k,i)=>{pris[k]=true
const[dx,dy]=terDedans(T,k),d=dep[i][1]*C+dep[i][0],seuil=k+2*dx+2*dy*C
for(const q of[...dalles(T,k),seuil,d,...voisines(T,d)])nu(q)
return{k,dep:d,seuil,socles:terSocles(T,k),filons:[]}})
const marches=()=>coeurs.map((k)=>a.reach(C,R,(c,r)=>{const q=r*C+c
return sol[q]==='.'&&(q===k||!coeurs.includes(q))},[colDe(T,k),ligDe(T,k)]))
const sources=terSources(T,n,coeurs,marches(),sol)
for(const k of sources)for(const q of[k,...voisines(T,k)])nu(q)
terRepose(a,T,id,dessin.join(''),sol,pris,bases)
const champ=marches()// Le territoire de i : les cases libres strictement plus près de son cœur que de tout autre.
const terres=coeurs.map((x,i)=>{const out=[]
for(let k=0;k<C*R;k++){if(sol[k]!=='.'||pris[k]||champ[i][k]<0)continue
if(champ.every((d,j)=>j===i||d[k]<0||d[k]>champ[i][k]))out.push(k)}return out})
const libres=sol.filter((x,k)=>x==='.'&&!pris[k]).length/n
const rend={decor:'',bases,sources,rochers:[]}
terFilons(T,rend,copies,champ,terres)
for(const b of bases)pris[b.filons[0]]=true
rend.decor=sol.join('')
terRochers(a,T,rend,copies,champ,terres,pris,terQuota(libres,a.opt.rochers))
return rend}// La case de la mine : à 4 pas du cœur pour tous (2 ou 3 des dalles), la plus loin du voisin le plus proche.
// Les autres distances ne servent que si un terrain serré n'en laisse aucune à quelqu'un, et alors pour tous.
const terFilons=(T,rend,copies,champ,terres)=>{const n=copies.length
const choix=(pas)=>rend.bases.map((b,i)=>{const autres=rend.bases.filter((o)=>o!==b).map((o)=>o.k)
let mieux=-1,loin=-1
for(const k of terres[i]){const e=champ[i][k]===pas?terEcart(T,k,autres):-1
if(e>loin+1e-9){loin=e;mieux=k}}return mieux})
for(const pas of[4,5,3,6]){const l=choix(pas)
if(l.includes(-1))continue
for(let i=0;i<n;i++)rend.bases[i].filons=[terImage(T,l[copies[i].de],copies[i].sym)]
return}}// Vrai si toutes les cases de marche se tiennent encore, rochers et cœurs comptés pleins : on ne part jamais muré,
// même avant d'avoir cassé un rocher (E12).
const terOuvert=(a,T,decor,pleins,depart)=>{let total=0,vus=0
for(let k=0;k<decor.length;k++)if(decor[k]==='.'&&!pleins.includes(k))total++
const d=a.reach(T.C,T.R,(c,r)=>decor[r*T.C+c]==='.'&&!pleins.includes(r*T.C+c),[colDe(T,depart),ligDe(T,depart)])
for(const v of d)if(v>=0)vus++
return vus===total}// Par tournées : à chacune, un rocher de plus pour chaque joueur, à la même distance de marche de son cœur. Le premier
// est toujours près, pour que la partie commence par un geste ; la tournée se fait pour tous ou pour personne.
const terRochers=(a,T,rend,copies,champ,terres,pris,quota)=>{const pleins=rend.bases.map((b)=>b.k),chefs=[]
copies.forEach((c,i)=>{if(c.de===i)chefs.push(i)})
const loin=Math.min(...chefs.map((i)=>Math.max(...terres[i].map((k)=>champ[i][k]))))
const pose=(i,pas)=>{// Un petit terrain plein n'a plus assez de cases à soi : on prend alors une case disputée, à la même distance.
const ecart=(k)=>Math.abs(champ[i][k]-pas),a1=terres[i].filter((k)=>!pris[k])
const a2=champ[i].map((d,k)=>k).filter((k)=>champ[i][k]>0&&!pris[k]&&!a1.includes(k))
const rangs=a.shuffle(a1).sort((p,q)=>ecart(p)-ecart(q)).concat(a.shuffle(a2).sort((p,q)=>ecart(p)-ecart(q)))
for(const k of rangs){const mis=[]
copies.forEach((c)=>{if(c.de===i)mis.push(terImage(T,k,c.sym))})
if(mis.some((m,j)=>pris[m]||mis.indexOf(m)!==j))continue
pleins.push(...mis)
if(terOuvert(a,T,rend.decor,pleins,rend.bases[0].seuil))return mis
pleins.length-=mis.length}return null}
for(let t=0;t<quota;t++){const pas=t===0?5:a.randInt(4,Math.max(4,loin)),mis=[]
for(const i of chefs){const m=pose(i,pas)
if(!m)return
for(const k of m){mis.push(k);pris[k]=true}}rend.rochers.push(...mis)}}// Qui part d'où : ordre[i] est la place du départ i. Tiré à chaque partie, « Rejouer » compris : à 3, 5, 6, 7 et 8 un
// départ vaut un peu mieux qu'un autre, et ce ne doit jamais être toujours le même joueur. En équipes, chaque camp tient
// un arc du bord : les alliés sont voisins, et le demi-tour échange les deux arcs.
// NOTE 2026-12-28 : qui a sa fiche à gauche de l'écran part à gauche. Une fois sur deux, elle était du côté opposé à sa base, et l'on prenait
// celle d'un autre pour la sienne. Le sort joue dans chaque moitié, et les deux moitiés sont le miroir l'une de l'autre ; les départs du
// milieu se tirent d'abord, un de chaque moitié quand il y en a deux, parmi tous quand il n'y en a qu'un.
const terTirage=(a,sides,cols)=>{const n=a.players.length,ids=a.players.map((p)=>p.id),ordre=new Array(n),tiers=(n+1)>>1
if(sides){const arc=(cran)=>{let v=0;for(let i=0;i<n/2;i++)v+=cols[(i+cran)%n];return v}
const crans=cols.map((c,i)=>i),bas=Math.min(...crans.map(arc)),cran=a.shuffle(crans.filter((i)=>arc(i)===bas))[0]
const suite=[0,1].map((c)=>a.shuffle(ids.filter((id)=>a.side(id)===c)))
suite[0].concat(suite[1]).forEach((id,i)=>{ordre[(i+cran)%n]=id})
return ordre}const mid=(Math.min(...cols)+Math.max(...cols))/2,rangs=a.shuffle(cols.map((c,i)=>i)).sort((i,j)=>cols[i]-cols[j])
const milieu=rangs.filter((i)=>Math.abs(cols[i]-mid)<1),cote=(g)=>a.shuffle(ids.filter((id)=>id<tiers===g))
let gauche=cote(true),droite=cote(false)
if(milieu.length===1){const x=a.shuffle(ids)[0],reste=ids.filter((id)=>id!==x)
ordre[milieu[0]]=x
gauche=a.shuffle(reste.slice(0,reste.length>>1));droite=a.shuffle(reste.slice(reste.length>>1))}else if(milieu.length===2){const deux=a.shuffle([gauche.pop(),droite.pop()]);milieu.forEach((i,j)=>{ordre[i]=deux[j]})}const suite=gauche.concat(droite)
rangs.forEach((i)=>{if(ordre[i]===undefined)ordre[i]=suite.shift()})
return ordre}
const terPlace=(s,a)=>{const C=a.size.cols,R=a.size.rows,n=a.players.length,sides=a.side(a.players[0])>=0
const t=terBase(a,C,R,a.opt.lieu,n,sides),ordre=a.fresh(()=>terTirage(a,sides,t.bases.map((b)=>colDe({C},b.k))))
s.C=C
s.R=R
s.lieu=a.opt.lieu
s.decor=t.decor
s.base=new Array(n).fill(null)
ordre.forEach((id,i)=>{s.base[id]=t.bases[i]})
s.sources=t.sources.map((k)=>({k,n:0,tremble:0}))
s.rochers=t.rochers.map((k)=>({k,t:0}))
s.cases=new Array(C*R).fill(null)
for(const k of t.rochers)s.cases[k]={g:CHOSE.rocher,de:-1,niv:0,pv:PV.rocher,eveil:0,t:0,n:0}
s.co=a.players.map((p)=>{const pv=PV.cristal*a.statOpt(p).coeur
return{pv,max:pv,ferme:0,calme:0,mort:0,ote:new Array(n).fill(0)}})}// Le crochet de l'aperçu : la vraie grille de la partie, une lettre par case.
const terPlan=(s)=>{const l=s.decor.split('')
for(const b of s.base){for(const k of dalles(s,b.k))l[k]='d'
l[b.k]='c'
l[b.filons[0]]='f'}for(const o of s.sources)l[o.k]='e'
for(const o of s.rochers)l[o.k]='+'// La même teinte qu'en partie : sapins verts, crêtes brunes, montagnes violettes. Tout en violet, l'aperçu montrait un autre terrain (D-317).
return{plan:l.join(''),starts:s.base.map((b)=>[colDe(s,b.dep),ligDe(s,b.dep)]),tint:{'#':s.lieu==='monts'?D.roche2:s.lieu==='ravins'?D.crete2:D.sapin2}}}// Le pas de règle commun aux trois modes (CONTRAT §2.3, §2.6, §4.3) : marcher, frapper, blesser, tomber, revenir, cœurs.
// Tout dégât passe par blesse puis applique : ce qui arrive au même pas compte ensemble, l'ordre des places ne décide de rien.
const REG_GLISSE=0.21,REG_POUSSEE=0.12,REG_CONTACT=0.1       // cases : 3 px au coin ; écart par pas entre rivaux ; portée d'une poussée
const REG_FIN=0.02                                                 // case : au-dessous, une avance n'en est pas une
const REG_GRACE=1.7                                                // secondes vraies sans aucun coup (E22)
const REG_VOLET=9                                                  // pas de poussée contre un cœur fermé avant de le dire
const REG_LEVE=6                                                   // pas de pouce levé qu'une poussée supporte : tapoter frappe comme tenir
const REG_ALARME=216                                               // 6 s sans rien recevoir : le coup suivant ouvre un assaut
const REG_CAUSES={marteau:'Coup de bras',tir:'Touché par une tourelle',garde:'Frappé par un garde',piege:'Pris dans un piège',encre:'Sous la pluie acide',froisse:'Pris dans l\'explosion',nuit:'Resté dans le noir',usure:'Usé par le temps',terne:'Battu par un automate',cristal:'Cœur du fortin cassé',brise:'Fortin cassé',}
const vif=(s,id)=>!!s.co[id]&&s.co[id].pv>0
const regCle=(s,id)=>(s.ensemble?0:id)                      // en aventure, tous partagent le cœur 0
const regArrondi=(v)=>Math.round(v*1000)/1000                // une vitesse au centième perdrait un dixième de son pas
function regFiche(s,a,id){const b=s.base[regCle(s,id)],[x,y]=centre(s,s.pas===0?b.dep:regRetour(s,a,b.seuil))
const[dx,dy]=franche(s.C/2-x,s.R/2-y)
s.pl[id]={x,y,fx:dx,fy:dy||(dx?0:1),enJeu:true,energie:ENERGIE,retour:0,sorti:false,fell:0,sac:'',choc:0,lev:0,cible:'',rep:0,pou:0,leve:0,abri:s.pas===0&&!s.ensemble&&!s.tours?a.realSeconds(TREVE):0,lent:0,arret:0,repit:0,calme:0,reste:0,attend:0,non:'',nonT:0,nonN:0,}}// La case libre la plus proche du seuil : un revenant ne naît jamais dans un corps ni dans un mur posé entre-temps.
function regRetour(s,a,k0){const c=colDe(s,k0),r=ligDe(s,k0)
let mieux=k0,dm=Infinity
for(let k=0;k<s.C*s.R;k++){const d=dist2(c,r,colDe(s,k),ligDe(s,k))
if(d<dm&&regVide(s,k)){dm=d;mieux=k}}return mieux}function vitesse(s,a,id){let v=VIT[s.ensemble||s.tours?2:a.statOpt(id).vitesse]*atoAllure(s,id)
if(s.pl[id].lent>0&&s.voie[id]!==OMBRE)v*=LENT
return v}const regCoeurEn=(s,k)=>s.base.findIndex((b,i)=>b.k===k&&(!s.ensemble||i===0))// Ce qui arrête le camp de id dans la case k, sans l'exception de ses propres pieds. Un cœur mort n'arrête plus personne.
function regFerme(s,a,id,k){if(k<0||s.decor[k]!=='.')return true
const h=regCoeurEn(s,k)
if(h>=0&&vif(s,h))return!s.ensemble&&!amis(a,id,h)
const o=s.cases[k]
if(!o||o.g===CHOSE.ruine)return false
return o.g===CHOSE.rocher||o.g===CHOSE.coffre||!amis(a,id,maitre(o))}const passe=(s,a,id,k)=>k>=0&&(k===caseDe(s,s.pl[id].x,s.pl[id].y)||!regFerme(s,a,id,k))// Une case où rien ne tient debout : ni décor, ni cœur, ni chose, ni corps qui la touche.
function regVide(s,k){if(s.decor[k]!=='.'||s.cases[k]||regCoeurEn(s,k)>=0)return false
const[x,y]=centre(s,k),pris=(q)=>Math.abs(q.x-x)<0.5+CORPS&&Math.abs(q.y-y)<0.5+CORPS
return!s.pl.some((q)=>q&&q.enJeu&&pris(q))&&!s.ga.some(pris)&&!s.te.some(pris)}const libre=(s,a,k)=>k>=0&&regVide(s,k)&&!s.tas.some((t)=>t.k===k)&&!s.pieges.some((t)=>t.k===k)
/*
	* Une seule vibration par place et par pas, la plus forte. NOTE 2026-12-28 : le SDK ne garde que la première demandée ; celle du coup
	* reçu avalait donc celle de la chute qu'il causait, et mourir se sentait comme une égratignure (128 fois sur 128).
	*/
function vibre(s,id,ms){if(!s.vib)s.vib=s.pl.map(()=>0)
s.vib[id]=Math.max(s.vib[id],ms)}function regVibre(s,a){if(!s.vib)return
for(const p of a.players)if(s.vib[p.id]>0)a.rumble(p,s.vib[p.id])
s.vib.fill(0)}// Un gros coup arrête un instant ceux qui sont autour, attaquants et défenseurs pareil (F13). Un toutes les deux secondes au plus : le
// SDK compte douze pas figés par seconde pour toute la partie.
function regGel(s,a,h,n){if(s.tours||s.pas-(s.gel||-99)<PAS_S*2)return
const[x,y]=centre(s,s.base[h].k),la=a.players.filter((p)=>s.pl[p.id].enJeu&&dist2(s.pl[p.id].x,s.pl[p.id].y,x,y)<9)
if(!la.length)return
s.gel=s.pas
a.hitstop(n,la)}// Le corps de id tient-il en (x, y) ? Déjà pris dans une case fermée (un mur vient d'y naître), il peut toujours en sortir :
// seul un pas qui l'y enfonce davantage est refusé (E12).
function regTient(s,a,id,x,y){const q=s.pl[id],pieds=caseDe(s,q.x,q.y)
for(const[sx,sy]of[[-1,-1],[1,-1],[-1,1],[1,1]]){// Un cheveu en dedans : posé pile sur l'angle d'un décor (11,66 + 0,34 = 12), le corps se croyait dans la case d'à côté et n'en bougeait plus.
const px=x+sx*(CORPS-1e-6),py=y+sy*(CORPS-1e-6),k=caseDe(s,px,py)
if(k===pieds&&k>=0)continue
if(k>=0&&!regFerme(s,a,id,k))continue
const cx=Math.floor(px)+0.5,cy=Math.floor(py)+0.5,bord=0.5+CORPS-1e-6
const dedans=Math.abs(q.x-cx)<bord&&Math.abs(q.y-cy)<bord
if(!dedans||dist2(x,y,cx,cy)<dist2(q.x,q.y,cx,cy))return false}return true}// Il a touché sa manette : ses gardes le savent (OISIF).
const regBouge=(s,id)=>{s.faits[id].oisif=0}
const regPiege=(s,a,id,k)=>k>=0&&k!==caseDe(s,s.pl[id].x,s.pl[id].y)&&s.pieges.some((t)=>t.k===k&&t.t===0&&!amis(a,id,t.de))
/*
	* pou dit d'où l'on part : 0 à l'arrêt, −1 en marche, sinon les pas passés à pousser contre ce qui arrête. Un piège rival n'arrête
	* que celui qui part de l'arrêt : qui court tombe dedans, qui s'est arrêté devant le casse (CONTRAT §2.4).
	*/
function marche(s,a,id,dx,dy,part){const q=s.pl[id],[ux,uy]=franche(dx,dy)
if(!q.enJeu||a.frozen(a.players[id]))return
if(!ux&&!uy){if(q.pou<0||++q.leve>REG_LEVE)q.pou=0;return}q.leve=0
regBouge(s,id)
q.fx=ux;q.fy=uy
if(q.arret>0){q.pou=-1;return}const v=vitesse(s,a,id)/PAS_S*part
const guette=q.pou>=0&&regPiege(s,a,id,caseDe(s,q.x+ux,q.y+uy))
const tient=(x,y)=>regTient(s,a,id,x,y)&&!trnBarre(s,q,x,y)&&!(guette&&regPiege(s,a,id,caseDe(s,x+ux*CORPS,y+uy*CORPS)))
let d=v
for(let i=0;i<4&&d>REG_FIN&&!tient(q.x+ux*d,q.y+uy*d);i++)d/=2
if(d>REG_FIN){q.x=regArrondi(q.x+ux*d);q.y=regArrondi(q.y+uy*d)
q.pou=guette?0:-1}else if(regGlisse(s,a,id,ux,uy,v))q.pou=-1
else q.pou=Math.max(0,q.pou)+1
regEcarte(s,a,id)}// Un coin frôlé ne doit pas arrêter : le corps rejoint le milieu du couloir, s'il n'en est qu'à 3 px (E19).
function regGlisse(s,a,id,ux,uy,v){const q=s.pl[id],k=caseDe(s,q.x+ux,q.y+uy)
if(k<0||regFerme(s,a,id,k))return false
const off=ux?Math.floor(q.y)+0.5-q.y:Math.floor(q.x)+0.5-q.x,trop=Math.abs(off)-(0.5-CORPS)
if(trop<=0||trop>REG_GLISSE)return false
const pas=Math.sign(off)*Math.min(v,Math.abs(off)),x=q.x+(ux?0:pas),y=q.y+(ux?pas:0)
if(!regTient(s,a,id,x,y))return false
q.x=regArrondi(x);q.y=regArrondi(y)
return true}// Entre rivaux, on se repousse sans se bloquer : chacun cède la même part, donc personne ne tient un passage en restant dedans.
function regEcarte(s,a,id){const q=s.pl[id]
for(const o of a.players){const w=s.pl[o.id]
if(o.id===id||!w.enJeu||amis(a,id,o.id))continue
const ex=q.x-w.x,ey=q.y-w.y,e=Math.hypot(ex,ey)
if(e>=2*CORPS)continue
const f=Math.min(REG_POUSSEE,(2*CORPS-e)/2),nx=e>0.01?ex/e:(id<o.id?1:-1),ny=e>0.01?ey/e:0
if(regTient(s,a,id,q.x+nx*f,q.y+ny*f)){q.x=regArrondi(q.x+nx*f);q.y=regArrondi(q.y+ny*f)}if(regTient(s,a,o.id,w.x-nx*f,w.y-ny*f)){w.x=regArrondi(w.x-nx*f);w.y=regArrondi(w.y-ny*f)}}}// Où est ce que nomme une cible : { x, y, r, pv, de } ; r est un demi-côté pour une case, un rayon pour un corps.
function lisCible(s,ref){const n=+(ref||'').slice(1)
if(!ref)return null
if(ref[0]==='j'){const q=s.pl[n];return q&&q.enJeu?{x:q.x,y:q.y,r:CORPS,pv:q.energie,de:n}:null}if(ref[0]==='g'||ref[0]==='t'){const o=(ref[0]==='g'?s.ga:s.te).find((e)=>e.n===n)
return o&&o.pv>0&&o.etat!=='sous'?{x:o.x,y:o.y,r:o.r||CORPS,pv:o.pv,de:ref[0]==='g'?o.de:-1}:null}if(ref[0]==='c'){if(!vif(s,n))return null
const[x,y]=centre(s,s.base[n].k)
return{x,y,r:0.5,pv:s.co[n].pv,de:n}}const[x,y]=centre(s,n),o=s.cases[n]
if(o&&o.g!==CHOSE.ruine)return{x,y,r:0.5,pv:o.pv,de:maitre(o)}
const t=o?null:s.pieges.find((e)=>e.k===n)
return t?{x,y,r:0.5,pv:PV.piege,de:t.de}:null}
/*
	* NOTE 2026-12-27 : en battle, tous les cœurs restent fermés pendant qu'on se prépare. Avec 1 PV gardé jusqu'à 0:40, un assaut dès la
	* première seconde sortait un débutant à 0:41 ; et marteler sans rien obtenir se lisait comme une panne. On peut déjà se battre,
	* vider une mine, casser une tourelle. Aux tours, le dernier PV seul est gardé.
	*/
const regOuvert=(s,h)=>vif(s,h)&&s.co[h].ferme<=0&&(s.phase>0||(s.tours&&s.co[h].pv>1))// Le cœur rival fermé contre lequel id pousse, ou -1.
function regVolets(s,a,id){const q=s.pl[id],k=caseDe(s,q.x+q.fx*(CORPS+0.1),q.y+q.fy*(CORPS+0.1)),h=s.ensemble||k<0?-1:regCoeurEn(s,k)
return h>=0&&vif(s,h)&&!amis(a,id,h)&&!regOuvert(s,h)?h:-1}const regDevant=(q,x,y)=>{                                     // dans le quart de tour devant
const lx=x-q.x,ly=y-q.y,av=lx*q.fx+ly*q.fy
return av>0&&av>=Math.abs(lx*q.fy-ly*q.fx)}// Personne, puis garde ou Terne, puis ce qui arrête la marche (construction, rocher, coffre, piège guetté, cœur).
function devant(s,a,id){const q=s.pl[id]
let ref='',dm=Infinity
const voir=(r,x,y,rayon)=>{const d=Math.hypot(x-q.x,y-q.y)-Math.max(0,rayon-CORPS)
if(d<=MARTEAU.porteeVoir&&d<dm&&regDevant(q,x,y)){dm=d;ref=r}}
for(const p of a.players){const w=s.pl[p.id]
if(w.enJeu&&w.abri<=0&&!amis(a,id,p.id))voir('j'+p.id,w.x,w.y,CORPS)}if(ref)return ref
for(const g of s.ga)if(g.pv>0&&!amis(a,id,g.de))voir('g'+g.n,g.x,g.y,CORPS)
for(const t of s.te)if(t.pv>0)voir('t'+t.n,t.x,t.y,t.r||CORPS)
if(ref||q.pou<=0)return ref
const loin=CORPS+0.1                                           // le milieu du corps d'abord, puis ses deux bords
for(const e of[0,-CORPS,CORPS]){const k=caseDe(s,q.x+q.fx*loin+q.fy*e,q.y+q.fy*loin+q.fx*e)
if(k<0||k===caseDe(s,q.x,q.y))continue
const h=regCoeurEn(s,k)
if(h>=0&&!s.ensemble&&!amis(a,id,h)&&regOuvert(s,h))return'c'+h
if((s.cases[k]&&h<0&&regFerme(s,a,id,k))||regPiege(s,a,id,k))return'k'+k}return''}
/*
	* Le coup de marteau. Le lever est annoncé (E11), et pendant ce temps on marche : un quart de tour ne change rien, tourner le dos
	* à sa cible annule. La cible sortie de portée à l'instant du coup l'évite. NOTE 2026-12-28 : lâcher n'annule plus. Qui tapotait contre
	* une caisse levait le marteau à chaque appui et n'a jamais frappé une seule fois en dix secondes.
	*/
function frappe(s,a,id){const q=s.pl[id]
if(!q.enJeu||a.frozen(a.players[id]))return
if(q.rep>0){q.rep--;return}if(q.lev===0){const ref=q.pou===0||q.leve>0?'':devant(s,a,id)   // un coup ne se lève que pouce posé
if(!ref&&q.pou%PAS_S===REG_VOLET&&regVolets(s,a,id)>=0)atoNon(s,a,id,'ferme')
if(!ref||(q.pou<MARTEAU.pousse&&'kc'.includes(ref[0])))return
q.cible=ref;q.lev=signe(a,MARTEAU.leve)
return}const c=lisCible(s,q.cible)
const lx=c?c.x-q.x:0,ly=c?c.y-q.y:0,av=lx*q.fx+ly*q.fy
if(!c||-av>Math.abs(lx*q.fy-ly*q.fx)){q.lev=0;q.cible='';return}if(--q.lev>0)return
const ref=q.cible
q.cible=''
q.rep=Math.max(6,MARTEAU.cycle-signe(a,MARTEAU.leve))
if(!regTouche(q,c,ref))return
if(!regNeutre(s,ref))q.abri=0                                 // s'en prendre à quelqu'un met fin à sa propre protection, pas ouvrir une caisse
blesse(s,ref,atoForce(s,id,ref),id,'marteau')
son(s,a,atoForce(s,id,ref)>1?'fort':'coup'+(1+s.pas%3))       // un coup double s'entend plus grave (90, sound)
fx(s,'coup',q.x+(c.x-q.x)*0.6,q.y+(c.y-q.y)*0.6,id,'',atoForce(s,id,ref))}// Un corps se touche centre à centre ; une case, à son bord : la même longueur de bras dans les deux cas.
const regTouche=(q,c,ref)=>'kc'.includes(ref[0])
?Math.max(Math.abs(c.x-q.x),Math.abs(c.y-q.y))<=MARTEAU.porteeTouche+0.16
:Math.hypot(c.x-q.x,c.y-q.y)-Math.max(0,c.r-CORPS)<=MARTEAU.porteeTouche
const blesse=(s,ref,n,par,cause)=>{if(ref&&n>0)s.coups.push({ref,n,par,cause})}
/*
	* Tous les coups du pas, ensemble. Les gens d'abord, les cœurs ensuite : qui tombe au pas même où son cœur casse se relève pour
	* sa dernière vie au lieu de sortir. Avant 1,7 s, seuls les rochers et les coffres se cassent (E22).
	*/
function applique(s,a){regRuines(s,a)
const neuf=!s.tours&&s.pas<a.realSeconds(REG_GRACE),par={}
for(const c of s.coups){if(neuf&&!regNeutre(s,c.ref))continue
if(par[c.ref])par[c.ref].push(c)
else par[c.ref]=[c]}s.coups=[]
const refs=Object.keys(par),sorte=(l)=>refs.filter((r)=>r[0]===l)
const tombes=[]
for(const ref of sorte('j'))regBlesse(s,a,+ref.slice(1),par[ref],tombes)
for(const ref of sorte('g'))regGarde(s,a,+ref.slice(1),par[ref])
for(const ref of sorte('t'))regTerne(s,a,+ref.slice(1),par[ref])
for(const[id,c]of tombes)tombe(s,a,id,c.par,c.cause)
for(const ref of sorte('k'))regChose(s,a,+ref.slice(1),par[ref])
for(const ref of sorte('c'))regCoeur(s,a,+ref.slice(1),par[ref])
regRallume(s,a)}// NOTE 2026-12-28 : une flamme ne se rallume qu'une fois tous les cœurs du pas jugés. Donnée aussitôt, elle sauvait le second de deux
// cœurs brisés ensemble, et la place assise décidait lequel.
// NOTE 2026-12-29 (D-619) : les vies de nuit se comptent ici aussi, gains et pertes du pas ensemble. L'un après l'autre, à zéro,
// prendre puis perdre ne laissait rien et perdre puis prendre laissait une vie : la place assise décidait.
function regRallume(s,a){const rend=s.coups.filter((c)=>c.ref[0]==='r'),vies={}
s.coups=s.coups.filter((c)=>c.ref[0]!=='r')
for(const c of rend)vies[c.ref.slice(1)]=(vies[c.ref.slice(1)]||0)+(c.cause==='perd'?-1:1)
for(const cle of Object.keys(vies))regVieNuit(s,a,+cle,vies[cle])
for(const c of rend){if(c.cause==='perd')continue
const id=+c.ref.slice(1),co=s.co[id]
if(!vif(s,id)||co.pv>co.max-PV.cristal)continue
co.pv+=PV.cristal
fx(s,'allume',...centre(s,s.base[id].k),id)}}// Ni gain ni perte en silence (J10, D-441) : la vie ne servira que la nuit, on la dit donc à l'instant. « Dernière vie » passe avant.
function regVieNuit(s,a,id,n){const avant=s.prime[id]
s.prime[id]=Math.max(0,Math.min(PRIME_MAX,avant+n))
if(s.prime[id]>avant)a.tell(a.players[id],'+'+s.prime[id]+(s.prime[id]>1?' vies':' vie')+' pour la nuit',{art:'item:force'})
else if(s.prime[id]<avant&&vif(s,id))a.tell(a.players[id],'Vie de nuit perdue',{art:'item:force'})}const regNeutre=(s,ref)=>{const o=ref[0]==='k'?s.cases[+ref.slice(1)]:null
return!!o&&(o.g===CHOSE.rocher||o.g===CHOSE.coffre)}
const regSomme=(l)=>l.reduce((n,c)=>n+c.n,0)// Qui frappe et qui est frappé ne sont plus au calme : c'est ce qui retient le soin et la prise d'une voie.
function regDonne(s,a,l){for(const c of l){if(c.par<0||c.cause!=='marteau')continue
const q=s.pl[c.par]
q.calme=0
if(chez(s,c.par,q.x,q.y))fait(s,c.par,'veille',1)
if(avec(s,c.par)>=2)fait(s,c.par,'troupe',1)}}
/*
	* Une seule perte par personne et par pas : le plus fort coup, à égalité le premier inscrit (F30). Puis un court répit : seuls passent
	* la nuit et ce qui s'annonce au sol (encre, piège), qu'on a eu le temps de voir venir.
	*/
function regBlesse(s,a,id,l,tombes){const q=s.pl[id]
l=l.filter((c)=>c.par<0||!amis(a,c.par,id))
if(!q.enJeu||q.abri>0||!l.length)return
const c=l.reduce((m,o)=>(o.n>m.n?o:m))
regDonne(s,a,l)
q.calme=0
if(!s.ensemble&&!s.tours){if(q.choc>0&&c.n<2&&c.cause!=='nuit')return
if(c.cause!=='nuit')q.choc=REPIT}q.energie=Math.max(0,q.energie-c.n)
son(s,a,'hit',{seat:id})
vibre(s,id,120)
if(q.energie===0)tombes.push([id,c])
else regRecule(s,a,q,id,l)}function regRecule(s,a,corps,id,l){const c=l.find((o)=>o.cause==='marteau'&&o.par>=0&&atoRecul(s,o.par)>0)
if(!c)return
const p=s.pl[c.par],[dx,dy]=franche(corps.x-p.x,corps.y-p.y)
if(dx||dy)atoRepousse(s,a,corps,id,dx,dy,atoRecul(s,c.par))}function regGarde(s,a,n,l){const g=s.ga.find((e)=>e.n===n)
l=l.filter((c)=>c.par<0||!g||!amis(a,c.par,g.de))
if(!g||!l.length)return
regDonne(s,a,l)
g.pv-=regSomme(l)
if(g.pv>0){regRecule(s,a,g,g.de,l);return}s.ga=s.ga.filter((e)=>e!==g)
if(s.nee[g.de]<=0)s.nee[g.de]=GARDE.naissance
fx(s,'choc',g.x,g.y,g.de)}// La mort d'un Terne (ce qu'il laisse, ce qu'il libère) est au module 55 : ici, il ne perd que ses PV.
function regTerne(s,a,n,l){const t=s.te.find((e)=>e.n===n)
if(!t||t.pv<=0)return
regDonne(s,a,l)
for(const c of l)t.pv=Math.max(0,t.pv-bosTouche(s,a,t,c.n,c.par,c.cause))}// Le premier coup d'un assaut réveille son maître où qu'il soit ; s'il est à côté, il le voit déjà.
function regAlarme(s,a,id,x,y){const q=s.pl[id],loin=!q.enJeu||dist2(q.x,q.y,x,y)>9
if(loin&&s.pas-s.son.alarme[id]>=REG_ALARME){son(s,a,'alarme',{seat:id})}s.son.alarme[id]=s.pas}function regChose(s,a,k,l){const o=s.cases[k],[x,y]=centre(s,k)
if(!o||o.g===CHOSE.ruine){const t=s.pieges.find((e)=>e.k===k),c=t&&l.find((e)=>e.par<0||!amis(a,e.par,t.de))
if(c)casse(s,a,k,c.par)
return}// Une tourelle retournée par la Clé revient à son maître au premier coup des siens, sans en souffrir.
const rend=o.vole&&l.find((c)=>c.par>=0&&amis(a,c.par,o.de))
if(rend){delete o.vole
geste(s,rend.par,'reprise',s.tours?30:0)
fx(s,'cle',x,y,o.de)
return}const biens=o.g<=CHOSE.mine,m=biens?maitre(o):-1
if(biens)l=l.filter((c)=>c.par<0||!amis(a,c.par,m))
if(!l.length)return
if(biens){regDonne(s,a,l)
if(m>=0&&l.some((c)=>c.par>=0))regAlarme(s,a,m,x,y)
if(o.g===CHOSE.mine)for(const c of l){if(c.par<0||o.n<=0)continue
o.n--
tas(s,k,'pierre',1)
fait(s,c.par,'vol',1)
son(s,a,'vol',{seat:m})}}o.pv-=regSomme(l)
if(o.pv>0)return
casse(s,a,k,l.reduce((v,c)=>(c.n>v.n?c:v)).par)}// Rien ne se perd dans ce qui casse : débris, pierres de la mine, atout du coffre tombent là, à qui les touche.
function casse(s,a,k,par){const o=s.cases[k],[x,y]=centre(s,k)
if(!o){s.pieges=s.pieges.filter((t)=>t.k!==k);fx(s,'casse',x,y,-1);return}if(o.g===CHOSE.coffre)ouvre(s,a,k,par)
s.cases[k]=null
fx(s,'casse',x,y,o.de)
if(o.g===CHOSE.coffre){orDe(s,a,'coffre',k);return}if(o.g===CHOSE.rocher){const r=s.rochers.find((e)=>e.k===k)
if(r)r.t=ROCHER.repousse
tas(s,k,'pierre',ROCHER.pierres)
orDe(s,a,'rocher',k)
return}tas(s,k,'pierre',(o.g===CHOSE.tourelle?2:1)+(o.g===CHOSE.mine?o.n:0))
if(par>=0){fait(s,par,'murs',1)
if(o.g===CHOSE.mine)fait(s,par,'vol',o.n)
if(o.g===CHOSE.tourelle&&!s.ensemble)tas(s,k,'eclat',o.niv)      // une lueur par étage : ouvrir une base rapporte
}if(o.de>=0&&(par>=0||s.ensemble)){                       // l'usure a son propre son, un seul pour tous les murs
son(s,a,'croule',{seat:o.de})}}// Une base morte s'écroule du bord vers le cœur, en silence : le fracas du cœur a tout dit.
function regRuines(s,a){for(let k=0;k<s.cases.length;k++){const o=s.cases[k]
if(!o||o.g!==CHOSE.ruine||--o.t>0)continue
s.cases[k]=null
tas(s,k,'pierre',1)
fx(s,'casse',...centre(s,k),-1)}}function regEcroule(s,id){const h=s.base[id].k,siens=[]
for(let k=0;k<s.cases.length;k++){const o=s.cases[k]
if(o&&o.g<=CHOSE.mine&&o.de===id)siens.push([dist2(colDe(s,k),ligDe(s,k),colDe(s,h),ligDe(s,h)),k])}const max=Math.max(1,...siens.map((e)=>e[0]))
for(const[d,k]of siens){const t=s.tours?1:Math.max(1,Math.round(RUINE*(1-d/max*0.8)))
s.cases[k]={g:CHOSE.ruine,de:-1,niv:s.cases[k].niv,pv:0,eveil:0,t,n:0}}}const regCran=(pv)=>Math.ceil(pv/PV.cristal)                   // cristaux encore debout
/*
	* Un cœur reçoit d'abord les coups, puis l'usure du même pas : un cristal pris au marteau n'est jamais volé par la nuit.
	* Les coups du pas s'arrêtent au cristal en cours, mais chacun compte en entier pour savoir qui a fait le travail.
	*/
function regCoeur(s,a,h,l){const co=s.co[h]
if(!vif(s,h))return
const coups=l.filter((c)=>c.cause!=='usure'&&c.cause!=='froisse'&&(c.par<0||(!s.ensemble&&!amis(a,c.par,h))))
if(coups.length&&s.ensemble){regCommun(s,a,co,coups);return}if(coups.length&&regOuvert(s,h)){const sol=(regCran(co.pv)-1)*PV.cristal,bas=s.phase===0?Math.max(1,sol):sol
regFrappeCoeur(s,a,h,coups)
const avant=co.pv
co.pv=Math.max(bas,avant-regSomme(coups))
const moitie=sol+PV.cristal/2
if(co.pv===sol){const par=regAuteur(s,h,coups)
co.ote.fill(0)
if(sol===0)brise(s,a,h,par)
else cristal(s,a,h,par)}else if(avant>moitie&&co.pv<=moitie)son(s,a,'fele',{seat:h})}const use=regSomme(l.filter((c)=>c.cause==='usure'))
if(!use||!vif(s,h))return
const cran=regCran(co.pv)
co.pv=Math.max(0,co.pv-use)
if(regCran(co.pv)<cran)co.ote.fill(0)
if(co.pv===0)brise(s,a,h,-1)}function regFrappeCoeur(s,a,h,coups){const co=s.co[h],[x,y]=centre(s,s.base[h].k)
regDonne(s,a,coups)
regAlarme(s,a,h,x,y)// « Château attaqué » ne disait pas par qui, donc ni à qui répondre ni de quel côté courir (T31).
const par=coups[0].par
if(co.calme>=COEUR.calme){a.tell(a.players[h],par>=0?a.players[par].name.slice(0,8)+' t\'attaque':'Fortin attaqué',{art:'item:coeur'});vibre(s,h,200)}co.calme=0
for(const c of coups)if(c.par>=0){co.ote[c.par]+=c.n;fait(s,c.par,'assaut',c.n)}}// Le cœur commun de l'aventure : ni cristaux ni fermeture. Ce qui suit sa chute (reprise ou fin) est au module 50.
function regCommun(s,a,co,coups){co.pv=Math.max(0,co.pv-regSomme(coups))
co.calme=0
son(s,a,'fele')
for(const p of a.players)vibre(s,p.id,120)}// Le plus gros travail, puis le dernier coup. Encore à égalité, la main tourne avec l'heure : jamais avec la place.
// NOTE 2026-12-29 (2.16.0) : un éliminé qui avait fait le gros du travail recevait le cœur qu'un autre finissait, vie de nuit comprise, et
// le vivant n'avait rien. Il ne compte que si personne d'autre n'y a touché : tombé au pas même de son dernier coup, il l'a bien cassé.
function regAuteur(s,h,coups){const tout=s.co[h].ote,reste=tout.map((v,id)=>(s.pl[id].sorti?0:v)),o=reste.some((v)=>v>0)?reste:tout,max=Math.max(...o),du=(id)=>regSomme(coups.filter((c)=>c.par===id))
let mains=o.map((v,id)=>id).filter((id)=>o[id]===max&&max>0)
const fort=Math.max(...mains.map(du))
mains=mains.filter((id)=>du(id)===fort)
return mains.length?mains[(s.pas+h)%mains.length]:-1}// Un cœur déjà pris ne compte plus, sauf quand il n'y en a pas d'autre : sinon le voisin d'un joueur qui se laisse faire gagnerait tout.
const regCompte=(s,a,h,par)=>!(s.pris[par]&(1<<h))||s.base.filter((b,i)=>!amis(a,par,i)).length<2
/*
	* Ce que rapporte un cristal. La première fois à ce cœur : trois éclats, un point et un garde pour la nuit, et un des miens se
	* rallume. Ensuite, un éclat. NOTE 2026-12-27 : sans cela, bâtir sans jamais attaquer gagnait deux à trois fois sa part. Qui le perd rend un
	* de ses points (regPerd).
	*/
function regGagne(s,a,h,par){if(par<0)return
const compte=regCompte(s,a,h,par),n=s.pris[par]&(1<<h)?COEUR.suite:COEUR.eclats,q=s.pl[par]
s.pris[par]|=1<<h
if(compte)s.coups.push({ref:'r'+par,n:0,par,cause:'allume'})       // cœur et vie de nuit, rendus par regRallume à la fin du pas
const[x,y]=centre(s,s.base[h].k),[dx,dy]=franche(x-q.x,y-q.y)
const pied=caseDe(s,q.x,q.y),k=caseDe(s,q.x+dx,q.y+dy)
tas(s,q.enJeu?(k>=0&&passe(s,a,par,k)?k:pied):s.base[h].seuil,'eclat',n)}// Sans rien à perdre, le meneur s'abritait et le dernier n'avait rien à lui reprendre (D-619). Prise par un rival seulement, jamais par
// l'usure, qui touche tout le monde ; et plus une fois la nuit tombée, où les vies sont déjà données.
const regPerd=(s,id)=>{if(!balNoir(s))s.coups.push({ref:'r'+id,n:0,par:id,cause:'perd'})}// Frapper pendant que le maître est à terre : toute la partie tient dans ce choix-là, et rien ne disait qu'on l'avait réussi.
const regMoment=(s,h,par)=>{if(par>=0&&!s.pl[h].enJeu&&!s.pl[h].sorti)geste(s,par,'moment',s.tours?30:0)}// Battre de sa main celui qui vient de frapper mon château, encore devant.
function regDefend(s,id,par,cause){if(par<0||cause!=='marteau'||s.ensemble||!vif(s,par)||!(s.co[par].ote[id]>0))return
if(dist2(s.pl[id].x,s.pl[id].y,...centre(s,s.base[par].k))<=12.25)geste(s,par,'defend',s.tours?30:0)}function regSouffle(s,a,h){const[x,y]=centre(s,s.base[h].k),loin=(COEUR.souffle+0.5)*(COEUR.souffle+0.5)
const chasse=(corps,id)=>{if(amis(a,h,id)||dist2(x,y,corps.x,corps.y)>loin)return
const[dx,dy]=franche(corps.x-x,corps.y-y)
atoRepousse(s,a,corps,id,dx,dy,COEUR.souffle)}
for(const p of a.players)if(s.pl[p.id].enJeu)chasse(s.pl[p.id],p.id)
for(const g of s.ga)chasse(g,g.de)}// Il se ferme aussitôt, et plus longtemps à chaque flamme : un assaut en prend une, et qui s'acharne sur une seule base voit son cœur
// clos vingt-quatre secondes au lieu de douze. Sans cela, un voisin décidé éteignait un débutant avant 1:20.
function cristal(s,a,id,par){const[x,y]=centre(s,s.base[id].k),reste=regCran(s.co[id].pv)
regMoment(s,id,par)
regGagne(s,a,id,par)
regSouffle(s,a,id)
s.co[id].ferme=COEUR.ferme*(1+s.faits[id].cristaux)
fait(s,id,'cristaux',1)// Le coupable, que le guide désigne d'abord (78, lecAttaque) ; lui reprendre un cœur solde le compte. Aucune règle ne le lit.
if(par>=0){s.faits[id].prisPar=par;if(s.faits[par].prisPar===id)s.faits[par].prisPar=-1}// Un cœur du château est une vie : la même bande que pour une chute, avec qui l'a pris (V16, Y5).
if(par>=0)regPerd(s,id)
if(par>=0)a.cause(a.players[id],REG_CAUSES.cristal,a.players[par],{life:true})
a.shake(0.3)
regGel(s,a,id,3)
fx(s,'cristal',x,y,id)
son(s,a,'cran',{seat:id,step:Math.max(0,regCran(s.co[id].max)-reste-1)*3})}// Cœur cassé par quelqu'un, ou éteint par la nuit (par = -1). Éteint : ni souffle ni gain, et les gardes emmenés restent.
function brise(s,a,id,par){const co=s.co[id],[x,y]=centre(s,s.base[id].k),f=s.faits[id],q=s.pl[id]
co.pv=0;co.ferme=0;co.mort=Math.max(1,s.tours?s.tt.tour:s.pas)
regMoment(s,id,par)
f.coeurPar=par
if(par>=0){f.vide=postes(s,id)===0&&(!q.enJeu||dist2(q.x,q.y,x,y)>36)
regGagne(s,a,id,par)
regPerd(s,id)
regSouffle(s,a,id)
fait(s,id,'cristaux',1)
a.cause(a.players[id],REG_CAUSES.brise,a.players[par],{life:true})
a.shake(0.6)
regGel(s,a,id,6)
son(s,a,'brise')
a.highlight({who:id,by:par,label:'Fortin cassé'})}vibre(s,id,400)
fx(s,par<0?'eteint':'brise',x,y,id)
s.ga=s.ga.filter((g)=>g.de!==id||(par<0&&g.avec))
s.nee[id]=0
regEcroule(s,id)
if(!q.sorti){derniere(s,a,id)
a.tell(a.players[id],'Dernière vie')}}
/*
	* Une chute. Tant que son cœur tient, il reviendra ; sinon, il sort. Tombé deux fois sous la même main en 20 s, il ne lâche plus
	* rien : deux complices ne se versent pas une fortune.
	*/
function tombe(s,a,id,par,cause){const q=s.pl[id],f=s.faits[id],p=a.players[id]
regDefend(s,id,par,cause)
if(!vif(s,regCle(s,id))&&!s.ensemble){finSort(s,a,id,par,cause);return}const redonne=par>=0&&f.par===par&&s.pas-f.parT<TOMBE.donneur
q.enJeu=false;q.energie=0;q.lev=0;q.cible=''
if(s.tours)q.retour={court:1,moyen:2,long:3}[a.opt.attente]
else q.retour=a.realSeconds(s.ensemble?ATTENTE.court:ATTENTE[a.opt.attente])
if(!s.ensemble&&!redonne)lache(s,a,id,PERTE[a.opt.perte])
if(par>=0){f.par=par;f.parT=s.pas}// Qui gagne un duel reprend son souffle : à un d'énergie, il rentrait se soigner au lieu de courir au cœur ouvert (garAssis).
if(par>=0&&!redonne&&!s.tours&&!s.ensemble&&s.pl[par].enJeu&&s.pl[par].energie<ENERGIE){const v=s.pl[par]
v.energie=ENERGIE
fx(s,'allume',v.x,v.y,par)}renvoie(s,a,id)
fx(s,'tombe',q.x,q.y,id)
son(s,a,'tombe',{seat:id})
a.cause(p,REG_CAUSES[cause],par>=0?a.players[par]:null,{life:true})
a.took(par>=0?a.players[par]:null,p,'out')
a.took(null,p,'back')// Le téléphone ne décompte que ces deux formes, mot pour mot (E17).
// Aux tours, celui de la chute est ôté dès sa cloche : on n'annonce que ceux qu'on passera vraiment dehors.
if(s.tours){if(q.retour>1)a.tell(p,'RETOUR DANS '+(q.retour-1)+(q.retour>2?' TOURS':' TOUR'))}else a.tell(p,'RETOUR DANS '+(s.ensemble?ATTENTE.court:ATTENTE[a.opt.attente])+' S')}function revient(s,a,id){regFiche(s,a,id)
const q=s.pl[id],p=a.players[id]
q.abri=a.realSeconds(TOMBE.abri)
fx(s,'revient',q.x,q.y,id)
son(s,a,'revient',{seat:id})
a.took(null,p,'back')
a.tell(p,'DE RETOUR')}// La même dernière vie pour tous : qui défendait à 1 d'énergie n'est pas puni d'être resté debout (§2.6).
function derniere(s,a,id){if(!s.pl[id].enJeu){revient(s,a,id)
if(balNoir(s))garNuit(s,a,id)}const q=s.pl[id]
q.energie=Math.max(q.energie,ENERGIE+(balNoir(s)?s.prime[id]:0))     // elle peut commencer au pas même où la nuit tombe
q.abri=Math.max(q.abri,a.realSeconds(TOMBE.abri))
q.retour=0}const regMoins=(v)=>(v>0?v-1:0)// Un pas de toutes les durées d'une place, et de son cœur. Le soin demande le calme et son propre cœur : la nuit n'en donne plus.
function compteurs(s,a,id){const q=s.pl[id]
if(!s.ensemble)regRefait(s,id)
if(q.sorti)return
s.faits[id].oisif++
if(q.nonT>0&&--q.nonT===0)q.non=''
if(!q.enJeu){if(q.retour>0&&--q.retour===0)revient(s,a,id)
return}for(const cle of['abri','lent','arret','repit','choc','muetB'])q[cle]=regMoins(q[cle])
if(!s.ensemble&&!vif(s,id))fait(s,id,'sansCoeur',1)
q.calme++
const chezLui=s.ensemble?dist2(q.x,q.y,...centre(s,s.base[0].k))<CHEZ_SOI*CHEZ_SOI:chez(s,id,q.x,q.y)
if(chezLui&&q.energie<ENERGIE&&q.calme>=4*PAS_S&&(q.calme-4*PAS_S)%PAS_S===0)q.energie++}// Le cristal entamé se refait, jamais un cristal cassé ; en phase 2, plus rien ne se refait.
function regRefait(s,id){const co=s.co[id]
if(!vif(s,id))return
co.ferme=regMoins(co.ferme)
co.calme++
if(s.phase>1||co.pv%PV.cristal===0||co.calme<COEUR.calme||(co.calme-COEUR.calme)%COEUR.refait!==0)return
co.pv++
if(co.pv%PV.cristal===0)co.ote.fill(0)}// Bâtir ici, payer, ramasser, et ce qui pousse tout seul : tas, sources, mines, rochers (CONTRAT §2.2, §2.4, §4.4).
// Une seule vérité pour A : `ici`. Le fantôme la dessine, le geste la joue, l'IA la lit ; un écart entre les trois serait
// un prix annoncé et un autre payé.
const BAT_BORD=0.14                                                // case : 2 px, tolérance d'un pied à cheval
const BAT_LIEU={occupe:1,ici:1,haut:1}                      // refus qui tiennent à la case : la voisine peut convenir
const BAT_PV=[0,PV.mur,PV.tourelle,PV.mine]
const BAT_DELAI={suite:0.2,reparer:0.8,frais:0.4,occupe:0.1,icone:0.2}   // secondes à la montre (gestes.md §9)
const BAT_NEUF=60                                                  // pas pendant lesquels une pose se dessine encore toute neuve
const batCoeur=(s,id)=>(s.ensemble?0:id)
const batBien=(o)=>o&&o.g<=CHOSE.mine
function biens(s,id){const b={murs:0,tourelles:0,mines:0,pieges:0,total:0}
for(const o of s.cases){if(!o||o.de!==id)continue
if(o.g===CHOSE.mur)b.murs++
else if(o.g===CHOSE.tourelle)b.tourelles++
else if(o.g===CHOSE.mine)b.mines++}for(const t of s.pieges)if(t.de===id)b.pieges++
b.total=b.murs+b.tourelles+b.mines+b.pieges
return b}// Un cœur mort ne protège plus son coin : on peut alors y bâtir, dalles exceptées.
function proche(s,a,k,id){if(s.ensemble)return false
const[x,y]=centre(s,k)
return s.base.some((b,i)=>{if(amis(a,id,i)||!vif(s,i))return false
const[cx,cy]=centre(s,b.k)
return dist2(x,y,cx,cy)<CHEZ_SOI*CHEZ_SOI})}function chez(s,id,x,y){const i=batCoeur(s,id)
if(!vif(s,i))return false
const[cx,cy]=centre(s,s.base[i].k)
return dist2(x,y,cx,cy)<CHEZ_SOI*CHEZ_SOI}// ----- Ce que ferait A -----
const batNon=(k,non,n)=>({non,n:n||0,k})// Le prix se vérifie en dernier : « il manque 2 » sur une case où rien ne se bâtit enverrait chercher du carton pour rien.
function batPaie(s,id,k,fait,prix,mat){const reste=prix-s.bourse[id][mat]
return reste>0?batNon(k,'manque',reste):{fait,prix,mat,k}}function batDalles(s,a,id,k){const c=s.co[0],v=s.av
if(v&&v.etat==='accalmie'&&c.pv<c.max&&(v.rendu||0)<AV.renduMax&&s.bourse[id].pierre>=AV.rendre){return{fait:'rendre',prix:AV.rendre,mat:'pierre',k}}if(!s.faits[id].poses||!garQuota(s,a,id))return batNon(k,'ici')
if(!avec(s,id)&&!postes(s,id))return batNon(k,'manque',2)
return{fait:'gardes',prix:0,mat:'',k}}// Plafonds : en battle, dix choses en tout ; en aventure, chaque sorte a le sien, selon l'effectif.
function batPlein(s,id,g){const b=biens(s,id),n=s.pl.length
if(g===CHOSE.mine){if(b.mines>=MAX.mines)return MAX.mines}if(g===CHOSE.tourelle){const m=s.av?AV.tourelles[n]:MAX.tourelles
return b.tourelles>=m?m:0                                  // le mur compte déjà dans le total
}if(!s.av)return b.total>=MAX.biens?MAX.biens:0
return g===CHOSE.mur&&b.murs>=AV.murs[n]?AV.murs[n]:0}const batRival=(s,a,id,k)=>s.pl.some((q,j)=>q.enJeu&&!amis(a,id,j)&&caseDe(s,q.x,q.y)===k)||s.te.some((t)=>t.pv>0&&caseDe(s,t.x,t.y)===k)// Ma chose, ou celle d'un allié. `plein` : la traiter comme intacte (tolérance de l'icône qui vient de changer).
function batSur(s,a,id,k,o,plein){if(o.vole||!amis(a,id,o.de))return batNon(k,'ici')          // une tourelle retournée ne se nourrit pas : elle va repartir
if(o.pv<BAT_PV[o.g]&&!plein)return batPaie(s,id,k,'reparer',PRIX.reparer,'pierre')
if(o.g===CHOSE.mine||o.niv>=3)return batNon(k,'haut')
if(o.de!==id)return batNon(k,'ici')
if(o.g===CHOSE.mur){const m=batPlein(s,id,CHOSE.tourelle)
return m?batNon(k,'plein',m):batPaie(s,id,k,'tourelle',PRIX.tourelle,'pierre')}return s.voie[id]?batPaie(s,id,k,'niveau',PRIX.niveau[o.niv+1],'eclat'):batNon(k,'voie')}
/*
	* Cases promises : le rocher qui repousse là, le coffre annoncé là. Un mur posé dessus privait un voisin de son carton ou de son atout
	* pour toute la partie, un équipier compris, sans que rien ne le dise.
	*/
const batPromise=(s,k)=>s.rochers.some((q)=>q.k===k)||s.zones.some((z)=>z.g==='coffre'&&caseDe(s,z.x,z.y)===k)// Le coin d'un allié : plus près de son cœur que du mien. Il doit rester maître de sa base.
function batChezAllie(s,a,k,id){if(s.ensemble)return false
const c=centre(s,k),loin=(i)=>dist2(c[0],c[1],...centre(s,s.base[i].k))
return s.base.some((b,i)=>i!==id&&amis(a,id,i)&&vif(s,i)&&loin(i)<CHEZ_SOI*CHEZ_SOI&&loin(i)<loin(id))}const batInterdit=(s,a,id,k)=>s.decor[k]!=='.'||proche(s,a,k,id)||batPromise(s,k)||batChezAllie(s,a,k,id)||s.base.some((b)=>b.k===k||dalles(s,b.k).includes(k))||s.sources.some((q)=>q.k===k||voisines(s,q.k).includes(k))// Ce que ferait A sur la case k, où que soient les pieds de id : les tours la posent sous le fantôme.
function batIci(s,a,id,k,plein){if(k<0)return batNon(k,'ici')
const c=batCoeur(s,id),b=s.base[c]
if(vif(s,c)&&(k===b.k||dalles(s,b.k).includes(k)))return batDalles(s,a,id,k)
if(!vif(s,c))return batNon(k,'ici')
if(s.phase===2)return batNon(k,'tard')
const o=s.cases[k]
if(batRival(s,a,id,k))return batNon(k,'occupe')
if(batBien(o))return batSur(s,a,id,k,o,plein)
if(o)return batNon(k,'ici')
const f=s.base.findIndex((q)=>q.filons.includes(k)),g=f<0?CHOSE.mur:CHOSE.mine
if(f>=0?!s.ensemble&&f!==id:batInterdit(s,a,id,k))return batNon(k,'ici')
const m=batPlein(s,id,g)
if(m)return batNon(k,'plein',m)
return f<0?batPaie(s,id,k,'mur',PRIX.mur,'pierre'):batPaie(s,id,k,'mine',PRIX.mine,'pierre')}// À cheval sur deux cases, la mienne refuse et celle vers où je marche accepte : c'est la seconde que je voulais.
function ici(s,p,a){const q=s.pl[p.id],k=caseDe(s,q.x,q.y),r=batIci(s,a,p.id,k)
if(!r.non||!BAT_LIEU[r.non]||s.tours)return r
const v=caseDe(s,q.x+q.fx*BAT_BORD,q.y+q.fy*BAT_BORD)
if(v<0||v===k)return r
const autre=batIci(s,a,p.id,v)
return autre.non||autre.fait==='gardes'?r:autre}// ----- Jouer A -----
// L'appui attend au lieu de se tromper : délai du geste d'avant, mur posé à l'instant en courant, rival qui s'en va.
function batTient(s,a,id,r){const q=s.pl[id],n=(t)=>a.realSeconds(t)
if(q.mainA>0)return q.mainA
if(r.non==='occupe')return n(BAT_DELAI.occupe)
if(r.fait==='reparer')return q.mainR>0?q.mainR:0
return 0}// NOTE 2026-12-28 : un double appui posait un mur, puis en faisait une tourelle : quatre cartons au lieu d'un. Tant que le mur vient
// d'être posé, un second appui ne compte pas ; il faut un geste neuf.
const batFrais=(s,a,r)=>!s.tours&&r.fait==='tourelle'&&s.cases[r.k].vieux<a.realSeconds(BAT_DELAI.frais)// L'icône a changé sous les tirs moins de 0,2 s avant l'appui : c'est ce qu'elle montrait qui compte.
function batVoulu(s,a,id,r){const q=s.pl[id]
if(s.tours||q.icT===undefined||q.icT>=a.realSeconds(BAT_DELAI.icone)||q.ic<0||q.icA>>1!==q.ic>>1)return r
if(q.icA&1)return null                                         // elle offrait de réparer, un allié vient de le faire
const autre=batIci(s,a,id,r.k,true)
return autre.fait?autre:r}function fais(s,a,id){const q=s.pl[id]
if(!q||!q.enJeu)return false
regBouge(s,id)
if(q.attend>0)return true                                      // un appui déjà gardé : le suivant ne le double pas
const r=batVoulu(s,a,id,ici(s,a.players[id],a))
if(!r||batFrais(s,a,r))return true
const t=s.tours?0:batTient(s,a,id,r)
if(t>0){if(r.fait==='reparer'&&t>a.realSeconds(BAT_DELAI.suite))return false
q.attend=t+1
return true}return batJoue(s,a,id,r)}function batJoue(s,a,id,r){const q=s.pl[id]
if(r.non)return atoNon(s,a,id,r.non,r.n)
if(r.fait==='gardes'){const n=emmene(s,a,id)
son(s,a,n?'appel':'rappel',{seat:id})}else BAT_FAIT[r.fait](s,a,id,r.k)
if(r.prix)s.bourse[id][r.mat]-=r.prix
q.mainA=a.realSeconds(BAT_DELAI.suite)
q.nonT=0
return true}const batMontre=(s,a,id,k,g,nom)=>{const[x,y]=centre(s,k)
fx(s,g,x,y,id)
son(s,a,nom,{seat:id})}// Un rival qui mordait la case est ramené à son bord, jamais enfermé dedans : ses pieds, eux, sont déjà ailleurs.
function batEcarte(s,a,id,k){const[cx,cy]=centre(s,k),m=0.5+CORPS
s.pl.forEach((q,j)=>{if(!q.enJeu||amis(a,id,j))return
const dx=q.x-cx,dy=q.y-cy
if(Math.abs(dx)>=m||Math.abs(dy)>=m)return
if(Math.abs(dx)>=Math.abs(dy))q.x=r2(cx+(dx<0?-m:m))
else q.y=r2(cy+(dy<0?-m:m))})}// Aux tours l'éveil se compte en cloches : la chose neuve attend le tour suivant.
const batEveil=(s)=>(s.tours?1:TOUR.eveil)
function batPose(s,a,id,k,g){s.cases[k]={g,de:id,niv:0,pv:BAT_PV[g],eveil:batEveil(s),t:g===CHOSE.mine?MINE.cadence:0,n:0,vieux:0}
batEcarte(s,a,id,k)
fait(s,id,'poses',1)
batMontre(s,a,id,k,'pose','pose')}const BAT_FAIT={mur(s,a,id,k){batPose(s,a,id,k,CHOSE.mur)},mine(s,a,id,k){batPose(s,a,id,k,CHOSE.mine)},tourelle(s,a,id,k){s.cases[k]={g:CHOSE.tourelle,de:id,niv:1,pv:PV.tourelle,eveil:batEveil(s),t:0,n:0,ref:'',vieux:0}
fait(s,id,'poses',1)
batMontre(s,a,id,k,'pose','pose')},niveau(s,a,id,k){const o=s.cases[k]
o.niv++;o.pv=PV.tourelle;o.eveil=batEveil(s);o.ref=''
fait(s,id,'poses',1)
batMontre(s,a,id,k,'niveau','ameliore')},reparer(s,a,id,k){const o=s.cases[k],m=BAT_PV[o.g]
o.pv=s.voie[id]===REMPART?m:Math.min(m,o.pv+2)
s.pl[id].mainR=a.realSeconds(BAT_DELAI.reparer)// Une aide qu'on ne voit pas n'est pas une aide : l'équipier apprend qui a refait son mur.
if(o.de!==id&&o.de>=0)a.tell(a.players[o.de],a.players[id].name.slice(0,6)+' : '+(o.g===CHOSE.mur?'mur':'bâti')+' réparé',{art:'signe:reparer'})
batMontre(s,a,id,k,'repare','pose')},rendre(s,a,id,k){s.co[0].pv++
s.av.rendu=(s.av.rendu||0)+1
batMontre(s,a,id,k,'repare','pose')},}// Un pas des mains : délais, appui gardé, et ce que l'icône montrait. Appelé en tête de `sources`, donc à chaque pas.
function batMains(s,a){for(let id=0;id<s.pl.length;id++){const q=s.pl[id]
if(!q.enJeu){q.attend=0;continue}if(q.mainA>0)q.mainA--
if(q.mainR>0)q.mainR--
const k=caseDe(s,q.x,q.y),o=s.cases[k]
const vu=batBien(o)&&amis(a,id,o.de)?k*2+(o.pv<BAT_PV[o.g]?1:0):-1
if(q.ic!==vu){q.icA=q.ic===undefined?-1:q.ic;q.ic=vu;q.icT=0}else if(q.icT<BAT_NEUF)q.icT++
if(!q.attend)continue
q.attend--
const r=ici(s,a.players[id],a)
if(batFrais(s,a,r)){q.attend=0;continue}if(q.attend&&batTient(s,a,id,r))continue
q.attend=0
batJoue(s,a,id,r)}}// ----- Au sol -----
const batBloque=(s,k)=>s.decor[k]!=='.'||!!s.cases[k]&&s.cases[k].g>=CHOSE.rocher&&s.cases[k].g!==CHOSE.ruine
const BAT_LOURD={pierre:1,piece:2,eclat:3}                  // ce qui cède la place quand le sol est plein ; un atout en dernier
// Pose ou grossit un tas. Une case ne montre qu'une sorte : deux dessins l'un sur l'autre ne se comptent plus.
function tas(s,k,g,n){if(!(n>0)||k<0)return// Au dernier acte on ne bâtit plus : une étoile n'achète plus rien, et l'on se battait pour elle au lieu de se battre.
if(g==='eclat'&&s.phase===2&&!s.ensemble)return
const file=[k]
let place=-1,t=null
for(let i=0;i<file.length&&place<0;i++){const c=file[i],la=s.tas.find((q)=>q.k===c)
if(!batBloque(s,c)&&(!la||la.g===g)){place=c;t=la}for(const v of voisines(s,c))if(!file.includes(v))file.push(v)}if(place<0)return
if(t){t.n+=n;t.t=Math.max(t.t,TAS.dure);return}if(s.tas.length>=MAX.tas){// Le sol est plein : on grossit le tas de même sorte le plus proche plutôt que d'en effacer un, qui serait perdu pour tous.
const[x,y]=centre(s,place),pres=s.tas.filter((q)=>q.g===g).sort((u,v)=>dist2(x,y,...centre(s,u.k))-dist2(x,y,...centre(s,v.k)))[0]
if(pres){pres.n+=n;pres.t=Math.max(pres.t,TAS.dure);return}let i=-1
for(let j=0;j<s.tas.length;j++){const q=s.tas[j],m=i<0?null:s.tas[i],w=BAT_LOURD[q.g]||9
if(!m||w<(BAT_LOURD[m.g]||9)||(w===(BAT_LOURD[m.g]||9)&&q.t<m.t))i=j}s.tas.splice(i,1)}s.tas.push({k:place,g,n,t:TAS.pret+TAS.dure})}// Pierres et éclats comptés ensemble, arrondis une seule fois, au plus proche et une feuille au moins (F42) : « un quart » de cinq en
// prenait deux. À « Rien », le sort reste sur le dos : la tuile le promet.
function lache(s,a,id,part){const q=s.pl[id],b=s.bourse[id],k=caseDe(s,q.x,q.y),porte=b.pierre+b.eclat,n=part>0&&porte?Math.max(1,Math.round(porte*part)):0
const e=Math.max(n-b.pierre,Math.min(b.eclat,n,Math.round(b.eclat*part))),p=n-e
b.pierre-=p;b.eclat-=e
tas(s,k,'pierre',p)
tas(s,k,'eclat',e)
if(q.sac&&part>0){tas(s,k,q.sac,1);q.sac=''}}const batBourse=(s)=>(s.av?AV.bourse:MAX.pierre)// Prend ce que la bourse peut tenir ; rend le nombre pris.
function batPrend(s,a,id,t){const b=s.bourse[id],q=s.pl[id]
if(t.g==='piece'){// En aventure, la pièce d'une IA alliée va à une personne, chacune son tour (le noyau choisit, J24) : on la voit la rejoindre.
for(let i=0;i<t.n;i++){const qui=a.coinFor(a.players[id]).id
a.coin(a.players[id])
if(qui!==id)fx(s,'ramasse',s.pl[qui].x,s.pl[qui].y,qui,'piece',1)
son(s,a,'coin',{seat:qui})}return t.n}if(t.g==='pierre'||t.g==='eclat'){const m=Math.min(t.n,(t.g==='pierre'?batBourse(s):MAX.eclat)-b[t.g])
if(m<=0)return 0
b[t.g]+=m
if(t.g==='eclat')fait(s,id,'eclats',m)
son(s,a,t.g==='eclat'?'rare':'coin',{seat:id})
return m}if(q.sac)return 0
q.sac=t.g
son(s,a,'power',{seat:id})
return 1}// Passer sur une chose qu'on ne peut pas prendre se dit, une fois par tas et par personne : « 9/9 » sous les pieds, ou le sort déjà porté.
// Muet, on croyait à une panne (seize fois par partie sur du carton).
function batPlus(s,a,id,t){if(a.players[id].level>0)return
if(!t.non)t.non=[]
if(t.non.includes(id))return
t.non.push(id)
if(t.g==='pierre'||t.g==='eclat')atoNon(s,a,id,'comble',t.g==='pierre'?batBourse(s):MAX.eclat)
else atoNon(s,a,id,'porte')}// Les joueurs à portée, du plus près au plus loin ; à égalité, l'ordre des places s'inverse un pas sur deux (I15).
function batPres(s,x,y,r){const l=[]
s.pl.forEach((q,id)=>{const d=q.enJeu?dist2(q.x,q.y,x,y):Infinity
if(d<=r*r)l.push([r2(d),s.pas&1?-id:id,id])})
return l.sort((u,v)=>u[0]-v[0]||u[1]-v[1]).map((u)=>u[2])}function ramasse(s,a){for(let i=s.tas.length-1;i>=0;i--){const t=s.tas[i]
if(!s.tours&&--t.t<=0){s.tas.splice(i,1);continue}// NOTE 2026-12-28 : l'étoile d'une accalmie reste plus longtemps que les autres ; comparée à la durée commune, on marchait dessus sans la prendre.
if(!s.tours&&t.t>(t.dure||TAS.dure))continue
const[x,y]=centre(s,t.k)
for(const id of batPres(s,x,y,RAMASSE)){const m=batPrend(s,a,id,t)
if(!m){batPlus(s,a,id,t);continue}fx(s,'ramasse',x,y,id,t.g,m)
t.n-=m
if(t.n<=0){s.tas.splice(i,1);break}}}}// ----- Ce qui pousse tout seul -----
// Une seule source compte à la fois (`dans`, pas avant son éclat) : le débit total ne dépend pas de leur nombre, et la
// suivante n'est jamais la même. `tremble` ne se lève que la dernière seconde : c'est l'annonce, dessin et IA la lisent.
function sources(s,a){if(!s.tours)batMains(s,a)
const l=s.sources
if(!l.length)return
if(s.phase===2)l.forEach((q)=>{q.tremble=0;q.dans=0})
else{const n=Math.max(1,s.pl.filter((q)=>!q.sorti).length),attente=Math.round(SOURCE.periode/n)
const i=l.findIndex((q)=>q.dans>0)
if(i<0)a.pick(l).dans=attente
else{const q=l[i]
q.dans--
q.tremble=q.dans<=a.realSeconds(1)?q.dans:0
if(q.dans===0){if(q.n<SOURCE.reserve)q.n++
l[(i+1)%l.length].dans=attente}}}// NOTE 2026-12-29 (D-617) : on la vide en marchant dessus, comme un tas, un coffre ou l'usine. Il fallait s'y arrêter une demi-seconde
// par cellule : on la traversait en un quart de seconde, sans rien prendre, et rien ne le disait. Deux dessus : le plus près du centre.
for(const q of l){const[x,y]=centre(s,q.k)
const id=q.n>0?batPres(s,x,y,0.71).find((j)=>s.bourse[j].eclat<MAX.eclat&&caseDe(s,s.pl[j].x,s.pl[j].y)===q.k):undefined
if(id===undefined)continue
const m=batPrend(s,a,id,{g:'eclat',n:q.n})
q.n-=m
fx(s,'ramasse',x,y,id,'eclat',m)}}// La mine de l'autre ne se vide que pleine, et de deux pierres : un équipier ne vit pas sur le travail du voisin.
function batVide(s,a,k,o){for(let id=0;id<s.pl.length&&o.n>0;id++){const q=s.pl[id]
if(!q.enJeu||caseDe(s,q.x,q.y)!==k||!amis(a,id,o.de))continue
const n=o.de===id?o.n:o.n>=MINE.reserve?MINE.allie:0,m=n?batPrend(s,a,id,{g:'pierre',n}):0
if(!m)continue
o.n-=m
const[x,y]=centre(s,k)
fx(s,'ramasse',x,y,id,'pierre',m)}}// Un pas de tout ce qui est posé : l'éveil et l'âge de chacun, la pierre des mines.
function mines(s,a){for(let k=0;k<s.cases.length;k++){const o=s.cases[k]
if(!o)continue
if(o.vieux!==undefined&&++o.vieux>=BAT_NEUF)delete o.vieux
if(o.g===CHOSE.ruine)continue
if(o.eveil>0){o.eveil--;continue}if(o.g!==CHOSE.mine)continue
if(o.n>=MINE.reserve)o.t=MINE.cadence
else if(--o.t<=0){o.n++;o.t=MINE.cadence}batVide(s,a,k,o)}}// À la nuit, rien ne barre le dernier carré : caisses et coffres qui s'y trouvent s'effondrent. Ils y coinçaient les derniers debout.
function batDegage(s){for(let k=0;k<s.cases.length;k++){const o=s.cases[k],[x,y]=centre(s,k)
if(!o||(o.g!==CHOSE.rocher&&o.g!==CHOSE.coffre))continue
if(Math.abs(x-s.C/2)>s.C/2*NUIT.tient+1||Math.abs(y-s.R/2)>s.R/2*NUIT.tient+1)continue
s.cases[k]=null
fx(s,'casse',x,y,-1)}}// Un rocher ne repousse jamais sur quelqu'un ni sur quelque chose : il attend, et regarde de nouveau à chaque pas (E12).
function rochers(s,a){if(s.phase===2)return
for(const q of s.rochers){const o=s.cases[q.k]
if(o&&o.g===CHOSE.rocher){q.t=0;continue}if(q.t<=0)q.t=ROCHER.repousse
if(q.t>1){q.t--;continue}if(!libre(s,a,q.k))continue
q.t=0
s.cases[q.k]={g:CHOSE.rocher,de:-1,niv:0,pv:PV.rocher,eveil:0,t:0,n:0}}}// Les gardes et les tourelles : ce qui se bat pour moi sans que je le tienne (CONTRAT §2.7, §2.4, §4.5).
// Chemins : un garde va droit devant tant que rien ne l'arrête. Sinon seulement, on remplit un champ de distance depuis sa
// destination, gardé le temps du pas et partagé par toute la file de son maître : huit champs au pire pour 32 gardes.
const GAR_FILE=0.5                                                 // cases entre deux gardes de la file
const GAR_BRAS=0.75,GAR_BRAS_CASE=1                             // cases : portée sur un corps, sur une case (centre à centre)
const GAR_LAISSE=2.5                                               // cases : au-delà, un garde emmené lâche sa cible et suit
const GAR_AUTOUR=1.2                                               // cases : ce qui serre son maître de si près le menace
const GAR_COINS=[[-1,-1],[1,-1],[1,1],[-1,1]]
const GAR_TIR=0.2                                                  // case : une cible à peine sortie est encore touchée
const garQuota=(s,a,id)=>(s.ensemble?(s.pl.length===1?3:2):a.statOpt(id).gardes)
const garCoeur=(s,id)=>(s.ensemble?0:id)
const garCompte=(s,id,suit)=>s.ga.reduce((n,g)=>n+(g.de===id&&g.pv>0&&!!g.avec===suit?1:0),0)
const avec=(s,id)=>garCompte(s,id,true)
const postes=(s,id)=>garCompte(s,id,false)
/*
	* Leur maître à terre, les gardes restés au poste s'assoient et ne frappent plus. NOTE 2026-12-27 : à deux joueurs forts, quatre
	* gardes, trois tourelles et un maître qui revient à neuf en cinq secondes rendaient chaque flamme imprenable avant la nuit, et
	* faire tomber quelqu'un ne menait à rien. Le duel gagné ouvre maintenant sa base.
	*/
const garAssis=(s,id)=>!s.ensemble&&!s.tours&&!s.pl[id].enJeu// En aventure, le même coin sert à plusieurs maîtres : chacun y a son petit décalage, pour qu'on les compte.
function garPoste(s,id,i){const[x,y]=centre(s,s.base[garCoeur(s,id)].k),[dx,dy]=GAR_COINS[i],e=s.ensemble?(id%3-1)*0.28:0
return[Math.min(s.C-CORPS,Math.max(CORPS,x+dx+e)),Math.min(s.R-CORPS,Math.max(CORPS,y+dy))]}function nesGardes(s,a,id,n){for(let i=0;i<4&&n>0;i++){const poste=s.ensemble?(id+i)%4:i
if(s.ga.some((g)=>g.de===id&&g.poste===poste))continue
const[x,y]=garPoste(s,id,poste)
s.num++;n--
s.ga.push({n:s.num,de:id,x:r2(x),y:r2(y),pv:s.voie[id]===REMPART?PV.gardeRempart:PV.garde,avec:0,poste,cible:'',t:0})}}
/*
	* À la tombée de la nuit, plus de base à garder : un garde me rejoint par flamme prise qui compte (`prime`), et eux seuls. NOTE
	* 2026-12-27 : quand tous ceux qu'on avait emmenés restaient, la nuit se gagnait au nombre de gardes épargnés, donc en n'attaquant
	* pas, et oublier de les appeler à 2:15 perdait une bonne partie.
	*/
function garNuit(s,a,id){const q=s.pl[id],n=q.enJeu?Math.min(garQuota(s,a,id),s.prime[id]):0,pv=s.voie[id]===REMPART?PV.gardeRempart:PV.garde
s.ga=s.ga.filter((g)=>g.de!==id)
for(let i=0;i<n;i++)s.ga.push({n:++s.num,de:id,x:r2(q.x),y:r2(q.y),pv,avec:1,poste:i,cible:'',t:0})
if(n)fx(s,'revient',q.x,q.y,id)}// Deux de plus, les plus proches de moi ; quand il n'en reste pas à emmener, tous rentrent.
function emmene(s,a,id){const q=s.pl[id],la=s.ga.filter((g)=>g.de===id&&!g.avec&&g.pv>0)
if(!la.length){renvoie(s,a,id);return 0}la.sort((u,v)=>dist2(u.x,u.y,q.x,q.y)-dist2(v.x,v.y,q.x,q.y)||u.n-v.n)
for(const g of la.slice(0,2)){g.avec=1;g.cible=''}return avec(s,id)}function renvoie(s,a,id){for(const g of s.ga)if(g.de===id){g.avec=0;g.cible=''}}// ----- Marcher -----
// Ce que les gardes de id peuvent traverser : la règle de leur maître, `passe`, lue une fois par case et par pas au plus.
function garSol(s,a,m,id){if(!m.sol[id]){const l=Array(s.C*s.R).fill(0)
m.sol[id]=(k)=>(l[k]||(l[k]=passe(s,a,id,k)?2:1))===2}return m.sol[id]}function garDroit(s,sol,x,y,tx,ty){const n=Math.ceil(Math.hypot(tx-x,ty-y)*4),ici0=caseDe(s,x,y),but=caseDe(s,tx,ty)
for(let i=1;i<n;i++){const k=caseDe(s,x+(tx-x)*i/n,y+(ty-y)*i/n)
if(k!==ici0&&k!==but&&(k<0||!sol(k)))return false}return true}function garChamp(s,sol,m,id,but){const cle=id*1000+but
if(m.champ[cle])return m.champ[cle]
const C=s.C,T=C*s.R,d=Array(T).fill(-1),file=[but]
d[but]=0
const va=(v,n)=>{if(d[v]<0){d[v]=n;if(sol(v))file.push(v)}}
for(let i=0;i<file.length;i++){const k=file[i],c=k%C,n=d[k]+1
if(c>0)va(k-1,n)
if(c<C-1)va(k+1,n)
if(k>=C)va(k-C,n)
if(k<T-C)va(k+C,n)}return(m.champ[cle]=d)}// Avance d'un pas vers un point. Une case fermée reçoit une distance sans la transmettre : un garde sur lequel un mur vient
// de naître en sort toujours, et personne d'autre n'y entre.
function garVa(s,a,m,g,tx,ty,v){const sol=garSol(s,a,m,g.de),k=caseDe(s,g.x,g.y),but=caseDe(s,tx,ty)
if(but<0)return
if(k>=0&&k!==but&&!garDroit(s,sol,g.x,g.y,tx,ty)){const d=garChamp(s,sol,m,g.de,but)
let mieux=-1
for(const q of voisines(s,k))if((sol(q)||q===but)&&d[q]>=0&&(mieux<0||d[q]<d[mieux]))mieux=q
if(mieux<0||(d[k]>=0&&d[mieux]>=d[k]))return
;[tx,ty]=centre(s,mieux)// D'abord se mettre dans l'axe du passage : en coupant le coin, il traverserait la case d'à côté.
const cote=Math.abs(colDe(s,mieux)-colDe(s,k)),[cx,cy]=centre(s,k)
if(cote?Math.abs(g.y-cy)>0.1:Math.abs(g.x-cx)>0.1){if(cote)tx=g.x;else ty=g.y}}const e=Math.hypot(tx-g.x,ty-g.y)
if(e<0.02)return
const p=Math.min(1,v/e),pose=(n)=>Math.round(n*1000)/1000,nx=pose(g.x+(tx-g.x)*p),ny=pose(g.y+(ty-g.y)*p)// Au coin d'une case fermée, il glisse le long au lieu d'y mordre.
const tient=(x,y)=>{const q=caseDe(s,x,y);return q===k||q===but||(q>=0&&sol(q))}
if(tient(nx,ny)){g.x=nx;g.y=ny}else if(tient(nx,g.y))g.x=nx
else if(tient(g.x,ny))g.y=ny}// ----- Se battre -----
// Vrai si l'on peut s'en prendre à cette cible ; un revenant protégé n'en est pas une.
const garVise=(s,a,id,ref,c)=>!!c&&!amis(a,id,c.de)&&!(ref[0]==='j'&&s.pl[c.de].abri>0)
const garTouche=(g,ref,c)=>('kc'.includes(ref[0])?Math.max(Math.abs(c.x-g.x),Math.abs(c.y-g.y))<=GAR_BRAS_CASE
:Math.hypot(c.x-g.x,c.y-g.y)-Math.max(0,c.r-CORPS)<=GAR_BRAS)// Le rival vivant le plus proche de (x, y), pris dans le rayon r ; sans `gens`, gardes et Ternes seulement.
function garProche(s,a,id,x,y,r,gens,filtre){let mieux='',dm=r*r// La distance d'abord : 32 gardes se comparent aux 32 autres à chaque pas, et presque tous sont trop loin.
const voit=(l,n,o,de)=>{const d=dist2(o.x,o.y,x,y)
if(d>dm||(d===dm&&mieux)||(de>=0&&amis(a,id,de))||(filtre&&!filtre(o)))return
dm=d;mieux=l+n}
if(gens)s.pl.forEach((q,j)=>{if(q.enJeu&&!(q.abri>0))voit('j',j,q,j)})
for(const g of s.ga)if(g.pv>0)voit('g',g.n,g,g.de)
for(const t of s.te)if(t.pv>0)voit('t',t.n,t,-1)
return mieux}// Emmené : le garde rival qui me serre, puis ce que frappe mon maître, puis qui le frappe, puis qui le colle.
function garSuit(s,a,g){const q=s.pl[g.de],pres=dist2(g.x,g.y,q.x,q.y)<=GAR_LAISSE*GAR_LAISSE
const colle=pres?garProche(s,a,g.de,g.x,g.y,1,false):''
if(colle)return colle
if(q.lev>0&&q.cible)return q.cible
const c=lisCible(s,g.cible)
if(garVise(s,a,g.de,g.cible,c)&&dist2(c.x,c.y,q.x,q.y)<=GAR_LAISSE*GAR_LAISSE)return g.cible
const coup=s.coups.find((o)=>o.ref==='j'+g.de&&o.par>=0&&o.cause==='marteau')
if(coup&&garVise(s,a,g.de,'j'+coup.par,lisCible(s,'j'+coup.par)))return'j'+coup.par
return garProche(s,a,g.de,q.x,q.y,GAR_AUTOUR,true)}// Posté : tout rival entré dans le cercle du cœur, le plus près de lui. Un garde qui rentre de loin finit d'abord sa route.
function garVeille(s,a,g,hx,hy){const r=CHEZ_SOI*CHEZ_SOI
if(garAssis(s,g.de))return''
if(dist2(g.x,g.y,hx,hy)>(CHEZ_SOI+1)*(CHEZ_SOI+1))return''
return garProche(s,a,g.de,g.x,g.y,2*CHEZ_SOI+1,true,(o)=>dist2(o.x,o.y,hx,hy)<=r)}function garNaissance(s,a,id){const manque=garQuota(s,a,id)-garCompte(s,id,true)-garCompte(s,id,false)// Un maître qui ne touche plus à rien n'en reçoit pas d'autres : ses quatre gardes joueraient la partie à sa place.
if(manque<=0||s.phase===2||s.faits[id].oisif>OISIF||!vif(s,garCoeur(s,id))){s.nee[id]=0;return}if(!(s.nee[id]>0))s.nee[id]=GARDE.naissance
else if(--s.nee[id]===0)nesGardes(s,a,id,1)}function gardes(s,a){const m={sol:[],champ:{}},rang=s.pl.map(()=>null)
s.ga=s.ga.filter((g)=>g.pv>0&&(g.avec||vif(s,garCoeur(s,g.de))))// Le plus près du maître mène la file. L'ordre des places ne compte pas : tous les coups du pas s'appliquent ensemble.
const file=s.ga.map((g)=>[dist2(g.x,g.y,s.pl[g.de].x,s.pl[g.de].y),g]).sort((u,v)=>u[0]-v[0]||u[1].n-v[1].n)
for(const[,g]of file){const q=s.pl[g.de]
const v=VIT_GARDE*VIT[s.ensemble||s.tours?2:a.statOpt(g.de).vitesse]/PAS_S,[hx,hy]=centre(s,s.base[garCoeur(s,g.de)].k)
if(g.t>0)g.t--
const ref=g.avec?garSuit(s,a,g):garVeille(s,a,g,hx,hy),c=lisCible(s,ref)
if(garVise(s,a,g.de,ref,c)){// Une demi-seconde devant une cible neuve avant de frapper : on voit venir le coup (E11).
if(g.cible!==ref){g.cible=ref;g.t=Math.max(g.t,signe(a,MARTEAU.leve))}if(!garTouche(g,ref,c))garVa(s,a,m,g,c.x,c.y,v)
else if(g.t<=0){blesse(s,ref,1,g.de,'garde');g.t=GARDE.cadence}}else{g.cible=''
if(g.avec){const d=rang[g.de]||q
if(Math.hypot(d.x-g.x,d.y-g.y)>GAR_FILE)garVa(s,a,m,g,d.x,d.y,v)}else garVa(s,a,m,g,...garPoste(s,g.de,g.poste),v)}if(g.avec)rang[g.de]=g}if(!s.tours)for(let id=0;id<s.pl.length;id++)garNaissance(s,a,id)}// ----- Tourelles -----
const garPortee=(voie,niv)=>(voie===REMPART?TOUR.porteeRempart:TOUR.portee)[niv]
const portee=(s,o)=>garPortee(s.voie[maitre(o)],o.niv)// Seul un mont arrête un tir : l'eau, les murs et les rochers se tirent par-dessus.
function garVue(s,x,y,tx,ty){const n=Math.ceil(Math.hypot(tx-x,ty-y)*5)
for(let i=1;i<n;i++)if(s.decor[caseDe(s,x+(tx-x)*i/n,y+(ty-y)*i/n)]==='#')return false
return true}// Personne n'est visé chez lui, ni lui ni ses gardes : une tourelle posée chez le voisin ne lui interdit pas sa propre base.
function garExposee(s,a,de,ref,x,y,r){const c=lisCible(s,ref)
if(c&&s.av)r*=nivPortee(s,c.x-x,c.y-y)
if(!garVise(s,a,de,ref,c)||dist2(c.x,c.y,x,y)>r*r)return null
if(c.de>=0&&chez(s,c.de,c.x,c.y))return null
if(ref[0]==='t'&&!trnVoit(s,c.x,c.y))return null
return atoCache(s,c.x,c.y)||!garVue(s,x,y,c.x,c.y)?null:c}function cibles(s,a,k){const o=s.cases[k],de=maitre(o),[x,y]=centre(s,k),r=portee(s,o)+1e-6,l=[]
const refs=[...s.pl.map((q,j)=>'j'+j),...s.ga.map((g)=>'g'+g.n),...s.te.map((t)=>'t'+t.n)]
refs.forEach((ref,i)=>{const c=garExposee(s,a,de,ref,x,y,r)
if(c)l.push([r2(dist2(c.x,c.y,x,y)),s.pas&1?-i:i,ref])})
l.sort((u,v)=>u[0]-v[0]||u[1]-v[1])
return l.slice(0,s.voie[de]===BELIER?TOUR.cibles[o.niv]:1).map((u)=>u[2])}// Un tir complet. La cible visée d'abord : c'est elle que la ligne de visée a prévenue. Rend le nombre de traits partis.
function tire(s,a,k){const o=s.cases[k]
if(!o||o.g!==CHOSE.tourelle||o.eveil>0)return 0
const de=maitre(o),[x,y]=centre(s,k)
let l=cibles(s,a,k),n=0
if(o.ref)l=[o.ref,...l.filter((ref)=>ref!==o.ref)].slice(0,Math.max(1,s.voie[de]===BELIER?TOUR.cibles[o.niv]:1))
for(const ref of l){if(s.tirs.length>=MAX.tirs)break
s.tirs.push({de,x,y,ref,t:TOUR.vol,voie:s.voie[de],niv:o.niv})
n++}if(n)son(s,a,['shoot','shoot','tir2','tir3'][o.niv])
return n}const garTemps=(s,a,ref)=>(ref[0]==='j'&&s.voie[+ref.slice(1)]===OMBRE?signe(a,TOUR.viseOmbre):signe(a,TOUR.vise))
function tourelles(s,a){for(let k=0;k<s.cases.length;k++){const o=s.cases[k]
if(!o||o.g!==CHOSE.tourelle)continue
if(o.vole&&--o.vole.t<=0){delete o.vole;o.ref=''}if(o.eveil>0)continue
const[x,y]=centre(s,k)
if(o.ref&&!garExposee(s,a,maitre(o),o.ref,x,y,portee(s,o)+GAR_TIR))o.ref=''
if(o.ref){if(--o.t>0)continue
tire(s,a,k)
o.ref=''
o.t=TOUR.cadence
continue}// Sans cible, elle reste au bord de la visée : la demi-seconde annoncée recommence entière à chaque nouvelle cible.
const pret=signe(a,TOUR.vise)
if(o.t>pret&&--o.t>pret)continue
o.ref=cibles(s,a,k)[0]||''
o.t=o.ref?garTemps(s,a,o.ref):pret}}// Il touche si la cible est encore à portée quand il arrive. Ombre ralentit qui est touché, puis ceux qui l'entourent.
function tirs(s,a){s.tirs=s.tirs.filter((f)=>{if(--f.t>0)return true
const c=garExposee(s,a,f.de,f.ref,f.x,f.y,garPortee(f.voie,f.niv)+GAR_TIR)
if(!c)return false
blesse(s,f.ref,1,f.de,'tir')
fx(s,'touche',c.x,c.y,f.de)
if(f.voie===OMBRE&&f.niv>=2)s.pl.forEach((q,j)=>{if(!q.enJeu||q.abri>0||amis(a,f.de,j))return
if(f.ref==='j'+j||(f.niv>=3&&dist2(q.x,q.y,c.x,c.y)<=GAR_AUTOUR*GAR_AUTOUR))ralentis(s,a,j,2,f.de)})
return false})}// Carton Plein : voies et socles, coffres, atouts, pièges, zones, gênes (CONTRAT §2.5, §2.8, §4.6).
// Deux horloges pour les mêmes fonctions : en direct, zones et pieges avancent d'un pas d'update ; aux tours, d'un temps
// (trois par tour), et coffres d'un tour, appelé à la cloche.
// Secondes à la montre et cases : r rayon, annonce avant l'effet, dure la durée de l'effet (encre et colle : la
// seule trace au sol, le coup est déjà passé), loin la portée de la visée.
const ATO={cle:{r:0.5,annonce:0.5,dure:8,loin:3},froisse:{r:2.5,annonce:0.52,dure:0,loin:5},encre:{r:1.2,annonce:0.8,dure:0.4,loin:5},brume:{r:2.5,annonce:0.5,dure:5,loin:5},colle:{r:1.8,annonce:0.5,dure:0.4,loin:5,gene:2.5},raccourci:{r:0.5,annonce:1,dure:0,loin:0},}
const ATO_CLES=Object.keys(ATO)
const ATO_COUP=2,ATO_REPIT=3,ATO_DROIT=4      // PV d'encre, de froissement et de piège ; s de répit ; cases sans cible
// ----- Ce qu'une voie change au corps ; ce qu'elle change aux gardes et aux tourelles est au module 30, à la réparation au 25 -----
// PV ôtés par un coup de marteau : Bélier double contre une construction ou un cœur, jamais contre une personne.
const atoForce=(s,id,ref)=>{if(s.voie[id]!==BELIER)return 1
if(ref[0]==='c')return 2
const o=ref[0]==='k'?s.cases[+ref.slice(1)]:null
return o&&o.g<=CHOSE.mine?2:1}
const atoRecul=(s,id)=>(s.voie[id]===BELIER?1:0)                          // cases dont son coup repousse un corps
// La nuit, plus de murs ni de cœurs : un corps plus rapide gagnerait toujours. L'avantage d'Ombre s'arrête donc là.
const atoAllure=(s,id)=>(s.voie[id]===OMBRE&&(s.ensemble||s.tours||s.pas<s.fin0+NUIT.debut)?VIT_OMBRE:1)// Repousse un corps (joueur ou garde) de n cases au plus dans une direction franche, jusqu'au premier obstacle.
const atoRepousse=(s,a,corps,id,dx,dy,n)=>{let reste=Math.round(n*4)
while(reste-->0){const x=corps.x+dx/4,y=corps.y+dy/4
if(corps===s.pl[id]){if(!regTient(s,a,id,x,y))return}// Un garde : ses deux coins avant. Au seul milieu, un recul le laissait un bras dans l'eau.
else if([-CORPS,CORPS].some((e)=>{const k=caseDe(s,x+dx*CORPS+dy*e,y+dy*CORPS+dx*e);return k<0||!passe(s,a,id,k)}))return
corps.x=r2(x);corps.y=r2(y)}}// ----- Refus, gênes et répit -----
const atoNon=(s,a,id,non,n)=>{const p=s.pl[id],redit=p.nonT>0&&p.non===non
p.non=non;p.nonN=n||0;p.nonT=a.realSeconds(1)
if(!redit)son(s,a,'refus',{seat:id})               // marteler B ne fait pas marteler le son (T41)
return false}// Un message au joueur tient en vingt signes : la fin d'abord, puis ce qui reste de place au pseudo.
const atoDit=(s,a,id,par,reste,art)=>a.tell(a.players[id],a.players[par].name.slice(0,20-reste.length).trim()+reste,art?{art}:undefined)// Aux tours, une gêne se compte en cloches : 2, dont celle qui vient, pour ralentir un tour et jamais deux de suite.
// Le répit part en même temps que la gêne et la couvre : compteurs les baisse tous deux à chaque pas.
const ralentis=(s,a,id,sec,par)=>{const p=s.pl[id]
if(!p.enJeu||p.abri>0||p.repit>0||s.voie[id]===OMBRE)return false
p.lent=s.tours?2:a.realSeconds(sec)
p.repit=s.tours?2:p.lent+a.realSeconds(ATO_REPIT)// Qui, quoi, combien de temps (F28). La colle ou une tourelle de Coureur : deux mots, pour savoir s'il faut quitter une flaque ou une portée.
if(par>=0)atoDit(s,a,id,par,(sec===ATO.colle.gene?' t\'englue ':' te freine ')+(s.tours?'1 tour':Math.ceil(sec)+' s'),sec===ATO.colle.gene?'item:colle':'item:tourelle')
son(s,a,'gel',{seat:id})
return true}// Le même répit sert aux pièges : deux pièges voisins n'enchaînent jamais personne sur place.
const arrete=(s,a,id,sec)=>{const p=s.pl[id]
if(!p.enJeu||p.abri>0||p.repit>0)return false
p.arret=s.tours?1:a.realSeconds(sec)
if(!s.tours)p.repit=p.arret+a.realSeconds(ATO_REPIT)
p.lev=0;p.cible=''
return true}// ----- Socles et voies -----
const atoBase=(s,id)=>s.base[s.ensemble?0:id]
const atoPrixVoie=(s)=>(s.ensemble?0:PRIX.voie)
const ATO_LU=9                                            // un quart de seconde arrêté : il voulait vraiment cette voie
const prendVoie=(s,a,id,v)=>{if(s.voie[id]||!(v>=1&&v<=3))return false
const prix=atoPrixVoie(s),b=s.bourse[id]
if(b.eclat<prix)return atoNon(s,a,id,'manque',prix-b.eclat)
b.eclat-=prix
s.voie[id]=v
s.pl[id].reste=0
if(v===REMPART)for(const g of s.ga)if(g.de===id)g.pv+=PV.gardeRempart-PV.garde
fx(s,'voie',s.pl[id].x,s.pl[id].y,id)
son(s,a,'power',{seat:id})
return true}// Numéro de la voie que rester là ouvrirait, 0 sinon : jamais en se battant. Un coup donné ou reçu vide l'anneau, qui repart aussitôt.
// NOTE 2026-12-29 (D-617) : il attendait en plus deux secondes de calme, vide, pendant que le guide disait « Reste dessus ».
const atoSurSocle=(s,id)=>{const p=s.pl[id],b=atoBase(s,id)
if(!p.enJeu||s.voie[id]||!b||!b.socles||p.calme<2||p.lev>0)return 0
if(s.ensemble?s.av.niveau<2:!vif(s,id))return 0
return b.socles.indexOf(caseDe(s,p.x,p.y))+1}
const socles=(s,a,id)=>{const p=s.pl[id],v=atoSurSocle(s,id),i=a.input(a.players[id])
const[dx,dy]=franche(i.x,i.y)
if(!v||dx||dy){p.reste=0;return false}if(s.bourse[id].eclat<atoPrixVoie(s)){if(p.reste===ATO_LU)atoNon(s,a,id,'manque',atoPrixVoie(s)-s.bourse[id].eclat)
p.reste=Math.min(p.reste+1,ATO_LU+1)
return false}p.reste++
return p.reste>=SOCLE.reste&&prendVoie(s,a,id,v)}// ----- Atouts du jour, tournées et coffres -----
// Équité (B3) : un coffre est entre deux bases voisines, à même distance de marche. Une tournée ne donne jamais deux
// coffres au même joueur ; à nombre impair, celui qu'elle laisse de côté est toujours un de ceux qui en ont eu le plus
// (`coffres.eu`), donc l'écart entre deux joueurs ne passe jamais 1, même quand l'un d'eux sort en route.
// Les sorts cochés à l'étape Règles ; en aventure, tous.
const atoPermis=(s,a)=>(s.ensemble||!a.opt.sorts?ATO_CLES:ATO_CLES.filter((cle)=>a.opt.sorts.includes(cle)))
const atoSac=(s)=>(s.ensemble?ATO_CLES:s.jour)
const atoRemplit=(s,a,n)=>{const sac=atoSac(s)
if(sac.length)for(let i=s.coffres.suite.length;i<n;i++)s.coffres.suite.push(a.bag('coffre',sac))}// Ordre du bord : l'angle vu du centre. Le premier de l'anneau est tiré, sinon le même coin serait toujours laissé de côté.
const atoAnneau=(s,a)=>{const angle=(id)=>{const[x,y]=centre(s,s.base[id].k);return Math.atan2((y-s.R/2)*s.C,(x-s.C/2)*s.R)}
const ids=a.players.map((p)=>p.id).sort((i,j)=>angle(i)-angle(j)),d=a.randInt(0,ids.length-1)
return ids.slice(d).concat(ids.slice(0,d))}
const atoJour=(s,a)=>{const sans=!s.ensemble&&!TOURNEE[a.opt.atouts]
a.fresh(()=>{s.jour=sans?[]:a.shuffle(atoPermis(s,a)).slice(0,s.ensemble?ATO_CLES.length:3)
s.coffres={t:s.tours?2:COFFRE.premier,anneau:s.ensemble?[]:atoAnneau(s,a),i:0,suite:[],eu:a.players.map(()=>0)}
atoRemplit(s,a,s.ensemble?1:Math.floor(a.players.length/2))})}// Paires de la tournée : [[id, id], …].
const atoPaires=(s)=>{const q=s.coffres,n=q.anneau.length,out=[]
if(n<2)return out
let d=(n-q.i%n)%n                                  // la tournée suivante part d'un cran plus tôt : les autres paires
if(n%2){const plus=Math.max(...q.anneau.map((id)=>q.eu[id]))
for(let m=0;m<n&&q.eu[q.anneau[(d+n-1)%n]]<plus;m++)d=(d+n-1)%n}for(let m=0;m<n-1;m+=2)out.push([q.anneau[(d+m)%n],q.anneau[(d+m+1)%n]])
return out}// Distances de marche depuis un cœur, décor et autres cœurs seuls : bâtir ne déplace pas les coffres vers soi.
const atoLoin=(s,a,id)=>{const k0=s.base[id].k,coeurs=s.base.map((b)=>b.k)
return a.reach(s.C,s.R,(c,r)=>{const k=r*s.C+c;return s.decor[k]==='.'&&(k===k0||!coeurs.includes(k))},[colDe(s,k0),ligDe(s,k0)])}// Sol où rien ne se pose jamais : décor, cœurs, dalles, sources et leurs voisines, filons.
const atoTenu=(s)=>{const non=[]
for(const b of s.base)if(b)non.push(b.k,...dalles(s,b.k),...b.filons)
for(const q of s.sources)non.push(q.k,...voisines(s,q.k))
return non}// Case entre deux bases : l'écart de marche d'abord, le trajet ensuite. D'une rangée à l'autre la parité peut imposer un
// pas d'écart : le tirage entre les cases ex aequo le donne alors à l'un ou à l'autre à chances égales.
const atoEntre=(s,a,i,j)=>{const di=atoLoin(s,a,i),dj=atoLoin(s,a,j),non=atoTenu(s)
for(const z of s.zones)if(z.g==='coffre')non.push(caseDe(s,z.x,z.y))
for(const libre of[true,false]){let mieux=Infinity,bonnes=[]
for(let k=0;k<di.length;k++){if(di[k]<0||dj[k]<0||non.includes(k)||(libre&&(s.cases[k]||s.rochers.some((q)=>q.k===k))))continue
const note=Math.abs(di[k]-dj[k])*1000+di[k]+dj[k]
if(note<mieux){mieux=note;bonnes=[]}if(note===mieux)bonnes.push(k)}if(bonnes.length)return a.pick(bonnes)}return-1}// Un coffre annoncé est une zone : son atout s'y dessine déjà, et il attend que sa case soit vide pour tomber.
const atoPose=(s,a,k,t)=>{const cle=atoTire(s)
if(k<0||cle===null)return false
const[x,y]=centre(s,k)
s.zones.push({g:'coffre',de:-1,x,y,r:0.5,t,dure:0,ref:cle[0]})
if(s.ensemble)atoRemplit(s,a,1)                        // l'aventure pose les siens un à un, à l'accalmie
return true}
const atoTournee=(s,a,t)=>{const q=s.coffres
q.anneau=q.anneau.filter((id)=>!s.pl[id].sorti)
const paires=atoPaires(s)
for(const[i,j]of paires)if(atoPose(s,a,atoEntre(s,a,i,j),t)){q.eu[i]++;q.eu[j]++}q.i++
atoRemplit(s,a,Math.floor(q.anneau.length/2))
if(paires.length)son(s,a,'lueur')}
const atoPeriode=(s,a)=>{if(s.tours)return TT.coffre[a.opt.atouts]
const n=s.coffres.anneau.length
return TOURNEE[a.opt.atouts]*Math.max(1,Math.floor(n/2))*(n>=5?0.5:1)}
const coffres=(s,a)=>{const q=s.coffres
if(s.ensemble||!s.jour.length)return// Aux tours, le dernier coffre tombe avant le tour où les cœurs s'éteignent (fin0 + 2).
// NOTE 2026-12-29 : aux tours à huit, on voyait 19 coffres pour 16 caisses au tour 13. Une tournée y attend tant qu'il en reste un par paire (deux si
// « Beaucoup ») : elle vient au tour où l'on en ouvre un.
const annonce=s.tours?1:COFFRE.annonce,reste=s.zones.filter((z)=>z.g==='coffre').length+s.cases.filter((o)=>o&&o.g===CHOSE.coffre).length
if(s.tours&&q.t<=annonce+1&&reste>=Math.max(1,s.pl.filter((p)=>!p.sorti).length>>1)*(a.opt.atouts==='foison'?2:1))return
const tombe=s.tours?s.tt.tour+1:s.pas+annonce
if(--q.t>annonce||tombe>=s.fin0+(s.tours?2:NUIT.debut))return
atoTournee(s,a,s.tours?TT.temps:annonce)
q.t=annonce+atoPeriode(s,a)}// Appelée par casse, qui montre l'effet et tire l'or : ici, l'atout seul, celui que le coffre portait dessiné.
const ouvre=(s,a,k)=>{const o=s.cases[k]
if(!o||o.g!==CHOSE.coffre)return''
s.cases[k]=null
tas(s,k,o.ref,1)
return o.ref}// Les chances se lisent avant la partie, quand les 3 atouts du jour ne sont pas tirés : chacun des sorts cochés y vaut la même part.
// NOTE 2026-12-27 : annoncer un tiers aux 3 du jour paraissait plus juste, mais le SDK moyenne huit départs muets ; le
// joueur aurait lu des parts au hasard, de 4 à 30 %, fausses toutes les six.
const atoOdds=(s,a)=>(s.ensemble||(TOURNEE[a.opt.atouts]&&atoPermis(s,a).length)?[{id:'coffre',name:'Coffre',art:'item:coffre',shown:true,list:atoPermis(s,a).map((item,i,l)=>({item,p:1/l.length}))}]:[])
const atoTire=(s)=>(s.coffres.suite.length?[s.coffres.suite.shift()]:null)// ----- Viser -----
// Ce que touche chaque atout : viser un mur avec l'encre, qui ne mouille que des corps, serait un atout volé au joueur.
const ATO_VISE={froisse:'biens',encre:'corps',brume:'tours',colle:'gens'}// Choses rivales que l'atout toucherait : [ref, x, y]. En aventure, tout vise les Ternes. Un piège rival n'y est jamais :
// le fantôme de visée trahirait sa cachette.
const atoProies=(s,a,id,quoi)=>{const out=[]
if(s.ensemble){for(const t of s.te)if(t.pv>0)out.push(['t'+t.n,t.x,t.y])
return out}if(quoi==='corps'||quoi==='gens')for(const q of a.players){const p=s.pl[q.id]
if(p.enJeu&&!amis(a,id,q.id))out.push(['j'+q.id,p.x,p.y])}if(quoi==='corps')for(const g of s.ga)if(!amis(a,id,g.de))out.push(['g'+g.n,g.x,g.y])
if(quoi==='biens'||quoi==='tours')for(let k=0;k<s.cases.length;k++){const o=s.cases[k]
if(o&&(quoi==='tours'?o.g===CHOSE.tourelle:o.g<=CHOSE.mine)&&o.de>=0&&!amis(a,id,maitre(o)))out.push(['k'+k,...centre(s,k)])}return out}// La Clé remonte : en battle elle retourne une tourelle rivale ; en aventure, faute de rivale, elle répare une des nôtres.
const atoSerrures=(s,a,id)=>{if(!s.ensemble)return atoProies(s,a,id,'tours')
const out=[]
s.cases.forEach((o,k)=>{if(o&&o.g===CHOSE.tourelle&&o.pv<PV.tourelle)out.push(['k'+k,...centre(s,k)])})
return out}
const atoPlusPres=(proies,p,loin,devant)=>{let bon=null,mieux=loin*loin+1e-6
for(const q of proies){const dx=q[1]-p.x,dy=q[2]-p.y,d=dx*dx+dy*dy// Le quart de tour devant : autant vers l'avant que de côté, au moins.
if(d>mieux||(devant&&dx*p.fx+dy*p.fy<Math.abs(dx*p.fy+dy*p.fx)-1e-6))continue
if(!bon||d<mieux){mieux=d;bon=q}}return bon}
const vise=(s,a,id)=>{const p=s.pl[id],cle=p.sac,k=caseDe(s,p.x,p.y)
if(!cle){const[x,y]=centre(s,k);return{x,y,r:0.5,ref:''}}const A=ATO[cle]
if(cle==='raccourci'){const[x,y]=atoArrivee(s,a,id);return{x,y,r:A.r,ref:'j'+id}}const q=cle==='cle'?atoPlusPres(atoSerrures(s,a,id),p,A.loin,false):atoPlusPres(atoProies(s,a,id,ATO_VISE[cle]),p,A.loin,true)
if(q)return{x:r2(q[1]),y:r2(q[2]),r:A.r,ref:q[0]}
if(cle==='cle')return{x:p.x,y:p.y,r:A.r,ref:''}
return{x:r2(Math.min(s.C-0.5,Math.max(0.5,p.x+p.fx*ATO_DROIT))),y:r2(Math.min(s.R-0.5,Math.max(0.5,p.y+p.fy*ATO_DROIT))),r:A.r,ref:''}}
/*
	* Un sort dont les cibles ne bougent pas refuse de partir quand il ne toucherait rien, et reste sur le dos : Vol tourelle, Casse-murs,
	* Brouillard. La pluie et la colle se lancent toujours, on y fait entrer quelqu'un. En aventure le brouillard attend une vague : il part.
	*/
const atoVide=(s,a,id,cle,v)=>{if(cle==='cle')return!v.ref
if(cle!=='froisse'&&(cle!=='brume'||s.ensemble))return false
const r=v.r+(cle==='brume'?TOUR.portee[1]:0),la=(x,y)=>dist2(v.x,v.y,x,y)<=r*r+1e-6
return!atoProies(s,a,id,ATO_VISE[cle]).some((q)=>la(q[1],q[2]))&&!(cle==='froisse'&&s.pieges.some((q)=>!amis(a,id,q.de)&&atoPiegeVu(s,q)&&la(...centre(s,q.k))))}// Où mène le Raccourci : mon seuil tant que mon cœur tient, sinon 4 cases vers le centre. Case prise : la plus proche.
const atoArrivee=(s,a,id)=>{const p=s.pl[id]
let x,y
if(s.ensemble||vif(s,id))[x,y]=centre(s,atoBase(s,id).seuil)
else{const dx=s.C/2-p.x,dy=s.R/2-p.y,d=Math.max(1,Math.hypot(dx,dy)/ATO_DROIT)
x=p.x+dx/d;y=p.y+dy/d}let bon=caseDe(s,p.x,p.y),mieux=Infinity
for(let k=0;k<s.cases.length;k++){const[cx,cy]=centre(s,k),d=dist2(cx,cy,x,y)
if(d<mieux&&passe(s,a,id,k)){mieux=d;bon=k}}return centre(s,bon)}// ----- B : jouer ce qu'on a sur le dos -----
const atoPiegeEn=(s,k)=>s.pieges.find((q)=>q.k===k)||null// Posable même en phase 2 et sans cœur : un piège n'est pas une base, et le dos doit servir jusqu'à la nuit.
const atoPiege=(s,a,id)=>{const p=s.pl[id],k=caseDe(s,p.x,p.y),b=s.bourse[id]
if(k<0||s.decor[k]!=='.'||atoTenu(s).includes(k)||(!s.ensemble&&proche(s,a,k,id)))return atoNon(s,a,id,'ici')
if(s.cases[k]||atoPiegeEn(s,k))return atoNon(s,a,id,'occupe')
if(batPromise(s,k))return atoNon(s,a,id,'ici')
const n=biens(s,id)
if(n.pieges>=MAX.pieges)return atoNon(s,a,id,'plein',MAX.pieges)
if(!s.ensemble&&n.total>=MAX.biens)return atoNon(s,a,id,'plein',MAX.biens)
if(b.pierre<PRIX.piege)return atoNon(s,a,id,'manque',PRIX.piege-b.pierre)
b.pierre-=PRIX.piege
s.pieges.push({k,de:id,t:0,vieux:0})
fait(s,id,'poses',1)
fx(s,'pose',p.x,p.y,id)
son(s,a,'pose',{seat:id})
return true}// Un pas de plus : realSeconds arrondit en dessous, et une annonce promise ne se raccourcit jamais.
const atoAttente=(s,a,cle)=>(s.tours?TT.temps:signe(a,a.realSeconds(ATO[cle].annonce)+2))   // deux pas de marge : à la vitesse la plus haute, la Colle ne se voyait que 29 images
const atoDuree=(s,a,cle)=>(s.tours?(ATO[cle].dure>1?TT.temps:1):a.realSeconds(ATO[cle].dure))
const joue=(s,a,id)=>{const p=s.pl[id],cle=p.sac
if(!p.enJeu)return false
regBouge(s,id)// Un double appui lançait le sort, puis posait un piège : deux cartons perdus sans l'avoir voulu. Une demi-seconde de repos.
if(!cle)return!s.tours&&p.muetB>0?false:atoPiege(s,a,id)
const v=vise(s,a,id)
if(atoVide(s,a,id,cle,v))return atoNon(s,a,id,'loin')
p.muetB=a.realSeconds(0.5)
s.zones.push({g:cle,de:id,x:v.x,y:v.y,r:v.r,t:atoAttente(s,a,cle),dure:ATO[cle].dure?atoDuree(s,a,cle):0,ref:v.ref})// Au plafond, le plus vieil effet déjà passé s'éteint avant l'heure : une annonce, elle, ne disparaît jamais.
if(s.zones.length>MAX.zones){const i=s.zones.findIndex((z)=>z.t===0);if(i>=0)s.zones.splice(i,1)}p.sac=''
p.lev=0;p.cible=''                                    // le coup levé s'annule : un geste à la fois
if(cle!=='raccourci')p.abri=0                        // s'en prendre à quelqu'un met fin à sa propre protection
son(s,a,'menace',{seat:id})
return true}// ----- Zones : l'annonce, l'effet, ce qui dure -----
const atoDans=(z,x,y)=>dist2(z.x,z.y,x,y)<=z.r*z.r+1e-6// Vrai si une Brume couvre ce point : aucune tourelle, de personne, n'y vise.
const atoCache=(s,x,y)=>!s.ensemble&&s.zones.some((z)=>z.g==='brume'&&z.t===0&&atoDans(z,x,y))// L'effet d'un atout lancé ; rend le nombre de choses touchées.
const ATO_EFFET={cle(s,a,z){const o=s.cases[+z.ref.slice(1)],dure=z.dure
z.dure=0                                               // la durée passe à la tourelle : la zone, elle, s'efface
if(!o||o.g!==CHOSE.tourelle||o.de<0)return 0
if(s.ensemble){if(o.pv>=PV.tourelle)return 0;o.pv=PV.tourelle;return 1}if(amis(a,z.de,maitre(o)))return 0
if(o.de===z.de)delete o.vole                         // la mienne, retournée par un autre : je la reprends
else o.vole={de:z.de,t:dure}
o.ref=''                                               // elle vise à neuf : une demi-seconde visible avant son premier tir
// Son maître l'apprend par son nom et son image : un son seul ne disait ni qui, ni quoi. Reprendre la sienne n'est pas un vol.
if(o.vole)atoDit(s,a,o.de,z.de,s.tours?' la pirate 1 tour':' la pirate '+ATO.cle.dure+' s','item:tourelle')
son(s,a,o.vole?'vol':'power',{seat:o.de})
return 1},froisse(s,a,z){let n=0
for(const[ref,x,y]of atoProies(s,a,z.de,'biens'))if(atoDans(z,x,y)){blesse(s,ref,s.ensemble?1:ATO_COUP,z.de,'froisse');n++}s.pieges=s.pieges.filter((q)=>{if(amis(a,z.de,q.de)||!atoDans(z,...centre(s,q.k)))return true
n++
return false})
son(s,a,'boom',{seat:z.de})
return n},encre(s,a,z){let n=0// Un garde compte pour moitié : un maître et son seul garde, qui le suit toujours, ne font pas « deux ».
for(const[ref,x,y]of atoProies(s,a,z.de,'corps'))if(atoDans(z,x,y)){blesse(s,ref,ATO_COUP,z.de,'encre');n+=ref[0]==='g'?0.5:1}son(s,a,'boom',{seat:z.de})
return n},brume(s,a,z){son(s,a,'power',{seat:z.de})
return atoProies(s,a,z.de,'tours').some(([,x,y])=>dist2(z.x,z.y,x,y)<=(z.r+TOUR.portee[1])*(z.r+TOUR.portee[1]))?1:0},colle(s,a,z){let n=0
for(const[ref,x,y]of atoProies(s,a,z.de,'gens')){if(!atoDans(z,x,y))continue
if(s.ensemble){s.te.find((t)=>'t'+t.n===ref).lent=a.realSeconds(ATO.colle.gene);n++}else if(ralentis(s,a,+ref.slice(1),ATO.colle.gene,z.de))n++}return n},raccourci(s,a,z){const p=s.pl[z.de],[x,y]=atoArrivee(s,a,z.de)
fx(s,'raccourci',p.x,p.y,z.de)
p.x=x;p.y=y;p.reste=0
for(const g of s.ga)if(g.de===z.de&&g.avec){g.x=x;g.y=y;g.cible=''}son(s,a,'power',{seat:z.de})
return 0                                                 // rentrer chez soi n'est pas un COUP MALIN
},}// Un coffre annoncé tombe quand sa case est vide, sans jamais écraser ni enfermer personne (E12). Prise plus de deux secondes, il
// s'annonce de nouveau sur la case libre la plus proche : des gardes plantés là en privaient tout le monde.
const ATO_ATTEND=72
const atoTombe=(s,a,z)=>{const k=caseDe(s,z.x,z.y)
if(!libre(s,a,k)){z.t=1
z.pris=(z.pris||0)+1
if(s.tours||z.pris<ATO_ATTEND)return true
const non=atoTenu(s)
let mieux=-1,dm=Infinity
for(let q=0;q<s.cases.length;q++){const[x,y]=centre(s,q),d=dist2(x,y,z.x,z.y)
if(d<dm&&libre(s,a,q)&&!non.includes(q)&&!batPromise(s,q)){dm=d;mieux=q}}z.pris=0
if(mieux>=0){[z.x,z.y]=centre(s,mieux);z.t=signe(a,TOUR.vise)}return true}s.cases[k]={g:CHOSE.coffre,de:-1,niv:0,pv:PV.coffre,eveil:0,t:0,n:1,ref:z.ref}
fx(s,'pose',z.x,z.y,-1)
return false}// Le Raccourci se casse d'un coup reçu pendant l'annonce ; la nuit et l'usure ne sont le geste de personne.
const atoRompu=(s,a,z)=>{const p=s.pl[z.de]
return!p.enJeu||(p.abri<=0&&s.coups.some((c)=>c.ref==='j'+z.de&&c.par!==z.de&&c.cause!=='nuit'&&c.cause!=='usure'))}// Un voleur sorti ne touche plus au sort des autres : ce qu'il avait retourné revient aussitôt. Le reste (8 s, coup du
// maître) se règle là où la tourelle agit et là où elle encaisse.
const atoVoles=(s)=>{for(const o of s.cases)if(o&&o.vole&&s.pl[o.vole.de].sorti){delete o.vole;o.ref=''}}
const zones=(s,a)=>{atoVoles(s)
if(s.ensemble)for(const t of s.te){if(t.lent>0)t.lent--;if(t.arret>0)t.arret--}// Les raccourcis se jugent après tous les coups du pas, ceux de l'encre compris.
const tri=s.zones.filter((z)=>z.g!=='raccourci').concat(s.zones.filter((z)=>z.g==='raccourci'))
s.zones=tri.filter((z)=>{if(z.g==='coffre')return!(atoFini(s)||(--z.t<=0&&!atoTombe(s,a,z)))
if(!ATO[z.g])return true                               // les zones des Ternes et des boss avancent chez eux
if(z.g==='raccourci'){if(atoRompu(s,a,z)){fx(s,'choc',z.x,z.y,z.de);return false}const v=atoArrivee(s,a,z.de)
z.x=v[0];z.y=v[1]}if(z.t>0){if(--z.t>0)return true
fx(s,z.g,z.x,z.y,z.de)
const touche=ATO_EFFET[z.g](s,a,z)
if(touche>0)fait(s,z.de,'atouts',1)// Contre les monstres, en toucher deux est l'ordinaire : il en faut quatre.
if((z.g==='encre'||z.g==='colle')&&touche>=(s.ensemble?4:2))geste(s,z.de,'deux',s.tours?30:0)
return z.dure>0}// En aventure il n'y a pas de tourelle rivale à aveugler : la Brume y égare les Ternes, qui ralentissent dedans.
if(s.ensemble&&z.g==='brume')for(const t of s.te)if(t.pv>0&&atoDans(z,t.x,t.y))t.lent=Math.max(t.lent||0,2)
return--z.dure>0})}
const atoFini=(s)=>!s.ensemble&&(s.tours?s.tt.tour>=s.fin0+2:s.pas>=s.fin0+NUIT.debut)// ----- Pièges -----
// Tout l'écran est commun : la cachette tient à la distance, la même pour tous, et à la mémoire de qui l'a vu poser.
const atoPiegeVu=(s,q)=>q.t>0||q.vieux<PIEGE.cache||s.pl.some((p)=>{const[x,y]=centre(s,q.k)
return p.enJeu&&dist2(p.x,p.y,x,y)<=PIEGE.voir*PIEGE.voir})
const atoRivauxEn=(s,a,q)=>{if(s.ensemble)return s.te.filter((t)=>t.pv>0&&t.etat!=='sous'&&caseDe(s,t.x,t.y)===q.k).map((t)=>['t'+t.n,t])
return a.players.map((p)=>['j'+p.id,s.pl[p.id],p.id]).filter(([,p,id])=>p.enJeu&&p.abri<=0&&!amis(a,q.de,id)&&caseDe(s,p.x,p.y)===q.k)}
const pieges=(s,a)=>{s.pieges=s.pieges.filter((q)=>{const[x,y]=centre(s,q.k)// Frappé depuis la case d'à côté, il casse d'un coup sans claquer ; et il s'en va avec son maître sorti.
if(s.pl[q.de].sorti||(!s.cases[q.k]&&s.coups.some((c)=>c.ref==='k'+q.k&&!amis(a,c.par,q.de)))){fx(s,'casse',x,y,q.de);return false}q.vieux=Math.min(PIEGE.cache,q.vieux+(s.tours?PIEGE.cache/2:1))
const pris=atoRivauxEn(s,a,q)
if(q.t===0){if(!pris.length||q.vieux<TOUR.eveil)return true
for(const[,corps,id]of pris){if(s.ensemble)corps.arret=a.realSeconds(PIEGE.arret)
else arrete(s,a,id,PIEGE.arret)}q.t=s.tours?1:signe(a,PIEGE.claque)
if(!s.tours)return true                              // aux tours, il part au temps même où l'on marche dessus
}if(--q.t>0)return true// Mené jusque-là, pas pris par hasard : le poseur est tout près, et son rival le suivait.
if(!s.ensemble&&pris.length&&dist2(s.pl[q.de].x,s.pl[q.de].y,x,y)<=12.25)geste(s,q.de,'piege')
for(const[ref]of pris)blesse(s,ref,ATO_COUP,q.de,'piege')
if(!s.ensemble)for(const g of s.ga)if(!amis(a,q.de,g.de)&&caseDe(s,g.x,g.y)===q.k)blesse(s,'g'+g.n,ATO_COUP,q.de,'piege')
fx(s,'claque',x,y,q.de)
son(s,a,'piege',{seat:q.de})
return false})}// Le temps de la battle (CONTRAT §2.9, §4.7) : phases, usure, saut vers la nuit, nuit, fin. Tout se compte depuis s.fin0.
// B15 : à quatre et à huit, le meneur de 1:20 perd un peu plus souvent que le conseil (62 % et 77 % entre IA égales), et c'est voulu : la nuit
// rend à chacun toute son énergie, plus une vie par cristal pris. Mener vaut encore deux à trois fois sa part (38 % contre 25, 23 contre 12).
// NOTE 2026-12-29 (D-619) : depuis qu'un cœur perdu reprend une vie de nuit, 63 % à deux (78 avant), 46 % à quatre, 4 parties sur 13 à huit.
const BAL_COMPTE=[0,2,4]                                          // demi-tons du 3, 2, 1
const BAL_FILE=24                                                   // pas d'horloge par pas de jeu quand la nuit avance
const balDepuis=(s)=>s.pas-s.fin0
const balNoir=(s)=>!s.tours&&!s.ensemble&&balDepuis(s)>=NUIT.debut
function balPhase(s,a){const t=balDepuis(s),avant=s.phase
if(s.pas===1)a.announce('BÂTISSEZ','white')
s.phase=t>=0?2:s.pas>=T_ASSAUT?1:0
if(s.phase!==avant){if(s.phase===2)finReste(s)
a.announce(s.phase===1?'À L\'ATTAQUE':'FINI DE BÂTIR','white')// Ce qui commence là, c'est l'usure des murs : le son de la nuit la faisait croire tombée une demi-minute trop tôt.
son(s,a,s.phase===1?'attaque':'effrite')}if(t===NUIT.debut){a.announce('LA NUIT TOMBE','white');son(s,a,'nuit');batDegage(s)}// La dernière zone claire se ferme en trois secondes, et c'était le seul moment muet (D-619). « Tout noir » n'est vrai qu'à la fin : la bande le dit alors.
if(t===NUIT.ferme)a.announce('TOUT S\'ÉTEINT','white')// Trois, deux, un avant tout ce qui ouvre ou ferme, l'attaque et la dernière lumière comprises.
for(const cible of[T_ASSAUT,s.fin0,s.fin0+NUIT.debut,s.fin0+NUIT.ferme]){const reste=cible-s.pas
if(reste>0&&reste<=3*PAS_S&&reste%PAS_S===0)son(s,a,'compte',{step:BAL_COMPTE[3-reste/PAS_S]})}// NOTE 2026-12-28 : l'horloge ne fait que descendre, jusqu'à la fin au plus tard. Elle visait tour à tour l'attaque, la nuit et la fin : à
// 0:02 en rouge on croyait la partie finie, puis elle remontait. Le temps avant le moment suivant est dans la bande (78, lecMoment).
// Quand la nuit avance, elle file au lieu de sauter.
const vrai=Math.max(0,s.fin0+NUIT.fin-s.pas)
s.montre=s.montre===undefined?vrai:Math.max(vrai,s.montre-BAL_FILE)
a.clock(s.montre/60)}// Les murs d'abord fragiles, les cœurs un PV à la fois ; à la tombée de la nuit, tout cœur encore debout s'éteint.
function balUsure(s,a){const t=balDepuis(s)
if(t<=0)return
if(t<=USURE.fin&&t%USURE.mur===0){for(let k=0;k<s.cases.length;k++)if(s.cases[k]&&s.cases[k].g===CHOSE.mur)blesse(s,'k'+k,1,-1,'usure')
son(s,a,'effrite')
for(const p of a.players)vibre(s,p.id,200)}for(const p of a.players){const co=s.co[p.id]
if(!vif(s,p.id))continue
if(t>=USURE.fin)blesse(s,'c'+p.id,co.pv,-1,'usure')
else if(t%Math.floor(USURE.fin/co.max)===0)blesse(s,'c'+p.id,1,-1,'usure')}}const balPart=(t)=>{const part=(de,a)=>Math.min(1,Math.max(0,(t-de)/(a-de)))
return t<NUIT.ferme?1-(1-NUIT.tient)*part(NUIT.debut,NUIT.palier):NUIT.tient*(1-part(NUIT.ferme,NUIT.fin))}
const balClair=(s,x,y)=>s.clair>0&&Math.abs(x-s.C/2)<=s.C/2*s.clair&&Math.abs(y-s.R/2)<=s.R/2*s.clair
/*
	* La nuit rend à chacun son énergie, plus un point et un garde par cristal pris, et la même seconde et demie d'abri à tous : ceux dont le
	* cœur s'éteint à l'instant en ont une aussi. Chacun compte ses propres pas dans le noir (`noir`) : une seule horloge pour tous
	* ferait tomber tout le monde ensemble, donc des premières places partagées.
	*/
function balNuit(s,a){const t=balDepuis(s)
if(t<NUIT.debut)return
if(t===NUIT.debut)for(const p of a.players){const q=s.pl[p.id]
garNuit(s,a,p.id)
if(!q.enJeu)continue
q.energie=ENERGIE+s.prime[p.id]
q.abri=Math.max(q.abri,a.realSeconds(TOMBE.abri))}s.clair=Math.round(balPart(t)*1000)/1000
const seuil=s.clair>0?NUIT.dehors:NUIT.partout
const mord=(corps,ref)=>{if(balClair(s,corps.x,corps.y))return
corps.noir=(corps.noir||0)+1
if(corps.noir<seuil)return
corps.noir-=seuil
blesse(s,ref,1,-1,'nuit')}
for(const p of a.players)if(s.pl[p.id].enJeu)mord(s.pl[p.id],'j'+p.id)
for(const g of s.ga)mord(g,'g'+g.n)}const balCamps=(a,l)=>l.map((p)=>equipe(a,p.id)).filter((c,i,tous)=>tous.indexOf(c)===i).length// Plus qu'un camp avec un cœur, ou aucun : le reste ne serait qu'une course vide. Aux tours, appelé à la cloche du tour fini.
function balSaut(s,a){if(balCamps(a,a.players.filter((p)=>vif(s,p.id)))>1)return
const fin0=Math.min(s.fin0,s.tours?s.tt.tour:s.pas+SAUT-USURE.fin)// Elle le dit : une partie sur quatre à deux perdait dix secondes d'un coup, sans un mot.
if(s.fin0-fin0>=(s.tours?1:2*PAS_S)){a.announce('NUIT AVANCÉE','white');son(s,a,'nuit')}s.fin0=fin0}// Encore dans la partie. NOTE 2026-12-29 : parti sans remplaçant, on n'est jamais `sorti` : la base vide tenait jusqu'à la nuit, le dernier
// joueur restait seul devant elle, et les siens, tous tombés, passaient pour debout à la fin.
const balLa=(s,a,id)=>!s.pl[id].sorti&&!a.isOut(id)
/*
	* La partie est jouée. Le quart de seconde laisse tomber ex aequo ceux qui tombent presque ensemble ; aux tours, on ne la
	* demande qu'une fois la cloche du tour passée (tpsUpdate). La liste d'onlyBots compte les retours promis : on ne finit pas devant
	* quelqu'un qui attend le sien.
	*/
function over(s,a){const la=a.players.filter((p)=>balLa(s,a,p.id))
if(!s.tours&&s.pas-s.last<a.realSeconds(FIN_EGAL))return false
return balCamps(a,la)<2||a.onlyBots(la)}// « Trois temps », le tour par tour (CONTRAT §5, §4.7) : tous préparent ensemble, puis trois temps se jouent à la fois.
// Les règles sont celles de la battle : ce module range des gestes, il n'en invente aucun. Forme de s.tt : outils/pieces/tours-etat.md.
const TPS_DIR=[[0,0],[1,0],[0,1],[-1,0],[0,-1]]           // geste 1 à 4 : est, sud, ouest, nord
const TPS_A=5,TPS_B=6,TPS_RESTE=7
const TPS_CASE=11,TPS_TRAVERSE=20,TPS_SOCLE=40               // images : une case du fantôme ; traverser quelqu'un ; rester pour une voie
const TPS_SOUFFLE=30,TPS_COURT=180                              // images : le temps de se raviser une fois tous prêts ; la plus courte préparation
const TPS_CLOCHE=170                                               // la cloche compte dix images avant la fin de la révélation, donc dans update
const TPS_GLISSE=21                                                // images : la marche d'un temps
const TPS_FRAPPE=30,TPS_CHUTE=41                                // images : dans un temps, quand les coups se voient et s'entendent, puis les chutes (DTR_ORDRE)
const TPS_SOIN=2                                                   // énergie rendue à la cloche, chez soi, sans coup donné ni reçu du tour
const tpsAge=(s)=>s.tt.tour-s.fin0                             // tours passés depuis la fin de la phase 1
const tpsNuit=(s)=>tpsAge(s)>=3
const tpsMilieu=(s)=>Math.floor(s.R/2)*s.C+Math.floor(s.C/2)   // la dernière case que la nuit laisse claire
const tpsPas=(s,a,id)=>Math.max(1,a.statOpt(id).mouvements+(s.voie[id]===OMBRE&&!tpsNuit(s)?1:0)-(s.pl[id].lent>0&&s.voie[id]!==OMBRE?2:0))
const tpsBout=(t)=>(t.l.length?t.l[t.l.length-1]:t.de)
const tpsFin=(s,id,t)=>tpsBout(s.tt.plans[id].l[t])
const tpsVers=(s,k,d)=>{const c=colDe(s,k)+TPS_DIR[d][0],r=ligDe(s,k)+TPS_DIR[d][1]
return dansGrille(s,c,r)?r*s.C+c:-1}
function tpsPlan(s,id){const q=s.pl[id],k=caseDe(s,q.x,q.y)
return{k,t:q.enJeu?0:TT.temps,fx:q.fx,fy:q.fy,vise:0,cible:'',tient:0,pas:0,lache:false,reste:0,sac:-1,touche:false,fini:false,ici:null,vu:-1,l:[0,1,2].map(()=>({de:k,l:[],g:0,k:-1,ref:'',d:0})),}}const tpsInit=(s)=>{const n=s.pl.length,plein=(v)=>new Array(n).fill(v)
s.tt={tour:0,temps:TT.temps,horloge:0,presse:0,tete:0,pret:0,compte:0,dort:plein(false),muet:plein(0),recu:plein(0),pris:plein(0),avant:null,tard:[],vus:s.co.map((c)=>c.pv),de:s.pl.map((q)=>[q.x,q.y]),des:[],chem:s.pl.map(()=>[]),plans:[],}
s.tt.plans=s.pl.map((q,id)=>tpsPlan(s,id))}// ----- Ouvrir un tour -----
// Rend false si le tour d'avant n'est pas fini de jouer : tout le monde coupé, le noyau rouvre sans attendre la révélation.
function tpsTour(s,a){const tt=s.tt
if(tt.compte<tt.tour)return false// Qui n'a touché à rien pendant deux tours n'est plus attendu, jusqu'à son prochain geste, et son téléphone le lui dit. NOTE 2026-12-28 :
// un seul tour suffisait, le premier compris : qui lisait les règles voyait les quatre suivants filer en trois secondes chacun.
for(const p of a.players){const id=p.id
if(!tt.tour||p.level||!s.pl[id].enJeu)continue
tt.muet[id]=tt.plans[id].touche?0:tt.muet[id]+1
if(tt.muet[id]===2)a.tell(p,'Bouge pour revenir')
tt.dort[id]=tt.muet[id]>=2}tt.tour++
tt.presse=0;tt.pret=0;tt.horloge=0;tt.avant=null
const avant=s.phase
s.phase=tt.tour>s.fin0?2:tt.tour>=TT.phase1?1:0
if(s.phase===2&&avant<2)finReste(s)
if(tt.tour===1){a.announce('BÂTISSEZ','white');tpsAnnonce(s,a)}else if(s.phase!==avant){a.announce(s.phase===1?'À L\'ATTAQUE':'DERNIERS TOURS','white')
son(s,a,s.phase===1?'attaque':'effrite')                   // l'usure commence ; la nuit a le sien, deux tours plus loin
}else if(tpsAge(s)===3){a.announce('LA NUIT TOMBE','white');son(s,a,'nuit')}// Ici la nuit laisse une case jusqu'au bout : le mot est celui de la bande (78, lecMoment).
else if(tpsAge(s)===2+TT.clair.length)a.announce('CASE CLAIRE','white')
tt.vus=s.co.map((c)=>c.pv)
tt.pris.fill(0)
tt.recu=s.pl.map(()=>0)
tt.chem=s.pl.map(()=>[])
tt.plans=s.pl.map((q,id)=>tpsPlan(s,id))
return true}// ----- Préparer : le fantôme -----
// Un rocher que mon plan vient de frapper n'est plus là pour la suite de ce plan.
const tpsOuvert=(s,a,id,k,P)=>!regFerme(s,a,id,k)||(!!s.cases[k]&&s.cases[k].g===CHOSE.rocher&&P.l.slice(0,P.t).some((t)=>t.k===k&&t.g>=1&&t.g<=4))// Le plus court chemin de `de` à `but`, départ non compris, en `max` cases au plus ; null s'il n'y en a pas.
function tpsChemin(s,a,id,de,but,max,P){if(de===but)return[]
const vient={[de]:-1}
let bord=[de]
for(let n=0;n<max&&bord.length;n++){const suite=[]
for(const k of bord)for(const v of voisines(s,k)){if(vient[v]!==undefined||!tpsOuvert(s,a,id,v,P))continue
vient[v]=k
suite.push(v)}bord=suite
if(vient[but]===undefined)continue
const out=[]
for(let k=but,i=0;k!==de&&i<max;k=vient[k],i++)out.unshift(k)
return out}return null}// Ce que toucherait un coup sur la case k, comme on le voit pendant la préparation : le corps d'un rival, puis un garde, puis la chose.
function tpsVoit(s,a,id,k,P){const j=s.pl.findIndex((q,i)=>q.enJeu&&!amis(a,id,i)&&caseDe(s,q.x,q.y)===k)
if(j>=0)return'j'+j// Un fantôme montré se frappe comme un corps : le rival sera là quand le coup partira. Ne viser que sa case d'avant, c'était frapper le vide.
const f=s.pl.findIndex((q,i)=>q.enJeu&&!amis(a,id,i)&&tpsVu(s,a,i)>P.t&&tpsFin(s,i,P.t)===k)
if(f>=0)return'j'+f
const g=s.ga.find((o)=>o.pv>0&&!amis(a,id,o.de)&&caseDe(s,o.x,o.y)===k)
if(g)return'g'+g.n
const h=regCoeurEn(s,k)
if(h>=0&&vif(s,h))return amis(a,id,h)?'':'c'+h
if(s.cases[k])return tpsOuvert(s,a,id,k,P)?'':'k'+k
return s.pieges.some((t)=>t.k===k&&t.t===0&&!amis(a,id,t.de)&&atoPiegeVu(s,t))?'k'+k:''}function tpsFerme(P,g,k,ref,d){const t=P.l[P.t]
t.g=g;t.k=k;t.ref=ref;t.d=d
P.t++
for(let i=P.t;i<TT.temps;i++)P.l[i].de=P.k
P.vise=0;P.cible='';P.reste=0;P.vu=-1}// Avance le fantôme d'une case. Le temps plein, la marche entame le suivant sans qu'on y pense ; revenir sur ses pas le rend : une action
// close sans geste n'était que de la marche, et cinq cases à droite puis cinq à gauche en coûtaient deux pour rien.
// NOTE 2026-12-28 : le chemin se refaisait au plus court à chaque case, et l'étoile où l'on venait de passer n'y était plus. Un chemin qui
// ramasse se prolonge ; plein, il se ferme et l'action suivante part de là. Revenir sur ses pas le raccourcit toujours.
const tpsButin=(s,id,l)=>l.some((k)=>s.tas.some((t)=>t.k===k)||s.sources.some((o)=>o.k===k&&o.n>0)||(!!s.cases[k]&&s.cases[k].g===CHOSE.mine&&s.cases[k].de===id&&s.cases[k].n>0))
function tpsAvance(s,a,id,P,k){const max=tpsPas(s,a,id),avant=P.t>0&&!P.l[P.t].l.length?P.l[P.t-1]:null,T=P.l[P.t]
if(tpsButin(s,id,T.l)&&!T.l.includes(k)&&k!==T.de&&(T.l.length<max||P.t<TT.temps-1)){if(T.l.length<max)T.l=T.l.concat([k])
else{tpsFerme(P,0,-1,'',0);P.l[P.t].l=[k]}P.k=k;P.vu=-1
return}if(avant&&!avant.g&&avant.l.length&&(!tpsButin(s,id,avant.l)||avant.l.includes(k))){const court=tpsChemin(s,a,id,avant.de,k,max,P)
if(court){P.t--;avant.l=court;P.k=k;P.vu=-1;return}}const l=tpsChemin(s,a,id,P.l[P.t].de,k,max,P)
if(!l&&P.t<TT.temps-1){tpsFerme(P,0,-1,'',0)
P.l[P.t].l=[k]}else if(l)P.l[P.t].l=l
else return
P.k=k
P.vu=-1}
/*
	* L'état tel qu'il sera au temps en cours, si rien ne vient d'ailleurs : ce que mon plan a déjà posé, payé et ramassé. `ici` et `vise`
	* le lisent sans le savoir, puis tout est remis : la tourelle prévue au-dessus du mur prévu se prépare donc dans le même tour.
	*/
function tpsEssai(s,a,id,P,fn){const q=s.pl[id],b=s.bourse[id],garde=[q.x,q.y,q.fx,q.fy,b.pierre,b.eclat,s.faits[id].poses],cases=[]
const met=(k,o)=>{cases.push([k,s.cases[k]]);s.cases[k]=o}
const gagne=(mat,n)=>{b[mat]=Math.min(mat==='pierre'?MAX.pierre:MAX.eclat,b[mat]+n)}
const pris=[]
const passeEn=(k)=>{if(pris.includes(k))return
pris.push(k)
for(const t of s.tas)if(t.k===k&&(t.g==='pierre'||t.g==='eclat'))gagne(t.g,t.n)
for(const o of s.sources)if(o.k===k&&o.n>0)gagne('eclat',o.n)
const o=s.cases[k]
if(o&&o.g===CHOSE.mine&&o.de===id)gagne('pierre',o.n)}
for(let i=0;i<=Math.min(P.t,TT.temps-1);i++){const t=P.l[i]
t.l.forEach(passeEn)
if(i===P.t)break
if(t.g>=1&&t.g<=4&&s.cases[t.k]&&s.cases[t.k].g===CHOSE.rocher){met(t.k,null);gagne('pierre',ROCHER.pierres)}if(t.g!==TPS_A)continue
const r=batIci(s,a,id,t.k),o=s.cases[t.k]
if(r.non||r.fait==='gardes')continue
b[r.mat]-=r.prix
if(r.fait==='reparer')met(t.k,Object.assign({},o,{pv:s.voie[id]===REMPART?BAT_PV[o.g]:Math.min(BAT_PV[o.g],o.pv+2)}))
else{const g=r.fait==='mur'?CHOSE.mur:r.fait==='mine'?CHOSE.mine:CHOSE.tourelle
met(t.k,{g,de:id,niv:g===CHOSE.tourelle?(o?o.niv:0)+1:0,pv:BAT_PV[g],eveil:1,t:0,n:0,ref:''})
s.faits[id].poses++}}const[x,y]=centre(s,P.k)
q.x=x;q.y=y;q.fx=P.fx;q.fy=P.fy
const r=fn()
for(let i=cases.length-1;i>=0;i--)s.cases[cases[i][0]]=cases[i][1]
;[q.x,q.y,q.fx,q.fy,b.pierre,b.eclat,s.faits[id].poses]=garde
return r}// Ce que ferait A sous le fantôme : relu quand il bouge, puis quatre fois par seconde.
function tpsIci(s,a,id,P){if(P.t>=TT.temps){P.ici=null;return}if(P.vu===P.k&&(s.tt.tete+id)%15)return
P.vu=P.k
P.ici=tpsEssai(s,a,id,P,()=>batIci(s,a,id,P.k))}// Le sort porté partirait-il d'ici, à ce temps ?
const tpsLance=(s,a,id,P)=>!!s.pl[id].sac&&P.sac<0&&P.t<TT.temps&&!tpsEssai(s,a,id,P,()=>atoVide(s,a,id,s.pl[id].sac,vise(s,a,id)))
/*
	* B finit le tour (M22). NOTE 2026-12-28 : rien ne disait « j'ai fini » avant les trois actions ; un geste puis plus rien faisait attendre
	* tout le chrono, même seul contre des IA. Avec un sort à lancer, B l'engage d'abord, puis finit, puis le rend. Un geste rouvre tout.
	* Les pièges restent à la bataille : ici, le même bouton aurait dépensé deux cartons à qui voulait finir.
	*/
function tpsToucheB(s,a,id,P){if(a.players[id].level>0||!P.fini){if(tpsLance(s,a,id,P)){P.sac=P.t;tpsFerme(P,TPS_B,P.k,s.pl[id].sac,0)}else if(a.players[id].level>0)return
else P.fini=true
son(s,a,'blip',{seat:id})
return}P.fini=false                                                     // un sort repris rouvre le tour : on a changé d'avis, plus personne n'est pressé
if(P.sac<0)return
const t=P.l[P.sac],dernier=P.sac===P.t-1&&(P.t===TT.temps||!P.l[P.t].l.length)
t.g=0;t.k=-1;t.ref=''
if(dernier)P.t=P.sac                                           // le temps revient s'il était le dernier engagé
P.sac=-1}// La voie que rester sur k ouvrirait, 0 sinon : jamais en se battant, donc sans coup reçu pendant ce tour.
const tpsSocle=(s,id,k)=>(s.voie[id]||!vif(s,id)||s.tt.recu[id]||s.bourse[id].eclat<PRIX.voie?0:s.base[id].socles.indexOf(k)+1)
function tpsBouge(s,a,id,P,d){if(P.vise&&P.vise!==d){P.vise=0;P.cible=''}if(P.fx!==TPS_DIR[d][0]||P.fy!==TPS_DIR[d][1]){P.tient=0;P.pas=0;P.vu=-1}P.fx=TPS_DIR[d][0];P.fy=TPS_DIR[d][1]
const k=tpsVers(s,P.k,d),ref=k<0?'':tpsVoit(s,a,id,k,P)
if(!ref){P.vise=0;P.cible=''
if(P.pas>0)P.pas--
else if(k>=0&&tpsOuvert(s,a,id,k,P)){tpsAvance(s,a,id,P,k);P.pas=TPS_CASE-1}return}if(P.vise===d&&P.lache){tpsFerme(P,d,k,ref,d)
if(P.t<TT.temps){P.vise=d;P.cible=ref}                // repousser encore engage le coup suivant
son(s,a,'blip',{seat:id})}else{P.vise=d;P.cible=ref}// Quelqu'un ne ferme pas un passage : insister le traverse.
if(++P.tient>=TPS_TRAVERSE&&tpsOuvert(s,a,id,k,P)){P.tient=0;tpsAvance(s,a,id,P,k);P.pas=TPS_CASE-1}}function tpsPrepare(s,a,p){const id=p.id,P=s.tt.plans[id],q=s.pl[id]
if(!q.enJeu)return
const e=a.input(p),[x,y]=franche(e.x,e.y),d=TPS_DIR.findIndex((v)=>v[0]===x&&v[1]===y)
const A=a.pressed(p,'a'),B=a.pressed(p,'b')
if(d||A||B){P.touche=true;s.tt.dort[id]=false;P.reste=0}if((d||A)&&!p.level)P.fini=false
if(B)tpsToucheB(s,a,id,P)
if(P.t>=TT.temps){P.ici=null;return}if(A){const r=tpsEssai(s,a,id,P,()=>batIci(s,a,id,P.k))
if(r.non)atoNon(s,a,id,r.non,r.n)
else{tpsFerme(P,TPS_A,P.k,r.fait,0);son(s,a,'blip',{seat:id})}}else if(d){tpsBouge(s,a,id,P,d);P.lache=false}else{P.lache=true;P.tient=0;P.pas=0
if(P.touche&&!P.l[P.t].l.length&&tpsSocle(s,id,P.k)){if(++P.reste>=TPS_SOCLE)tpsFerme(P,TPS_RESTE,P.k,'voie',0)}}tpsIci(s,a,id,P)}// ----- Quand la cloche sonne -----
const tpsPret=(s,a,id)=>{const P=s.tt.plans[id],p=a.players[id]
return P.t>=TT.temps||P.fini||(!p.level&&(s.tt.dort[id]||!a.connected(p)))}
const tpsPrets=(s,a)=>a.players.filter((p)=>s.pl[p.id].enJeu&&tpsPret(s,a,p.id)).length
const tpsCache=(s)=>s.tt.temps===TT.temps&&s.tt.tete>0&&s.tt.tete<=TT.cache*60
/*
	* L'heure de la préparation. Tous prêts : on joue. La moitié des personnes prête : les autres sont pressées, jamais avant la moitié du
	* chrono, huit secondes au moins, le double au premier tour, et plus du tout si quelqu'un reprend son plan. NOTE 2026-12-28 : cinq secondes
	* sèches, dès le premier tour, laissaient à deux l'ami rapide couper chaque tour de l'autre. Une IA ne presse personne. Si aucune
	* personne n'est éveillée, le chrono court en entier : personne n'attend, et l'endormi garde le temps de revenir.
	*/
function tpsHeure(s,a){const tt=s.tt,la=a.players.filter((p)=>s.pl[p.id].enJeu),n=tpsPrets(s,a),reste=Math.round(a.turn.timeLeft*60)
const la2=la.filter((p)=>!p.level&&a.connected(p)),gens=la2.filter((p)=>!tt.dort[p.id]),attendus=gens.filter((p)=>!tpsPret(s,a,p.id)).length
if(!attendus||attendus*2>gens.length)tt.presse=0
else if(tt.presse>1)tt.presse--
else if(!tt.presse){const v=Math.max(TT.presse*60,Math.round(a.turn.seconds*30)-tt.horloge)*(tt.tour===1?2:1)
if(v<reste)tt.presse=v}tt.tete=tt.presse>0?Math.min(reste,tt.presse):reste
a.clock(tt.tete/60)
tt.pret=n===la.length&&(gens.length||!la2.length)?tt.pret+1:0
tt.horloge++
if(reste<3||tt.presse===1||(tt.pret>=TPS_SOUFFLE&&tt.horloge>=TPS_COURT))a.endTurn(3)}// ----- Révéler : un temps, pour tous à la fois -----
const tpsPiegeEn=(s,a,id,k)=>s.pl[id].abri<=0&&s.pieges.some((t)=>t.k===k&&t.t===0&&!amis(a,id,t.de))// Le chemin vraiment ouvert : dévié avant (coup, piège, raccourci), on rejoint quand même la case prévue si elle est à portée.
function tpsVoie(s,a,id,t){const q=s.pl[id],k=caseDe(s,q.x,q.y),but=tpsBout(t),P={l:[],t:0}
if(!q.enJeu||!t.l.length||but===k)return[k]
let l=t.de===k?t.l:tpsChemin(s,a,id,k,but,tpsPas(s,a,id),P)
const out=[k]
for(const v of l||[]){if(!tpsOuvert(s,a,id,v,P))break
out.push(v)
if(tpsPiegeEn(s,a,id,v))break}return out}
/*
	* Deux corps ne finissent jamais sur la même case : le chemin le plus court la prend, puis la plus haute Vie ; à égalité des deux, personne,
	* et chacun s'arrête une case avant. NOTE 2026-12-28 : sans la Vie, deux rivaux à une case du dernier carré clair se le refusaient jusqu'à
	* tomber ensemble. Elle se lit sur chacun, et elle se gagne en cassant des châteaux. Se croiser ne bloque pas. Chaque passage raccourcit au moins un chemin, donc le compte s'arrête.
	*/
function tpsCroise(s,chem){const la=chem.map((l,id)=>id).filter((id)=>s.pl[id].enJeu),fin=(id)=>chem[id][chem[id].length-1]
for(let tour=0;tour<80;tour++){const recule=[]
for(const i of la){const memes=la.filter((j)=>fin(j)===fin(i))
if(memes.length<2||chem[i].length<2)continue
const court=Math.min(...memes.map((j)=>chem[j].length)),pres=memes.filter((j)=>chem[j].length===court),vie=Math.max(...pres.map((j)=>s.pl[j].energie))
if(chem[i].length>court||s.pl[i].energie<vie||pres.filter((j)=>s.pl[j].energie===vie).length>1)recule.push(i)}if(!recule.length)return
for(const i of recule)chem[i].pop()}}// Ce qui est au sol va au plus court chemin ; à égalité entre rivaux, cela reste au sol. `loin(id)` rend une distance, ou -1.
function tpsPremier(s,a,loin,prend){const l=s.pl.map((q,id)=>[q.enJeu?loin(id):-1,id]).filter((v)=>v[0]>=0).sort((u,v)=>u[0]-v[0])
for(let i=0;i<l.length;i++){if(l.some((v)=>v[0]===l[i][0]&&!amis(a,v[1],l[i][1])))return
if(prend(l[i][1]))return}}function tpsRamasse(s,a,chem){for(let i=s.tas.length-1;i>=0;i--){const t=s.tas[i],[x,y]=centre(s,t.k)// D'abord qui passe dessus, puis qui finit à côté : une pierre à mes pieds est à moi sans que je danse autour.
const loin=(id)=>{const n=chem[id].indexOf(t.k),d=dist2(s.pl[id].x,s.pl[id].y,x,y)
return n>=0?n:d<=RAMASSE*RAMASSE?100+d:-1}
tpsPremier(s,a,loin,(id)=>{const m=batPrend(s,a,id,t)
if(!m){batPlus(s,a,id,t);return false}fx(s,'ramasse',x,y,id,t.g,m)
t.n-=m
return t.n<=0})
if(t.n<=0)s.tas.splice(i,1)}for(const o of s.sources)if(o.n>0)tpsPremier(s,a,(id)=>chem[id].indexOf(o.k),(id)=>{const m=batPrend(s,a,id,{g:'eclat',n:o.n})
if(m)fx(s,'ramasse',...centre(s,o.k),id,'eclat',m)
o.n-=m
return o.n<=0})// La mine se vide au passage de son maître ; un allié n'y prend que pleine, deux pierres au plus.
for(let k=0;k<s.cases.length;k++){const o=s.cases[k]
if(!o||o.g!==CHOSE.mine||o.n<=0)continue
s.pl.forEach((q,id)=>{if(!q.enJeu||!chem[id].includes(k)||!amis(a,id,o.de))return
const n=o.de===id?o.n:o.n>=TT.mine.reserve?MINE.allie:0,m=n?batPrend(s,a,id,{g:'pierre',n}):0
if(m)fx(s,'ramasse',...centre(s,k),id,'pierre',m)
o.n-=m})}}function tpsMarche(s,a,k){const tt=s.tt,chem=s.pl.map((q,id)=>tpsVoie(s,a,id,tt.plans[id].l[k]))
tpsCroise(s,chem)
tt.de=s.pl.map((q)=>[q.x,q.y])
tt.des=s.ga.map((g)=>[g.n,g.x,g.y])
tt.chem=chem
s.pl.forEach((q,id)=>{if(!q.enJeu)return
const l=chem[id],n=l.length,t=tt.plans[id].l[k],[x,y]=centre(s,l[n-1])
q.x=x;q.y=y
if(n>1){q.fx=colDe(s,l[n-1])-colDe(s,l[n-2]);q.fy=ligDe(s,l[n-1])-ligDe(s,l[n-2])}if(t.d){q.fx=TPS_DIR[t.d][0];q.fy=TPS_DIR[t.d][1]}})
tpsRangs(s,chem)}// Les gardes emmenés marchent dans les pas de leur maître, deux de front ; les autres rentrent à leur poste.
function tpsRangs(s,chem){const rang=s.pl.map(()=>0)
for(const g of s.ga){if(!g.avec){if(vif(s,g.de))[g.x,g.y]=garPoste(s,g.de,g.poste);continue}const l=chem[g.de],i=rang[g.de]++,[x,y]=s.pl[g.de].enJeu?centre(s,l[Math.max(0,l.length-1-(i>>1))]):[g.x,g.y]
if(!s.pl[g.de].enJeu)continue
g.x=r2(x+(i%2?0.24:-0.24));g.y=r2(y+(i%2?-0.24:0.24))}}// Bâtir, jouer, choisir sa voie : avant les coups du même temps, car au doute on donne raison à qui se défend (T29).
function tpsActes(s,a,k){for(const p of a.players){const id=p.id,q=s.pl[id],t=s.tt.plans[id].l[k],ou=q.enJeu?caseDe(s,q.x,q.y):-1
if(!q.enJeu)continue
if(t.g===TPS_A&&ou===t.k)t.fait=fais(s,a,id)// L'atout part d'où l'on est vraiment. Déjà joué à ce tour, B ne pose rien d'autre.
else if(t.g===TPS_B&&q.sac&&t.ref===q.sac)t.fait=joue(s,a,id)
else if((t.g===TPS_RESTE||t.g===0)&&s.tt.chem[id].length<2&&!t.l.length){const v=tpsSocle(s,id,ou)
if(v)t.fait=prendVoie(s,a,id,v)}}}// La cible vraie d'un coup vers la case k : qui s'y trouve après la marche. Une personne partie laisse le coup dans le vide.
function tpsCible(s,a,id,k){const j=s.pl.findIndex((q,i)=>q.enJeu&&q.abri<=0&&!amis(a,id,i)&&caseDe(s,q.x,q.y)===k)
if(j>=0)return'j'+j
const g=s.ga.find((o)=>o.pv>0&&!amis(a,id,o.de)&&caseDe(s,o.x,o.y)===k)
if(g)return'g'+g.n
const h=regCoeurEn(s,k)
if(h>=0&&vif(s,h))return!amis(a,id,h)&&regOuvert(s,h)?'c'+h:''
const o=s.cases[k]
if(o&&o.g!==CHOSE.ruine)return o.g>=CHOSE.rocher||!amis(a,id,maitre(o))||(o.vole&&o.de===id)?'k'+k:''
return s.pieges.some((t)=>t.k===k&&!amis(a,id,t.de))?'k'+k:''}function tpsFrappes(s,a,k){for(const p of a.players){const id=p.id,q=s.pl[id],t=s.tt.plans[id].l[k]
if(!q.enJeu||t.g<1||t.g>4||!voisines(s,caseDe(s,q.x,q.y)).includes(t.k))continue
const ref=tpsCible(s,a,id,t.k)
q.lev=TPS_FRAPPE                                               // il retombe quand le coup se voit ; l'image du marteau ; tpsImage le repose
q.cible=ref
if(!ref)continue
const o=ref[0]==='k'?s.cases[t.k]:null,[x,y]=centre(s,t.k)
t.ref=ref;t.fait=true
q.abri=0
s.tt.plans[id].coup=ref
const force=atoForce(s,id,ref)
blesse(s,ref,o&&o.g===CHOSE.rocher?PV.rocher:force,id,'marteau')
son(s,a,force>1?'fort':'coup'+(1+k))
fx(s,'coup',q.x+(x-q.x)*0.6,q.y+(y-q.y)*0.6,id,'',force)}}// Toutes les tourelles au temps 2. Une Ombre entrée dans la portée à ce temps même n'est pas encore vue.
function tpsTire(s,a,k){if(k===1){const traits=[]
for(let c=0;c<s.cases.length;c++){const o=s.cases[c]
if(!o||o.g!==CHOSE.tourelle)continue
const[x,y]=centre(s,c),r=portee(s,o)+1e-6
const neuves=s.pl.filter((q,id)=>q.enJeu&&q.abri<=0&&s.voie[id]===OMBRE&&dist2(s.tt.de[id][0],s.tt.de[id][1],x,y)>r*r)
neuves.forEach((q)=>{q.abri=1})
o.ref=''
s.tirs=[]
tire(s,a,c)
neuves.forEach((q)=>{q.abri=0})
traits.push(...s.tirs)}s.tirs=traits.map((f)=>Object.assign({},f,{t:1}))
tirs(s,a)
s.tirs=traits.slice(0,MAX.tirs)                               // le coup est compté ; ce qui reste n'est que le trait à dessiner
}for(const o of s.cases)if(o&&o.vole&&--o.vole.t<=0){delete o.vole;o.ref=''}}// Les gardes au temps 3. Leurs coups sur un même corps n'en font qu'un, plus fort : quatre gardes ôtent quatre, pas un.
function tpsGardes(s,a){const par={}
for(const g of s.ga){const q=s.pl[g.de],[hx,hy]=centre(s,s.base[g.de].k),P=s.tt.plans[g.de]
let ref=''
if(!g.avec)ref=vif(s,g.de)?garVeille(s,a,g,hx,hy):''
else if(q.enJeu){const c=lisCible(s,P.coup||'')
if(c&&garVise(s,a,g.de,P.coup,c)&&Math.hypot(c.x-q.x,c.y-q.y)<=1.6)ref=P.coup
else ref=garProche(s,a,g.de,q.x,q.y,1.5,true)}g.cible=ref
if(!ref||(ref[0]==='c'&&!regOuvert(s,+ref.slice(1))))continue
const cle=ref+'/'+g.de
if(par[cle])par[cle].n++
else{par[cle]={ref,n:1,de:g.de};const c=lisCible(s,ref);fx(s,'coup',c.x,c.y,g.de)}}for(const cle of Object.keys(par))blesse(s,par[cle].ref,par[cle].n,par[cle].de,'garde')}// En phase 0, un cœur ne perd que quatre PV par tour. Ce qui dépasse s'enlève à chacun son tour, jamais au dernier de la liste.
function tpsBorne(s){if(s.phase>0)return
s.co.forEach((co,h)=>{const l=s.coups.filter((c)=>c.ref==='c'+h&&c.par>=0)
let reste=Math.max(0,TT.phase0-(s.tt.vus[h]-co.pv))
const veut=l.map((c)=>c.n),total=veut.reduce((n,v)=>n+v,0)
if(total<=reste)return
l.forEach((c)=>{c.n=0})
for(let i=s.tt.tour+h;reste>0;i++){const j=i%l.length
if(l[j].n<veut[j]){l[j].n++;reste--}}})
s.coups=s.coups.filter((c)=>c.n>0)}// Poussé ou ramené sur une case déjà prise, un corps va sur la plus proche qui est libre : deux corps ensemble se cacheraient l'un l'autre.
function tpsRange(s,a,avant){s.pl.forEach((q,id)=>{if(!q.enJeu||(q.x===avant[id][0]&&q.y===avant[id][1]))return
const k=caseDe(s,q.x,q.y),pris=s.pl.some((o,j)=>j!==id&&o.enJeu&&caseDe(s,o.x,o.y)===k)
;[q.x,q.y]=centre(s,pris?regRetour(s,a,k):k)})}function tpsTemps(s,a,k){const tt=s.tt,avant=()=>s.pl.map((q)=>[q.x,q.y]),abri=s.pl.map((q)=>q.abri>0)
const fxs=s.fx.slice(),choses=()=>s.cases.map((o)=>o&&Object.assign({},o)),cs=choses()
tt.avant={pl:s.pl.map((q)=>[q.energie,q.enJeu]),co:s.co.map((c)=>[c.pv,c.ferme]),bati:[],cases:[]}
tt.temps=k                                                       // l'heure des chutes de ce temps (finSort)
if(k===0)s.tt.plans.forEach((P)=>{P.coup=''})
son(s,a,'cloche',{step:k*4})
tpsMarche(s,a,k)
tpsRamasse(s,a,tt.chem)
const marche=s.fx.slice(),sons=s.son.file.length
pieges(s,a)
let ou=avant()
zones(s,a)
tpsRange(s,a,ou)
tpsActes(s,a,k)
const pose=choses()
tpsTire(s,a,k)
tpsFrappes(s,a,k)
if(k===TT.temps-1)tpsGardes(s,a)
tpsBorne(s)
s.pl.forEach((q,id)=>{if(!q.enJeu||q.abri>0||!s.coups.some((c)=>c.ref==='j'+id))return
tt.recu[id]++// Touché avant l'heure, on ne rentre plus : la parade du Raccourci. Lancé à ce temps même, il tient.
s.zones=s.zones.filter((z)=>z.g!=='raccourci'||z.de!==id||z.t>=TT.temps)})
ou=avant()
applique(s,a)// Qui tient la dernière case claire ne recule plus : il faut le battre. Un coup l'en sortait, et tous tombaient dans le noir ensemble.
if(tpsAge(s)>=2+TT.clair.length)s.pl.forEach((q,id)=>{if(q.enJeu&&caseDe(s,ou[id][0],ou[id][1])===tpsMilieu(s))[q.x,q.y]=ou[id]})
tpsRange(s,a,ou)
s.co.forEach((co,h)=>{if(co.ferme>0)tt.pris[h]=1})
s.pl.forEach((q,id)=>{if(abri[id])q.abri=0                                         // la protection du retour couvre un temps, pas deux
q.arret=0
if(!q.enJeu)for(let i=k+1;i<TT.temps;i++){const t=tt.plans[id].l[i];t.g=0;t.l=[];t.d=0}})
tpsRamasse(s,a,s.pl.map((q)=>[caseDe(s,q.x,q.y)]))
tt.temps=k+1// La règle joue le temps d'un bloc ; l'œil doit voir marcher, bâtir, frapper, tomber. L'image garde donc l'ancien état jusqu'à son heure.
tt.avant.bati=tpsEcart(cs,pose)
tt.avant.cases=tpsEcart(pose,s.cases)
for(const e of s.fx)if(!fxs.includes(e)&&!marche.includes(e))e.t+=TPS_FRAPPE
for(const f of s.tirs)f.t+=TPS_FRAPPE
tt.tard=s.son.file.splice(sons)}// Les cases dont l'allure a changé, avec ce qu'elles montraient : quelques-unes par temps, jamais le plateau entier (S1).
const tpsEcart=(de,a)=>de.map((o,k)=>[k,o]).filter(([k,o])=>{const v=a[k];return!o!==!v||(!!o&&(o.g!==v.g||o.niv!==v.niv||o.pv!==v.pv))})// ----- La cloche : ce que le tour laisse -----
// Les lueurs du tour d'après, annoncées sur leurs sources ; elles tournent d'une source à l'autre pour n'en favoriser aucune.
function tpsAnnonce(s,a){const l=s.sources,n=s.pl.filter((q)=>!q.sorti).length
if(!l.length)return
if(s.tt.source===undefined)s.tt.source=a.randInt(0,l.length-1)
for(let i=Math.ceil(TT.source*n);i>0;i--){const o=l[s.tt.source%l.length]
o.vient=(o.vient||0)+1
o.tremble=1
s.tt.source++}}function tpsPousse(s,a){const T=s.tt.tour,fini=T>=s.fin0                            // au tour suivant, plus rien ne pousse
for(const o of s.sources){if(o.vient)o.n=Math.min(SOURCE.reserve,o.n+o.vient)
o.vient=0;o.tremble=0}if(T+2<=s.fin0)tpsAnnonce(s,a)
for(const o of s.cases){if(!o)continue
delete o.vieux
if(o.g===CHOSE.mine&&o.eveil<=0)o.n=Math.min(TT.mine.reserve,o.n+TT.mine.tour)
if(o.eveil>0)o.eveil--}if(!fini)for(const r of s.rochers){const o=s.cases[r.k]
if(o&&o.g===CHOSE.rocher){r.t=0;continue}r.t=r.t>2||r.t<=0?2:r.t-1                          // cassé à ce tour, il manque deux tours entiers
if(r.t>0)continue
if(libre(s,a,r.k))s.cases[r.k]={g:CHOSE.rocher,de:-1,niv:0,pv:PV.rocher,eveil:0,t:0,n:0}
else r.t=1}}function tpsUse(s,a){const n=tpsAge(s)
if(n<1)return
if(n<=3){for(let k=0;k<s.cases.length;k++)if(s.cases[k]&&s.cases[k].g===CHOSE.mur)blesse(s,'k'+k,1,-1,'usure')
son(s,a,'effrite')}for(const p of a.players)if(vif(s,p.id))blesse(s,'c'+p.id,n===1?Math.ceil(s.co[p.id].max*TT.usure[0]):s.co[p.id].pv,-1,'usure')
applique(s,a)
if(n>=3)tpsMord(s,a,Math.min(n-3,TT.clair.length-1))}// La nuit mord tous ceux qui sont hors du clair, ensemble : tombés au même tour, même place (D-451). Ce qui départage, c'est la dernière
// case éclairée, que tout le monde voit et qu'un seul peut tenir.
function tpsMord(s,a,i){s.clair=TT.clair[i]
const n=TT.dehors[i]
for(const g of s.ga)if(!balClair(s,g.x,g.y))blesse(s,'g'+g.n,n,-1,'nuit')
s.pl.forEach((q,id)=>{if(q.enJeu&&!balClair(s,q.x,q.y))blesse(s,'j'+id,n,-1,'nuit')})
applique(s,a)}function tpsCloche(s,a){const tt=s.tt,T=tt.tour
tt.temps=TT.temps-0.5
if(tpsAge(s)===2)batDegage(s)
s.pl.forEach((q,id)=>{const co=s.co[id]
q.lent=regMoins(q.lent);q.repit=regMoins(q.repit);q.calme++
co.ferme=0
co.calme=co.pv<tt.vus[id]?0:COEUR.calme                  // intact ce tour, le prochain coup préviendra son maître
if(s.phase<2&&vif(s,id)&&co.pv===tt.vus[id]&&co.pv%PV.cristal){co.pv=regCran(co.pv)*PV.cristal;co.ote.fill(0)}if(!q.sorti&&!vif(s,id))fait(s,id,'sansCoeur',240)
if(q.enJeu&&s.phase<2&&!tt.recu[id]&&!tt.plans[id].coup&&chez(s,id,q.x,q.y))q.energie=Math.min(ENERGIE,q.energie+TPS_SOIN)})
tpsPousse(s,a)
coffres(s,a)
tpsUse(s,a)
for(const p of a.players){const id=p.id,q=s.pl[id]
if(!q.sorti&&!q.enJeu&&q.retour>0&&--q.retour===0)revient(s,a,id)
if(T<s.fin0&&vif(s,id)&&avec(s,id)+postes(s,id)<a.statOpt(p).gardes)nesGardes(s,a,id,1)
s.nee[id]=0// Plus un cœur : la même énergie pour tous ceux qui entrent dans la nuit, plus un point par flamme prise.
if(tpsAge(s)===2&&q.enJeu)q.energie=ENERGIE+s.prime[id]}if(tpsAge(s)<2&&!over(s,a))balSaut(s,a)                     // partie jouée : aucune nuit ne vient plus, rien à annoncer
tt.temps=TT.temps
tt.compte=T}// ----- L'image : rien ici ne décide -----
// La règle met les corps à l'arrivée d'un coup ; l'image les y fait glisser. Ces deux fonctions se lisent dans draw.
const tpsDepuis=(s)=>s.tt.horloge-Math.max(0,s.tt.temps-1)*TT.battement                       // images depuis le début du temps montré
const tpsPart=(s)=>(s.tt.temps>=TT.temps&&s.tt.horloge>TT.battement*TT.temps?1:Math.min(1,(s.tt.horloge-Math.max(0,s.tt.temps-1)*TT.battement)/TPS_GLISSE))
function tpsCorps(s,id){const q=s.pl[id],l=s.tt.chem[id]||[],v=tpsRevele(s)?tpsPart(s):1
if(v>=1||l.length<2||(!q.enJeu&&!(s.tt.avant&&s.tt.avant.pl[id][1])))return[q.x,q.y]
const d=v*(l.length-1),i=Math.floor(d),[x,y]=centre(s,l[i]),[u,w]=centre(s,l[Math.min(i+1,l.length-1)])
return[x+(u-x)*(d-i),y+(w-y)*(d-i)]}function tpsGarde(s,i){const g=s.ga[i],d=s.tt.des.find((o)=>o[0]===g.n),v=tpsRevele(s)?tpsPart(s):1
return v>=1||!d?[g.x,g.y]:[d[1]+(g.x-d[1])*v,d[2]+(g.y-d[2])*v]}// L'état tel qu'on le voit : les mêmes choses, les corps en chemin. Une copie de surface, jamais l'état lui-même (F16).
function tpsVue(s){const v=s.tt.avant,t=tpsDepuis(s)
if(!tpsRevele(s)||!v||t>=TPS_CHUTE)return s
const frappe=t>=TPS_FRAPPE,marche=tpsPart(s)<1,cases=s.cases.slice()
if(!frappe)for(const[k,o]of v.cases)cases[k]=o
if(t<TPS_GLISSE)for(const[k,o]of v.bati)cases[k]=o
return Object.assign({},s,{cases,pl:s.pl.map((q,id)=>{const[x,y]=tpsCorps(s,id),[energie,la]=v.pl[id],o={x,y}
if(x!==q.x||y!==q.y)o.glisse=true
if(la){o.enJeu=true;o.sorti=false}                    // qui tombe marche et frappe d'abord, comme tout le monde
if(!frappe)o.energie=energie
if(q.lev>MARTEAU.leve)o.lev=0
return Object.assign({},q,o)}),ga:marche?s.ga.map((g,i)=>{const[x,y]=tpsGarde(s,i);return Object.assign({},g,{x,y})}):s.ga,co:frappe?s.co:s.co.map((c,h)=>Object.assign({},c,{pv:v.co[h][0],ferme:v.co[h][1]})),fx:s.fx.filter((e)=>e.t<=FX_T),tirs:s.tirs.filter((f)=>f.t<=TOUR.vol),})}// Le joueur là où il prépare, sous son fantôme : c'est là que A dit ce qu'il ferait et que B refuse. null hors de la préparation.
function tpsLa(s,a,id){const P=s.tt.plans[id]
if(!a.turn.together||!P||P.t>=TT.temps)return null
const[x,y]=centre(s,P.k)
return Object.assign({},s.pl[id],{x,y})}const tpsRevele=(s)=>s.tt.compte<s.tt.tour&&s.tt.temps>0&&s.tt.plans.length>0&&!s.tt.ouvert// Combien de temps du plan de id se montrent à tous. Dans les trois dernières secondes, ce qui se ferme encore ne se voit plus :
// la main levée le dit, et personne ne gagne à attendre pour lire les autres.
// Le dessin l'appelle avec `a` en deuxième, comme toute fonction du contrat ; l'IA, qui n'en a pas besoin, sans.
function tpsVu(s,a,id){const P=s.tt.plans[id===undefined?a:id]
return tpsCache(s)?Math.min(P.t,P.montre||0):P.t}function tpsImage(s,a){s.tirs=s.tirs.filter((f)=>--f.t>0)
s.pl.forEach((q)=>{if(q.lev>0&&--q.lev===0)q.cible=''})}// ----- Un pas du mode, appelé par update -----
function tpsUpdate(s,a){// La résolution reste ouverte tant que dure la scène : sans cela, le noyau rappellerait un joueur sur un plateau fini.
const tt=s.tt
if(s.scene>0){tt.avant=null;tpsImage(s,a);a.clock(0);a.endTurn(3);ending(s,a);return}s.pas++
for(const e of s.fx)e.t--
s.fx=s.fx.filter((e)=>e.t>0)
for(const p of a.players){const q=s.pl[p.id]
if(q.nonT>0&&--q.nonT===0)q.non=''
if(q.sorti)jeuRegarde(s,a,p)}tt.ouvert=!!a.turn.together
if(tt.ouvert){iaPense(s,a)
for(const p of a.players)tpsPrepare(s,a,p)
if(!tpsCache(s))for(const P of tt.plans)P.montre=P.t
tpsHeure(s,a)}else if(tt.compte<tt.tour){// Le chrono du tour qui vient, arrêté. Vide, le bandeau montrerait ce qui reste de la partie ; un 3, 2, 1 rouge n'annonçait rien à faire.
a.clock(a.opt.chrono)
tpsImage(s,a)
if(tt.temps<TT.temps&&tt.horloge===tt.temps*TT.battement)tpsTemps(s,a,tt.temps)
if(tt.temps===TT.temps&&tt.horloge>=TPS_CLOCHE)tpsCloche(s,a)
tt.horloge++
if(tt.tard.length&&tpsDepuis(s)>=TPS_FRAPPE){s.son.file.push(...tt.tard);tt.tard=[]}}// NOTE 2026-12-29 (D-451) : un tour commencé se joue jusqu'à sa cloche, nuit comprise, avant qu'on compte les camps. La partie se fermait
// au temps où le dernier rival tombait : qui serait tombé deux temps plus tard, dans le même tour, gagnait seul, avec l'or des paris.
const compte=tt.ouvert||tt.compte===tt.tour
a.intensity(s.phase>1?1:s.phase>0?0.6:0.4)
if((compte&&over(s,a))||a.timeLeft<a.realSeconds(1.5)/60+0.1)finish(s,a)
jeuSonne(s,a)}// Carton Plein : le déroulé d'un niveau d'aventure (CONTRAT §6, conception/aventure.md §3 et §4) : préparation, vagues, accalmies,
// reprises, bloc à porter, tourelle servie. Les niveaux sont au module 52, les Ternes au 55, les boss au 57.
//
// Deux règles tiennent tout le module. Personne n'attend personne : le temps seul fait partir une vague. Et rien de commun ne se
// gâche : ce qui sert à l'équipe (bloc, lueurs du bloc, PV du cœur) avance avec qui aide et ne recule jamais par la faute d'un seul.
//
// s.av : niveau, vague (en cours, ou qui vient), etat ('prepare', 'vague', 'accalmie', 'fin', 'chute'), t (pas dans cet état), dure (sa
//   durée prévue), reprises (flammes restantes), hate, sorties [{ g, p, t }] (à naître), passe [pas de la dernière sortie, par porte],
//   attendent [par porte], bloc { x, y, n, vers } ou null, blocs (encore à venir), rendu, sert [case servie, par place], sacs et bas
//   (ce que porte chacun, et qui est tombé), meca (52), dits et touches (55).
const AVE_FIN=120                          // pas : deux secondes de lumière avant la suite, ou de silence avant la reprise
const AVE_SORT={debut:60,part:0.45,ecart:18,serre:12,seul:360,boss:90}    // pas ; part de la durée où l'on naît ; seul : une porte après l'autre
const AVE_TARD=1.25,AVE_DEFAIT=3         // fois la durée prévue : ce qui reste se hâte ; puis se défait, pour qu'aucun niveau ne se bloque
const AVE_SERRE=0.72                       // une vague sort en sept dixièmes de sa durée écrite : la partie presse, et un niveau tient en moins de quatre minutes
const AVE_DERNIERS=4                      // tous sortis et si peu debout : ils se hâtent aussitôt, personne n'attend un traînard
const AVE_RESTE=200                        // s de jeu : au-dessous, aucun niveau ne commence qu'on ne pourrait finir
const AVE_BLOC={pres:1.1,part:[0,0.35,0.8,1],eclats:3}
const AVE_RALENTI=100,AVE_LENT=7         // images de ralenti au dernier coup ; une sur sept avance
const AVE_RAPPEL=240                       // pas : l'annonce est passée, on rebâtit, on peut lire d'où venait le mal
const AVE_BORNE=90                         // pas de la pause avant de rappeler qu'une borne se tient pour voter
const AVE_COLLE=1.05                       // case : collé à une tourelle, dessus ou juste à côté
const AVE_DOTE=[[15,17],[17,19],[19,20],[21,22]]    // pierres de chacun, au premier et au dernier niveau du chapitre
const AVE_SEUL=1.5                         // seul, on bâtit pour deux
const AVE_GARDE=130                        // pas entre deux coups d'un garde : il retient la vague, il ne la gagne pas à la place des joueurs
const AVE_ART={1:'item:tourelle',2:'item:piege',3:'item:tourelle',8:'item:mine'}
const aveChapitre=(n)=>Math.floor((n-1)/6)
const aveBourse=(n,joueurs)=>{const c=aveChapitre(n),[de,a]=AVE_DOTE[c]
return{pierre:Math.min(AV.bourse,Math.round((de+(a-de)*((n-1)%6)/5)*(joueurs===1?AVE_SEUL:1))),eclat:c}}// Le côté calme du cœur : à deux cases de lui, hors des routes, le plus loin de la porte. On y revient, et les socles y sont.
function aveBase(s,coeur,second){const N=nivDe(s),portes=N.portes.filter((p)=>!p.vers===!second),route=portes.flatMap((p)=>nivCases(p.tracer)),k=nivK(coeur)
let mieux=null,note=-Infinity
for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const c=coeur[0]+2*dx,r=coeur[1]+2*dy,q=r*s.C+c
if(!dansGrille(s,c,r)||s.decor[q]!=='.'||N.filons.some((f)=>nivK(f)===q))continue
const v=Math.hypot(c-portes[0].k[0],r-portes[0].k[1])-(route.includes(q)?100:0)
if(v>note){note=v;mieux=[dx,dy]}}const[dx,dy]=mieux,d=k+dx+dy*s.C,cote=dx?s.C:1
return{k,dep:d+dx+dy*s.C,seuil:d+dx+dy*s.C,socles:[d-cote,d,d+cote],filons:N.filons.map(nivK)}}
/*
	* Le niveau n, tout entier, comme s'il n'y avait jamais rien eu avant (Z2) : y arriver à pied, y partir ou le reprendre donnent la
	* même chose. Seuls restent ce qui est à la partie : reprises, parades déjà dites, comptes des titres.
	*/
function aveNiveau(s,a,n){const v=s.av,N=NIVEAUX[n],j=Math.max(1,a.players.filter((p)=>!a.isOut(p)).length),dote=aveBourse(n,j),depart=nivDeparts(n,a.players.length)
v.gens=j                                 // qui est parti n'attire plus de monstres : tout le niveau se compte sur ceux qui sont là
s.C=NIV_LARGE;s.R=NIV_HAUT;s.lieu=N.lieu;s.decor=nivDecor(n);s.phase=0;s.num=0
Object.assign(v,{niveau:n,vague:0,etat:'prepare',t:0,dure:AV.prepare,hate:false,sorties:[],passe:N.portes.map(()=>0),attendent:[],bloc:null,blocs:N.bloc?(j>4?2:1):0,rendu:0,sert:a.players.map(()=>-1),sacs:a.players.map(()=>''),bas:a.players.map(()=>false),touches:[],repris:false,meca:null,lent:0,mal:{},pire:null})
s.cases=new Array(s.C*s.R).fill(null)
s.rochers=nivRochers(n).map((k)=>({k,t:0}))
for(const q of s.rochers)s.cases[q.k]={g:CHOSE.rocher,de:-1,niv:0,pv:PV.rocher,eveil:0,t:0,n:0}
s.sources=[];s.tas=[];s.zones=[];s.pieges=[];s.tirs=[];s.coups=[];s.ga=[];s.te=[];s.fx=[]
s.base=a.players.map(()=>aveBase(s,N.coeur,false))
s.co=[{pv:AV.coeur,max:AV.coeur,ferme:0,calme:0,mort:0,ote:a.players.map(()=>0)}]
s.voie=a.players.map(()=>0);s.nee=a.players.map(()=>0)
s.bourse=a.players.map(()=>({pierre:dote.pierre,eclat:dote.eclat}))
for(const p of a.players){regFiche(s,a,p.id)
const q=s.pl[p.id],[c,r]=depart[p.id]
q.x=c+0.5;q.y=r+0.5
if(a.isOut(p)){q.enJeu=false;q.sorti=true;q.energie=0}else nesGardes(s,a,p.id,garQuota(s,a,p.id))
s.ia[p.id]=iaFiche(p.id)}aveBlocNeuf(s)
nivPas(s,a)
aveAffiche(s,a)}function aveInit(s,a){s.av={niveau:1,vague:0,etat:'prepare',reprises:AV.reprises,rendues:false,dits:''}
a.stageRecord(Math.max(0,...a.players.map((p)=>finLoin(a,p))))
a.goStage(a.opt.niveau)
atoJour(s,a)
aveNiveau(s,a,a.opt.niveau)              // l'état est entier dès init : l'aperçu et le premier dessin le lisent avant aveStage
}function aveStage(s,a){aveNiveau(s,a,a.stage)
const N=nivDe(s)
a.stageInfo({title:N.nom,news:N.news,art:N.boss?'signe:'+N.boss.g:AVE_ART[a.stage]||'item:trottin'})}// ----- Ce qui va sortir -----
// Les Ternes d'une vague, dans l'ordre où ils naissent : les Trottins ouvrent et ferment la marche, les autres au milieu, jamais deux
// ensemble à la même porte. Seul, on ne court pas partout à la fois : les portes s'ouvrent l'une après l'autre.
function aveFile(s,a){const v=s.av,V=nivVague(v.niveau,v.vague,nivGens(s,a),a.opt.difficulte),portes=nivPortes(s,v.vague),rares=[],tete=Math.ceil(V.T/2)
for(const e of Object.keys(NIV_MENACE))if(e!=='T')for(let i=0;i<(V[e]||0);i++)rares.push(e)
const suite=new Array(tete).fill('T').concat(rares,new Array(V.T-tete).fill('T')),pas=V.s*60*AVE_SERRE*AVE_SORT.part/suite.length
const out=suite.map((g,i)=>{const rang=i%portes.length
return{g,p:portes[rang],t:AVE_SORT.debut+Math.floor(i*pas)+(nivGens(s,a)===1?rang*AVE_SORT.seul:0)}})
if(V.boss)out.push({g:nivDe(s).boss.g,p:0,t:AVE_SORT.boss})
return out.sort((x,y)=>x.t-y.t)}function aveAffiche(s,a){const v=s.av,l=v.etat==='vague'?v.sorties:v.etat==='fin'||v.etat==='chute'?[]:aveFile(s,a)
v.attendent=nivDe(s).portes.map((x,i)=>l.filter((q)=>q.p===i).length)}function aveNaissances(s,a){const v=s.av,i=s.te.length>=AV.ecran?-1:v.sorties.findIndex((q)=>q.t<=v.t&&v.t>=v.passe[q.p])
if(i<0)return
const q=v.sorties[i]
v.sorties.splice(i,1)
v.passe[q.p]=v.t+(nivGens(s,a)>4?AVE_SORT.serre:AVE_SORT.ecart)
trnNe(s,a,q.g,q.p)
aveAffiche(s,a)}// ----- Le temps d'un niveau -----
const aveCalme=(v)=>v.etat==='prepare'||v.etat==='accalmie'
const avePasse=(v,etat,dure)=>{v.etat=etat;v.t=0;v.dure=dure}// Qui n'a rien choisi reçoit la voie la moins prise : l'hésitant ne part pas plus faible que les autres.
function aveVoies(s,a){if(s.av.niveau<2)return
for(const p of a.players){if(s.voie[p.id]||s.pl[p.id].sorti)continue
const n=[BELIER,REMPART,OMBRE].map((v)=>s.voie.filter((x)=>x===v).length)
prendVoie(s,a,p.id,1+n.indexOf(Math.min(...n)))}}function aveVague(s,a){const v=s.av,l=nivDe(s).vagues
if(v.vague===0)aveVoies(s,a)
avePasse(v,'vague',Math.round(l[v.vague].s*60*AVE_SERRE))
s.phase=1
nivPas(s,a)                               // le lieu ferme ses ponts et compte les voix avant qu'on sache qui sort où
v.sorties=aveFile(s,a)
v.passe=v.passe.map(()=>0)
aveAffiche(s,a)
a.announce(v.vague===l.length-1?'DERNIÈRE VAGUE':'LES AUTOMATES','white')
son(s,a,'attaque')}const aveVote=(N)=>!!(N.ponts||N.etendards)
function aveAccalmie(s,a){const v=s.av,N=nivDe(s)
v.vague++;v.rendu=0;v.hate=false
avePasse(v,'accalmie',nivAccalmie(v.niveau,v.vague))
if(N.dort===v.vague)a.announce('PLUS DE TIRS','white')
if(aveVote(N))a.announce('VOTEZ','white')// Les lueurs tombent au large et restent jusqu'à la vague d'après : aller les chercher est un choix, pas une course contre un tas.
for(let i=0,n=1+Math.floor(nivGens(s,a)/2);i<n;i++){const k=nivK(N.rares[i%N.rares.length])
tas(s,k,'eclat',1)
for(const t of s.tas)if(t.k===k){t.dure=v.dure+Math.round(N.vagues[v.vague].s*60*AVE_SERRE);t.t=TAS.pret+t.dure}}if(v.vague===(N.voyage?1:Math.min(2,N.vagues.length-1))&&atoPose(s,a,aveCoin(s,a),COFFRE.annonce))son(s,a,'lueur')
son(s,a,'sauf')}// Où tombe le coffre du niveau : à six pas du cœur, hors des routes et de tout ce qui sert déjà. Toujours la même case, elle s'apprend.
function aveCoin(s,a){const N=nivDe(s),h=s.base[0].k,libre0=(c,r)=>s.decor[r*s.C+c]==='.'&&(!s.cases[r*s.C+c]||r*s.C+c===h)
const d=a.reach(s.C,s.R,libre0,[colDe(s,h),ligDe(s,h)]),pris=N.portes.flatMap((p,i)=>nivCases(nivTracer(s,i)))
for(const l of[N.filons,N.rares,N.lanternes||[],N.bloc?[N.bloc]:[],(N.ponts||[]).map((p)=>p.borne),N.etendards?N.etendards.bornes:[]])pris.push(...l.map(nivK))
let mieux=-1,note=Infinity
d.forEach((e,k)=>{if(e<3||pris.includes(k)||dalles(s,h).includes(k))return
const x=Math.abs(e-6)
if(x<note){note=x;mieux=k}})
return mieux}// Où chercher le mal : le côté de l'écran d'où entre une porte, comme on le dirait à ses amis.
const aveCote=(s,p)=>{const[c,r]=nivDe(s).portes[p].k;return c===0?'À GAUCHE':c===NIV_LARGE-1?'À DROITE':r===0?'EN HAUT':'EN BAS'}// Qui a le plus touché le château, et par où : { g, p, n }, ou null.
function avePire(s){let mieux=null
for(const[c,n]of Object.entries(s.av.mal)){const[g,p]=c.split('.');if(!mieux||n>mieux.n)mieux={g,p:+p,n}}return mieux}const aveQui=(s,q)=>{const nom=LEC_MONSTRES[q.g][0].toUpperCase();return BOS[q.g]?'BATTUS : '+nom:nom+', '+aveCote(s,q.p)}
function aveChute(s,a){const v=s.av,[x,y]=centre(s,s.base[0].k)
avePasse(v,'chute',AVE_FIN)
v.lent=AVE_RALENTI
v.pire=avePire(s)// NOTE 2026-12-29 (D-459) : jamais « perdu » en équipe. On dit ce qui est arrivé, puis jusqu'où l'on est allé.
a.announce('FORTIN TOMBÉ','white')// Perdre sans savoir pourquoi, c'est recommencer pareil : le téléphone dit qui, et de quel côté.
if(v.pire)for(const p of a.players)a.tell(p,aveQui(s,v.pire),{art:LEC_MONSTRES[v.pire.g][1]})
aveOr(s,a)
v.sorties=[];s.te=[];s.tirs=[];s.zones=[]
aveAffiche(s,a)
fx(s,'brise',x,y,-1)
son(s,a,'brise')
a.shake(0.6)}
/*
	* L'or tombé est à l'équipe (D-434) : ce que personne n'a ramassé quand le sol va s'effacer revient aux personnes présentes, une pièce
	* chacune à son tour. v.or retient où l'on en est, pour qu'une pièce seule n'aille pas toujours au premier.
	*/
function aveOr(s,a){const l=a.players.filter((p)=>!a.isOut(p)),gens=l.filter((p)=>!(p.level>0)),qui=gens.length?gens:l
if(!qui.length||!s.tas)return
for(const t of s.tas)if(t.g==='piece')for(let i=0;i<t.n;i++){const p=qui[(s.av.or||0)%qui.length],q=s.pl[p.id]
s.av.or=(s.av.or||0)+1
a.coin(p)
fx(s,'ramasse',q.x,q.y,p.id,'piece',1)
son(s,a,'coin',{seat:p.id})}s.tas=s.tas.filter((t)=>t.g!=='piece')}// Ce que chacun a fait pour les autres, et ce qui a eu raison de l'équipe : une défaite à plusieurs se raconte aussi.
function aveNotes(s,a,gagne){if(s.av.note)return
s.av.note=true
if(!gagne)a.bilan(null,{line:'NIVEAU '+a.stage+' SUR '+a.stages})
for(const p of a.players){const f=s.faits[p.id],sec=Math.round(f.sert/60),notes=[]// La cause d'abord, ou pourquoi le record ne bouge pas : sans cette ligne, on le croit oublié (Z3, D-355).
const sans=finSansRecord(a)
if(sans)notes.push(sans)
else if(!gagne&&s.av.pire)notes.push('PAR : '+LEC_MONSTRES[s.av.pire.g][0].toUpperCase())
if(f.boss>0)notes.push('COUPS AU BOSS : '+f.boss)
if(f.poses>0)notes.push(f.poses+(f.poses>1?' CONSTRUCTIONS':' CONSTRUCTION'))
if(sec>9)notes.push('TOURELLE SERVIE '+sec+' S')
a.bilan(p,{notes:notes.slice(0,2)})}}// La partie se clôt sur le niveau atteint. closeGroup peut refuser encore (D3) : on le lui redemande à chaque pas.
function aveClore(s,a,gagne){aveOr(s,a)
aveNotes(s,a,gagne)
closeGroup(s,a,gagne)}function aveApresChute(s,a){const v=s.av
if(v.reprises<=0||a.timeLeft<AVE_RESTE){aveClore(s,a,false);return}const pire=v.pire
v.reprises--
aveNiveau(s,a,v.niveau)
v.repris=true
v.pire=pire                              // la porte d'où le mal est venu se montre pendant qu'on rebâtit
v.dits=''                                // la parade se redit : c'est en reprenant qu'on veut la lire
}function aveApresNiveau(s,a){aveOr(s,a)// Un boss abattu rend tous les essais : vingt-quatre niveaux avec les mêmes trois reprises, une soirée se perdait sur une vague.
if(a.stage%6===0&&s.av.reprises<AV.reprises){s.av.reprises=AV.reprises;s.av.rendues=true}if(a.stage===a.stages)aveClore(s,a,true)
else if(a.timeLeft<AVE_RESTE)aveClore(s,a,false)
else a.nextStage()}// Le boss abattu, ceux qui le suivaient n'ont plus rien à faire là : on fête sa chute, on ne court pas après un dernier Trottin.
function aveBoss(s){const v=s.av,B=nivDe(s).boss
if(!B||!nivDe(s).vagues[v.vague].boss||v.sorties.some((q)=>q.g===B.g)||s.te.some((t)=>t.g===B.g))return
v.sorties=[]
for(const t of s.te){t.parti=true;fx(s,'casse',t.x,t.y,-1)}       // personne ne les a battus : ils ne rendent rien
}function aveTemps(s,a){const v=s.av,N=nivDe(s)
v.t++
if(v.etat==='prepare'&&v.t===1){a.announce(!v.repris&&!v.rendues?'BÂTISSEZ':v.reprises?v.reprises+1+' ESSAIS':'DERNIER ESSAI','white');v.rendues=false}if(v.etat==='prepare'&&v.t===AVE_RAPPEL&&v.pire&&!BOS[v.pire.g])for(const p of a.players)a.tell(p,'TOURELLES '+aveCote(s,v.pire.p),{art:'item:tourelle'})// Où bâtir se dit pendant qu'on peut bâtir. NOTE 2026-12-28 : dit à la naissance du premier Marcheur, le conseil arrivait à 28 secondes.
if(v.etat==='prepare'&&v.t===AVE_RAPPEL&&!(v.dits||'').includes('T ')){v.dits=(v.dits||'')+'T ';if(!v.pire)for(const p of a.players)a.tell(p,TRN_PARADE.T,{art:'item:tourelle'})}if(v.etat!=='chute'&&s.co[0].pv<=0){aveChute(s,a);return}if(aveCalme(v)){const reste=v.dure-v.t
if(reste<=0){aveVague(s,a);return}if(reste<=3*PAS_S&&reste%PAS_S===0)son(s,a,'compte',{step:BAL_COMPTE[3-reste/PAS_S]})// Rien à l'image ne dit comment on vote : le téléphone le dit à chaque pause, une fois l'annonce passée.
if(v.t===AVE_BORNE&&aveVote(N))for(const p of a.players)a.tell(p,'VOTE SUR UNE DALLE')
if(v.t%30===0)aveAffiche(s,a)     // un étendard ou un pont peut changer les portes d'ici là
a.clock(reste/60)
return}if(v.etat!=='vague'){if(v.t===v.dure-30)aveOr(s,a)     // avant la carte du niveau suivant : on voit la pièce rejoindre quelqu'un
if(v.t<v.dure)return
if(v.etat==='chute')aveApresChute(s,a)
else aveApresNiveau(s,a)
return}aveBoss(s)
aveNaissances(s,a)
v.hate=v.t>v.dure*AVE_TARD||(v.t>v.dure*0.8&&!v.sorties.length&&s.te.length<=AVE_DERNIERS&&!s.te.some((t)=>BOS[t.g]))
if(v.t>v.dure*AVE_DEFAIT&&v.t%60===0)for(const t of s.te)t.pv=Math.max(0,t.pv-Math.ceil(t.max/20))
if(v.sorties.length||s.te.length)return
if(v.vague<N.vagues.length-1){aveAccalmie(s,a);aveAffiche(s,a);return}avePasse(v,'fin',AVE_FIN)
aveAffiche(s,a)
fx(s,'cristal',...centre(s,s.base[0].k),-1)
a.announce('NIVEAU TENU','white')
son(s,a,'sauf')}// Le cœur a fini son voyage : seuil et socles le suivent, et ce qu'on avait bâti sous lui en l'attendant est rendu à ses pieds.
function aveArrive(s){const N=nivDe(s),k=s.base[0].k
if(!N.coeur2||k!==nivK(N.coeur2)||dalles(s,k).includes(s.base[0].socles[1]))return
s.base=s.base.map(()=>aveBase(s,N.coeur2,true))
const sous=[k].concat(dalles(s,k))
for(const q of sous){const o=s.cases[q]
s.cases[q]=null
if(!o||o.g>CHOSE.mine)continue
tas(s,q,'pierre',o.g===CHOSE.tourelle?PRIX.mur+PRIX.tourelle:PRIX.mur)
fx(s,'replie',...centre(s,q),o.de)}for(const t of s.pieges)if(sous.includes(t.k))tas(s,t.k,'pierre',PRIX.piege)
s.pieges=s.pieges.filter((t)=>!sous.includes(t.k))}// ----- Le bloc à porter -----
// Il n'obéit à personne : dès que quelqu'un se tient contre lui, il va au cœur par le plus court chemin, et plus vite à plusieurs. Ni bouton
// à apprendre, ni ami qui le tire de travers ; on le quitte en s'éloignant, et il attend.
function aveBlocNeuf(s){const v=s.av,q=nivDe(s).bloc
v.bloc=null
if(v.blocs<=0)return
v.blocs--
v.bloc={x:q[0]+0.5,y:q[1]+0.5,n:0,vers:-1}}function avePorter(s,a,id){const b=s.av.bloc,q=s.pl[id]
return!!b&&q.enJeu&&dist2(q.x,q.y,b.x,b.y)<=AVE_BLOC.pres*AVE_BLOC.pres}// La case suivante vers le cœur. Un rocher se contourne ; s'il n'y a que lui pour passage, le bloc passe à côté.
function aveSuite(s,a,k){const h=s.base[0].k,dur=(o)=>!!o&&(o.g===CHOSE.rocher||o.g===CHOSE.coffre)
for(const large of[false,true]){const d=a.reach(s.C,s.R,(c,r)=>{const q=r*s.C+c;return s.decor[q]==='.'&&(large||!dur(s.cases[q]))},[colDe(s,h),ligDe(s,h)])
let vers=-1
for(const q of voisines(s,k))if(d[q]>=0&&(vers<0||d[q]<d[vers]))vers=q
if(vers>=0)return vers}return h                                   // le sol est tombé sous lui : il regagne la terre du cœur
}// Un éclat à la fois, à qui a porté puis à qui en a le moins : le bloc est à l'équipe, pas au premier arrivé.
function aveLivre(s,a){const b=s.av.bloc,recu=s.pl.map(()=>0)
for(let i=0;i<AVE_BLOC.eclats;i++){let qui=-1,note=Infinity
for(const p of a.players){const e=s.bourse[p.id].eclat,n=recu[p.id]*100+(avePorter(s,a,p.id)?0:50)+e
if(!s.pl[p.id].sorti&&e<MAX.eclat&&n<note){note=n;qui=p.id}}if(qui<0)break
recu[qui]++
s.bourse[qui].eclat++
fait(s,qui,'eclats',1)
fx(s,'ramasse',s.pl[qui].x,s.pl[qui].y,qui,'eclat',1)}fx(s,'voie',b.x,b.y,-1)
son(s,a,'rare')
aveBlocNeuf(s)}function aveBloc(s,a){const b=s.av.bloc
if(!b)return
b.n=a.players.filter((p)=>avePorter(s,a,p.id)).length
if(!b.n)return
const part=nivGens(s,a)===1?AVE_BLOC.part[2]:AVE_BLOC.part[Math.min(3,b.n)],v=VIT[2]/PAS_S*part
if(b.vers<0)b.vers=aveSuite(s,a,caseDe(s,b.x,b.y))
const[x,y]=centre(s,b.vers),e=Math.hypot(x-b.x,y-b.y)
if(e>v){b.x=regArrondi(b.x+(x-b.x)/e*v);b.y=regArrondi(b.y+(y-b.y)/e*v);return}b.x=x;b.y=y;b.vers=-1
const[hx,hy]=centre(s,s.base[0].k)
if(Math.max(Math.abs(hx-x),Math.abs(hy-y))<=1)aveLivre(s,a)}// ----- Servir une tourelle -----
// Collé à une tourelle, de n'importe qui, on la fait tirer deux fois plus vite et viser ce qui presse le cœur. Un seul servant chacune.
// Rend la case servie, ou -1.
function aveServir(s,a,id){const v=s.av,q=s.pl[id]
v.sert[id]=-1
if(!q.enJeu)return-1
const pied=caseDe(s,q.x,q.y)
let mieux=-1,dm=Infinity
for(const k of[pied].concat(dalles(s,pied))){const o=s.cases[k],[x,y]=centre(s,k),dx=Math.abs(q.x-x),dy=Math.abs(q.y-y)
if(!o||o.g!==CHOSE.tourelle||o.eveil>0||v.sert.includes(k)||Math.max(dx,dy)>AVE_COLLE||dx*dx+dy*dy>=dm)continue
dm=dx*dx+dy*dy;mieux=k}if(mieux<0)return-1
v.sert[id]=mieux
const o=s.cases[mieux]
if(o.ref){fait(s,id,'sert',1)
if(o.t===signe(a,TOUR.vise))aveVise(s,a,mieux,o)       // elle vient de choisir : son servant choisit mieux
}if(o.t>1)o.t--
return mieux}function aveVise(s,a,k,o){const[x,y]=centre(s,k),[hx,hy]=centre(s,s.base[0].k),r=portee(s,o)
let dm=Infinity
for(const t of s.te){const d=dist2(t.x,t.y,hx,hy)
if(d<dm&&garExposee(s,a,o.de,'t'+t.n,x,y,r)){dm=d;o.ref='t'+t.n}}}// ----- Un pas -----
// Ce qu'on porte sur le dos n'est jamais perdu en tombant : l'aventure n'a pas de rival à qui le laisser.
function aveSacs(s){s.pl.forEach((q,id)=>{if(!q.enJeu)return
if(s.av.bas[id]&&!q.sac)q.sac=s.av.sacs[id]
s.av.sacs[id]=q.sac})
s.av.bas=s.pl.map((q)=>!q.enJeu)}
/*
	* Le dernier coup se voit (D-471) : au boss abattu et au château tombé, le monde n'avance qu'une image sur sept. Vrai : jeuUpdate saute
	* ce pas. L'heure de l'état avance quand même, la suite n'attend donc pas plus longtemps.
	*/
function aveFige(s){const v=s.av
if(!v.lent||s.done)return false
v.lent--
if(v.lent%AVE_LENT===0||v.t+1>=v.dure)return false
v.t++
return true}function avePas(s,a){// Plus une seule personne (D-453) : les IA ne jouent pas des heures devant qui attend au banc.
if(a.onlyBots()){aveClore(s,a,false);return}aveSacs(s)
for(const t of s.tas)if(t.g==='piece')t.t=Math.max(t.t,2)       // l'or attend qu'on le prenne : il ne s'use pas
aveTemps(s,a)
const v=s.av
if(v.etat==='chute'||s.done)return
nivPas(s,a)
aveArrive(s)
if(nivDort(s))for(const o of s.cases)if(o&&o.g===CHOSE.tourelle)o.eveil=Math.max(o.eveil,2)
trnPas(s,a)
bosPas(s,a)
for(const g of s.ga)if(g.t===GARDE.cadence)g.t=AVE_GARDE
v.sert.fill(-1)
for(const p of s.pas%2?a.players:a.players.slice().reverse())aveServir(s,a,p.id)
aveBloc(s,a)}// La fin d'un pas : l'heure qui passe clôt la partie assez tôt pour que tout soit réglé (SPEC §57).
function aveSuivi(s,a){if(!s.done&&a.timeLeft<0.1)aveClore(s,a,false)}// Carton Plein : les 24 niveaux de l'aventure et ce que chaque lieu fait (CONTRAT §6, conception/aventure.md §6).
//
// Un niveau est une donnée relue à la main : outils/test-aventure.js refuse un tracé qui n'est pas le plus court chemin de sa porte
// au cœur, parce que les Ternes, eux, prendraient le raccourci et passeraient loin de ce qu'on a bâti sur le dessin.
//
// Forme : { nom, news, lieu, plan, coeur, portes: [{ k, tracer, vers }], filons, rares, bloc, meca, vagues, boss, ... }
//   plan : 11 lignes de 21 signes : `.` sol, `#` arrête marche et tirs, `~` arrête la marche seule, `+` rocher qui se casse.
//   rares : cases où tombe une lueur à l'accalmie, toujours au large : aller la chercher coûte de quitter le cœur.
//   vagues : s = durée prévue en secondes de jeu, une lettre par espèce (T R P C V E F O), boss: 1, p = portes ouvertes (absent : toutes),
//            m = état du lieu pendant cette vague (marée). poids : ce que le lieu ajoute à la menace.
//   porte.k (posé plus bas) : la case d'où elle part. porte.vers : 1 quand elle vise le second cœur. Une case [c, r] partout, jamais un numéro : on relit le plan avec.
const NIV_LARGE=21,NIV_HAUT=11// Points de menace d'un Terne (aventure.md §5) : l'unité de la pression, et de ce qu'il laisse au sol.
const NIV_MENACE={T:1,R:2,P:2,C:2,V:4,E:3,F:3,O:3}
const NIV_BOSS={6:12,12:22,18:32,24:62}
/*
	* Difficulté (SPEC §33.9, Z64). Le dessin des vagues dit qui vient ; ces lignes disent combien, et avec quelle force. Un but chiffré
	* par niveau, puis le niveau tombe juste dessus : NIV_BUT, part de ce qu'une équipe d'IA de niveau 3 tient au plus (NIV_TIENT, en
	* points de menace, tiré de parties jouées : mesures/aventure-2.md). La marche est d'un cran ; de deux tiers en entrant dans un chapitre,
	* de deux pour son boss.
	* NIV_NOMBRE : monstres d'un niveau [au premier, au dernier], par effectif. On juge un niveau au nombre : il monte donc toujours, et
	* leur force fait le reste (nivForce).
	*/
const NIV_BUT=[0,0.15,0.181,0.211,0.242,0.273,0.334,0.355,0.386,0.417,0.447,0.478,0.539,0.561,0.591,0.622,0.653,0.683,0.745,0.766,0.797,0.827,0.858,0.889,0.95]
const NIV_NOMBRE={1:[14,60],2:[22,90],4:[38,140],8:[50,165]}
const NIV_TIENT={1:[0,130,80,95,90,85,50,65,115,85,115,90,70,80,110,115,125,60,70,110,140,110,55,70,60],2:[0,220,170,180,160,155,105,115,210,150,220,180,125,140,200,205,220,105,135,200,235,210,150,170,95],4:[0,285,245,300,230,280,210,185,415,205,305,310,205,210,250,320,355,185,245,275,405,290,250,265,180],8:[0,455,350,390,330,400,270,290,535,325,590,660,320,300,400,555,510,310,355,440,580,420,355,420,285],}
const NIV_FOULE={tranquille:0.85,vive:1,rude:1.1,terrible:1.2}       // ce que la Difficulté change au nombre ; le reste passe dans la force
// L'espèce que la carte annonce vient toujours, même à une seule personne en Tranquille.
const NIV_NEUF={4:'R',7:'P',8:'C',10:'V',14:'E',15:'F',19:'O'}
const NIV_DONNEES=[// ---------- Chapitre I, le Verger ----------
// Une seule route, un seul détour : la première tourelle posée n'importe où près du coude suffit.
{nom:'PREMIÈRE CELLULE',news:'BÂTIS UNE TOURELLE',lieu:'verger',plan:['.....#.........#.....','..+.............+....','.....................','.....................','.......##............','.......##............','.......##............','.......##............','..+....#........+....','............#........','....#..............#.'],coeur:[16,5],portes:[{tracer:[[0,5],[5,5],[5,3],[11,3],[11,5],[16,5]]}],rares:[[13,9]],poids:0,vagues:[{s:20,T:2},{s:22,T:2},{s:24,T:3}]},// Deux haies que la route contourne : entre elles, une tourelle tire à l'aller et au retour, si un mur les y retient.
{nom:'LE GRAND VIRAGE',news:'MURS ET PIÈGES',lieu:'verger',plan:['......#..............','......#........+.....','.+....#..............','......#..............','......#.....#........','......#.....#........','......#.....#........','............#........','............#.....+..','.+..........#........','........+...#........'],coeur:[15,6],portes:[{tracer:[[4,0],[4,7],[9,7],[9,3],[15,3],[15,6]]}],rares:[[1,6]],poids:0,vagues:[{s:23,T:2},{s:24,T:3},{s:25,T:4}]},// Le clos du sud-ouest tourne le dos à la route : qui va y chercher la lueur ne voit plus le cœur.
{nom:'LE CAMP PERDU',news:'AJOUTE UN ÉTAGE',lieu:'verger',plan:['...........#.........','...........#..+......','...........#.........','...........#.........','#######....#.........','......#....#.........','......#....#.........','......#....#.........','......#..............','...+.................','..................+..'],coeur:[17,4],portes:[{tracer:[[0,2],[8,2],[8,8],[17,8],[17,4]]}],rares:[[2,7],[4,6]],poids:1,vagues:[{s:23,T:3},{s:24,T:3},{s:25,T:4}]},// La route tourne en colimaçon autour de la haie : un mur posé dehors, loin des tourelles, retient la pelle tout un tour.
{nom:'MURS BROYÉS',news:'BROYEUR',lieu:'verger',plan:['.....................','.....................','.....................','.....################','.....#...............','.....#...............','.....#............+..','..+..#.......#.......','.............#.......','.............#.......','.+...................'],coeur:[10,6],portes:[{tracer:[[20,1],[4,1],[4,8],[10,8],[10,6]]}],rares:[[19,9]],poids:0,vagues:[{s:23,T:2},{s:24,T:2,R:1},{s:25,T:3,R:2}]},// Le bloc et les Ternes se partagent le seul passage : on le porte à contre-flot, ou l'on attend l'accalmie.
{nom:'LE CONVOI',news:'RAMENEZ-LE AU FORTIN',lieu:'verger',plan:['.....................','...+............#....','................#....','.....................','.....................','.....................','.......##############','.....................','.+...................','.....................','...................+.'],coeur:[14,9],portes:[{tracer:[[12,0],[12,4],[6,4],[6,9],[14,9]]}],rares:[[19,1]],bloc:[18,4],poids:1,vagues:[{s:23,T:3},{s:24,T:3,R:1},{s:25,T:4,R:1}]},// La colline fait le tour du pré avant d'entrer : on a le temps de courir à côté d'elle, pas celui de bâtir partout.
{nom:'LE PORTEUR AVANCE',news:'LE PORTEUR',lieu:'verger',plan:['.....................','.....................','.....................','.......#.....#.......','..+..................','.............+.......','.....................','.......#.....#.......','.....................','.....................','.....................'],coeur:[10,5],portes:[{tracer:[[0,9],[5,9],[5,5],[10,5]]}],rares:[[19,5]],poids:0,vagues:[{s:18,T:3},{s:20,T:3,R:1},{s:45,T:1,boss:1}],boss:{g:'tertre',k:[0,1],tracer:[[0,1],[17,1],[17,9],[5,9],[5,5],[10,5]]}},// ---------- Chapitre II, les Gués ----------
// Tout ce qui marche passe le pont, tout ce qui vole passe ailleurs : la même tourelle ne peut pas couvrir les deux.
{nom:'LE VIEUX PONT',news:'PLANEUR',lieu:'gues',plan:['........~~~~.........','..+.....~~~~.....+...','.......~~~~~.........','.......~~~~..........','.......~~~~..........','........~~~~.........','........~~~~~........','.....................','........~~~~~........','..+.....~~~~......+..','.......~~~~..........'],coeur:[17,4],portes:[{tracer:[[0,3],[5,3],[5,7],[14,7],[14,4],[17,4]]}],rares:[[1,10]],poids:0,vagues:[{s:23,T:2,P:1},{s:24,T:3,R:1,P:1},{s:26,T:3,P:3}]},// Deux filons derrière la rivière, deux derrière la haie, aucun sous les yeux du cœur : une mine rapporte à qui revient la voir.
{nom:'PILLAGE',news:'VOLEUR ET USINES',lieu:'gues',plan:['.....................','.....................','....+..............+.','.....................','~~~~~~~~~~.~~~~~~~~~~','~~~~~~~~~~.~~~~~~~~~~','.....................','.............#.......','.............#.......','.+...........#....+..','.....................'],coeur:[4,8],portes:[{tracer:[[17,0],[17,2],[10,2],[10,8],[4,8]]}],filons:[[2,1],[5,3],[15,8],[19,7]],rares:[[1,1]],poids:1,vagues:[{s:24,T:3},{s:25,T:4,C:1,P:1},{s:26,T:5,C:2,R:1}]},// Deux gués par bras, un seul à sec : on bâtit sur ce que la marée va découvrir, pas sur ce qu'on voit.
{nom:'LA MARÉE',news:"L'EAU CHANGE DE PLACE",lieu:'gues',plan:['......~~.....~~......','......~~.....~~......','.............~~......','......~~.....~~......','.+....~~.....~~....+.','......~~.....~~......','......~~.....~~......','......~~.....~~......','......~~.............','......~~.....~~......','......~~.....~~......'],coeur:[10,5],portes:[{tracer:[[0,5],[4,5],[4,2],[8,2],[8,5],[10,5]]},{tracer:[[20,5],[16,5],[16,8],[12,8],[12,5],[10,5]]}],filons:[[2,1],[18,9]],rares:[[1,9],[19,1]],meca:'marees',poids:2,gues:[[[6,2],[7,2],[13,8],[14,8]],[[6,8],[7,8],[13,2],[14,2]]],// À six et plus, l'équipe se serre aux gués pendant que les volants vont droit au cœur : au-delà de ce nombre, il en vient des Trottins à la place.
plumets:[5,6,6],vagues:[{s:23,T:3,P:1,p:[0],m:0},{s:25,T:4,C:1,P:1,p:[1],m:0},{s:27,T:4,R:1,C:1,P:1,p:[0,1],m:1}]},// L'étang laisse passer les tirs : d'une berge on touche la porte dans le dos quand elle remonte l'autre.
{nom:'DE FRONT',news:'BLINDÉ',lieu:'gues',plan:['.....................','.....................','.....................','...#....~~~~~.....+..','...#...~~~~~~........','...#...~~~~~~........','...#...~~~~~~........','...#...~~~~~~........','........~~~~~~.......','........~~~~~~.......','..+......~~~~~~......'],coeur:[16,7],portes:[{tracer:[[0,9],[5,9],[5,2],[14,2],[14,7],[16,7]]}],filons:[[19,9],[1,5]],rares:[[1,1]],bloc:[19,1],poids:0,vagues:[{s:25,T:4},{s:26,T:5,V:1,P:1},{s:28,T:6,V:1,R:1,C:1}]},// Trois ponts : en couper un renvoie sa file sur les deux autres, donc on choisit où l'on veut être débordé.
{nom:"L'ÎLE",news:'VOTE : QUEL PONT COUPER ?',lieu:'gues',plan:['.....................','.....................','......~~~~.~~~~......','......~.......~......','.....~~.......~~.....','.....................','.+...~~.......~~.....','......~.......~......','......~~.....~~......','......~~~~~~~~~....+.','......~~~~~~~~~......'],coeur:[10,5],portes:[{tracer:[[0,9],[3,9],[3,5],[10,5]]},{tracer:[[20,1],[17,1],[17,5],[10,5]]},{tracer:[[1,0],[10,0],[10,5]]}],filons:[[1,3],[19,7]],rares:[[2,10],[18,10]],meca:'pont',poids:2,ponts:[{borne:[7,5],coupe:[[5,5],[6,5]]},{borne:[13,5],coupe:[[14,5],[15,5]]},{borne:[10,3],coupe:[[10,2]]}],pontSeul:2,vagues:[{s:24,T:3,P:1},{s:26,T:4,V:1,C:1},{s:28,T:6,V:1,P:1,R:1}]},// Deux berges tenues à la fois ; les passerelles sont à nous, les Ternes n'ont rien à y gagner.
{nom:"D'UNE RIVE À L'AUTRE",news:'LES JUMEAUX',lieu:'gues',plan:['.........#...........','.....................','.....................','..................+..','~~~~.~~~~~.~~........','~~~~.~~~~~.~~~.......','~~~~.~~~~~.~~........','..................+..','.....................','.....................','.........#...........'],coeur:[17,5],portes:[{tracer:[[0,2],[14,2],[14,5],[17,5]]},{tracer:[[0,8],[14,8],[14,5],[17,5]]}],filons:[[19,1],[19,9]],rares:[[1,0],[1,10]],poids:0,vagues:[{s:20,T:5,P:1},{s:22,T:5,V:1,R:1},{s:50,T:2,boss:1}],boss:{g:'rives'}},// ---------- Chapitre III, les Lanternes ----------
// Un moulinet de deux murs : les deux files arrivent par des côtés opposés, et les six lanternes sont trop pour un seul veilleur.
{nom:'LE CHEMIN DES BALISES',news:'ALLUME LES BALISES',lieu:'lanternes',plan:['.......#.............','.......#.............','.......#.............','.......#.............','.......#.....#.......','.......#.....#.......','.......#.....#.......','.......#.....#.......','.............#.......','.............#.......','.............#.......'],coeur:[10,6],portes:[{tracer:[[0,2],[5,2],[5,8],[10,8],[10,6]]},{tracer:[[20,9],[15,9],[15,3],[10,3],[10,6]]}],rares:[[1,9],[19,1]],meca:'lanternes',poids:3,lanternes:[[3,4],[3,8],[8,9],[12,2],[17,3],[17,7]],vagues:[{s:20,T:2,R:1,P:1,p:[0]},{s:22,T:3,R:1,P:1,C:1},{s:23,T:3,V:1,P:1,C:1},{s:24,T:4,V:1,R:1,P:2}]},// Les deux files se rejoignent dans la même ruelle : y serrer ses tourelles est tentant, et c'est là que l'Éteignoir s'arrête.
{nom:'SILENCE RADIO',news:'BROUILLEUR',lieu:'lanternes',plan:['......##...#.........','.##...##...#.....#...','.##........#.........','......##...#.........','.##...##...#.........','.....................','.##..##....#..##..##.','.##..##....#..##..##.','...........#.........','...........#..##..##.','....##.....#..##..##.'],coeur:[17,3],portes:[{tracer:[[0,9],[9,9],[9,5],[13,5],[13,3],[17,3]]},{tracer:[[4,0],[4,5],[13,5],[13,3],[17,3]]}],filons:[[20,5],[12,0]],rares:[[0,0],[13,10]],meca:'lanternes',poids:3,lanternes:[[3,3],[3,8],[8,2],[10,7],[13,1],[16,8]],vagues:[{s:20,T:4,P:1,p:[0]},{s:22,T:5,E:1,P:1},{s:23,T:5,E:1,R:1,P:1},{s:25,T:6,E:2,R:1,P:1}]},// La terre meuble entoure le cœur : une défense toute en avant laisse sortir la motte dans la maison vide.
{nom:'SOUS TERRE',news:'FOREUSE',lieu:'lanternes',plan:['.....................','...####..####..+.....','.....................','.....................','.....................','..####...........##..','.................##..','..####...........##..','.....................','..####..####.........','.....................'],coeur:[10,6],portes:[{tracer:[[20,10],[14,10],[14,6],[10,6]]},{tracer:[[1,0],[1,3],[10,3],[10,6]]}],filons:[[0,6],[19,5]],rares:[[19,1],[1,10]],bloc:[19,3],meca:'lanternes',poids:3,meuble:[[8,4],[12,4],[8,6],[12,7],[8,8],[10,8],[12,5]],lanternes:[[4,4],[13,2],[6,6],[12,9],[17,8],[16,3]],vagues:[{s:21,T:4,P:1,p:[0]},{s:22,T:5,F:1,R:1},{s:24,T:6,F:1,E:1,P:1},{s:25,T:6,F:2,V:1,R:1}]},// Deux routes, un seul faisceau : on n'éclaire jamais que la moitié de ce qui vient.
{nom:'LE PHARE',news:'TOURNE LE PHARE : COUPS DOUBLÉS',lieu:'lanternes',plan:['.....................','.....................','.............##......','...................+.','..........#..........','.....................','...............##....','.....................','.......###...........','.+.....###.........##','...................##'],coeur:[3,5],portes:[{tracer:[[20,1],[6,1],[6,5],[3,5]]},{tracer:[[17,10],[17,7],[3,7],[3,5]]}],filons:[[1,1],[0,8]],rares:[[20,5],[12,10]],meca:'phare',poids:2,phare:{pied:[10,4],borne:[10,5],portee:8},lanternes:[[5,3],[5,8]],veille:true,vagues:[{s:22,T:4,P:1,p:[0]},{s:23,T:6,F:1,R:1,P:1},{s:24,T:6,E:1,V:1,P:1},{s:26,T:8,F:1,E:1,V:1,C:1}]},// Une place sans mur, trois arrivées ; à la vague 3 les tourelles dorment : ce qu'on a gardé en gardes et en murs décide.
{nom:'PANNE GÉNÉRALE',news:'VAGUE 3 SANS TOURELLES',lieu:'lanternes',plan:['.....................','.....................','...#...#....#....#...','.....................','...#.............#...','.....................','...#.............#...','.....................','.....................','....#...#....#.......','.....................'],coeur:[10,5],portes:[{tracer:[[0,1],[10,1],[10,5]]},{tracer:[[20,9],[18,9],[18,5],[10,5]]},{tracer:[[1,10],[1,8],[10,8],[10,5]]}],filons:[[19,2],[2,5]],rares:[[20,0],[0,4]],meca:'sommeil',poids:4,dort:2,lanternes:[[5,2],[14,1],[5,6],[15,7],[7,9],[16,3]],veille:true,vagues:[{s:21,T:5,P:1,p:[0,1]},{s:23,T:6,V:1,R:1},{s:25,T:5,P:1,R:1},{s:26,T:10,F:1,E:1,V:2,R:1}]},// Six lanternes en rond loin du cœur : tant qu'on en rallume une, la bouche tourne et n'arrive pas.
{nom:'EXTINCTION',news:'LE SIPHON',lieu:'lanternes',plan:['.#.................#.','.....................','.....................','..........#..........','.........###.........','..........#..........','.....................','.....................','.....................','..#...............#..','..##.............##..'],coeur:[10,9],portes:[{tracer:[[0,3],[3,3],[3,9],[10,9]]},{tracer:[[20,5],[15,5],[15,9],[10,9]]}],rares:[[1,2],[19,2]],meca:'lanternes',poids:3,lanternes:[[7,1],[13,1],[16,4],[13,7],[7,7],[5,4]],vagues:[{s:20,T:3,E:1,V:1,F:1},{s:22,T:3,F:2,E:1,V:1,P:1},{s:55,T:1,boss:1}],boss:{g:'lune',k:[10,0],tracer:[[10,0],[10,2],[7,2],[7,7],[10,7],[10,9]]}},// ---------- Chapitre IV, les Hauts Vents (`~` : le vide, que les tirs traversent) ----------
// La Fronde s'installe derrière la crête, hors de portée : il faut sortir à elle par une des deux rampes.
{nom:'LA CRÊTE',news:'LANCEUR',lieu:'vents',plan:['.....................','.....................','###..###~~##.##~~####','~##..##~~###.###~~##~','.....................','.....................','.....................','...+.........+.......','.....................','.....................','~~~~~~~...~~~~.......'],coeur:[17,8],portes:[{tracer:[[0,5],[7,5],[7,8],[17,8]]},{tracer:[[20,1],[12,1],[12,5],[17,5],[17,8]]}],filons:[[1,8],[19,5]],rares:[[1,0],[8,10]],poids:3,vagues:[{s:22,T:6,P:1,p:[0]},{s:23,T:8,O:1,R:1},{s:25,T:9,O:1,F:1,V:1,P:1},{s:26,T:10,O:2,E:1,V:1,P:1}]},// Un entonnoir dont le vent change : la même tourelle porte loin d'un côté, court de l'autre, et tout s'inverse à la vague suivante.
{nom:'LE VENT TOURNE',news:'LE VENT PORTE LES TIRS',lieu:'vents',plan:['#######.......#######','######.........######','#####...........#####','###...............###','~.................~~~','.....................','.....................','........~~~~~........','.......~~~~~~~.......','.......~~~~~~~.......','~~....~~~~~~~~~....~~'],coeur:[10,2],portes:[{tracer:[[0,8],[5,8],[5,5],[10,5],[10,2]]},{tracer:[[20,8],[15,8],[15,5],[10,5],[10,2]]}],filons:[[3,3],[17,3]],rares:[[3,10],[17,10]],meca:'vent',poids:4,vents:[[1,0],[-1,0],[0,1],[0,-1]],vagues:[{s:22,T:5,P:2,p:[0]},{s:24,T:7,O:1,V:1,P:1},{s:25,T:8,O:1,F:1,P:2},{s:27,T:10,O:2,E:1,V:1,P:2}]},// Le cœur part sur son rail à mi-niveau : bâtir solide ici, c'est arriver les mains vides là-bas.
{nom:'LE FORTIN SE DÉPLACE',news:"IL CHANGE D'ENDROIT",lieu:'vents',plan:['##.........~~~~......','#..........~~~.......','....................~','...................~~','...................~~','.....................','~....................','~~..................+','...................##','..................###','.................~~~~'],coeur:[4,3],coeur2:[16,8],portes:[{tracer:[[12,10],[12,6],[4,6],[4,3]]},{tracer:[[20,0],[16,0],[16,2],[6,2],[6,3],[4,3]]},{tracer:[[10,0],[10,5],[16,5],[16,8]],vers:1},{tracer:[[0,10],[9,10],[9,8],[16,8]],vers:1}],filons:[[1,5],[18,5]],rares:[[13,9],[8,0]],meca:'voyage',poids:5,voyage:{apres:1,duree:14},vagues:[{s:22,T:6,P:1,R:1,p:[0]},{s:24,T:7,O:1,V:1,P:1,p:[0,1]},{s:26,T:9,O:1,F:1,E:1,R:1,p:[2,3]},{s:27,T:10,O:2,F:1,V:2,P:1,p:[2,3]}]},// Des corniches qui lâchent, marquées une vague avant : ce qu'on y pose rapporte tout de suite, puis tombe avec.
{nom:"L'ÉBOULEMENT",news:"LE SOL S'ÉCROULE",lieu:'vents',plan:['...~~~~~~~~~~~~~~~~~~','...........~~~~~~~~~~','.................~~~~','~~~~..~~~........~~~~','~~~~..~~.....~~..~~~~','~~~~..~~.....~~..~~~~','~~~~.........~~......','~~~~~~~~.....~~......','~~~~~~~~.....~~..~~~~','.........~..~~~..~~~~','.........~.......~~~~'],coeur:[10,6],portes:[{tracer:[[0,2],[5,2],[5,6],[10,6]]},{tracer:[[0,10],[8,10],[8,6],[10,6]]},{tracer:[[20,6],[15,6],[15,3],[10,3],[10,6]]}],filons:[[0,1],[16,10]],rares:[[1,0],[3,9]],meca:'eboule',poids:6,pans:[{apres:0,cases:[[12,2],[13,2],[14,2],[12,3],[13,3],[14,3]]},{apres:1,cases:[[6,6],[7,6]]},{apres:2,cases:[[17,6],[18,6],[17,7],[18,7]],ferme:2}],vagues:[{s:23,T:5,P:1,R:1},{s:25,T:7,O:1,F:1,V:1},{s:26,T:8,O:2,E:1,V:1,P:1},{s:28,T:9,O:2,F:1,E:1,V:2,R:1}]},// Quatre coins égaux : deux files serrées ou quatre clairsemées, l'équipe choisit l'assaut qu'elle sait tenir.
{nom:'LE CHOIX',news:'TIENS LA DALLE DE TON CHOIX',lieu:'vents',plan:['........#...#........','.....................','.....................','~~~...............~~~','~~~~.............~~~~','~~~~~...........~~~~~','~~~~.............~~~~','~~~...............~~~','.....................','.....................','........#...#........'],coeur:[10,5],portes:[{tracer:[[0,1],[6,1],[6,5],[10,5]]},{tracer:[[20,1],[14,1],[14,5],[10,5]]},{tracer:[[0,9],[6,9],[6,5],[10,5]]},{tracer:[[20,9],[14,9],[14,5],[10,5]]}],filons:[[10,0],[10,10]],rares:[[3,8],[17,2]],bloc:[2,2],meca:'etendards',poids:7,etendards:{bornes:[[8,2],[12,2]],deux:[[0,2],[1,3],[0,3],[1,2]]},vagues:[{s:24,T:6,P:2,R:1},{s:25,T:7,O:1,F:1,V:1},{s:27,T:8,O:2,F:1,E:1,V:1},{s:28,T:10,O:2,F:1,E:1,V:2,P:1}]},// Il vient par les lacets et repart tout droit à travers les deux remparts : on garde deux tourelles là où il n'est pas encore passé.
{nom:'LE COLOSSE',news:'REPRENEZ LE FORTIN',lieu:'vents',plan:['...........##......~~','...........#........~','......#....#.........','......#....#.........','......#....#.........','......#....#.........','......#....#.........','......#....#.........','......#....#.........','~.....#..............','~~...##..............'],coeur:[17,5],portes:[{tracer:[[0,5],[3,5],[3,1],[8,1],[8,9],[14,9],[14,5],[17,5]]}],filons:[[1,8],[18,1]],rares:[[1,0],[9,3]],poids:3,vagues:[{s:22,T:6,O:1,V:1,P:1},{s:24,T:7,O:2,F:1,E:1,V:1,R:1},{s:66,T:3,boss:1}],boss:{g:'creux',retour:[[17,5],[0,5]],breche:[[6,5],[11,5]]}},]// Ce qui se déduit d'un niveau ne s'écrit pas à la main. Un boss sans route à lui prend celle des Ternes : la même donnée, pour qu'une
// retouche ne les sépare pas.
function nivComplet(N){const portes=N.portes.map((p)=>Object.assign({k:p.tracer[0]},p)),[p,q]=portes
const route=N.boss&&!N.boss.k?Object.assign({k:p.k,tracer:p.tracer},q&&{k2:q.k,tracer2:q.tracer}):null
return Object.assign({filons:[],bloc:null,meca:null},N,{portes,boss:N.boss?Object.assign({},N.boss,route):null})}// D'où sort un boss qui n'emprunte aucune des portes : sa case, ou null. Sans grotte à lui, son chemin partait du vide (2.15.1).
const nivAntre=(N)=>(N.boss&&N.boss.k&&!N.portes.some((p)=>p.k[0]===N.boss.k[0]&&p.k[1]===N.boss.k[1])?N.boss.k:null)
const nivAntreOuvert=(N,vague)=>!!(nivAntre(N)&&N.vagues[vague]&&N.vagues[vague].boss)
const NIVEAUX=[null].concat(NIV_DONNEES.map(nivComplet))// ---------- Lire un niveau ----------
// Attendu de 50-aventure : s.av.niveau (1 à 24), s.av.vague (rang de la vague en cours ou qui vient, depuis 0), s.av.etat ('prepare',
// 'vague', 'accalmie', 'fin'). Tout ce que le lieu retient vit dans s.av.meca, refait par nivNeuf à chaque début ou reprise de niveau.
const NIV_LUMIERE=4,NIV_BRULE=1200,NIV_ALLUME=90       // cases ; pas qu'une lanterne tient ; pas pour la rallumer
const NIV_FAISCEAU=0.5,NIV_TOURNE=720                    // demi-angle du phare ; pas d'un tour quand personne ne le tient
const NIV_VENT={dos:1.4,face:0.75,derive:0.004}
const nivK=(q)=>q[1]*NIV_LARGE+q[0]
const nivDe=(s)=>NIVEAUX[s.av.niveau]// Combien nous sommes vraiment, compté au début du niveau : un parti n'attire plus de monstres.
const nivGens=(s,a)=>(s.av&&s.av.gens)||a.players.length// La chaîne de s.decor : un rocher est une chose qui se casse, pas un relief.
const nivDecor=(n)=>NIVEAUX[n].plan.join('').split('+').join('.')
const nivRochers=(n)=>{const p=NIVEAUX[n].plan.join(''),out=[]
for(let k=0;k<p.length;k++)if(p[k]==='+')out.push(k)
return out}// Départs et retours : l'anneau à deux cases du cœur, hors des dalles, en commençant du côté opposé à la première porte.
const nivDeparts=(n,combien)=>{const N=NIVEAUX[n],d=nivDecor(n),[c,r]=N.coeur,route=nivCases(N.portes[0].tracer),pris=[]// Personne ne naît sur une borne : il voterait sans le savoir.
const bornes=[...(N.ponts||[]).map(p=>p.borne),...(N.etendards?N.etendards.bornes:[]),...(N.phare?[N.phare.borne]:[])]
for(let y=r-3;y<=r+3;y++)for(let x=c-3;x<=c+3;x++){if(x<0||y<0||x>=NIV_LARGE||y>=NIV_HAUT)continue
const loin=Math.max(Math.abs(x-c),Math.abs(y-r)),k=nivK([x,y])
if(loin<2||N.plan[y][x]!=='.'||bornes.some(b=>dist2(b[0],b[1],x,y)<2.5)||N.filons.some(f=>nivK(f)===k))continue
pris.push([loin*100+(route.includes(k)?50:0)-Math.hypot(x-N.portes[0].k[0],y-N.portes[0].k[1]),k,x,y])}pris.sort((u,v)=>u[0]-v[0]||u[1]-v[1])// Une case sur deux d'abord : collés, on ne se reconnaît pas.
const choisis=[]
for(const ecart of[2,1])for(const q of pris){if(choisis.length<combien&&!choisis.includes(q)&&choisis.every(o=>Math.abs(o[2]-q[2])+Math.abs(o[3]-q[3])>=ecart))choisis.push(q)}return choisis.map(q=>[q[2],q[3]])}// Toutes les cases d'une ligne brisée, dans l'ordre de la marche.
function nivCases(tracer){const out=[nivK(tracer[0])]
for(let i=1;i<tracer.length;i++){let[c,r]=tracer[i-1]
const[d,e]=tracer[i]
for(let n=Math.max(Math.abs(d-c),Math.abs(e-r));n>0;n--){c+=Math.sign(d-c);r+=Math.sign(e-r);out.push(nivK([c,r]))}}return out}// Le plus court chemin, rendu en coins ; à longueur égale il garde sa direction : un tracé droit se lit, un escalier non.
function nivChemin(decor,de,vers){const loin=new Array(decor.length).fill(-1),but=nivK(vers),file=[but],PAS=[[1,0],[0,1],[-1,0],[0,-1]]
loin[but]=0
const suite=(k)=>PAS.map(([dc,dr])=>{const c=k%NIV_LARGE+dc,r=Math.floor(k/NIV_LARGE)+dr
return c<0||r<0||c>=NIV_LARGE||r>=NIV_HAUT||decor[r*NIV_LARGE+c]!=='.'?-1:r*NIV_LARGE+c})
for(let i=0;i<file.length;i++)for(const v of suite(file[i]))if(v>=0&&loin[v]<0){loin[v]=loin[file[i]]+1;file.push(v)}let k=nivK(de),sens=-1
if(loin[k]<0)return null
const coins=[de]
for(let n=loin[k];n>0;n--){const v=suite(k),bon=(i)=>i>=0&&v[i]>=0&&loin[v[i]]===loin[k]-1
const i=bon(sens)?sens:[0,1,2,3].find(bon)
if(i!==sens&&sens>=0)coins.push([k%NIV_LARGE,Math.floor(k/NIV_LARGE)])
sens=i;k=v[i]}coins.push(vers)
return coins}// Les effectifs mesurés sont 1, 2, 4 et 8 : entre deux, la droite.
const nivEntre=(T,joueurs,lis)=>{const bas=joueurs<2?1:joueurs<4?2:joueurs<8?4:8,w=(joueurs-bas)/bas
return w>0?lis(T[bas])*(1-w)+lis(T[2*bas])*w:lis(T[bas])}
const nivEcrits=(V)=>Object.keys(NIV_MENACE).reduce((m,e)=>m+(V[e]||0),0)// La vague v du niveau n : combien de chaque espèce, et sa durée écrite.
function nivVague(n,v,joueurs,difficulte){const N=NIVEAUX[n],V=N.vagues[v],out={s:V.s}// Un boss prend la place d'une vague et demie : deux seulement le précèdent.
const total=nivEntre(NIV_NOMBRE,joueurs,([de,a])=>de+(a-de)*(n-1)/23)*(N.boss?0.6:1)*NIV_FOULE[difficulte]
const f=total/N.vagues.reduce((m,q)=>m+nivEcrits(q),0)
let reste=Math.round(nivEcrits(V)*f)
for(const e of Object.keys(NIV_MENACE)){if(e==='T'||!V[e])continue
const m=Math.min(e==='P'&&joueurs>5&&N.plumets?N.plumets[v]:Infinity,Math.max(NIV_NEUF[n]===e?1:0,Math.floor(V[e]*f+1e-9)))
if(m)out[e]=m
reste-=m}out.T=Math.max(V.T?1:0,reste)
if(V.boss)out.boss=1
return out}// Ce que pèse un niveau avant de régler la force de ses monstres, et cette force : une part de leurs points de vie écrits.
function nivPoids(n,joueurs,difficulte){let m=NIVEAUX[n].boss?NIV_BOSS[n]*AV.nombre[joueurs]:0
NIVEAUX[n].vagues.forEach((V,v)=>{const q=nivVague(n,v,joueurs,difficulte);for(const e of Object.keys(NIV_MENACE))m+=(q[e]||0)*NIV_MENACE[e]})
return m}const nivForce=(n,joueurs,difficulte)=>r2(NIV_BUT[n]*AV.difficulte[difficulte]*nivEntre(NIV_TIENT,joueurs,(l)=>l[n])/nivPoids(n,joueurs,difficulte))// Une porte s'ouvre selon la vague, puis selon ce que le lieu a fermé ou choisi.
function nivPortes(s,v){const N=nivDe(s),V=N.vagues[v],m=s.av.meca
if(N.etendards)return(m&&m.choix>=0?m.choix:nivDrapeau(m,v))===1?[0,1,2,3]:N.etendards.deux[v]
return(V.p||N.portes.map((x,i)=>i)).filter(i=>!m||!m.fermees.includes(i))}const nivTracer=(s,i)=>(s.av.meca&&s.av.meca.traces[i])||nivDe(s).portes[i].tracer// ---------- Ce que le lieu fait ----------
// Appelée d'elle-même au premier pas d'un niveau ou d'une reprise ; 50-aventure met s.av.meca à null pour repartir de zéro.
function nivNeuf(s){const N=nivDe(s)
s.decor=nivDecor(s.av.niveau)
s.av.meca={niveau:s.av.niveau,etat:'',vague:-1,compte:0,traces:N.portes.map(()=>null),fermees:[],maree:0,coupe:-1,choix:-1,voix:[0,0,0],pans:(N.pans||[]).map(()=>0),dort:0,vent:[0,0],rail:0,angle:0,tenu:-1,lanternes:(N.lanternes||[]).map(q=>({k:nivK(q),t:NIV_BRULE,p:0})),}}// Change le relief et refait les routes : un Terne ne suit jamais un pont qui n'est plus là.
function nivPose(s,a,cases,signe){const d=s.decor.split('')
for(const q of cases)d[nivK(q)]=signe
s.decor=d.join('')
if(signe!=='.')for(const q of cases)nivVide(s,a,nivK(q))
const N=nivDe(s),m=s.av.meca
N.portes.forEach((p,i)=>{if(m.fermees.includes(i))return
const libre=nivCases(p.tracer).every(k=>s.decor[k]==='.')
m.traces[i]=libre?null:nivChemin(s.decor,p.k,p.vers?N.coeur2:N.coeur)})}// Ce qui était sur une case qui s'en va : les choses tombent avec, les gens sont posés à côté (E12, jamais une chute punie).
function nivVide(s,a,k){const x=k%NIV_LARGE+0.5,y=Math.floor(k/NIV_LARGE)+0.5
if(s.cases[k]){fx(s,'chute',x,y,s.cases[k].de);s.cases[k]=null}s.pieges=s.pieges.filter(q=>q.k!==k)
const or=s.tas.filter(q=>q.k===k&&q.g==='piece')
s.tas=s.tas.filter(q=>q.k!==k)
for(const q of or)tas(s,k,'piece',q.n)                      // l'or ne coule pas : il gagne la terre d'à côté
const dessus=[...s.pl.filter(q=>q.enJeu),...s.ga].filter(q=>Math.floor(q.x)===k%NIV_LARGE&&Math.floor(q.y)===Math.floor(k/NIV_LARGE))
if(!dessus.length)return
let mieux=-1,d=1e9
for(let i=0;i<s.decor.length;i++){const e=dist2(i%NIV_LARGE+0.5,Math.floor(i/NIV_LARGE)+0.5,x,y)
if(s.decor[i]==='.'&&!s.cases[i]&&e<d){d=e;mieux=i}}for(const q of dessus){q.x=mieux%NIV_LARGE+0.5;q.y=Math.floor(mieux/NIV_LARGE)+0.5}}// Combien d'entre nous se tiennent sur chaque borne. Une IA ne compte que si aucune personne n'a choisi.
function nivVoix(s,a,bornes){const gens=bornes.map(()=>0),ias=bornes.map(()=>0)
for(const p of a.players){const q=s.pl[p.id]
if(!q||!q.enJeu)continue
bornes.forEach((b,i)=>{if(dist2(q.x,q.y,b[0]+0.5,b[1]+0.5)<=1.44)(p.level>0?ias:gens)[i]++})}return gens.some(Boolean)?gens:ias}// La borne la plus entourée ; égalité ou personne : `seul`, dit d'avance à l'écran.
const nivElue=(voix,seul)=>{const haut=Math.max(...voix)
return haut>0&&voix.filter(v=>v===haut).length===1?voix.indexOf(haut):seul}
function nivPas(s,a){if(!s.av.meca||s.av.meca.niveau!==s.av.niveau)nivNeuf(s)
const N=nivDe(s),m=s.av.meca// Un lieu change au passage d'un temps à l'autre, jamais au milieu d'une vague : on a toute l'accalmie pour le lire.
const neuf=m.etat!==s.av.etat||m.vague!==s.av.vague
m.etat=s.av.etat;m.vague=s.av.vague
m.compte=neuf?0:m.compte+1
if(m.lanternes.length)nivLampes(s,a,N,m)
const jeu=N.meca&&NIV_LIEUX[N.meca]
if(jeu)jeu(s,a,N,m,neuf)}// La marée tourne deux secondes après la fin de la vague : le temps de quitter le gué.
function nivPas_marees(s,a,N,m){const veut=N.vagues[s.av.vague]?N.vagues[s.av.vague].m:m.maree
if(s.av.etat!=='accalmie'||veut===m.maree||m.compte<120)return
m.maree=veut
nivPose(s,a,N.gues[veut],'.')
nivPose(s,a,N.gues[1-veut],'~')}function nivPas_pont(s,a,N,m,neuf){if(s.av.etat==='accalmie'){if(neuf&&m.coupe>=0){const c=N.ponts[m.coupe].coupe;m.coupe=-1;nivPose(s,a,c,'.')}m.voix=nivVoix(s,a,N.ponts.map(p=>p.borne))}else if(s.av.etat==='vague'&&neuf&&s.av.vague>0){m.coupe=nivElue(m.voix,N.pontSeul)
nivPose(s,a,N.ponts[m.coupe].coupe,'~')
m.voix=[0,0,0]}}// t au-dessus de 0 : elle brûle encore t pas ; à 0 : éteinte ; en dessous : gobée, elle revient éteinte quand t remonte à 0 : la rallumer loin du cœur, c'est choisir où va le Gobe-Lune.
function nivLampes(s,a,N,m){for(const l of m.lanternes){if(l.t<0){l.t++;continue}if(N.veille)continue
if(l.t>0&&s.av.etat==='vague')l.t--
const x=l.k%NIV_LARGE+0.5,y=Math.floor(l.k/NIV_LARGE)+0.5
const pres=s.pl.some(q=>q.enJeu&&dist2(q.x,q.y,x,y)<=1.2)
l.p=pres&&l.t<NIV_BRULE-NIV_ALLUME?l.p+1:0
if(l.p>=NIV_ALLUME){l.t=NIV_BRULE;l.p=0;fx(s,'allume',x,y,-1)}}}const nivGobe=(s,i)=>{s.av.meca.lanternes[i].t=-NIV_BRULE;s.av.meca.lanternes[i].p=0}// Tout est fait par nivLampes.
function nivPas_lanternes(){}// Qui se tient à la borne vise en poussant ; le faisceau met une demi-seconde par quart de tour, on ne balaie pas tout.
function nivPas_phare(s,a,N,m){const b=N.phare.borne,q=s.pl.findIndex(o=>o.enJeu&&dist2(o.x,o.y,b[0]+0.5,b[1]+0.5)<=0.64)
m.tenu=q
if(q<0){m.angle=nivAngle(m.angle+Math.PI*2/NIV_TOURNE);return}const o=s.pl[q]
if(!o.fx&&!o.fy)return
const veut=Math.atan2(o.fy,o.fx),e=Math.atan2(Math.sin(veut-m.angle),Math.cos(veut-m.angle))
m.angle=nivAngle(m.angle+Math.max(-0.05,Math.min(0.05,e)))}const nivAngle=(v)=>Math.round((v%(Math.PI*2))*1000)/1000
function nivPas_sommeil(s,a,N,m){m.dort=s.av.etat==='vague'&&s.av.vague===N.dort?1:0}// Le vent de la vague souffle dès l'accalmie : les fanions le montrent avant qu'on bâtisse.
function nivPas_vent(s,a,N,m,neuf){if(neuf&&N.vents[s.av.vague])m.vent=N.vents[s.av.vague].slice()}// Le cœur part au début de l'accalmie dite d'avance : tout se replie et rend son prix entier, une perte annoncée n'est pas un coup.
function nivPas_voyage(s,a,N,m,neuf){if(s.av.etat!=='accalmie'||s.av.vague!==N.voyage.apres+1||m.rail>=1)return
if(neuf)nivReplie(s)
m.rail=Math.min(1,Math.round((m.compte+1)/(N.voyage.duree*60)*1000)/1000)
if(m.rail>=1)for(const b of s.base)b.k=nivK(N.coeur2)}// Rien ne se perd si une bourse est pleine : le reste tombe aux pieds de son maître.
function nivReplie(s){const rend={}
s.cases.forEach((o,k)=>{if(!o||o.g>CHOSE.mine||o.de<0)return
const prix=o.g===CHOSE.mur?PRIX.mur:o.g===CHOSE.mine?PRIX.mine+(o.n||0):PRIX.mur+PRIX.tourelle
const r=rend[o.de]=rend[o.de]||[0,0]
r[0]+=prix
for(let i=2;o.g===CHOSE.tourelle&&i<=o.niv;i++)r[1]+=PRIX.niveau[i]
fx(s,'replie',k%NIV_LARGE+0.5,Math.floor(k/NIV_LARGE)+0.5,o.de)
s.cases[k]=null})
for(const q of s.pieges){const r=rend[q.de]=rend[q.de]||[0,0];r[0]+=PRIX.piege}s.pieges=[]
for(const id of Object.keys(rend)){const b=s.bourse[id],p=s.pl[id]
;[['pierre',AV.bourse,rend[id][0]],['eclat',MAX.eclat,rend[id][1]]].forEach(([g,max,n])=>{const pris=Math.min(n,Math.max(0,max-b[g]))
b[g]+=pris
if(n>pris)tas(s,caseDe(s,p.x,p.y),g,n-pris)})}}// Le pan se marque une vague d'avance (pans[i] = 1), puis tombe deux secondes après la vague (2).
function nivPas_eboule(s,a,N,m){N.pans.forEach((p,i)=>{if(m.pans[i]===0&&s.av.vague>=p.apres)m.pans[i]=1
if(m.pans[i]!==1||s.av.vague!==p.apres+1||s.av.etat!=='accalmie'||m.compte<120)return
m.pans[i]=2
if(p.ferme!==undefined)m.fermees.push(p.ferme)
nivPose(s,a,p.cases,'~')})}// Personne au drapeau, ou autant de chaque côté : deux portes, puis quatre, puis deux. Toujours deux, c'était toujours le piège pour qui n'avait pas compris.
const nivDrapeau=(m,v)=>nivElue(m?m.voix:[0,0],v%2)
function nivPas_etendards(s,a,N,m,neuf){if(s.av.etat==='vague'){if(neuf){m.choix=nivDrapeau(m,s.av.vague);m.voix=[0,0]}return}if(neuf)m.choix=-1
m.voix=nivVoix(s,a,N.etendards.bornes)}const NIV_LIEUX={marees:nivPas_marees,pont:nivPas_pont,lanternes:nivPas_lanternes,phare:nivPas_phare,sommeil:nivPas_sommeil,vent:nivPas_vent,voyage:nivPas_voyage,eboule:nivPas_eboule,etendards:nivPas_etendards}// ---------- Ce que les autres modules demandent au lieu ----------
// Où est le cœur, en cases : pendant le voyage il glisse tout droit sur son rail, et le dessin comme les Ternes le suivent là.
function nivCoeur(s){const N=nivDe(s),m=s.av.meca
if(!N.voyage||!m||!m.rail)return[N.coeur[0]+0.5,N.coeur[1]+0.5]
const[c,r]=N.coeur,[d,e]=N.coeur2
return[r2(c+0.5+(d-c)*m.rail),r2(r+0.5+(e-r)*m.rail)]}// Une accalmie dure ce qu'il faut pour rebâtir quand le cœur a bougé.
const nivAccalmie=(n,v)=>(NIVEAUX[n].voyage&&NIVEAUX[n].voyage.apres+1===v?NIVEAUX[n].voyage.duree*60:AV.accalmie)
const nivNuit=(s)=>NIVEAUX[s.av.niveau].lieu==='lanternes'// Vu par nous, donc par les tourelles et les IA (Z35) : hors du chapitre III, tout l'est.
function nivEclaire(s,x,y){if(!nivNuit(s))return true
const c=nivCoeur(s),m=s.av.meca
if(dist2(x,y,c[0],c[1])<=9)return true
return(m?m.lanternes:[]).some(l=>l.t>0&&dist2(x,y,l.k%NIV_LARGE+0.5,Math.floor(l.k/NIV_LARGE)+0.5)<=NIV_LUMIERE*NIV_LUMIERE)||nivDouble(s,x,y)}// Dans le faisceau du phare, un coup compte double.
function nivDouble(s,x,y){const F=nivDe(s).phare,m=s.av.meca
if(!F||!m)return false
const dx=x-F.pied[0]-0.5,dy=y-F.pied[1]-0.5
if(dx*dx+dy*dy>F.portee*F.portee)return false
const e=Math.atan2(dy,dx)-m.angle
return Math.abs(Math.atan2(Math.sin(e),Math.cos(e)))<=NIV_FAISCEAU}const nivDort=(s)=>!!(s.av&&s.av.meca&&s.av.meca.dort)// Par quoi multiplier la portée d'un tir qui part vers (dx, dy).
function nivPortee(s,dx,dy){const v=s.av&&s.av.meca?s.av.meca.vent:[0,0],n=Math.hypot(dx,dy)||1,c=(dx*v[0]+dy*v[1])/n
return c>0.7?NIV_VENT.dos:c<-0.7?NIV_VENT.face:1}const nivDerive=(s)=>{const v=s.av.meca?s.av.meca.vent:[0,0];return[v[0]*NIV_VENT.derive,v[1]*NIV_VENT.derive]}
const nivBreche=(s,a,i)=>nivPose(s,a,[nivDe(s).boss.breche[i]],'.')// L'aperçu lit le niveau choisi, jamais celui en cours : le SDK l'appelle juste après init (SPEC §40.11).
// Lettres à déclarer dans `legend` : # ~ + . d (dalle) c (cœur) f (filon) e (lueur) p (porte) l (lanterne) r (chemin) h (phare).
// Les teintes de l'aperçu suivent celles du lieu (86, DTE_LIEUX) : quatre chapitres d'une même couleur ne se distinguaient pas (SPEC §40.12).
// NOTE 2026-12-29 (D-615) : le chemin y est clair, à la teinte de ses bords ; sombre comme sur le terrain, un si petit plan le donnait pour un mur.
const NIV_TEINTES={verger:{'.':'#6b5442',r:'#a18a68',d:'#3a424b','#':'#232c25','~':'#264459'},gues:{'.':'#6d4f3c',r:'#a87e60',d:'#3a424b','#':'#2f2a2a','~':'#264459'},lanternes:{'.':'#2f3c4e',r:'#64768e',d:'#4a5665','#':'#10151c','~':'#17324a'},vents:{'.':'#625b6b',r:'#a398ae',d:'#3a424b','#':'#2a2733','~':'#0f0d16'},}
function nivPlan(s,a){const n=Math.max(1,Math.min(24,a.opt.niveau||1)),N=NIVEAUX[n],d=N.plan.join('').split('')
const met=(q,l)=>{d[nivK(q)]=l}
const routes=N.portes.map((p)=>p.tracer).concat(N.boss?[N.boss.tracer,N.boss.tracer2].filter(Boolean):[])
for(const t of routes)for(const k of nivCases(t))if(d[k]==='.')d[k]='r'
for(const c of[N.coeur,N.coeur2])if(c){for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++)met([c[0]+x,c[1]+y],'d')
met(c,'c')}N.filons.forEach(q=>met(q,'f'));N.rares.forEach(q=>met(q,'e'));(N.lanternes||[]).forEach(q=>met(q,'l'));N.portes.forEach(p=>met(p.k,'p'))
if(N.phare)met(N.phare.pied,'h')
return{cols:NIV_LARGE,rows:NIV_HAUT,plan:d.join(''),starts:nivDeparts(n,a.players.length),tint:NIV_TEINTES[N.lieu]}}// Carton Plein : les huit Ternes, un pas de chacun (CONTRAT §4.8, §6 ; conception/aventure.md §5).
// Chaque espèce pose une question, et sa réponse se voit une demi-seconde avant le coup : rien ne frappe sans s'être levé.
//
// Attendu de 50-aventure : avePas appelle trnPas(s, a), puis bosPas(s, a), à chaque pas et avant applique ; s.av.hate vaut vrai quand la
// vague dure trop : tous pressent le pas, toute protection tombe. Une vague est vaincue quand s.te est vide.
// Un mort reste dans s.te, à 0 PV, jusqu'au pas suivant : c'est là qu'il rend ce qu'il laisse.
// Ajoute à s.av : champ (la distance au cœur, avec le relief dont elle vient), touches (places à protéger au pas suivant), dits.
// PV écrits, que nivForce multiplie : l'écran plafonne le nombre, c'est leur force qui répond aux huit paires de mains. v en cases par pas ; mord : pas de repos entre deux coups sur ce qu'on a bâti.
const TRN={T:{pv:3,v:0.031,mord:90},R:{pv:7,v:0.02,mord:42},P:{pv:4,v:0.026,mord:90},C:{pv:5,v:0.037,mord:90},V:{pv:11,v:0.0145,mord:60},E:{pv:8,v:0.0186,mord:90},F:{pv:7,v:0.023,mord:60},O:{pv:8,v:0.0172,mord:90},}
const TRN_LEVE=18,TRN_GONFLE=60,TRN_REPRISE=120              // pas : coup de près, coup au cœur, repos entre deux coups au cœur
const TRN_BRAS=0.8,TRN_ATTEINT=1,TRN_SOUFFLE=90              // cases : vu de près, touché ; pas de repos après un coup sur quelqu'un
const TRN_ABRI=1.5                                                 // s à la montre : qui vient d'être touché ne l'est plus aussitôt
const TRN_BOUCLIER=2400,TRN_FACE=0.35                           // pas avant que le Pavois jette sa porte ; cosinus : ce qu'elle couvre
const TRN_FLAIR=3,TRN_HOTTE=4,TRN_ODEUR=5                    // Rongemur ; ce qu'emporte un Chipeur ; d'où il sent un tas
const TRN_SOMME={r:2,dure:300,annonce:30}                   // Éteignoir
const TRN_MOTTE={sort:2.64,annonce:90,r:0.8}                // Fouisse
const TRN_PIERRE={loin:4.6,r:0.8,annonce:60,repos:180,n:2}     // Fronde
// La parade, dite une fois par partie quand l'espèce arrive (20 signes au plus).
const TRN_PARADE={T:'BÂTIS PRÈS DU CHEMIN',R:'UN MUR LE RETIENT',P:'FRAPPE LE PLANEUR',C:'BATS VITE LE VOLEUR',V:'FRAPPE-LE DE DOS',E:'FRAPPE LE BROUILLEUR',F:'FRAPPE À SA SORTIE',O:'FRAPPE LE LANCEUR',tertre:'FRAPPE SES SAS',rives:'FRAPPEZ LES DEUX',lune:'FRAPPE À SON ARRÊT',creux:'BATS VITE LE COLOSSE',}// ----- Les routes -----
// La distance de chaque case à `but`, par le relief seul ; -1 où l'on ne va pas.
function trnInonde(s,but){const C=s.C,sol=s.decor,T=sol.length,d=new Array(T).fill(-1),file=[but]
d[but]=0
const va=(v,n)=>{if(d[v]<0&&sol[v]==='.'){d[v]=n;file.push(v)}}
for(let i=0;i<file.length;i++){const k=file[i],c=k%C,n=d[k]+1
if(c>0)va(k-1,n)
if(c<C-1)va(k+1,n)
if(k>=C)va(k-C,n)
if(k<T-C)va(k+C,n)}return d}
/*
	* Ce qu'on relève une fois par pas, dans un objet local : tout ce qui tient debout ([case, x, y]), les routes et les champs demandés.
	* Le champ du cœur, lui, est suivi par tous à chaque pas : il se garde dans s.av (231 petits nombres) et ne se refait que si le
	* relief ou le cœur bouge. Une constante du module ne peut pas le retenir (A3).
	*/
function trnVue(s){const h=s.base[0].k,m={bati:[],routes:{},champs:{}},c=s.av.champ
if(!c||c.k!==h||c.decor!==s.decor)s.av.champ={k:h,decor:s.decor,d:trnInonde(s,h)}
m.champs[h]=s.av.champ.d
for(let k=0;k<s.cases.length;k++)if(trnPlein(s,k))m.bati.push([k,...centre(s,k)])
return m}const trnChamp=(s,m,but)=>m.champs[but]||(m.champs[but]=trnInonde(s,but))// Les cases du tracé montré : entre deux chemins de même longueur, un Terne prend toujours celui qui est dessiné.
function trnRoute(s,m,porte){if(!m.routes[porte]){const r=m.routes[porte]={}
for(const k of nivCases(nivTracer(s,porte)))r[k]=true}return m.routes[porte]}// Chacun marche un peu à côté du milieu, toujours du même côté : dans une file, on les compte.
const trnCote=(t)=>[((t.n*7)%5-2)*0.12,((t.n*3)%5-2)*0.1]
const trnAllure=(s,t)=>(TRN[t.g]||BOS[t.g]).v*t.allure*(t.lent>0?LENT:1)*(s.av.hate?AV.hate:1)
const trnPlein=(s,k)=>!!s.cases[k]&&s.cases[k].g!==CHOSE.ruine
function trnGlisse(t,x,y,v){const e=Math.hypot(x-t.x,y-t.y),p=e>v?v/e:1
t.x=regArrondi(t.x+(x-t.x)*p);t.y=regArrondi(t.y+(y-t.y)*p)}function trnTourne(t,x,y){const[dx,dy]=franche(x-t.x,y-t.y)
if(dx||dy){t.fx=dx;t.fy=dy}}
/*
	* Un pas vers la case `but`. Rend la case bâtie qui l'arrête, ou -1. Le relief seul fait la route : un mur la retient, il ne la
	* détourne pas, sinon le tracé montré mentirait. Posé hors de la route, ou sur un pont qui n'est plus là, il gagne le sol le plus proche.
	*/
function trnVa(s,m,t,but,v,dessous){const k=caseDe(s,t.x,t.y),d=trnChamp(s,m,but),[ex,ey]=trnCote(t)
if(k===but){const[x,y]=centre(s,k);trnGlisse(t,x+ex,y+ey,v);return-1}const route=trnRoute(s,m,t.porte)
let vers=-1
if(d[k]>=0)for(const q of voisines(s,k)){if(d[q]<0||d[q]>=d[k]||(vers>=0&&!(route[q]&&!route[vers])))continue
vers=q}if(vers<0){let dm=Infinity
for(let q=0;q<d.length;q++){const e=d[q]<0?Infinity:dist2(t.x,t.y,...centre(s,q))
if(e<dm){dm=e;vers=q}}if(vers<0)return-1
trnTourne(t,...centre(s,vers));trnGlisse(t,...centre(s,vers),v)
return-1}const couche=ligDe(s,vers)===ligDe(s,k),[cx,cy]=centre(s,vers),dx=couche?Math.sign(cx-t.x):0,dy=couche?0:Math.sign(cy-t.y)
t.fx=dx;t.fy=dy// Dans l'axe du passage d'abord : en coupant le coin, il mordrait sur la case d'à côté.
const cote=couche?cy+ey-t.y:cx+ex-t.x
if(Math.abs(cote)>0.005){if(couche)trnGlisse(t,t.x,cy+ey,v);else trnGlisse(t,cx+ex,t.y,v)}if(Math.abs(cote)>v)return-1
if(!dessous&&trnPlein(s,vers)&&Math.abs(couche?cx-t.x:cy-t.y)<=0.5+CORPS)return vers
if(couche)trnGlisse(t,cx+ex,t.y,v);else trnGlisse(t,t.x,cy+ey,v)
return-1}// Vu, donc visé (Z35). Gobe-Lune porte la lumière qu'il a bue : dans le noir de sa lanterne gobée, on le voit encore dormir.
function trnVoit(s,x,y){return!s.av||nivEclaire(s,x,y)||s.te.some((t)=>t.g==='lune'&&t.pv>0&&dist2(x,y,t.x,t.y)<=1.44)}// Le pas de q vers (x, y) l'enfoncerait-il dans un Terne ? Lu par marche (module 20).
const TRN_CORPS=0.55                                               // case : là, le marteau porte et les deux se voient entiers
const trnBarre=(s,q,x,y)=>s.te.some((t)=>{if(t.pv<=0||t.etat==='sous')return false
const r=TRN_CORPS+(t.r||CORPS)-CORPS,e=dist2(t.x,t.y,x,y)
return e<r*r&&e<dist2(t.x,t.y,q.x,q.y)})// ----- Naître -----
/*
	* g : une lettre d'espèce, ou la clé d'un boss. ou : [x, y] pour naître ailleurs qu'à sa porte (Trottins lâchés par un boss).
	* Un boss se pose tout entier en un appel : Deux-Rives fait naître ses deux moitiés. Rend le Terne né.
	*/
function trnNe(s,a,g,porte,ou){const neuve=!(s.av.dits||'').includes(g+' ')
if(neuve){s.av.dits=(s.av.dits||'')+g+' ';for(const p of a.players)a.tell(p,TRN_PARADE[g],{art:LEC_MONSTRES[g][1]})}if(BOS[g])return bosNe(s,a,g)// La force tombe entre deux PV entiers : une part des monstres reçoit le point de plus, et le compte du niveau est juste.
const pv=Math.max(1,Math.floor(TRN[g].pv*nivForce(s.av.niveau,nivGens(s,a),a.opt.difficulte)+(s.num*0.618)%1)),N=nivDe(s),[x,y]=ou||centre(s,nivK(N.portes[porte].k))
const[fx0,fy0]=franche(s.C/2-x,s.R/2-y)
s.num++
const t={n:s.num,g,x,y,pv,max:pv,i:0,t:0,etat:'marche',porte,fx:fx0||(fy0?0:1),fy:fy0,rep:0,cible:'',allure:1,lent:0,arret:0,par:-1}
if(g==='C')t.sac=null
if(g==='R'||g==='F'||g==='C')t.but=-1
if(g==='V'){t.bouclier=TRN_BOUCLIER;t.face=[]}if(g==='E'){t.reste=0;t.vus=[]}if(g==='F'){t.etat='sous';t.reste=0;t.dehors=false}s.te.push(t)
return t}// ----- Mourir -----
function trnMeurt(s,a,t){const k=caseDe(s,Math.min(s.C-0.5,Math.max(0.5,t.x)),Math.min(s.R-0.5,Math.max(0.5,t.y))),boss=!!BOS[t.g]
tas(s,k,'pierre',Math.ceil((boss?BOS[t.g].rend:NIV_MENACE[t.g])/2))
if(t.sac){tas(s,k,'pierre',t.sac.pierre);tas(s,k,'eclat',t.sac.eclat);geste(s,t.par,'voleur')}fx(s,boss?'brise':'casse',t.x,t.y,t.par)
if(boss)bosMeurt(s,a,t,k)
else{orDe(s,a,OR_MONSTRE[NIV_MENACE[t.g]],k);son(s,a,'eboule')}}// ----- Frapper -----
/*
	* Un coup levé, puis porté. Une fois levé, il va au bout même si sa cible s'écarte : c'est le pas de côté qui le fait rater.
	* Rend vrai tant qu'il occupe le Terne.
	*/
function trnCoup(s,a,t,ref,n,leve,repos){if(t.rep>0)return false
if(t.cible!==ref){t.cible=ref;t.t=signe(a,leve)}t.etat='leve'
if(--t.t>0)return true
const c=lisCible(s,ref),corps='jg'.includes(ref[0])
t.cible='';t.rep=repos
if(c&&(!corps||dist2(c.x,c.y,t.x,t.y)<=TRN_ATTEINT*TRN_ATTEINT)){blesse(s,ref,n,-1,'terne')
if(ref==='c0'&&s.av.mal){const q=t.g+'.'+(t.porte||0);s.av.mal[q]=(s.av.mal[q]||0)+n}     // ce que dira la défaite
fx(s,'coup',(c.x+t.x)/2,(c.y+t.y)/2,-1)
if(ref[0]==='j')trnTouche(s,+ref.slice(1))}return true}// Quelqu'un de tout près : il se défend, sans jamais poursuivre. Un seul coup, puis il reprend sa route.
function trnCorps(s,a,t){if(t.rep>0)return false
if('jg'.includes(t.cible[0]||'-'))return trnCoup(s,a,t,t.cible,1,TRN_LEVE,TRN_SOUFFLE)
let ref='',dm=TRN_BRAS*TRN_BRAS
const voit=(r,o)=>{const e=dist2(o.x,o.y,t.x,t.y);if(e<dm){dm=e;ref=r;trnTourne(t,o.x,o.y)}}// Le Pavois ne pivote pas : tenir son dos doit rester sûr, c'est toute la parade.
if(t.g==='V'&&t.bouclier>0)return false
s.pl.forEach((q,j)=>{if(q.enJeu&&q.abri<=0)voit('j'+j,q)})
for(const g of s.ga)if(g.pv>0)voit('g'+g.n,g)
return ref?trnCoup(s,a,t,ref,1,TRN_LEVE,TRN_SOUFFLE):false}// Vers le cœur, en mordant ce qui barre la route. Arrivé contre lui, il gonfle, frappe, et recommence tant qu'on le laisse là.
function trnMonte(s,a,t,m){if(trnCorps(s,a,t))return
if(bosVole(s)){t.etat='attend';t.cible='';return}        // plus de lumière à boire : il attend qu'elle revienne
const h=s.base[0].k,k=caseDe(s,t.x,t.y)
t.i=trnChamp(s,m,h)[k]
if(t.i>=0&&t.i<=1){trnTourne(t,...centre(s,h))
trnCoup(s,a,t,'c0',t.g==='V'?2:1,TRN_GONFLE,TRN_REPRISE)
return}const mur=trnVa(s,m,t,h,trnAllure(s,t))// Pressés, ils enfoncent ce qui les arrête : un mur sans cesse réparé retenait n'importe quelle vague jusqu'à ce qu'elle se défasse seule.
if(mur>=0)trnCoup(s,a,t,'k'+mur,s.av.hate?3:1,TRN_LEVE,s.av.hate?TRN_LEVE:TRN[t.g].mord)}// La chose bâtie la plus proche, à moins de r cases, que `veut` accepte.
function trnChose(s,t,r,bati,veut){let mieux=-1,dm=r*r
for(const[k,x,y]of bati){const e=dist2(t.x,t.y,x,y)
if(e<=dm&&(e<dm||mieux<0)&&s.cases[k]&&veut(s.cases[k],k)){dm=e;mieux=k}}return mieux}const TRN_FAIT={T:trnMonte,C:trnChipe,E:trnEteint,F:trnFouit,O:trnLance,V(s,a,t,m){if(t.bouclier>0)t.bouclier=s.av.hate||t.cible==='c0'?0:t.bouclier-1     // au cœur, il pose sa porte pour frapper
trnMonte(s,a,t,m)
if(t.bouclier===0&&t.etat!=='attend')t.etat='nu'         // même en levant son coup : remontrer sa porte ferait croire qu'il se couvre
},// Un mur le retient plus longtemps qu'un tir : il quitte la route pour ce qu'on a bâti, et n'en démord qu'une fois la chose à terre.
R(s,a,t,m){if(s.av.hate){trnMonte(s,a,t,m);return}if(t.but>=0&&!(trnPlein(s,t.but)&&s.cases[t.but].g<=CHOSE.mine))t.but=-1
if(t.but<0)t.but=trnChose(s,t,TRN_FLAIR,m.bati,(o,k)=>o.g<=CHOSE.mine&&voisines(s,k).some((v)=>trnChamp(s,m,s.base[0].k)[v]>=0))
if(t.but<0){trnMonte(s,a,t,m);return}if(trnCorps(s,a,t))return
const mur=trnVa(s,m,t,t.but,trnAllure(s,t))
if(mur>=0)trnCoup(s,a,t,'k'+mur,1,TRN_LEVE,TRN.R.mord)},// Tout droit, par-dessus l'eau, les arbres et les murs ; le vent le déporte sans l'arrêter.
P(s,a,t){const[hx,hy]=centre(s,s.base[0].k),[ex,ey]=trnCote(t),[wx,wy]=nivDerive(s)
trnTourne(t,hx,hy)
if(bosVole(s)){t.etat='attend';t.cible='';return}if(dist2(t.x,t.y,hx,hy)<=1.44){trnCoup(s,a,t,'c0',1,TRN_GONFLE,TRN_REPRISE);return}trnGlisse(t,hx+ex,hy+ey,trnAllure(s,t))
t.x=regArrondi(Math.min(s.C-CORPS,Math.max(CORPS,t.x+wx)));t.y=regArrondi(Math.min(s.R-CORPS,Math.max(CORPS,t.y+wy)))},}// Il vole ce qui traîne ou ce qui attend dans une mine, puis rentre par sa porte. Rien à prendre : il monte au cœur comme un Trottin.
function trnChipe(s,a,t,m){const porte=nivK(nivDe(s).portes[t.porte].k),k=caseDe(s,t.x,t.y),charge=t.sac?t.sac.pierre+t.sac.eclat:0
if(charge<TRN_HOTTE&&!s.av.hate){t.but=trnChose(s,t,Infinity,m.bati,(o)=>o.g===CHOSE.mine&&o.n>0)
let dm=Math.min(TRN_ODEUR*TRN_ODEUR,t.but<0?Infinity:dist2(t.x,t.y,...centre(s,t.but)))
for(const q of s.tas){const e=q.g==='pierre'||q.g==='eclat'?dist2(t.x,t.y,...centre(s,q.k)):Infinity
if(e<dm&&s.decor[q.k]==='.'){dm=e;t.but=q.k}}}else t.but=-1
if(t.but<0&&!charge){trnMonte(s,a,t,m);return}if(t.but<0&&k===porte){t.parti=true                                                  // il a filé avec : la hotte ne revient pas
fx(s,'ramasse',t.x,t.y,-1)
son(s,a,'vol')
return}const but=t.but<0?porte:t.but,mine=trnPlein(s,but)&&s.cases[but].g===CHOSE.mine
if(t.but>=0&&dist2(t.x,t.y,...centre(s,but))<=(mine?1.21:0.16)){trnPrend(s,a,t,but,mine);return}const mur=trnVa(s,m,t,but,trnAllure(s,t))
if(mur>=0&&mur!==but)trnCoup(s,a,t,'k'+mur,1,TRN_LEVE,TRN.C.mord)}function trnPrend(s,a,t,k,mine){if(t.rep>0)return
if(t.cible!=='p'+k){t.cible='p'+k;t.t=signe(a,TRN_LEVE)}t.etat='leve'
if(--t.t>0)return
t.cible='';t.rep=TRN_LEVE
const sac=t.sac||(t.sac={pierre:0,eclat:0}),place=TRN_HOTTE-sac.pierre-sac.eclat,o=mine?s.cases[k]:s.tas.find((q)=>q.k===k)
const n=o?Math.min(place,o.n):0
if(n>0){o.n-=n;sac[mine?'pierre':o.g]+=n}if(!mine)s.tas=s.tas.filter((q)=>q.n>0)
if(sac.pierre+sac.eclat===0)t.sac=null
else son(s,a,'vol',mine?{seat:o.de}:undefined)}// Arrêté, il endort les tourelles de son rond : on y va à la main. Une tourelle déjà endormie par lui ne le retient plus.
function trnEteint(s,a,t,m){const pres=(k)=>dist2(t.x,t.y,...centre(s,k))<=TRN_SOMME.r*TRN_SOMME.r
if(s.av.hate)t.reste=0
if(t.reste>0){t.reste--
t.etat=t.reste>=TRN_SOMME.dure?'leve':'souffle'
if(t.reste<TRN_SOMME.dure)for(const[k]of m.bati){const o=s.cases[k]
if(!o||o.g!==CHOSE.tourelle||!pres(k))continue
o.eveil=Math.max(o.eveil,3)
if(!t.vus.includes(k))t.vus.push(k)}return}if(!s.av.hate&&trnChose(s,t,TRN_SOMME.r,m.bati,(o,k)=>o.g===CHOSE.tourelle&&!t.vus.includes(k))>=0){t.reste=TRN_SOMME.dure+signe(a,TRN_SOMME.annonce)
t.cible=''
return}trnMonte(s,a,t,m)}// Sous terre, rien ne la touche et elle ne touche rien. La motte s'arrête : le cercle se ferme, on s'écarte, et elle est à nous.
function trnFouit(s,a,t,m){if(t.dehors){trnMonte(s,a,t,m);return}const k=caseDe(s,t.x,t.y),h=s.base[0].k,d=trnChamp(s,m,h),M=nivDe(s).meuble||[]
if(t.reste>0){                                                 // elle perce : déjà vulnérable, piège compris
t.etat='perce'
if(--t.reste===0)t.dehors=true
return}if(t.but<0){const l=M.map(nivK).filter((q)=>d[q]>=0)
t.but=l.length?l[t.n%l.length]:h}const arrive=t.but===h?dist2(t.x,t.y,...centre(s,h))<=TRN_MOTTE.sort*TRN_MOTTE.sort:k===t.but
if(arrive&&t.but!==h&&trnPlein(s,k))t.but=h             // on a bâti sur sa terre meuble : elle sort plus près du cœur
else if(arrive&&!trnPlein(s,k)&&s.decor[k]==='.'){t.reste=signe(a,TRN_MOTTE.annonce);t.etat='perce'
trnZone(s,a,{g:'motte',de:-1,x:t.x,y:t.y,r:TRN_MOTTE.r,t:t.reste,dure:0,ref:'t'+t.n})
return}t.etat='sous';t.arret=0
trnVa(s,m,t,t.but,trnAllure(s,t),true)}// Elle tire de loin et s'arrête pour le faire : le cercle dit où, elle dit d'où. La battre avant la chute annule la pierre.
function trnLance(s,a,t,m){if(trnCorps(s,a,t))return
const k=s.av.hate?-1:trnChose(s,t,TRN_PIERRE.loin,m.bati,(o)=>o.g===CHOSE.tourelle)
if(k<0){t.reste=0;trnMonte(s,a,t,m);return}const[x,y]=centre(s,k)
trnTourne(t,x,y)
if(s.zones.some((z)=>z.ref==='t'+t.n)){t.etat='leve';return}if(t.rep>0){t.etat=t.rep>TRN_PIERRE.repos-20?'jette':'marche';return}if(trnZone(s,a,{g:'fronde',de:-1,x,y,r:TRN_PIERRE.r,t:signe(a,TRN_PIERRE.annonce),dure:0,ref:'t'+t.n})){t.etat='leve';t.rep=signe(a,TRN_PIERRE.annonce)+TRN_PIERRE.repos}}// ----- Ce qui tombe au sol : pierres, mottes, poings, pattes, arche -----
// [PV aux gens et aux gardes, PV aux choses bâties]. z.creux : au centre de l'anneau, on est à l'abri aussi.
// z.tot : la durée de l'annonce, pour que le dessin montre le temps qui reste.
const TRN_ZONES={motte:[1,0],fronde:[1,TRN_PIERRE.n],pied:[1,0],arche:[1,0],poing:[1,3],goulot:[0,0]}// Au plafond, l'attaque attend : une annonce déjà posée ne disparaît jamais.
function trnZone(s,a,z){if(s.zones.length>=MAX.zones)return false
s.zones.push({...z,tot:z.t,x:r2(z.x),y:r2(z.y)})
return true}// La protection part au pas suivant : tous les coups du même pas comptent ensemble, le plus fort seul.
const trnTouche=(s,id)=>{s.av.touches=(s.av.touches||[]).concat(id)}
const trnDedans=(z,o)=>{const e=dist2(z.x,z.y,o.x,o.y);return e<=z.r*z.r+1e-6&&!(z.creux&&e<z.creux*z.creux)}
function trnTombe(s,a,z){const[gens,choses]=TRN_ZONES[z.g]
if(gens){s.pl.forEach((q,j)=>{if(q.enJeu&&q.abri<=0&&trnDedans(z,q)){blesse(s,'j'+j,gens,-1,'terne');trnTouche(s,j)}})
for(const g of s.ga)if(g.pv>0&&trnDedans(z,g))blesse(s,'g'+g.n,gens,-1,'terne')}if(choses)for(let k=0;k<s.cases.length;k++){if(trnPlein(s,k)&&s.cases[k].g<=CHOSE.mine&&trnDedans(z,{x:colDe(s,k)+0.5,y:ligDe(s,k)+0.5}))blesse(s,'k'+k,choses,-1,'terne')}if(gens)fx(s,'claque',z.x,z.y,-1)
if(choses)son(s,a,'boom')}// Le module 36 laisse passer nos zones : elles avancent ici. Celui qui les annonçait est battu : elles s'effacent.
function trnZones(s,a){s.zones=s.zones.filter((z)=>{if(!TRN_ZONES[z.g])return true
if(!s.te.some((t)=>'t'+t.n===z.ref))return false
if(--z.t>0)return true
trnTombe(s,a,z)
return false})}// ----- La porte du Pavois -----
const trnFace=(t,x,y)=>(x-t.x)*t.fx+(y-t.y)*t.fy>TRN_FACE*Math.hypot(x-t.x,y-t.y)
/*
	* Un coup de face ne vaut rien. blesse ne dit pas d'où vient un coup : on relit donc ceux du pas avant applique, et l'on note un pas
	* d'avance les tirs qui vont se heurter à la porte, puisqu'un tir arrivé ne laisse plus voir sa tourelle.
	*/
// Deux coups de suite dans sa porte : on n'a pas compris, le téléphone le redit. Dix secondes au moins entre deux rappels.
function trnBute(s,a,id,vain){const f=s.av.bute||(s.av.bute=s.pl.map(()=>[0,-9999]))
f[id][0]=vain?f[id][0]+1:0
if(f[id][0]<2||s.pas-f[id][1]<10*PAS_S)return
f[id]=[0,s.pas]
a.tell(a.players[id],TRN_PARADE.V,{art:LEC_MONSTRES.V[1]})}function trnPortes(s,a){for(const t of s.te){if(t.g!=='V'||t.bouclier<=0)continue
const ref='t'+t.n,tirs0=t.face,gardes0=s.ga.filter((g)=>g.cible===ref&&g.t===GARDE.cadence)
for(const c of s.coups){if(c.ref!==ref)continue
let vain=false
if(c.cause==='marteau'){vain=trnFace(t,s.pl[c.par].x,s.pl[c.par].y);trnBute(s,a,c.par,vain)}else if(c.cause==='garde'){const i=gardes0.findIndex((g)=>g.de===c.par),g=i>=0?gardes0.splice(i,1)[0]:null;vain=!!g&&trnFace(t,g.x,g.y)}else if(c.cause==='tir'){const i=tirs0.indexOf(c.par);vain=i>=0;if(vain)tirs0.splice(i,1)}if(vain){c.n=0;fx(s,'choc',t.x+t.fx*0.5,t.y+t.fy*0.5,-1)}}t.face=s.tirs.filter((f)=>f.ref===ref&&f.t===1&&trnFace(t,f.x,f.y)).map((f)=>f.de)}}// ----- Un pas de tous -----
function trnPas(s,a){for(const id of s.av.touches||[])if(s.pl[id].enJeu)s.pl[id].abri=Math.max(s.pl[id].abri,a.realSeconds(TRN_ABRI))
s.av.touches=[]
for(const t of s.te)if(t.pv<=0)trnMeurt(s,a,t)
s.te=s.te.filter((t)=>t.pv>0)
trnPortes(s,a)
trnZones(s,a)
if(!s.te.length)return
const m=trnVue(s)
for(const t of s.te){if(t.rep>0)t.rep--
if(t.cible&&t.cible[0]!=='p'&&!lisCible(s,t.cible))t.cible=''
if(BOS[t.g])continue
if(t.g!=='F'||t.dehors){t.etat=t.g==='V'&&t.bouclier<=0?'nu':'marche'
if(t.arret>0){t.cible='';continue}                    // pris dans un piège : son coup retombe
}TRN_FAIT[t.g](s,a,t,m)}s.te=s.te.filter((t)=>!t.parti)}// Carton Plein : les quatre boss (CONTRAT §4.8, §6 ; conception/aventure.md §7). Un boss est un Terne de plus dans s.te, plus large (r).
// Chacun annonce tout coup une seconde de jeu au moins, avec une place sûre à portée de marche, et rien ne le protège plus de 20 s.
//
// Champs lus par le dessin (86) : etat, trous, ouvert, coeur, porte (0 ou 1 pour Deux-Rives). s.te.some((t) => t.coeur) : le cœur est volé.
// PV à deux joueurs ; v en cases par pas, réglée pour l'heure d'arrivée de l'étude, arrêts compris ; rend : menace, donc carton laissé.
const BOS={tertre:{pv:90,v:0.018,r:1.3,rend:12,tic:420},rives:{pv:70,v:0.0067,r:0.8,rend:11,tic:540},lune:{pv:140,v:0.0095,r:1.1,rend:32,tic:600},creux:{pv:300,v:0.014,r:1.1,rend:62,tic:480},}
const BOS_ANNONCE=60,BOS_COEUR=2,BOS_CONTACT=1.25,BOS_ECRASE=3   // pas ; PV ôtés au cœur ; cases ; PV ôtés à ce qui barre la route
const BOS_TERTRE={trou:8,perd:20,ouvre:240,ferme:240,r:2.6,creux:1.6}
const BOS_RIVES={ecart:25,garde:1200,r:1.5,seule:1.33}
const BOS_LUNE={gobe:180,dort:240,voit:5,loin:4.5,tire:90,force:0.05}
const BOS_CREUX={assis:300,seuil:2/3,petits:4,r:0.6,fuite:0.81}
const bosVole=(s)=>s.te.some((t)=>t.coeur&&t.pv>0)
function bosNe(s,a,g){const B=BOS[g],N=nivDe(s).boss,n=nivGens(s,a)
const f=AV.nombre[n]*nivForce(s.av.niveau,n,a.opt.difficulte),pv=Math.max(1,Math.round(B.pv*f))
let premier=null
for(const[porte,k]of g==='rives'?[[0,N.k],[1,N.k2]]:[[0,N.k]]){const[x,y]=centre(s,nivK(k))
s.num++
const t={n:s.num,g,x,y,pv,max:pv,i:0,t:0,etat:'marche',porte,fx:1,fy:0,rep:0,cible:'',allure:1,lent:0,arret:0,par:-1,r:B.r,f:r2(f),tic:B.tic,stop:0}
if(g==='tertre'){t.trous=[0,0,0].map(()=>Math.max(1,Math.round(BOS_TERTRE.trou*f)));t.ouvert=-1;t.gueule=BOS_TERTRE.ferme;t.rang=0}if(g==='rives'){t.garde=0;t.use=false}if(g==='lune'){t.mode='';t.reste=0;t.lampe=-1;t.ax=0;t.ay=0}if(g==='creux'){t.coeur=false;t.leve=false;t.reste=0;t.perce=0}s.te.push(t)
premier=premier||t}return premier}// Ce qu'un coup ôte vraiment, à un Terne comme à un boss. La porte du Pavois est déjà comptée (trnPortes).
function bosTouche(s,a,t,n,par,cause){if(par>=0)t.par=par
if(n<=0||t.etat==='sous'||t.garde>0)return 0
if(par>=0&&cause==='marteau')s.faits[par].boss=(s.faits[par].boss||0)+1
if(t.mode==='dort'||nivDouble(s,t.x,t.y))n*=2
if(t.g!=='tertre'||t.ouvert<0)return n// Le marteau seul bouche un terrier : une tourelle use le boss, elle ne choisit pas où frapper à notre place.
if(cause&&cause!=='marteau')return n
const i=t.ouvert
t.trous[i]=Math.max(0,t.trous[i]-n)
if(t.trous[i]>0)return n
t.ouvert=-1;t.gueule=BOS_TERTRE.ferme
fx(s,'claque',t.x,t.y,t.par)
son(s,a,'croule')
return n+Math.round(BOS_TERTRE.perd*t.f)}function bosMeurt(s,a,t,k){a.shake(0.6)
son(s,a,'boom')
if(t.coeur)fx(s,'allume',...centre(s,s.base[0].k),-1)       // il rend le cœur à l'instant où il tombe
t.coeur=false
if(s.te.some((q)=>q!==t&&q.g===t.g&&q.pv>0))return                       // deux moitiés, un seul boss
s.av.lent=AVE_RALENTI
orDe(s,a,'boss',k)}// ----- Marcher -----
/*
	* Suit une ligne brisée, coin après coin (t.i : le dernier passé). Rend vrai arrivé au bout. Ce qu'on a bâti sur sa route l'arrête le
	* temps de l'écraser : un mur se paie en secondes, jamais en victoire.
	*/
function bosSuit(s,a,t,trace,v){const but=trace[t.i+1]
if(!but)return true
const x=but[0]+0.5,y=but[1]+0.5
if(dist2(t.x,t.y,x,y)<=v*v){t.x=x;t.y=y;t.i++;return t.i+1>=trace.length}trnTourne(t,x,y)
if(!bosEcrase(s,a,t,caseDe(s,t.x+t.fx*(0.5+CORPS),t.y+t.fy*(0.5+CORPS))))trnGlisse(t,x,y,v)
return false}function bosEcrase(s,a,t,k){if(k<0||!trnPlein(s,k))return false
trnCoup(s,a,t,'k'+k,BOS_ECRASE,BOS_ANNONCE,20)
return true}const bosPres=(s,t)=>dist2(t.x,t.y,...centre(s,s.base[0].k))<=BOS_CONTACT*BOS_CONTACT
function bosBoit(s,a,t){trnTourne(t,...centre(s,s.base[0].k))
trnCoup(s,a,t,'c0',BOS_COEUR,BOS_ANNONCE,TRN_REPRISE)}// Les attaques à heure fixe : l'annonce posée, il ne bouge plus. Rend vrai tant qu'elle court.
function bosAnnonce(s,a,t,zones){if(t.stop>0){t.stop--;t.etat='leve';return true}if(--t.tic>0)return false
t.tic=1                                                          // pas de place pour l'annonce : au pas suivant
const l=zones()
if(!l.length||s.zones.length+l.length>MAX.zones)return false
const n=signe(a,BOS_ANNONCE)
for(const z of l)trnZone(s,a,{de:-1,t:n,dure:0,ref:'t'+t.n,...z})
t.tic=BOS[t.g].tic;t.stop=n;t.cible='';t.etat='leve'
son(s,a,'menace')
return true}const BOS_FAIT={lune:bosLune,creux:bosCreux,// Où frapper ? Dans le terrier ouvert. Le pied fait un anneau : on est à l'abri loin de lui, ou tout contre ses pattes.
tertre(s,a,t){if(--t.gueule<=0){if(t.ouvert>=0){t.ouvert=-1;t.gueule=BOS_TERTRE.ferme}else{const i=[0,1,2].map((j)=>(t.rang+j)%3).find((j)=>t.trous[j]>0)
t.gueule=BOS_TERTRE.ouvre
if(i!==undefined){t.ouvert=i;t.rang=i+1;bosPetit(s,a,t)}}}if(bosAnnonce(s,a,t,()=>[{g:'pied',x:t.x,y:t.y,r:BOS_TERTRE.r,creux:BOS_TERTRE.creux}]))return
if(bosPres(s,t))bosBoit(s,a,t)
else bosSuit(s,a,t,nivDe(s).boss.tracer,trnAllure(s,t))},// Comment se partager ? La moitié la moins touchée se couvre quand l'écart se creuse : il faut changer de berge.
rives(s,a,t){const l=s.te.find((q)=>q!==t&&q.g==='rives'&&q.pv>0),trop=l?t.pv-l.pv>BOS_RIVES.ecart*t.f:false
if(!l)t.allure=BOS_RIVES.seule
if(!trop||s.av.hate){t.garde=0;t.use=trop}else if(!t.use){t.garde=BOS_RIVES.garde;t.use=true}else if(t.garde>0)t.garde--// L'arche balaie ce qui est entre elles. Une seule des deux la tient ; l'autre s'arrête avec elle.
if(l&&l.stop>0&&l.n<t.n){t.etat='leve';return}if(l&&t.n<l.n&&bosAnnonce(s,a,t,()=>(dist2(t.x,t.y,l.x,l.y)<6.25?[]
:[0.25,0.5,0.75].map((w)=>({g:'arche',x:t.x+(l.x-t.x)*w,y:t.y+(l.y-t.y)*w,r:BOS_RIVES.r})))))return
if(bosPres(s,t))bosBoit(s,a,t)
else{const B=nivDe(s).boss;bosSuit(s,a,t,t.porte?B.tracer2:B.tracer,trnAllure(s,t))}},}// Un Trottin sorti du boss, s'il reste de la place à l'écran.
function bosPetit(s,a,t){if(s.te.length<AV.ecran)trnNe(s,a,'T',t.porte,[t.x,t.y])}
/*
	* Quelle lumière donner ? Il va à la lanterne allumée la plus proche, la gobe, puis dort debout : c'est là qu'on frappe, deux fois
	* plus fort. Plus une lanterne, ou la vague qui dure trop : il marche au cœur, donc on ne le promène pas sans fin.
	*/
function bosLune(s,a,t){const L=s.av.meca.lanternes
if(t.mode==='aspire'){if(--t.reste>0){t.etat='aspire';bosAspire(s,a,t);return}t.mode=''}if(t.mode==='gobe'){t.etat='gobe'
if(--t.reste>0)return
nivGobe(s,t.lampe)
t.mode='dort';t.reste=BOS_LUNE.dort}if(t.mode==='dort'){t.etat='dort'
if(--t.reste<=0)t.mode=''
return}if(t.stop<=0&&t.tic<=1)bosVise(s,t)
if(bosAnnonce(s,a,t,()=>(t.ax||t.ay?[{g:'goulot',x:t.x+t.ax*2.6,y:t.y+t.ay*2.6,r:2}]:[]))){t.etat='aspire'
if(t.stop===0){t.mode='aspire';t.reste=BOS_LUNE.tire}return}let dm=Infinity
t.lampe=-1
if(!s.av.hate)L.forEach((l,i)=>{const e=l.t>0?dist2(t.x,t.y,...centre(s,l.k)):Infinity;if(e<dm){dm=e;t.lampe=i}})
if(t.lampe>=0&&dm<=0.81){t.mode='gobe';t.reste=BOS_LUNE.gobe;t.cible='';t.etat='gobe';return}if(t.lampe<0&&bosPres(s,t)){bosBoit(s,a,t);return}bosEcrase(s,a,t,trnVa(s,trnVue(s),t,t.lampe<0?s.base[0].k:L[t.lampe].k,trnAllure(s,t)))}// Vers qui aspirer : la personne la plus proche, si quelqu'un est à portée.
function bosVise(s,t){let dm=BOS_LUNE.voit*BOS_LUNE.voit
t.ax=0;t.ay=0
for(const q of s.pl){const e=q.enJeu?dist2(q.x,q.y,t.x,t.y):Infinity
if(e<dm&&e>0.01){dm=e;const n=Math.sqrt(e);t.ax=r2((q.x-t.x)/n);t.ay=r2((q.y-t.y)/n);trnTourne(t,q.x,q.y)}}}// Il tire à lui sans blesser, moins vite qu'on ne marche : en sortir demande seulement de s'en aller.
function bosAspire(s,a,t){s.pl.forEach((q,j)=>{const dx=t.x-q.x,dy=t.y-q.y,e=Math.hypot(dx,dy)
if(!q.enJeu||e>BOS_LUNE.loin||e<1.2||-(dx*t.ax+dy*t.ay)<0.7*e)return
const x=q.x+dx/e*BOS_LUNE.force,y=q.y+dy/e*BOS_LUNE.force
if(regTient(s,a,j,x,y)){q.x=regArrondi(x);q.y=regArrondi(y)}})}// Tout ce qu'on sait, puis courir : il vient par les lacets, prend le cœur, et repart tout droit à travers les remparts.
function bosCreux(s,a,t){const B=nivDe(s).boss
if(t.coeur){bosFuit(s,a,t,B);return}if(t.reste>0){t.reste--;t.etat='assis';return}if(!t.leve&&t.pv<=t.max*BOS_CREUX.seuil&&t.stop<=0){t.leve=true;t.reste=BOS_CREUX.assis;t.cible='';t.etat='assis'
for(let i=0;i<BOS_CREUX.petits;i++)bosPetit(s,a,t)
return}if(bosAnnonce(s,a,t,()=>bosPoing(s,t)))return
if(!bosPres(s,t)){bosSuit(s,a,t,B.tracer,trnAllure(s,t));return}// Il se penche sur le cœur avant de le prendre : on a encore ce temps-là pour l'abattre.
t.etat='leve'
if(++t.perce<signe(a,BOS_ANNONCE))return
t.perce=0;t.coeur=true;t.i=0;t.cible=''
if(s.av.mal)s.av.mal['creux.0']=99
a.announce('FORTIN VOLÉ','white')
a.shake(0.6)
son(s,a,'menace')}// Trois cases dans la direction où il y a le plus à casser ; personne de ce côté-là, rien de bâti : il garde son poing.
function bosPoing(s,t){const k=caseDe(s,t.x,t.y),c=colDe(s,k),r=ligDe(s,k)
let mieux=[],max=0
for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const l=[1,2,3].filter((i)=>dansGrille(s,c+dx*i,r+dy*i)).map((i)=>[c+dx*i,r+dy*i])
const n=l.reduce((m,[x,y])=>m+(trnPlein(s,y*s.C+x)?2:0)+(s.pl.some((q)=>q.enJeu&&Math.floor(q.x)===x&&Math.floor(q.y)===y)?1:0),0)
if(n>max){max=n;mieux=l}}if(max)trnTourne(t,mieux[0][0]+0.5,mieux[0][1]+0.5)
return mieux.map(([x,y])=>({g:'poing',x:x+0.5,y:y+0.5,r:BOS_CREUX.r}))}// Le retour : le chemin est dessiné depuis la carte. Il crève les remparts, une annonce chacun. Passé le bord, le cœur est perdu.
// Seule défaite d'un coup de toute l'aventure : on voit donc combien de temps il reste avant le bord.
function bosReste(s,a,t,B){const R=B.retour,v=trnAllure(s,t)*BOS_CREUX.fuite,murs=B.breche.filter((q)=>s.decor[nivK(q)]!=='.').length
let d=Math.abs(R[t.i+1][0]+0.5-t.x)+Math.abs(R[t.i+1][1]+0.5-t.y)
for(let i=t.i+1;i<R.length-1;i++)d+=Math.abs(R[i+1][0]-R[i][0])+Math.abs(R[i+1][1]-R[i][1])
return(d/v+murs*signe(a,BOS_ANNONCE))/60}function bosFuit(s,a,t,B){a.clock(bosReste(s,a,t,B))
const[x]=B.retour[t.i+1],sens=Math.sign(x+0.5-t.x),k=caseDe(s,t.x+sens*(0.5+CORPS),t.y)
const mur=B.breche.findIndex((q)=>nivK(q)===k&&s.decor[k]!=='.')
if(mur>=0){t.etat='leve'
if(++t.perce<signe(a,BOS_ANNONCE))return
t.perce=0
nivBreche(s,a,mur)
fx(s,'chute',...centre(s,k),-1)
son(s,a,'croule')
return}if(!bosSuit(s,a,t,B.retour,trnAllure(s,t)*BOS_CREUX.fuite))return
s.co[0].pv=0
t.parti=true
fx(s,'eteint',t.x,t.y,-1)}// Après trnPas, qui a compté leurs morts, leur repos et leurs zones.
function bosPas(s,a){for(const t of s.te.slice()){if(!BOS[t.g]||t.pv<=0)continue
t.etat='marche'
if(t.arret>0&&t.stop<=0&&!t.mode){t.cible='';continue}BOS_FAIT[t.g](s,a,t)
if(t.garde>0&&!t.cible)t.etat='garde'}s.te=s.te.filter((t)=>!t.parti)}// La fin (CONTRAT §2.10, §8.2 à §8.5, SPEC §57) : sorties, places, titres, bilan, règlement. Les places viennent des sorties et de
// rien d'autre, a.standings les dit une fois, a.settle règle seul.
const FIN_EGAL=0.25,FIN_SCENE=1.5                                // secondes vraies : tombés ensemble ; scène du gagnant (V31)
// Dans s.faits, le guide ajoute prisPar (20, cristal), et le bilan ajoute à ceux de l'état : coeurPar (-1 éteint, sinon qui l'a cassé), vide (base sans personne à cet
// instant) et reste. Tous absents tant que le cœur tient ou que la phase 2 n'a pas commencé.
const fait=(s,id,cle,n)=>{s.faits[id][cle]+=n}// Les lueurs gardées quand on ne peut plus rien améliorer (début de la phase 2) : la note du bilan en parle.
const finReste=(s)=>{s.faits.forEach((f,id)=>{f.reste=s.bourse[id].eclat})}// La source d'or d'un monstre, selon sa menace (NIV_MENACE, de 1 à 4) : un plus dur en rend un peu plus souvent (D-390).
const OR_MONSTRE=['','petit','ruse','dur','fort']
const orDe=(s,a,source,k)=>{if(!a.goldDrop(source))return false
tas(s,k,'piece',1)
return true}
/*
	* Sortie pour de bon. L'heure est celle du premier tombé du groupe : à moins d'un quart de seconde, même place, sans que l'ordre
	* des places ni la cause n'y changent rien. Aux tours, l'heure est le tour : tombés dans la même révélation, même place.
	*/
function finSort(s,a,id,par,cause){const q=s.pl[id],p=a.players[id],f=s.faits[id],auteur=par>=0?a.players[par]:null
if(q.sorti)return
if(s.tours)s.last=s.tt.tour
else if(s.pas-s.last>=a.realSeconds(FIN_EGAL))s.last=s.pas
q.fell=s.last
if(!(par>=0&&f.par===par&&s.pas-f.parT<TOMBE.donneur))lache(s,a,id,PERTE[a.opt.perte])
q.sorti=true;q.enJeu=false;q.energie=0;q.retour=0;q.lev=0;q.cible='';q.pou=0
s.pieges=s.pieges.filter((t)=>t.de!==id)
s.ga=s.ga.filter((g)=>g.de!==id)
s.fan=s.fan.map((v)=>(v===id?-1:v))
fx(s,'tombe',q.x,q.y,id)
son(s,a,'sorti',{seat:id})
a.cause(p,REG_CAUSES[cause],auteur)
a.took(auteur,p,'out')
a.eliminate(p)
a.highlight({who:id,by:par>=0?par:null,label:auteur?'Coup décisif':'Dans le noir'})
a.tell(p,'TU ES ÉLIMINÉ')}// La cible d'un éliminé n'a aucun effet de règle : une pression sur ceux qui restent (D-619). Elle passe d'un rival debout au suivant, jamais un des siens. Une poussée franche, un appel : le module 90 y veille.
function finFanion(s,a,id,dx,dy){const[ux,uy]=franche(dx,dy),sens=ux+uy
if(!sens)return
const la=a.players.map((p)=>p.id).filter((i)=>!s.pl[i].sorti&&!amis(a,id,i))
if(!la.length)return
const i=la.indexOf(s.fan[id])
s.fan[id]=la[i<0?0:(i+sens+la.length)%la.length]}
/*
	* La sortie d'un camp est celle de son dernier debout : une même valeur, donc une même place, pour tous les siens. Encore debout : après
	* tout le monde, tous ex aequo (SPEC §65.2). Une place vide ne tient rien : elle passe derrière. NOTE 2026-12-28 : quand il ne restait que des IA, les cœurs du château et l'énergie, que
	* personne ne compte, désignaient le camp gagnant, donc l'or des paris et l'XP.
	*/
const finVaut=(s,a,id)=>Math.max(...a.players.filter((o)=>amis(a,id,o.id)).map((o)=>(s.pl[o.id].sorti?s.pl[o.id].fell:balLa(s,a,o.id)?Infinity:-1)))
const finPlaces=(s,a)=>{const v=a.players.map((p)=>finVaut(s,a,p.id))
return v.map((x)=>1+v.filter((o)=>o>x).length)}// NOTE 2026-12-29 (D-619) : des surnoms de métier, plus des bons points d'école. Qui n'a mené nulle part n'est pas félicité d'avoir été là.
const FIN_TITRES=[['CHEF DE CHANTIER','poses',6],['DÉMOLISSEUR','murs',4],['ASSIÉGEANT','assaut',8],['INDÉLOGEABLE','veille',5],['CHEF DES GARDES','troupe',5],['ACCAPAREUR','eclats',5],['PILLARD','vol',4],['TECHNICIEN','atouts',2],['SANS FILET','sansCoeur',720],['OPÉRATEUR','sert',600],['SANG-FROID','gestes',2],]// Un titre dit « le plus » : seul qui a le plus grand compte y a droit, et chacun reçoit celui où il s'écarte le plus des autres.
function giveTitles(s,a){const n=a.players.length,offres=[]
const offre=(titre,vals,bon)=>{const moy=vals.reduce((m,v)=>m+v,0)/n
vals.forEach((v,id)=>{if(bon(v))offres.push({titre,id,e:Math.abs(v-moy)/Math.max(1,moy)})})}
for(const[titre,cle,seuil]of FIN_TITRES){const vals=s.faits.map((f)=>f[cle]),max=Math.max(...vals)
offre(titre,vals,(v)=>v>=seuil&&v===max)}if(!s.ensemble){const perdus=s.faits.map((f)=>f.cristaux)
if(perdus.some((v)=>v>0))offre('INTACT',perdus,(v)=>v===0)}// À écart égal, le mieux placé, puis une main qui tourne avec l'heure : jamais la place assise.
const rang=s.ensemble?null:finPlaces(s,a),tour=(id)=>(id+s.pas)%n
offres.sort((u,v)=>v.e-u.e||(rang?rang[u.id]-rang[v.id]:0)||tour(u.id)-tour(v.id))
const donne=Array(n).fill('RIEN À SIGNALER')
for(const o of offres)if(!donne.includes(o.titre)&&donne[o.id]==='RIEN À SIGNALER')donne[o.id]=o.titre
for(const p of a.players)a.award(p,donne[p.id])}// Un départ réglé à part se lit jusqu'au bilan (V23) : sans lui, on cherche dans le jeu un écart que l'hôte avait posé. Plusieurs écarts ne
// tiennent pas en 24 signes : on dit alors qu'il y en a.
// La vitesse se dit par le mot de l'option : « VITESSE 4 » ne disait rien à qui n'a pas ouvert les réglages.
const FIN_VITESSES=['','LENTE','NORMALE','VIVE','RAPIDE','TRÈS RAPIDE']
const FIN_DEPART=[['coeur','CŒUR'],['gardes','GARDE'],['vitesse','VITESSE'],['mouvements','MOUVEMENT']]
const finDepart=(s,a,p)=>{if(s.ensemble||!a.statsApart(p))return''
const l=FIN_DEPART.filter(([cle])=>cle!==(s.tours?'vitesse':'mouvements')&&a.statOpt(p)[cle]!==a.opt[cle])
if(l.length!==1)return l.length?'DÉPART RÉGLÉ À PART':''
const v=a.statOpt(p)[l[0][0]]
return l[0][0]==='vitesse'?'VITESSE : '+FIN_VITESSES[v]:'DÉPART : '+(v||'AUCUN')+' '+l[0][1]+(v>1?'S':'')}// Ce que le perdant dira : pourquoi son cœur est tombé, et ce qu'il aurait pu faire.
function finBilan(s,a){for(const p of a.players){const f=s.faits[p.id],notes=[]// Un pseudo ne se coupe pas : trop long pour la phrase entière (24 signes), c'est la phrase qui cède.
if(f.coeurPar>=0){const nom=a.players[f.coeurPar].name;notes.push((nom.length>6?'CASSÉ PAR ':'FORTIN CASSÉ PAR ')+nom.slice(0,14))}else if(f.coeurPar===-1)notes.push('FORTIN USÉ PAR LE TEMPS')
const part=finDepart(s,a,p)
if(part)notes.push(part)
else if(f.vide)notes.push('PERSONNE NE LE GARDAIT')
else if(f.reste>=3)notes.push(f.reste+' CELLULES NON DÉPENSÉES')
else if(!s.voie[p.id])notes.push('AUCUN MÉTIER CHOISI')
a.bilan(p,{notes})}// Aux tours, l'usure prend le premier cœur au même tour presque chaque fois : seul un cœur cassé par quelqu'un raconte la partie.
const morts=s.co.map((c,id)=>(s.tours&&s.faits[id].coeurPar<0?0:c.mort)).filter((v)=>v>0)
if(!morts.length){if(s.tours)a.bilan(null,{line:'AUCUN FORTIN CASSÉ DE JOUR'});return}const m=Math.min(...morts),sec=Math.round(m*100/a.realSeconds(100))
a.bilan(null,{line:s.tours?'PREMIER FORTIN CASSÉ AU TOUR '+m:'PREMIER FORTIN PERDU À '+Math.floor(sec/60)+' MIN '+String(sec%60).padStart(2,'0')})}// Aucune partie ne finit avant 5 secondes réelles (D3) : les pas qui manquent encore, avec une petite marge.
const early=(a)=>a.realSeconds(5.1)-Math.round(a.t*60)
const timeUp=(a)=>a.timeLeft<a.realSeconds(FIN_SCENE)/60+0.1// Temps 1 : la partie est jouée. Les places et les titres, puis la scène. Rien n'est encore payé.
function finish(s,a){if(s.scene>0||s.done)return
a.standings(finPlaces(s,a))
giveTitles(s,a)
s.scene=Math.max(a.realSeconds(FIN_SCENE),early(a))}// Temps 2 : la scène finie, un appel règle tout, un autre clôt.
function ending(s,a){if(s.done||--s.scene>0)return
s.scene=1                                                         // le noyau peut rappeler update : la porte reste fermée
s.done=true
finBilan(s,a)// Le meilleur niveau du compte vient de l'aventure : une battle le recopie, 0 avant la première (W26).
a.settle(null,(p)=>({record:finRecord(a,p)}))
a.end()}// NOTE 2026-12-28 : un record par difficulté ET par effectif (Z3) : finir à huit n'efface ni ne bat ce qu'on a fait seul. Les anciennes
// clés, la difficulté seule, restent au compte et comptent toujours pour son meilleur niveau.
const finCle=(a)=>a.opt.difficulte+':'+a.players.length
const finLoin=(a,p)=>{const l=(a.save(p)||{}).loin||{},v=l[finCle(a)]
return Number.isInteger(v)&&v>0?v:0}// `loin` garde un cran de plus une fois l'aventure finie (SPEC §57.2) ; le record se lit tel quel au compte, il s'arrête au dernier niveau (NIVEAUX commence à 1).
const finRecord=(a,p)=>Math.min(NIVEAUX.length-1,Math.max(0,...Object.values((a.save(p)||{}).loin||{}).filter((v)=>Number.isInteger(v))))// Ce qui empêche un record : partir plus loin (Z3), ou jouer sous « Normale », où le même niveau est plus facile (D-355). '' quand il compte.
const finSansRecord=(a)=>(a.from>1?'SANS RECORD : PARTI LOIN':a.opt.rapidite<3?'SANS RECORD : JEU LENT':'')// En aventure, tous ensemble : ni place ni pari.
function closeGroup(s,a,won){if(s.done||early(a)>0)return
s.done=true
giveTitles(s,a)
const at=a.stage+(won?1:0)
a.settle(null,(p)=>{const vu=finSansRecord(a)?finLoin(a,p):Math.max(finLoin(a,p),at)
const loin=Object.assign({},(a.save(p)||{}).loin,vu>0?{[finCle(a)]:vu}:{})
return{loin,record:Math.min(NIVEAUX.length-1,Math.max(finRecord(a,p),vu))}})
if(won)a.nextStage()
else a.lose()}// 70-ia.js : les IA de la battle (CONTRAT §7, conception/ia.md). Cinq façons de choisir, pas cinq vitesses.
// Une IA passe par la même porte que nous : iaMain rend une direction, A et B ; `ici` et `vise` lui disent, comme au
// fantôme, ce que feraient ces boutons. Rien ici ne lit p.bot : une IA qui prête sa main à un absent a p.level > 0
// et p.bot faux. Tout ce qu'elle sait d'un rival vient d'iaVoit.
// Techniques réservées, jamais prêtées au niveau d'en dessous : gain proche noté (2), assaut compté et menace lue (3),
// fenêtre d'absence, garnison, piège sur la route et pas de côté les mains libres (4), réponses des autres et pas de côté en plein coup (5).
// voir, agir : pas. relit : pas entre deux coups d'œil à un rival. doute : erreur sur la défense adverse.
// fuit : énergie à laquelle elle rentre. seuil : ce que doit valoir un assaut pour partir. memoire : pas pendant
// lesquels elle se souvient d'un piège qu'elle a vu poser.
const IA_NIV=[null,{voir:[70,110],agir:[36,63],pense:[150,240],relit:240,doute:0,fuit:0,seuil:99,memoire:0},{voir:[48,80],agir:[28,46],pense:[130,220],relit:90,doute:0,fuit:1,seuil:12,memoire:180},{voir:[26,44],agir:[14,28],pense:[110,190],relit:45,doute:0.25,fuit:1,seuil:6,memoire:1200},{voir:[18,28],agir:[9,14],pense:[90,150],relit:24,doute:0.12,fuit:2,seuil:6,memoire:2700},{voir:[12,18],agir:[6,9],pense:[80,130],relit:14,doute:0.05,fuit:2,seuil:5,memoire:99999}]// Par pas, pour toutes les IA ensemble : au-delà, une IA attend son tour avec la même échéance.
const IA_PAS={desseins:1,champs:4,assauts:40}
const IA_ROUTE=12,IA_COTE=90,IA_FIGE=150,IA_BANNI=360,IA_APPUI=3// Un champ se compte en quarts de case ; 11 quarts : le temps d'un coup de marteau, en marche perdue.
const IA_Q=4,IA_COUP=11,IA_LOIN=9999// Premier acte hostile, au plus tard (45 s à la montre) ; le seuil de départ descend dès IA_PRESSE.
const IA_PRESSE=900,IA_HOSTILE=1300// Avant ce pas (pesé par le style de chacune), on s'équipe : un cœur cassé à 0:25 ne laisse rien à bâtir.
const IA_PRET=900// Dernière heure, comptée depuis 2:00, où un assaut a encore le temps de finir avant la nuit.
const IA_REPRISE=900// Pas entre deux coups d'œil à qui l'on se bat : le 1 et le 2 frappent où l'autre était, ceux du dessus le suivent. NOTE 2026-12-29 : tous le
// suivaient à chaque pas, et la nuit, qui fait les places, le 2 y tenait tête au 3 avec une vie de moins (mesures/ia-3.md).
const IA_SUIVI=[0,24,16,1,1,1]
const IA_LARGE=0.22                                      // part du clair au-dessous de laquelle on ne s'évite plus
const IA_ELAN=9                                          // pas : le bout d'un coup, trop tard pour changer de direction
const IA_CARDINAUX=[[1,0],[0,1],[-1,0],[0,-1]]// La mémoire d'une IA, créée pleine : rien ne s'y ajoute en route (I14).
// `plan` : ce qu'elle a décidé ; `but` : la case ou le rival visé, selon le plan ; `veut` : gardes à emmener ;
// `prete` : elle joue la place de quelqu'un qui va revenir.
// `main` : posé par 72-ia-modes quand un autre mode dicte lui-même la direction et les boutons.
function iaFiche(id){return{actif:0,dessein:0,tache:0,plan:'',but:-1,route:[],geste:'',dx:0,dy:0,proie:-1,tenu:0,veut:0,vu:Array(8).fill(0),oeil:0,pieges:[],banni:-1,banniT:0,frais:0,fixe:0,ou:-1,hostile:0,retenue:0,depuis:0,mesure:0,chasse:0,treve:0,signe:0,prete:0,graine:id+1,style:1,gout:1,main:null}}// Son hasard à elle, semé une fois par a.rand : ce qu'elle décide ne dépend pas des tirages des autres.
function iaDe(q){q.graine=(Math.imul(q.graine,1103515245)+12345)>>>0
return(q.graine>>>8)/16777216}const iaEntre=(q,f)=>Math.round(f[0]+iaDe(q)*(f[1]-f[0]))
const iaCases=(s,k,x,y)=>Math.abs(colDe(s,k)+0.5-x)+Math.abs(ligDe(s,k)+0.5-y)
const iaEcart=(s,k,m)=>Math.abs(colDe(s,k)-colDe(s,m))+Math.abs(ligDe(s,k)-ligDe(s,m))
const iaNuit=(s)=>s.pas>=s.fin0+NUIT.debut// Un piège se voit pendant qu'on le pose, puis seulement quand quelqu'un en est tout près (§2.4).
function iaPiegeVu(s,t){if(t.t>0||t.vieux<PIEGE.cache)return true
const[x,y]=centre(s,t.k)
return s.pl.some((f)=>f.enJeu&&dist2(f.x,f.y,x,y)<PIEGE.voir*PIEGE.voir)}// Ceux qui frappent : un maître à terre laisse ses gardes assis.
const iaPostes=(s,j)=>(garAssis(s,j)?0:postes(s,j))// Ce que verrait le joueur assis à cette place. Le reste du module ne lit s pour un rival qu'à travers ceci : ni
// bourse, ni piège caché, ni atout à venir, ni qui est humain. Loin d'elle, elle n'a que son dernier coup d'œil.
function iaVoit(s,a,id){const f=s.pl[id],q=s.ia[id],base=s.base[id]
const v={id,f,q,niv:q.actif||3,x:f.x,y:f.y,k:caseDe(s,f.x,f.y),maison:base.k,vif:vif(s,id),pierre:s.bourse[id].pierre,eclat:s.bourse[id].eclat,voie:s.voie[id],avec:avec(s,id),postes:postes(s,id),biens:biens(s,id),rivaux:[],pieges:q.pieges.map((t)=>t[0])}
for(let j=0;j<s.pl.length;j++){const r=s.pl[j]
if(r.sorti||amis(a,id,j))continue
const pres=dist2(f.x,f.y,r.x,r.y)<12.25,note=q.vu[j]
const debout=pres||!note?r.enJeu:note%1000>0
const ou=pres||!note?[r.x,r.y]:debout?centre(s,note%1000-1):centre(s,s.base[j].k)
v.rivaux.push({id:j,x:ou[0],y:ou[1],debout,pres,energie:r.energie,retour:r.retour,abri:r.abri,lev:r.lev,cible:r.cible,rep:r.rep,avec:pres||!note?avec(s,j):Math.floor(note/1000),postes:postes(s,j),k:s.base[j].k,vif:vif(s,j),pv:s.co[j].pv,max:s.co[j].max,// Bras ballants depuis vingt secondes, ou rien de bâti : tout le monde le voit, et c'est la base à prendre.
dort:s.faits[j].oisif>OISIF||(s.pas>IA_PRET&&!s.faits[j].poses),ferme:s.co[j].ferme,entame:s.co[j].pv-8*(Math.ceil(s.co[j].pv/8)-1),voie:s.voie[j]})}return v}// Un rival relu à la fois, dans un ordre qui part de sa propre graine : jamais celui des places.
function iaRegarde(s,a,id){const q=s.ia[id],n=s.pl.length,niv=IA_NIV[q.actif]
if((s.pas+id*7)%Math.max(4,Math.ceil(niv.relit/4))===0){for(const t of s.pieges){if(amis(a,id,t.de)||!iaPiegeVu(s,t))continue
const deja=q.pieges.find((m)=>m[0]===t.k)
if(deja)deja[1]=s.pas
else if(niv.memoire){q.pieges.push([t.k,s.pas]);if(q.pieges.length>4)q.pieges.shift()}}q.pieges=q.pieges.filter((m)=>s.pas-m[1]<niv.memoire)}if(s.pas%niv.relit!==id%niv.relit)return
q.oeil=(q.oeil+1+(q.graine&1))%n
for(let i=0;i<n;i++){const j=(q.oeil+i)%n,r=s.pl[j]
if(r.sorti||amis(a,id,j))continue
q.oeil=j
q.vu[j]=(r.enJeu?caseDe(s,r.x,r.y)+1:0)+1000*avec(s,j)
return}}// ----- Les cartes : refaites dans le pas, jamais dans s (une carte gardée fausserait la partie rejouée) -----
// Dégâts par seconde que mon camp prendrait dans chaque case. Une tourelle ne me vise pas chez moi (§2.1).
function iaMenace(s,a,id){const m=Array(s.cases.length).fill(0),brumes=s.zones.filter((z)=>z.g==='brume'&&z.t<=0)
const verse=(k,r,n)=>{const[x,y]=centre(s,k),c0=colDe(s,k),l0=ligDe(s,k),R=Math.ceil(r)
for(let l=l0-R;l<=l0+R;l++)for(let c=c0-R;c<=c0+R;c++){if(dansGrille(s,c,l)&&dist2(c+0.5,l+0.5,x,y)<=r*r)m[l*s.C+c]+=n}}
for(let k=0;k<s.cases.length;k++){const o=s.cases[k]
if(!o||o.g!==CHOSE.tourelle||o.de<0||amis(a,id,maitre(o)))continue
const[x,y]=centre(s,k)
if(!brumes.some((z)=>dist2(x,y,z.x,z.y)<=z.r*z.r))verse(k,portee(s,o),PAS_S/TOUR.cadence*(o.niv>1&&s.voie[o.de]===BELIER?1.5:1))}if(vif(s,id))for(let k=0;k<m.length;k++)if(m[k]&&chez(s,id,...centre(s,k)))m[k]=0
for(let j=0;j<s.base.length;j++)if(!amis(a,id,j)&&vif(s,j))verse(s.base[j].k,CHEZ_SOI,iaPostes(s,j)*0.25)
return m}const iaMenaceDe=(s,a,id,T)=>{const e=equipe(a,id)
return T.menace[e]||(T.menace[e]=iaMenace(s,a,id))}// Deux détours égaux : chacune garde toujours le même côté. Tiré à chaque regard, ce côté changeait sans cesse et l'IA
// piétinait devant un rocher.
// Distance de toute case depuis `depart`, en quarts de case. Un mur rival se casse : cher, jamais interdit. `menace`
// (niveaux 3 et plus) allonge ce qui passe sous le tir ; `evite` : pièges dont elle se souvient. Un seul champ, parti
// d'elle, juge toutes ses cibles, et son chemin s'y remonte.
function iaChamp(s,a,id,depart,menace,evite){const n=s.cases.length,C=s.C,d=Array(n).fill(IA_LOIN),de=Array(n).fill(-1),prix=Array(n).fill(0),files=Array(128).fill(null)
const coup=s.voie[id]===BELIER?2:1,tour=s.ia[id].gout
const cout=(k)=>{if(s.decor[k]!=='.')return IA_LOIN
const o=s.cases[k]
let c=IA_Q,coups=0
if(o&&o.g!==CHOSE.ruine&&!(o.de>=0&&amis(a,id,maitre(o))))coups=o.g===CHOSE.rocher?o.pv:Math.ceil(o.pv/coup)
c+=IA_COUP*coups// Casser sous le tir coûte tout le temps qu'on y passe, pas une seule traversée.
if(menace)c+=Math.round(menace[k]*8*(1+2*coups))
if(evite&&evite.includes(k))c+=30
return Math.min(120,c)}// Un prix se lit jusqu'à quatre fois par case : il ne se calcule qu'une.
for(const b of s.base)if(!passe(s,a,id,b.k))prix[b.k]=IA_LOIN
d[depart]=0
files[0]=[depart]
for(let g=0,reste=1;reste>0;g++){const file=files[g&127]
if(!file)continue
files[g&127]=null
for(let i=0;i<file.length;i++){const k=file[i],c0=k%C
reste--
if(d[k]!==g)continue
for(let t=0;t<4;t++){const w=IA_CARDINAUX[(t+tour)&3],c=c0+w[0],m=k+w[0]+w[1]*C
if(c<0||c>=C||m<0||m>=n||d[m]<=g+IA_Q)continue
const e=g+(prix[m]||(prix[m]=cout(m)))
if(e>=d[m]||e>=IA_LOIN)continue
d[m]=e
de[m]=k
reste++
if(files[e&127])files[e&127].push(m)
else files[e&127]=[m]}}}return{d,de}}// Les premières cases du chemin vers k, départ exclu.
function iaChemin(ch,k){const r=[]
if(k<0||ch.d[k]>=IA_LOIN)return r
for(let m=k,i=0;i<ch.d.length&&ch.de[m]>=0;i++){r.push(m);m=ch.de[m]}return r.reverse().slice(0,IA_ROUTE)}
/*
	* La longueur vraie d'un chemin, en cases : les coups à donner en route comptent, le danger non. NOTE 2026-12-27 : le champ allonge
	* ce qui passe sous le tir pour choisir la route ; lu comme un temps, il disait dix secondes au lieu de trois, et aucune IA forte
	* ne partait jamais pendant que son rival était à terre.
	*/
function iaLong(s,a,v,ch,k){let n=0
for(let m=k;m>=0&&ch.de[m]>=0&&n<99;m=ch.de[m]){const o=s.cases[m]
n+=1+(!o||o.g===CHOSE.ruine||(o.de>=0&&amis(a,v.id,maitre(o)))?0:IA_COUP/IA_Q*o.pv)}return n}// La dalle d'où frapper ce cœur : on pousse droit contre lui, donc une des quatre voisines.
function iaPied(s,ch,k,menace){let bon=-1,mieux=IA_LOIN
for(const m of voisines(s,k)){const n=ch.d[m]+(menace?menace[m]*30:0)
if(n<mieux){mieux=n;bon=m}}return bon}// ----- L'assaut en pensée : 40 demi-secondes au plus, sur des sommes -----
// plan : { gardes, tours (dégâts par s), postes, pvPoste, pv, retour (s avant que le maître frappe), assis (s où ses postes ne
// frappent pas encore), belier, energie }.
// Il s'arrête au premier cristal : le cœur se ferme, on rentre. Rend { cristal, part, pertes, gardes, duree, tombe }.
function iaAssaut(vue,plan){const pvG=vue.voie===REMPART?PV.gardeRempart:PV.garde,moi=PAS_S/MARTEAU.cycle,un=PAS_S/GARDE.cadence
let e=plan.energie,g=plan.gardes*pvG,d=plan.postes*plan.pvPoste,pv=plan.pv,t=0
for(;t<40&&pv>0&&e>0;t++){const ng=Math.ceil(g/pvG),nd=t*0.5<plan.assis?0:Math.ceil(d/plan.pvPoste)
pv-=0.5*(moi*(plan.belier?2:1)+(nd>0?0:ng*un))
d=Math.max(0,d-(nd>0?0.5*ng*un:0))// Le répit après un coup borne ce qu'on encaisse, si nombreux que soient ceux qui frappent.
const surMoi=Math.min(PAS_S/(REPIT+4),plan.tours*(ng?0.55:1)+nd*un*(ng?0.5:1)+(t*0.5>=plan.retour?moi*0.6:0))
g=Math.max(0,g-0.5*(ng?plan.tours*0.55+nd*un*0.5:0))
e-=0.5*surMoi}// Entrer et repartir coûtent encore deux secondes sous le tir.
const sort=e-plan.tours*(g>0?0.9:1.6)
return{cristal:pv<=0,part:1-Math.max(0,pv)/plan.pv,pertes:plan.energie-Math.max(0,sort),gardes:plan.gardes-Math.ceil(g/pvG),duree:t/2,tombe:sort<=0}}// 100 = un cœur entier. `prix` : ce que rapporte un cristal pris là (iaPrix) ; `garde` : ce que coûte un garde perdu.
function iaVaut(res,r,prix,places,garde){const cristal=prix+(r.pv<=8?40*places:0)
return(res.cristal?cristal:cristal*0.3*res.part)-res.pertes*2.8-res.gardes*garde-(res.tombe?14:0)}// La première flamme d'un cœur compte pour la nuit et rallume une des miennes ; les suivantes ne font qu'affaiblir l'autre (§2.6).
function iaPrix(s,a,v,r){if(!regCompte(s,a,r.id,v.id))return 20
const co=s.co[v.id]
return 28+(s.prime[v.id]<PRIME_MAX?8:0)+(v.vif&&co.pv<=co.max-PV.cristal?12:0)+(s.phase<2&&!v.voie?4:0)}// ----- Niveau 3 et plus : par où casser un cœur, et qu'est-ce que cela coûte -----
const iaRetour=(s,r)=>(r.debout?iaCases(s,r.k,r.x,r.y)/4+1:r.retour/PAS_S)
const iaGarde=(s)=>(s.phase<2?3:1)                // dès 2:00 un garde perdu ne coûte plus : la nuit en rend un par flamme prise
const iaTroupe=(v)=>Math.min(4,v.avec+v.postes)// Ce qu'il restera d'un cœur dans `dans` pas : dès 2:00 l'usure se calcule, et une flamme à 1 PV tombe d'un seul coup.
function iaUse(s,r,dans){const t=s.pas-s.fin0,u=Math.floor(USURE.fin/r.max),ote=(n)=>Math.floor(Math.max(0,n)/u)
return t+dans>=USURE.fin?0:r.pv-ote(t+dans)+ote(t)}// L'atout qu'il porte compte dans l'assaut du 5 : l'encre ôte deux gardes groupés, la brume éteint les tourelles.
const iaOuvre=(v)=>(v.niv<5?'':v.f.sac)// Une ligne par cœur atteignable, le plus rentable d'abord. Le niveau 3 compte juste, avec toute sa troupe ou rien.
function iaPerce(s,a,v,ch,men,T){const out=[],q=v.q,doute=IA_NIV[v.niv].doute
for(const r of v.rivaux){if(!r.vif||(q.banni===r.k&&s.pas<q.banniT))continue// Pas de meute : un rival est déjà sur ce cœur, on en casse un autre. À huit, cinq personnages s'entassaient sur
// une base et le premier cœur tombait à 0:51. Qui ne touche à rien y a droit comme les autres : il lit peut-être encore, et sa base
// tombait sous cinq assaillants. L'attrait d'une base endormie reste, dans son prix.
if(s.phase<2&&v.rivaux.filter((o)=>o.id!==r.id&&!amis(a,o.id,r.id)&&o.debout&&iaCases(s,r.k,o.x,o.y)<4).length>0)continue
const pied=iaPied(s,ch,r.k,men)
if(pied<0||ch.d[pied]>=IA_LOIN)continue
const pas=iaLong(s,a,v,ch,pied)// Encore fermé quand elle arrivera : un cristal vient de tomber, ou l'heure des assauts n'a pas sonné.
if(Math.max(r.ferme,s.phase?0:T_ASSAUT-s.pas)/PAS_S>pas/4+1)continue// Un cœur qui s'éteindra avant qu'elle n'arrive ne vaut pas le voyage. Le 5 vise la flamme telle qu'il la trouvera.
const pv=iaUse(s,r,pas*PAS_S/4)
if(pv<=0)continue
if(v.niv>4){r.pv=pv;r.entame=pv-8*(Math.ceil(pv/8)-1)}const sac=iaOuvre(v)// Une troupe emmenée défend aussi, dès que son maître est chez lui : le 4 ne compte que les postes, le 5 compte tout.
if(v.niv>4&&r.debout&&iaCases(s,r.k,r.x,r.y)<5)r.postes+=r.avec// men[pied] mêle les postes et les tourelles : l'assaut les compte à part.
const plan={gardes:v.niv>3&&!v.vif?0:iaTroupe(v),tours:Math.max(0,men[pied]-iaPostes(s,r.id)*0.25)*(1+doute*(2*iaDe(q)-1))*(sac==='brume'?0.3:1),postes:Math.max(0,r.postes-(sac==='encre'?2:0)),pvPoste:r.voie===REMPART?PV.gardeRempart:PV.garde,pv:Math.max(1,r.entame),retour:r.debout&&iaCases(s,r.k,r.x,r.y)<4?0.5:99,belier:v.voie===BELIER,energie:v.f.energie,assis:r.debout?0:Math.max(0,r.retour/PAS_S-pas/4)}
if(T.assauts--<=0)break
const res=iaAssaut(v,plan),prix=iaPrix(s,a,v,r)+(r.dort?25:0)// Le 3 emmène tout le monde ou n'y va pas : sans compter ce que sa base risque pendant ce temps, un tiers entrait chez lui et il
// finissait derrière le 2 en table mêlée (mesures/ia-2.md). Le 4 et le 5 le comptent dans leurs fenêtres.
const risque=v.niv===3?iaLaisse(s,v,iaTroupe(v)-plan.gardes,pas/4+res.duree+iaEcart(s,r.k,v.maison)/4):0
out.push({j:r.id,r,pied,pas,plan,res,prix,veut:plan.gardes,note:iaVaut(res,r,prix,1,3)-pas*0.25-risque})}return out.sort((x,y)=>y.note-x.note)}// Ce que ma base risque pendant `duree` secondes, avec `reste` gardes au poste : le rival le mieux placé, vu d'ici.
function iaLaisse(s,v,reste,duree){if(!v.vif)return 0
let pire=0
for(const r of v.rivaux){const t=r.debout?iaCases(s,v.maison,r.x,r.y)/4:r.retour/PAS_S+iaEcart(s,v.maison,r.k)/4
if(t>duree)continue
pire=Math.max(pire,Math.max(0,17-5*v.biens.tourelles-3*reste)*(r.avec?1.4:1)*(r.energie>2?1:0.5))}return pire}// ----- Niveau 4 et plus : qui garde pendant que j'y suis ? -----
// Chaque cible se rejoue avec deux gardes, puis quatre ; le maître revient à son heure, et ma base compte.
function iaFenetre(s,v,liste,T){const out=[],cout=iaGarde(s)
for(const o of liste.slice(0,4))for(const g of!v.vif?[0]:[0,2,4]){if(g>iaTroupe(v)||T.assauts--<=0)continue
const plan={...o.plan,gardes:g,retour:o.r.debout?iaRetour(s,o.r):o.plan.assis+0.5},res=iaAssaut(v,plan),duree=o.pas/4+res.duree
const loin=plan.retour>1.3*res.duree?5:0
out.push({...o,plan,res,veut:g,note:iaVaut(res,o.r,o.prix,1,cout)-o.pas*0.25+loin-iaLaisse(s,v,iaTroupe(v)-g,duree+iaEcart(s,o.r.k,v.maison)/4)})}return out.sort((x,y)=>y.note-x.note)}// ----- Niveau 5 : que feront-ils si j'y vais ? Le plan gardé est celui dont la pire réponse laisse le plus. -----
function iaReponses(s,a,v,liste,T){const out=[],cout=iaGarde(s)
for(const o of liste.slice(0,3)){const base=o.note
let pire=base// Il rentre tout de suite, en pleine forme.
if(T.assauts-->0)pire=Math.min(pire,base-iaVaut(o.res,o.r,o.prix,1,cout)+iaVaut(iaAssaut(v,{...o.plan,retour:Math.max(0,iaRetour(s,o.r)-o.pas/4-1)}),o.r,o.prix,1,cout))// Il vient chez moi pendant ce temps : un cristal de moins ici, si ce que je laisse ne le retient pas.
if(v.vif&&T.assauts-->0){const moi=s.co[v.id],chez=iaAssaut({voie:o.r.voie},{gardes:o.r.avec,tours:v.biens.tourelles*0.6,postes:iaTroupe(v)-o.veut,pvPoste:PV.garde,pv:Math.max(1,moi.pv-8*(Math.ceil(moi.pv/8)-1)),retour:o.pas/4+o.res.duree+2,belier:o.r.voie===BELIER,energie:o.r.energie})
const t=iaRetourChez(s,v,o.r)
if(t<o.pas/4+o.res.duree+4)pire=Math.min(pire,base-(chez.cristal&&!chez.tombe?26:0))}// Un tiers plus près que moi prend le dernier coup, ou me tombe dessus quand je suis entamé.
const tiers=v.rivaux.some((x)=>x.id!==o.j&&x.debout&&!amis(a,x.id,o.j)&&iaCases(s,o.r.k,x.x,x.y)<5)
if(tiers)pire=Math.min(pire,base-8-(o.res.pertes>=3?8:0))
out.push({...o,note:0.7*base+0.3*pire})}return out.sort((x,y)=>y.note-x.note)}// ----- Niveau 5, dès 2:00 : le coup de grâce -----
// L'usure mange les flammes un PV à la fois, à heure fixe. Arriver quand il n'en reste qu'un, deux ou trois, frapper et
// tenir juste ce qu'il faut : un point d'énergie pour la nuit. Tomber alors ne coûte presque rien (la bourse ne sert plus,
// on revient à neuf), sauf si la nuit est trop proche.
function iaGrace(s,a,v,ch,men){if(s.phase<2||!v.vif||v.f.energie<3)return null
let bon=null
const force=v.voie===BELIER?2:1,allure=v.voie===OMBRE?1.2:1
for(const r of v.rivaux){if(!r.vif||(v.q.banni===r.k&&s.pas<v.q.banniT))continue
const pied=iaPied(s,ch,r.k,men)
if(pied<0||ch.d[pied]>=IA_LOIN)continue
const pas=iaLong(s,a,v,ch,pied),dans=pas*PAS_S/4/allure+MARTEAU.leve,pv=iaUse(s,r,dans)
if(pv<=0||r.ferme>dans||s.pas+dans>s.fin0+IA_REPRISE)continue
const coups=Math.ceil((pv-8*(Math.ceil(pv/8)-1))/force)
if(coups>3)continue// Un mur au bord des dalles se casse sous le tir : sans passage ouvert, le coup de grâce n'arrive presque jamais.
let murs=0
for(let m=pied,i=0;i<6&&m>=0;i++,m=ch.de[m])if(s.cases[m]&&s.cases[m].g<CHOSE.rocher&&!amis(a,v.id,maitre(s.cases[m])))murs+=Math.ceil(s.cases[m].pv/force)
const feu=Math.max(0,men[pied]-iaPostes(s,r.id)*0.25)*(0.6+0.7*(coups+murs))*(v.voie===OMBRE?0.5:1)*(v.f.sac==='brume'?0.3:1)+(r.postes&&r.debout?0.6*coups:0)
const note=40*Math.min(1,v.f.energie/(feu+0.5))-pas*0.25+3*s.prime[r.id]
if(note>22&&(!bon||note>bon.note))bon={plan:'assaut',but:r.k,veut:iaTroupe(v),note}}return bon}const iaRetourChez=(s,v,r)=>(r.debout?iaCases(s,v.maison,r.x,r.y)/4:99)// ----- Niveau 2 et plus : le gain proche -----
// Ce que vaut une pierre ou un éclat dépend de ce qui manque ; dès la phase 2 on ne bâtit plus, ils ne valent rien.
function iaCueille(s,a,v,ch){const fini=s.phase>1||!v.vif,deux=v.niv===2// Tant qu'il manque une mine ou une tourelle, le 4 et le 5 savent que le carton passe avant une lueur de plus.
const court=v.niv>3&&(!v.biens.mines||v.biens.tourelles<MAX.tourelles)?3.5:2
const vp=fini?0:v.pierre<5?court:v.pierre<7?1:0.4
const but=!v.voie?PRIX.voie:v.biens.tourelles?5:2,manque=fini?0:Math.max(0,but-v.eclat)
let bon=null
const voit=(k,vaut,attend)=>{if(vaut<=0||k<0||ch.d[k]>=IA_LOIN||(v.q.banni===k&&s.pas<v.q.banniT))return
const loin=ch.d[k]/IA_Q// Un rival bien plus près l'aura avant moi : le niveau 2 n'y pense pas.
const pris=!deux&&v.rivaux.some((r)=>r.debout&&iaCases(s,k,r.x,r.y)+1.5<loin)
const note=(deux?Math.min(12,6+vaut*0.5)-loin*0.6:vaut*(pris?0.45:1)-loin*0.45)+iaDe(v.q)*0.2
if(!bon||note>bon.note)bon={plan:attend?'source':'cueille',but:k,note}}
for(const t of s.tas){if(t.g==='pierre')voit(t.k,Math.min(t.n,MAX.pierre-v.pierre)*vp)
else if(t.g==='eclat')voit(t.k,fini?0:Math.min(t.n,MAX.eclat-v.eclat)*(manque?8:3))
else if(t.g==='piece')voit(t.k,3)
else if(!v.f.sac)voit(t.k,10)}for(let k=0;k<s.cases.length;k++){const o=s.cases[k]
if(!o)continue
if(o.g===CHOSE.mine&&o.de===v.id&&o.n>1)voit(k,Math.min(o.n,MAX.pierre-v.pierre)*vp)
else if(o.g===CHOSE.rocher&&v.pierre<MAX.pierre)voit(k,ROCHER.pierres*vp+2)
else if(o.g===CHOSE.coffre&&!v.f.sac)voit(k,v.niv>2?30:8)}if(!fini&&v.eclat<MAX.eclat)for(const b of s.sources){if(b.n||b.tremble)voit(b.k,Math.min(Math.max(1,b.n),MAX.eclat-v.eclat)*(manque?9:3),true)
else if(v.niv>2&&manque)voit(b.k,6,true)}return bon}// ----- Niveau 3 et plus : ouvrir une base que son maître a quittée -----
// Une tourelle cassée rend deux cartons et une lueur par étage, une mine tout ce qu'elle garde. Le chemin compte déjà les coups
// de marteau et le tir subi pendant ce temps.
function iaCasse(s,a,v,ch){// Pas avant quinze secondes : à huit, une tourelle voisine touchait au bout de quatre secondes qui venait vider l'usine d'à côté (B19).
if(s.phase>1||s.pas<15*PAS_S||!v.vif||v.f.energie<4)return null
const place=MAX.pierre-v.pierre,vp=v.pierre<5?2:1,ve=v.eclat<MAX.eclat?(v.voie?5:8):0
let bon=null
for(let k=0;k<s.cases.length;k++){const o=s.cases[k]
if(!o||(o.g!==CHOSE.tourelle&&o.g!==CHOSE.mine)||o.de<0||amis(a,v.id,maitre(o))||ch.d[k]>=IA_LOIN||(v.q.banni===k&&s.pas<v.q.banniT))continue
const r=v.rivaux.find((x)=>x.id===o.de)
if(!r||(r.debout&&iaCases(s,k,r.x,r.y)<4))continue
const vaut=o.g===CHOSE.tourelle?Math.min(2,place)*vp+o.niv*ve+5:Math.min(o.n+1,place)*vp
const note=vaut-ch.d[k]/IA_Q*0.45
if(note>0&&(!bon||note>bon.note))bon={plan:'casse',but:k,note}}return bon}// ----- Bâtir -----
// Ce que ferait A si mes pieds étaient en k : la question est posée à `ici`, comme pour le fantôme, position remise
// aussitôt. Une règle de pose recopiée ici finirait par mentir.
function iaIci(s,a,id,k){const f=s.pl[id],x=f.x,y=f.y
f.x=colDe(s,k)+0.5
f.y=ligDe(s,k)+0.5
const r=ici(s,a.players[id],a)
f.x=x
f.y=y
return r}// Où poser la prochaine tourelle : à portée des dalles, donc à deux ou trois cases du cœur.
function iaSite(s,a,v,ch){const q=v.q,m=v.maison,choix=[],pieds=voisines(s,m).filter((k)=>s.decor[k]==='.')
const mien=s.cases.map((o,k)=>(o&&o.de===v.id&&o.g===CHOSE.tourelle?k:-1)).filter((k)=>k>=0)
const proches=v.rivaux.filter((r)=>r.vif).sort((x,y)=>iaEcart(s,m,x.k)-iaEcart(s,m,y.k))
const large=v.niv===1?5:3
for(let l=ligDe(s,m)-large;l<=ligDe(s,m)+large;l++)for(let c=colDe(s,m)-large;c<=colDe(s,m)+large;c++){// Sur les dalles, rien ne se pose : les écarter ici évite de ne proposer qu'elles.
if(!dansGrille(s,c,l)||Math.max(Math.abs(c-colDe(s,m)),Math.abs(l-ligDe(s,m)))<2)continue
const k=l*s.C+c
if(s.cases[k]||s.decor[k]!=='.'||ch.d[k]>=IA_LOIN)continue
const couvre=pieds.filter((p)=>dist2(colDe(s,p),ligDe(s,p),c,l)<=9).length
let note=iaDe(q)*(v.niv===1?20:0.5)
if(v.niv===2)note-=dist2(c,l,colDe(s,m),ligDe(s,m))
if(v.niv===3)note+=couvre-(proches.length?iaEcart(s,k,proches[0].k)*0.5:0)-iaEcart(s,k,m)*0.5// Deux entrées couvertes chacune : la tourelle bat les dalles, et reste assez loin des siennes pour qu'un seul
// Froissement n'en prenne pas deux.
if(v.niv>3){note+=couvre*2-iaEcart(s,k,m)*0.4
for(const t of mien)if(iaEcart(s,k,t)<3)note-=3
for(const r of proches.slice(0,2))note-=iaEcart(s,k,r.k)*0.12}choix.push([note,k])}choix.sort((x,y)=>y[0]-x[0])
for(const c of choix.slice(0,8))if(iaIci(s,a,v.id,c[1]).fait==='mur')return c[1]
return-1}// Où dresser un mur : au bord des dalles, sur le passage du voisin le plus proche, là où mes tourelles tirent pendant qu'il
// cogne. Côte à côte, les murs ferment ; ils nous laissent passer, moi et mes gardes.
function iaRempart(s,a,v,ch){const m=v.maison,c0=colDe(s,m),l0=ligDe(s,m),choix=[]
const proche0=v.rivaux.filter((r)=>r.vif).sort((x,y)=>iaEcart(s,m,x.k)-iaEcart(s,m,y.k))[0]
if(!proche0)return-1
const tours=s.cases.map((o,k)=>(o&&o.de===v.id&&o.g===CHOSE.tourelle?k:-1)).filter((k)=>k>=0)
for(let l=l0-2;l<=l0+2;l++)for(let c=c0-2;c<=c0+2;c++){if(!dansGrille(s,c,l)||Math.max(Math.abs(c-c0),Math.abs(l-l0))<2)continue
const k=l*s.C+c
if(s.cases[k]||s.decor[k]!=='.'||ch.d[k]>=IA_LOIN)continue
choix.push([tours.filter((t)=>dist2(colDe(s,t),ligDe(s,t),c,l)<=9).length+voisines(s,k).filter((n)=>s.decor[n]!=='.'||(s.cases[n]&&s.cases[n].g!==CHOSE.ruine)).length*0.6-iaEcart(s,k,proche0.k)*0.7,k])}choix.sort((x,y)=>y[0]-x[0])
for(const c of choix.slice(0,6))if(iaIci(s,a,v.id,c[1]).fait==='mur')return c[1]
return-1}function iaBatit(s,a,v,ch){if(s.phase>1||!v.vif)return null
const b=v.biens,q=v.q
let bon=null// Le 2 remplit d'abord sa bourse, puis dépense tout d'une traite : la gourmandise lui coûte ses premières tourelles.
if(v.niv===2&&v.pierre<MAX.pierre-1&&q.plan!=='batir')return null
const offre=(k,note)=>{if(k<0||ch.d[k]>=IA_LOIN||(q.banni===k&&s.pas<q.banniT))return
const n=note-ch.d[k]/IA_Q*0.4
if(!bon||n>bon.note)bon={plan:'batir',but:k,note:n}}// Le niveau 1 pose un mur au hasard une fois sur trois, sans rien en faire.
if(v.niv===1&&v.pierre&&b.total<6&&iaDe(q)<0.33){offre(iaSite(s,a,v,ch),12);return bon}for(let k=0;k<s.cases.length;k++){const o=s.cases[k]
if(!o||o.de!==v.id||o.g>CHOSE.mine||o.vole)continue
const plein=o.g===CHOSE.tourelle?PV.tourelle:PV.mur
if(o.pv<plein){if(v.pierre&&v.niv>1)offre(k,o.g===CHOSE.tourelle?11:4)}// Le 2 suit toujours le même ordre : son cercle de murs, ses tourelles, puis seulement les étages.
else if(o.g===CHOSE.tourelle&&o.niv<3&&v.voie&&v.eclat>=PRIX.niveau[o.niv+1]){if(v.niv!==2||b.tourelles>=MAX.tourelles)offre(k,24)}else if(o.g===CHOSE.mur&&b.tourelles<MAX.tourelles&&v.pierre>=PRIX.tourelle&&iaEcart(s,k,v.maison)<5&&(v.niv!==2||b.murs+b.tourelles>4))offre(k,22)}const filon=s.base[v.id].filons[0]
if(!b.mines&&filon>=0&&v.pierre>=PRIX.mine&&s.pas<s.fin0-900)offre(filon,v.niv===2?26:b.tourelles?(v.niv>3?23:18):14)
if(v.niv===2&&b.murs+b.tourelles<5){if(v.pierre)offre(iaSite(s,a,v,ch),16)}else if(b.tourelles<MAX.tourelles&&v.pierre>=PRIX.mur+PRIX.tourelle&&b.murs<3)offre(iaSite(s,a,v,ch),20-2*b.tourelles)
else if(v.niv>2&&b.tourelles>1&&v.pierre>(b.tourelles<MAX.tourelles?5:1)&&b.murs<5&&b.total<MAX.biens-1)offre(iaRempart(s,a,v,ch),12-b.murs)
else if(v.pierre>=MAX.pierre-1&&b.murs<5&&b.total<MAX.biens-2)offre(iaSite(s,a,v,ch),5)
return bon}// Où poser un piège : le 2 autour de son cœur, les 4 et 5 sur la case d'où un assaillant
// entrera sur ses dalles (rien ne se pose sur les dalles mêmes).
function iaPiege(s,a,v,ch){if(v.f.sac||v.pierre<PRIX.piege+1||v.biens.pieges>=MAX.pieges||!v.vif||s.phase>1||v.niv===3)return null
if(v.niv===1&&iaDe(v.q)<0.7)return null
const pris=s.pieges.filter((t)=>t.de===v.id).map((t)=>t.k)
const devant=(k)=>[2*colDe(s,k)-colDe(s,v.maison),2*ligDe(s,k)-ligDe(s,v.maison)]
const cotes=voisines(s,v.maison).map(devant).filter(([c,l])=>dansGrille(s,c,l)).map(([c,l])=>l*s.C+c).filter((k)=>s.decor[k]==='.'&&!s.cases[k]&&!pris.includes(k)&&ch.d[k]<IA_LOIN)
const cible=v.rivaux.filter((r)=>r.vif).sort((x,y)=>iaEcart(s,v.maison,x.k)-iaEcart(s,v.maison,y.k))[0]
if(!cotes.length||!cible)return null
const k=v.niv>3?cotes.sort((x,y)=>iaEcart(s,x,cible.k)-iaEcart(s,y,cible.k))[0]:cotes[Math.floor(iaDe(v.q)*cotes.length)]
if(v.q.banni===k&&s.pas<v.q.banniT)return null
return{plan:'piege',but:k,note:(v.niv>3?13:9)-(v.biens.tourelles?0:8)-ch.d[k]/IA_Q*0.4}}// Le socle voulu : 1 celui où elle passe, 2 le plus proche, 3 Bélier, 4 et 5 la voie qui bat celle d'en face.
const IA_BAT=[0,OMBRE,BELIER,REMPART]                // IA_BAT[v] : la voie qui bat v
function iaVoie(s,v,ch){if(v.voie||!v.vif||v.eclat<PRIX.voie||s.phase>1)return null
if(v.q.prete&&s.pas<IA_HOSTILE)return null                     // un métier ne se change plus : à qui revient de choisir le sien
const soc=s.base[v.id].socles
let choix
if(v.q.prete)choix=REMPART
else if(v.niv<3)choix=1+[0,1,2].sort((x,y)=>ch.d[soc[x]]-ch.d[soc[y]])[0]// Le 3 a son goût, tiré à chaque partie : huit béliers d'office faisaient huit parties pareilles.
else if(v.niv===3)choix=v.q.gout
else{const prises=v.rivaux.filter((r)=>r.voie)// Le 5 attend de voir deux voies, dix secondes au plus après avoir de quoi payer.
if(v.niv===5&&prises.length<Math.min(2,v.rivaux.length)){if(!v.q.mesure)v.q.mesure=s.pas
if(s.pas-v.q.mesure<10*PAS_S&&s.phase===0)return null}const fort=prises.sort((x,y)=>(y.pv+4*y.energie-iaEcart(s,v.maison,y.k))-(x.pv+4*x.energie-iaEcart(s,v.maison,x.k)))[0]
choix=fort?IA_BAT[fort.voie]:v.q.gout                          // personne n'a choisi : rien à contrer, chacune a son goût
}return{plan:'voie',but:soc[choix-1],note:27-ch.d[soc[choix-1]]/IA_Q*0.4}}// ----- Dessein : ce qu'elle va faire. Toutes les offres se comparent sur la même échelle (100 = un cœur entier). -----
function iaDecide(s,q,plan,but,veut){// Le même dessein continue sans rien lâcher : relâcher un instant ferait retomber le marteau déjà levé.
if(q.plan!==plan||(q.but!==but&&plan!=='nuit')){q.depuis=s.pas
q.route=[]
q.geste=''
if(q.plan!==plan)q.signe=PAS_S}q.plan=plan
q.but=but
q.veut=veut||0}function iaBannit(s,q){q.banni=q.but
q.banniT=s.pas+IA_BANNI
q.dessein=s.pas
q.route=[]
q.geste=''}// Une case où flâner, ni trop près ni trop loin : aucune IA ne reste plantée faute d'idée (Z72).
function iaErre(s,v,ch,men){for(let i=0;i<12;i++){const k=Math.floor(iaDe(v.q)*s.cases.length),d=ch.d[k]/IA_Q
if(d>2&&d<9&&!s.cases[k]&&!(men&&men[k]))return k}return v.k}const iaCentre=(s,ch)=>{let bon=-1,mieux=1e9
for(let k=0;k<s.cases.length;k++){const d=dist2(colDe(s,k)+0.5,ligDe(s,k)+0.5,s.C/2,s.R/2)
if(d<mieux&&ch.d[k]<IA_LOIN&&!s.cases[k]){mieux=d;bon=k}}return bon}// Faut-il rentrer ? 1 : elle regarde ailleurs deux fois sur cinq. 2 : au premier coup. 3 : quand cela se voit. 4 et 5 :
// avant le premier coup, dès qu'un rival escorté sera au cœur avant elle.
function iaDanger(s,v,ch){if(!v.vif)return 0
const c=s.co[v.id],intrus=v.rivaux.filter((r)=>r.debout&&iaCases(s,v.maison,r.x,r.y)<4)
const loin=ch.d[iaPied(s,ch,v.maison)]/IA_Q,touche=c.calme<72&&intrus.length>0
if(v.niv<3)return touche&&(v.niv===2||iaDe(v.q)<0.6)?34:0
if(v.niv===3)return touche&&c.pv<c.max*0.85?27:0
if(touche)return loin<9?34:20
const vient=v.rivaux.some((r)=>r.debout&&r.avec&&iaCases(s,v.maison,r.x,r.y)<Math.min(6,loin+1))
return vient&&loin>2?22:0}function iaDessein(s,a,id,T){const q=s.ia[id],niv=IA_NIV[q.actif],v=iaVoit(s,a,id),men=v.niv>2?iaMenaceDe(s,a,id,T):null
q.dessein=s.pas+(v.niv>4&&s.phase>1?40:iaEntre(q,niv.pense))
if(v.k<0)return
const ch=iaChamp(s,a,id,v.k,men,v.pieges)
T.champs--// Le 5 reste au pied d'un cœur qui n'a plus qu'un souffle : une flamme de plus pèse encore dans la nuit.
const dernier=v.niv>4&&q.plan==='assaut'&&!iaNuit(s)&&v.rivaux.some((r)=>r.k===q.but&&r.vif&&iaCases(s,r.k,v.x,v.y)<6)
if(iaNuit(s)||(s.pas>s.fin0+NUIT.debut-100&&v.niv>2&&!dernier)){iaDecide(s,q,'nuit',iaCentre(s,ch));return}const offres=[],ajoute=(o)=>{if(o&&o.but>=0)offres.push(o)}// À la place d'un absent, elle garde, répare et bâtit : perdre ses vies à l'assaut n'est pas à elle de le décider.
const garde=(q.prete||s.pas<q.retenue)&&s.phase<2,voie=!(s.pas<q.retenue&&s.phase<2)
if(v.niv===1){// Elle flâne : un coup permis presque au hasard. Rien n'est comparé, rien n'est compté.
const peur=iaDanger(s,v,ch)
if(peur){iaDecide(s,q,'rentre',v.maison);return}ajoute(iaVoie(s,v,ch));ajoute(iaBatit(s,a,v,ch));ajoute(iaPiege(s,a,v,ch));ajoute(iaCueille(s,a,v,ch))
ajoute({plan:'erre',but:iaErre(s,v,ch,null)})
const o=offres[Math.floor(iaDe(q)*offres.length)]
iaDecide(s,q,o.plan,o.but)
return}const peur=iaDanger(s,v,ch)
if(peur)ajoute({plan:'rentre',but:v.maison,note:peur})// Blessée, elle rentre se refaire : chez soi, l'énergie revient.
if(v.vif&&v.f.energie<=(s.phase>1&&v.niv>2?2:niv.fuit))ajoute({plan:'soin',but:v.maison,note:30})
else if(v.vif&&v.f.energie<ENERGIE&&v.niv>3)ajoute({plan:'soin',but:v.maison,note:4*(ENERGIE-v.f.energie)-ch.d[iaPied(s,ch,v.maison)]/IA_Q*0.5})
if(voie)ajoute(iaVoie(s,v,ch))
ajoute(iaBatit(s,a,v,ch))
ajoute(iaPiege(s,a,v,ch))
ajoute(iaCueille(s,a,v,ch))// Avant iaAttaque : iaPerce récrit la vue du 5 telle qu'elle sera à son arrivée, et l'usure se compterait deux fois.
if(!garde&&v.niv>4)ajoute(iaGrace(s,a,v,ch,men))
if(!garde&&(v.niv>2||s.phase===2)&&s.pas<s.fin0+IA_REPRISE)ajoute(iaAttaque(s,a,v,ch,men,T))
if(!garde&&v.niv>2)ajoute(iaCasse(s,a,v,ch))// Rien à faire en fin de partie : on garde son cœur, on ne se promène pas.
if(v.vif&&s.phase>1&&v.niv>2)ajoute({plan:'rentre',but:v.maison,note:2})// Sans château, le 4 et le 5 se tiennent loin de tous jusqu'à la nuit.
const debout=!v.vif&&v.niv>3?v.rivaux.filter((r)=>r.debout):[]
ajoute({plan:'erre',but:debout.some((r)=>iaCases(s,v.k,r.x,r.y)<6)?iaEcarte(s,v,ch,debout,men):iaErre(s,v,ch,men),note:1})// Tenir un but : un autre doit valoir nettement mieux pour l'en détourner (Z72).
for(const o of offres)if(o.plan===q.plan&&o.but===q.but&&o.plan!=='erre')o.note=o.note*1.25+2
offres.sort((x,y)=>y.note-x.note)
iaDecide(s,q,offres[0].plan,offres[0].but,offres[0].veut)}// L'offre d'assaut de chaque niveau, et son seuil. Personne ne commence ? Le seuil descend ; à 45 s elle y va.
function iaAttaque(s,a,v,ch,men,T){const q=v.q,niv=IA_NIV[v.niv]
if(v.niv===2){// La base la plus proche, sans compter : elle y va quand tout le monde en finit.
const r=v.rivaux.filter((o)=>o.vif&&!o.ferme).sort((x,y)=>iaEcart(s,v.k,x.k)-iaEcart(s,v.k,y.k))[0]
return r&&v.f.energie>2?{plan:'assaut',but:r.k,veut:2,note:14}:null}// Le 4 et le 5 ne partent qu'en pleine forme : on se refait chez soi pour rien, on ne se refait pas là-bas.
// Un rival à terre fait exception : sa base est ouverte cinq secondes, pas une de plus.
const ouvert=v.rivaux.some((r)=>r.vif&&!r.debout&&!r.ferme)
if(v.vif&&v.f.energie<(ouvert?2:v.niv>3?4:3))return null
	/*
		* Sans château, tomber c'est sortir, et la nuit rend toute sa Vie à qui est encore debout. NOTE 2026-12-29 : les niveaux 3 à 5 y partaient
		* sans plus rien compter ; un sur quatre était sorti avant la nuit, autant que le 2, qui n'attaque presque pas.
		*/
const garde=v.niv>3?3:2                                      // la Vie qu'elle veut encore avoir en repartant
if(!v.vif&&v.f.energie<=garde)return null
if(v.vif&&!q.hostile&&v.f.calme>60&&s.pas<IA_PRET*q.style)return null
let liste=iaPerce(s,a,v,ch,men,T)
if(v.niv>3)liste=iaFenetre(s,v,liste,T)
if(v.niv>4)liste=iaReponses(s,a,v,liste,T)
const o=liste[0]
if(!o)return null
if(!v.vif&&(o.res.tombe||v.f.energie-o.res.pertes<garde))return null
const presse=q.hostile?0:Math.max(0,s.pas-IA_PRESSE)/72*0.1// Une base sans tourelle qu'on quitte trop tôt ne sera jamais bâtie : elle s'équipe d'abord (SPEC §30.1).
const nue=v.vif&&s.phase===0&&!v.biens.tourelles?10:0
const seuil=niv.seuil*q.style*Math.max(0,1-presse)+(s.pas>IA_HOSTILE?0:nue)// Tomber après avoir pris la flamme se paie cinq secondes : si le compte y est, le 4 et le 5 l'acceptent.
if(o.res.tombe&&v.vif&&s.phase<2&&!(v.niv>3&&o.res.cristal&&o.note>=seuil))return!q.hostile&&s.pas>IA_HOSTILE?{plan:'assaut',but:o.r.k,veut:o.veut,note:9}:null// La fin approche et plus rien ne se bâtit : le 3 croit qu'un assaut maigre vaut mieux que l'attente ; le 4 et le 5 savent que la nuit rend tout.
if(o.note<(s.phase>1&&v.niv<4?-4:seuil)&&!(!q.hostile&&s.pas>IA_HOSTILE))return null
return{plan:'assaut',but:o.r.k,veut:o.veut,note:Math.max(o.note,!q.hostile&&s.pas>IA_HOSTILE?25:0)}}// ----- Tâche : la route et le geste de ce dessein -----
function iaPresse(q,geste){q.geste=geste
q.tenu=IA_APPUI}// Un rival à portée de marteau : le frapper ou s'en éloigner ? Rend vrai si la tâche est réglée.
function iaDuel(s,v,q){const prets=v.rivaux.filter((r)=>r.pres&&r.debout&&!r.abri&&dist2(v.x,v.y,r.x,r.y)<3.2)
if(!prets.length)return false
const nuit=iaNuit(s),chez0=v.vif&&iaCases(s,v.maison,v.x,v.y)<4,touche=v.f.calme<60
if(v.niv===1&&!touche)return false// Au début chacun s'équipe : croiser un voisin n'est pas une bagarre, sauf s'il frappe ou s'il entre chez moi.
// Personne ne frappe avant dix secondes : à huit, traverser la base d'à côté pour une caisse coûtait déjà un coup (B19).
if(s.phase===0&&!touche&&(!chez0||s.pas<10*PAS_S))return false
const r=prets.sort((x,y)=>(x.energie-y.energie)||dist2(v.x,v.y,x.x,x.y)-dist2(v.x,v.y,y.x,y.y))[0]// On ne court pas après qui s'enfuit : quatre secondes sans rien toucher, et elle retourne à son affaire.
if(!nuit&&v.niv>1&&!touche&&s.pas<q.treve)return false
if(q.geste!=='duel'){q.chasse=s.pas;q.dx=0;q.dy=0}else if(!nuit&&!touche&&s.pas-q.chasse>4*PAS_S){q.treve=s.pas+5*PAS_S;return false}// Devant un cœur ouvert on frappe le cœur : lui seul rapporte, et sa flamme pèse encore la nuit.
// Le 4 et le 5 finissent pourtant qui va tomber.
if(q.plan==='assaut'&&(v.niv<4||r.energie>2)&&!nuit)return false// Le 5 esquive : à énergie égale, l'échange lui revient.
// La nuit, qui tombe le dernier gagne : tant qu'il reste de la place, le 4 et le 5 ne prennent pas l'échange qu'ils perdraient.
const force=v.f.energie+(v.niv>4?1.5:0)+v.avec*0.8+(chez0?v.postes*0.8+v.biens.tourelles:0),sienne=r.energie+r.avec*0.8// Même vitesse pour tous : tourner le dos à qui touche déjà, c'est offrir ses coups. Le 4 et le 5 le savent.
const colle=v.niv>3&&touche&&dist2(v.x,v.y,r.x,r.y)<1.7
if((!nuit||(v.niv>3&&s.clair>IA_LARGE))&&!colle&&v.niv>1&&force<sienne-(v.niv>3?0:1))return false
if(!nuit&&!touche&&!chez0&&v.niv<3)return false
if(!nuit&&!v.vif&&v.niv>2&&!colle&&force<sienne+2)return false
q.geste='duel'
q.proie=r.id
q.route=[]
return true}// Jouer ce qu'elle porte ? `vise` dit où cela tomberait, exactement comme la silhouette que voit un joueur.
function iaSac(s,a,v,q,T){const cle=v.f.sac
if(!cle||q.tenu)return false
if(v.niv===1)return iaDe(q)<0.12
if(cle==='raccourci')return v.vif&&!iaNuit(s)&&iaCases(s,v.maison,v.x,v.y)>6&&(q.plan==='rentre'||q.plan==='soin'||(v.niv>2&&s.co[v.id].calme<36))
const w=vise(s,a,v.id)
if(cle==='brume')return v.niv>2&&q.plan==='assaut'&&iaMenaceDe(s,a,v.id,T)[v.k]>0.6
if(!w.ref)return false// L'encre ôte 2 PV, juste ce qu'a un garde : le 5 la garde pour une troupe serrée, ou pour qui en tombera.
if(v.niv===5&&cle==='encre'){const pris=(o)=>dist2(o.x,o.y,w.x,w.y)<1.44
if(s.ga.filter((g)=>!amis(a,v.id,g.de)&&pris(g)).length<2&&!v.rivaux.some((r)=>r.debout&&r.energie<3&&pris(r)))return false}// Le 5 garde de quoi se battre pour la dernière mêlée.
return!(v.niv===5&&(cle==='encre'||cle==='colle')&&s.pas>s.fin0-700&&!iaNuit(s))}// Le coin du clair le plus loin de tous : la nuit, on y laisse les autres s'user.
function iaEcarte(s,v,ch,debout,men){let bon=-1,mieux=-1e9
for(let k=0;k<s.cases.length;k++){if(ch.d[k]>=IA_LOIN||(men&&men[k])||!balClair(s,colDe(s,k)+0.5,ligDe(s,k)+0.5))continue
const n=Math.min(6,...debout.map((r)=>iaCases(s,k,r.x,r.y)))-ch.d[k]/IA_Q*0.4
if(n>mieux){mieux=n;bon=k}}return bon}function iaNuitTache(s,a,v,q,ch){const c=iaCentre(s,ch),marge=v.niv>2?(s.clair>0.35?1.2:0.3):0
const dx=Math.sign(v.x-s.C/2)*marge,dy=Math.sign(v.y-s.R/2)*marge// Le 1 et le 2 ne lisent pas le terrain qui se ferme : ils ne rentrent au clair qu'une fois mordus, comme aux tours. NOTE 2026-12-29 : le 2 y
// rentrait aussi bien que le 3, et la nuit seule fait les places : ils se valaient à quatre (51 %, mesures/ia-3.md).
const mordu=v.niv>2||v.f.calme<44
if(mordu&&!balClair(s,v.x+dx,v.y+dy)&&v.k!==c){q.route=iaChemin(ch,c);q.geste='';return}if(iaDuel(s,v,q))return// Leur maître est encore à l'abri, ou plus loin que ses gardes : le 4 et le 5 n'attendent pas, ils ôtent ses gardes un à un.
if(v.niv>3){const g=s.ga.filter((x)=>!amis(a,v.id,x.de)&&dist2(x.x,x.y,v.x,v.y)<2.6).sort((x,y)=>x.pv-y.pv||dist2(x.x,x.y,v.x,v.y)-dist2(y.x,y.y,v.x,v.y))[0]
if(g){q.route=[];q.geste='garde';q.proie=g.n;return}}// Le 5 attend le choc en ordre serré : en marche, ses gardes traînent en file derrière lui et il arriverait seul.
if(v.niv>4&&v.avec&&s.clair>0.2&&v.rivaux.some((r)=>r.debout&&dist2(v.x,v.y,r.x,r.y)<20)){q.route=[];q.geste='reste';return}const debout=v.rivaux.filter((r)=>r.debout)
const loin=(r)=>iaCases(s,v.k,r.x,r.y)
const aux=debout.some((r)=>debout.some((o)=>o.id!==r.id&&dist2(r.x,r.y,o.x,o.y)<2.3))// Deux rivaux aux prises : le 4 et le 5 les laissent s'user, tant que le noir ne pousse pas.
if(v.niv>3&&aux&&s.clair>0.3){q.route=iaChemin(ch,c);q.geste='';return}if(v.niv===1){q.route=iaChemin(ch,iaErre(s,v,ch,null));q.geste='';return}// Le 3 va au plus faible des proches, le 4 et le 5 au plus faible tout court, et seulement s'ils ont le dessus.
const note=v.niv>3?(r)=>r.energie*1.5+r.avec+loin(r)*0.4:v.niv===3?(r)=>r.energie*0.8+loin(r):loin
const r=debout.sort((x,y)=>note(x)-note(y))[0]
if(v.niv>3&&r&&debout.length>1&&s.clair>IA_LARGE&&v.f.energie+v.avec*0.8<=r.energie+r.avec*0.8){const k=iaEcarte(s,v,ch,debout)
if(k===v.k){q.route=[];q.geste='reste';return}if(k>=0){q.route=iaChemin(ch,k);q.geste='';return}}q.geste=''
q.route=iaChemin(ch,r?caseDe(s,r.x,r.y):c)}function iaTache(s,a,id,T){const q=s.ia[id],v=iaVoit(s,a,id),p=a.players[id]
q.tache=s.pas+iaEntre(q,IA_NIV[q.actif].agir)
if(v.k<0||q.tenu)return
if(iaSac(s,a,v,q,T)){iaPresse(q,'B');return}if(q.plan!=='nuit'&&iaDuel(s,v,q)){q.dessein=Math.min(q.dessein,s.pas+40);return}if(q.geste==='duel'||q.geste==='garde'){q.geste='';q.dessein=s.pas;if(q.plan!=='nuit')return}// Une route encore bonne ne se recalcule pas à chaque regard : seul le voisinage se relit au rythme d'« agir ».
if(q.route.length&&s.pas<q.frais)return
q.frais=s.pas+(q.plan==='nuit'?12:30)
const men=v.niv>2?iaMenaceDe(s,a,id,T):null
const ch=iaChamp(s,a,id,v.k,men,v.pieges)
T.champs--
if(q.plan==='nuit'){iaNuitTache(s,a,v,q,ch);return}const va=(k)=>{q.geste='';q.route=iaChemin(ch,k);if(!q.route.length&&v.k!==k)iaBannit(s,q)}
const fini=()=>{q.geste='';q.dessein=s.pas}
if(q.plan==='assaut'){iaMene(s,a,v,q,ch,men,va,fini,p);return}if(q.plan==='rentre'||q.plan==='soin'){const pied=iaPied(s,ch,v.maison)// Un rival au pied du cœur : on va le chercher de l'autre côté, on ne l'attend pas.
const intrus=v.rivaux.filter((r)=>r.pres&&r.debout&&!r.abri&&iaCases(s,v.maison,r.x,r.y)<3.5)
if(intrus.length&&v.f.energie>(q.plan==='soin'?2:1)){va(caseDe(s,intrus[0].x,intrus[0].y))
if(!q.route.length||dist2(v.x,v.y,intrus[0].x,intrus[0].y)<2.3){q.route=[];q.geste='duel';q.proie=intrus[0].id}return}if(iaCases(s,v.maison,v.x,v.y)>1.6&&v.k!==pied){va(pied);return}q.route=[]// De retour avec toute sa troupe : le 4 et le 5 la rendent à la base.
if(v.niv>3&&v.avec&&s.phase<2&&!v.postes&&ici(s,p,a).fait==='gardes'){iaPresse(q,'A');return}q.geste='reste'
const calme=!v.rivaux.some((r)=>r.debout&&iaCases(s,v.maison,r.x,r.y)<5)
if(q.plan==='soin'?v.f.energie>=ENERGIE-(v.niv<4?1:0):calme&&(v.niv>2||s.pas-q.depuis>180))fini()
return}if(v.k!==q.but){// La chose visée a disparu : on ne court pas après un vide.
if((q.plan==='cueille'&&!s.cases[q.but]&&!s.tas.some((t)=>t.k===q.but))||(q.plan==='casse'&&!s.cases[q.but])){fini();return}if(q.plan==='casse'&&v.f.energie<2){iaBannit(s,q);return}va(q.but)
return}q.route=[]
if(q.plan==='batir'){const r=ici(s,p,a)
if(r.fait&&r.fait!=='gardes'){iaPresse(q,'A');q.dessein=q.tache;return}iaBannit(s,q)}else if(q.plan==='piege'){iaPresse(q,'B')
q.banni=q.but
q.banniT=s.pas+IA_BANNI
q.dessein=q.tache}else if(q.plan==='voie'&&!v.voie&&v.eclat>=PRIX.voie)q.geste='reste'
else if(q.plan==='source'&&v.eclat<MAX.eclat&&(s.pas-q.depuis<330||s.sources.some((b)=>b.k===v.k&&b.n)))q.geste='reste'
else fini()}// Le 4 et le 5 comptent l'échange en cours : ils restent si le cristal tombe avant eux, partent tant qu'ils peuvent
// encore sortir vivants, et finissent leurs coups s'il est trop tard pour partir.
function iaLache(v,r,feu){const mien=PAS_S/MARTEAU.cycle*(v.voie===BELIER?2:1)+(r.postes&&r.debout?0:v.avec*PAS_S/GARDE.cadence)
const recu=feu*(v.avec?0.5:1)+(r.debout&&r.pres?0.7:0)
return r.entame/mien>v.f.energie/Math.max(0.05,recu)&&v.f.energie>recu*1.2}// Mener l'assaut : prendre ses gardes, aller au pied du cœur, pousser contre lui, et savoir repartir.
function iaMene(s,a,v,q,ch,men,va,fini,p){const r=v.rivaux.find((x)=>x.k===q.but),niv=IA_NIV[v.niv]
if(!r||!r.vif){fini();return}if(iaCases(s,r.k,v.x,v.y)<4)q.hostile=1
if(r.ferme&&iaCases(s,r.k,v.x,v.y)<3){// Le cristal est pris. On n'attend pas huit secondes devant un cœur fermé, sauf le 5 quand personne ne rentre.
if(v.niv<5||v.avec<4||!r.debout||iaRetour(s,r)<4||(men&&men[v.k]>0.5)){iaBannit(s,q);return}}const pied=iaPied(s,ch,r.k,men)
const grace=s.phase>1&&v.niv>2
if(v.vif&&!grace&&(v.niv>3&&iaCases(s,r.k,v.x,v.y)<3?iaLache(v,r,men[v.k]):v.f.energie<=niv.fuit&&!(r.entame<=2&&v.k===pied))){iaBannit(s,q);q.but=v.maison;q.plan='soin';q.dessein=s.pas+60;return}if(!v.vif&&v.niv>2&&v.f.energie<=(v.niv>3?3:2)){iaBannit(s,q);return}const veut=Math.min(q.veut,v.avec+v.postes)
if(v.vif&&v.avec!==veut&&(v.avec<veut||v.niv>3)&&iaCases(s,v.maison,v.x,v.y)<6){const mien=iaPied(s,ch,v.maison)
if(iaCases(s,v.maison,v.x,v.y)>1.6&&v.k!==mien){va(mien);return}if(ici(s,p,a).fait==='gardes'){iaPresse(q,'A');return}}if(v.k!==pied){va(pied);return}q.route=[]
if(s.phase===0){q.geste='reste';return}                     // les volets s'ouvrent à 0:40 : elle attend au pied
q.geste='pousse'
q.dx=Math.sign(colDe(s,r.k)-colDe(s,v.k))
q.dy=Math.sign(ligDe(s,r.k)-ligDe(s,v.k))}// ----- Le pas : qui réfléchit, qui avance -----
// Elle prend la place telle qu'elle est : base, voie et bourse d'un absent restent les siennes. En cours de partie,
// dix secondes de retenue : ni voie ni assaut, l'ami qui revient retrouve ce qu'il avait.
function iaPrend(s,a,id,niveau){const q=iaFiche(id)
q.actif=niveau
q.prete=a.players[id].bot?0:1
q.graine=Math.floor(a.rand()*4294967296)
q.style=[0.9,1,1.1][Math.floor(iaDe(q)*3)]
q.gout=1+Math.floor(iaDe(q)*3)
q.dessein=s.pas+1+Math.floor(iaDe(q)*29)
q.tache=q.dessein+1
q.retenue=s.pas>PAS_S?s.pas+a.realSeconds(10):0
s.ia[id]=q}// Entre deux tâches : avancer sur la route, relâcher le bouton, remarquer qu'on n'avance plus.
function iaSuit(s,a,id){const q=s.ia[id],f=s.pl[id],k=caseDe(s,f.x,f.y),voir=IA_NIV[q.actif].voir
if(q.tenu){q.tenu--;if(!q.tenu)q.geste=''}if(q.signe)q.signe--
if(q.route.length&&Math.abs(colDe(s,q.route[0])+0.5-f.x)<0.2&&Math.abs(ligDe(s,q.route[0])+0.5-f.y)<0.2)q.route.shift()
if(f.lev>0&&f.cible[0]==='c')q.hostile=1// Son cœur touché, une phase qui s'ouvre : elle y repense après le temps de voir, jamais avant.
if(s.co[id].calme<2||s.pas===T_ASSAUT||s.pas===s.fin0||s.pas===s.fin0+NUIT.debut){const t=s.pas+iaEntre(q,voir)
if(q.dessein>t)q.dessein=t}if(q.geste==='duel'&&((!q.dx&&!q.dy)||s.pas%IA_SUIVI[q.actif]===0))[q.dx,q.dy]=iaFonce(s,a,id)||[0,0]
if(k!==q.ou){q.ou=k;q.fixe=0}else if(!f.lev&&!f.rep&&!f.arret&&!q.tenu&&q.geste!=='reste')q.fixe++// Deux corps se gênent dans un passage : un pas de côté, avant de renoncer à son but.
if(q.fixe===IA_COTE&&q.route.length){const l=voisines(s,k).filter((m)=>m!==q.route[0]&&s.decor[m]==='.'&&!s.cases[m])
if(l.length)q.route.unshift(l[Math.floor(iaDe(q)*l.length)])}if(q.fixe>IA_FIGE){q.fixe=0;iaBannit(s,q)}}function iaPense(s,a){const n=s.pl.length,T={menace:{},champs:IA_PAS.champs,desseins:IA_PAS.desseins,assauts:IA_PAS.assauts},dus=[]
for(let i=0;i<n;i++){const p=a.players[i],q=s.ia[i],f=s.pl[i]
if(!p.level){if(q.actif)s.ia[i]=iaFiche(i);continue}         // l'humain a repris la main
if(q.actif!==p.level)iaPrend(s,a,i,p.level)
if(s.tours){iamPrepare(s,a,p);continue}if(s.ensemble){iamAventure(s,a,p);continue}const m=s.ia[i]
if(f.sorti)continue// Tombée, elle ne pense à rien : au retour, un dessein neuf, après le temps de voir.
// Un assaut fini par une chute a eu lieu : sans cela, l'échéance des 45 s l'y renverrait toute la partie, seule et sans gardes.
if(!f.enJeu){if(m.plan==='assaut')m.hostile=1;m.route=[];m.geste='';m.tenu=0;m.plan='';m.fixe=0;m.dessein=s.pas+IA_NIV[m.actif].agir[0];m.tache=m.dessein+1;continue}iaRegarde(s,a,i)
iaSuit(s,a,i)
const t=Math.min(m.dessein,m.tache)
if(t<=s.pas)dus.push([t,(i+s.pas)%n,i])}// Les échéances les plus anciennes d'abord, puis un tour qui avance d'une place par pas : aucune place n'est servie
// toujours la première.
dus.sort((x,y)=>x[0]-y[0]||x[1]-y[1])
for(const[,,i]of dus){if(T.champs<1)break
const m=s.ia[i]
if(m.dessein<=s.pas){if(T.desseins>0&&!m.tenu){T.desseins--;iaDessein(s,a,i,T);m.tache=s.pas}}else iaTache(s,a,i,T)}}// Vers où pousser pour toucher ce rival ; null s'il n'est plus là.
function iaFonce(s,a,id){const q=s.ia[id],f=s.pl[id],r=s.pl[q.proie]
if(!r||!r.enJeu||r.abri||amis(a,id,q.proie))return null
const dx=r.x-f.x,dy=r.y-f.y
const large=Math.abs(dx)>=Math.abs(dy),k=caseDe(s,f.x+(large?Math.sign(dx)*0.5:0),f.y+(large?0:Math.sign(dy)*0.5))// Un obstacle entre les deux : passer par l'autre axe, sinon chacun pousse son mur sans jamais toucher.
return large===(k>=0&&passe(s,a,id,k))?[Math.sign(dx),0]:[0,Math.sign(dy)]}// ----- La main : ce que rendrait la manette. Elle lit, elle n'écrit rien (A7). -----
function iaVers(f,x,y){const dx=x-f.x,dy=y-f.y,ax=Math.abs(dx),ay=Math.abs(dy)// D'abord se remettre dans l'axe : un corps décalé accrocherait l'angle d'un mur voisin.
if(ax>ay?ay>0.14:ax<=0.14)return[0,ay<0.02?0:Math.sign(dy)]
return[Math.sign(dx),0]}// Le pas de côté du 5, et du 4 quand il ne frappe pas : un marteau levé sur lui se voit une demi-seconde, et celui qui frappe ne corrige plus son élan sur
// la fin. Il sort en travers, ce qui n'annule pas son propre coup, puis revient pendant que l'autre souffle. S'il touche
// nettement avant, il touche d'abord ; coup pour coup, il n'accepte l'échange qu'avec plus d'énergie.
function iaEsquive(s,a,f,r,id){if(!r.lev||r.cible!=='j'+id||r.lev>IA_ELAN||(f.lev>0&&f.lev<=r.lev&&(r.lev-f.lev>3||f.energie>r.energie)))return null
let bon=null,mieux=0
for(const[dx,dy]of IA_CARDINAUX){const x=f.x+dx*0.7,y=f.y+dy*0.7,k=caseDe(s,x,y)// Où il sera lui-même en finissant son geste : droit devant, tout au plus.
const n=dist2(x,y,r.x+r.fx*0.3,r.y+r.fy*0.3)+(dx*r.fx+dy*r.fy?0:0.5)
if(n>mieux&&k>=0&&passe(s,a,id,k)&&(!iaNuit(s)||balClair(s,x,y))){mieux=n;bon=[dx,dy]}}return bon}function iaMain(s,p,a){const q=s.ia[p.id],f=s.pl[p.id],out={x:0,y:0,a:false,b:false}
if(!q||!q.actif||!f.enJeu)return out
if(q.main)return q.main
if(q.tenu){out.a=q.geste==='A';out.b=q.geste==='B';return out}let d=[0,0]
if(q.geste==='duel'){const r=s.pl[q.proie]
if(!r||!r.enJeu||r.abri||amis(a,p.id,q.proie))return out
d=IA_SUIVI[q.actif]>1?[q.dx,q.dy]:iaFonce(s,a,p.id)// À cheval sur deux rangées, un coin suffit à bloquer les deux : se remettre un instant au milieu de sa case.
if(q.fixe>18&&(s.pas>>3)%2)d=iaVers(f,...centre(s,q.ou))// Personne ne suit un pas de côté dans le dernier quart de seconde de son geste : les autres finissent leur élan.
// Le 4 n'esquive que les mains libres ; le 5, même son coup levé.
const cote=q.actif===5||(q.actif===4&&!f.lev)?iaEsquive(s,a,f,r,p.id):null
if(cote||q.actif===5)d=cote||d
else if(f.lev>0&&f.lev<=Math.min(IA_ELAN+3,IA_NIV[q.actif].agir[0]))d=[f.fx,f.fy]}else if(q.geste==='garde'){const g=s.ga.find((x)=>x.n===q.proie),c=g&&[g.x-f.x,g.y-f.y]
if(c)d=Math.abs(c[0])>=Math.abs(c[1])?[Math.sign(c[0]),0]:[0,Math.sign(c[1])]}else if(q.geste==='pousse')d=[q.dx,q.dy]
else if(q.route.length&&q.geste!=='reste')d=iaVers(f,...centre(s,q.route[0]))
out.x=d[0]
out.y=d[1]
return out}// 72-ia-modes.js : les IA des tours et de l'aventure (CONTRAT §7). La battle est au module 70, dont on reprend les cartes, le
// hasard propre à chacune et les délais. Même porte que nous partout : une direction, A et B, jamais une règle appelée d'ici.
// Techniques réservées, comme en battle : le 1 joue au hasard d'un coup permis, le 2 prend ce qui rapporte tout de suite, le 3
// compte ce que cela coûte, le 4 lit ce qui vient, le 5 lit aussi ce que font les autres.
// ==================== L'aventure : des tâches communes ====================
// Entre alliés tout se dit : une IA sait où vont les autres IA, et voit où se tiennent les personnes. Au plus autant de monde à
// la même tâche : deux sur un Terne ou une porte, trois sur un boss, une seule main partout ailleurs.
const IAM_MONDE={terne:2,boss:3,porte:2}
const IAM_AGIR=8                                                   // pas : plus vite, elle changerait d'avis à chaque case
const IAM_BLOQUE=75                                                // pas sur la même case avant de renoncer
const iamEcart=(s,k,x,y)=>Math.abs(colDe(s,k)+0.5-x)+Math.abs(ligDe(s,k)+0.5-y)
const iamBoss=(t)=>NIV_MENACE[t.g]===undefined
const iamCalme=(s)=>s.av.etat!=='vague'// Combien d'autres sont déjà à cette tâche, à r cases près : une IA par son but, une personne par ses pieds.
function iamDeja(s,a,id,plans,x,y,r){let n=0
for(const p of a.players){const f=s.pl[p.id],q=s.ia[p.id]
if(p.id===id||!f.enJeu)continue
if(p.level>0){if(plans.includes(q.plan)&&q.but>=0&&iamEcart(s,q.but,x,y)<=r)n++}else if(Math.abs(f.x-x)+Math.abs(f.y-y)<=r)n++}return n}// Les routes de la vague qui vient ou qui court : [cases] par porte ouverte, celle du boss comprise. Le ciel des Plumets ne se
// lit sur la carte de la vague qu'à partir du niveau 4.
function iamRoutes(s,niv,plus){const N=nivDe(s),v=Math.min(Math.max(0,s.av.vague)+(plus||0),N.vagues.length-1),V=N.vagues[v]
const l=nivPortes(s,v).map((i)=>nivCases(nivTracer(s,i)))
if(V.boss&&N.boss&&N.boss.tracer)l.push(nivCases(N.boss.tracer))
if(niv>4&&N.boss&&N.boss.retour)l.push(nivCases(N.boss.retour))
if(niv>3&&V.P){const[bx,by]=nivCoeur(s)
for(const i of nivPortes(s,v)){const[x,y]=centre(s,nivK(N.portes[i].k)),n=Math.ceil(Math.hypot(bx-x,by-y)),vol=[]
for(let t=0;t<=n;t++)vol.push(caseDe(s,x+(bx-x)*t/n,y+(by-y)*t/n))
l.push(vol.filter((k)=>k>=0))}}return l}// Où poser une tourelle : le plus de route sous son tir. Le 1 pose près du cœur sans compter, le 2 au bord du chemin, le 3 cherche
// les coudes ; le 4 et le 5 comptent moins ce qu'une autre tourelle couvre déjà, et le 5 laisse ainsi chaque porte à quelqu'un.
function iamSite(s,a,v){const q=v.q,r=garPortee(v.voie,1),[hx,hy]=nivCoeur(s),routes=iamRoutes(s,v.niv),choix=[]
const poids=Array(s.cases.length).fill(0),tours=s.cases.map((o,k)=>(o&&o.g===CHOSE.tourelle?k:-1)).filter((k)=>k>=0)
for(const route of routes)for(const k of route)poids[k]+=1// Les portes se voient d'avance : dès le 3, une tourelle sert aussi les vagues d'après, pour moitié.
if(v.niv>2)for(let w=1;w<nivDe(s).vagues.length;w++)if(s.av.vague+w<nivDe(s).vagues.length)for(const route of iamRoutes(s,3,w))for(const k of route)poids[k]+=0.5// Qui atteint le cœur s'y arrête : les cases d'à côté comptent autant qu'un long bout de route.
for(const k of dalles(s,s.base[0].k))if(poids[k])poids[k]+=v.niv>2?5:2
const chemin=poids.map((p,k)=>(p?k:-1)).filter((k)=>k>=0)
if(v.niv>3)for(const k of chemin){const[x,y]=centre(s,k)
let n=0
for(const t of tours)if(dist2(...centre(s,t),x,y)<=r*r)n++
poids[k]/=1+n*(v.niv>4?0.8:0.4)}for(let k=0;k<s.cases.length;k++){if(s.cases[k]||s.decor[k]!=='.'||v.ch.d[k]>=IA_LOIN||(poids[k]&&v.niv>1))continue
const[x,y]=centre(s,k),loin=Math.abs(x-hx)+Math.abs(y-hy)
if(v.niv===1&&loin>6)continue
let vu=0
for(const c of chemin)if(dist2(colDe(s,c)+0.5,ligDe(s,c)+0.5,x,y)<=r*r)vu+=poids[c]
if(!vu)continue
const pas=v.ch.d[k]/IA_Q
let note=v.niv===1?iaDe(q)*20:v.niv===2?Math.min(vu,4)-pas*0.2+iaDe(q):vu-pas*0.12-loin*0.08// Un Éteignoir endort toutes celles qu'il approche : le 4 et le 5 ne les serrent pas.
if(v.niv>3)for(const t of tours)if(iaEcart(s,k,t)<3)note-=1
if(iamDeja(s,a,v.id,['batir'],x,y,1))note-=4
choix.push([note,k])}choix.sort((x,y)=>y[0]-x[0]||x[1]-y[1])
for(const[,k]of choix.slice(0,6))if(iaIci(s,a,v.id,k).fait==='mur'||v.pierre<PRIX.mur)return k
return-1}// Bâtir, faire grandir, réparer. `route` : les cases où passeront les Ternes ; un mur posé là les retient, il ne devient pas tourelle.
function iamBatit(s,a,v,offre){const b=v.biens,N=nivDe(s),calme=iamCalme(s),derniere=s.av.vague>=N.vagues.length-1,route=[]
for(const l of iamRoutes(s,3))route.push(...l)
for(let k=0;k<s.cases.length;k++){const o=s.cases[k]
if(!o||o.g>CHOSE.mine)continue
const[x,y]=centre(s,k),mien=o.de===v.id
if(o.pv<BAT_PV[o.g]){// Le 1 oublie de réparer ; le 2 ne soigne que les siennes ; dès le 3, tout ce qui est à nous.
if(v.niv<2||(v.niv===2&&!mien)||!v.pierre||iamDeja(s,a,v.id,['repare'],x,y,0.5))continue
offre('repare',k,(o.g===CHOSE.tourelle?14:6)+(BAT_PV[o.g]-o.pv)+(calme?3:0))}else if(!mien)continue
else if(o.g===CHOSE.tourelle&&o.niv<3&&v.voie&&v.eclat>=PRIX.niveau[o.niv+1])offre('batir',k,26)
else if(o.g===CHOSE.mur&&b.tourelles<AV.tourelles[s.pl.length]&&v.pierre>=PRIX.tourelle&&!route.includes(k))offre('batir',k,24)}const co=s.co[0]
if(v.niv>2&&s.av.etat==='accalmie'&&co.pv<co.max&&v.pierre>=AV.rendre&&(s.av.rendu||0)<AV.renduMax)offre('rendre',iaPied(s,v.ch,s.base[0].k),23)// Le 5 garde de quoi répondre à la dernière vague ; les autres dépensent tout ce qu'ils ont.
const garde=v.niv>4&&!derniere&&b.tourelles>1?3:0// Le 1 s'arrête à la moitié des tourelles : avec toutes, son équipe allait aussi loin et aussi vite que celle du 5 (Z36).
if(b.tourelles<AV.tourelles[s.pl.length]*(v.niv===1?0.5:1)&&v.pierre>=PRIX.mur+PRIX.tourelle+garde)offre('batir',iamSite(s,a,v),v.niv===1?14:21)
if(calme&&v.niv>1&&!derniere&&!b.mines&&v.pierre>=PRIX.mine+(b.tourelles?0:5)){for(const f of N.filons)if(!s.cases[nivK(f)]&&!iamDeja(s,a,v.id,['batir'],f[0]+0.5,f[1]+0.5,0.5))offre('batir',nivK(f),13)}if(v.niv<2)return// Un mur sous le tir retient ce qui passe : la case de la route que le plus de tourelles couvrent, hors des dalles.
// Un boss écrase chaque mur en deux secondes : dès le 4, on lui en remet devant les pas tant que dure sa marche.
const boss=v.niv>3&&!nivDort(s)&&s.te.find((t)=>t.pv>0&&BOS[t.g]&&!t.coeur&&t.i>=0&&t.g!=='lune'),devant=boss?iamDevant(s,boss):route
if(b.murs<(v.niv<3?1:AV.murs[s.pl.length])&&b.tourelles&&v.pierre>=PRIX.mur)offre('batir',iamRetient(s,a,v,devant),boss?27:v.niv<3?12:19-b.murs*2)
if(!v.f.sac&&b.pieges<MAX.pieges&&v.pierre>=PRIX.piege+2&&b.tourelles)offre('piege',iamRetient(s,a,v,route),9)}// La route qui lui reste.
function iamDevant(s,t){const B=nivDe(s).boss,l=(t.porte&&B.tracer2?B.tracer2:B.tracer).slice(t.i+1)
return nivCases([[Math.floor(t.x),Math.floor(t.y)]].concat(l)).slice(2)}function iamRetient(s,a,v,route){const tours=s.cases.map((o,k)=>(o&&o.g===CHOSE.tourelle?centre(s,k):null)).filter(Boolean),non=dalles(s,s.base[0].k)
let bon=-1,mieux=0
for(const k of route){if(s.cases[k]||k===s.base[0].k||non.includes(k)||s.pieges.some((t)=>t.k===k)||v.ch.d[k]>=IA_LOIN)continue
const[x,y]=centre(s,k),n=tours.filter((t)=>dist2(t[0],t[1],x,y)<=9).length-v.ch.d[k]/IA_Q*0.05
if(n>mieux&&!iamDeja(s,a,v.id,['batir','piege'],x,y,0.5)){mieux=n;bon=k}}return bon}// Ramasser. Dès le 3, elle laisse à une personne ce qu'elle atteindra avant elle : personne ne se fait souffler une lueur.
function iamCueille(s,a,v,offre){const place=AV.bourse-v.pierre,calme=iamCalme(s)
const autre=(x,y,d)=>v.niv>2&&s.pl.some((f,j)=>j!==v.id&&f.enJeu&&!a.players[j].level&&Math.abs(f.x-x)+Math.abs(f.y-y)+1<d)
for(const t of s.tas){const[x,y]=centre(s,t.k),d=v.ch.d[t.k]/IA_Q
if(v.niv===1&&d>6)continue
if(iamDeja(s,a,v.id,['cueille'],x,y,0.5)||autre(x,y,d))continue
if(t.g==='pierre')offre('cueille',t.k,place>0?5+Math.min(t.n,place)*1.5:0)
else if(t.g==='eclat')offre('cueille',t.k,v.eclat<MAX.eclat?(calme?24:15)+(v.niv>2&&v.eclat<3?4:0):0)
else if(t.g==='piece')offre('cueille',t.k,6)
else if(!v.f.sac)offre('cueille',t.k,14)}for(let k=0;k<s.cases.length;k++){const o=s.cases[k]
if(!o)continue
const[x,y]=centre(s,k)
if(iamDeja(s,a,v.id,['cueille'],x,y,0.5))continue
if(o.g===CHOSE.coffre&&!v.f.sac&&v.niv>1)offre('cueille',k,17)
else if(o.g===CHOSE.rocher&&calme&&v.niv>1&&place>1)offre('cueille',k,v.pierre<5?13:7)
else if(o.g===CHOSE.mine&&o.de===v.id&&o.n>1&&place>1)offre('cueille',k,6+o.n*2)}}// Servir : collé à une tourelle, elle tire deux fois plus vite. Une main par tourelle, là où il y a de quoi tirer.
function iamSert(s,a,v,offre){const gens=s.te.filter((t)=>t.pv>0&&trnVoit(s,t.x,t.y))
for(let k=0;k<s.cases.length;k++){const o=s.cases[k]
if(!o||o.g!==CHOSE.tourelle||nivDort(s))continue// Une tourelle qui n'atteint personne ne mérite pas de main : dès le 3, elle mesure son tir au juste.
const[x,y]=centre(s,k),r=portee(s,o)+(v.niv>2?0:1),n=gens.filter((t)=>dist2(t.x,t.y,x,y)<=r*r).length
if(!n||iamDeja(s,a,v.id,['sert'],x,y,1.2))continue
offre('sert',k,v.niv===1?8:13+Math.min(3,n)*1.5+(v.niv>2?o.niv*2:0)+(gens.some(iamBoss)&&v.niv===3?4:0))}}// Frapper. Un Terne près du cœur presse plus qu'un Terne près de moi. Deux au plus sur le même, trois sur un boss.
const iamSurLui=(s,a,id,t)=>{let n=0
for(const p of a.players){const f=s.pl[p.id],q=s.ia[p.id]
if(p.id===id||!f.enJeu)continue
if(p.level>0?q.plan==='frappe'&&q.proie===t.n:dist2(f.x,f.y,t.x,t.y)<2.3)n++}return n}// Le 1 se trompe de côté une vague sur trois : il bâtit ou se promène pendant qu'on se bat ailleurs. Jamais tous ensemble.
const iamPerdue=(s,id)=>(s.av.vague+s.av.niveau+id)%3===0
function iamCombat(s,a,v,offre){const[hx,hy]=nivCoeur(s)
for(const t of s.te){if(t.pv<=0||t.etat==='sous'||t.garde>0||!trnVoit(s,t.x,t.y))continue
if(v.niv===1&&t.n%2&&!iamBoss(t))continue              // et il n'en voit qu'un sur deux
const k=caseDe(s,t.x,t.y),d=Math.abs(t.x-v.x)+Math.abs(t.y-v.y),dh=Math.hypot(t.x-hx,t.y-hy),boss=iamBoss(t)
if(k<0||(v.niv===1&&d>7)||iamSurLui(s,a,v.id,t)>=(boss?IAM_MONDE.boss:IAM_MONDE.terne))continue// La porte compte aussi : un de plus là où ils sont déjà deux laisse l'autre file sans personne.
if(v.niv>3&&!boss&&iamDeja(s,a,v.id,['frappe'],t.x,t.y,2)>=IAM_MONDE.porte)continue
let note=11+Math.max(0,8-dh)*(v.niv>2?1.3:0.6)-d*0.7// Terrier ouvert ou bouche endormie : c'est là qu'un boss perd le plus, encore faut-il l'avoir vu.
// Elle frappe deux fois plus vite que ne tire une tourelle servie : dès le 4, un boss se bat à la main.
if(boss)note+=v.niv<4?3:t.ouvert>=0||t.mode==='dort'?15:12
if(t.coeur&&v.niv>2)note+=20// Il frappe déjà le cœur : tout le reste attend.
if(dh<2&&v.niv>2)note+=9
if(t.g==='C'&&v.niv>2)note+=t.sac?9:3// De face, la porte du Pavois ne sent rien : le 3 le laisse aux tourelles, le 4 en fait le tour.
if(t.g==='V'&&t.bouclier>0&&v.niv<4)note-=v.niv===3?9:2
if(t.g==='E'&&v.niv>3)note+=7
if(t.g==='O'&&v.niv>4)note+=8
if(t.g==='P'&&v.niv>3)note+=2
if(v.niv>2&&v.f.energie<2)note-=12
offre('frappe',k,note,t.n)}}// Ce que le lieu demande : rallumer, tenir le phare, voter, porter le bloc.
function iamLieu(s,a,v,offre){const N=nivDe(s),m=s.av.meca
if(!m||v.niv<2)return
if(!N.veille)for(const l of m.lanternes){if(l.t<0||l.t>NIV_BRULE-NIV_ALLUME||iamDeja(s,a,v.id,['lampe'],...centre(s,l.k),1))continue
if(l.t<240)offre('lampe',iamAcote(s,v.ch,l.k),l.t?11:v.niv>2?19:13)}if(N.phare&&v.niv>3&&!iamCalme(s)&&!iamDeja(s,a,v.id,['phare'],N.phare.borne[0]+0.5,N.phare.borne[1]+0.5,1))offre('phare',nivK(N.phare.borne),16)
const bornes=N.ponts?N.ponts.map((p)=>p.borne):N.etendards?N.etendards.bornes:null
if(bornes&&s.av.etat==='accalmie')offre('vote',iamVote(s,a,v,N,bornes),15)
if(N.bloc&&s.av.bloc&&v.niv>2){// Le 3 vient aider qui porte déjà ; le 4 et le 5 commencent d'eux-mêmes, au calme.
const b=s.av.bloc,k=caseDe(s,b.x,b.y),aide=iamDeja(s,a,v.id,['bloc'],b.x,b.y,1.6)
if(aide<2&&(aide||(v.niv>3&&iamCalme(s))))offre('bloc',k,aide?18:14)}}// Elle suit les personnes ; sans elles, le 4 et le 5 coupent la route que leurs tourelles couvrent le moins.
function iamVote(s,a,v,N,bornes){const gens=bornes.map((b)=>a.players.filter((p)=>!p.level&&s.pl[p.id].enJeu&&dist2(s.pl[p.id].x,s.pl[p.id].y,b[0]+0.5,b[1]+0.5)<=1.44).length)
const plus=Math.max(...gens)
if(plus)return nivK(bornes[gens.indexOf(plus)])
if(v.niv<4||!N.ponts)return-1
const tours=s.cases.map((o,k)=>(o&&o.g===CHOSE.tourelle?centre(s,k):null)).filter(Boolean)
const vu=N.portes.map((p)=>nivCases(p.tracer).filter((k)=>tours.some((t)=>dist2(...centre(s,k),t[0],t[1])<=9)).length)
return nivK(bornes[vu.indexOf(Math.min(...vu))])}// La case libre la plus proche d'elle parmi celles qui touchent k, k comprise.
function iamAcote(s,ch,k){let bon=-1
for(const m of[k,...voisines(s,k)])if(ch.d[m]<IA_LOIN&&!(s.cases[m]&&s.cases[m].g>CHOSE.mine)&&(bon<0||ch.d[m]<ch.d[bon]))bon=m
return bon}// Une voie gratuite à refaire à chaque niveau : le 1 et le 2 prennent le socle voisin, les autres celle qui manque à l'équipe.
function iamVoie(s,a,v,offre){if(v.voie||s.av.niveau<2||(v.niv===1&&iaDe(v.q)<0.5))return
const soc=s.base[0].socles,pris=(n)=>a.players.filter((p)=>s.voie[p.id]===n||(s.ia[p.id].plan==='voie'&&p.id!==v.id&&s.ia[p.id].but===soc[n-1])).length
const note=v.niv<3?(n)=>v.ch.d[soc[n-1]]:(n)=>pris(n)*1000+v.ch.d[soc[n-1]]
const n=[1,2,3].sort((x,y)=>note(x)-note(y))[0]
if(s.av.etat==='prepare')offre('voie',soc[n-1],30)}// ----- Choisir, puis faire -----
function iamVue(s,a,id){const f=s.pl[id],q=s.ia[id],k=caseDe(s,f.x,f.y)
return{id,f,q,niv:q.actif,x:f.x,y:f.y,k,pierre:s.bourse[id].pierre,eclat:s.bourse[id].eclat,voie:s.voie[id],biens:biens(s,id),ch:iaChamp(s,a,id,k,null,null)}}function iamDessein(s,a,id){const v=iamVue(s,a,id),q=v.q,offres=[],ch=v.ch,calme=iamCalme(s),coeur=s.base[0].k
q.dessein=s.pas+iaEntre(q,IA_NIV[v.niv].pense)
if(v.k<0)return
const offre=(plan,but,note,proie)=>{if(but<0||!(note>0)||ch.d[but]>=IA_LOIN||(q.banni===but&&s.pas<q.banniT))return
offres.push({plan,but,proie:proie===undefined?-1:proie,note:plan==='frappe'?note:note-ch.d[but]/IA_Q*0.4})}
iamVoie(s,a,v,offre)
iamBatit(s,a,v,offre)
iamCueille(s,a,v,offre)
iamLieu(s,a,v,offre)
if(!calme&&!(v.niv===1&&iamPerdue(s,id))){iamSert(s,a,v,offre);iamCombat(s,a,v,offre)}// Chez soi l'énergie revient ; tombée, elle ne sert plus personne pendant trois secondes.
if(v.niv>2&&v.f.energie<(calme?ENERGIE:2))offre('soin',iaPied(s,ch,coeur),calme?6:17)// Un boss se bat à plusieurs : le 4 et le 5 viennent avec leurs gardes, laissés au cœur le reste du temps.
const boss=s.te.some((t)=>t.pv>0&&iamBoss(t)),la=avec(s,id)
if(v.niv>3&&s.faits[id].poses&&(boss?postes(s,id)&&!la:la&&!postes(s,id)))offre('troupe',iaPied(s,ch,coeur),boss?20:10)
offre(v.niv>1?'veille':'erre',v.niv>1?iamAcote(s,ch,dalles(s,coeur)[(id*3)%dalles(s,coeur).length]):iamErre(s,v),2)
if(!offres.length){iamPrend(s,q,{plan:'erre',but:v.k,proie:-1});return}for(const o of offres)if(o.plan===q.plan&&o.but===q.but&&o.proie===q.proie&&o.plan!=='erre')o.note=o.note*1.2+2
offres.sort((x,y)=>y.note-x.note)// Le 1 ne compare rien : ce qui passe devant elle, sinon un coup permis au hasard. Cela aide déjà.
const vus=v.niv===1?offres.filter((o)=>o.plan==='frappe'):[]
iamPrend(s,q,v.niv>1?offres[0]:vus.length&&iaDe(q)<0.6?vus[0]:offres[Math.floor(iaDe(q)*offres.length)])}function iamPrend(s,q,o){iaDecide(s,q,o.plan,o.but,0)
q.proie=o.proie}function iamErre(s,v){const[hx,hy]=nivCoeur(s)
for(let i=0;i<12;i++){const k=Math.floor(iaDe(v.q)*s.cases.length)
if(!s.cases[k]&&v.ch.d[k]<IA_LOIN&&iamEcart(s,k,hx,hy)<7)return k}return v.k}// Sortir d'un cercle annoncé : la case la plus proche hors de tous. Elle le voit avec le retard de son niveau ; le 1 y reste.
const iamSous=(s,x,y)=>s.zones.some((z)=>z.de<0&&z.g!=='coffre'&&z.t>0&&dist2(z.x,z.y,x,y)<=(z.r+0.3)*(z.r+0.3)&&!(z.creux&&dist2(z.x,z.y,x,y)<z.creux*z.creux*0.8))
function iamFuit(s,v){if(v.niv<2||!iamSous(s,v.x,v.y))return false
let bon=-1
for(let k=0;k<s.cases.length;k++)if(v.ch.d[k]<IA_LOIN&&(bon<0||v.ch.d[k]<v.ch.d[bon])&&!iamSous(s,...centre(s,k)))bon=k
if(bon<0)return false
v.q.geste=''
v.q.route=iaChemin(v.ch,bon)
return true}function iamSac(s,a,v){const cle=v.f.sac
if(!cle||(iamCalme(s)&&cle!=='cle'))return false
if(v.niv===1)return iaDe(v.q)<0.1
if(cle==='raccourci'){const[hx,hy]=nivCoeur(s)
return v.niv>2&&Math.hypot(v.x-hx,v.y-hy)>7&&s.te.some((t)=>t.pv>0&&dist2(t.x,t.y,hx,hy)<6)}const w=vise(s,a,v.id)
if(!w.ref||cle==='cle'||v.niv<4)return!!w.ref// Un cercle qui n'en prend qu'un est gaspillé : le 4 et le 5 attendent la file, ou un gros.
const pris=s.te.filter((t)=>t.pv>0&&dist2(t.x,t.y,w.x,w.y)<=w.r*w.r)
return pris.length>1||pris.some((t)=>NIV_MENACE[t.g]!==1)}const iamFini=(s,q)=>{q.geste='';q.dessein=s.pas}// Aller à la case voulue, puis le geste de la tâche. Une chose qui a disparu n'est plus un but (Z72).
function iamTache(s,a,id){const v=iamVue(s,a,id),q=v.q,p=a.players[id]
q.tache=s.pas+Math.max(IAM_AGIR,iaEntre(q,IA_NIV[v.niv].agir))
if(v.k<0||q.tenu||iamFuit(s,v))return
if(iamSac(s,a,v)){iaPresse(q,'B');return}if(q.plan==='frappe'){iamChasse(s,v,q);return}if(q.plan==='sert'&&!(s.cases[q.but]&&s.cases[q.but].g===CHOSE.tourelle)){iamFini(s,q);return}// Un Terne au bras pendant qu'elle fait autre chose : dès le 2, elle répond d'abord.
const colle=v.niv>1&&q.plan!=='sert'&&s.te.find((t)=>t.pv>0&&t.etat!=='sous'&&dist2(t.x,t.y,v.x,v.y)<0.8)
if(colle&&v.f.energie>1&&!(colle.g==='V'&&colle.bouclier>0)&&iamSurLui(s,a,id,colle)<(iamBoss(colle)?IAM_MONDE.boss:IAM_MONDE.terne)){q.plan='frappe';q.proie=colle.n;q.but=v.k;q.geste='duel';q.route=[];return}if(q.plan==='bloc'){iamPorte(s,v,q);return}const la=q.plan==='sert'?iamEcart(s,q.but,v.x,v.y)<1.15:v.k===q.but
if(!la){if(q.plan==='cueille'&&!s.cases[q.but]&&!s.tas.some((t)=>t.k===q.but)){iamFini(s,q);return}q.geste=''
q.route=iaChemin(v.ch,q.plan==='sert'?iamAcote(s,v.ch,q.but):q.but)
if(!q.route.length)iaBannit(s,q)
return}q.route=[]
q.geste='reste'
if(q.plan==='batir'||q.plan==='repare'||q.plan==='rendre'||q.plan==='troupe'){const r=ici(s,p,a),veut=q.plan==='troupe'?'gardes':q.plan==='rendre'?'rendre':q.plan==='repare'?'reparer':r.fait
if(r.fait&&r.fait===veut&&!(q.plan==='batir'&&r.fait==='gardes')){iaPresse(q,'A');q.dessein=q.tache}else iaBannit(s,q)}else if(q.plan==='piege'){iaPresse(q,'B');q.dessein=q.tache}else if(q.plan==='phare')iamVise(s,q)
else if(q.plan==='voie'?v.voie:q.plan==='cueille'||q.plan==='erre')iamFini(s,q)
else if(q.plan==='vote'&&s.av.etat!=='accalmie')iamFini(s,q)
else if(q.plan==='lampe'&&!s.av.meca.lanternes.some((l)=>l.t>=0&&l.t<=NIV_BRULE-NIV_ALLUME&&iamEcart(s,l.k,v.x,v.y)<1.7))iamFini(s,q)}// Le bloc avance tout seul vers le cœur dès qu'on est contre lui : il suffit de marcher avec.
function iamPorte(s,v,q){const b=s.av.bloc
if(!b){iamFini(s,q);return}q.but=caseDe(s,b.x,b.y)
const la=dist2(b.x,b.y,v.x,v.y)<0.6
q.geste=la?'reste':''
q.route=la?[]:iaChemin(v.ch,q.but)}function iamChasse(s,v,q){const t=s.te.find((x)=>x.n===q.proie)
if(!t||t.pv<=0||t.etat==='sous'||!trnVoit(s,t.x,t.y)){iamFini(s,q);return}// De dos seulement : le 4 et le 5 visent la case derrière la porte, puis poussent.
const dos=t.g==='V'&&t.bouclier>0&&v.niv>3,face=(v.x-t.x)*t.fx+(v.y-t.y)*t.fy
if(Math.hypot(t.x-v.x,t.y-v.y)<1+(t.r||CORPS)&&!(dos&&face>-0.3)){q.geste='duel';q.route=[];return}let k=caseDe(s,t.x,t.y)
if(dos){const m=caseDe(s,t.x-t.fx*1.1,t.y-t.fy*1.1);if(m>=0&&v.ch.d[m]<IA_LOIN)k=m}q.geste=v.k===k?'duel':''
q.but=k
q.route=iaChemin(v.ch,k)
if(!q.route.length&&v.k!==k)iaBannit(s,q)}// Le phare suit qui pousse à sa borne : une poussée brève vers le Terne le plus avancé suffit, et ses pieds ne bougent pas.
function iamVise(s,q){const F=nivDe(s).phare,[hx,hy]=nivCoeur(s),t=s.te.filter((x)=>x.pv>0&&x.etat!=='sous').sort((x,y)=>dist2(x.x,x.y,hx,hy)-dist2(y.x,y.y,hx,hy))[0]
if(!t)return
const[dx,dy]=franche(t.x-F.pied[0]-0.5,t.y-F.pied[1]-0.5)
q.dx=dx
q.dy=dy}// Ce que fait la main à ce pas, quand le module 70 ne sait pas le dire : pousser vers un Terne, tourner le phare.
function iamDirige(s,a,id,q,f){q.main=null
if(q.tenu)return
if(q.geste==='duel'){const t=s.te.find((x)=>x.n===q.proie&&x.pv>0)
if(!t||t.etat==='sous'){q.geste='';q.tache=s.pas;return}const[x,y]=franche(t.x-f.x,t.y-f.y)                     // il arrête qui fonce sur lui : pousser suffit
q.main={x,y,a:false,b:false}}else if(q.plan==='lampe'&&q.geste==='reste'){// La lanterne n'écoute que de tout près : du pied de sa case, il manque un demi-pas.
const l=s.av.meca.lanternes.map((x)=>centre(s,x.k)).find(([x,y])=>dist2(x,y,f.x,f.y)<3.2)
const[dx,dy]=l&&dist2(l[0],l[1],f.x,f.y)>0.9?franche(l[0]-f.x,l[1]-f.y):[0,0]
if(dx||dy)q.main={x:dx,y:dy,a:false,b:false}}else if(q.plan==='phare'&&q.geste==='reste'&&(q.dx!==f.fx||q.dy!==f.fy))q.main={x:q.dx,y:q.dy,a:false,b:false}}// Une IA par pas au plus réfléchit, chacune à son tour : huit ne pèsent pas plus qu'une.
function iamAventure(s,a,p){const id=p.id,q=s.ia[id],f=s.pl[id]
if(!f.enJeu||!s.av||!s.av.meca){q.main=null;q.route=[];q.geste='';q.tenu=0;q.plan='';q.fixe=0;q.dessein=s.pas+6;return}const k=caseDe(s,f.x,f.y)
if(q.tenu){q.tenu--;if(!q.tenu)q.geste=''}if(q.signe)q.signe--
if(q.route.length&&Math.abs(colDe(s,q.route[0])+0.5-f.x)<0.2&&Math.abs(ligDe(s,q.route[0])+0.5-f.y)<0.2)q.route.shift()
if(k!==q.ou){q.ou=k;q.fixe=0}else if(!f.lev&&!f.rep&&!f.arret&&!q.tenu&&q.geste!=='reste')q.fixe++
if(q.fixe>IAM_BLOQUE){q.fixe=0;iaBannit(s,q)}if(s.pas%s.pl.length===id){if(q.dessein<=s.pas&&!q.tenu){iamDessein(s,a,id);q.tache=s.pas}else if(q.tache<=s.pas)iamTache(s,a,id)}iamDirige(s,a,id,q,f)}// ==================== Les tours : un plan de trois temps ====================
// Un temps : marcher de `pas` cases au plus, puis un geste. Le plan se cherche au faisceau : à chaque temps on garde les
// IAM_FAISCEAU meilleurs débuts, chacun ne donne que ses IAM_SUITES meilleures suites. 24 + 24 × 6 + 40 × 4 + 40 × 2 : 400 plans au plus.
const IAM_FAISCEAU=40,IAM_SUITES=[24,6,4,2]
const IAM_OUBLI=[0,0.55,0.3,0.12,0,0]                         // part de ce qu'elle voit et n'envisage pas
const IAM_PV=2.8,IAM_CHUTE=14                                   // ce que coûte un point d'énergie, et tomber
const IAM_VUES=32                                                  // offres pesées par tour
const IAM_LOIN=0.45                                                // ce que vaut encore un but qu'on n'atteindra qu'au tour suivant
const IAM_RESTE=7,IAM_A=5,IAM_B=6                            // gestes ; 0 : aucun, 1 à 4 : pousser vers IA_CARDINAUX[g − 1]
// Pas à pas, sans rien casser : { d, de, l } en cases, l dans l'ordre où elles s'atteignent.
function iamMarche(s,libre,k0){const n=libre.length,d=Array(n).fill(IA_LOIN),de=Array(n).fill(-1),l=[k0],C=s.C
d[k0]=0
for(let i=0;i<l.length;i++){const k=l[i],c=k%C
for(let t=0;t<4;t++){const m=t===0?(c+1<C?k+1:-1):t===1?k+C:t===2?(c?k-1:-1):k-C
if(m<0||m>=n||!libre[m]||d[m]<IA_LOIN)continue
d[m]=d[k]+1
de[m]=k
l.push(m)}}return{d,de}}// Où son fantôme peut passer sans rien casser, pièges connus évités dès le 3.
function iamLibre(s,a,id,niv){const n=s.cases.length,libre=Array(n)
for(let k=0;k<n;k++){const o=s.cases[k]
libre[k]=s.decor[k]==='.'&&(!o||o.g===CHOSE.ruine||(o.g<=CHOSE.mine&&amis(a,id,maitre(o))))}s.base.forEach((b,j)=>{if(vif(s,j)&&!amis(a,id,j))libre[b.k]=false})
if(niv>2)for(const t of s.pieges)if(!amis(a,id,t.de)&&iaPiegeVu(s,t))libre[t.k]=false
return libre}// Où sera un rival à la fin du temps t, d'après ce que son fantôme montre : ce qui n'est pas fermé, ou caché, laisse son corps où il va.
function iamFantome(s,j,t){const P=s.tt.plans[j],vus=tpsVu(s,j)
if(!P||!P.touche)return caseDe(s,s.pl[j].x,s.pl[j].y)
return t<vus?tpsFin(s,j,t):vus<TT.temps&&P.t<=t?P.k:vus?tpsFin(s,j,vus-1):P.k}// Ce qu'elle sait en ouvrant son tour. Les bourses des autres et les pièges qu'elle n'a pas vus n'y sont pas (N9).
function iamLit(s,a,id,k0,t0){const f=s.pl[id],q=s.ia[id],niv=q.actif,libre=iamLibre(s,a,id,niv),maison=s.base[id].k,tour=s.tt.tour
const rivaux=s.pl.map((p,j)=>({id:j,vif:vif(s,j),k:s.base[j].k,ou:caseDe(s,p.x,p.y),fin:niv>3&&p.enJeu?iamFantome(s,j,TT.temps-1):caseDe(s,p.x,p.y),la:p.enJeu,pv:s.co[j].pv,voie:s.voie[j]})).filter((r)=>!amis(a,id,r.id))
return{id,f,q,niv,k0,t0,libre,base:iamMarche(s,libre,k0),clair:tour>=s.fin0+2?iamClair(s,tour-s.fin0-3):null,maison,tour,rivaux,pas:tpsPas(s,a,id),vif:vif(s,id),pierre:s.bourse[id].pierre,eclat:s.bourse[id].eclat,voie:s.voie[id],deja:s.tt.plans[id].l[t0].l.length,biens:biens(s,id),avec:avec(s,id),postes:postes(s,id),reste:s.fin0-tour,champs:{},offres:[],danger:iamDangers(s,a,id,niv,k0,tpsPas(s,a,id)*TT.temps)}}// Ce qui frappera dans chaque case : les tourelles au temps 2, un point ; les gardes postés au temps 3, un point chacun.
function iamDangers(s,a,id,niv,k0,loin){if(niv<3)return[null,null,null]
const n=s.cases.length,tir=Array(n).fill(0),garde=Array(n).fill(0),m=s.base[id].k,mc=colDe(s,m),ml=ligDe(s,m),abri=vif(s,id)?CHEZ_SOI*CHEZ_SOI:0
const marque=(T,k,r,n)=>{if(iaEcart(s,k,k0)>loin+r*2)return                       // hors de ce qu'un tour peut atteindre
const c0=colDe(s,k),l0=ligDe(s,k),R=Math.floor(r)
for(let l=Math.max(0,l0-R);l<=Math.min(s.R-1,l0+R);l++)for(let c=Math.max(0,c0-R);c<=Math.min(s.C-1,c0+R);c++){if((c-c0)*(c-c0)+(l-l0)*(l-l0)<=r*r&&(c-mc)*(c-mc)+(l-ml)*(l-ml)>=abri)T[l*s.C+c]=Math.max(n,T[l*s.C+c])}}
for(let k=0;k<n;k++){const o=s.cases[k];if(o&&o.g===CHOSE.tourelle&&!o.eveil&&!amis(a,id,maitre(o)))marque(tir,k,portee(s,o),1)}s.base.forEach((b,j)=>{if(!amis(a,id,j)&&vif(s,j)&&postes(s,j))marque(garde,b.k,CHEZ_SOI,postes(s,j))})
return[null,tir,garde]}
/*
	* Tout ce qui vaut un temps : { k (d'où), g (geste), cle (la chose), vals (ce que vaut chaque coup de plus), prix [[pierres, éclats]] par coup, le dernier répété,
	* t (le seul temps où cela existe, ou −1), troupe (mes gardes y frappent aussi, au temps 3) }.
	*/
function iamOffres(s,a,v){const l=v.offres,q=v.q,oubli=IAM_OUBLI[v.niv]
const offre=(k,g,cle,vals,prix,t,troupe)=>{if(k>=0&&v.libre[k]&&vals.length&&v.base.d[k]<IA_LOIN)l.push({k,g,cle,vals,prix:prix||[[0,0]],t:t===undefined?-1:t,troupe:!!troupe,moi:g===IAM_A||g===IAM_RESTE||cle==='maison',vers:null,loin:0,rang:0})}// Frapper une case : depuis les deux voisines les plus proches d'elle ; les quatre pour un cœur, où l'on choisit son côté.
const cogne=(c,cle,vals,t,troupe)=>{if(oubli&&iaDe(q)<oubli)return
const pieds=IA_CARDINAUX.map(([dx,dy],i)=>[dansGrille(s,colDe(s,c)-dx,ligDe(s,c)-dy)?c-dx-dy*s.C:-1,i+1]).filter(([k])=>k>=0&&v.base.d[k]<IA_LOIN)
if(cle[0]!=='c')pieds.sort((x,y)=>v.base.d[x[0]]-v.base.d[y[0]])
for(const[k,g]of pieds.slice(0,cle[0]==='c'?4:2))offre(k,g,cle,vals,null,t,troupe)}
const pose=(k,g,cle,vals,prix)=>{if(!oubli||iaDe(q)>=oubli)offre(k,g,cle,vals,prix)}
const fini=s.phase>1||!v.vif,place=MAX.pierre-v.pierre,carton=fini?0:v.pierre<5?1.5:0.8,force=v.voie===BELIER?2:1
const besoin=fini?0:v.eclat<2?8:4
const coups=(pv,chaque,fin)=>Array.from({length:Math.max(1,Math.ceil(pv/force))},(x,i)=>chaque*force+(i+1>=Math.ceil(pv/force)?fin:0))
for(const r of v.rivaux){if(!r.vif||s.co[r.id].ferme>0)continue// Un seul cristal par cœur et par tour ; pendant qu'on se prépare, quatre points au plus et jamais le dernier.
const sol=(Math.ceil(r.pv/PV.cristal)-1)*PV.cristal,ouvert=s.phase?r.pv-sol:Math.min(TT.phase0,r.pv-Math.max(1,sol))// Le 5 lit que son maître s'en va : le coup vaut plus à une porte que personne ne viendra fermer.
const seul=v.niv>4&&r.la&&iaEcart(s,r.fin,r.k)>v.pas*2?4:3
if(ouvert>0)cogne(r.k,'c'+r.id,coups(ouvert,seul,ouvert<r.pv-sol?0:sol?(v.niv>3?16:11):30),undefined,true)}s.cases.forEach((o,k)=>{if(!o||o.g===CHOSE.ruine)return
const nous=o.de>=0&&amis(a,v.id,maitre(o)),mien=nous&&o.de===v.id
if(o.g===CHOSE.rocher){if(place>0)cogne(k,'k'+k,[fini?0.5:Math.min(place,ROCHER.pierres)*carton+1])}else if(o.g===CHOSE.coffre){if(!v.f.sac&&(v.niv<4||s.phase<2))cogne(k,'k'+k,[2,2,6].slice(-o.pv))}else if(!nous)cogne(k,'k'+k,o.g===CHOSE.tourelle?coups(o.pv,1.6,4+o.niv):o.g===CHOSE.mine?coups(o.pv,1.2,4):coups(o.pv,0.8,0.5),undefined,true)
else if(v.niv>1&&o.pv<BAT_PV[o.g]&&!fini)pose(k,IAM_A,'r'+k,[(o.g===CHOSE.tourelle?2:1)*(BAT_PV[o.g]-o.pv)],[[PRIX.reparer,0]])
else if(mien&&o.g===CHOSE.tourelle&&o.niv<3&&v.voie&&!fini)pose(k,IAM_A,'n'+k,[10],[[0,PRIX.niveau[o.niv+1]]])
else if(mien&&o.g===CHOSE.mur&&v.biens.tourelles<MAX.tourelles&&!fini)pose(k,IAM_A,'m'+k,[9],[[PRIX.tourelle,0]])
else if(mien&&o.g===CHOSE.mine&&o.n>0&&place>0)offre(k,0,'v'+k,[Math.min(place,o.n)*carton])})
for(const t of s.tas){if(t.g==='pierre'){if(place>0)offre(t.k,0,'t'+t.k+t.g,[Math.min(place,t.n)*carton])}else if(t.g==='eclat'){if(v.eclat<MAX.eclat)offre(t.k,0,'t'+t.k+t.g,[t.n*besoin])}else if(t.g==='piece')offre(t.k,0,'t'+t.k+t.g,[2])
else if(!v.f.sac)offre(t.k,0,'t'+t.k+t.g,[6])}if(!fini&&v.eclat<MAX.eclat)for(const b of s.sources)if(b.n>0)offre(b.k,0,'s'+b.k,[Math.min(b.n,MAX.eclat-v.eclat)*besoin])
for(const g of s.ga)if(g.pv>0&&!g.avec&&!amis(a,v.id,g.de)&&v.niv>2)cogne(caseDe(s,g.x,g.y),'g'+g.n,[0.8,2].slice(-g.pv))// Un rival se frappe là où est son corps. Le 3 espère qu'il y reste ; le 4 et le 5 lisent à quel temps son fantôme l'emmène.
// La nuit, un point ôté à un seul de sept rivaux ne fait gagner presque rien : le 4 et le 5 s'exposent d'autant moins qu'il y a foule.
const foule=v.niv>3?Math.min(1,1.6/Math.max(1,v.rivaux.filter((r)=>r.la).length)):1
if(v.niv>2)for(const r of v.rivaux){if(!r.la||s.pl[r.id].abri>0)continue
const pv=s.pl[r.id].energie,chezMoi=v.niv>3&&v.vif&&iaEcart(s,r.ou,v.maison)<=CHEZ_SOI// Un coup, puis ceux que ses gardes ajoutent au troisième temps ; le dernier fait tomber.
const vals=Array.from({length:Math.max(1,pv)},(x,i)=>(i+1>=pv?(r.vif?7:16*foule):r.vif?1.8:(4-pv*0.2)*foule)+(chezMoi?2:0))
if(v.niv===3)cogne(r.ou,'j'+r.id,vals,undefined,true)
else for(let t=0;t<TT.temps;t++)if(iamFantome(s,r.id,t)===r.ou)cogne(r.ou,'j'+r.id,vals,t,true)}if(!fini)iamChezSoi(s,a,v,pose,offre)
for(const o of iamSorts(s,a,v))if(!oubli||iaDe(q)>=oubli){offre(o.k,IAM_B,'sort',[Math.max(...o.vers)]);if(l.length&&l[l.length-1].k===o.k&&l[l.length-1].g===IAM_B)l[l.length-1].vers=o.vers}// Rentrer est un choix comme un autre : c'est ce que le tour laisse derrière lui qui en fait le prix.
if(v.vif&&v.niv>2)offre(voisines(s,v.maison).filter((k)=>v.libre[k]).sort((x,y)=>v.base.d[x]-v.base.d[y])[0],0,'maison',[0.2])// La nuit : le 1 et le 2 attendent qu'elle les touche, les autres sont au clair avant.
const clair=v.clair
if(clair&&(v.niv>2||v.tour>=s.fin0+3)&&!clair[v.k0]){let k=-1
clair.forEach((x,i)=>{if(x&&v.base.d[i]<IA_LOIN&&(k<0||v.base.d[i]<v.base.d[k]))k=i})
offre(k,0,'clair',[v.niv<3?12:1])}// NOTE 2026-12-28 : la dernière case claire est au milieu, et une seule IA peut la tenir. Dès le 3, elle y va avant qu'il ne reste qu'elle :
// arrivée un tour trop tard, elle tombait avec tous les autres, à la même place.
if(clair&&v.niv>2&&v.k0!==tpsMilieu(s))offre(tpsMilieu(s),0,'milieu',[3])}
/*
	* Son sort, au temps où il sert. Lancé à ce tour, il tombe au tour suivant, au même temps : ce qui ne bouge pas (bâti, gardes postés, qui
	* tient la dernière case claire) le prend, un corps qui marche presque jamais. Le 1 et le 2 le lancent dès qu'il touche quelque chose, le 3 compte tout ce qui
	* est dessous, le 4 et le 5 ne comptent que ce qui y sera encore. NOTE 2026-12-29 : aucune IA n'en lançait aux tours, et dépensait trois actions par coffre pour rien.
	* Rend { k, vers } : ce que vaut le lancer de cette case, selon le côté où l'on regarde en y arrivant (IA_CARDINAUX).
	*/
const IAM_SORT=6,IAM_FUIT=0.3                                   // ce qu'en attend qui ne compte pas ; part d'un corps qui y sera encore
function iamSorts(s,a,v){const cle=s.tt.plans[v.id].sac<0?v.f.sac:'',A=ATO[cle],out=[],bati=cle==='cle'||cle==='froisse'||cle==='brume'// Tout ce qui est bâti disparaît à la fin du deuxième des derniers tours.
if(!cle||(bati&&v.reste<-1))return out
const portee1=v.pas*TT.temps,compte=v.niv>2,lit=v.niv>3,noue=(k)=>lit&&k!==tpsMilieu(s)?IAM_FUIT:1
const cases=v.base.d.map((d,k)=>k).filter((k)=>v.base.d[k]<=portee1)
if(cle==='raccourci'){// Rentrer d'un coup vaut la marche épargnée ; le 4 et le 5 le gardent pour repartir d'un château qu'ils viennent de frapper, ou blessés.
if(!v.vif||s.phase>1)return out
for(const k of cases){const loin=iaEcart(s,k,v.maison)
if(loin<=v.pas*2)continue
const vaut=!compte?IAM_SORT/2:Math.min(5,loin*0.35)+(lit&&v.f.energie<4?3:0)-(lit&&v.f.energie>4&&s.phase?2:0)
if(vaut>0)out.push({k,vers:[vaut,vaut,vaut,vaut]})}}else{const proies=cle==='cle'?atoSerrures(s,a,v.id):atoProies(s,a,v.id,ATO_VISE[cle]),tard=v.reste<1?0.4:1
const un=([ref,x,y])=>{const k=caseDe(s,x,y),o=ref[0]==='k'?s.cases[k]:null
if(cle==='encre'){if(ref[0]==='j'){const j=+ref.slice(1),r=s.pl[j];return r.abri>0?0:(r.energie<=ATO_COUP?(vif(s,j)?7:12):3.6)*noue(k)}const g=s.ga.find((m)=>'g'+m.n===ref)
return(g.pv<=ATO_COUP?2:1)*(g.avec?noue(k):1)}// Ralenti quand le terrain se ferme, on reste dans le noir.
if(cle==='colle')return s.voie[+ref.slice(1)]===OMBRE?0:v.reste<0?4:2.5
if(cle==='cle')return(3+1.5*o.niv)*tard
if(cle==='froisse')return(Math.min(ATO_COUP,o.pv)*(o.g===CHOSE.tourelle?1.6:o.g===CHOSE.mine?1.2:0.7)+(o.pv>ATO_COUP?0:o.g===CHOSE.tourelle?4+o.niv:o.g===CHOSE.mine?4:0.5))*tard
return 0}
const pese=proies.map((p)=>{if(!compte)return IAM_SORT// Une brume ne sert que là où l'on va frapper : un château ouvert, sous des tourelles, à portée du tour prochain.
if(cle==='brume')return v.rivaux.some((r)=>r.vif&&dist2(...centre(s,r.k),p[1],p[2])<=12)&&s.phase?1.5+1.8*proies.filter((x)=>dist2(x[1],x[2],p[1],p[2])<=A.r*A.r).length:0
if(cle==='cle')return un(p)
return proies.reduce((n,x)=>n+(dist2(x[1],x[2],p[1],p[2])<=A.r*A.r+1e-6?un(x):0),0)})
for(const k of cases){const[x,y]=centre(s,k),vers=IA_CARDINAUX.map(([fx,fy])=>{const p=atoPlusPres(proies,{x,y,fx,fy},A.loin,cle!=='cle')
return p?pese[proies.indexOf(p)]:0})
if(Math.max(...vers)>1)out.push({k,vers})}}const note=(o)=>Math.max(...o.vers)-v.base.d[o.k]*0.5
return out.sort((x,y)=>note(y)-note(x)||x.k-y.k).slice(0,compte?5:2)}const IAM_MILIEU=0.7                                                // ce que coûte, la nuit, chaque case qui sépare du milieu
// Ne garder que ce qui peut compter : la valeur de trois coups, moins la marche. Elle ne pèse pas cent choses, nous non plus.
function iamTrie(v){const bourse=(o)=>(o.prix[0][0]<=v.pierre&&o.prix[0][1]<=v.eclat?o.loin:0),chez={}
for(const o of v.offres){o.loin=o.vals.slice(0,TT.temps+(o.troupe?v.avec:0)).reduce((x,y)=>x+y,0)
if(o.moi)chez[o.cle]=bourse(o)}// De loin, rentrer vaut tout ce que sa bourse lui permettra d'y faire en un tour, pas seulement la première de ces choses.
const rentre=Object.values(chez).sort((x,y)=>y-x).slice(0,2).reduce((x,y)=>x+y,0)
for(const o of v.offres){if(o.moi)o.loin=Math.max(bourse(o),rentre);o.rang=o.loin-v.base.d[o.k]*0.5}v.offres=v.offres.sort((x,y)=>y.rang-x.rang||x.k-y.k||x.g-y.g).slice(0,IAM_VUES)}// Bâtir, choisir sa voie, armer un piège, prendre ses gardes.
function iamChezSoi(s,a,v,pose,offre){const b=v.biens,filon=s.base[v.id].filons[0]// Un mur qui deviendra tourelle au temps suivant : deux gestes sur la même case, payés l'un après l'autre.
if(b.tourelles<MAX.tourelles&&b.total<MAX.biens&&b.murs<4){const k=v.site
if(k>=0&&v.libre[k]&&!s.cases[k]&&batIci(s,a,v.id,k).fait==='mur')pose(k,IAM_A,'b'+k,[2,9-b.tourelles],[[PRIX.mur,0],[PRIX.tourelle,0]])}if(!b.mines&&filon>=0&&v.reste>3&&batIci(s,a,v.id,filon).fait==='mine')pose(filon,IAM_A,'f',[8],[[PRIX.mine,0]])
if(!v.voie&&v.eclat>=PRIX.voie)offre(iamSocle(s,v),IAM_RESTE,'voie',[18],[[0,PRIX.voie]])// Avec deux gardes, un cristal tombe en deux tours au lieu de trois. Le 3 vide sa base ; le 4 et le 5 y laissent deux gardes si quelqu'un peut y venir au tour prochain,
// et les emmènent tous avant la nuit, où ils sont tout ce qui reste d'une base.
const garde=v.niv>3&&v.reste>2&&v.rivaux.some((r)=>r.la&&iaEcart(s,r.ou,v.maison)<=v.pas*3)?2:0
if(v.niv>2&&v.postes>garde&&s.phase)for(const k of voisines(s,v.maison))offre(k,IAM_A,'gardes',v.reste<3?[9,9]:[6,4])}// 1 et 2 : le socle le plus proche ; 3 : Bélier ; 4 et 5 : la voie qui bat celle du voisin.
function iamSocle(s,v){const soc=s.base[v.id].socles
if(v.niv<3)return soc.slice().sort((x,y)=>v.base.d[x]-v.base.d[y])[0]
const r=v.niv>3&&v.rivaux.filter((x)=>x.vif&&x.voie).sort((x,y)=>iaEcart(s,v.maison,x.k)-iaEcart(s,v.maison,y.k))[0]
return soc[(r?IA_BAT[r.voie]:BELIER)-1]}
/*
	* Un pas de plus dans un plan : marcher, puis le geste, qui ferme son temps. Passer quelque part n'en ferme aucun : on repart de là
	* dans le même temps, `deja` cases en moins. Rend { gain, energie, fin (le temps du geste), va (faux : hors de portée ce tour), d }.
	*/
function iamSuite(s,v,n,o,m){const deja=n.fait[o.cle]||0,d=m.d[o.k]
if(deja>=o.vals.length||d>=IA_LOIN)return null
const[p,e]=o.prix[Math.min(deja,o.prix.length-1)]
if(p>n.pierre||e>n.eclat)return null// Une voie veut un temps entier sur le socle, une fois arrivé.
const faut=Math.max(1,Math.ceil((d+n.deja)/v.pas))+(o.g===IAM_RESTE&&d+n.deja>0?1:0),fin=n.t+faut-1,va=fin<TT.temps
if(o.t>=0&&fin!==o.t)return null
let gain=va?o.vals[deja]:o.loin,energie=n.energie// Un sort part devant soi : ce qu'il touche dépend du côté d'où l'on arrive.
if(o.vers){gain=va?o.vers[(d?iamVers(s,m.de[o.k],o.k):n.vers)-1]||0:0;if(!gain)return null}if(!va&&gain<6)return null                                   // on ne traverse pas la carte pour un rocher
if(va&&o.troupe&&fin===TT.temps-1)for(let i=1;i<=n.troupe&&deja+i<o.vals.length;i++)gain+=o.vals[deja+i]
if(!va)gain*=IAM_LOIN*(TT.temps-n.t)/faut
const ferme=!va?TT.temps-1:o.g?fin:fin-1
for(let t=n.t;t<=ferme&&energie>0;t++){const T=v.danger[t],mal=T?Math.min(energie,T[iamA(m,o.k,d,(t-n.t+1)*v.pas-n.deja)]):0
energie-=mal
gain-=mal*IAM_PV+(mal&&!energie?IAM_CHUTE:0)}return{gain,energie,fin:Math.min(fin,TT.temps-1),va,d,reste:d+n.deja-(faut-1)*v.pas}}// Le geste (1 à 4) qui mène d'une case à sa voisine.
const iamVers=(s,de,k)=>1+IA_CARDINAUX.findIndex(([x,y])=>de+x+y*s.C===k)// Où l'on est après `pas` cases d'un chemin de longueur d vers k.
function iamA(m,k,d,pas){for(let i=d;i>pas;i--)k=m.de[k]
return k}const iamChamp=(s,v,k)=>v.champs[k]||(v.champs[k]=iamMarche(s,v.libre,k))
function iamAjoute(s,v,n,o,r){const m=iamChamp(s,v,n.k),route=n.route.slice(),deja=n.fait[o.cle]||0,[p,e]=o.prix[Math.min(deja,o.prix.length-1)]
for(let t=n.t;t<=r.fin;t++)route.push(iamA(m,o.k,r.d,(t-n.t+1)*v.pas-n.deja),t===r.fin&&r.va?o.g:0)// Tombée, hors de portée ou posée sur un socle : plus rien à ajouter à ce tour.
const clos=r.energie<=0||!r.va||o.g===IAM_RESTE
const vers=o.g&&o.g<IAM_A?o.g:r.d?iamVers(s,m.de[o.k],o.k):n.vers
return{vers,k:route[route.length-2],deja:clos||o.g?0:r.reste,t:clos?TT.temps:o.g?r.fin+1:r.fin,note:n.note+r.gain,energie:r.energie,pierre:n.pierre-(r.va?p:0),eclat:n.eclat-(r.va?e:0),troupe:n.troupe+(o.g===IAM_A&&o.cle==='gardes'&&r.va?Math.min(2,v.postes):0),cogne:n.cogne||(r.va&&o.g>0&&o.g<IAM_A),fait:Object.assign({},n.fait,{[o.cle]:deja+1+(o.troupe&&r.fin===TT.temps-1?n.troupe:0)}),route}}// D'où repart un plan relu en route : ce que les temps déjà fermés auront dépensé, frappé, ramassé et emmené.
function iamDepart(s,v){const P=s.tt.plans[v.id],n={vers:1+IA_CARDINAUX.findIndex(([x,y])=>x===P.fx&&y===P.fy),k:v.k0,deja:v.deja,t:v.t0,note:0,energie:v.f.energie,pierre:v.pierre,eclat:v.eclat,troupe:v.avec,cogne:false,fait:{},route:[]}
P.l.slice(0,v.t0+1).forEach((t,i)=>{for(const k of t.l)for(const c of['s'+k,'v'+k,'t'+k+'pierre','t'+k+'eclat','t'+k+'piece'])n.fait[c]=1
if(i===v.t0||!t.g)return
if(t.g<IAM_A){n.cogne=true;n.fait[t.ref]=(n.fait[t.ref]||0)+1}else if(t.ref==='gardes')n.troupe+=Math.min(2,v.postes)
else if(t.ref==='niveau'){const c='n'+t.k;n.fait[c]=1;n.eclat-=PRIX.niveau[2]}else if(PRIX[t.ref]){for(const c of['b','m','r'])n.fait[c+t.k]=(n.fait[c+t.k]||0)+1
if(t.ref==='mine')n.fait.f=1
n.pierre-=PRIX[t.ref]}})
return n}
/*
	* Le meilleur plan depuis iamDepart. Le 1 prend une suite au hasard ; le 2 la meilleure du moment, sans regarder
	* plus loin ; dès le 3, le faisceau. La recherche se coupe en `parts`, une par pas : chacune suit jusqu'au bout les premiers temps
	* de même reste, si bien qu'aucun pas ne porte tout le calcul.
	*/
function iamCherche(s,a,v,part,parts){const large=v.niv>2?Math.ceil(IAM_FAISCEAU/parts):1,finis=[]
let file=[iamDepart(s,v)]// Trois gestes au plus, et de quoi passer ramasser en route.
for(let rang=0;rang<TT.temps+1&&file.length;rang++){const suite=[]
for(const n of file){if(v.niv>1||n.t>=TT.temps)finis.push(n)
if(n.t>=TT.temps)continue
const m=iamChamp(s,v,n.k),l=[]
for(const o of v.offres){const r=iamSuite(s,v,n,o,m);if(r)l.push([v.niv>1?r.gain-r.d*0.03:Math.max(0.5,r.gain)*iaDe(v.q),o,r])}l.sort((x,y)=>y[0]-x[0])
l.length=Math.min(l.length,v.niv>2?IAM_SUITES[rang]:1)
if(!l.length&&v.niv<2)finis.push(n)
l.forEach(([,o,r],i)=>{if(rang||i%parts===part)suite.push(iamAjoute(s,v,n,o,r))})}file=suite.sort((x,y)=>y.note-x.note).slice(0,large)}return finis.concat(file)}// Les cases éclairées à la fin du n-ième tour de nuit (0 : le premier) ; avant la nuit, celles qui le seront.
function iamClair(s,n){const w=TT.clair[Math.min(TT.clair.length-1,Math.max(0,n))]
return s.cases.map((o,k)=>w>0&&Math.abs(colDe(s,k)+0.5-s.C/2)<=s.C/2*w&&Math.abs(ligDe(s,k)+0.5-s.R/2)<=s.R/2*w)}// Ce que le tour laisse derrière lui : le noir (3), une base ouverte et un corps entamé loin de chez lui (4), ce que les
// fantômes préparent (5).
function iamLaisse(s,a,v,n){let note=n.note,energie=n.energie// Les temps qu'elle ne joue pas, elle les passe là où elle est.
for(let t=n.t;t<TT.temps&&energie>0;t++){const mal=v.danger[t]?Math.min(energie,v.danger[t][n.k]):0
energie-=mal
note-=mal*IAM_PV+(mal&&!energie?IAM_CHUTE:0)}if(v.niv<3||energie<=0)return note
const nuit=v.tour-s.fin0-3,f=n.k
if(nuit>=0&&!v.clair[f])note-=Math.min(energie,TT.dehors[Math.min(nuit,TT.dehors.length-1)])*IAM_PV+(energie<=TT.dehors[Math.min(nuit,TT.dehors.length-1)]?IAM_CHUTE:0)
if(v.clair&&f!==tpsMilieu(s))note-=Math.min(8,iaEcart(s,f,tpsMilieu(s)))*IAM_MILIEU// Qui tient la dernière case ne la quitte pas : le temps de frapper un rival, un autre l'avait prise.
if(nuit>=TT.clair.length-1&&v.k0===tpsMilieu(s)&&(f!==v.k0||n.route.some((k,i)=>i%2===0&&k!==v.k0)))note-=IAM_CHUTE*3// Un coup vise où l'on se tenait à l'ouverture : le 5 en part, et n'y est surtout plus au troisième temps, quand les gardes d'un rival frappent avec lui.
if(v.niv>4&&s.phase){const ici=caseDe(s,v.f.x,v.f.y),reste=n.k===ici,y=reste||n.route.some((k,i)=>i%2===0&&k===ici)
if(y)note-=Math.max(0,...v.rivaux.filter((r)=>r.la&&iaEcart(s,r.ou,ici)<=v.pas*2).map((r)=>1.5+(reste?avec(s,r.id)*2:0)))}if(v.niv<4||!v.vif)return note
const chezMoi=chez(s,v.id,colDe(s,f)+0.5,ligDe(s,f)+0.5),loin=iaEcart(s,f,v.maison),gardes=v.avec+v.postes-n.troupe// Chez elle, sans coup donné ni reçu, elle reprend deux points à la cloche.
if(energie<ENERGIE&&energie===n.energie)note+=chezMoi&&!n.cogne?Math.min(2,ENERGIE-energie)*1.5:energie<3?energie-3:0// Le 5 ne finit pas presque à terre là où un fantôme peut venir.
if(v.niv>4&&energie<2&&v.rivaux.some((r)=>r.la&&iaEcart(s,r.fin,f)<=v.pas))note-=4// Le plus proche des rivaux peut-il être sur mes dalles au tour qui vient, avant que j'en sois revenu ?
for(const r of v.rivaux){const e=iaEcart(s,r.ou,v.maison)
if(r.la&&s.phase&&e<=v.pas*2&&loin>e){note-=gardes>1?1:2.5;break}}return note}// Quelques cases plus loin, au clair si elle peut l'atteindre, là où rien ne tire. En pleine nuit tout se vaut : elle marche quand même.
function iamFlane(s,v){const sur=(k)=>!(v.danger[1]&&v.danger[1][k])&&!(v.danger[2]&&v.danger[2][k]),la=v.base.d.map((d,k)=>k).filter((k)=>v.base.d[k]>0&&v.base.d[k]<=v.pas*2)
const l=[la.filter((k)=>sur(k)&&(!v.clair||v.clair[k])),la.filter(sur),la].find((x)=>x.length)
return l?[l[Math.floor(iaDe(v.q)*l.length)],0]:[]}// Une part de son plan : garde dans q.route le meilleur vu jusqu'ici, [case, geste] par temps depuis t0. Chaque part relit l'état
// et retire les mêmes oublis : rien d'autre que la note et la route ne reste d'un pas à l'autre.
function iamPlan(s,a,id,k0,t0,part,parts){const q=s.ia[id],v=iamLit(s,a,id,k0,t0)
if(!part){q.retenue=-9999;q.route=[];q.but=v.vif&&s.phase<2?iaSite(s,a,v,v.base):-1;q.depuis=q.graine}q.graine=q.depuis
v.site=q.but
iamOffres(s,a,v)
iamTrie(v)
const l=iamCherche(s,a,v,part,parts).sort((x,y)=>y.note-x.note)
for(const n of l.slice(0,v.niv<3?1:Math.ceil(16/parts))){const note=iamLaisse(s,a,v,n)
if(note>q.retenue){q.retenue=Math.round(note*1000)/1000;q.route=n.route}}// Rien ne valait un geste, déjà au tour d'avant : elle change de place, une IA plantée se lit comme une panne (Z72).
// Repoussée : changer de case visée n'y suffit pas, l'autre prend le même couloir. Elle va quelques cases ailleurs.
// Sauf la nuit sur la case du milieu : partie se promener, elle tombait dans le noir au même tour que le rival qu'elle venait de battre.
if(part===parts-1&&!(v.clair&&v.niv>2&&k0===tpsMilieu(s))&&(q.frais||(!q.route.length&&q.treve)))q.route=iamFlane(s,v)}
/*
	* Préparer son tour, un geste de fantôme à la fois. Le premier attend d'une à trois secondes, comme chez une personne ; ses
	* calculs tiennent dans cette attente, une part par pas et une seule IA à la fois. Dès le 4, elle relit la table quand un
	* fantôme dément son plan.
	* Aux tours, la fiche sert ainsi : mesure (le tour préparé), ou (le temps d'où part le plan), signe (parts calculées), fixe (où elle
	* en est dans route), tache (pas à attendre), veut (pas passés sur le geste en cours), proie (la case d'où sa direction fut lue),
	* banni (la case du tour d'avant), banniT (tours de suite où un rival l'a empêchée d'en bouger), treve (tours de suite sans rien faire), frais (1 : elle cède le passage ce tour-ci).
	*/
const IAM_PARTS=[8,4,2],IAM_PREMIER=[60,136],IAM_SUIVANT=[14,44]
const IAM_POUSSE=10,IAM_LACHE=3,IAM_LASSE=60                 // pas : montrer un coup, relâcher avant de l'engager, renoncer
function iamPrepare(s,a,p){const id=p.id,q=s.ia[id],P=s.tt.plans[id],n=s.pl.length
q.main={x:0,y:0,a:false,b:false}
if(!a.turn.together||!s.pl[id].enJeu||!P||P.fini||P.t>=TT.temps)return// La main se lit un pas plus tard : tenue à la dernière image, elle pousserait encore à l'ouverture du tour suivant.
if(s.tt.tete>0&&s.tt.tete<3)return
if(q.mesure!==s.tt.tour){iamBute(s,id,q);iamOuvre(q,s.tt.tour,P.t,IAM_PREMIER)}if(q.tache>0)q.tache--
const parts=q.actif<3?1:IAM_PARTS[q.ou]
if(q.signe<parts){if(s.pas%n!==id)return
iamPlan(s,a,id,P.k,q.ou,q.signe,parts)
q.signe++
return}if(q.tache>0)return
if(P.t>q.ou&&(q.actif>2&&q.fixe*2>=q.route.length||iamRelit(s,a,id,q,P.t))){iamOuvre(q,s.tt.tour,P.t,IAM_SUIVANT);return}if(q.fixe*2>=q.route.length){P.fini=true;return}iamGeste(s,a,id,q,P)}
/*
	* Deux voisines qui veulent la même case reculent toutes deux, et refaisaient le même choix à chaque tour, jusqu'à 98 s. Qui n'a pas pu
	* bouger cède le passage plus d'une fois sur deux, puis toujours : l'une des deux passe (iamPlan).
	*/
function iamBute(s,id,q){const k=caseDe(s,s.pl[id].x,s.pl[id].y),voulu=q.route.find((c,i)=>i%2===0&&c!==k)
q.banniT=k===q.banni&&voulu!==undefined?q.banniT+1:0
q.treve=k===q.banni&&!q.route.length?q.treve+1:0
q.banni=k
q.frais=q.banniT>1||(q.banniT&&iaDe(q)<0.6)?1:0}// Le 4 et le 5 relisent la table quand elle dément leur plan : celui qu'elles allaient frapper s'en va, ou il ne reste que la mêlée.
function iamRelit(s,a,id,q,t){if(q.actif<4)return false
if(!vif(s,id))return true
for(let i=q.fixe*2;i<q.route.length;i+=2){const g=q.route[i+1]
if(!g||g>=IAM_A)continue
const c=q.route[i]+IA_CARDINAUX[g-1][0]+IA_CARDINAUX[g-1][1]*s.C
if(s.pl.some((p,j)=>p.enJeu&&!amis(a,id,j)&&caseDe(s,p.x,p.y)===c&&iamFantome(s,j,t)!==c))return true}return false}function iamOuvre(q,tour,t,attente){q.mesure=tour;q.ou=t;q.signe=0;q.fixe=0;q.veut=0;q.proie=-1;q.hostile=-1
q.tache=iaEntre(q,attente)}function iamPasse(q){q.fixe++;q.veut=0;q.proie=-1;q.hostile=-1
q.tache=iaEntre(q,IAM_SUIVANT)}// Mener le fantôme à la case voulue, puis faire le geste. `hostile` : le temps où le geste a commencé ; il a pris quand ce temps
// se ferme. Ce qui ne prend pas en une seconde est laissé : la chose a pu disparaître.
function iamGeste(s,a,id,q,P){const k=q.route[q.fixe*2],g=q.route[q.fixe*2+1],m=q.main
if(q.hostile>=0&&P.t>q.hostile){iamPasse(q);return}if(++q.veut>IAM_LASSE){iamPasse(q);return}if(P.k!==k){if(q.hostile>=0){iamPasse(q);return}if(q.proie!==P.k){const l=iaChemin(iamMarche(s,iamLibre(s,a,id,q.actif),P.k),k)
if(!l.length){iamPasse(q);return}q.proie=P.k;q.veut=0
q.dx=colDe(s,l[0])-colDe(s,P.k)
q.dy=ligDe(s,l[0])-ligDe(s,P.k)}m.x=q.dx;m.y=q.dy
return}// Sur le socle, le temps suivant laissé vide prend la voie.
if(g===IAM_RESTE){P.fini=true;return}if(!g){iamPasse(q);return}// Ce qu'il visait est parti : le sort attend un meilleur tour.
if(g===IAM_B&&q.hostile<0&&!tpsEssai(s,a,id,P,()=>vise(s,a,id).ref)){iamPasse(q);return}if(q.hostile<0){q.hostile=P.t;q.veut=0;return}if(g===IAM_A)m.a=q.veut===1
else if(g===IAM_B)m.b=q.veut===1
else if(q.veut<IAM_POUSSE||q.veut>IAM_POUSSE+IAM_LACHE)[m.x,m.y]=IA_CARDINAUX[g-1]}// La lecture (SPEC §83) : ce que le SDK montre à côté du terrain, sur le téléphone et dans la bande du haut. Tout ici lit l'état et
// n'y écrit rien, sauf lecSuit, appelé par update : le guide se tait quand quelqu'un sait faire, il faut donc le compter.
// NOTE 2026-12-28 (2.15.1, D-600) : « on ne comprend rien ». Une phrase n'est juste que si elle l'est à l'instant où on la lit : le prix,
// le manque et la portée viennent des règles (batIci, vise, regOuvert), jamais d'un texte écrit à la main.
// ----- Les mots (NOMS.md) : une seule table pour la fiche, le téléphone et les repères -----
// NOTE 2026-12-29 (D-615) : le livre en papier est devenu une opération de nuit. À l'écran : acier, fortin, cellule, station, résine, module,
// automate. Les clés, et les commentaires de tous les modules, gardent carton, château, étoile, fontaine, colle, sort et monstre :
// sauvegardes, options et manettes d'avant les lisent. Table complète : docs/CARTON-PLEIN-REGLES.md.
// Le troisième mot est ce qu'on gagne, dit au moment de choisir ; le quatrième, contre les monstres, quand ce n'est pas la même chose.
const LEC_METIERS=[null,['Sapeur','item:belier','Casse murs et cœurs 2 fois plus vite','Ses coups repoussent les automates'],['Défenseur','item:rempart','Répare tout d\'un coup, tire plus loin'],['Éclaireur','item:ombre','Plus vite. Ses tourelles ralentissent']]// Une seule phrase par sort, la même dans le guide, l'aide et les tuiles d'options (90) : trois tournures faisaient croire à trois effets.
const LEC_SORTS={cle:['Piratage','Une tourelle rivale à toi 8 s'],froisse:['Explosif','-2 coups au bâti rival proche'],encre:['Pluie acide','-2 vie aux rivaux du cercle'],brume:['Fumigène','Dedans, aucune tourelle ne vise : 5 s'],colle:['Résine','Ralentit les rivaux du cercle : 2,5 s'],raccourci:['Repli','Au fortin, avec tes gardes'],}// Aux tours, rien ne dure en secondes.
const LEC_SORTS_TOURS={cle:'Tourelle rivale à toi, 3 actions',brume:'Tourelles aveugles, 3 actions',colle:'Rivaux ralentis, 3 actions'}// Contre les monstres, les mêmes clés font autre chose : le nom et l'image suivent.
// Un effet, un nom : en aventure, « Brouillard » ralentissait les monstres, ailleurs il aveugle les tourelles. Ici, il s'appelle Lenteur.
const LEC_SORTS_AV={cle:['Réparation','Remet une tourelle à neuf','item:repare'],froisse:['Onde de choc','-1 à tous les automates du cercle','item:onde'],encre:['Pluie acide','-2 vie aux automates du cercle'],brume:['Lenteur','Les automates y marchent lentement','item:nappe'],colle:['Résine','Ralentit les automates du cercle'],raccourci:['Repli','Au fortin, avec tes gardes'],}
const lecSort=(s,cle)=>{const q=(s.ensemble?LEC_SORTS_AV:LEC_SORTS)[cle];return{nom:q[0],effet:(s.tours&&LEC_SORTS_TOURS[cle])||q[1],art:q[2]||'item:'+cle}}// Le nom, l'image et la parade de chaque monstre : [nom, art, quoi faire (26), pourquoi (40)].
const LEC_MONSTRES={T:['Marcheur','item:trottin','Bâtis près du chemin','Le Marcheur le suit jusqu\'au fortin'],R:['Broyeur','item:rongemur','Retiens-le avec un mur','Le Broyeur broie ce que tu bâtis'],P:['Planeur','item:plumet','Va le frapper','Le Planeur passe par-dessus les murs'],C:['Voleur','item:chipeur','Bats-le avant qu\'il parte','Le Voleur prend 4 d\'acier, puis repart'],V:['Blindé','item:pavois','Frappe-le de dos','Rien ne blesse le Blindé de face'],E:['Brouilleur','item:eteignoir','Va le frapper','Il brouille les tourelles à 2 cases'],F:['Foreuse','item:fouisse','Frappe à sa sortie','Sous terre, rien ne touche la Foreuse'],O:['Lanceur','item:fronde','Va le frapper','Il casse les tourelles de loin'],tertre:['Le Porteur','signe:tertre','Frappe ses sas','Un sas ouvert et frappé se ferme'],rives:['Les Jumeaux','signe:rives','Frappez les deux','Blessez-les autant l\'un que l\'autre'],lune:['Le Siphon','signe:lune','Frappe quand il s\'arrête','Il avale une balise, puis s\'arrête'],creux:['Le Colosse','signe:creux','Bats-le avant qu\'il sorte','Il veut emporter le fortin'],}// Un signe n'est pas un objet : il a son image (`signe:`, SPEC §83), que le téléphone sait montrer, sans ligne dans la légende.
const LEC_ART={batir:'signe:batir',attaque:'signe:attaque',use:'signe:use',noir:'signe:noir',toutnoir:'signe:toutnoir',monstre:'signe:monstre',derniere:'signe:derniere',sauve:'signe:sauve',cible:'signe:cible',essais:'signe:essais',drapeau:'signe:drapeau'}// Les chances d'un coffre, avec les images du mode : contre les monstres, la clé répare et la boule fait une onde (J21, Z15).
const LEC_CHANCE={cle:'repare',froisse:'onde',brume:'nappe'}
const lecChance=(s,cle)=>(s.ensemble&&LEC_CHANCE[cle])||cle
const lecOdds=(s,a)=>atoOdds(s,a).map((o)=>Object.assign({},o,{list:o.list.map((q)=>Object.assign({},q,{item:lecChance(s,q.item)}))}))
const lecTire=(s,a)=>{const l=atoTire(s,a);return l&&l.map((cle)=>lecChance(s,cle))}
const LEC_REPERE=12                                                // secondes à la montre où un repère reste
// ----- Petits outils -----
// Pas de règle en secondes à la montre : la même échelle qu'a.clock, à toute vitesse de jeu.
const lecSec=(a,pas)=>Math.max(0,pas)*100/Math.max(1,a.realSeconds(100))// Une attente comptée en pas change avec la vitesse du jeu : écrite en dur, « 1,5 s » mentirait à quatre vitesses sur cinq.
const lecDuree=(a,pas)=>String(Math.round(lecSec(a,pas)*10)/10).split('.').join(',')+' s'
const lecPluriel=(n,mot)=>n+' '+mot+(n>1?'s':'')
const lecNom=(a,id)=>a.players[id].name.slice(0,12)
const lecCase=(s,a,k)=>{const[x,y]=centre(s,k);return desPoint(s,a,x,y)}// Aux tours, on lit là où le fantôme est rendu : c'est de là que partira l'action suivante.
const lecPlan=(s,id)=>(s.tours&&s.tt&&s.tt.ouvert&&s.pl[id].enJeu?s.tt.plans[id]:null)
const lecPied=(s,id)=>{const P=lecPlan(s,id);return P?P.k:caseDe(s,s.pl[id].x,s.pl[id].y)}
const lecLibre=(s,id)=>!s.tours||(!!lecPlan(s,id)&&s.tt.plans[id].t<TT.temps)// Le chemin compte, pas la distance à vol d'oiseau : une flèche vers une caisse derrière la rivière ferait tourner en rond.
const lecLoin=(s,a,id)=>garChamp(s,(k)=>passe(s,a,id,k),{champ:{}},id,lecPied(s,id))
const lecPres=(d,l)=>l.reduce((m,k)=>(d[k]>=0&&(m<0||d[k]<d[m])?k:m),-1)
const lecCases=(s,fn)=>{const out=[];for(let k=0;k<s.cases.length;k++)if(s.cases[k]&&fn(s.cases[k],k))out.push(k);return out}
const lecMiennes=(s,id,g)=>lecCases(s,(o)=>o.g===g&&o.de===id&&!o.vole)// ----- La fiche d'un joueur -----
/*
	* Les mêmes lignes à la même place toute la partie, la plus utile d'abord. Une seule en remplace une autre : les étoiles ne servent
	* plus quand on ne bâtit plus, la force de nuit commence à compter à cette heure-là.
	* NOTE 2026-12-28 : « Nuit 3 », « Avec toi 1 » et « Restent 1 » ne disaient pas ce qu'ils comptaient. Un mot seul doit suffire.
	*/
function lecRangs(s,a,id){const q=s.pl[id],b=s.bourse[id],out=[],P=lecPlan(s,id),nuit=!s.ensemble&&s.phase===2
if(s.tours){// Dans les trois dernières secondes, chacun cache ce qu'il ajoute : la fiche se tait comme le terrain (N12).
// NOTE 2026-12-28 : « Actions 0 » sous un chronomètre se lisait « plus de temps ». On compte ce qui est choisi, et ce compte reste pendant qu'on le joue.
const Q=s.tt.plans[id],fait0=!Q||!q.enJeu?0:P&&tpsCache(s)&&Q.montre!==undefined?Q.montre:Q.t// À plus de quatre, la fiche n'a que quatre places : « Prêt » s'écrit en bas (lecStatut) et les étoiles, qui paient métier et étages, reviennent.
if(a.players.length<5)out.push({id:'actions',art:'signe:pret',label:'Choix',n:fait0,max:TT.temps,quiet:true})}if(!s.ensemble)out.push({id:'vie',art:'signe:vie',label:'Vie',n:q.energie,max:Math.max(ENERGIE,q.energie),tone:q.energie<=2?'bad':'good'})
const prevu=P&&!tpsCache(s)&&P.lu?P.lu.pierre:0
out.push({id:'carton',art:'item:carton',label:'Acier',n:b.pierre,max:batBourse(s),note:prevu<0?String(prevu):undefined})// Ce qu'on aura en main quand la nuit tombe : « Renfort 3/3 +3vie » demandait un calcul. À plus de quatre, la fiche n'a qu'une case ici : elle garde
// le même sens toute la partie, sinon l'image change et l'on relit tout.
// NOTE 2026-12-29 (D-619) : dès l'attaque, et non plus aux travaux finis : depuis qu'un cœur perdu en reprend une, c'est là que cet enjeu se joue.
const force=a.players.length<5&&!balDepuisNuit(s)?{id:'nuit',art:'item:force',label:'Vie nuit',n:ENERGIE+s.prime[id],note:s.prime[id]?'+'+s.prime[id]:undefined}:null
if(nuit&&a.players.length<5){if(force)out.push(force)}else out.push({id:'etoile',art:'item:lueur',label:'Cellules',n:b.eclat,max:MAX.eclat})// Une place réglée à part joue autrement : elle porte son nombre toute la partie, sinon l'écart passe pour une injustice (V23, D-238).
const cle=s.tours?'mouvements':'vitesse',mien=s.ensemble?0:a.statOpt(id)[cle]
if(!s.ensemble&&mien!==a.opt[cle])out.push({id:'allure',art:'speed',label:s.tours?'Mouvements':'Vitesse',n:mien,max:5,quiet:true})// NOTE 2026-12-28 : deux lignes, « Te suivent » et « Au château », sans le mot « gardes » : personne ne savait qui. Une seule ligne ; l'image dit s'ils sont sortis avec lui.
const quota=garQuota(s,a,id),suite=avec(s,id)
if(quota>0)out.push({id:'gardes',art:suite?'signe:avec':'signe:restent',label:'Gardes',n:suite+postes(s,id),max:quota})// Contre les monstres, le château et les essais sont à toute l'équipe : la ligne du bas les dit une fois (80, desCommun), jamais chaque fiche.
// En dernier tant que les cellules servent encore : aucune ligne déjà connue ne change de place.
if(force&&!s.ensemble&&s.phase===1)out.push(force)
return out.slice(0,6)}const balDepuisNuit=(s)=>(s.tours?tpsNuit(s):balNoir(s))// Ce qui est en cours sur moi. Aux tours, aucune seconde : un effet y dure jusqu'à la fin du tour.
function lecSurMoi(s,a,id){const q=s.pl[id],out=[],dure=(n,sec)=>(s.tours?{}:{left:lecSec(a,n),of:sec})// `wide` : à plus de quatre, la fiche n'a qu'une case de reste ; un sort, une bulle et une étoile s'y suivaient, et l'on relisait tout.
if(q.sac){const S=lecSort(s,q.sac);out.push({id:q.sac,art:S.art,label:S.nom,wide:true})}if(!q.enJeu)return out// La fiche se relit six fois par seconde : un effet sur sa fin y restait écrit « 0 s » le temps d'une lecture.
const court=s.tours?0:10// La protection du départ dure la trêve, celle d'un retour 1,5 s : sur la mauvaise durée, sa barre restait pleine sept secondes.
if(!s.tours&&q.abri>court)out.push(Object.assign({id:'abri',art:'signe:abri',label:'Protégé',wide:true},dure(q.abri,q.abri>a.realSeconds(TOMBE.abri)||s.pas<a.realSeconds(TREVE)?TREVE:TOMBE.abri)))
if(q.lent>court)out.push(Object.assign({id:'lent',art:'item:colle',label:'Freiné',wide:true},dure(q.lent,ATO.colle.gene)))
if(q.arret>court)out.push(Object.assign({id:'arret',art:'item:piege',label:'Piégé',wide:true},dure(q.arret,PIEGE.arret)))
return out.slice(0,3)}function lecStatut(s,a,id){const q=s.pl[id]
if(q.sorti)return null                                           // le SDK écrit « Éliminé » lui-même
if(!q.enJeu&&s.tours)return{text:'Pause '+lecPluriel(Math.max(1,q.retour),'tour'),left:null}
if(!q.enJeu)return{text:'Revient dans',left:Math.max(1,lecSec(a,q.retour))}
const P=lecPlan(s,id)
if(P&&a.players.length>4&&(tpsCache(s)?P.montre>=TT.temps:P.fini||P.t>=TT.temps))return{text:'Prêt',left:null}
if(!s.ensemble&&!vif(s,id))return{text:'Dernière vie',left:null}// Trois actions choisies, la ligne « Choix 3 » le dit ; avoir fini avant, non.
return P&&P.fini&&P.t<TT.temps&&!tpsCache(s)&&a.players.length<5?{text:'Prêt',left:null}:null}
/*
	* Pas encore de métier : la fiche le dit en clair. NOTE 2026-12-28 : « Métier : 0/2 » se lisait comme un score, et la silhouette « ? » comme un
	* joueur inconnu. À trois et plus, il n'y a de place que pour l'image : pas de métier, pas d'image.
	*/
function lecRole(s,a,id){const M=LEC_METIERS[s.voie[id]]
if(M)return{art:M[1],label:M[0]}
return a.players.length>2||(s.ensemble?s.av.niveau<2:!vif(s,id))?null:{art:'signe:sansmetier',label:'Sans métier'}}// Qui mène : le plus de cœurs, puis le plus de châteaux entamés. Seul en tête, et dès l'attaque : à égalité, une couronne pour tous n'apprend rien.
const lecTete=(s,a,id)=>{if(s.ensemble||s.phase<1||a.players.some((p)=>p.id!==id&&amis(a,id,p.id))||s.pl[id].sorti)return false
const v=(i)=>(s.pl[i].sorti?-1:regCran(s.co[i].pv)*10+s.prime[i])
return s.pl.every((q,i)=>i===id||v(i)<v(id))}
function lecFiche(s,p,a){const id=p.id,c=s.co[id],q=s.pl[id]
return{lead:lecTete(s,a,id),// Contre les monstres, un seul château pour tous : huit fiches le répéteraient en tête. Ce qui n'est qu'à moi passe devant.
life:s.ensemble?{art:'signe:vie',label:'Vie',n:q.energie,max:ENERGIE,kind:'bar'}:{art:'signe:coeurs',label:'Fortin',n:c.pv/PV.cristal,max:regCran(c.max)},rows:lecRangs(s,a,id),has:lecSurMoi(s,a,id),role:lecRole(s,a,id),status:lecStatut(s,a,id),}}// ----- La bande du haut : où en est la partie, et ce qui vient -----
// Une vague de boss porte son nom : « Dernière » ne disait ni de quoi, ni contre qui.
const lecVague=(s,v)=>{const N=nivDe(s),M=N.vagues[v]&&N.vagues[v].boss?LEC_MONSTRES[N.boss.g]:null
return M?[M[0],M[1]]:v>=N.vagues.length-1?['Vague finale',LEC_ART.derniere]:['Vague '+(v+1)+'/'+N.vagues.length,LEC_ART.monstre]}
function lecMomentAventure(s,a){const v=s.av,reste=v.sorties.length+s.te.length,mal=s.co[0].pv<=2&&v.etat==='vague'
if(aveCalme(v)){const[label,art]=lecVague(s,v.vague);return{now:{art:LEC_ART.batir,label:'Bâtis'},next:{art,label,left:lecSec(a,v.dure-v.t),of:lecSec(a,v.dure)}}}if(v.etat==='vague'){const[label,art]=lecVague(s,v.vague)
return{now:{art,label},next:{art:LEC_ART.monstre,label:reste+' à battre',here:true},hot:mal}}return v.etat==='fin'?{now:{art:LEC_ART.sauve,label:'Niveau tenu'}}:{now:{art:'item:coeur',label:'Fortin tombé'}}}const LEC_AGES=[['Bâtis','batir'],['Attaque','attaque'],['Fin de bâtir','use'],['Nuit','noir'],['Tout noir','toutnoir']]
const LEC_USE='Tout s\'use'// Où l'on est, puis les heures de chaque bascule, dans l'unité du mode : des pas en temps réel, des tours aux tours.
function lecHeures(s){if(s.tours)return{la:s.tt.tour,l:[1,TT.phase1,s.fin0+1,s.fin0+3,s.fin0+2+TT.clair.length]}
return{la:s.pas,l:[0,T_ASSAUT,s.fin0,s.fin0+NUIT.debut,s.fin0+NUIT.fin]}}function lecMoment(s,a){// La partie est jouée : une heure qui court encore promettait une suite à la scène du gagnant.
if(s.scene>0||s.done)return{now:{art:'signe:pret',label:'Terminé'},next:null,hot:false}
if(s.ensemble)return lecMomentAventure(s,a)// Aux tours, la nuit laisse une case claire jusqu'au bout (TT.clair) : « Tout noir » y mentait.
const{la,l}=lecHeures(s),nom=(j)=>(s.tours&&j===4?'Case claire':LEC_AGES[j][0])
let i=0
for(let j=1;j<l.length;j++)if(la>=l[j])i=j
const now={art:LEC_ART[LEC_AGES[i][1]],label:i===2?LEC_USE:nom(i)}
if(i===l.length-1)return{now,next:null,hot:false}
const reste=l[i+1]-la,tout=Math.max(reste,l[i+1]-l[i]),next={art:LEC_ART[LEC_AGES[i+1][1]],label:nom(i+1)}
return{now,next:Object.assign(next,s.tours?{left:reste,of:tout,unit:'tours'}:{left:lecSec(a,reste),of:lecSec(a,tout)}),hot:false}}// ----- Ce que chacun sait déjà faire -----
/*
	* Le guide se tait à la deuxième fois : il faut donc compter, à la fin de chaque pas, ce que l'état ne compte pas lui-même. Rien d'autre
	* que le guide ne lit `su` : ni une règle, ni une IA.
	*/
const LEC_DEUX=2// Mur, tourelle, assaut : qui a fait deux fois les trois gestes du jeu n'a plus besoin qu'on lui dise quoi faire (Y48, D-619). Contre les automates,
// il n'y a personne à assaillir.
const lecSait=(s,id)=>{const u=s.su[id];return u.mur>=LEC_DEUX&&u.tourelle>=LEC_DEUX&&(s.ensemble||u.assaut>=LEC_DEUX)}
const lecSu=()=>({assaut:0,force:0,forceT:-9999,caisse:0,mur:0,tourelle:0,etage:0,usine:0,piege:0,garde:0,sort:0,coffre:0,sac:'',avec:0,vie:ENERGIE,qui:null,par:-1,cause:'',parT:-9999,soin:false,la:true})
const LEC_BATI={1:'mur',2:'tourelle',3:'usine'}// Lu juste avant que les coups s'appliquent (90, jeuPas) : après, plus rien ne dit qui a frappé.
function lecCoups(s){for(const c of s.coups)if(c.ref[0]==='j'&&(c.par>=0||c.cause==='terne')){const u=s.su[+c.ref.slice(1)];if(!u.qui||c.n>u.qui[2])u.qui=[c.par,c.cause,c.n]}}
/*
	* Qui m'a pris de la vie, et quand. NOTE 2026-12-29 : le conseil envoyait frapper un château à 1 de vie. On se soigne de 2 à 4, sans quoi le
	* conseil changeait à chaque point rendu.
	*/
function lecBlesses(s,u,id){const q=s.pl[id],f=s.faits[id]
if(q.enJeu&&q.energie<u.vie&&u.qui){u.par=u.qui[0];u.cause=u.qui[1];u.parT=s.pas}if(u.la&&!q.enJeu){u.par=s.pas-f.parT<=1?f.par:-1;u.cause='';u.parT=-9999}u.qui=null;u.vie=q.energie;u.la=q.enJeu
u.soin=q.enJeu&&(q.energie<=2||(u.soin&&q.energie<4))}function lecSuit(s,a){const neufs=s.fx.filter((e)=>e.t===FX_T)
for(const e of neufs){const k=caseDe(s,e.x,e.y),o=s.cases[k]
if(e.g==='pose'&&e.id>=0)s.su[e.id][o&&o.de===e.id?LEC_BATI[o.g]||'piege':'piege']++
if(e.g==='niveau'&&e.id>=0)s.su[e.id].etage++// Une caisse qui cède au pas même où l'on frappe devant elle : son débris et le coup se dessinent ensemble.
if(e.g!=='casse'||!s.rochers.some((r)=>r.k===k&&r.t>0))continue
const c=s.fx.find((q)=>q.g==='coup'&&Math.abs(q.x-e.x)<=1&&Math.abs(q.y-e.y)<=1)
if(c&&c.id>=0)s.su[c.id].caisse++}s.su.forEach((u,id)=>{lecBlesses(s,u,id)
const sac=s.pl[id].sac,n=avec(s,id)
if(u.sac&&!sac&&s.pl[id].enJeu)u.sort++
if(!u.sac&&sac)u.coffre++
if(n>u.avec)u.garde++
u.sac=sac;u.avec=n// Un assaut : des coups sur un cœur rival, à trois secondes au moins des précédents. Coup par coup, un seul assaut en valait huit.
const force=s.faits[id].assaut
if(force>u.force){if(s.pas-u.forceT>3*PAS_S)u.assaut++;u.forceT=s.pas}u.force=force})
if(s.tours&&s.tt.ouvert)for(const p of a.players)if(!p.level)lecPrevoit(s,a,p.id)}
/*
	* Aux tours, tout se lit après les actions déjà préparées : le mur qu'on vient de prévoir porte la tourelle suivante, le carton promis est
	* dépensé. tpsEssai joue le plan puis remet tout, ce qui n'est permis qu'ici ; sans pas neuf, on ne rejoue qu'une fois sur dix.
	*/
function lecPrevoit(s,a,id){const P=s.tt.plans[id],b=s.bourse[id],avant=[b.pierre,b.eclat],q=s.pl[id]
if(!q.enJeu||(P.lu&&P.lu.k===P.k&&P.lu.t===P.t&&P.lu.sac===P.sac&&s.pas%10))return
P.lu=tpsEssai(s,a,id,P,()=>({k:P.k,t:P.t,sac:P.sac,geste:lecGeste(s,a,id,P.k),niv:s.cases[P.k]?s.cases[P.k].niv||0:0,dit:P.t<TT.temps?lecGuideBataille(s,a,id):null,pierre:b.pierre-avant[0],eclat:b.eclat-avant[1],vise:q.sac?vise(s,a,id).ref:'',vide:!!q.sac&&atoVide(s,a,id,q.sac,vise(s,a,id)),}))}// ----- La chose à faire maintenant -----
const lecDit=(art,text,why,at)=>({art,text,why:why||'',at:at||null})// La case où je suis déjà bonne : plus de flèche, le bouton suffit.
const lecVa=(s,a,id,k)=>(k<0||k===lecPied(s,id)?null:lecCase(s,a,k))
function lecRival(s,a,id){const q=s.pl[id],l=s.pl.map((o,i)=>(o.enJeu&&!amis(a,id,i)?dist2(o.x,o.y,q.x,q.y):Infinity)),j=l.indexOf(Math.min(...l))
return l[j]<Infinity?lecDit('item:garde','Élimine les autres','Le dernier debout gagne',desPoint(s,a,s.pl[j].x,s.pl[j].y)):null}
/*
	* On me bat, ou ma vie est basse : cela d'abord, avec qui frappe et quoi faire. null quand rien ne me menace. On ne renvoie chez soi que tant
	* que le château tient : après, la vie n'y remonte plus.
	*/
function lecDanger(s,a,id){const q=s.pl[id],u=s.su[id],h=batCoeur(s,id),k=s.base[h].k,vif0=vif(s,h)
if(s.tours){if(!u.soin||!vif0||s.phase>1)return null
return chez(s,id,...centre(s,lecPied(s,id)))?lecDit('signe:vie','Finis ton tour','Ici, +'+TPS_SOIN+' vie si rien ne te touche',null):lecDit('signe:vie','Rentre chez toi','Finis ton tour là : +'+TPS_SOIN+', sans coup reçu',lecCase(s,a,k))}const la=s.ensemble?dist2(q.x,q.y,...centre(s,k))<CHEZ_SOI*CHEZ_SOI:chez(s,id,q.x,q.y)// Trois secondes : de quoi lire, et d'un coup de marteau au suivant la phrase ne bouge pas.
const chaud=s.pas-u.parT<3*PAS_S,j=chaud&&u.cause==='marteau'&&s.pl[u.par].enJeu&&dist2(q.x,q.y,s.pl[u.par].x,s.pl[u.par].y)<=9?u.par:-1
if(u.soin&&vif0&&!la){if(q.sac==='raccourci'&&!chaud)return lecDit('item:raccourci','Lance ton repli','Chez toi en 1 s. Un coup reçu l\'annule',null)
return lecDit('signe:vie',s.ensemble?'Reviens au fortin':'Rentre chez toi',(j>=0?lecNom(a,j)+' te frappe':'Vie basse')+' : ta vie y remonte',lecCase(s,a,k))}if(j>=0)return lecDit('signe:vie',lecNom(a,j)+' te frappe',u.soin&&!vif0?'Vie basse : écarte-toi':'Rends les coups, ou écarte-toi',u.soin&&!vif0?null:desPoint(s,a,s.pl[j].x,s.pl[j].y))
const g=chaud&&u.cause==='garde'&&s.ga.filter((o)=>o.de===u.par&&dist2(o.x,o.y,q.x,q.y)<=9).sort((v,w)=>dist2(v.x,v.y,q.x,q.y)-dist2(w.x,w.y,q.x,q.y))[0]
if(g)return lecDit('item:garde','Des gardes te frappent','Ceux de '+lecNom(a,u.par)+' : frappe-les',desPoint(s,a,g.x,g.y))
const t=chaud&&u.cause==='terne'&&s.te.filter((o)=>o.pv>0&&o.etat!=='sous'&&!BOS[o.g]&&dist2(o.x,o.y,q.x,q.y)<=9).sort((v,w)=>dist2(v.x,v.y,q.x,q.y)-dist2(w.x,w.y,q.x,q.y))[0]
return t?lecDit(LEC_MONSTRES[t.g][1],'Un automate te blesse',LEC_MONSTRES[t.g][0]+' : écarte-toi, puis frappe',desPoint(s,a,t.x,t.y)):null}// Ce qui presse passe avant toute leçon, et se redit chaque fois : le noir, puis mon château qu'on frappe.
function lecPresse(s,a,id){const q=s.pl[id],milieu=desPoint(s,a,s.C/2,s.R/2)
if(s.tours){const n=tpsAge(s)-3,w=n<0?1:TT.clair[Math.min(n,TT.clair.length-1)],[x,y]=centre(s,lecPied(s,id))
if(w>0&&!balClair({clair:w,C:s.C,R:s.R},x,y))return lecDit('item:nuit','Va dans la lumière','Dehors : -'+TT.dehors[Math.min(n,TT.dehors.length-1)]+' vie à la fin du tour',milieu)}else if(balNoir(s)){if(s.clair>0&&!balClair(s,q.x,q.y))return lecDit('item:nuit','Va dans la lumière','Dehors : -1 vie toutes les '+lecDuree(a,NUIT.dehors),milieu)// Dans la lumière, une seule chose compte encore ; qui sait jouer n'a plus besoin qu'on la lui dise.
return lecSait(s,id)?null:lecRival(s,a,id)}else if(s.phase===2&&s.fin0+NUIT.debut-s.pas<8*PAS_S){const la=dist2(q.x,q.y,s.C/2,s.R/2)<=16
return lecDit('item:nuit',la?'Reste au centre':'Va au centre','Bientôt, seul le milieu reste clair',la?null:milieu)}const mal=lecDanger(s,a,id)
if(mal)return mal
const co=s.co[id]
if(s.phase<1&&!s.tours||!vif(s,id)||co.calme>=2*PAS_S)return null
const[cx,cy]=centre(s,s.base[id].k),pres=(o)=>dist2(o.x,o.y,cx,cy)<=9
const j=s.pl.findIndex((o,i)=>o.enJeu&&!amis(a,id,i)&&co.ote[i]>0&&pres(o))
if(j>=0)return lecDit('item:coeur','Défends ton fortin',lecNom(a,j)+' le frappe',desPoint(s,a,s.pl[j].x,s.pl[j].y))
const g=s.ga.find((o)=>!amis(a,id,o.de)&&co.ote[o.de]>0&&pres(o))
return g?lecDit('item:coeur','Défends ton fortin','Les gardes de '+lecNom(a,g.de)+' le frappent',desPoint(s,a,g.x,g.y)):null}// Le bon mur : à deux cases du château, du côté d'où viendra le rival le plus proche, sans faire le tour de la base.
function lecPlaceMur(s,a,id){const k0=s.base[id].k,c=colDe(s,k0),r=ligDe(s,k0),rivaux=s.base.filter((b,i)=>!amis(a,id,i)&&vif(s,i)).map((b)=>centre(s,b.k)),q=centre(s,lecPied(s,id))
let mieux=-1,note=Infinity
for(let dr=-2;dr<=2;dr++)for(let dc=-2;dc<=2;dc++){if(Math.max(Math.abs(dr),Math.abs(dc))<2||!dansGrille(s,c+dc,r+dr))continue
const k=(r+dr)*s.C+c+dc
if(batIci(s,a,id,k).fait!=='mur')continue
const n=Math.min(99,...rivaux.map((o)=>Math.hypot(o[0]-c-dc-0.5,o[1]-r-dr-0.5)))+0.4*Math.hypot(q[0]-c-dc-0.5,q[1]-r-dr-0.5)
if(n<note){note=n;mieux=k}}return mieux}const lecCaisse=(s,a,d,why)=>{const k=lecPres(d,lecCases(s,(o)=>o.g===CHOSE.rocher))
return k<0?null:lecDit('item:carton','Casse une caisse',why||lecPluriel(s.tours?1:s.cases[k].pv,'coup')+' : +'+ROCHER.pierres+' d\'acier',lecCase(s,a,k))}// Un mur, puis la tourelle dessus : les deux premiers gestes de tout le jeu. null quand il sait, ou que ce n'est plus l'heure.
function lecBatis(s,a,id,d,place){const u=s.su[id],b=s.bourse[id].pierre,murs=lecMiennes(s,id,CHOSE.mur),tours=lecMiennes(s,id,CHOSE.tourelle)
if(!murs.length&&!tours.length&&u.mur<LEC_DEUX){if(b<PRIX.mur)return lecCaisse(s,a,d,'Il faut 1 d\'acier pour ton premier mur')
const k=place(s,a,id)// « Ici » seulement quand A le fait vraiment : à la première seconde, on est contre son château et le bouton est grisé.
const ici=k===lecPied(s,id)
if(k>=0)return lecDit('item:mur',ici?'Bâtis un mur ici':'Bâtis un mur',ici?'Bouton « Bâtir » : 1 d\'acier':'Suis la flèche, puis bâtis : 1 d\'acier',lecVa(s,a,id,k))}if(tours.length||u.tourelle>=LEC_DEUX||!murs.length)return null
const manque=PRIX.tourelle-b
if(manque>0)return lecCaisse(s,a,d,'Il manque '+manque+' d\'acier pour ta tourelle')
const k=lecPres(d,murs)
return k<0?null:lecDit('item:tourelle','Monte une tourelle',k===lecPied(s,id)?'Bouton « Bâtir » : 3 d\'acier':'Va sur ton mur, puis bâtis : 3 d\'acier',lecVa(s,a,id,k))}// Ce qui reste utile quand les premiers gestes sont sus. NOTE 2026-12-28 : le guide se taisait dès la première tourelle, la moitié d'un niveau et
// un tiers d'une bataille ; qui découvre le jeu restait planté là, cartons en poche.
function lecEncore(s,a,id,d,place){const b=s.bourse[id].pierre,murs=lecMiennes(s,id,CHOSE.mur),etage=lecEtage(s,a,id,d)
if(etage)return etage
const mal=lecPres(d,lecCases(s,(o)=>batBien(o)&&!o.vole&&o.de===id&&o.pv*2<=BAT_PV[o.g]))
if(mal>=0&&d[mal]<=8&&b>=PRIX.reparer)return lecDit('signe:reparer','Répare '+(s.cases[mal].g===CHOSE.mur?'ton mur':s.cases[mal].g===CHOSE.mine?'ton usine':'ta tourelle'),mal===lecPied(s,id)?'Bouton « Réparer » : 1 d\'acier':'Va dessus, puis répare : 1 d\'acier',lecVa(s,a,id,mal))
const pose=lecPres(d,murs.filter((k)=>batIci(s,a,id,k).fait==='tourelle'))
if(pose>=0)return lecDit('item:tourelle','Encore une tourelle',pose===lecPied(s,id)?'Bouton « Bâtir » : 3 d\'acier':'Va sur ton mur, puis bâtis : 3 d\'acier',lecVa(s,a,id,pose))// Un mur neuf ne sert que s'il peut porter une tourelle, ou s'il reste de quoi en poser un devant elles
const plein=batPlein(s,id,CHOSE.tourelle)>0,k=b>=PRIX.mur+(plein?0:PRIX.tourelle)&&murs.length<(plein?2:4)?place(s,a,id):-1
if(k>=0)return lecDit('item:mur','Encore un mur',k!==lecPied(s,id)?'Suis la flèche, puis bâtis : 1 d\'acier':plein?'Bouton « Bâtir » : 1 d\'acier':'Bâtis, puis encore : une tourelle',lecVa(s,a,id,k))
return b<batBourse(s)-1?lecCaisse(s,a,d):null}// Un métier : les étoiles d'abord, puis le rond. « Tapis » est déjà « je mise tout » à l'étape Paris, juste avant la partie. En aventure il est offert, dès le deuxième niveau.
function lecMetier(s,a,id,d){const prix=atoPrixVoie(s),b=s.bourse[id].eclat,l=s.base[batCoeur(s,id)].socles,plan=lecPlan(s,id)
if(s.voie[id]||(s.ensemble?s.av.niveau<2:!vif(s,id)||s.phase>1))return null
if(b>=prix){const la=l.includes(lecPied(s,id)),k=la?lecPied(s,id):lecPres(d,l)
const reste=lecDuree(a,SOCLE.reste),M=la&&LEC_METIERS[l.indexOf(lecPied(s,id))+1],P=lecPlan(s,id)// Aux tours, le métier se prend par une action passée sans bouger. Marcher jusqu'au rond avec la dernière ne laisse rien : c'est pour le tour d'après.
if(M&&P){const tard=P.t>=TT.temps-1&&P.l[P.t]&&P.l[P.t].l.length>0
return tard?lecDit(M[1],M[0]+' : finis ton tour','Au tour d\'après, n\'en bouge pas',null):s.pl[id].sac&&P.sac<0?lecDit(M[1],M[0]+' : ne bouge plus','Attends dessus : il est à toi',null):lecDit(M[1],M[0]+' : finis ton tour','Bouton « J\'ai fini » : il est à toi',null)}const why=M?(s.ensemble&&M[3])||M[2]:s.tours?'Va sur un rond et finis ton tour dessus':(prix?'Un seul par partie : reste ':'Gratuit : reste ')+reste+' dessus'
return k<0?null:lecDit(M?M[1]:'item:socle',M?M[0]+' ? Reste dessus':'Choisis un métier',why,lecVa(s,a,id,k))}// Une étoile par où passe mon plan est déjà comptée : la redemander montrait une flèche sur ma propre case.
const vu=plan?plan.l.slice(0,plan.t+1).flatMap((t)=>t.l).concat([plan.k]):[]
const pret=lecPres(d,s.sources.filter((q)=>q.n>0).map((q)=>q.k).concat(s.tas.filter((t)=>t.g==='eclat').map((t)=>t.k)).filter((k)=>!vu.includes(k)))
if(pret>=0)return lecDit('item:lueur','Prends une cellule',b?'Encore 1 pour choisir un métier':'Il en faut 2 pour choisir un métier',lecVa(s,a,id,pret))// Aucune de prête : une seule fontaine en prépare une, c'est à celle-là qu'on attend, et l'on dit combien de temps.
const vient=s.sources.find((q)=>q.dans>0&&d[q.k]>=0),k=vient?vient.k:lecPres(d,s.sources.map((q)=>q.k))
if(k<0||(vient&&lecSec(a,vient.dans)>9)||(s.tours&&vu.includes(k)))return null
return lecDit('item:lueur','Attends une cellule',vient?'La station en donne une dans '+Math.max(1,Math.ceil(lecSec(a,vient.dans)))+' s':'La station en donnera une bientôt',lecVa(s,a,id,k))}// L'étage : ce que deviennent les étoiles une fois le métier pris. Sans cette leçon, on les garde en poche jusqu'à la nuit.
function lecEtage(s,a,id,d){const n=s.bourse[id].eclat
if(!s.voie[id])return null
const k=lecPres(d,lecMiennes(s,id,CHOSE.tourelle).filter((q)=>s.cases[q].niv<3&&s.cases[q].pv>=BAT_PV[CHOSE.tourelle]&&PRIX.niveau[s.cases[q].niv+1]<=n))
if(k<0)return null
const prix=PRIX.niveau[s.cases[k].niv+1]
return lecDit('item:etage','Ajoute un étage',(k===lecPied(s,id)?'Bouton « Ajouter » : ':'Sur ta tourelle, ajoute : ')+prix+' cellules',lecVa(s,a,id,k))}function lecSortPret(s,a,id){const q=s.pl[id],P=lecPlan(s,id)
if(!q.sac||q.sac==='raccourci'||(P&&P.sac>=0))return null
const S=lecSort(s,q.sac),v=vise(s,a,id).ref
return v&&!atoVide(s,a,id,q.sac,vise(s,a,id))?lecDit(S.art,'Lance ton module',S.effet,null):null}function lecCoffre(s,a,id,d){if(s.pl[id].sac)return null
const k=lecPres(d,lecCases(s,(o)=>o.g===CHOSE.coffre))
if(k<0||d[k]>9)return null
const S=lecSort(s,s.cases[k].ref),pv=s.cases[k].pv
return lecDit(S.art,'Ouvre le coffre',lecPluriel(pv,'coup')+' : '+S.nom+' tombe, ramasse-le',lecCase(s,a,k))}function lecGardes(s,a,id){const pied=lecPied(s,id),k=s.base[id].k,la=pied===k||dalles(s,k).includes(pied)
if(!vif(s,id)||!s.faits[id].poses||!postes(s,id)||avec(s,id)||s.su[id].garde>=LEC_DEUX)return null// Aux tours, l'appel est une action prévue : la phrase restait la même après l'appui, et un second appui les renvoyait.
const P=lecPlan(s,id)
if(P&&P.l.some((t,j)=>j<P.t&&t.g===TPS_A&&t.ref==='gardes'))return null
return lecDit('signe:avec','Appelle tes gardes',la?'Bouton « Appeler » : ils te suivent':'Contre ton fortin, puis appelle-les',la?null:lecCase(s,a,k))}// Celui qui m'a pris un cœur, tant qu'on peut le lui rendre : son château ouvert et le chemin libre. -1 sinon.
const lecCoupable=(s,a,id,d)=>{const h=s.faits[id].prisPar;return h>=0&&!amis(a,id,h)&&regOuvert(s,h)&&lecPres(d,[s.base[h].k])>=0?h:-1}// Le coupable d'abord, sinon le plus proche des châteaux qu'on peut vraiment frapper maintenant : un cadenas n'est jamais montré comme un but.
function lecAttaque(s,a,id,d){const du=lecCoupable(s,a,id,d),l=s.base.map((b,i)=>(!amis(a,id,i)&&regOuvert(s,i)?b.k:-1)).filter((k)=>k>=0),k=du>=0?s.base[du].k:lecPres(d,l)
if(k<0)return null// Ce qui reste au cœur entamé, moins ce que mon plan lui prend déjà : « 8 coups » du premier au dernier faisait croire qu'on ne lui faisait rien.
const h=s.base.findIndex((b)=>b.k===k),P=lecPlan(s,id),force=s.voie[id]===BELIER?2:1
const pv=(s.co[h].pv%PV.cristal||PV.cristal)-(P?P.l.filter((t,j)=>j<P.t&&t.ref==='c'+h).length*force:0)
return lecDit('item:coeur','Frappe le fortin',(du>=0?lecNom(a,h)+' t\'a pris un cœur : ':'Chez '+lecNom(a,h)+' : encore ')+lecPluriel(Math.max(1,Math.ceil(pv/force)),'coup'),lecCase(s,a,k))}// Quand rien d'autre ne presse. Un château qui ne tient plus qu'à un cœur se garde ; sinon on se place pour ce qui vient. Jamais un blanc avant que
// les trois gestes soient sus (D-600) ; après, le silence (D-619, lecSait).
function lecPlace(s,a,id){const c=s.co[id],chez=s.base[id].k,dalle=dist2(s.pl[id].x,s.pl[id].y,...centre(s,chez))<=6,milieu=desPoint(s,a,s.C/2,s.R/2)
if(vif(s,id)&&(s.phase<2||c.pv>PV.cristal||c.ferme<=0)){const why=c.ferme>0&&!s.tours?'Il rouvre dans '+Math.max(1,Math.ceil(lecSec(a,c.ferme)))+' s : on le frappera':regCran(c.pv)<2?'Il ne lui reste qu\'un cœur':s.phase<1?'Bientôt, on pourra l\'attaquer':'Tes gardes et toi, ensemble'
return lecDit('item:coeur','Garde ton fortin',why,dalle?null:lecCase(s,a,chez))}return s.phase===2?lecDit('item:nuit','Va vers le centre','Bientôt, seul le milieu reste clair',dist2(s.pl[id].x,s.pl[id].y,s.C/2,s.R/2)<=16?null:milieu):lecRival(s,a,id)}// Payée une fois, elle paie tout le reste : elle passe donc avant les étoiles, mais jamais avant la première tourelle.
function lecUsine(s,a,id,d){if(s.su[id].usine||s.bourse[id].pierre<PRIX.mine||lecMiennes(s,id,CHOSE.mine).length)return null
const k=lecPres(d,s.base[id].filons.filter((c)=>!s.cases[c]))
if(k<0)return null
const why=k===lecPied(s,id)?'Bouton « Bâtir » : 3 d\'acier':s.tours?'3 d\'acier. Elle en fabrique chaque tour':'3 d\'acier. Puis +1 toutes les '+lecDuree(a,MINE.cadence)
return lecDit('item:mine','Bâtis une usine',why,lecVa(s,a,id,k))}function lecGuideBataille(s,a,id){const d=lecLoin(s,a,id),P=lecPlan(s,id),batit=s.phase<2&&vif(s,id),attaque=s.phase===1||(s.phase===2&&!balDepuisNuit(s))// Il sait : le guide ne parle plus que du danger (lecPresse, avant) et de qui lui a pris un cœur.
if(lecSait(s,id))return attaque&&lecCoupable(s,a,id,d)>=0?lecAttaque(s,a,id,d):null
const dit=(batit&&(lecBatis(s,a,id,d,lecPlaceMur)||lecEtage(s,a,id,d)||(s.phase===0&&lecUsine(s,a,id,d))))||lecSortPret(s,a,id)||(s.phase===0&&lecMetier(s,a,id,d))||(attaque&&s.bourse[id].eclat>=PRIX.voie&&lecMetier(s,a,id,d))||(attaque&&(lecGardes(s,a,id)||lecAttaque(s,a,id,d)))||(!balDepuisNuit(s)&&lecCoffre(s,a,id,d))||(batit&&(lecMetier(s,a,id,d)||lecUsine(s,a,id,d)))
if(dit)return dit
const suite=(batit&&lecEncore(s,a,id,d,lecPlaceMur))||(P&&P.t>0?lecDit('signe:pret','Finis ton tour','Ou choisis encore '+lecPluriel(TT.temps-P.t,'action'),null):null)
return suite||lecPlace(s,a,id)}// ----- L'aventure -----
const lecChemins=(s)=>nivPortes(s,s.av.vague).flatMap((i)=>nivCases(nivTracer(s,i)))// Là où une tourelle verrait le plus de chemin, jamais dessus : elle y serait la première rongée.
function lecPlaceTour(s,a,id){const route=lecChemins(s),q=centre(s,lecPied(s,id)),vues=[]
for(let k=0;k<s.cases.length;k++){if(s.decor[k]!=='.'||s.cases[k]||route.includes(k))continue
const c=colDe(s,k),r=ligDe(s,k)
let n=-0.6*Math.hypot(q[0]-c-0.5,q[1]-r-0.5)
for(const v of route)if(dist2(c,r,colDe(s,v),ligDe(s,v))<=9)n++
vues.push([n,k])}const bon=vues.sort((u,v)=>v[0]-u[0]||u[1]-v[1]).slice(0,12).find((v)=>batIci(s,a,id,v[1]).fait==='mur')
return bon?bon[1]:-1}function lecCalmeAventure(s,a,id,d){const v=s.av,N=nivDe(s),c=s.co[0],q=s.pl[id],pause=v.etat==='accalmie'
if(pause&&c.pv<c.max&&(v.rendu||0)<AV.renduMax&&s.bourse[id].pierre>=AV.rendre){const la=batIci(s,a,id,lecPied(s,id)).fait==='rendre'
return lecDit('item:coeur','Répare le fortin',la?'Bouton « Réparer » : 5 d\'acier':'Contre lui, puis répare : 5 d\'acier',la?null:lecCase(s,a,s.base[0].k))}const dit=lecMetier(s,a,id,d)||lecBatis(s,a,id,d,lecPlaceTour)||lecEtage(s,a,id,d)
if(dit)return dit
if(pause&&aveVote(N)){const l=(N.ponts?N.ponts.map((p)=>p.borne):N.etendards.bornes).map(nivK)
if(!l.some((k)=>dist2(q.x,q.y,...centre(s,k))<=1.44))return lecDit(LEC_ART.drapeau,'Va sur une dalle','Tu votes : '+(N.ponts?'ce pont sera coupé':'elle choisit leur chemin'),lecCase(s,a,lecPres(d,l)<0?l[0]:lecPres(d,l)))}if(v.bloc&&!v.bloc.n)return lecDit('item:lueur','Pousse le convoi','Reste contre lui : il donne 3 cellules',desPoint(s,a,v.bloc.x,v.bloc.y))
if(lecSait(s,id))return null
const e=lecPres(d,s.tas.filter((t)=>t.g==='eclat').map((t)=>t.k))
if(e>=0&&s.voie[id]&&s.bourse[id].eclat<MAX.eclat)return lecDit('item:lueur','Prends une cellule','Il en faut 2 pour ajouter un étage',lecCase(s,a,e))
return lecCoffre(s,a,id,d)||lecEncore(s,a,id,d,lecPlaceTour)||lecPoste(s,a,id,d,'Attends la vague ici')}// Collé à sa tourelle, on la sert : c'est la meilleure place en attendant, et pendant.
function lecPoste(s,a,id,d,mot){const T=lecPres(d,lecMiennes(s,id,CHOSE.tourelle)),q=s.pl[id],h=s.base[0].k
if(T<0)return lecDit('item:coeur','Garde le fortin','Frappe ce qui s\'en approche',dist2(q.x,q.y,...centre(s,h))<=6?null:lecCase(s,a,h))
const la=dist2(q.x,q.y,...centre(s,T))<=AVE_COLLE*AVE_COLLE
return lecDit('item:tourelle',la?mot:'Tiens-toi à ta tourelle',la?'Ta tourelle tire 2 fois plus vite':'Elle tire 2 fois plus vite',la?null:lecCase(s,a,T))}function lecGuideAventure(s,a,id){const v=s.av,mal=lecDanger(s,a,id)
if(mal&&(aveCalme(v)||v.etat==='vague'))return mal
const q=s.pl[id],d=lecLoin(s,a,id)
if(aveCalme(v))return lecCalmeAventure(s,a,id,d)
if(v.etat!=='vague')return null
const[hx,hy]=centre(s,s.base[0].k),visible=s.te.filter((t)=>t.pv>0&&t.etat!=='sous')
const pres=visible.filter((t)=>dist2(t.x,t.y,hx,hy)<=4.9).sort((t,u)=>dist2(t.x,t.y,q.x,q.y)-dist2(u.x,u.y,q.x,q.y))[0]// La parade d'un monstre neuf tient le temps de ses deux premières vagues ; celle d'un boss, tout le combat.
const neuf=s.te.find((t)=>t.pv>0&&(BOS[t.g]||(v.vague<LEC_DEUX&&NIV_NEUF[v.niveau]===t.g)))
if(neuf){const M=LEC_MONSTRES[neuf.g];return lecDit(M[1],M[2],M[3],desPoint(s,a,neuf.x,neuf.y))}if(pres)return lecDit('item:coeur','Défends le fortin',LEC_MONSTRES[pres.g][0]+' tout près : '+(pres.g==='V'?'frappe-le de dos':'frappe-le'),desPoint(s,a,pres.x,pres.y))
const L=v.meca&&v.vague<LEC_DEUX?v.meca.lanternes.filter((l)=>l.t===0):[]
if(L.length&&!nivDe(s).veille)return lecDit('signe:lanterne','Allume la balise','Sans elle, tes tourelles ne visent pas',lecCase(s,a,lecPres(d,L.map((l)=>l.k))<0?L[0].k:lecPres(d,L.map((l)=>l.k))))
if(lecSait(s,id))return null
return lecBatis(s,a,id,d,lecPlaceTour)||lecSortPret(s,a,id)||(v.sert[id]<0&&lecEncore(s,a,id,d,lecPlaceTour))||lecPoste(s,a,id,d,'Reste ici')}// Hors du terrain : qui m'a battu, quand et où je reviens, et si mon butin m'attend.
function lecAttend(s,a,id){const q=s.pl[id],u=s.su[id],n=s.tours?lecPluriel(Math.max(1,q.retour),'tour'):Math.max(1,Math.ceil(lecSec(a,q.retour)))+' s'
if(q.sorti)return null
const butin=!s.ensemble&&s.tas.some((t)=>dist2(...centre(s,t.k),q.x,q.y)<=2)
return lecDit('signe:vie',u.par>=0?'Battu par '+lecNom(a,u.par):'Tu es tombé',(butin?'Ton butin est resté là. Retour : ':'Retour au fortin : ')+n,null)}
/*
	* Aux tours, un ordre que le plan ne peut plus tenir devient « Finis ton tour ». NOTE 2026-12-29 : cases épuisées, la flèche montrait encore une
	* étoile tout le chrono ; et revenir sur ses pas rend l'étoile prise en route (tpsAvance), si bien que deux conseils opposés alternaient.
	*/
function lecTenable(s,a,id,dit){const P=lecPlan(s,id)
if(!P||!dit)return dit
const q=s.pl[id],sort=q.sac&&P.sac<0&&!(P.lu&&P.lu.vide),fini=(why)=>lecDit('signe:pret','Finis ton tour',sort?'Attends la cloche, ou lance ton module':why,null)
if(!dit.at)return dit.text==='Finis ton tour'&&sort?fini(''):['Garde','Va','Attends'].includes(dit.text.split(' ')[0])?fini('Bouton « J\'ai fini »'):dit
const[x0,y0]=desPoint(s,a,0,0),[x1,y1]=desPoint(s,a,1,1),k=caseDe(s,(dit.at[0]-x0)/(x1-x0),(dit.at[1]-y0)/(y1-y0))
if(k<0)return dit
const T=P.l[P.t],avant=P.t>0&&!T.l.length&&!P.l[P.t-1].g?P.l[P.t-1]:T,max=tpsPas(s,a,id),bord=voisines(s,k)
if(bord.includes(P.k)&&tpsVoit(s,a,id,k,P))return dit
const buts=tpsOuvert(s,a,id,k,P)?[k]:bord,l=buts.map((v)=>tpsChemin(s,a,id,P.k,v,s.cases.length,P)).filter((v)=>v).sort((u,v)=>u.length-v.length)[0]
if(!l)return fini('Le chemin est fermé pour l\'instant')
if(!l.length)return dit
const butin=tpsButin(s,id,avant.l)
if(butin&&(avant.l.includes(l[0])||l[0]===avant.de))return fini('Butin pris : la suite au tour d\'après')
if(P.t<TT.temps-1||T.l.length<max||(!butin&&tpsChemin(s,a,id,T.de,l[0],max,P)))return dit
return fini('« J\'ai fini » : la suite au tour d\'après')}function lecGuide(s,p,a){const id=p.id
if(s.done||s.scene>0)return null
if(!s.pl[id].enJeu)return lecAttend(s,a,id)// Le tour choisi, l'ordre d'avant restait écrit : on recommençait à bouger.
const P=lecPlan(s,id)
if(P&&(P.fini||P.t>=TT.temps))return lecDit('signe:pret','Ton tour est prêt','Les autres choisissent encore',null)
if(!lecLibre(s,id))return null
return s.ensemble?lecGuideAventure(s,a,id):s.tours?lecTenable(s,a,id,lecPresse(s,a,id)||(P.lu||{}).dit||null):lecPresse(s,a,id)||lecGuideBataille(s,a,id)}// ----- Les repères : le nom d'une chose, là où elle est, au moment où elle commence à compter -----
const lecMarque=(s,a,x,y,o)=>{const[u,v]=desPoint(s,a,x,y);return Object.assign({x:u,y:v,r:desU(desVue(s,a))*(o.taille||0.5),text:o.text,art:o.art,gain:o.gain},o.p?{p:o.p}:{})}
const lecSurCase=(s,a,k,o)=>{const[x,y]=centre(s,k);return lecMarque(s,a,x,y,o)}// Sur son rond, un métier porte son nom : seulement pour qui peut le payer et se tient chez lui.
function lecRonds(s,a){const out=[]
for(const p of a.players){const q=s.pl[p.id],b=s.base[batCoeur(s,p.id)]
if(p.level||!q.enJeu||s.voie[p.id]||out.length||s.bourse[p.id].eclat<atoPrixVoie(s)||(s.ensemble?s.av.niveau<2||!aveCalme(s.av):!vif(s,p.id)))continue
if(dist2(q.x,q.y,...centre(s,b.k))>20)continue
b.socles.forEach((k,i)=>out.push(lecSurCase(s,a,k,{text:LEC_METIERS[i+1][0],art:LEC_METIERS[i+1][1],p:s.ensemble?null:p})))}return out}function lecRepereBataille(s,a){const{la,l}=lecHeures(s),tot=(h)=>la>=l[h]&&(s.tours?la-l[h]<1:lecSec(a,la-l[h])<LEC_REPERE),out=[]// Seulement chez les rivaux de qui joue vraiment, et au début de l'attaque : sur son propre château, « À casser » disait l'inverse. Le nom du
// maître, les cœurs, le cadenas et ses secondes sont déjà sur chacun.
const gens=a.players.filter((p)=>!p.level&&!s.pl[p.id].sorti)
if(tot(1)&&s.base.length<5)s.co.forEach((c,i)=>{if(regOuvert(s,i)&&!gens.some((p)=>amis(a,p.id,i))&&gens.length<2)out.push(lecSurCase(s,a,s.base[i].k,{taille:1.85,text:'À casser',art:LEC_ART.cible}))})// Le contour qui paraît avant la nuit est un abri, pas une place à bâtir ; et tant qu'il fait nuit aux tours, on redit où se tenir : le clair
// rétrécit à chaque tour. Pointé sur le bord du haut : au milieu, l'étiquette couvrait ceux qui s'y battent.
const vient=desProchainClair(s,a),part=vient?vient[0]:s.clair// Au large du contour, par sa demi-largeur : contre lui, elle chevauchait le bord qu'elle annonce. Quand le clair n'a plus la place de la porter, elle se tait.
const loge=s.tours||!vient||s.clair>0.6
if(part>0&&loge&&(vient||la>=l[3]))out.push(lecMarque(s,a,s.C/2,vient&&s.R*part<5?s.R/2:s.R/2*(1-part),{taille:vient&&s.R*part<5?Math.max(s.R,s.C)*part/2:0.1,text:vient?'Abri la nuit':'Reste ici',art:'item:nuit'}))
if(la-l[0]>(s.tours?1:LEC_REPERE*PAS_S))return out// L'une après l'autre, et après l'annonce : à la première seconde, cinq étiquettes se posaient ensemble sous « BÂTISSEZ » et l'on n'en lisait aucune.
const sec=s.tours?5:lecSec(a,la-l[0]),un=sec>=1.5&&sec<6.5,deux=s.tours||sec>=6// À plus de quatre, une seule de chaque : trois fois le même mot couvrait les plans et les pseudos.
const serre=s.base.length>4
if(deux)for(const q of serre?s.sources.slice(Math.floor(s.sources.length/2)).slice(0,1):s.sources)out.push(lecSurCase(s,a,q.k,{text:'Cellules',art:'item:lueur'}))// Une caisse près de deux châteaux au plus : le reste du terrain se comprend dès la première, et quatre fois le même mot cachait les plans.
// Aux tours, une seule et loin des châteaux : elle cachait les actions que chacun prépare chez lui.
const vues=[],pris=s.sources.map((q)=>q.k).concat(s.base.flatMap((b)=>[b.k,...b.filons]))
if(un)for(const b of s.base.slice(0,s.base.length>2||s.tours?1:2)){const[x,y]=s.tours||serre?[s.C/2,s.R/2]:centre(s,b.k)
let k=-1,note=Infinity// Une caisse à l'écart : collée à une fontaine ou à un coin d'usine, son étiquette passait pour le nom de l'autre.
for(const c of lecCases(s,(o)=>o.g===CHOSE.rocher)){const n=dist2(x,y,...centre(s,c))+(pris.some((q)=>dist2(...centre(s,q),...centre(s,c))<6)?400:0);if(n<note&&!vues.includes(c)){note=n;k=c}}if(k>=0){vues.push(k);out.push(lecSurCase(s,a,k,{text:'Caisse',art:'item:carton',gain:'+2'}))}}// Celui de qui tient une manette, deux au plus ; à huit, un seul : ailleurs, « 3 » en pointillé restait sans nom.
if(deux)for(const p of(gens.length?gens:a.players).slice(0,serre?1:2)){const k=s.base[p.id].filons.find((c)=>!s.cases[c]);if(k!==undefined)out.push(lecSurCase(s,a,k,{text:'Coin d\'usine',art:'item:mine'}))}return out}function lecRepereAventure(s,a){const v=s.av,N=nivDe(s),out=[],debut=lecSec(a,v.t)<LEC_REPERE// Une seule, et vraiment éteinte : « À allumer » se lisait sur une lanterne pleine de lumière. Pleine, elle ne demande rien.
const L=v.meca&&!N.veille&&(aveCalme(v)||v.etat==='vague')?v.meca.lanternes.filter((l)=>l.t<=0).slice(0,1):[]
for(const l of L)out.push(lecSurCase(s,a,l.k,{text:'À allumer',art:'signe:lanterne'}))
if(aveCalme(v)){// « Sortie » là où les automates vont sortir. NOTE 2026-12-29 (2.16.0) : « Entrée » se lisait comme la touche du clavier, « Grotte » datait des monstres, et « Sas » est le mot du Porteur, dont les sas se frappent, pas ceux-ci. Le nom du boss, lui, est dans la bande.
nivPortes(s,v.vague).forEach((i)=>out.push(lecSurCase(s,a,nivK(N.portes[i].k),{text:'Sortie',art:LEC_ART.monstre})))
if(nivAntreOuvert(N,v.vague))out.push(lecSurCase(s,a,nivK(nivAntre(N)),{text:'Sortie',art:LEC_MONSTRES[N.boss.g][1]}))
if(v.bloc)out.push(lecMarque(s,a,v.bloc.x,v.bloc.y,{text:'Convoi',art:'item:lueur',gain:'+3'}))
if(v.etat==='accalmie'&&aveVote(N))for(const b of N.ponts?N.ponts.map((p)=>p.borne):N.etendards.bornes)out.push(lecSurCase(s,a,nivK(b),{text:'Vote',art:LEC_ART.drapeau}))
if(debut)for(const k of lecCases(s,(o)=>o.g===CHOSE.rocher).slice(0,2))out.push(lecSurCase(s,a,k,{text:'Caisse',art:'item:carton',gain:'+2'}))
return out}if(v.etat!=='vague')return out// Un nom par espèce présente : la nouvelle d'abord, et le premier Marcheur seulement au tout premier niveau.
const vues=[]
for(const t of s.te){// Un boss porte déjà son nom dans la bande du haut : l'étiquette le répétait en couvrant le combat.
if(t.pv<=0||vues.includes(t.g)||BOS[t.g]||!(NIV_NEUF[v.niveau]===t.g||(v.niveau===1&&v.vague===0)))continue
vues.push(t.g)
out.push(lecMarque(s,a,t.x,t.y,{text:LEC_MONSTRES[t.g][0],art:LEC_MONSTRES[t.g][1],taille:0.7}))}return out}// La ligne des sorts du jour, sous le terrain : une étiquette de la dernière rangée venait s'y poser et en cachait un nom.
const lecSousTerrain=(s,a)=>{const v=desVue(s,a),F=desCadre(v),y=F.y+F.h-DES_LIGNE/2
return desAJour(v)?[0,1,2,3,4].map((i)=>({x:F.x+F.w*(i+0.5)/5,y:y+10,r:16})):[]}// La plaque d'un château (nom et cœurs) : deux ronds côte à côte en gardent toute la largeur. NOTE 2026-12-28 : à trois par château, huit châteaux
// dépassaient les 32 zones que garde le noyau (Y44), et la ligne des sorts, donnée en dernier, n'était plus gardée.
const lecPlaques=(s,a)=>{const v=desVue(s,a),u=desU(v);return s.base.flatMap((b,i)=>{const q=desPlaque(v,a,i,u);return q?[-0.5,0.5].map((d)=>({x:q[0]+d*q[2],y:q[1],r:q[3]})):[]})}
function lecRepere(s,a){if(s.done||s.scene>0)return[]
const out=lecRonds(s,a)// Quand la ligne du bas nomme déjà les sorts, un coffre ne dit le sien qu'à qui joue, les mains vides, et s'en approche : trois étiquettes en
// permanence couvraient des joueurs et des châteaux.
const ligne=!s.ensemble&&desAJour(desVue(s,a)),gens=a.players.filter((p)=>!p.level&&s.pl[p.id].enJeu&&!s.pl[p.id].sac)// La nuit, plus aucun : dans le noir, un coffre nommé en clair attirait dehors et couvrait la vie de ceux qui se battent.
// Un seul nom par sort : huit coffres nommés deux fois cachaient le terrain. L'étiquette garde l'image du sort, car
// au milieu d'une rangée le noyau la pose parfois au-dessus du coffre voisin ; elle vise d'abord un coffre dégagé.
const noms=[],coffres=s.clair<1&&!s.ensemble?[]:lecCases(s,(o)=>o.g===CHOSE.coffre),serre=(k)=>k>=s.C&&coffres.includes(k-s.C)
for(const k of coffres.filter((q)=>!serre(q)).concat(coffres.filter(serre))){const q=lecSort(s,s.cases[k].ref)
if(noms.includes(q.nom)||(ligne&&!gens.some((p)=>dist2(s.pl[p.id].x,s.pl[p.id].y,...centre(s,k))<12)))continue
noms.push(q.nom)
out.push(lecSurCase(s,a,k,{text:q.nom,art:q.art}))}const pose=s.zones.find((z)=>z.g==='coffre')
if(pose)out.push(lecMarque(s,a,pose.x,pose.y,{text:'Coffre',art:'item:coffre',gain:s.tours?undefined:Math.max(1,Math.ceil(lecSec(a,pose.t)))+'s'}))// Une zone sans mot réserve la place d'un château : aucun repère ne se pose sur ses vies ni sur sa cible. Ni sur une porte qui va s'ouvrir.
const portes=s.ensemble&&aveCalme(s.av)?nivPortes(s,s.av.vague).map((i)=>lecSurCase(s,a,nivK(nivDe(s).portes[i].k),{taille:1.1})):[]// Une étiquette de coffre posée sur la caisse ou le coffre d'à côté nommait la mauvaise chose : mieux vaut pas d'étiquette, le sort est peint dessus.
const pres=lecCases(s,(o,k)=>(o.g===CHOSE.coffre||o.g===CHOSE.rocher)&&coffres.some((q)=>dist2(...centre(s,q),...centre(s,k))<=5)).slice(0,12)
return out.concat(s.ensemble?lecRepereAventure(s,a):lecRepereBataille(s,a)).slice(0,10).concat(portes,s.base.map((b)=>lecSurCase(s,a,b.k,{taille:1.4})),lecSousTerrain(s,a),lecPlaques(s,a),pres.map((k)=>lecSurCase(s,a,k,{taille:0.36})))}// ----- Ce que fait chaque bouton, à cet instant -----
// Ce que la case demanderait si l'on pouvait payer : c'est ce mot qui reste écrit, grisé, avec ce qui manque.
const LEC_GESTES={mur:['Bâtir un mur','item:mur','pierre'],tourelle:['Bâtir une tourelle','item:tourelle','pierre'],niveau:['Ajouter un étage','item:etage','eclat'],mine:['Bâtir une usine','item:mine','pierre'],reparer:['Réparer','signe:reparer','pierre'],rendre:['Réparer le fortin','item:coeur','pierre'],gardes:['Appeler 2 gardes','signe:avec',''],}
const LEC_NON={occupe:'Case prise',ici:'Pas ici',haut:'Au maximum',voie:'Sans métier',tard:'Fini de bâtir'}
function lecGeste(s,a,id,k){const c=batCoeur(s,id),b=s.base[c],o=k<0?null:s.cases[k]
if(vif(s,c)&&k>=0&&(k===b.k||dalles(s,b.k).includes(k)))return'gardes'// Sur ce qui est à un allié, comme sur une usine finie, il n'y a jamais qu'une chose à faire : réparer.
if(batBien(o)&&!o.vole&&amis(a,id,o.de))return o.pv<BAT_PV[o.g]||o.de!==id||o.g===CHOSE.mine?'reparer':o.g===CHOSE.mur?'tourelle':'niveau'
return s.base.some((q,i)=>q.filons.includes(k)&&(s.ensemble||i===id))?'mine':'mur'}const lecPrix=(niv,fait)=>(fait==='niveau'?PRIX.niveau[Math.min(3,(niv||0)+1)]:fait==='rendre'?AV.rendre:PRIX[fait]||0)
function lecBoutonA(s,a,id,r){const P=lecPlan(s,id),lu=P&&P.lu&&P.lu.k===r.k?P.lu:null,fait0=r.fait||(lu?lu.geste:lecGeste(s,a,id,r.k)),[mot,art,mat]=LEC_GESTES[fait0]
const n=r.prix&&r.fait?r.prix:lecPrix(lu?lu.niv:s.cases[r.k]?s.cases[r.k].niv:0,fait0)
let text=mot,no=LEC_NON[r.non]||''
if(fait0==='gardes'){const la=postes(s,id),suite=avec(s,id)
text=la||!suite?'Appeler '+lecPluriel(la===1?1:2,'garde'):'Renvoyer les gardes'
if(r.non)no=!garQuota(s,a,id)||(!la&&!suite)?'Aucun garde':'Bâtis d\'abord'}else if(r.non==='manque')no='Il manque '+r.n
else if(r.non==='plein')no=r.n+' sur '+r.n
else if(r.non==='ici'&&!vif(s,batCoeur(s,id)))no='Sans fortin'
else if(r.non&&fait0==='reparer')no='Rien d\'abîmé'// Au premier niveau, aucun rond ne donne de métier : « Sans métier » le faisait chercher.
else if(r.non==='voie'&&s.ensemble&&s.av.niveau<2)no='Dès le niveau 2'
if(!r.non&&fait0==='reparer'){const o=s.cases[r.k];text=s.voie[id]===REMPART?'Réparer tout':'Réparer'+(o&&!lu?' : +'+Math.min(2,BAT_PV[o.g]-o.pv):'')}return{text,art,cost:n&&mat?{art:mat==='eclat'?'item:lueur':'item:carton',n}:null,ok:!r.non,no}}// Les refus du piège dans l'ordre exact de la règle (atoPiege), sans rien poser. Aux tours, il n'y a pas de piège : B y finit le tour.
function lecPiegeNon(s,a,id,k){const n=biens(s,id)
if(k<0||s.decor[k]!=='.'||atoTenu(s).includes(k)||(!s.ensemble&&proche(s,a,k,id)))return['ici',0]
if(s.cases[k]||atoPiegeEn(s,k))return['occupe',0]
if(batPromise(s,k))return['ici',0]
if(n.pieges>=MAX.pieges)return['plein',MAX.pieges]
if(!s.ensemble&&n.total>=MAX.biens)return['plein',MAX.biens]
return s.bourse[id].pierre<PRIX.piege?['manque',PRIX.piege-s.bourse[id].pierre]:null}function lecBoutonB(s,a,id,k){const q=s.pl[id],P=lecPlan(s,id)
if(P&&P.fini)return P.sac>=0?{text:'Reprendre le module',art:lecSort(s,q.sac).art,ok:true}:{text:'Je continue',art:'signe:essais',ok:true}
if(P&&(P.sac>=0||!q.sac||P.t>=TT.temps||(P.lu&&P.lu.vide)))return{text:'J\'ai fini',art:'signe:pret',ok:true}
if(q.sac){const S=lecSort(s,q.sac),non=P?!!P.lu&&P.lu.vide:atoVide(s,a,id,q.sac,vise(s,a,id))// Le vrai manque : contre les monstres, la tourelle est là mais intacte ; ailleurs, elle est trop loin (ATO.cle.loin).
const no=!non?'':q.sac==='froisse'?'Rien à casser':q.sac!=='cle'?'Pas de tourelle':s.ensemble&&!atoSerrures(s,a,id).length?'Rien d\'abîmé':'Aucune à '+ATO.cle.loin+' cases'
return{text:q.sac==='raccourci'&&!s.ensemble&&!vif(s,id)?'Lancer : vers le centre':'Lancer : '+S.nom,art:S.art,ok:!non,no}}if(q.muetB>0&&!s.tours)return{text:'Poser un piège',art:'item:piege',ok:false,no:'Un instant'}
const non=lecPiegeNon(s,a,id,k),n=non?non[1]:0
return{text:'Poser un piège',art:'item:piege',cost:{art:'item:carton',n:PRIX.piege},ok:!non,no:!non?'':non[0]==='manque'?'Il manque '+n:non[0]==='plein'?n+' sur '+n:LEC_NON[non[0]]}}function lecActes(s,p,a){const id=p.id,q=s.pl[id],P=lecPlan(s,id)
const muet=q.sorti?'Éliminé':!q.enJeu?'À terre':s.tours&&!P?'Regarde l\'écran':P&&P.t>=TT.temps?'Actions prêtes':''
const dort=(text)=>({text,ok:false,no:muet})// Aux tours, on finit ou l'on se ravise même quand les trois actions sont prêtes : ce bouton-là reste vivant.
// Un éliminé garde un geste, désigner sa cible, que tout l'écran voit (84, dgeCibles) : rien ne le lui disait, et le joystick paraissait mort (B18, T11).
if(q.sorti)return{a:{text:'Joystick : ta cible',ok:false,no:muet},b:dort(s.tours?'Module ou fini':'Module ou piège')}
if(muet)return{a:dort('Bâtir'),b:P&&q.enJeu?lecBoutonB(s,a,id,P.k):dort(s.tours?'Module ou fini':'Module ou piège')}
const k=lecPied(s,id),r=P?P.ici||batIci(s,a,id,k):ici(s,p,a)
return{a:lecBoutonA(s,a,id,r),b:lecBoutonB(s,a,id,k)}}// ---------- 79 : la palette, la lumière et la matière (préfixe lum) ----------
// Le socle du dessin : 80 à 89 y prennent leurs couleurs, leurs ombres et leurs volumes. Mode d'emploi : notes/SOCLE-carton.md du chantier.
// NOTE 2026-12-29 (2.16.0, D-615) : le terrain était un livre de papier clair aux contours d'encre ; adultes, les joueurs le trouvaient enfantin.
// C'est maintenant un plateau vu de haut, éclairé par une seule source, en haut à gauche et basse : le soleil du soir, puis la lune. Aucune forme
// n'a de contour : elle se détache par sa face claire, sa face sombre et l'ombre qu'elle porte à droite.
// Un dessin ne change jamais l'état, et n'a aucun hasard : ses irrégularités viennent d'une graine fixe.
// La palette unique : une teinte qui n'est pas ici, dans LUM_MAT ou dans la couleur d'un joueur n'a rien à faire sur le terrain. La couleur vive
// appartient aux joueurs ; l'ambre à la ressource, le rouge au danger, le violet aux modules.
const D={encre:'#0b0f14',noir:'#06080b',table:'#0b0f14',panneau:'#141b23',filet:'#33414e',ombre:'#080c18',creme:'#e9eff3',sourd:'#93a4b1',kraft:'#a8a08c',lueur:'#fff1d6',flamme:'#ff7a2e',ambre:'#ffb445',ambre2:'#8a4f14',danger:'#ff4438',soin:'#5fe08e',module:'#b18bff',or:'#ffcf57',lisiere:'#b9cdd8',cendre:'#7a848c',cendre2:'#363e45',sapin:'#5f6a52',sapin2:'#1b2424',roche2:'#262a31',crete2:'#33292a',camps:['#ffc857','#5fd0ff'],                                                     // les deux équipes : theme.sides de 90 porte les mêmes
eau:['#0a1420','#14283a','#2f5068','#9fc0d0'],}
const desRnd=(i)=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}// Appelée des centaines de fois par image : les trois voies se lisent d'un seul nombre, sans découper le texte.
const desMix=(a,b,k)=>{const p=parseInt(a.slice(1,7),16),q=parseInt(b.slice(1,7),16),m=(d)=>Math.round((p>>d&255)*(1-k)+(q>>d&255)*k)
return'#'+(0x1000000+m(16)*65536+m(8)*256+m(0)).toString(16).slice(1)}// La clarté d'une couleur, de 0 à 1, comme l'œil la voit : elle choisit l'encre d'un mot et le fond d'une dalle.
const desClarte=(c)=>{const p=parseInt(c.slice(1,7),16),v=(d)=>Math.pow((p>>d&255)/255,2.2);return 0.2126*v(16)+0.7152*v(8)+0.0722*v(0)}// ---------- L'heure ----------
// Les matières, sous une lumière neutre : dessus clair, dessus, flanc clair, flanc sombre, liseré. L'heure les réchauffe ou les refroidit.
const LUM_MAT={sombre:['#69747d','#3c464e','#353e45','#101418','#a9b6bf'],       // tôle sombre : tout ce qui se bâtit
acier:['#b3bec6','#66727b','#5b6670','#1f262c','#eaf1f5'],        // acier nu : canons, mâts, outils, ce qui bouge
beton:['#8b8e8c','#5a5f61','#444a4d','#181c20','#c6cac6'],        // béton : murs, socles
caisse:['#93a3a3','#64746f','#48544f','#1a211f','#dbe6e2'],       // conteneur d'acier gris vert, à tout le monde : froid, il se détache d'un sol ocre
rouille:['#8a7a63','#51463a','#40372f','#131110','#c4ae8c'],      // les automates de l'aventure
roche:['#9a8a76','#5a5048','#4a4340','#15161b','#d8c4a4'],module:['#5f5480','#372f4f','#2c2740','#0d0b15','#b9a8ea'],       // coffre d'un module
}
const LUM_NOMS=Object.keys(LUM_MAT)// Quatre heures : le soleil rasant (on bâtit), le soleil sur l'horizon (l'attaque s'ouvre), l'heure bleue (tout s'use), la nuit. La source ne
// change jamais de côté : une ombre qui tourne ferait chercher où est la lumière. sx, sy : où part l'ombre pour une unité de haut ; sa : sa force.
// clair, kc : couleur et force du jour sur ce qu'il touche ; froid, kf : de même dans l'ombre. lampe : ce que valent les lampes, de 0 à 1.
// NOTE 2026-12-29 : chaque heure a sa couleur franche, ocre orangé, violet rouille, bleu acier, bleu nuit. Bâtir et attaquer se ressemblaient, et
// l'heure bleue n'était que grise.
const LUM_HEURES=[{page:'#99683f',page2:'#614736',page3:'#2b2a3c',trait:'#ffdcae',clair:'#ffb469',kc:0.3,froid:'#1a2244',kf:0.3,sx:1.3,sy:0.42,sa:0.5,lampe:0.4,eau:0,teinte:'#c98a5e'},{page:'#8a4c42',page2:'#4d3544',page3:'#231f38',trait:'#ffbfa0',clair:'#ff8a52',kc:0.3,froid:'#1a1c48',kf:0.36,sx:1.7,sy:0.5,sa:0.52,lampe:0.65,eau:0.12,teinte:'#8a5a58'},{page:'#435a72',page2:'#2a3b51',page3:'#131b2c',trait:'#bcd0e6',clair:'#d3a08a',kc:0.17,froid:'#101a3a',kf:0.42,sx:1.45,sy:0.46,sa:0.46,lampe:0.85,eau:0.26,teinte:'#3a4060'},{page:'#33455a',page2:'#212e3e',page3:'#0e141e',trait:'#b9cdd8',clair:'#a9c6dd',kc:0.16,froid:'#0c1424',kf:0.42,sx:1.1,sy:0.42,sa:0.52,lampe:1,eau:0.38,teinte:'#1f2b39'},]// La lumière d'une heure de 0 à 3 : ce que reçoit tout dessin sous le nom L (ou o.lum). Ses matières sont calculées une fois par image.
function lumA(h){const i=Math.max(0,Math.min(2,Math.floor(h))),k=h-i,A=LUM_HEURES[i],B=LUM_HEURES[i+1],L={h,mat:{}}
for(const n of Object.keys(A))L[n]=typeof A[n]==='string'?(k?desMix(A[n],B[n],k):A[n]):A[n]*(1-k)+B[n]*k
for(const n of LUM_NOMS){const M=LUM_MAT[n]
L.mat[n]=[desMix(M[0],L.clair,L.kc),desMix(M[1],L.clair,L.kc*0.45),desMix(M[2],L.froid,L.kf*0.5),desMix(M[3],L.froid,L.kf),desMix(M[4],L.clair,0.5)]}return L}// Pour une image fixe (aide, tuile, couverture), ou une chose dessinée sans heure.
const LUM_JOUR=lumA(0.35),LUM_SOIR=lumA(1.5),LUM_NUIT=lumA(3)
const lumMat=(L,nom)=>(L&&L.mat?L:LUM_JOUR).mat[nom]// ---------- Les couleurs d'un joueur ----------
// v sa couleur, c son haut éclairé, m et s ses deux ombres, w presque blanc (voyants, liserés), d et n le fond de sa plateforme ; b sa seconde
// couleur s'il porte un dégradé. a, cour et fond : les noms d'avant, encore lus.
function lumTons(couleur,seconde){const v=couleur,b=seconde||couleur
return{v,a:v,b:seconde||desMix(v,D.noir,0.38),c:desMix(v,'#ffffff',0.22),m:desMix(v,D.noir,0.38),s:desMix(b,D.noir,0.68),w:desMix(v,'#ffffff',0.6),d:desMix(b,'#1a232b',0.62),n:desMix(b,'#10161c',0.8),cour:desMix(v,D.encre,0.7),fond:desMix(v,D.encre,0.84)}}const LUM_SANS=lumTons('#7a848c')                                        // une chose que plus personne ne tient, ou qui dort
const desTeintes=(p)=>lumTons(p.color,p.colorB)// Les tons de ce que reçoit un dz : o.T déjà calculé pour toute l'image, sinon la couleur seule.
const lumTon=(o)=>(o.etat==='dort'||!o.teinte?LUM_SANS:o.T||lumTons(o.teinte,o.ombre))// ---------- Emprises : des listes de points, vues d'en haut ----------
const LUM_TOUR=Math.PI*2,LUM_TASSE=0.8                              // une emprise ronde se tasse à 0,8 en hauteur : on regarde de haut, un peu de biais
// Rectangle w × d centré en (x, y), à pans coupés de c.
const lumPave=(x,y,w,d,c=0)=>{const a=x-w/2,b=x+w/2,e=y-d/2,f=y+d/2
return c?[[a+c,e],[b-c,e],[b,e+c],[b,f-c],[b-c,f],[a+c,f],[a,f-c],[a,e+c]]:[[a,e],[b,e],[b,f],[a,f]]}// Polygone à n côtés autour de l'origine ; lumTourne le pose, tourné de a et tassé.
const lumRond=(n,r,a0=0)=>Array.from({length:n},(z,i)=>[Math.cos(a0+i/n*LUM_TOUR)*r,Math.sin(a0+i/n*LUM_TOUR)*r])
const lumTourne=(P,x,y,a=0)=>{const c=Math.cos(a),s=Math.sin(a);return P.map((q)=>[x+q[0]*c-q[1]*s,y+(q[0]*s+q[1]*c)*LUM_TASSE])}
const lumPlace=(P,x,y,k=1)=>P.map((q)=>[x+q[0]*k,y+q[1]*k])// Tache irrégulière, de graine s ; j : sa part d'irrégularité.
const lumTache=(x,y,rx,ry,n,s,j=0.45)=>Array.from({length:n},(z,i)=>{const a=i/n*LUM_TOUR,k=1-j/2+j*desRnd(s+i*3.7);return[x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k]})// Enveloppe convexe : c'est elle qui relie le pied d'une masse à son sommet, et une chose à son ombre.
function lumEnveloppe(P){const p=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]),demi=(l)=>{const h=[]
for(const q of l){for(let n=h.length;n>1&&(h[n-1][0]-h[n-2][0])*(q[1]-h[n-2][1])-(h[n-1][1]-h[n-2][1])*(q[0]-h[n-2][0])<=0;n--)h.pop()
h.push(q)}h.pop()
return h}
return demi(p).concat(demi(p.reverse()))}// ---------- Volumes : un dessus éclairé, un flanc sombre, une ombre portée ----------
// L'ombre d'une emprise convexe P haute de h. Une forme. Elle se dessine avant la chose, et jamais en noir : le ciel la bleuit.
function lumOmbre(g,P,h,L,k=1){const l=L&&L.sa?L:LUM_JOUR
g.alpha(l.sa*k);g.poly(lumEnveloppe(P.concat(P.map((q)=>[q[0]+h*l.sx,q[1]+h*l.sy]))),D.ombre);g.alpha(1)}// Une masse : l'emprise convexe P montée de h, dans la matière M (lumMat). Trois formes, quatre avec l'ombre ; sans L, pas d'ombre (ce qui est posé
// sur une autre masse n'en porte pas). Un seul liseré, sur l'arête du dessus tournée vers la source.
function lumMasse(g,P,h,M,L){if(L)lumOmbre(g,P,h,L)
const H=P.map((q)=>[q[0],q[1]-h]),n=H.length
g.fade(lumEnveloppe(P.concat(H)),M[2],M[3],0.35)
g.fade(H,M[0],M[1],0.75)
let i=0
for(let j=1;j<n;j++)if(H[j][0]+H[j][1]<H[i][0]+H[i][1])i=j
g.path([H[(i+n-1)%n],H[i],H[(i+1)%n]],M[4],0.35)}// La plaque peinte du maître, posée sur un dessus de hauteur h. Une forme. La masse reste en tôle sombre, seule sa plaque porte la couleur :
// tout peint, un engin redevient un jouet.
function lumPlaque(g,P,h,T){g.fade(P.map((q)=>[q[0],q[1]-h]),T.c,desMix(T.b,D.noir,0.25),0.8)}// Tube, canon, mât, bras : deux formes, un corps sombre et son arête éclairée. e : épaisseur au départ, f : au bout.
function lumTube(g,x1,y1,x2,y2,e,f=e,M=LUM_JOUR.mat.acier){g.blade(x1,y1,x2,y2,'#0c1115',e,f);g.blade(x1,y1-e*0.18,x2,y2-f*0.18,M[0],e*0.42,f*0.42)}// Quatre équerres autour d'un rectangle : le marquage au sol, la visée, le bord d'un abri. Quatre formes.
function lumEquerres(g,x,y,w,h,l,teinte,e){for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const a=x+i*w/2,b=y+j*h/2;g.path([[a-i*l,b],[a,b],[a,b-j*l]],teinte,e)}}// Le fond d'un nom ou d'un nombre : un voile à la couleur donnée, très assombrie, sans bord ni filet (D-616). (x, y) : son centre. Une forme.
function lumCartouche(g,x,y,w,h,teinte){g.alpha(0.55);g.poly(lumPave(x,y,w,h,Math.min(1.4,h*0.2)),teinte?desMix(teinte,D.encre,0.74):D.encre);g.alpha(1)}// ---------- Lumières et effets ----------
// Lueur au sol, sous une chose : la couleur du camp, l'ambre d'une station. Une lumière.
function lumLueur(g,x,y,r,teinte,k=0.5){g.push();g.translate(x,y);g.scale(1,0.62);g.light(0,0,r,teinte,k);g.pop()}// Faisceau d'un phare parti de (x, y) vers l'angle a, long de l. Une lumière.
function lumPhare(g,x,y,a,l,k=0.35,teinte='#ffe9c2'){g.push();g.translate(x,y);g.rotate(a);g.scale(1,0.42);g.light(l*0.46,0,l*0.56,teinte,k);g.pop()}// Voyant : un point presque blanc et sa lueur. Sans k, le point seul (rien à compter dans les lumières).
function lumVoyant(g,x,y,r,T,k=0){if(k)g.light(x,y,r*5,T.v,k);g.circle(x,y,r,T.w)}// La fente d'une sentinelle ou d'un automate, à la place d'un visage : un trait de lumière, jamais un œil rond.
function lumFente(g,x,y,l,e,T,k=0){if(k)g.light(x,y,l*1.4,T.v,k);g.rect(x-l/2-e*0.4,y-e*0.9,l+e*0.8,e*1.8,'#07090c',e*0.4);g.rect(x-l/2,y-e/2,l,e,T.w,e*0.4)}// Fumée : de l'ombre claire, sans bord. monte, de 0 à 1 : elle s'élève, s'étale et s'efface. Deux ombres.
function lumFumee(g,x,y,r,k=0.5,monte=0){const f=k*(1-monte),X=x+r*monte*0.9,Y=y-r*monte*1.6,R=r*(1+monte*0.6)
g.shade(X,Y,R,'#78848d',f);g.shade(X+R*0.5,Y-R*0.8,R*1.25,'#5c6770',f*0.62)}// Des éclats qui partent d'un point : effilés, de longueurs inégales. t de 1 (le choc) à 0. Une forme pour n éclats.
function lumEclats(g,x,y,r,t,graine,n,teinte,de=0.18){const L=[]
for(let i=0;i<n;i++){const a=i/n*LUM_TOUR+desRnd(graine+i)*0.7,l=r*(0.6+0.8*desRnd(graine+i+9))*(1.15-0.35*t),d=Math.min(l*0.9,r*(de+(1-t)*0.7)),e=r*0.08*(0.3+t),c=Math.cos(a),s=Math.sin(a)*0.85
L.push([[x+c*d-s*e,y+s*d+c*e],[x+c*d+s*e,y+s*d-c*e],[x+c*l,y+s*l]])}desTous(g,L,teinte)}// Un choc : la lueur, le cœur chaud, les éclats, les débris, la fumée après. t de 1 à 0. Sept formes dont quatre lumières et ombres.
// teinte : la lueur (feu par défaut) ; un joueur frappé garde le feu, un module donne la sienne.
function lumImpact(g,x,y,r,t,graine=3,teinte=D.flamme){lumFumee(g,x+r*0.2,y-r*0.4,r*0.7,0.4*Math.min(1,1.6*t),(1-t)*0.7)
g.light(x,y,r*1.6,teinte,0.75*t)
lumEclats(g,x,y,r,t,graine,8,'#ffc56b');lumEclats(g,x,y,r*0.8,t,graine+31,5,D.lueur)
g.light(x,y,r*0.75,D.lueur,t*t)
const m=[]
for(let i=0;i<4;i++){const a=-2.7+i*0.75+desRnd(graine+i+20)*0.5,d=r*(0.35+0.9*(1-t))*(0.8+0.5*desRnd(graine+i+3)),X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d+r*(1-t)*(1-t)*0.7,e=r*0.09;m.push([[X-e,Y],[X+e*0.6,Y-e],[X+e*1.2,Y+e*0.7]])}desTous(g,m,'#0d1115')}// Une traçante de (x1, y1) vers (x2, y2), rendue à la part k du chemin ; l : longueur de sa traîne. La couleur dit qui tire. Deux formes, une lumière.
function lumTracante(g,x1,y1,x2,y2,k,T,l=0.34,e=1.9){const P=(v)=>[x1+(x2-x1)*v,y1+(y2-y1)*v],a=P(Math.max(0,k-l)),b=P(k),m=P(Math.max(0,k-l*0.55))
g.blade(b[0],b[1],a[0],a[1],T.v,e,0.1);g.blade(b[0],b[1],m[0],m[1],'#ffffff',e*0.5,0.1)
g.light(b[0],b[1],e*2.4,T.v,0.9)}// ---------- Le sol et le relief ----------
// Rogne une liste de points à un cadre : rien du sol ne passe sous une fiche.
const lumRogne=(P,x0,y0,x1,y1)=>P.map((q)=>[Math.max(x0,Math.min(x1,q[0])),Math.max(y0,Math.min(y1,q[1]))])// Un plateau de roche posé dans la plaine : son dessus au jour, sa lèvre éclairée du côté de la source, sa tranche à l'ombre de l'autre. On passe dessus :
// il donne de la hauteur au terrain, il n'arrête rien. Trois formes.
function lumTerrasse(g,cx,cy,rx,ry,graine,L,B){const P=lumTache(cx,cy,rx,ry,13,graine,0.4),R=(d)=>lumRogne(P.map((q)=>[q[0]+d,q[1]+d*0.62]),...B)
g.alpha(0.5);g.poly(R(2.2),desMix(L.page3,D.ombre,0.2))
g.alpha(0.62);g.fade(R(0),desMix(L.page,L.clair,0.16),L.page2,0.72)
g.alpha(0.42);g.path(R(0).slice(6,12),desMix(L.page,L.clair,0.62),0.45);g.alpha(1)}// Un cratère : le bord proche de la source est à l'ombre, celui d'en face prend le jour. Quatre formes.
function lumCratere(g,x,y,r,graine,L,B){const P=(k,d)=>lumRogne(lumTache(x+d*r,y+d*r*0.6,r*k,r*k*0.6,11,graine,0.22),...B)
g.alpha(0.5);g.fade(P(1.22,0),desMix(L.page,L.clair,0.3),L.page2,0.72)
g.alpha(0.85);g.fade(P(1,0),desMix(L.page3,D.ombre,0.35),desMix(L.page2,L.clair,0.22),0.72)
g.alpha(0.6);g.poly(P(0.62,0.1),L.page3);g.alpha(1)}// Le plateau : terre et roche, éclairé de la gauche. o : { u, graine, bases, puits } ; les pistes vont de chaque base au puits le plus proche. Fixe, donc
// toujours dans un g.layer. Environ 110 formes.
// NOTE 2026-12-29 : c'était un aplat brun sous une grille. Il a maintenant trois étages de valeurs, des terrasses, des dunes au vent, des cratères, des
// ornières et des courbes de niveau ; tout reste entre page et page3, pour que rien n'y passe pour une chose à prendre.
function lumSol(g,x,y,w,h,L,o={}){const u=o.u||11,s=o.graine||0,X1=x+w,Y1=y+h,B=[x,y,X1,Y1],tache=(i,n)=>[x+w*desRnd(s+i*5+2),y+h*((i+0.5)/n+0.1*(desRnd(s+i*7)-0.5))]
g.fadeRect(x,y,w,h,L.page,L.page3,0.72)// Des sols qui changent : terre brûlée, pierraille. De grandes taches sans bord.
for(let i=0;i<9;i++){const[a,b]=tache(i+20,9),r=u*(1.5+1.7*desRnd(s+i+80));g.push();g.translate(Math.max(x+r*0.7,Math.min(X1-r*0.7,a)),Math.max(y+r*0.3,Math.min(Y1-r*0.3,b)));g.scale(1,0.45);g.shade(0,0,r,i%3?L.page3:L.page2,0.5);g.pop()}// Trois terrasses : une grande qui monte du côté de la source, une au milieu, une basse. Elles se chevauchent, l'œil y lit une pente.
for(const[a,b,l,k,i]of[[0.2,0.2,0.3,0.3,0],[0.62,0.5,0.29,0.27,1],[0.3,0.86,0.25,0.2,2]]){const X=x+w*(a+0.1*(desRnd(s+i+3)-0.5)),Y=y+h*(b+0.1*(desRnd(s+i+13)-0.5))
lumTerrasse(g,X,Y,w*l,h*k,s+i*23,L,B)
if(i<2)lumTerrasse(g,X-w*0.03,Y-h*0.03,w*l*0.56,h*k*0.54,s+i*23+7,L,B)}// Des dunes : une crête nette tournée vers la source, son versant qui se perd. Toutes dans le même sens, celui du vent.
for(let i=0;i<9;i++){const[a,b]=tache(i,9),l=u*(1.3+2.1*desRnd(s+i+40)),k=u*(0.35+0.35*desRnd(s+i+60)),P=[]
for(let j=0;j<=10;j++){const t=j/10;P.push([a+(t-0.5)*2*l,b-Math.sin(t*Math.PI)*k*(0.7+0.5*desRnd(s+i*11+j))+(t-0.5)*u*0.55])}for(let j=9;j>0;j--){const t=j/10;P.push([a+(t-0.5)*2*l+3,b+Math.sin(t*Math.PI)*k*0.7+(t-0.5)*u*0.55])}g.alpha(0.55);g.fade(lumRogne(P,...B),desMix(L.page,L.clair,0.3),L.page2,1.35);g.alpha(1)}for(let i=0;i<5;i++)lumCratere(g,x+w*(0.12+0.19*i+0.08*desRnd(s+i+300)),y+h*(0.14+0.72*desRnd(s+i*3+310)),u*(0.3+0.5*desRnd(s+i+320)),s+i*9,L,B)// Les pistes d'engins, de chaque base au puits le plus proche : elles disent où l'on va, et où l'on se croisera. Deux ornières, leur bord au jour.
if(o.puits&&o.puits.length)(o.bases||[]).forEach((b,i)=>{const q=o.puits.slice().sort((m,n)=>Math.hypot(m[0]-b[0],m[1]-b[1])-Math.hypot(n[0]-b[0],n[1]-b[1]))[0],M=[(b[0]+q[0])/2+(desRnd(s+i)-0.5)*u*1.8,(b[1]+q[1])/2+(desRnd(s+i+9)-0.5)*u*1.4],P=[]
for(let j=0;j<=10;j++){const t=j/10,v=1-t;P.push([b[0]*v*v+2*M[0]*v*t+q[0]*t*t,b[1]*v*v+2*M[1]*v*t+q[1]*t*t])}const d=Math.hypot(q[0]-b[0],q[1]-b[1])||1,nx=-(q[1]-b[1])/d,ny=(q[0]-b[0])/d,voie=(e,z)=>P.map((v)=>[v[0]+nx*e*u*0.2+z,v[1]+ny*e*u*0.2+z*0.7])
g.alpha(0.26);g.path(P,L.page3,u*0.72);for(const e of[-1,1]){g.alpha(0.3);g.path(voie(e,0.5),desMix(L.page,L.clair,0.35),u*0.11);g.alpha(0.5);g.path(voie(e,0),L.page3,u*0.11)}g.alpha(1)})// Les courbes de niveau, autour des deux hauteurs : la carte d'état-major affleure sous le paysage.
g.alpha(0.15)
for(const[a,b,r,i]of[[0.2,0.22,0.13,0],[0.2,0.22,0.25,0],[0.2,0.22,0.4,0],[0.66,0.54,0.1,1],[0.66,0.54,0.21,1],[0.66,0.54,0.34,1]]){const P=[]
for(let j=0;j<40;j++){const t=j/40*LUM_TOUR,v=1+0.13*Math.sin(t*3+i*2+s)+0.07*Math.sin(t*7+i+r*9),X=x+w*a+Math.cos(t)*w*r*v,Y=y+h*b+Math.sin(t)*w*r*0.55*v;P.push(X>x+1&&X<X1-1&&Y>y+1&&Y<Y1-1?[X,Y]:null)}// Coupées au bord, jamais couchées dessus : on commence juste après un trou
const trou=P.indexOf(null),Q=trou<0?P.concat([P[0]]):P.slice(trou).concat(P.slice(0,trou))
let T=[]
for(const q of Q.concat([null]))if(q)T.push(q);else{if(T.length>2)g.path(T,L.trait,0.32);T=[]}}g.alpha(1)// Les rais du couchant, rasants, dans le sens des ombres : ils donnent l'heure. La nuit les éteint.
const rais=Math.max(0,1-L.h/1.7)
if(rais>0.04)for(const[a,e,l]of[[0.04,0.1,0.62],[0.36,0.07,0.5],[0.62,0.12,0.66]]){g.alpha(0.2*rais);g.fade(lumRogne([[x,y+h*a],[x,y+h*(a+e)],[x+w*l,y+h*(a+e*0.7)+w*l*0.2],[x+w*l*0.9,y+h*a+w*l*0.18]],...B),L.clair,L.page3,0.2);g.alpha(1)}// Des pierres éparses, sombres et claires : l'échelle, sans jamais ressembler à quelque chose qu'on ramasse.
const P=[[],[]]
for(let i=0;i<26;i++){const a=x+3+desRnd(s+i+200)*(w-6),b=y+3+desRnd(s+i+240)*(h-6),r=0.35+0.55*desRnd(s+i+280);P[i%2].push([[a-r,b+r*0.4],[a-r*0.5,b-r*0.6],[a+r*0.7,b-r*0.4],[a+r*1.2,b+r*0.5]])}desTous(g,P[0],desMix(L.page,L.clair,0.3));desTous(g,P[1],desMix(L.page3,D.ombre,0.3))// Une seule grande lumière, du côté de la source, et des coins sombres : l'œil va au milieu.
const rouge=Math.max(0,1-Math.abs(L.h-1.8)/1.1)
g.light(x+w*0.24,y+h*0.3,Math.min(w,h*1.7)*0.5,L.clair,0.24)// Au crépuscule, une dernière bande de feu couchée le long de l'horizon, puis son rougeoiement sur la gauche : sans elle, plus rien ne dit d'où vient le jour
if(rouge>0.04){g.light(x,y+h*0.3,h*0.7,'#ff7f45',0.26*rouge);g.push();g.translate(x+w*0.34,y);g.scale(1,0.2);g.light(0,0,w*0.44,'#ff8a4c',0.5*rouge);g.pop()}for(const q of[[x,Y1],[X1,y],[X1,Y1]])g.shade(q[0],q[1],h*0.52,D.ombre,0.55)}// Un éperon rocheux de rayon r au sol : un versant au jour, un versant à l'ombre. haut : hauteur pour un rayon de 1 ; neige : sa cime est blanche.
// Quatre formes, cinq avec la neige.
function lumRoche(g,x,y,r,graine,L,haut=1.15,M=lumMat(L,'roche'),neige=false){const B=lumTache(x,y,r,r*0.66,8,graine,0.35),pic=[x-r*0.12+desRnd(graine)*r*0.3,y-r*haut*(0.85+0.35*desRnd(graine+1))],bout=(f)=>B.reduce((m,q)=>(f(q)>f(m)?q:m)),G=bout((q)=>-q[0]),S=bout((q)=>q[1]),E=bout((q)=>q[0]),v=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]
lumOmbre(g,B,r*haut*0.75,L)
g.fade(lumEnveloppe(B.concat([pic])),M[0],M[2],0.35)
const c=v(pic,S,0.5);c[0]-=r*0.12
g.fade([pic,c,S,E,v(pic,E,0.45)],M[2],M[3],0.6)
if(neige)g.fade([pic,v(pic,G,0.55),[c[0]-r*0.2,v(pic,S,0.38)[1]],v(pic,S,0.24),v(pic,E,0.3)],'#dfe8ee','#7f93a2',0.7)
else g.fade([pic,v(pic,G,0.7),[c[0]-r*0.22,v(pic,S,0.45)[1]],v(pic,S,0.3)],M[4],M[0],0.9)}// Un conifère de plateau, vu de haut : maigre, penché par le vent, ses branches du même côté ; un sur quatre n'est plus qu'un tronc ébranché. h : sa hauteur.
// Quatre formes. NOTE 2026-12-29 : c'était un triangle en dents de scie vert olive, un arbre de Noël ; et la nuit, quand tout passait au bleu, lui
// seul restait jaune à côté des joueurs. Son feuillage suit maintenant l'heure, toujours plus sombre que le sol.
function lumSapin(g,x,y,h,graine,L){const l=L||LUM_JOUR,n=Math.max(0,Math.min(1,(l.h-0.6)/1.8)),R=(i)=>desRnd(graine+i),mort=R(31)<0.26,pente=h*(0.07+0.12*R(2)),X=(t)=>x+pente*(1-t),Y=(t)=>y-h+h*t
const clair=desMix(desMix('#5c6450',l.clair,0.1),'#3c4a55',n),sombre=desMix('#20271f','#12181f',n),bois=desMix(desMix('#5a4a3e',l.clair,0.16),'#46525d',n),A=[],B=[]
lumOmbre(g,[[x-h*0.05,y],[x,y-h*0.04],[x+h*0.05,y],[x,y+h*0.03]],h*0.7,l,0.85)// Le tronc dépasse en haut et en bas : on voit un arbre, pas une flèche
g.blade(x,y+h*0.02,X(0),Y(0),mort?bois:sombre,h*0.075,h*0.018)// Une branche part du tronc à la hauteur t, longue de d (négatif : au vent), et retombe
const branche=(l2,t,d,e)=>l2.push([[X(t)-Math.sign(d)*h*0.015,Y(t)-h*e],[X(t)+d*0.6,Y(t)+h*e*0.1],[X(t)+d,Y(t)+h*e*1.5],[X(t)+d*0.45,Y(t)+h*e*1.05],[X(t),Y(t)+h*e*0.7]])
if(mort){for(let i=0;i<4;i++){const t=0.2+i*0.17,d=(i%2?-1:1)*h*(0.1+0.1*R(i+5));A.push([[X(t),Y(t)-h*0.012],[X(t)+d,Y(t)-h*0.07],[X(t),Y(t)+h*0.022]])}desTous(g,A,bois);return}for(let i=0;i<7;i++){const t=0.1+i*0.125+0.03*R(i+11),large=h*(0.05+0.24*t)*(0.65+0.6*R(i+5)),e=0.055+0.025*R(i+17)
branche(B,t+0.03,large*1.15,e)
if(R(i+23)>0.24)branche(A,t,-large*0.72,e)}desTous(g,B,sombre);desTous(g,A,clair)}// ---------- 80 : la scène (écrivain J, préfixe des) ----------
// Un plateau vu de haut, au soir, entre deux rangées de fiches. Le sol est sourd ; ce qui compte y est posé en plaques à la couleur de son maître
// (chaque base), creusé (l'eau) ou éclairé (les stations). La lumière raconte la partie : soleil rasant pendant qu'on bâtit, soleil sur
// l'horizon à l'attaque, heure bleue quand tout s'use, puis la nuit et ses projecteurs. Palette, matières et volumes : 79-lumiere.js.
// Un dessin ne change jamais l'état. Ses irrégularités viennent de la case ou de la place, jamais d'un tirage.
// ---------- Géométrie : la seule ; tout le monde passe par là ----------
// NOTE 2026-12 : une chose debout monte de 0,7 case au-dessus de la sienne. Sans cette marge, les toits et les têtes de la première rangée
// passaient sous le bandeau : on n'y lisait plus ni le niveau ni le maître. En bas, un
// reste : une feuille et un socle de mine débordent un peu de leur case.
const DES_MARGE=0.7,DES_PIED=0.22// NOTE 2026-12-28 (2.15.1, SPEC §83) : le terrain tient dans a.field, entre les fiches des joueurs et sous la bande du haut. L'état garde ce
// cadre (jeuInit) : px et py valent donc aussi hors du dessin, pour le guide et les repères. Sans lui, l'ancienne page entière.
const DES_PLEIN={x:3,y:25,w:314,h:153.5,cx:160,cy:101.75}
const desCadre=(s)=>(s.cadre&&s.cadre.w<320?s.cadre:DES_PLEIN)
const desVue=(s,a)=>(s.cadre||!a.field?s:Object.assign({},s,{cadre:a.field}))// Sous le terrain, une ligne pour les sorts du jour, au-dessus de la marge qu'un téléviseur rogne (Y2). Fixe toute la partie.
const DES_LIGNE=15
const desAJour=(s)=>desCadre(s)!==DES_PLEIN&&(!!s.av||(!!s.jour&&s.jour.length>0))
const desBas=(s)=>(desAJour(s)?DES_LIGNE:0)
const desU=(s)=>{const F=desCadre(s);return Math.min((F===DES_PLEIN?F.w:F.w+1)/s.C,(F.h-desBas(s))/(s.R+DES_MARGE+DES_PIED))}
const desMilieu=(s)=>desCadre(s).cy+desU(s)*(DES_MARGE-DES_PIED)/2-desBas(s)/2
const px=(s,x)=>desCadre(s).cx+(x-s.C/2)*desU(s)
const py=(s,y)=>desMilieu(s)+(y-s.R/2)*desU(s)// Un point du terrain (en cases) en pixels d'écran, depuis guide() et marks() : [x, y].
const desPoint=(s,a,x,y)=>{const v=desVue(s,a);return[px(v,x),py(v,y)]}// ---------- L'heure et la lumière ----------
// 0 le soleil rasant, 1 le soleil sur l'horizon, 2 l'heure bleue, 3 la nuit. Par crans de 1/24 : le calque du sol se garde entre deux crans, et
// l'ombre avance pourtant toute la partie. NOTE 2026-12-29 (2.16.0) : l'attaque dure du couchant à l'heure bleue ; elle se jouait en plein jour.
function desHeure(s){const glisse=(de,a,t)=>de+(a-de)*Math.max(0,Math.min(1,t))
let h=0.35
if(s.av)h=[0.35,1,3,1.6][Math.max(0,Math.min(3,Math.ceil(s.av.niveau/6)-1))]      // une heure par lieu de l'aventure
else if(s.tours){const t=s.tt?Math.max(1,s.tt.tour):1                       // 0 avant le premier tour
h=t<TT.phase1?(t-1)/Math.max(1,TT.phase1-1)*0.85:t<=s.fin0?glisse(0.9,1.8,(t-TT.phase1)/Math.max(1,s.fin0-TT.phase1)):glisse(2.2,3,(t-s.fin0-1)/2)}else if(s.phase===0)h=Math.min(1,s.pas/T_ASSAUT)*0.85
else if(s.phase===1)h=glisse(0.9,1.8,(s.pas-T_ASSAUT)/Math.max(1,s.fin0-T_ASSAUT))
else{const t=s.pas-s.fin0
h=t<NUIT.debut?glisse(1.8,2.2,t/90)+glisse(0,0.4,(t-90)/(NUIT.debut-90)):glisse(2.6,3,(t-NUIT.debut)/72)}return Math.round(h*24)/24}const desLum=(s)=>lumA(desHeure(s))// ---------- Contours : un groupe de cases, puis son bord ----------
// Boucles qui entourent un ensemble de cases, dans le sens des aiguilles : [[x, y]…] aux angles seulement, l'intérieur à droite.
function desBoucles(cases,C){const W=C+1,pris=[],bords=[],out=[]
for(const k of cases)pris[k]=true
const dedans=(c,r)=>c>=0&&c<C&&r>=0&&!!pris[r*C+c],pose=(x,y,dx,dy)=>{const i=y*W+x;bords[i]=(bords[i]||[]).concat([[dx,dy]])}
for(const k of cases){const c=k%C,r=Math.floor(k/C)
if(!dedans(c,r-1))pose(c,r,1,0)
if(!dedans(c+1,r))pose(c+1,r,0,1)
if(!dedans(c,r+1))pose(c+1,r+1,-1,0)
if(!dedans(c-1,r))pose(c,r+1,0,-1)}for(let cle=0;cle<bords.length;cle++)for(let tour=0;tour<4&&bords[cle]&&bords[cle].length;tour++){const pts=[]
let x=cle%W,y=Math.floor(cle/W),d=bords[cle].pop(),avant=null
for(let e=0;e<400;e++){if(!avant||avant[0]!==d[0]||avant[1]!==d[1])pts.push([x,y,d[0],d[1]])
avant=d;x+=d[0];y+=d[1]
const q=bords[y*W+x]
if(!q||!q.length)break// Deux cases qui ne se touchent que par un coin restent deux feuilles : on tourne d'abord vers l'intérieur
let i=q.findIndex((v)=>v[0]===-avant[1]&&v[1]===avant[0])
if(i<0)i=q.length-1
d=q.splice(i,1)[0]}if(pts.length>4&&pts[0][2]===avant[0]&&pts[0][3]===avant[1])pts.shift()
out.push(pts)}return out}// Un tracé fermé, repris en N points à pas égal, chacun poussé par la coupe : un pas égal en angle serrerait les dents dans les coins.
function desCoupe(pts,N,coupe,amp,graine){const n=pts.length,cum=[0],out=[]
for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n];cum.push(cum[i]+Math.hypot(q[0]-p[0],q[1]-p[1]))}for(let i=0,j=0;i<N;i++){const but=i/N*cum[n]
for(;j<n-1&&cum[j+1]<=but;)j++
const p=pts[j],q=pts[(j+1)%n],d=Math.max(1e-6,cum[j+1]-cum[j]),u=(but-cum[j])/d
const e=amp*(coupe?coupe[i%coupe.length]:(desRnd(graine+i*1.7)-0.5)*2)
const nx=(q[1]-p[1])/d,ny=(p[0]-q[0])/d,z=[p[0]+(q[0]-p[0])*u+nx*e,p[1]+(q[1]-p[1])*u+ny*e]
out.push(z)}return out}// Une boucle de cases portée à l'écran : rentrée de « retrait » case (négatif : elle déborde), coins ronds, puis découpée.
function desFeuille(s,boucle,o){const u=desU(s),n=boucle.length,r=o.rond===undefined?0.3:o.rond,pts=[]
for(let i=0;i<n;i++){const v=boucle[i],w=boucle[(i+n-1)%n],e=o.retrait||0
const x=v[0]+(-v[3]-w[3])*e,y=v[1]+(v[2]+w[2])*e,k=(v[2]-w[2])*r*0.3,l=(v[3]-w[3])*r*0.3
for(const q of[[x-w[2]*r,y-w[3]*r],[x+k,y+l],[x+v[2]*r,y+v[3]*r]])pts.push([px(s,q[0])+(o.dx||0),py(s,q[1])+(o.dy||0)])}return desCoupe(pts,o.N||40,o.coupe,(o.amp||0)*u,o.graine||0)}// NOTE 2026-12-28 : la forme ronde se calcule une fois par arrondi, au chargement, puis s'étire. Refaite à chaque ovale, à raison de deux cosinus
// et deux puissances par point, elle prenait le cinquième du dessin sans calque (I1).
const desRond=(n)=>Array.from({length:48},(z,i)=>{const b=i/24*Math.PI,c=Math.cos(b),d=Math.sin(b)
return[Math.sign(c)*Math.pow(Math.abs(c),2/n),Math.sign(d)*Math.pow(Math.abs(d),2/n)]})
const DES_RONDS={2:desRond(2),2.2:desRond(2.2),2.6:desRond(2.6),3:desRond(3),8:desRond(8),9:desRond(9)}
const desOvale=(x,y,rx,ry,n=2.6)=>(DES_RONDS[n]||desRond(n)).map((q)=>[x+q[0]*rx,y+q[1]*ry])// Tous les morceaux d'une même teinte en aussi peu de formes que possible : on va de l'un à l'autre et l'on revient par le même
// chemin, ce pont n'a pas de surface (I9). 64 points au plus par forme.
function desTous(g,morceaux,teinte){let lot=[]
const vide=()=>{if(!lot.length)return
const pts=[]
for(const m of lot){for(const q of m)pts.push(q);if(lot.length>1)pts.push(m[0])}for(let i=lot.length-2;i>0;i--)pts.push(lot[i][0])
g.poly(pts,teinte);lot=[]}
for(const m of morceaux){if(lot.length&&lot.concat([m]).reduce((t,q)=>t+q.length+2,0)>64)vide()
lot.push(m)}vide()}// ---------- Couche 1 : le plateau, l'eau et le relief ----------
// Le rectangle du sol à l'écran. Entre les fiches, rien n'en dépasse.
function desBord(s){const u=desU(s),m=desCadre(s)!==DES_PLEIN?0.6:3
return[px(s,0)-m,Math.max(26.5,py(s,0)-u*DES_MARGE+0.5),px(s,s.C)+m,Math.min(180,py(s,s.R)+2.5)]}function desPlateau(g,s,L){const u=desU(s),[x0,y0,x1,y1]=desBord(s),P=(k)=>[px(s,colDe(s,k)+0.5),py(s,ligDe(s,k)+0.5)]
lumSol(g,x0,y0,x1-x0,y1-y0,L,{u,graine:s.C*3+s.R,bases:s.av?[]:s.base.filter((b)=>b).map((b)=>P(b.k)),puits:s.sources.map((q)=>P(q.k))})// La grille : deux tracés en serpentin, juste assez pour compter les cases, jamais un cahier
const col=[],lig=[],haut=py(s,0)
for(let c=1;c<s.C;c++){const x=px(s,c),b=c%2;col.push([x,b?haut:y1],[x,b?y1:haut])}for(let r=0;r<s.R;r++){const y=py(s,r),b=r%2;lig.push([b?x0:x1,y],[b?x1:x0,y])}g.alpha(0.09);g.path(col,L.trait,0.25);g.path(lig,L.trait,0.25);g.alpha(1)}// Une station se voit de loin : le sol y est usé, et ses lampes l'éclairent. On y va sans qu'on nous le dise.
function desPuits(g,s,L){if(!s.sources.length||s.phase===2)return
const u=desU(s)
for(const q of s.sources){const x=px(s,colDe(s,q.k)+0.5),y=py(s,ligDe(s,q.k)+0.5)
g.push();g.translate(x,y);g.scale(1,0.8)
g.shade(0,0,u*1.9,L.page3,0.6)
g.light(0,0,u*2.3,D.ambre,0.2+0.22*L.lampe)
g.alpha(0.45);g.ring(0,0,u*1.45,D.ambre2,0.5);g.alpha(1)
g.pop()}}const desCases=(s,lettre)=>{const out=[];for(let k=0;k<s.decor.length;k++)if(s.decor[k]===lettre)out.push(k);return out}// L'eau : une entaille dans le plateau. La berge d'en face prend le jour, celle du côté de la source est noire : on voit un creux, on n'y marche
// pas ; rien n'en dépasse, on tire par-dessus.
function desEau(g,s,L){const eau=desCases(s,'~')
if(!eau.length)return
const u=desU(s),B=desBoucles(eau,s.C),t=(c)=>desMix(c,L.froid,L.kf*0.4)
const bord=(b,i,o)=>desFeuille(s,b,{N:b.length>5?44:30,graine:5+i*40,rond:0.34,amp:0.028,...o})
desTous(g,B.map((b,i)=>bord(b,i,{retrait:-0.05,dx:0.06*u,dy:0.09*u})),desMix(L.page,L.clair,0.42))
desTous(g,B.map((b,i)=>bord(b,i,{retrait:-0.03})),t(D.eau[0]))
B.forEach((b,i)=>g.fade(bord(b,i,{retrait:0.05,dx:0.04*u,dy:0.13*u}),t(D.eau[1]),t(D.eau[2]),0.9))// Le ciel s'y reflète en traits couchés, tous parallèles : c'est de l'eau, et elle est à plat
const V=[[],[]]
for(const k of eau)for(let i=0;i<2;i++){const x=px(s,colDe(s,k)+0.24+0.5*desRnd(k+i*50)),y=py(s,ligDe(s,k)+0.4+0.34*i+0.14*desRnd(k+7+i)),l=u*(0.12+0.2*desRnd(k+13+i))
V[(k+i)%2].push([[x-l,y],[x,y-u*0.022],[x+l,y],[x,y+u*0.022]])}g.alpha(0.6);desTous(g,V[0],desMix(D.eau[3],L.clair,0.4));g.alpha(0.32);desTous(g,V[1],D.eau[3]);g.alpha(1)}// Le relief arrête la marche et les tirs. NOTE 2026-12-29 (D-616) : ses cases étaient un aplat bleu nuit plus grand que lui, un contour déguisé qui trouait le
// sol. Ce n'est plus qu'un replat de terre tassée, à peine plus sombre, fondu sur deux bords ; l'ombre portée fait le reste.
function desSocle(g,s,L){const B=desBoucles(desCases(s,'#'),s.C),t=desMix(L.page2,L.page3,0.5)
for(const[e,k]of[[-0.12,0.13],[0.06,0.16]]){g.alpha(k);desTous(g,B.map((b,i)=>desFeuille(s,b,{amp:0.07,N:b.length>5?40:24,graine:3+i*31,rond:0.42,retrait:e})),t)}g.alpha(1)}// Une chaîne ou une barre rocheuse : un éperon par case, du fond vers nous, plus haut au cœur du massif qu'à son bord.
function desRoche(g,s,L,M,haut,neige){const u=desU(s),roc=(c,r)=>c>=0&&r>=0&&c<s.C&&r<s.R&&s.decor[r*s.C+c]==='#'
desSocle(g,s,L)
for(const k of desCases(s,'#')){const c=colDe(s,k),r=ligDe(s,k),dedans=[[1,0],[-1,0],[0,1],[0,-1]].filter((d)=>roc(c+d[0],r+d[1])).length,gros=(c+r)%2?0.86:1.08
lumRoche(g,px(s,c+0.5+(desRnd(k)-0.5)*0.2),py(s,r+0.62+(desRnd(k+3)-0.5)*0.12),u*0.6*gros,k*13+3,L,haut*(0.75+0.16*dedans)*gros,M,neige&&dedans>1)}}// Une arête de roche ocre : des dents serrées, une grande par case et une petite à cheval sur la suivante. On voit un mur, pas des cailloux.
function desArete(g,s,L){const u=desU(s),jour=(c)=>desMix(c,L.clair,L.kc*0.6+L.h*0.07),nuit=(c)=>desMix(c,L.froid,L.kf*0.7),M=[jour('#94704f'),jour(D.crete2),nuit('#54403a'),nuit('#1b1619'),jour('#c79c70')],roc=(k)=>k<s.decor.length&&s.decor[k]==='#'
desSocle(g,s,L)
for(const k of desCases(s,'#')){const x=px(s,colDe(s,k)+0.5),y=py(s,ligDe(s,k)+0.6)
lumRoche(g,x+(desRnd(k)-0.5)*u*0.14,y,u*0.68,k*13+3,L,0.95+0.35*desRnd(k+4),M)// Deux dents sur trois : la troisième se perdait sous ses voisines, et un terrain de couloirs est déjà le plus chargé
if(roc(k+s.C)&&k%3)lumRoche(g,x+(desRnd(k+8)-0.5)*u*0.5,y+u*0.42,u*0.46,k*13+60,L,1.05,M)}}// Le lieu ouvert : terre et roche d'abord. Une case sur deux est un rocher, les autres deux ou trois conifères maigres, ou un seul très haut. Deux arbres
// jumeaux par case faisaient un papier peint, et une forêt de sapins une carte de Noël. Du fond vers nous dans chaque case.
const DES_BOIS=[[[0.2,0.58,0.92],[-0.16,0.86,1.32]],[[-0.24,0.6,0.72],[0.22,0.7,1.02],[-0.02,0.92,0.8]],[[0.04,0.84,1.5]],[[-0.2,0.62,1.12],[0.24,0.9,0.78]]]
function desBois(g,s,L){// Une pierre ne donne rien : plus sombre que le sol, quand une caisse est plus claire que lui
const u=desU(s),M=lumMat(L,'roche').map((c)=>desMix(c,L.page3,0.3))
desSocle(g,s,L)
for(const k of desCases(s,'#')){const c=colDe(s,k),r=ligDe(s,k),e=desRnd(k+5)>0.5?1:-1,sorte=Math.floor(desRnd(k+2)*8)
if(sorte>3){lumRoche(g,px(s,c+0.5),py(s,r+0.62),u*(0.5+0.12*desRnd(k+9)),k*13+3,L,0.8+0.4*desRnd(k+6),M);if(sorte>6)lumRoche(g,px(s,c+0.5+0.34*e),py(s,r+0.84),u*0.24,k*17+5,L,0.7,M);continue}DES_BOIS[sorte].forEach(([x,y,h],i)=>lumSapin(g,px(s,c+0.5+x*e),py(s,r+y),u*h,k*7+i*11,L))}}function desPage(g,s,L){desPlateau(g,s,L);desPuits(g,s,L);desEau(g,s,L)}// Le relief passe après les plateformes des bases : une montagne n'est jamais sous une dalle.
function desRelief(g,s,L){if(!s.decor.includes('#'))return
if(s.lieu==='monts')desRoche(g,s,L,lumMat(L,'roche'),1.5,true)
else if(s.lieu==='ravins')desArete(g,s,L)
else desBois(g,s,L)}// Le hors-champ : ce qui déborde du sol est repris par le fond, et quatre équerres tiennent le cadre. Après les bases, dont la lueur s'étale.
function desHors(g,s,L){const[x0,y0,x1,y1]=desBord(s)
g.rect(0,0,320,y0,D.table);g.rect(0,y1,320,180-y1,D.table);g.rect(0,y0,x0,y1-y0,D.table);g.rect(x1,y0,320-x1,y1-y0,D.table)
g.alpha(0.6);lumEquerres(g,(x0+x1)/2,(y0+y1)/2,x1-x0,y1-y0,7,L.trait,0.5);g.alpha(1)}// ---------- Couche 2 : la plateforme d'une base, trois cases sur trois ----------
// NOTE 2026-12-28 (2.15.1) : elle ne couvre que les huit cases autour du fortin. Plate et bordée de la couleur du maître : elle se foule ; ce qui a du
// volume arrête. Ce qu'on bâtit autour porte déjà sa couleur.
const desPieces=(s,id)=>[s.base[id].k,...dalles(s,s.base[id].k)]// Le camp ceint la plateforme, hors du bord : un ruban plein pour le premier, un ruban en tirets pour le second. La couleur seule ne
// suffirait pas, elle ressemble toujours à celle de quelqu'un (P12). Le sol nu entre le ruban et la dalle les sépare, sans filet noir (D-616).
function desRuban(g,x,y,w,k,camp,vit){const c=vit?D.camps[camp]:desMix(D.camps[camp],D.cendre2,0.7),e=1.5,r=w/2+e/2+0.9
if(camp===0){g.path(lumPave(x,y,2*r,2*r,k),c,e,true);return}const n=4,L=[]
for(let i=0;i<n;i++)for(const[a,b,p,q]of[[1,0,0,-1],[0,1,1,0],[1,0,0,1],[0,1,-1,0]]){const t=((i+0.5)/n-0.5)*(w-2*k),l=(w-2*k)/n*0.3,X=x+p*r+a*t,Y=y+q*r+b*t
L.push([[X-a*l-p*e/2,Y-b*l-q*e/2],[X+a*l-p*e/2,Y+b*l-q*e/2],[X+a*l+p*e/2,Y+b*l+q*e/2],[X-a*l+p*e/2,Y-b*l+q*e/2]])}desTous(g,L,c)}// Le sceau du camp, à cheval sur un coin de la feuille : le coin le plus dégagé, pour ne rien couvrir. Il se pose après les constructions :
// dans le calque des feuilles, une tour de la rangée d'en dessous le cachait.
function desSceau(g,s,p){const b=desBoucles(desPieces(s,p.id),s.C).sort((x,y)=>y.length-x.length)[0]
const k0=s.base[p.id].k,c0=colDe(s,k0)+0.5,r0=ligDe(s,k0)+0.5,plein=(c,r)=>dansGrille(s,c,r)&&!!s.cases[r*s.C+c]
let mieux=-9,X=0,Y=0
for(const q of b){const dx=q[0]>c0?-1:1,dy=q[1]>r0?-1:1,c=q[0]+(dx-1)/2,r=q[1]+(dy-1)/2
if(!dansGrille(s,c,r))continue
const poste=Math.abs(c+0.5-c0)===1&&Math.abs(r+0.5-r0)===1
const v=(plein(c,r)?0:4)+(plein(c,r+1)?0:2)+(plein(c-dx,r)||plein(c,r-dy)?0:1)+(poste?0:1)+(dy>0?0.5:0)+desRnd(q[0]*31+q[1])*0.1
if(v>mieux){mieux=v;X=q[0]+dx*0.08;Y=q[1]+dy*0.08}}// Un socle touche le bord du terrain : son sceau y rentre, au lieu de passer à moitié sous une fiche
const r=Math.max(3.8,desU(s)*0.3),F=desCadre(s)
g.camp(p,Math.max(F.x+r+0.6,Math.min(F.x+F.w-r-0.6,px(s,X))),Math.max(F.y+r,Math.min(F.y+F.h-r,py(s,Y))),r)}function desBase(g,s,a,id,L=desLum(s)){const p=a.players[id]
if(!p||!s.base[id])return
const u=desU(s),K=u/12,vit=s.co[id]?s.co[id].pv>0:true,x=px(s,colDe(s,s.base[id].k)+0.5),y=py(s,ligDe(s,s.base[id].k)+0.5),w=3*u-1.8*K,T=desTeintes(p),k=4.4*K
const P=lumPave(x,y,w,w,k)
lumOmbre(g,P,1.6*K,L)
const camp=a.side?a.side(id):-1
if(camp===0||camp===1)desRuban(g,x,y,w,k,camp,vit)// Une base éteinte rend sa couleur et sa lumière : on compte les survivants d'un coup d'œil, avant toute icône
if(!vit){g.fade(P,desMix(T.m,D.cendre2,0.72),desMix(T.s,D.noir,0.6),0.9)
g.fade(lumPave(x,y,w-2.4*K,w-2.4*K,k*0.86),'#23292f','#0c1014',0.9)// La dalle s'est fendue de part en part
const e=id%2?1:-1,H=[],B=[]
for(let i=0;i<8;i++){const X=x+(-1.42+i*0.405)*u,Y=y+e*(0.5-i*0.13+(desRnd(i+id*9)-0.5)*0.45)*u,f=(0.015+(i%2)*0.03+0.02)*u;H.push([X,Y-f]);B.unshift([X+1,Y+f])}g.poly(H.concat(B),'#040608');g.path(B,'#4a545c',0.3)
return}// NOTE 2026-12-29 (2.16.0) : pleine de sa couleur, à huit, chaque dalle criait plus fort que les engins qui se battaient dessus. C'est maintenant une
// tôle sombre, à peine teintée ; un cadre fin, et la couleur pleine aux quatre angles seulement : à trois mètres, eux seuls disent à qui est ce coin.
const Q=lumPave(x,y,w-1.9*K,w-1.9*K,k*0.9),claire=desClarte(T.v)>0.34,fer=claire?0.76:0.8
g.fade(P,desMix(T.v,'#1c232c',0.42),desMix(T.v,'#0d1219',0.62),0.9)
g.fade(Q,desMix(T.v,'#343c46',fer),desMix(T.b===T.m?T.v:T.b,'#10161e',fer+0.08),0.9)// Les joints des neuf dalles : ce sont des cases, on y marche
g.alpha(0.13);for(const e of[-0.5,0.5]){g.line(x+e*u,y-1.36*u,x+e*u,y+1.36*u,T.w,0.25);g.line(x-1.36*u,y+e*u,x+1.36*u,y+e*u,T.w,0.25)}g.alpha(1)
g.light(x,y,2.4*u,T.v,(0.07+0.13*L.lampe)*(claire?1:0.55))   // un bleu ou un rouge pur s'ajoute bien plus qu'un pastel
// Les angles suivent le pan coupé de la dalle ; une balise allumée dans chacun ferme la silhouette de la base même quand elle est pleine
const m=w/2-0.75*K,n=k*0.94,l=5.4*K
for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]]){g.path([[x+i*(m-n-l),y+j*m],[x+i*(m-n),y+j*m],[x+i*m,y+j*(m-n)],[x+i*m,y+j*(m-n-l)]],T.v,1.5*K)
g.circle(x+i*(m-n*0.72),y+j*(m-n*0.72),0.6*K,T.w)}}// ---------- Couche 11 : la nuit ----------
// Le courant est coupé hors du clair : un voile, et le bord exact où la règle blesse, en trait de projecteur. Le voile laisse voir un personnage
// resté dedans. Au crépuscule il ne mange encore que la marge.
function desNuit(g,s,a){if(s.phase!==2||s.av)return
const u=desU(s),cx=desCadre(s).cx,cy=desMilieu(s),t=s.tours?1:Math.max(0,Math.min(1,(s.pas-s.fin0)/NUIT.debut)),[G,H,Q,B]=desBord(s)
if(s.clair<=0.004){g.alpha(0.66);g.rect(G,H,Q-G,B-H,D.noir);g.alpha(1);return}const m=s.clair<1?0:7*(1-t),rx=s.C*s.clair/2*u+m,ry=s.R*s.clair/2*u+m,x0=Math.max(G,cx-rx),x1=Math.min(Q,cx+rx),y0=Math.max(H,cy-ry),y1=Math.min(B,cy+ry)
g.alpha(s.clair<1?0.66:0.5*t)
for(const[x,y,w,h]of[[G,H,Q-G,y0-H],[G,y1,Q-G,B-y1],[G,y0,x0-G,y1-y0],[x1,y0,Q-x1,y1-y0]])if(w>0.05&&h>0.05)g.rect(x,y,w,h,D.noir)
g.alpha(1)
if(s.clair>=1)return// Dedans, les projecteurs : ce qui est éclairé est sûr. Le trait est la limite exacte. NOTE 2026-12-29 : l'abri était presque aussi terne que le noir
// autour ; c'est maintenant le seul endroit chaud de l'image, un voile de lumière d'un bord à l'autre et son cœur au milieu.
// Plus il se ferme, plus il est vif : grand ouvert, la même force couvrait tout le terrain d'un voile laiteux. Et sitôt que l'abri d'après est annoncé,
// les projecteurs se règlent sur lui : la lumière montre où aller, avant le pointillé.
const v=desProchainClair(s,a),k=v&&v[0]>0?v[0]/s.clair:1,f=Math.min(1,(1-s.clair*k)*1.3),w=rx*k,h=ry*k
g.alpha(0.1*f);g.rect(cx-w,cy-h,w*2,h*2,'#ffd9a0');g.alpha(1)
g.push();g.translate(cx,cy);g.scale(1,ry/rx);g.light(0,0,w*1.6,'#ffcf94',0.12+0.3*f);g.light(0,0,w*0.9,D.lueur,0.2*f);g.pop()
g.frame(x0,y0,x1-x0,y1-y0,D.lueur,0.6)
if(s.clair>0.45)lumEquerres(g,cx,cy,x1-x0,y1-y0,Math.min(9,rx*0.4),D.lueur,1.3)}// Les quatre angles du clair, par-dessus la foule. NOTE 2026-12-28 (2.15.1) : au dernier carré, les Skins couvraient tout le liseré et l'on ne
// savait plus où finissait l'abri. Des angles seuls : un trait entier barrerait les visages.
function desAngles(g,s){if(s.phase!==2||s.av||s.clair<=0||s.clair>0.45)return
const u=desU(s),F=desCadre(s),w=s.C*s.clair*u,h=s.R*s.clair*u
lumEquerres(g,F.cx,desMilieu(s),w,h,Math.min(w,h)*0.27,D.lueur,1.5)}// Où le clair ira, avant qu'il y aille. En direct : le contour du dernier carré, en pointillé, dès dix secondes avant la nuit. Aux tours : ce que la
// cloche prendra, voilé, et ce qu'on y perdra. NOTE 2026-12-28 (2.15.1) : la nuit mordait 153 fois sur 477 quelqu'un que l'écran montrait au clair.
// Rend [part du terrain, vie perdue dehors], ou null quand rien n'est à annoncer : la page et l'étiquette (78) lisent la même.
function desProchainClair(s,a){if(s.phase!==2||s.av||s.clair<=0)return null
let part=NUIT.tient,perte=0
if(s.tours){const n=tpsAge(s)-3
if(n<-1||!a.turn||!a.turn.together)return null
part=TT.clair[Math.min(TT.clair.length-1,Math.max(0,n))]
perte=n<0?0:TT.dehors[Math.min(TT.dehors.length-1,n)]}else if(s.pas<s.fin0+NUIT.debut-PAS_S*10)return null
return part>=s.clair?null:[part,perte]}function desClairAVenir(g,s,a){const vient=desProchainClair(s,a)
if(!vient)return
const[part,perte]=vient
const u=desU(s),cx=desCadre(s).cx,cy=desMilieu(s),X=s.C/2*u,Y=s.R/2*u,x=X*part,y=Y*part,A=X*s.clair,B=Y*s.clair,[G,H,Q,Z]=s.clair<1?[cx-A,cy-B,cx+A,cy+B]:desBord(s)// Ce qui sera perdu se teinte de rouge sourd : sur un sol déjà sombre, un simple voile ne se distinguait plus de l'heure. NOTE 2026-12-29 : en direct
// aussi, dès que la nuit est là ; deux cadres clairs l'un dans l'autre, et l'on ne savait plus lequel faisait foi.
if(perte||s.clair<1){g.alpha(0.52)
for(const[a1,b1,w,h]of[[G,H,Q-G,cy-y-H],[G,cy+y,Q-G,Z-cy-y],[G,cy-y,cx-x-G,2*y],[cx+x,cy-y,Q-cx-x,2*y]])if(w>0.05&&h>0.05)g.rect(a1,b1,w,h,perte?'#22080a':'#26090c')
g.alpha(1)}if(perte){// En haut et en bas du clair à venir : la rangée des actions d'un joueur en cachait un, et le chiffre n'était plus lisible.
for(const v of part>0?[-y,y]:[0])dchNombre(g,part>0?cx-x-15:cx,cy+v,'-'+perte+' vie',D.lueur)}if(part<=0)return// L'abri qui vient est à l'ambre et bat lentement ; celui d'à présent reste blanc et fixe (desNuit). Deux couleurs, deux traits : un seul coup d'œil.
const P=[[cx-x,cy-y],[cx+x,cy-y],[cx+x,cy+y],[cx-x,cy+y]],bat=a.motion===0?1:0.86+0.14*Math.sin(a.t*7)
g.alpha(bat);desTous(g,dchTirets(P,4.8,1.1),D.ambre);g.alpha(1)}// Les trois sorts tirés pour cette partie, sous le terrain, image et nom : on n'attend plus un sort qui ne viendra pas (T35). Aux tours, la révélation
// prend cette place un instant.
function desJour(g,s,a){if(!desAJour(s)||s.av||s.scene>0||(s.tours&&!(a.turn&&a.turn.together)))return// Les lettres se serrent d'un rien plutôt que de perdre « Coffres : » : sans ce mot, la ligne ne disait plus de quoi elle parle (2.15.1).
const F=desCadre(s),L=s.jour.map((c)=>[c,g.dit(lecSort(s,c).nom)]),trou=4,sig=L.reduce((v,q)=>v+q[1].length,0),k=Math.max(0.6,Math.min(0.72,(F.w-6-12*L.length-trou*(L.length-1))/6/(sig+9))),l=L.map((q)=>q[1].length*6*k+12),tout=l.reduce((v,w)=>v+w,0)+trou*(L.length-1),y=F.y+F.h-10
if(tout>F.w)return// « Coffres » d'abord : trois images et trois noms sous le terrain passaient pour des boutons ou pour des pouvoirs déjà gagnés.
const mot=['Dans les coffres :','Coffres :'].map(g.dit).find((v)=>tout+v.length*6*k+6<=F.w)||'',w=mot?mot.length*6*k+6:0
let x=F.cx-(tout+w)/2+w
if(mot)g.text(mot,x-w,y-3.5*k,D.sourd,{size:k})
L.forEach((q,i)=>{dzSort(g,x+4.4,y,4.4,q[0]);g.text(q[1],x+10.6,y-3.5*k,D.creme,{size:k});x+=l[i]+trou})}// En aventure, la même ligne porte ce qui est à toute l'équipe : la vie du fortin et les essais. NOTE 2026-12-28 (2.15.1) : répétés dans
// chaque fiche à un et deux joueurs, ils manquaient partout à huit, là où l'on se demandait ce qu'on défendait.
function desCommun(g,s){if(!desAJour(s)||s.scene>0||!s.co[0])return
const F=desCadre(s),k=0.72,c=s.co[0],y=F.y+F.h-9,mots=['Fortin',c.pv+'/'+c.max,(s.av.reprises>0?'Essais '+(s.av.reprises+1):'Dernier essai')].map(g.dit),l=mots.map((m)=>m.length*6*k)
const barre=30,tout=11+l[0]+3+barre+4+l[1]+12+11+l[2],bas=c.pv*3<=c.max
let x=F.cx-tout/2
artPieces(g,x+4,y,10,ART_CHATEAU(D.ambre))
g.text(mots[0],x+11,y-3.5*k,D.creme,{size:k});x+=14+l[0]
dgeVie(g,x+barre/2,y,barre,c.pv,c.max,3);x+=barre+4
g.text(mots[1],x,y-3.5*k,bas?D.lueur:D.creme,{size:k});x+=l[1]+12
artPic(g,'essais',x+4,y,9);g.text(mots[2],x+11,y-3.5*k,D.creme,{size:k})}// ---------- Tout, dans l'ordre du §10.2 ----------
// Ce que reçoit le dessin d'une chose : les couleurs de son maître, son état. Rien de ce module ne dessine une chose.
function desChose(s,a,k,L,tons){const c=s.cases[k],de=c.vole?c.vole.de:c.de,p=de>=0?a.players[de]:null,T=p?tons[de]:null
const max=[0,PV.mur,PV.tourelle,PV.mine,PV.rocher,PV.coffre,1][c.g],neuf=c.vieux!==undefined&&c.vieux<60
const o={T,teinte:T?T.a:'',ombre:T?T.b:'',niv:c.niv||1,voie:de>=0?s.voie[de]:0,pv:c.pv,max,vise:0,charge:0,t:a.t,graine:k,lum:L,etat:c.vole?'vole':neuf?'neuf':c.g<4&&de<0?'dort':c.pv<max?'abime':'plein'}
if(neuf)o.t=Math.min(1,c.vieux/24)
if(c.g===CHOSE.ruine){// La règle a déjà oublié son maître : c'est le cœur tombé le plus proche. Il en reste 40 % : on sait encore à qui c'était, sans la prendre pour une
// défense debout.
let qui=-1,d=26
s.base.forEach((b,i)=>{const e=Math.pow(colDe(s,b.k)-colDe(s,k),2)+Math.pow(ligDe(s,b.k)-ligDe(s,k),2);if(s.co[i]&&s.co[i].pv<=0&&a.players[i]&&e<d){d=e;qui=i}})
if(qui>=0&&!s.av){o.teinte=desMix(D.cendre,a.players[qui].color,0.4);o.ombre=desMix(o.teinte,D.encre,0.34);o.T=null}o.etat='ruine';o.niv=c.niv;o.t=Math.max(0,Math.min(1,1-(c.t-RUINE+36)/36))}if(c.g===CHOSE.tourelle){const but=c.ref?lisCible(s,c.ref):null,w=centre(s,k)
o.vise=but?Math.atan2(but.y-w[1],but.x-w[0]):Math.atan2(s.R/2-w[1],s.C/2-w[0])
o.charge=c.eveil>0?0:Math.max(0,Math.min(1,1-(c.t-signe(a,TOUR.vise))/Math.max(1,TOUR.cadence-signe(a,TOUR.vise))))}if(c.g===CHOSE.mine)o.charge=c.n/(s.tours?TT.mine.reserve:MINE.reserve)
if(c.g===CHOSE.coffre)o.atout=c.ref?artCle(s,c.ref):''
if(c.vole)o.secs=s.tours?c.vole.t:Math.ceil(c.vole.t/a.realSeconds(1))
return o}function desDessine(g,s,k,x,y,u,o){const c=s.cases[k]
if(c.g===CHOSE.ruine){if(o.niv>0)dzTourelle(g,x,y,u,o);else dzMur(g,x,y,u,o,0)}else if(c.g===CHOSE.tourelle){// Au premier rang, une tour haute se tasse sur son pied : on en compte les étages et l'on voit son avion, au lieu de les perdre sous le bandeau
const tasse=ligDe(s,k)===0?[1,1,0.9,0.76][o.niv]||1:1
if(tasse<1){g.push();g.translate(0,(y+u*0.35)*(1-tasse));g.scale(1,tasse)}dzTourelle(g,x,y,u,o)
if(tasse<1)g.pop()}else if(c.g===CHOSE.mine)dzMine(g,x,y,u,o)
else if(c.g===CHOSE.rocher)dzRocher(g,x,y,u,o)
else if(c.g===CHOSE.coffre)dzCoffre(g,x,y,u,o)
else{// Deux murs du même maître se tiennent : haut, droite, bas, gauche
const col=colDe(s,k),lig=ligDe(s,k),lie=(dc,dl)=>{const v=dansGrille(s,col+dc,lig+dl)?s.cases[(lig+dl)*s.C+col+dc]:null;return v&&v.g===CHOSE.mur&&v.de===c.de}
dzMur(g,x,y,u,o,(lie(0,-1)?1:0)+(lie(1,0)?2:0)+(lie(0,1)?4:0)+(lie(-1,0)?8:0))}}// Un métier à choisir se montre-t-il ? À plus de quatre, celui qu'on ne peut payer s'efface.
const desOffre=(s,id)=>{const f=s.pl[id];return!s.voie[id]&&s.base[id]&&!(s.co[id]&&s.co[id].pv<=0)&&(s.base.length<=4||!!(f&&f.nonT>0&&f.non==='voie')||s.bourse[id].eclat>=PRIX.voie)}// Les socles d'une base. NOTE 2026-12-29 (2.16.0) : à choisir, ils passent après le bâti et un rien vers le dehors ; sous le fortin et sous ses sentinelles, on ne
// lisait plus aucune des trois images au moment où elles servent. Le métier pris, un seul reste, à plat sous tout le reste.
function desSocles(g,s,a,L,u,tons,id){const T=tons[id],b=s.base[id],voie=s.voie[id],f=s.pl[id],foule=s.base.length>4,appel=f&&!voie&&((f.nonT>0&&f.non==='voie')||s.bourse[id].eclat>=PRIX.voie),sur=f&&f.enJeu?caseDe(s,f.x,f.y):-1,e=voie?0:0.1// La voie prise, les deux autres ne disent plus rien : ils s'effacent, la cour se vide. À plus de quatre, même celui-là : la fiche porte le métier.
b.socles.forEach((k,i)=>{if(voie&&(foule||voie!==i+1))return
const dc=colDe(s,k)-colDe(s,b.k),dl=ligDe(s,k)-ligDe(s,b.k)
dzSocle(g,px(s,colDe(s,k)+0.5+dc*e),py(s,ligDe(s,k)+0.5+dl*e),u,{T,teinte:T.a,ombre:T.b,voie:i+1,lum:L,t:a.t,charge:sur===k&&!voie?f.reste/SOCLE.reste:0,etat:voie?'pris':appel?'appel':'plein'})})}// De combien s'écarte le dessin d'une sentinelle à son poste. Sur la case d'un métier à choisir, elle se range à côté : le long de la dalle, ou au-delà de
// l'angle quand les trois socles le tiennent. Sa place dans la partie ne bouge pas.
function desPoste(s,q,w){const b=s.base[q.de],i=Math.sign(q.x-w[0]),j=Math.sign(q.y-w[1]),a=(x,y)=>b.socles.includes(b.k+x+y*s.C)
if(!desOffre(s,q.de)||!a(i,j))return[i*0.16,j*0.1]
return a(-i,j)?[i*0.12,-j*0.74]:a(i,-j)?[-i*0.8,j*0.1]:[i*0.55,j*0.5]}// Couches 3 à 5 : ce qui est posé à plat, qu'on foule sans s'y cogner.
function desPlat(g,s,a,L,u,tons){const C=(k)=>[px(s,colDe(s,k)+0.5),py(s,ligDe(s,k)+0.5)]
s.base.forEach((b,id)=>{const p=a.players[id]
g.part()
if(!p||!b||(s.co[id]&&s.co[id].pv<=0))return
const T=tons[id],usine=s.cases.some((c)=>c&&c.g===CHOSE.mine&&c.de===id)
if(s.voie[id])desSocles(g,s,a,L,u,tons,id)// Après la fin des constructions, un coin d'usine vide n'est plus qu'une promesse qu'on ne peut pas tenir : il disparaît
for(const k of b.filons)if(!s.cases[k]&&!usine&&s.phase<2){const c=C(k);dchFilon(g,c[0],c[1],u,{T,teinte:T.a,lum:L})}})// Là où une caisse reviendra, sa place en pointillé : rien ne s'y bâtit, et l'on sait où revenir. Trois éclats bruns passaient pour du décor.
g.part()
const nus=s.phase===2?[]:s.rochers.filter((q)=>q.t>0&&!s.cases[q.k]).map((q)=>C(q.k))
if(nus.length)desTous(g,nus.flatMap(([x,y])=>dchTirets([[-0.3,-0.26],[0.3,-0.26],[0.3,0.3],[-0.3,0.3]].map((q)=>[x+q[0]*u,y+q[1]*u]),Math.max(2.6,u*0.28),Math.max(0.3,u*0.028))),desMix(D.kraft,L.page3,0.35))
for(const q of s.sources){g.part()
const c=C(q.k),dort=s.phase===2,seconde=a.realSeconds(1),tot=Math.max(1,Math.round(SOURCE.periode/Math.max(1,s.pl.filter((f)=>f&&!f.sorti).length))),dans=!s.tours&&q.dans>0?q.dans:0
dzSource(g,c[0],c[1],u,{charge:q.n/SOURCE.reserve,t:a.t,lum:L,graine:q.k,vient:dans?1-dans/tot:0,secs:dans?Math.ceil(dans/seconde):0,etat:dort?'dort':q.tremble>0?'neuf':'plein'})}g.part()
for(const q of s.pieges){// À demi caché : tous l'ont vu poser, puis il faut s'en souvenir ou s'approcher (§2.4)
const c=C(q.k),p=a.players[q.de]
if(p&&atoPiegeVu(s,q)){const T=tons[q.de];dzPiege(g,c[0],c[1],u,{T,teinte:T.a,ombre:T.b,lum:L,graine:q.k,t:q.t>0?1-q.t/PIEGE.claque:a.t,etat:q.t>0?'ferme':'plein'})}}g.part()                                                                 // un seul pour tous : leur nombre change sans cesse
for(const q of s.tas){if(q.t<108&&q.t%16<6&&a.motion!==0)continue                // les trois dernières secondes, il s'efface par moments
const c=C(q.k);dzTas(g,c[0],c[1],u,artCle(s,q.g),q.n)}}// Jusqu'où tire une tourelle : un disque pâle à la couleur de son maître. Il ne se montre que s'il sert à quelqu'un qui joue pour de vrai : un rival
// qui s'en approche, son maître à côté d'elle, ou elle vient d'être bâtie. Dix disques à la fois ne diraient plus rien.
function desPortee(g,s,a,u){const gens=a.players.filter((p)=>!p.bot&&s.pl[p.id]&&s.pl[p.id].enJeu),vus=[],x0=px(s,0),x1=px(s,s.C),y0=py(s,0)-u*0.5,y1=py(s,s.R)
s.cases.forEach((c,k)=>{if(!c||c.g!==CHOSE.tourelle)return
const de=maitre(c),p=a.players[de]
if(!p)return
const w=centre(s,k),r=garPortee(s.voie[de],c.niv||1)
let pres=c.vieux!==undefined&&c.vieux<PAS_S*2&&!p.bot?0:99
for(const q of gens){const f=s.pl[q.id],d=Math.sqrt(dist2(f.x,f.y,w[0],w[1]));if(amis(a,q.id,de)?q.id===de&&d<1.3:d<r+1.2)pres=Math.min(pres,d)}if(pres<99)vus.push([pres,w,r,p.color])})
vus.sort((v,w)=>v[0]-w[0]).slice(0,s.base.length>4?3:6).forEach(([,w,r,teinte])=>{// Coupé au bord du terrain : un cercle entier passait sous les fiches et dans la bande du haut
const c=desOvale(px(s,w[0]),py(s,w[1]),r*u,r*u,2).map((q)=>[Math.max(x0,Math.min(x1,q[0])),Math.max(y0,Math.min(y1,q[1]))])
g.alpha(0.1);g.poly(c,teinte);g.alpha(0.75);g.path(c,teinte,0.55,true)})
g.alpha(1)}// Ce qu'une chose rapporte ou coûte, écrit à côté d'elle pour celui qui en est tout près : « +2 » et la plaque, « 2 » et l'étoile. Les IA n'en ont pas.
function desPrix(g,s,a,u){if(s.phase===2&&!s.av)return// Un prix ne s'écrit pas là où flotte un pseudo : au départ, « JOUEUR 2 » en couvrait le chiffre. Il revient dès qu'on bouge (Y15).
const libre=(x,y)=>!s.pl.some((v)=>v&&v.enJeu&&Math.abs(v.x-x)<2.2&&(y<v.y-0.4||v.y<1.6)&&y>v.y-2.4)
for(const p of a.players){const f=s.pl[p.id],b=s.base[s.av?0:p.id],q=s.bourse[p.id]
if(p.bot||!f||!f.enJeu||!q)continue
let mieux=3.3,ou=-1
s.cases.forEach((c,k)=>{if(c&&c.g===CHOSE.rocher){const w=centre(s,k),d=dist2(f.x,f.y,w[0],w[1]);if(d<mieux){mieux=d;ou=k}}})
if(ou>=0&&q.pierre<MAX.pierre){const w=centre(s,ou),h=f.y<w[1]-0.3?0.75:-0.95;if(libre(w[0],w[1]+h))dchPrix(g,px(s,w[0]),py(s,w[1])+u*h,u,ROCHER.pierres,'pierre','+')}if(!b||s.voie[p.id]||!atoPrixVoie(s))continue                         // offert en aventure : « 2 étoiles » y mentait
// Un seul prix pour les trois socle, du côté du terrain : trois pastilles couvriraient la cour
const m=centre(s,b.socles[1]),c=centre(s,b.k)
if(dist2(f.x,f.y,c[0],c[1])>=12)continue// En biais du rond, ou juste à côté quand la plaque du fortin est là : le prix en couvrait le nom.
const q0=desPlaque(s,a,p.id,u),hors=([x,y])=>libre(x,y)&&!(q0&&Math.abs(px(s,x)-q0[0])<q0[2]+u*0.6&&Math.abs(py(s,y)-q0[1])<q0[3]+u*0.32)
const ou2=[[0.95,0.9],[1.2,0]].map((v)=>[m[0]+(m[0]-c[0])*v[0],m[1]+(m[1]-c[1])*v[1]]).find(hors)
if(ou2)dchPrix(g,px(s,ou2[0]),py(s,ou2[1]),u,PRIX.voie,'eclat')}}// La plaque d'un fortin : le nom de son maître et ses cœurs, d'un seul tenant. NOTE 2026-12-28 (2.15.1) : à huit, quatre roses et trois bleus ;
// personne ne savait quel fortin était à qui, et l'attaquant y posait son propre nom.
// NOTE 2026-12-29 (2.16.0) : elle est peinte sur la tranche de la plateforme, du côté du bord du terrain, jamais sur le bâtiment ni sur ses secondes : on
// lisait huit bandeaux avant de voir un seul fortin. Quelqu'un s'y tient : elle passe sur la tranche d'en face, puis à côté de la base.
// À plus de quatre, un cœur et le nombre qui reste : huit rangées de cinq cœurs se chevauchaient d'un fortin à l'autre et couvraient des joueurs.
// Rend [x, y, demi-largeur, demi-hauteur, nom, rayon d'un cœur], null si le fortin est tombé.
const DES_NOM=0.72
function desPlaque(s,a,id,u){const c=s.co[id],b=s.base[id],p=a.players[id]
if(s.av||!p||!b||!c||c.pv<=0)return null
const foule=s.base.length>4,n=desNbCoeurs(c),r=Math.min(2.5,u*0.22),F=desCadre(s),nom=String(p.name||'').slice(0,foule?6:8)
const w=(nom.length*6*DES_NOM+desVies(foule,n,r)+3)/2,h=3.6,X=px(s,colDe(s,b.k)+0.5),Y=py(s,ligDe(s,b.k)+0.5),borne=(v,m,z)=>Math.max(m,Math.min(z,v))
const x=borne(X,F.x+w+1,F.x+F.w-w-1),bas=F.y+F.h-desBas(s)-h,haut=[x,borne(Y-u*1.5-h*0.6,F.y+h,bas)],sous=[x,borne(Y+u*1.5+h*0.4,F.y+h,bas)],d=X<F.cx?1:-1
const cote=[d,-d].map((e)=>[X+e*(u*1.5+w+1),Y]).filter((q)=>q[0]-w>F.x&&q[0]+w<F.x+F.w)
const pris=([v,z])=>s.pl.some((q)=>q.enJeu&&Math.abs(px(s,q.x)-v)<w+u*0.4&&Math.abs(py(s,q.y)-u*0.3-z)<h+u*0.6)
const L=(Y>desMilieu(s)+u?[sous,haut]:[haut,sous]).concat(cote),q=L.find((v)=>!pris(v))||L[0]
return[q[0],q[1],w,h,nom,r]}const desNbCoeurs=(c)=>Math.max(1,Math.min(5,Math.round(c.max/PV.cristal)))// La place des vies, depuis le bord droit de la plaque
const desVies=(foule,n,r)=>(foule?6*DES_NOM+r*2+3.4:n*r*2.5+2)// Deux écriteaux qu'on ne confond pas : une base porte un bandeau plein à la couleur de son maître, assombrie, ses vies sur son bout le plus sombre ; un
// joueur, son nom de couleur sur un voile (84). Ni fenêtre ni aplat noir (D-616). part : 1 le bandeau et le nom, 2 les vies seules. De jour, le
// bandeau reste sous les joueurs et les vies passent devant tout : on ne perd jamais le nombre qui décide la partie.
function desPlaques(g,s,a,u,part){const L=a.players.map((p)=>[desPlaque(s,a,p.id,u),p,s.co[p.id]]).filter((q)=>q[0]),foule=s.base.length>4
if(part===1)for(const[[x,y,w,h,nom,r],p,c]of L){const T=desTeintes(p),l=desVies(foule,desNbCoeurs(c),r),fond=desMix(T.v,D.ombre,0.27),P=lumPave(x,y,2*w,2*h,1)
lumOmbre(g,P,1.3,LUM_JOUR)
g.fade(P,desMix(T.v,D.ombre,0.2),desMix(T.v,D.ombre,0.36),1.57)// Un voile sur le bandeau, jamais une boîte sombre posée derrière le nombre (AD1, D-616)
g.alpha(0.55);g.fadeRect(x+w-l-1.5,y-h,l+1.5,2*h,desMix(T.v,D.ombre,0.85),D.ombre,0);g.alpha(1)
g.rect(x-w+1,y-h,2*w-2,0.45,T.w)
g.text(nom,x-w+1.8,y-3.5*DES_NOM,desClarte(fond)>0.17?D.noir:'#ffffff',{size:DES_NOM,name:true})}if(part===1||!L.length)return
const r=L[0][0][5]
if(foule){dzTousCoeurs(g,L.map(([[x,y,w]])=>[x+w-6*DES_NOM-r-1.9,y,PV.cristal,PV.cristal]),r)
for(const[[x,y,w],,c]of L)g.text(String(Math.ceil(c.pv/PV.cristal)),x+w-6*DES_NOM-0.7,y-3.5*DES_NOM,D.creme,{size:DES_NOM})}else dzTousCoeurs(g,L.map(([[x,y,w],,c])=>[x+w-desVies(foule,desNbCoeurs(c),r)/2-0.3,y,c.pv,c.max]),r)}// Où se posent les points de vie d'une chose, en cases depuis son milieu : au ras de son toit, ou à son pied si la case d'au-dessus est déjà prise ou fait
// partie d'une base. NOTE 2026-12-29 : posés une case trop haut, ceux d'une tourelle tombaient sous la porte du fortin voisin, et l'on croyait que c'était lui
// qui n'avait plus qu'une vie sur quatre.
const DES_TOIT=[0,0.66,0.76,0.88]
function desOuVie(s,k,c){const col=colDe(s,k),lig=ligDe(s,k),sur=lig>0&&s.cases[k-s.C],dalle=!s.av&&s.base.some((b,i)=>b&&s.co[i]&&Math.abs(colDe(s,b.k)-col)<2&&Math.abs(ligDe(s,b.k)-lig+1)<2)
if(lig===0||sur||dalle||(s.av&&s.base[0]&&Math.abs(colDe(s,s.base[0].k)-col)<2&&Math.abs(ligDe(s,s.base[0].k)-lig+1)<2))return 0.4
return-(c.g===CHOSE.tourelle?DES_TOIT[c.niv||1]:c.g===CHOSE.mine?0.8:0.58)}// ---------- Le feu : ce qui se bat s'éclaire, le reste se tait ----------
// NOTE 2026-12-29 (2.16.0) : à huit, dalles, noms, caisses et combats avaient tous le même contraste, et l'œil ne savait pas où aller. La lumière forte est
// désormais réservée à l'action : chaque choc et chaque tir éclaire le sol et les murs autour de lui, et cette lueur meurt lentement. Une mêlée est donc la
// tache la plus claire de l'image, de loin et sans rien lire. [rayon en cases, force, durée en part de la vie d'un effet] ; dix-huit foyers au plus (I9).
const DES_FEUX={coup:[2.1,0.62,0.8],choc:[2.1,0.62,0.8],casse:[2.8,0.75,1],chute:[2.8,0.75,1],tombe:[3.2,0.8,1],cristal:[4,0.9,1],brise:[6.4,1,1],claque:[2,0.6,0.8],froisse:[4.4,0.9,1]}
function desFeux(g,s,u){const L=[],[G,H,Q,B]=desBord(s)// Dès l'attaque, le terrain et ce qui est bâti reculent d'un cran, en trois secondes : ce qui brûle et ceux qui jouent passent devant
const voile=s.av||s.tours||s.phase!==1?0:Math.min(1,(s.pas-T_ASSAUT)/(PAS_S*3))*0.2
if(voile>0){g.alpha(voile);g.rect(G,H,Q-G,B-H,D.ombre);g.alpha(1)}for(const e of s.fx){const F=DES_FEUX[e.g]
if(!F)continue
const t=1-(1-e.t/FX_T)/F[2]
if(t>0)L.push([F[1]*t,px(s,e.x),py(s,e.y),F[0]*u,t])}L.sort((v,w)=>w[0]-v[0]).slice(0,18).forEach(([k,x,y,r,t],i)=>{g.push();g.translate(x,y);g.scale(1,0.72);g.light(0,0,r,D.flamme,k)
if(i<9)g.light(0,0,r*0.55,'#ffd7a0',k*t)
g.pop()})}// Un tir éclaire la terre sous lui, à la couleur de qui tire, et la bouche qui l'a craché : on suit la bataille à ses traits de lumière.
function desTraits(g,s,a,u){for(const t of s.tirs.slice(0,12)){const c=lisCible(s,t.ref),p=a.players[t.de]
if(!c)continue
const q=Math.max(0,Math.min(1,1-t.t/TOUR.vol)),x0=px(s,t.x),y0=py(s,t.y),x=x0+(px(s,c.x)-x0)*q,y=y0+(py(s,c.y)-y0)*q
g.push();g.translate(x,y+u*0.2);g.scale(1,0.6);g.light(0,0,u*1.7,p?p.color:D.lueur,0.6);g.pop()
if(q<0.5)g.light(x0,y0-u*0.3,u*1.5,'#ffd7a0',0.7*(1-2*q))}}function desTout(g,etat,a){const s=desVue(etat,a),L=desLum(s),u=desU(s),n=s.base.length
g.clear(D.table)                                                       // hors du calque, qui le refuse (F16)
if(desFinPart(s,a)>=1){desGagne(g,s,a);return}                // le terrain n'a plus rien à dire, et rien n'en transparaît
const tons=a.players.map((p)=>desTeintes(p))// NOTE 2026-12-30 (2.17.0) : du sol au bâti, un seul calque. Un calque qui passe sur un autre se retrace en entier à chaque image (PROTOCOL §48.7) :
// les bases sur le sol, puis le bâti sur les bases, faisaient plus de 1 300 appels par image pour un décor immobile. Chaque chose a son
// morceau, vide ou non : si leur nombre bougeait, un butin de plus au sol ferait refaire tout ce qui vient après lui.
const sols=()=>{// En aventure, le lieu couvre tout le sol et porte son eau et ses murs (86) : ceux d'ici seraient dessinés pour rien
if(s.av)dzLieu(g,s,a)
else{desPage(g,s,L)
for(let i=0;i<n;i++){g.part();desBase(g,s,a,i,L)}g.part();desRelief(g,s,L);g.part();desHors(g,s,L)}desPlat(g,s,a,L,u,tons)
for(let i=0;i<Math.max(12,s.zones.length);i++){g.part();if(s.zones[i])dzZone(g,s,a,s.zones[i])}g.part()                                                               // à part : ce cadre fait le tour de l'écran, une zone qui bat l'aurait refait avec elle
// Une fumée lancée au bord s'étalait hors du terrain, jusque sur le mot « Coffres » : le fond reprend ce qui dépasse
if(!s.av&&s.zones.some((z)=>z.x<z.r||z.y<z.r||z.x>s.C-z.r||z.y>s.R-z.r))desHors(g,s,L)
g.part();desJour(g,s,a)                                             // au fond : au bord du bas, un nom ou un compteur passe devant
g.part();desPortee(g,s,a,u)
for(const p of a.players){g.part();if(s.pl[p.id]&&s.pl[p.id].enJeu)dzFantome(g,s,a,p)}g.part()}// Couche 7, par rangée : ce qui est plus bas passe devant
const rang=Array.from({length:s.R},()=>[]),forts=Array.from({length:s.R},()=>[]),points=[],temps=[],caisses=[]
for(let k=0;k<s.cases.length;k++){const c=s.cases[k]
if(!c)continue
const x=px(s,colDe(s,k)+0.5),y=py(s,ligDe(s,k)+0.5),o=desChose(s,a,k,L,tons)
if(c.g===CHOSE.rocher&&o.etat==='plein'){caisses.push([x,y,k]);continue}rang[ligDe(s,k)][colDe(s,k)]=()=>desDessine(g,s,k,x,y,u,o)// Dès qu'elle est entamée, on compte ce qui lui reste (F23). En phase 2 tous les murs s'usent ensemble : leurs points couvriraient tout
if(c.g<CHOSE.rocher&&c.pv<o.max&&c.pv>0&&!(s.phase===2&&c.g===CHOSE.mur))points.push([x,y+desOuVie(s,k,c)*u,c.pv,o.max,o.teinte||D.kraft])
if(o.secs)temps.push([x,y+u*0.62,o.secs])}// À plus de quatre, un fortin plus petit laisse voir les cases où l'on passe autour de lui
// En aventure, il est à tout le monde, et tout le monde se serre autour : plus grand, et dessiné après ceux qui passent derrière lui.
const taille=s.av?2:n>4?1.3:1.6
let commun=null// À plus de quatre, un fortin passe devant qui se tient juste derrière lui : les pieds de l'un ne cachent plus les tours de l'autre.
const devant=[],derriere=(b)=>n>4&&dgeDebout(s,a).some((p)=>{const f=s.pl[p.id],dy=f.y-ligDe(s,b.k)-0.5;return dy<-0.3&&dy>-2&&Math.abs(f.x-colDe(s,b.k)-0.5)<1.6})
s.co.forEach((c,id)=>{const b=s.base[id],p=a.players[id]
if(!c||!b||(!p&&!s.av))return
const x=px(s,colDe(s,b.k)+0.5),y=py(s,ligDe(s,b.k)+0.5),T=p&&!s.av?tons[id]:lumTons(D.ambre,D.flamme)
const ouvert=!s.av&&regOuvert(s,id),tot=!s.av&&!s.tours&&s.phase===0?T_ASSAUT-s.pas:0// Au départ aussi, le cadenas dit quand il s'ouvre, les dix dernières secondes : sans elles, on ne savait pas s'il protégeait ou menaçait.
const secs=s.tours?0:Math.ceil((c.ferme>0?c.ferme:tot>0&&tot<=a.realSeconds(10)?tot:0)/a.realSeconds(1))// La cible bat les trois secondes où les fortins s'ouvrent : c'est le moment que tout le monde attendait
const appel=ouvert&&!s.tours&&s.phase===1&&s.pas-T_ASSAUT<PAS_S*3?1:0// La visée ne s'allume que si quelqu'un peut frapper : posée sur chaque fortin toute la partie, elle le cachait sans rien apprendre
const rival=!s.av&&a.players.some((q)=>{const f=s.pl[q.id];return f&&f.enJeu&&!amis(a,q.id,id)&&dist2(f.x,f.y,colDe(s,b.k)+0.5,ligDe(s,b.k)+0.5)<9})
const chose=()=>dzCoeur(g,x,y,u,{T,teinte:T.a,ombre:T.b,pv:c.pv,max:c.max,t:a.t,graine:b.k,lum:L,cible:ouvert&&s.phase>0,appel,rival,taille,de:p&&!s.av&&a.players.some((q)=>q.id!==id&&q.color===p.color)?p:null,etat:c.ferme>0||(!s.av&&!ouvert)?'dort':'plein'})// Son propre calque : rien n'y bouge entre deux coups, et une aventure pleine d'automates a besoin de ces formes ailleurs
if(s.av)commun=[ligDe(s,b.k)+0.5,()=>g.layer('fortin',chose)]
else if(c.pv>0&&derriere(b)){devant.push([ligDe(s,b.k)+0.5,colDe(s,b.k)+0.5,()=>{chose();if(secs)dchSecs(g,x,y+u*taille*0.5,secs)}]);return}else forts[ligDe(s,b.k)][id]=chose// Après tout ce qui est bâti : une tourelle posée devant la porte cachait les secondes.
if(secs&&c.pv>0)temps.push([x,y+u*taille*0.5,secs])})// Tout ce qui est bâti suit dans le même calque, un morceau par case : une tête de tourelle qui tourne ne refait qu'elle
g.layer('terrain',()=>{sols()// Les caisses sont à tout le monde : un ton plus près du sol que ce qui a un maître. Vingt couvercles clairs attiraient l'œil avant les engins.
if(caisses.length)dzCaisses(g,caisses,u,Object.assign({},L,{mat:Object.assign({},L.mat,{caisse:L.mat.caisse.map((c)=>desMix(c,L.page3,0.24))})}))
for(let r=0;r<s.R;r++){for(let c=0;c<s.C;c++){g.part();if(rang[r][c])rang[r][c]()}for(let id=0;id<n;id++){g.part();if(forts[r][id])forts[r][id]()}}s.base.forEach((b,id)=>{g.part();if(a.players[id]&&desOffre(s,id))desSocles(g,s,a,L,u,tons,id)})})
desFeux(g,s,u);desTraits(g,s,a,u)
if(!s.av&&a.side)for(const p of a.players)if(a.side(p.id)>=0&&s.base[p.id]&&s.co[p.id]&&s.co[p.id].pv>0)desSceau(g,s,p)// Sous les personnages, à la couleur du maître : le rouge reste aux cœurs et aux gens (F23)
points.slice(0,32).forEach((q)=>g.vitals(q[0],Math.max(28,q[1]),q[2],q[3],{size:1.5,shape:'dot',color:q[4]}))
temps.forEach((q)=>(s.tours?dchNombre(g,q[0],q[1],q[2],DCH_OR):dchSecs(g,q[0],q[1],q[2])))
desClairAVenir(g,s,a)                                                // sous les gens : le voile recule le sol, jamais un visage
if(s.tours)dtrSous(g,s,a)
const gens=[],postes=a.players.map(()=>[])
s.ga.forEach((q)=>{const p=a.players[q.de]
if(!p)return// Assis à leur poste, ils se font petits et s'écartent d'un rien : quatre gardes de face cachaient tout le fortin qu'ils gardent
const T=tons[q.de],f=s.pl[q.de],w=!s.av&&!q.avec&&s.base[q.de]?centre(s,s.base[q.de].k):null,poste=w&&dist2(q.x,q.y,w[0],w[1])<3,[ex,ey]=poste?desPoste(s,q,w):[0,0],x=q.x+ex,y=q.y+ey
const G=[px(s,x),py(s,y),poste?u*0.76:u,{T,teinte:T.a,ombre:T.b,signe:q.de,pv:q.pv,max:s.voie[q.de]===REMPART?PV.gardeRempart:PV.garde,avec:q.avec,assis:!q.avec&&garAssis(s,q.de),lum:L,t:a.t+q.n,charge:q.t>0?1-q.t/GARDE.cadence:0,sens:q.avec&&f?(f.fx<0?-1:1):q.x>s.C/2?-1:1,etat:'plein'}]// En aventure, un monstre passe entre eux : chacun garde sa place dans la file
if(poste)postes[q.de].push(G);else gens.push([q.y,()=>dzGarde(g,...G)])})
s.base.forEach((b,id)=>{if(postes[id]&&postes[id].length)gens.push([ligDe(s,b.k),()=>dzGardes(g,postes[id])])})
for(const t of s.te)gens.push([t.y,()=>(DTE_BOSS[t.g]||t.g==='boss'?dzBoss(g,s,a,t):dzTerne(g,s,a,t))])
gens.sort((v,w)=>v[0]-w[0]).forEach((q)=>q[1]())
devant.sort((v,w)=>v[0]-w[0])
const debout=a.players.filter((p)=>s.pl[p.id]).sort((p,q)=>s.pl[p.id].y-s.pl[q.id].y)
const noms=dgeFoule(s,a)?null:dgeNomsLus(s,a,dgeDebout(s,a),u)             // placés une fois : traits et noms les lisent
dgeTraits(g,noms)// NOTE 2026-12-29 (2.15.1, F46) : qui attend à terre et ce qu'une tourelle vise passent sous ceux qui jouent. Rangé par la hauteur avec les autres, un
// fantôme et sa jauge cachaient plus d'une seconde celui qui se battait au pied du même fortin ; le fil et les pointes d'une visée, un quart
// d'un corps. Les pointes dépassent du corps, qui est visé se voit toujours.
for(const p of debout)if(!s.pl[p.id].enJeu&&!s.pl[p.id].sorti)dgeFantomeDe(g,s,a,p,s.pl[p.id],u*dgeTaille(s,p.id))
s.cases.forEach((c,k)=>{if(c&&c.g===CHOSE.tourelle&&maitre(c)>=0&&a.players[maitre(c)])dgeVisee(g,s,a,k,c,a.players[maitre(c)].color)})// Les éclats derrière les corps : leurs pointes dépassent, le visage reste. Devant, une mêlée n'était plus qu'un bouquet d'étoiles.
for(const e of s.fx)dzEffet(g,s,a,e)// Le jour, sous les gens : quand deux joueurs prennent le dessus et le dessous d'un fortin, sa plaque couvrait l'un des deux.
const jour=s.clair>=1,plaques=!s.av&&!dgeFoule(s,a)
if(plaques&&jour)desPlaques(g,s,a,u,1)// Sous les gens aussi : par-dessus, la barre du fortin commun rayait les visages de ceux qui passent derrière lui, et la ligne du bas la dit.
if(s.av&&s.scene<=0)dteReste(g,s)// Le fortin commun ne passe devant que ceux qui sont tout à fait derrière lui, dont il ne cache que les pieds : à moins de deux cases, il
// couvrait la moitié d'un joueur qui attend la vague, et l'on ne se trouvait plus (F46).
// Les outils de ceux qui se serrent passent derrière tous les visages ; devant un fortin qu'on frappe, juste après lui, sinon il cacherait le coup.
for(const p of debout)if(dgeSerre(s,p.id)){const f=s.pl[p.id],c=devant.find((q)=>f.y>=q[0]-0.3&&dist2(f.x,f.y,q[1],q[0])<6)
if(c)(c[3]=c[3]||[]).push(p);else dzOutil(g,s,a,p)}for(const p of debout){if(commun&&s.pl[p.id].y>=commun[0]-1.6){commun[1]();commun=null}for(let i=devant.length;i>0&&s.pl[p.id].y>=devant[0][0]-0.3;i--){const c=devant.shift();c[2]();(c[3]||[]).forEach((q)=>dzOutil(g,s,a,q))}dzPerso(g,s,a,p)}if(commun)commun[1]()
devant.forEach((q)=>q[2]())
if(s.av&&s.scene<=0)dteVieBoss(g,s,a)
for(const t of s.tirs)dzTir(g,s,a,t)// Le cœur du choc, blanc chaud, par-dessus la foule : petit et bref, il ne couvre aucun visage et dit l'instant où le coup porte
for(const e of s.fx.filter((v)=>(v.g==='coup'||v.g==='choc'||v.g==='cristal')&&FX_T-v.t<8).slice(0,8)){const k=1-(FX_T-e.t)/8;g.light(px(s,e.x),py(s,e.y)-u*0.3,u*1.25,D.lueur,0.95*k)}desNuit(g,s,a)// Redessinés dans le même ordre, avec qui passe devant eux : seul, celui de derrière sauterait au premier plan.
if(s.clair>0&&s.clair<1&&!dgeFoule(s,a))dgeDebout(s,a).sort((p,q)=>s.pl[p.id].y-s.pl[q.id].y).reduce((L,p)=>{const f=s.pl[p.id]
if(!dgeNoir(s,f.x,f.y)&&(dgeDepasse(s,p.id)||L.some((q)=>dist2(q.x,q.y,f.x,f.y)<3))){dzPerso(g,s,a,p);L.push(f)}return L},[])// Après la nuit : ternis par elle, des cœurs pleins passaient pour des cœurs perdus.
if(plaques&&!jour)desPlaques(g,s,a,u,1)
if(s.tours)dtrTout(g,s,a)                                          // après la nuit : elle éteignait l'horloge au moment du dénouement
if(s.av&&s.scene<=0)desCommun(g,s)
desPrix(g,s,a,u)
desAngles(g,s)
dgeDessus(g,s,a,noms)
dgeGestes(g,s,a,noms)
if(plaques)desPlaques(g,s,a,u,2)                                 // le nombre qui décide la partie : après les corps, les tirs et les pseudos
desGagne(g,s,a)}// ---------- La partie jouée (V31) : le terrain au petit matin ----------
// Le plan lui-même, son fortin et ses engins : 89-scene-fin.js. Ici, quand il paraît, à quelles couleurs, et ce qui y bouge.
const desFinPart=(s,a)=>(a.winners().length?Math.max(0,Math.min(1,1-(s.scene-a.realSeconds(1))/a.realSeconds(0.3))):0)
function desGagne(g,s,a){const L=a.winners(),n=L.length,q=desFinPart(s,a),t=a.motion===0?0:a.t
if(!n||!q)return
g.alpha(q);g.rect(0,0,320,180,D.encre);g.alpha(1)// La nuit d'abord, puis la scène entière : les noms du terrain ne se lisent plus au travers
if(q<0.6)return
const camp=!s.av&&n>1&&a.side?a.side(L[0].id):-1,F=s.av?lumTons(D.ambre,D.flamme):camp>=0?lumTons(D.camps[camp]):desTeintes(L[0])
g.layer('fin',()=>desRejoue(g,L.map((p)=>({p,T:desTeintes(p)})),F))// Le feu couve encore : deux foyers qui respirent, et des braises qui montent
if(n<5)for(const[x,y,k]of[[84,101,9],[243,102,10]])g.light(x,y,k*1.6,D.flamme,0.4+0.16*Math.sin(t*5+x))
const B=[[],[]]
for(let i=0;i<26;i++){const v=(desRnd(i+50)+t*(0.05+0.05*desRnd(i+9)))%1,x=58+204*desRnd(i+3)+Math.sin(t*0.8+i)*4,y=168-v*126,r=0.28+0.4*desRnd(i+20)*(1-v);B[i%2].push([[x-r,y],[x,y-r*1.4],[x+r,y],[x,y+r*1.4]])}desTous(g,B[0],'#ff9a4a');g.alpha(0.7);desTous(g,B[1],'#ffd79a');g.alpha(1)
const S=desScene()
desPlaces(n).forEach(([x,y,r,k],i)=>{const v=S.voit(r===null?[x,DES_REMPART-1.4,DES_CRETE-0.75]:[x,y,0]);g.tag(L[i],v[0],r===null?v[1]:Math.min(172,v[1]+v[2]*1.75*k+3))})}// ---------- 82 : les choses posées sur le terrain (préfixe dch) ----------
// NOTE 2026-12-29 (2.16.0, D-615) : redessiné en acier et en béton ; le papier plié, ses contours d'encre et ses étoiles faisaient enfantin.
// Une forme montre ce que la chose fait (D-600) : une porte chauffée à blanc se frappe, un dôme verrouillé protège, trois chevrons et trois canons font trois étages.
// La masse reste en tôle sombre, seule la plaque du toit et ses lampes portent la couleur du maître. Volumes, ombres et matières : 79-lumiere.js.
// Tout ceci vit dans les calques de 80 : ce qui ne bouge pas ne se paie qu'une fois. Rien ne lit donc o.t sans raison dite sur place.
//
// Ce que lit chaque dz dans `o`, en plus du §10.3 :
//   T, lum: tons du maître et lumière de l'heure, posés par 80 ; sans eux, teinte et ombre, et le plein jour.
//   t     : avancement du geste, de 0 à 1, pour 'neuf' (sort du sol, ou gagne son étage de plus) et 'ruine' (s'affaisse, puis reste au sol) ;
//           sinon des secondes, pour ce qui bouge (la fumée d'une usine, l'appel d'une cible).
//   charge: tourelle, coup prêt ; usine, acier en réserve ; station, cellules en réserve ; socle, anneau de l'arrêt.
//   vient : station, où en est la prochaine cellule, de 0 à 1 ; secs : secondes à écrire (fortin fermé, tourelle piratée, station vide).
//   etat  : 'dort' = fortin fermé, chose sans maître (base tombée) ; 'pris' = socle du métier choisi ; 'ferme' = piège qui claque (t de 0 à 1).
//   rival : fortin, false quand personne ne peut le frapper d'où il est : sa porte brûle, mais on ne la vise pas.
//   pres  : place d'usine, false quand son maître est loin : la silhouette seule, sans le prix.
//   graine: numéro de la case, pour qu'une caisse ne ressemble pas à sa voisine et ne bouge jamais.
const DCH_OR='#ffcf57'                                                   // le temps qui reste : des secondes, jamais une ressource
const DCH_ROUGE='#ff5547',DCH_ROUGE2='#c02a22'                         // les deux faces d'un cœur
const DCH_NOIR='#07090c'// Une construction neuve sort du sol : 0 à plat, un rien trop haut, puis 1 à sa place.
function dchPop(o){if(o.etat!=='neuf')return 1
const v=Math.max(0,Math.min(1,o.t===undefined?1:o.t))
return v<0.65?0.12+1.0*(v/0.65):1.12-0.12*(v-0.65)/0.35}const dchCarre=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]// Le fond d'un nombre : un voile teinté de sa couleur, sans bord, à travers lequel le sol se voit encore (D-616 : une plaque noire fait un contour).
function dchVoile(g,x,y,w,h,teinte=D.creme,k=0.55){g.alpha(k);g.rect(x,y,w,h,desMix(teinte,D.ombre,0.84),1.4);g.alpha(1)}// Des secondes ou un prix : le nombre est ce qu'on cherche, il passe devant tout. Jamais sous le plancher Y1.
function dchNombre(g,x,y,mot,teinte,k=0.72){mot=g.dit(String(mot))
dchVoile(g,x-mot.length*3*k-1.6,y-3.5*k-1.2,mot.length*6*k+3.2,7*k+2.4,teinte)
g.text(mot,x,y-3.5*k,teinte||D.creme,{size:k,align:'center'})}// Un compte à rebours s'écrit comme dans la bande du haut et sur les fiches : le nombre, puis un petit s collé. Avec un espace, « 2 S » se
// lisait comme deux choses.
function dchSecs(g,x,y,n){const k=0.88,p=0.68,w=String(n).length*6*k,l=w+5*p,h=7*k+2.4
dchVoile(g,x-l/2-1.7,y-h/2,l+3.4,h,DCH_OR)                // presque blanc : l'or se perdait sur la base d'un joueur jaune
g.text(String(n),x-l/2,y-3.5*k,D.lueur,{size:k})
g.text('s',x-l/2+w,y+3.5*k-7*p,D.lueur,{size:p})}// ---------- Ce qu'on ramasse : l'acier et la cellule, les mêmes partout (F46) ----------
// La cellule : un cylindre d'ambre entre deux bouchons d'acier, toujours debout, quand un lingot est toujours couché. L = [[x, y, demi-hauteur]…] :
// autant qu'on veut en quatre formes ; une grande, seule, prend un dégradé et sa lumière.
function dchEtoiles(g,L){const P=(f)=>L.map((q)=>f.map((v)=>[q[0]+v[0]*q[2],q[1]+v[1]*q[2]]))
desTous(g,P([[-0.22,-1],[0.22,-1],[0.22,-0.82],[0.56,-0.78],[0.62,-0.6],[0.62,0.86],[0.5,1],[-0.5,1],[-0.62,0.86],[-0.62,-0.6],[-0.56,-0.78],[-0.22,-0.82]]),'#8b98a2')
if(L.length===1&&L[0][2]>6){const[x,y,r]=L[0];g.fadeRect(x-r*0.62,y-r*0.5,r*1.24,r*1.14,'#ffdc8e','#ff8d1c',1.35);g.fadeRect(x-r*0.62,y+r*0.64,r*1.24,r*0.3,'#6a7781','#28313a',1.2)}else{desTous(g,P(dchCarre(-0.62,0.66,0.62,0.94)),'#3a454e');desTous(g,P(dchCarre(-0.62,-0.52,0.62,0.66)),D.ambre)}desTous(g,P(dchCarre(-0.4,-0.4,-0.12,0.5)),'#fff0c4')}function dzEtoile(g,x,y,u){g.light(x,y,u*0.8,D.ambre,0.45);dchEtoiles(g,[[x,y,u*0.42]])}// Un lingot d'acier, couché : sa face, son bout à l'ombre, son dessus au jour. L = [[x, y du bas, demi-largeur]…], trois formes en tout.
function dchLingots(g,L){const P=(f)=>L.map((q)=>f.map((v)=>[q[0]+v[0]*q[2],q[1]+v[1]*q[2]]))
desTous(g,P([[0.86,0],[0.64,-0.6],[0.88,-0.94],[1.1,-0.36]]),'#2f3a43')
desTous(g,P([[-1.06,0],[-0.82,-0.6],[0.64,-0.6],[0.86,0]]),'#84929d')
desTous(g,P([[-0.82,-0.6],[-0.52,-0.94],[0.88,-0.94],[0.64,-0.6]]),'#edf3f6')// De près, la marque de la fonte
for(const[x,y,w]of L)if(w>9){g.poly([[-0.5,-0.12],[-0.4,-0.44],[0.3,-0.44],[0.4,-0.12]].map((v)=>[x+v[0]*w,y+v[1]*w]),'#5a6771');g.path([[-0.82,-0.6],[0.64,-0.6]].map((v)=>[x+v[0]*w,y+v[1]*w]),'#ffffff',0.35)}}// Des lingots empilés, qu'on compte : deux au sol, les autres dessus. L = [[x, y du bas, demi-largeur du tas, combien, 1 à 4]…].
const DCH_PILE=[[[0,0,0.9]],[[-0.5,0,0.52],[0.5,0,0.52]],[[0,-0.46,0.52],[-0.5,0,0.52],[0.5,0,0.52]],[[-0.36,-0.46,0.5],[0.46,-0.46,0.5],[-0.52,0,0.52],[0.52,0,0.52]]]
function dchPlaques(g,L){dchLingots(g,L.flatMap(([x,y,w,n])=>DCH_PILE[Math.max(1,Math.min(4,n))-1].map((q)=>[x+q[0]*w,y+q[1]*w,q[2]*w])))}function dzCarton(g,x,y,u,n=3){dchPlaques(g,[[x,y+u*(n>2?0.34:0.24),u*0.44,n]])}// La pièce d'or : un disque à pans, frappé d'une barre, dont on voit la tranche. Elle a sa matière comme tout le reste ; le jeton jaune et plat du picto
// commun était la seule chose du terrain sans lumière. r : son rayon.
const DCH_PIECE=lumRond(10,1,LUM_TOUR/20)
function dchPiece(g,x,y,r){const P=(k,d)=>DCH_PIECE.map((q)=>[x+q[0]*r*k,y+(q[1]*0.9*k+d)*r])
g.fade(lumEnveloppe(P(1,0.16).concat(P(1,-0.12))),'#b57a1c','#6a3f0c',0.3)
g.fade(P(1,-0.12),'#ffe394','#eba52a',0.9)
g.fade(P(0.7,-0.12),'#d18f22','#f6c04c',0.9)
g.poly([[-0.2,-0.5],[0.1,-0.62],[0.2,-0.56],[0.2,0.32],[-0.2,0.32]].map((q)=>[x+q[0]*r,y+q[1]*r]),'#fff0bd')
g.path(P(0.94,-0.12).slice(5,9),'#fff6d8',Math.max(0.3,r*0.1))}// ---------- Métiers et modules : leurs images vivent au 88 (ART_PICS), les mêmes à la fiche, au téléphone, aux règles et au terrain ----------
const DCH_METIERS=[null,'belier','rempart','ombre']
function dzVoie(g,x,y,u,voie){if(DCH_METIERS[voie||0])artPic(g,DCH_METIERS[voie],x,y,u)}// Les deux derniers sont ceux de l'aventure, où Piratage et Explosif font autre chose (NOMS §1.4).
const DCH_ATOUTS={cle:1,froisse:1,encre:1,brume:1,colle:1,raccourci:1,repare:1,onde:1,nappe:1}
function dzAtout(g,x,y,u,cle){if(DCH_ATOUTS[cle])artPic(g,cle,x,y,u)}// Le module sur son fond violet : la marque de la famille, partout où le fond n'est pas déjà violet. r : rayon du rond.
function dzSort(g,x,y,r,cle){artSort(g,cle,x,y,r*1.12)}// ---------- Tourelle : une tête d'acier sombre sur un pied court, et ce qu'elle a d'armes ----------
// NOTE 2026-12-29 (2.16.0) : l'étage se lit sur la tête, la seule partie qu'une rangée voisine ne cache jamais : un, deux, trois tubes écartés, autant de
// chevrons sur le toit, 15 % de largeur en plus. Au pied, les chevrons semblaient appartenir à la chose de devant. La couleur du maître ne tient qu'au
// panneau du toit et à la vitre, un tiers de la tête : toute peinte, vingt fois répétée, elle faisait un étal de bonbons.
const DCH_TOUR=[[3,3.7,4.5],[3.8,4.1,5.2],[4.6,4.5,5.9]]          // hauteur du pied, son rayon, rayon de la tête, en douzièmes de case
const DCH_TETE=[[-1,-0.56],[-0.66,-0.84],[0.44,-0.84],[1,-0.46],[1,0.46],[0.44,0.84],[-0.66,0.84],[-1,0.56]]// Une tôle deux tons plus sombre que celle du sol qui l'entoure : c'est le bâti, et la peinture ressort dessus.
const dchTole=(L)=>{const S=lumMat(L,'sombre');return[desMix(S[0],S[1],0.62),S[1],desMix(S[2],S[3],0.2),S[3],S[4]]}// À l'heure bleue, la peinture remonte d'un ton : l'acier et le sol prennent le soir, jamais la couleur d'un joueur.
const dchPeint=(L,c)=>desMix(c,'#ffffff',0.14*Math.max(0,Math.min(1,((L&&L.h)||0)-1)))
function dzTourelle(g,x,y,u,o){if(o.etat==='ruine'&&(o.t===undefined||o.t>0.3))return dchRuine(g,x,y,u,o)
const L=o.lum,K=u/12,T=lumTon(o),M=dchTole(L),n=Math.max(1,Math.min(3,o.niv||1)),chute=o.etat==='ruine',dort=o.etat==='dort',pop=chute?1-2.6*(o.t||0):dchPop(o)
const[h0,r0,rt]=DCH_TOUR[n-1],h=h0*K*pop,R=lumRond(8,K,LUM_TOUR/16),P=(r,z)=>lumTourne(R.map((q)=>[q[0]*r,q[1]*r]),0,-z),tir=!dort&&o.charge>0&&o.charge<0.12,prete=!dort&&(o.charge||0)>0.95
g.push();g.translate(x,y+2.2*K)
lumOmbre(g,P(5,0),h+2*K,L)// L'ombre de contact, nette et courte : la tourelle pèse sur le sol
g.alpha(0.55);g.poly(lumPlace(P(5.4,0),0.7*K,0.5*K),D.ombre);g.alpha(1)// Piratée : le violet des modules au pied, tant qu'elle ne tire pas pour son vrai maître
if(o.etat==='vole')g.path(P(6.2,0),D.module,0.7*K,true)
lumMasse(g,P(5,0),1.1*K,M)
const B=P(r0*1.06,1.1*K),H=P(r0*0.9,h)
g.fade(lumEnveloppe(B.concat(H)),M[1],M[3],0.25)
const a=o.vise||0,c=Math.cos(a),s=Math.sin(a)*LUM_TASSE,r=rt*K,l=[11,11.8,12.6][n-1]*K,yt=-h,ht=2.4*K// Un quadrilatère du toit, dans le repère de la tête : x vers la cible
const toit=(Q)=>lumTourne(Q.map((q)=>[q[0]*r,q[1]*r]),0,yt-ht,a)
const arme=()=>{if(chute||pop<0.6)return// Des tubes longs et fins, tous de leurs tons en une seule forme : le corps, l'arête au jour, le frein de bouche
const A=lumMat(L,'acier'),X=[[0],[-2,2],[-3.2,0,3.2]][n-1].map((q)=>q*K),e=[2.3,1.9,1.7][n-1]*K,nx=-Math.sin(a),ny=c*LUM_TASSE
const lame=(de,au,v,w,dy)=>X.map((d)=>{const Q=(z,t)=>[nx*(d+t)+c*z,yt-1.3*K+dy+ny*(d+t)+s*z];return[Q(de,-v/2),Q(au,-w/2),Q(au,w/2),Q(de,v/2)]})
desTous(g,lame(r*0.72,l*0.9,e,e*0.8,0),desMix(A[1],A[3],0.42));desTous(g,lame(r*0.72,l*0.9,e*0.42,e*0.36,-e*0.24),desMix(A[0],A[1],0.35))
desTous(g,lame(l*0.86,l,e*1.15,e*1.2,0),tir?D.flamme:M[3])
if(tir){desTous(g,lame(l,l*1.24,e*1.5,e*0.2,0),D.lueur);g.light(c*l,yt-1.3*K+s*l,7*K,D.flamme,0.9)}}
if(s<0)arme()
lumMasse(g,toit(DCH_TETE).map((q)=>[q[0],q[1]+ht]),ht,M)// Le glacis tombe vers la cible, à l'ombre ; sa vitre s'allume quand le coup est prêt : c'est ce qu'on guette avant de passer
g.poly(toit([[0.44,-0.84],[1,-0.46],[1,0.46],[0.44,0.84]]),M[2])
if(!chute){const v=dchPeint(L,T.v)// Au repos la peinture est mate ; elle ne prend sa pleine couleur qu'à l'instant du tir
if(dort)g.poly(toit([[-0.84,-0.46],[0.3,-0.46],[0.3,0.46],[-0.84,0.46]]),M[1])
else g.fade(toit([[-0.84,-0.48],[0.32,-0.48],[0.32,0.48],[-0.84,0.48]]),tir?T.c:v,tir?T.v:desMix(v,D.noir,0.26),0.8)
g.poly(toit([[0.54,-0.44],[0.74,-0.38],[0.74,0.38],[0.54,0.44]]),dort?M[3]:prete||tir?T.w:T.m)
const e=[0.22,0.18,0.155][n-1]
if(pop>0.6)desTous(g,Array.from({length:n},(z,i)=>{const b=-0.18+(i-(n-1)/2)*0.34;return toit([[b+0.16,0],[b-0.14,-0.38],[b-0.14-e,-0.38],[b+0.16-e,0],[b-0.14-e,0.38],[b-0.14,0.38]])}),dort?'#7d8890':'#ffffff')}if(s>=0)arme()
if(o.etat==='abime')dchBlessure(g,0.6*K,yt-2.1*K,2.6*K)
if(chute)lumFumee(g,0,yt,5*K,0.8)
g.pop()}// Un trou noir et déchiré, la fumée qui en sort : ce qui a pris un coup se voit d'en face, avant toute jauge. Aucune flamme : l'orange vif est à la porte
// qu'on peut frapper, et une brèche allumée passait pour elle.
function dchBlessure(g,x,y,r){g.poly([[-1.05,-0.2],[-0.4,-0.75],[0.05,-0.4],[0.7,-0.85],[1.1,-0.05],[0.6,0.2],[0.75,0.75],[-0.1,0.45],[-0.7,0.8]].map((q)=>[x+q[0]*r,y+q[1]*r]),DCH_NOIR)
g.light(x+r*0.1,y+r*0.2,r*0.6,'#8a3418',0.6);lumFumee(g,x+r*0.3,y-r*1.5,r*1.6,0.75)}// Ce qui reste : des dalles à plat sur un sol brûlé, dont une à la couleur du maître. t = 1 : au repos, tant que la règle la garde. Rien ne s'y dresse :
// debout ou ronds, des débris passaient pour un monstre ou un projectile.
function dchRuine(g,x,y,u,o){const K=u/12*(o.graine%2?-1:1),k=Math.abs(K),T=lumTon(o),M=lumMat(o.lum,'beton'),S=lumMat(o.lum,'sombre'),t=o.t===undefined?1:o.t,P=(l)=>l.map((q)=>[q[0]*K,q[1]*k])
g.push();g.translate(x,y+1.6*k)
g.push();g.scale(1,0.55);g.shade(0,0,7.4*k,D.noir,0.8);g.pop()
g.fade(P([[-5,0.8],[-3.6,-1.9],[-0.9,-1.4],[-1.7,1.6]]),M[1],M[3],0.7)
g.fade(P([[0.6,2.4],[1.2,-0.2],[4.8,0.2],[4.2,2.9]]),S[1],S[3],0.7)
g.fade(P([[-1.8,0.2],[0.2,-2.9],[3.4,-1.9],[1.3,1]]),T.m,desMix(T.s,D.noir,0.4),0.8)
if(t<1)lumFumee(g,0,-1.5*k,5*k,0.8*(1-t),t)
g.pop()}// ---------- Mur : trois pans de béton, un par vie, un seul filet de couleur au sommet ----------
// `liens` : 1 en haut, 2 à droite, 4 en bas, 8 à gauche. Lié, il va jusqu'au bord de sa case et tient au suivant : on voit une enceinte, et son trou.
// NOTE 2026-12-29 (2.16.0) : un pan tombe par vie perdue. On compte ceux qui restent, de loin, sans point ni chiffre. La couleur court sans coupure :
// une pastille par pan en faisait des touches de clavier.
function dzMur(g,x,y,u,o,liens=0){if(o.etat==='ruine')return dchRuine(g,x,y,u,o)
const L=o.lum||LUM_JOUR,K=u/12,T=lumTon(o),M=lumMat(L,'beton'),max=o.max||3,perdu=Math.max(0,max-(o.pv===undefined?max:o.pv)),h=4.2*K*dchPop(o),e=4.6*K
const haut=liens&1,bas=liens&4,debout=(haut||bas)&&!(liens&10),joints=[],bandes=[],gravats=[],jour=desMix(M[0],M[1],0.55)// Le filet, de p à q le long du mur ; il ne s'arrête qu'à un bout libre
const bande=(p,q,v)=>bandes.push(v?dchCarre(-0.6*K,p-h,0.6*K,q-h):dchCarre(p,-0.6*K-h,q,0.6*K-h))
const masse=(P,S)=>{lumMasse(g,P,h,[jour,M[1],M[2],M[3],M[4]],S)}// Un pan de mur, de a à b le long de son axe ; tombés : combien de ses trois blocs, par un bout puis par l'autre
const pan=(a,b,v,tombes)=>{const t=(b-a)/3,a1=tombes>1?a+t:a,b1=tombes?b-t:b,m=(a1+b1)/2,l=b1-a1,f=0.7*K
masse(v?lumPave(0,m,e,l):lumPave(m,0,l,e),L)// Les joints ne se voient que sur le flanc : le dessus reste d'un seul tenant
if(!v)for(let i=1;i<3;i++){const q=a+i*t;if(q>a1+f&&q<b1-f)joints.push(dchCarre(q-0.2*K,e/2-h,q+0.2*K,e/2))}bande(a1+(a1>a||(!v&&!(liens&8))||(v&&!haut)?f:0),b1-(b1<b||(!v&&!(liens&2))||(v&&!bas)?f:0),v)
for(const q of[b1<b&&[(b1+b)/2,1],a1>a&&[(a1+a)/2,-1]])if(q)gravats.push(...[[-0.5,0.3,1.5],[0.9,0.9,1.1],[0.3,-1,1.2]].map((r)=>{const X=r[0]*K*q[1],Y=r[1]*K,d=r[2]*K,c=v?[X*1.6,q[0]+Y]:[q[0]+X,Y*1.4];return[[c[0]-d,c[1]+d*0.5],[c[0]-d*0.4,c[1]-d*0.7],[c[0]+d*0.7,c[1]-d*0.4],[c[0]+d,c[1]+d*0.5]]}))}
g.push();g.translate(x,y+1.8*K)
if(debout)pan(haut?-6*K:-5.6*K,bas?6*K:5.6*K,true,perdu)
else{// À un angle, un bras va rejoindre le mur du dessus ou du dessous
if(haut){masse(lumPave(0,-3*K,e,6*K),L);bande(-6*K,0,true)}pan(liens&8?-6*K:-5.7*K,liens&2?6*K:5.7*K,false,perdu)
if(bas){masse(lumPave(0,3*K,e,6*K),null);bande(0,6*K,true)}}if(joints.length)desTous(g,joints,M[3])
if(gravats.length)desTous(g,gravats,M[1])
desTous(g,bandes,o.etat==='dort'?'#6b757d':T.c)
g.pop()}// ---------- Place d'usine et usine ----------
// Tirets d'un tracé fermé : autant de petits morceaux à fondre en quelques formes (desTous). 80 s'en sert pour la nuit à venir.
function dchTirets(pts,pas,e){const out=[]
pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length],d=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(d/pas)),a=(q[0]-p[0])/d,b=(q[1]-p[1])/d
for(let j=0;j<n;j++){const s=(j+0.18)*d/n,t=(j+0.82)*d/n,X=p[0]+a*s,Y=p[1]+b*s,Z=p[0]+a*t,V=p[1]+b*t;out.push([[X-b*e,Y+a*e],[Z-b*e,V+a*e],[Z+b*e,V-a*e],[X+b*e,Y-a*e]])}})
return out}// Vide, elle dit ce qu'on peut y bâtir et à quel prix : l'ombre pleine d'une usine, à la couleur de qui peut l'y poser ; dessous, le nombre et le tas de
// lingots de sa fiche. o.pres === false : son maître est loin, la silhouette suffit.
const DCH_USINE=[[-5,0],[-5,-3.6],[-2.3,-5.2],[-2.3,-3.6],[0.4,-5.2],[0.4,-3.6],[3,-5.2],[3,-7.2],[4.8,-7.2],[4.8,0]]
function dchFilon(g,x,y,u,o){const T=lumTon(o),K=u/12,prix=o.pres!==false,k=Math.max(0.76,u*0.05),P=(l,d)=>l.map((q)=>[x+q[0]*K,y+(q[1]+d)*K]),d=prix?0.6:3.4
g.alpha(0.5);g.poly(P(DCH_USINE,d),T.v)
g.alpha(0.75);g.path(P(DCH_USINE.slice(1,9),d),T.c,0.4);g.alpha(1)
if(!prix)return
const w=Math.max(3.4,3.3*K),l=5.4*k+0.6+2.1*w,b=y+1.5*K+7*k
g.text(String(PRIX.mine),x-l/2,b-7*k,D.creme,{size:k})
dchPlaques(g,[[x+l/2-1.06*w,b-0.4,w,3]])}// Pleine, l'usine aligne ses lingots devant le four : on les compte de loin, 0 à 4.
function dzMine(g,x,y,u,o){if(o.etat==='ruine')return dchRuine(g,x,y,u,o)
const L=o.lum,K=u/12,T=lumTon(o),M=lumMat(L,'sombre'),pop=dchPop(o),dort=o.etat==='dort',abime=o.etat==='abime',n=dort?0:Math.round((o.charge||0)*4),h=4*K*pop
g.push();g.translate(x,y+1.2*K)
const P=lumPave(-0.6*K,0.2*K,10.6*K,6*K,0.5*K),z=2.9*K-h,f=-2.5*K-h,e=0.55*K*pop
lumOmbre(g,P,h+2*K,L)
lumMasse(g,P,h,M)// Le toit peint : trois pans qui montent chacun un peu vers la droite, comme les sheds d'un atelier, dans un cadre de tôle sombre
const R=[-5.4,-2.2,1].map((a)=>[a*K,(a+3)*K])
for(const[a,b]of R)g.fade([[a,z],[b,z-e],[b,f-e],[a,f]],dort?M[1]:T.m,dort?M[0]:T.c,-0.25)
desTous(g,R.map(([a,b])=>[[b-0.45*K,z-e],[b,z-e],[b,f-e],[b-0.45*K,f-e]]),dort?M[4]:T.w)// La cheminée, au fond à droite, cerclée de la couleur du maître
const C=[3.4*K,-1.6*K],hc=8.6*K*pop
lumMasse(g,lumPave(C[0],C[1],2.2*K,2*K,0.5*K),hc,lumMat(L,'acier'))
if(!dort)g.rect(C[0]-1.1*K,C[1]+1*K-hc+1.1*K,2.2*K,0.9*K,T.v)// Le four : une seule bouche, ouverte et chaude ; on sait qu'elle fabrique
const q=Math.max(0.1,h-0.9*K)
g.fadeRect(-3.4*K,3.2*K-q,5.2*K,q,dort?'#1b2126':'#ffe0a0',dort?'#12171b':'#dc5a18',1.57)
if(!dort){g.push();g.translate(-0.8*K,4*K);g.scale(1,0.6);g.light(0,0,7*K,D.flamme,0.6);g.pop()}if(abime)dchBlessure(g,-2.6*K,-h-1*K,2.5*K)
else if(!dort&&pop>=1){// Une bouffée qui monte, par huitièmes de seconde : le calque ne se refait pas à chaque image
const v=(Math.floor((o.t||0)*8)/8*0.45+(o.graine||0)*0.37)%1
g.shade((3.6+3.4*v)*K,(-11.6-5*v)*K,(2.4+2.6*v)*K,'#8b979f',0.75*(1-v))}if(n&&pop>0.9)dchLingots(g,Array.from({length:n},(z,i)=>[(-4.35+i*2.9)*K,5.9*K,1.32*K]))
g.pop()}// ---------- Piège : quatre mâchoires à plat autour d'un contact, puis dressées ----------
function dzPiege(g,x,y,u,o){const K=u/12,T=lumTon(o),pop=dchPop(o),ferme=o.etat==='ferme',v=ferme?Math.max(0.25,Math.min(1,o.t===undefined?1:o.t*2.5)):0,A=lumMat(o.lum,'acier'),R=lumTourne(lumRond(8,5*K*pop,LUM_TOUR/16),0,0)
g.push();g.translate(x,y+0.6*K)
g.poly(R,'#0d1216');g.path(R,T.v,0.95*K,true)// Ouvertes, elles se couchent vers le bord ; refermées, elles se croisent en l'air au-dessus du contact
const jour=[],nuit=[]
for(let i=0;i<4;i++){const a=LUM_TOUR/8+i*LUM_TOUR/4,c=Math.cos(a),s=Math.sin(a)*LUM_TASSE,d=(1.5+2.2*v)*K*pop,w=1.5*K,l=(4-3.4*v)*K*pop,H=6.6*v*K
const m=[c*d,s*d],p=[c*(v?l:l+0.3*K),s*l-H]
jour.push([[m[0]-s*w,m[1]+c*w],[p[0],p[1]],m]);nuit.push([[m[0]+s*w,m[1]-c*w],[p[0],p[1]],m])}desTous(g,nuit,A[1]);desTous(g,jour,A[0])
g.circle(0,ferme?-5*v*K:0,1.15*K,D.danger);g.light(0,ferme?-5*v*K:0,4.6*K,D.danger,ferme?0.9:0.55)
g.pop()}// ---------- Caisses : des conteneurs d'acier, à tout le monde ; un coup arrache le panneau, et l'on voit les lingots qu'ils contiennent ----------
// NOTE 2026-12-29 (2.16.0) : quatre silhouettes tirées de la case (un long, deux empilés, un bâché, un court et ses deux fûts). Beige, à couvercle et posée
// de travers, la caisse restait un carton de déménagement, semé quarante fois. Son dessus est plus clair que le sol à toute heure : c'est ce qui se
// prend ; un rocher, lui, est sombre. La barre d'acier claire en travers promet ce qu'elle donne.
// Une boîte = [x, y, largeur, profondeur, hauteur, angle, posée à, bâchée], en douzièmes de case.
const DCH_CAISSES=[[[0,1.6,10.6,5.6,4.2,0,0,0]],[[0,2,10,6,3.2,0,0,0],[-1,1.9,7.2,5,3,0.1,3.2,0]],[[0,1.7,9.6,6.4,4.4,0,0,1]],[[-1.7,1.6,6.6,6,4.8,0,0,0]],]
const dchVers=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]// Un point du pan [haut gauche, haut droite, bas droite, bas gauche], à (s, t) de 0 à 1 ; et un bandeau de ce pan.
const dchPan=(F,s,t)=>dchVers(dchVers(F[0],F[1],s),dchVers(F[3],F[2],s),t)
const dchBande=(F,s0,t0,s1,t1)=>[dchPan(F,s0,t0),dchPan(F,s1,t0),dchPan(F,s1,t1),dchPan(F,s0,t1)]// Les pans visibles d'une boîte tournée : son dessus, sa face, et le côté que l'angle découvre (jour : il regarde la source).
function dchBoite(x,y,k,s,[bx,by,w,d,h,a,z],pop){const v=a+(desRnd(s)-0.5)*0.16,P=lumTourne(lumPave(0,0,w*k,d*k),x+bx*k,y+(by-z*pop)*k,v),H=P.map((q)=>[q[0],q[1]-h*k*pop])
return{P,dessus:H,face:[H[3],H[2],P[2],P[3]],cote:v>0?[H[2],H[1],P[1],P[2]]:[H[0],H[3],P[3],P[0]],jour:v<0}}// Les deux fûts à côté d'un conteneur court : [x, y] de leur pied, en douzièmes de case.
const DCH_FUTS=[[3.7,0.6],[4.6,3]]
function dchCaisses(g,l,u,L,pop,ouvertes){// Leur acier ne prend que le tiers de la couleur du soir : tout à fait réchauffé, il redevenait du carton
const k=u/12,H=L&&L.sa?L:LUM_JOUR,C=lumMat(L,'caisse').map((c,i)=>desMix(c,LUM_MAT.caisse[i],0.66)),clair=desMix(C[0],C[1],0.5),sorte=(s)=>(ouvertes?3:Math.floor(desRnd(s*0.7+1)*4)%4)
const V=l.map(([x,y,s])=>DCH_CAISSES[sorte(s)].map((b,i)=>[dchBoite(x+(ouvertes?1.7*k:0),y,k,s+i*7,ouvertes?[b[0],b[1],9,b[3],5.2,0,0,0]:b,pop),b]))
const F=ouvertes?[]:l.filter((q)=>sorte(q[2])===3).flatMap(([x,y])=>DCH_FUTS.map((f)=>[x+f[0]*k,y+f[1]*k])),fut=(r,h0,h1)=>F.map((f)=>lumEnveloppe([h0,h1].flatMap((h)=>lumRond(8,r*k,LUM_TOUR/16).map((q)=>[f[0]+q[0],f[1]+q[1]*0.62-h*k*pop]))))// Leurs ombres, d'un seul tenant et courtes : longues, elles se confondaient avec celles des rochers
g.alpha(H.sa);desTous(g,V.map((B)=>{const P=B[0][0].P,h=B.reduce((t,q)=>t+q[1][4],0)*k*pop*0.6;return lumEnveloppe(P.concat(P.map((q)=>[q[0]+h*H.sx,q[1]+h*H.sy])))}),D.ombre);g.alpha(1)
if(F.length){desTous(g,fut(1.5,0,3.1),desMix(C[2],C[3],0.25));desTous(g,F.map((f)=>dchCarre(f[0]-1.35*k,f[1]-2.9*k*pop,f[0]-0.7*k,f[1]+0.2*k)),C[1]);desTous(g,fut(1.5,3.1,3.1),C[0])}// D'abord celles du sol, puis celles qu'on a posées dessus
for(let i=0;i<2;i++){const B=V.filter((q)=>q[i]).map((q)=>q[i]),tous=(f,teinte)=>{const P=B.flatMap(f);if(P.length)desTous(g,P,teinte)},nus=(f)=>([b,q])=>(q[7]?[]:f(b)),bache=(f)=>([b,q])=>(q[7]?f(b):[])
tous(([b])=>[b.face],C[2]);tous(([b])=>(b.jour?[b.cote]:[]),C[1]);tous(([b])=>(b.jour?[]:[b.cote]),C[3])// Les nervures de la tôle, puis ses montants d'angle au jour
if(!ouvertes)tous(nus((b)=>[0.2,0.36,0.52,0.68,0.84].map((s)=>dchBande(b.face,s-0.035,0.14,s+0.035,0.9))),C[3])
tous(nus((b)=>[dchBande(b.face,0,0,0.075,1),dchBande(b.face,0.925,0,1,1)]),C[1])
if(ouvertes){const noir=desMix(C[3],D.noir,0.35)
tous(([b])=>[b.dessus],clair);tous(([b])=>[dchBande(b.dessus,0,0,1,0.08)],C[0])// Le panneau de face a cédé : il gît devant, et les lingots qu'un dernier coup donnera luisent au fond
tous(([b])=>[[dchPan(b.face,0.1,0.1),dchPan(b.face,0.56,0.1),dchPan(b.face,0.68,-0.2),dchPan(b.face,0.8,0.12),dchPan(b.face,0.9,0.06),dchPan(b.face,0.9,0.97),dchPan(b.face,0.1,0.97)]],noir)
tous(([b])=>[[dchPan(b.face,0.02,1.02),dchPan(b.face,0.62,1.04),dchPan(b.face,0.5,1.42),dchPan(b.face,-0.14,1.36)]],C[1])
dchPlaques(g,B.map(([b])=>{const p=dchPan(b.face,0.5,0.95);return[p[0],p[1],3.3*k,3]}))
continue}tous(([b])=>[b.dessus],clair)// Une bâche : elle mord sur la face en festons, tendue sur son arceau, et deux sangles la tiennent
tous(bache((b)=>[[b.dessus[0],b.dessus[1],...[[1,0.62],[0.84,0.4],[0.66,0.66],[0.5,0.42],[0.32,0.68],[0.16,0.42],[0,0.6]].map((q)=>dchPan(b.face,q[0],q[1]))]]),desMix(C[1],D.sapin,0.5))
tous(bache((b)=>[dchBande(b.dessus,0,0,1,0.5)]),desMix(C[0],D.sapin,0.3));tous(bache((b)=>[dchBande(b.dessus,0,0.5,1,1)]),desMix(C[1],D.sapin,0.3))
tous(bache((b)=>[0.26,0.74].flatMap((s)=>[dchBande(b.dessus,s-0.035,0,s+0.035,1),dchBande(b.face,s-0.035,0,s+0.035,0.8)])),desMix(C[2],C[3],0.6))// Le toit nervuré, la barre claire en travers, l'arête au jour
tous(nus((b)=>[0.14,0.28,0.72,0.86].map((s)=>dchBande(b.dessus,s-0.03,0.1,s+0.03,0.92))),C[1])
tous(nus((b)=>[dchBande(b.dessus,0.42,0,0.58,1)]),desMix(C[0],C[4],0.7))
tous(([b])=>[dchBande(b.dessus,0,0,1,0.08)],C[0])// Un voyant d'ambre sur la serrure : il y a quelque chose dedans
tous(nus((b)=>[dchBande(b.face,0.44,0.3,0.56,0.52)]),D.ambre)}}function dzRocher(g,x,y,u,o){dchCaisses(g,[[x,y,o.graine||0]],u,o.lum,dchPop(o),o.etat==='abime'||o.pv===1)}// Les caisses fermées, toutes ensemble : l'on en voit jusqu'à vingt à la fois. l : [x, y, graine].
function dzCaisses(g,l,u,lum){dchCaisses(g,l,u,lum,1,false)}// ---------- Coffre : une mallette blindée, son module en grand ; dessous, les coups qui restent ----------
function dzCoffre(g,x,y,u,o){const L=o.lum,K=u/12,M=dchFlanc(L,'module',0.4),pop=dchPop(o),max=o.max||3,pv=o.pv===undefined?max:o.pv,perdu=max-pv,h=6*K*pop
g.push();g.translate(x,y+2*K)
g.push();g.scale(1,0.62);g.light(0,0,13*K,D.module,0.42);g.pop()
lumMasse(g,lumPave(0,0,11.4*K,6.4*K,1.3*K),h,M,L||LUM_JOUR)// Deux arêtes renforcées : un coffre se force, une caisse se casse
desTous(g,[[-4.4,-3.2],[3.2,4.4]].map(([a,b])=>dchCarre(a*K,3.2*K-h,b*K,3.1*K)),M[1])
if(perdu){dchBlessure(g,4.2*K,-h-1*K,1.9*K);if(perdu>1)g.poly([[-5.7,1.9],[-4.4,-0.4],[-4.9,-1.6],[-2.8,-2.6],[-3.6,-0.6],[-2.4,0.4],[-4,2]].map((q)=>[q[0]*K,q[1]*K]),DCH_NOIR)}if(pop>0.6){if(o.atout){const P=lumPave(0,-3.6*K,8.4*K,8.4*K,2.2*K);g.fade(P,'#7a57cc','#33236b',0.8);g.path(P,'#d9c8ff',0.45*K,true);dzAtout(g,0,-3.6*K,7.4*K,o.atout)}else lumFente(g,0,-0.8*K,4*K,1*K,{v:D.module,w:'#e6d9ff'},0.7)// Une jauge en crans, un par coup, et seulement s'il est entamé : trois points sous chaque coffre ne se lisaient pas (2.15.1).
if(perdu){const w=11*K,e=Math.max(1.7,1.9*K),y0=4*K,cran=(i)=>dchCarre(-w/2+w*i/max+0.3,y0,-w/2+w*(i+1)/max-0.3,y0+e),tous=Array.from({length:max},(z,i)=>i)
desTous(g,tous.filter((i)=>i<pv).map(cran),D.module);desTous(g,tous.filter((i)=>i>=pv).map(cran),'#54467c')}}g.pop()}// ---------- Cœurs d'un fortin : un par tranche de huit coups ----------
const DCH_COEUR=[[0,1],[-0.98,0.08],[-1.08,-0.42],[-0.62,-0.92],[-0.18,-0.8],[0,-0.48],[0.18,-0.8],[0.62,-0.92],[1.08,-0.42],[0.98,0.08]]
const dchCoeur=(x,y,r)=>DCH_COEUR.map((q)=>[x+q[0]*r,y+q[1]*r])// Ce qui reste d'un tracé sous une hauteur : un cœur entamé se vide par le haut.
function dchSous(pts,h){const out=[]
pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length]
if(p[1]>=h)out.push(p)
if((p[1]>=h)!==(q[1]>=h)){const k=(h-p[1])/(q[1]-p[1]);out.push([p[0]+(q[0]-p[0])*k,h])}})
return out}// Un cœur entamé garde toujours un tiers de rouge : à un huitième, il n'en restait qu'un filet sous la pointe et un fortin encore debout
// avait l'air d'avoir zéro cœur, alors que sa fiche en comptait un (2.15.1).
const dchNiveau=(y,r,k)=>y+r-(0.36+0.56*k)*r*1.92// l : [x, y, pv, max]… Ses cœurs, taillés en deux facettes ; ceux qu'il a perdus restent en creux. Chaque teinte se pose une fois pour tous.
function dchCoeurs(g,l,r,avant){const vides=[],creux=[],pleins=[],ombres=[]
for(const[x,y,pv,max]of l){const n=Math.max(1,Math.min(5,Math.round(max/8))),par=max/n,X=(i)=>x+(i-(n-1)/2)*r*2.5
if(avant)avant(X(0),y,X(n-1))
for(let i=0;i<n;i++){const c=dchCoeur(X(i),y,r),k=Math.max(0,Math.min(1,pv/par-i)),d=[[X(i),y-r*0.48],...c.slice(6),c[0]],h=dchNiveau(y,r,k)// Plein, son creux ne se verrait pas : on ne le dessine pas
if(k<1){vides.push(c);creux.push(dchCoeur(X(i),y,r*0.74))}if(k>0){pleins.push(k>=1?c:dchSous(c,h));ombres.push(k>=1?d:dchSous(d,h))}}}desTous(g,vides,'#9a5650');desTous(g,creux,'#2a1214');desTous(g,pleins,DCH_ROUGE);desTous(g,ombres.filter((q)=>q.length>2),DCH_ROUGE2)}// Ceux de tous les fortins d'un coup, dans la fenêtre noire de leur plaque ; r : demi-largeur d'un cœur.
function dzTousCoeurs(g,l,r){dchCoeurs(g,l,r)}// fond : une plaque sombre dessous, pour une fiche ou une tuile.
function dzCoeurs(g,x,y,r,pv,max,fond){dchCoeurs(g,[[x,y,pv,max]],r,(a,b,c)=>{g.alpha(fond?0.55:0.4);g.rect(a-r*1.6,b-r*1.45,c-a+r*3.2,r*2.9,D.ombre,r*0.3);g.alpha(1)})}// ---------- Fortin : la plus grosse chose du terrain ----------
// Une halle à deux niveaux, une tour de guet d'un seul côté, un mât. Asymétrique exprès : deux tours et une porte font un visage. Fermé, sa porte est
// barrée et un dôme le couvre : aucun coup n'y fait rien. Ouvert, la porte brûle. Il perd sa halle, puis sa tour, puis tout.
// NOTE 2026-12-29 (2.16.0) : la silhouette des images de mode (89), à la taille du terrain : murs de tôle sombre, corniches de béton, bandeau de vitres
// ambre, le toit seul peint. Il tient les trois quarts de sa dalle ; plus petit, on y voyait un appareil ménager.
// o.cible : un rival peut le frapper maintenant ; o.rival : il y en a un à portée, on vise la porte ; 'dort' : fermé, et o.secs dit encore combien de temps.
function dzCoeur(g,x,y,u,o){const L=o.lum,T=o.T||lumTons(o.teinte||D.cendre,o.ombre),max=o.max||24,pv=o.etat==='ruine'?0:o.pv===undefined?max:o.pv,mort=pv<=0,ferme=o.etat==='dort'&&!mort,pop=dchPop(o)
const image=u>26,U=u*(image||o.nu?1.12:1+0.58*(o.taille||1.6)),K=U/20.5,M=dchTole(L),B=lumMat(L,'beton'),C=[desMix(B[0],B[1],0.35),B[1],B[2],B[3],B[4]],troue=pv<max*0.7,ebrechee=pv<=max/2
const P=(X,Y,w,d,c,z=0)=>lumPave(X*K,Y*K-z*pop*K,w*K,d*K,c*K),v=dchPeint(L,T.v),peint=(Q)=>g.fade(Q,v,desMix(v,D.noir,0.3),0.8),vitre=ferme?'#8d6a3c':'#ffd48a',vitre2=ferme?'#4b3a26':'#ef9a3a'
g.push();g.translate(x,y+4.2*K)
if(mort)dchEpave(g,K,T,L)
else{const H=(ebrechee?5.8:8.4)*pop
lumOmbre(g,P(0,0,20.5,11.6,3),3*K,L);lumOmbre(g,P(-6,-0.6,6,5.4,1.6),(H+4)*K,L,0.8)// La dalle de béton et sa rampe : le seul endroit clair au pied, on voit par où l'on entre
lumMasse(g,P(0,0,20.5,11.6,3),1.5*K,C)
g.fade([[-0.4,4.2],[6.4,4.2],[7.2,7.4],[-1.2,7.4]].map((q)=>[q[0]*K,q[1]*K]),B[0],B[2],1.57)
g.translate(0,-1.5*K)// La halle, sa corniche, l'étage en retrait et sa grande plaque peinte
lumMasse(g,P(2.7,-1.2,13.4,8.2,1.9),5.2*K*pop,M)
lumMasse(g,P(2.7,-1.2,13.8,8.5,2,5.2),0.7*K,C)
lumMasse(g,P(3.4,-1.7,10.4,5.8,1.5,5.9),2.6*K*pop,M)
peint(P(3.4,-1.7,8.8,4.4,1.1,8.5))
desTous(g,[5.9,4.1].map((a)=>[[a+0.6,-3.9],[a+1.6,-3.9],[a+0.3,0.5],[a-0.7,0.5]].map((q)=>[q[0]*K,(q[1]-8.5*pop)*K])),T.w)// Trois meurtrières allumées sous le toit : quelqu'un veille
desTous(g,[-0.9,2.4,5.7].map((a)=>dchCarre(a*K,(1.2-7.6*pop)*K,(a+2)*K,(1.2-6.7*pop)*K)),vitre)// La tour : un fût, une vigie de verre en surplomb, sa casquette peinte
lumMasse(g,P(-6,-0.6,6,5.4,1.6),H*K,M)
if(ebrechee){// La vigie est tombée : le fût béant, ses tôles tordues du côté du fond, et le feu qui couve dedans
const Q=(l)=>l.map((q)=>[q[0]*K,(q[1]-H)*K])
g.fade(Q([[-8.8,-1.6],[-8.9,-2.9],[-7.8,-2.7],[-6.9,-5.4],[-5.9,-4.9],[-5.3,-3],[-3.3,-2.3],[-3.3,-0.8]]),M[1],M[3],1.57)
g.poly(Q([[-8.2,-1.7],[-7.4,-2.6],[-4.6,-2.6],[-3.8,-1.7],[-3.8,0.4],[-4.6,1.3],[-7.4,1.3],[-8.2,0.4]]),DCH_NOIR)
g.light(-6*K,(-0.4-H)*K,3.4*K,D.flamme,0.8);lumFumee(g,-5.6*K,(-5-H)*K,5*K,0.8)}else{const V=P(-6,-0.6,7.6,6.6,2.1,8.4)
lumMasse(g,V,2.5*K*pop,[vitre,vitre2,vitre,vitre2,vitre])// Ses montants : aux angles et au milieu de chaque pan, du même acier que les murs
desTous(g,[V[2],V[3],V[4],V[5],V[6],V[7],[-6*K,V[4][1]]].map((q)=>dchCarre(q[0]-0.24*K,q[1]-2.5*K*pop,q[0]+0.24*K,q[1])),M[3])
lumMasse(g,P(-6,-0.6,8.6,7.4,2.4,10.9),0.9*K,M)
peint(P(-6,-0.6,6.2,5,1.7,11.8))
if(!ferme)g.light(-6*K,0.2*K-9.6*K*pop,8*K,D.ambre,0.5)}// Le mât, au fond de la halle : sa balise porte la couleur du camp au-dessus de la mêlée
const ym=(-3.6-5.9*pop)*K,yh=ym-8*K*pop
g.blade(8.6*K,ym,8.6*K,yh,M[4],0.8*K,0.35*K);g.circle(8.6*K,yh,0.8*K,T.w);g.light(8.6*K,yh,4.4*K,T.v,0.8)
dchPorte(g,3*K,2.9*K,K,5.2*K*pop,ferme,o)
if(troue)dchBlessure(g,7*K,-9.6*K*pop,2.2*K)}g.pop()
if(pop<0.9)return
if(image&&!o.nu){const n=Math.max(1,Math.round(max/8)),r=Math.min(u*0.18,88/(n*2.5+1));dzCoeurs(g,x,y-U*0.86-r*1.5,r,pv,max)}// Deux joueurs de même couleur : le Skin du maître, sur une plaque du toit, dit à qui est ce fortin
if(o.de&&!mort){g.poly(P(3.4,-4.4,9,9,2).map((q)=>[x+q[0],y+q[1]]),T.d);g.skin(o.de,x+3.4*K,y-4.4*K,8.2*K,{})}if(ferme){// Le dôme : une coque de verre épaisse, à facettes, sur un bâti assombri. Rien de ce qui est dessous ne se touche, et cela se voit du fond de la pièce
const A=Array.from({length:9},(z,i)=>{const a=Math.PI*i/8;return[x-Math.cos(a)*12.4*K,y+4.6*K-Math.sin(a)*17.6*K]}),dome=A.concat([[x+8.8*K,y+9*K],[x-8.8*K,y+9*K]]),c=[x,y-3.4*K]
g.alpha(0.24);g.poly(dome,D.ombre)
g.alpha(0.34);g.fade(dome,T.w,T.m,1.2)
g.alpha(0.26);desTous(g,[[A[1],A[2],A[3],[x-4.4*K,y-1*K]],[A[4],A[5],[x+5*K,y-6*K]]],T.w)
g.alpha(0.9);g.path(A,T.w,0.5*K);g.alpha(1)
dchVerrou(g,c[0],c[1],4.6*K,L)
if(o.secs)dchSecs(g,x,y+U*0.36,o.secs)}}// Le verrou d'un fortin fermé : une plaque d'acier à pans, son anse, sa fente. Grand et clair, au milieu du dôme : fermé se lit avant les secondes.
function dchVerrou(g,x,y,r,L){const A=lumMat(L,'acier'),P=lumPave(x,y+r*0.35,r*1.7,r*1.3,r*0.26),anse=[[-0.52,-0.2],[-0.52,-0.72],[-0.26,-1.02],[0.26,-1.02],[0.52,-0.72],[0.52,-0.2]].map((q)=>[x+q[0]*r,y+q[1]*r])
g.path(anse,A[0],r*0.27)
g.fade(P,'#eef4f8','#8796a2',0.9)
g.poly([[-0.15,0.1],[0.15,0.1],[0.15,0.36],[0.09,0.68],[-0.09,0.68],[-0.15,0.36]].map((q)=>[x+q[0]*r,y+q[1]*r]),'#34414c')}// La porte, au pied de la halle. (x, y) : le milieu de son seuil. Barrée d'acier, ouverte et calme, ou en feu quand on peut y frapper.
function dchPorte(g,x,y,K,h,ferme,o){const but=o.cible&&o.etat!=='neuf'&&!ferme,w=(but?7.4:6.2)*K,e=Math.max(0.1,h-(but?0.3:1)*K),y0=y-e,A=lumMat(o.lum,'acier')// Son cadre est d'acier clair, pas un creux noir : la porte avance sur le mur
g.fade([[x-w/2-0.8*K,y],[x-w/2-0.8*K,y0-0.2*K],[x-w/2+0.5*K,y0-1.1*K],[x+w/2-0.5*K,y0-1.1*K],[x+w/2+0.8*K,y0-0.2*K],[x+w/2+0.8*K,y]],A[0],A[2],1.1)
if(ferme){g.fadeRect(x-w/2,y0,w,e,'#6f7d88','#333e47',1.57)
desTous(g,[[[-3.1,0],[-1.9,0],[3.1,1],[1.9,1]],[[1.9,0],[3.1,0],[-1.9,1],[-3.1,1]]].map((P)=>P.map((q)=>[x+q[0]*K,y0+q[1]*e])),A[0])
return}if(!but){g.fadeRect(x-w/2,y0,w,e,'#e9bd7c','#6b4826',1.57);g.push();g.translate(x,y+1.6*K);g.scale(1,0.6);g.light(0,0,7*K,D.ambre,0.35);g.pop();return}// Orange vif, comme une forge ouverte : rose et délavée, elle se perdait sur la base d'un joueur rouge ou rose
g.fadeRect(x-w/2,y0,w,e,'#ffc065','#ff4a12',1.57);g.rect(x-0.35*K,y0,0.7*K,e,'#a52a0a')
g.push();g.translate(x,y+1.8*K);g.scale(1,0.6);g.light(0,0,11*K,'#ff5a1c',0.9);g.pop()// La visée : quatre équerres fines, quand un rival est à portée ou les trois secondes où les fortins s'ouvrent. Toujours là, elles cachaient le tiers
// du fortin sans rien apprendre
if(o.rival===false&&!o.appel)return
const k=1+0.16*Math.max(0,o.appel||0)*Math.sin((o.t||0)*14)
const W=6.6*K*k,V=5*K*k,l=3*K,f=Math.max(0.6,0.75*K),Y=y-e/2+0.2*K
desTous(g,[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[[W,V],[W-l,V],[W-l,V-f],[W-f,V-f],[W-f,V-l],[W,V-l]].map((q)=>[x+i*q[0],Y+j*q[1]])),'#ffffff')}// Un fortin tombé : des dalles basculées, un pan de toit encore peint, deux poutres, des braises. On sait qui tenait ce coin.
function dchEpave(g,K,T,L){const P=(l)=>l.map((q)=>[q[0]*K,q[1]*K]),B=lumMat(L,'beton'),S=lumMat(L,'sombre')
g.push();g.scale(1,0.6);g.shade(0,1*K,14*K,D.noir,0.9);g.pop()
g.fade(P([[-10,3],[-8.4,-3.6],[-2.6,-4.4],[-0.6,-0.6],[-2.8,5],[-8.6,5.6]]),B[1],B[3],0.6)
g.fade(P([[0.6,-2],[6.4,-4],[10,-0.6],[8.6,4.6],[1.6,5.8],[-0.6,2.8]]),S[1],S[3],0.6)
g.fade(P([[-6,-6.6],[1.6,-8],[6.6,0.2],[-1,1.6]]),T.m,desMix(T.s,D.noir,0.35),0.5)
g.path(P([[-6,-6.6],[1.6,-8],[6.6,0.2]]),S[4],0.35)
g.blade(-7.6*K,-8.4*K,-4.2*K,2.4*K,S[0],0.7*K,1.3*K);g.blade(10.6*K,-2.8*K,3.4*K,1.4*K,S[0],0.6*K,1.2*K)
g.light(0.6*K,2.8*K,7*K,D.flamme,0.75);lumFumee(g,1.6*K,-7*K,5.4*K,0.6)}// ---------- Station : une borne au milieu d'une dalle, sa cellule dressée ; celles qui sont prêtes attendent sur le bord ----------
// Elle déborde sur ses quatre voisines, où rien ne se bâtit : on la voit de l'autre bout de la pièce. Pleine, elle est le point le plus chaud du sol, au
// centre d'un cercle allumé. Vide, sa cellule garde son étui d'ambre sourd et se remplit par le bas, un arc tourne autour et les secondes s'écrivent.
// Une masse au flanc éclairci : sous un anneau clair, un flanc presque noir dépassait de tous les côtés et redevenait un contour (AD1, D-616).
const dchFlanc=(L,nom,k)=>lumMat(L,nom).map((c,i)=>(i===2?desMix(c,lumMat(L,'acier')[1],k):c))
function dzSource(g,x,y,u,o){const L=o.lum,K=u/12,dort=o.etat==='dort',n=dort?0:Math.round((o.charge||0)*4),tremble=o.etat==='neuf'?0.5*Math.sin((o.t||0)*40)*K:0,S=dchFlanc(L,'sombre',0.55),pied=lumRond(8,1,LUM_TOUR/16),P=(r,z)=>lumTourne(pied.map((q)=>[q[0]*r*K,q[1]*r*K]),0,z*K)
g.push();g.translate(x+tremble,y+1.6*K)
lumMasse(g,P(8.4,0),1.6*K,S,L||LUM_JOUR)
g.fade(P(6.5,-1.6),n?'#6b4312':'#262d33',n?'#2c1a08':'#12171b',0.8)
g.path(P(6.5,-1.6),dort?'#59564c':n?D.ambre:'#a8641c',0.8*K,true)
lumMasse(g,P(3.4,-1.5),2.4*K,lumMat(L,'acier'))
const r=(n?5.6:4.9)*K,cy=-3.6*K-r,w=r*0.62
if(n){g.push();g.scale(1,0.7);g.light(0,-1*K,16*K,D.ambre,0.7);g.pop()
dchEtoiles(g,[[0,cy,r]]);g.light(0,cy,11*K,D.ambre,0.75)// Prêtes, elles sont posées devant : on en compte une à quatre
dchEtoiles(g,Array.from({length:n},(z,i)=>{const c=i-(n-1)/2;return[c*3.7*K,(4.6-Math.abs(c)*0.9)*K,2.3*K]}))}else{// Le même étui, vide : ce qui revient le remplit
dchEtoiles(g,[[0,cy,r]])
const v=dort?0:Math.max(0,Math.min(1,o.vient||0)),y0=cy-r*0.52,e=r*1.18,m=0.17*r
if(v<0.99){g.rect(-w,y0,2*w,e*(1-v),dort?'#6a675d':'#b06a20');if(e*(1-v)>2*m)g.rect(-w+m,y0+m,2*(w-m),e*(1-v)-m*(v?1:2),dort?'#33352f':'#3b2410')}if(v>0){g.alpha(0.6);g.arc(0,cy,r*1.62,-Math.PI/2,-Math.PI/2+LUM_TOUR,D.ambre2,1.05*K);g.alpha(1);g.arc(0,cy,r*1.62,-Math.PI/2,-Math.PI/2+LUM_TOUR*v,D.ambre,1.05*K)}}g.pop()
if(!n&&!dort&&o.secs)dchSecs(g,x,y+6*K,o.secs)}// ---------- Socle d'un métier : une dalle de tôle qui porte l'écusson de la fiche ; un anneau se remplit pendant l'arrêt ----------
function dzSocle(g,x,y,u,o){// Pas encore payable, dans la foule : rien. Une dalle pâle et vide se lisait comme une décoration ; elle viendra avec son image, quand elle servira.
if(o.etat==='dort')return
const T=lumTon(o),M=lumMat(o.lum,'sombre'),appel=o.etat==='appel',pris=o.etat==='pris',r=u*0.43*(appel?1+0.06*Math.sin((o.t||0)*9):1),P=lumPave(x,y,2*r,2*r,r*0.55)
g.fade(P,desMix(M[1],T.v,0.22),desMix(M[2],T.s,0.4),0.9)
if(appel||pris)g.path(P,pris?T.w:D.ambre,u*0.05,true)// Le même écusson d'acier clair partout : ce qu'on choisit ici est ce qui s'accrochera à la fiche
artMetier(g,o.voie,x,y,r*0.74)
if(o.charge>0){g.alpha(0.6);g.arc(x,y,u*0.54,0,LUM_TOUR,D.ambre2,u*0.11);g.alpha(1);g.arc(x,y,u*0.54,-Math.PI/2,-Math.PI/2+LUM_TOUR*Math.min(1,o.charge),D.ambre,u*0.11)}}// Le prix d'un métier ou d'un étage : le nombre et sa ressource, sur une plaque sombre.
function dchPrix(g,x,y,u,n,sorte,plus){const k=0.72,mot=(plus||'')+n,l=mot.length*6*k+9,h=7.6
dchVoile(g,x-l/2,y-h/2,l,h)
g.text(mot,x-l/2+2,y-3.5*k,D.creme,{size:k})
if(sorte==='eclat')dchEtoiles(g,[[x+l/2-3.6,y,2.7]]);else dchLingots(g,[[x+l/2-4,y+1.5,2.8]])}// ---------- Butin au sol : les vraies images, en petit ; on compte jusqu'à six ----------
const DCH_PLACES=[[[0,0]],[[-0.18,0.05],[0.18,-0.05]],[[0,-0.2],[-0.22,0.14],[0.22,0.12]],[[-0.2,-0.2],[0.21,-0.22],[-0.2,0.2],[0.23,0.18]],[[-0.27,-0.2],[0.27,-0.2],[0,0],[-0.26,0.22],[0.27,0.21]],[[-0.3,-0.19],[0,-0.23],[0.3,-0.18],[-0.29,0.2],[0.01,0.17],[0.31,0.21]]]
function dzTas(g,x,y,u,sorte,n){if(DCH_ATOUTS[sorte]){g.light(x,y,u*0.8,D.module,0.5);return dzSort(g,x,y,u*0.42,sorte)}const m=Math.max(1,Math.min(6,n||1)),k=n>6?1.2:1// Une ombre courte : c'est posé là, à ramasser
g.push();g.translate(x+u*0.08,y+u*0.3);g.scale(1,0.5);g.shade(0,0,u*0.56*k,D.noir,0.6);g.pop()
if(sorte==='piece'){g.light(x,y,u*0.7,D.or,0.35);return dchPiece(g,x,y,u*0.31)}if(sorte==='eclat'){g.light(x,y,u*0.85*k,D.ambre,0.45);return dchEtoiles(g,DCH_PLACES[m-1].map((q)=>[x+q[0]*u*k,y+q[1]*u*k,u*k*(m===1?0.36:m>4?0.2:0.23)]))}// Quatre lingots au plus par pile, puis une seconde à côté
dchPlaques(g,m<5?[[x,y+u*0.24,u*0.4*k,m]]:[[x-u*0.24,y+u*0.1,u*0.27*k,3],[x+u*0.24,y+u*0.36,u*0.27*k,m-3]])}// Carton Plein : les gens et ce qui part d'eux (CONTRAT §10.2 à §10.4). Préfixe dge ; les fonctions partagées sont en dz.
// Un dessin lit l'état et ne l'écrit jamais. Ses irrégularités viennent de la case ou du numéro, jamais d'un tirage : rien ne tremble.
// Les personnages passent après tout ce qui est bâti : un toit qui en cache un, c'est « où suis-je ? » à trois mètres.
// Les deux couleurs qui ne servent qu'aux gens et à ce qui les menace, sous le nom que lisent aussi 85, 86 et 88.
const DGE={rouge:D.danger,vie:D.soin}
const DGE_TAU=Math.PI*2
const dgeU=(s)=>desU(s)
const dgeRnd=(i)=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}// Le terrain libre entre les fiches (a.field, SPEC §83) : un nom, une bulle ou un refus qui en sort passe sous la fiche d'un joueur.
// Avec s, sans la ligne des sorts du jour (80), qu'il ne faut pas couvrir non plus.
const dgeCadre=(a,s)=>{const F=a.field||{x:0,y:24,w:320,h:156,cx:160,cy:102},b=s?desBas(s):0;return b?{x:F.x,y:F.y,w:F.w,h:F.h-b,cx:F.cx,cy:F.cy}:F}
const dgeVoit=(a)=>(a.motion===undefined?1:a.motion)// Points écrits pour une case de côté 1, posés à l'écran ; sens -1 retourne la figure.
const dgePose=(pts,x,y,k,sens=1,a=0)=>{const c=Math.cos(a)*k,d=Math.sin(a)*k
return pts.map((q)=>[x+(q[0]*c-q[1]*d)*sens,y+q[0]*d+q[1]*c])}
const dgeJoueur=(a,id)=>(id>=0?a.players[id]:null)
const dgeCouleur=(a,id)=>{const p=dgeJoueur(a,id);return p?p.color:D.creme}// La nuit de la battle ou celle des tours : un clair plus petit que le terrain.
const dgeNoir=(s,x,y)=>{if(!(s.clair<1))return false
return Math.abs(x/s.C-0.5)>s.clair/2||Math.abs(y/s.R-0.5)>s.clair/2}// Les pieds au clair, un bout du corps par-dessus le bord : la nuit lui coupait la tête, et l'on se croyait dehors.
const dgeDepasse=(s,id)=>{const f=s.pl[id],[x,y]=dgeOu(s,id),u=dgeU(s),v=u*dgeTaille(s,id),X=(x-px(s,0))/u,Y=(y-py(s,0))/u,k=v/u
return!dgeNoir(s,f.x,f.y)&&[[0,-1.05],[-0.55,-0.3],[0.55,-0.3],[0,0.3]].some((q)=>dgeNoir(s,X+q[0]*k,Y+q[1]*k))}// La dernière mêlée : huit corps dans quelques cases. De 0 (chacun son nom sur la tête) à 1 (les noms rangés en couronne), en glissant
// en une demi-seconde : une étiquette qui saute, on la perd ; à mi-chemin trop longtemps, elles se couvrent.
const dgeMelee=(s)=>(s.clair<0.55?Math.min(1,(0.55-s.clair)/0.03):0)// NOTE 2026-12-29 (2.16.0, D-618) : un joueur et son engin tiennent dans une case, 1,15 de large et 1,3 de haut au plus. Ils en débordaient
// d'un tiers pour qu'on les reconnaisse de loin ; ils étaient presque aussi gros que leur base et cachaient la porte qu'ils frappaient.
// De loin, c'est l'anneau au sol, la couleur et le nom qui les retrouvent.
const dgeGrand=()=>0.8// Dans la dernière mêlée, ils rétrécissent encore un peu : mieux vaut huit petits entiers que huit grands qui se cachent.
const dgeTaille=(s,id=-1)=>dgeGrand(s)*(1-0.025*dgeMelee(s)*Math.max(0,s.pl.reduce((n,q)=>n+(q.enJeu&&!q.sorti?1:0),0)-2))// De combien s'écarter du château qu'on touche, en cases, et à quel point on le touche (0 à 1). À plus de quatre seulement : les corps y
// débordent de leur case, et un seul joueur couvrait tout le château dont on veut lire l'état.
const dgeDevant=(s,f)=>{if(s.pl.length<5)return[0,0,0]
for(let i=0;i<s.base.length;i++){const b=s.base[i],c=s.co[i]
if(!b||!c||c.pv<=0)continue
const w=centre(s,b.k),dx=f.x-w[0],dy=f.y-w[1],l=Math.hypot(dx,dy),large=s.av?2.3:1.9,q=Math.max(0,Math.min(1,large-l))// Devant lui, on s'écarte plus : c'est la tête qui le couvre. Derrière, il passe devant les pieds (80), un rien suffit.
if(q>0){const a=l>0.05?Math.atan2(dy,dx):Math.PI/2;return[Math.cos(a)*q*0.55,Math.sin(a)*q*(dy>0?0.8:0.4),q]}}return[0,0,0]}// Où il voudrait se dessiner s'il était seul : au large du boss ou du château qu'il touche. [x, y, au plus], en cases.
const dgeVeut=(s,id)=>{const f=s.pl[id]
let X=0,Y=0,loin=0.55// Collés à un boss, on ne le voyait plus : ni sa bouche, ni le moment où il s'ouvre. Ils se rangent autour de lui.
for(const t of s.te||[])if(BOS[t.g]&&t.pv>0){const dx=f.x-t.x,dy=f.y-t.y,l=Math.hypot(dx,dy),k=Math.max(0,2.1-l)*0.8,c=l>0.05?Math.atan2(dy,dx):id;if(k>0){X+=Math.cos(c)*k;Y+=Math.sin(c)*k;loin=1.1}}const[dx,dy,q]=dgeDevant(s,f);X+=dx;Y+=dy;if(q>0)loin=Math.max(loin,0.55+0.3*q)
const k=Math.min(1,loin/Math.max(0.01,Math.hypot(X,Y)))
return[X*k,Y*k,loin]}// NOTE 2026-12-29 (2.15.1) : une poussée proportionnelle laissait trois joueurs sur quatre l'un sur l'autre au pied d'un château, et personne ne
// savait plus où il était. On écarte donc les corps jusqu'à ce que chaque visage soit à l'air, d'une demi-case environ, un peu plus à huit.
// NOTE 2026-12-29 (2.16.0) : ils ont rapetissé, l'écart non ; un engin est plus large que haut, il lui faut presque une case de côté.
// On repart de l'écart d'avant (`avant`) : recalculé de zéro, deux joueurs qui se croisent changeraient de côté d'un coup.
const dgeEcarts=(s,avant)=>{const G=dgeGrand(s),max=s.pl.length>4?1:0.8,F=desCadre(s),u=dgeU(s),v=u*G,x0=px(s,0),y0=py(s,0)
const L=s.pl.map((f,i)=>{if(!f.enJeu||f.sorti)return null
const w=dgeVeut(s,i),o=avant&&avant[i]
return{i,f,r:dgeTaille(s,i)*0.63,loin:Math.max(w[2],max),X:o?w[0]+(o[2]-w[0])*0.9:w[0],Y:o?w[1]+(o[3]-w[1])*0.9:w[1]}}),M=L.filter((q)=>q)
const tient=(q)=>{const k=Math.min(1,q.loin/Math.max(0.01,Math.hypot(q.X,q.Y)))
q.X*=k;q.Y*=k// Au bord, il glisse le long de la page au lieu de rentrer dans son voisin.
q.X=Math.max((F.x+v*0.74-x0)/u,Math.min((F.x+F.w-v*0.74-x0)/u,q.f.x+q.X))-q.f.x
q.Y=Math.max((F.y+v*0.95-y0)/u,q.f.y+q.Y)-q.f.y}
for(let e=0,bouge=true;bouge&&e<8;e++){bouge=false
for(let i=0;i<M.length;i++)for(let j=i+1;j<M.length;j++){const m=M[i],n=M[j],dx=m.f.x+m.X-n.f.x-n.X,dy=m.f.y+m.Y-n.f.y-n.Y,l=Math.hypot(dx,dy),k=(m.r+n.r-l)/2
if(k<=0.005)continue
bouge=true
const c=l>0.05?Math.atan2(dy,dx):(m.i-n.i)*0.8
m.X+=Math.cos(c)*k;m.Y+=Math.sin(c)*k;n.X-=Math.cos(c)*k;n.Y-=Math.sin(c)*k}M.forEach(tient)}return L.map((q)=>(q?[q.X,q.Y]:null))}// Où le dessiner. L'écart vit dans l'état (s.ecart, dgeSuit) pour grandir et s'éteindre en douceur ; aucune règle ne le lit.
const dgeOu=(s,id)=>{const f=s.pl[id],e=!f.enJeu?[0,0]:s.ecart&&s.ecart[id]||dgeEcarts(s)[id]||[0,0],F=desCadre(s),v=dgeU(s)*dgeGrand(s)// Au bord, il se serre vers la page : la moitié de sa tête passait sous la fiche d'un joueur ou sous le bandeau.
return[Math.max(F.x+v*0.74,Math.min(F.x+F.w-v*0.74,px(s,f.x+e[0]))),Math.max(F.y+v*0.95,py(s,f.y+e[1]))]}
const dgeFace=(f)=>(f.fx>0?0:f.fx<0?1:f.fy<0?3:2)// ---------- L'engin : le joueur est au poste d'un blindé léger, son Skin dans la trappe ----------
// NOTE 2026-12-29 (2.16.0, D-615, D-618, D-619) : c'était un grand Skin debout sur un rond peint, puis ce Skin dans une coque ronde toute à sa
// couleur : une auto tamponneuse. C'est maintenant l'engin de la couverture (89), vu de haut : long, bas, en tôle sombre entre deux chenilles.
// La couleur du joueur tient sur trois plaques, le capot, le cerclage de la trappe et les garde-boue ; l'anneau au sol et le nom font le reste.
// Du Skin, on ne voit que le haut de la tête : c'est un pilote, pas la vedette.
// Le cap de chaque direction : jamais d'équerre, un engin vu de trois quarts montre un flanc et son capot. Même ordre que dgeFace.
const DGE_CAPS=[0.24,Math.PI-0.24,1.22,-1.22]// Emprises pour une case de côté 1, l'avant à droite.
const DGE_COQUE=[[-0.68,-0.2],[-0.6,-0.31],[0.5,-0.31],[0.72,-0.2],[0.72,0.2],[0.5,0.31],[-0.6,0.31],[-0.68,0.2]]// Le dessus, en retrait : c'est la pente entre les deux, le nez surtout, qui fait un blindé et pas une caisse.
const DGE_PONT=[[-0.62,-0.17],[-0.55,-0.25],[0.32,-0.25],[0.42,-0.16],[0.42,0.16],[0.32,0.25],[-0.55,0.25],[-0.62,0.17]]
const DGE_CHENILLES=[-0.43,0.43].map((v)=>lumPave(0,v,1.44,0.25,0.1))// Les garde-boue couvrent le dessus des chenilles sans les cacher : leurs patins dépassent au bord, et aux deux bouts.
const DGE_AILES=[-0.385,0.385].map((v)=>lumPave(-0.02,v,1.18,0.17,0.05)),DGE_BANDES=[-0.385,0.385].map((v)=>lumPave(-0.2,v,0.42,0.1,0.02))// La plaque peinte : le capot, et le nez qui descend devant lui.
const DGE_CAPOT_P=[[0.17,-0.21],[0.3,-0.21],[0.385,-0.13],[0.385,0.13],[0.3,0.21],[0.17,0.21]]
const DGE_NEZ=[[0.42,-0.14],[0.42,0.14],[0.7,0.17],[0.7,-0.17]]
const DGE_PHARES=[-0.25,0.25].map((v)=>lumPave(0.6,v,0.09,0.1,0.02))
const DGE_H={chenille:0.17,bas:0.1,pont:0.29,trappe:0.13}     // hauteurs, en part de case
const dgeArc=(x,y,rx,ry,a0,a1,n=9)=>Array.from({length:n},(z,i)=>{const t=a0+(a1-a0)*i/(n-1);return[x+Math.cos(t)*rx,y+Math.sin(t)*ry]})
const dgeMonte=(P,h)=>P.map((q)=>[q[0],q[1]-h])
const dgeCap=(dir,u)=>{const a=DGE_CAPS[dir];return(P,h=0)=>dgeMonte(lumTourne(P.map((q)=>[q[0]*u,q[1]*u]),0,0,a),h*u)}// Ce qui est au sol sous un engin : son ombre, puis un anneau clair à la couleur du joueur, plus large que lui, qui le retrouve à trois mètres.
// À part, parce que les anneaux de tous passent après les ombres de tous (dgeSols) : l'ombre d'un voisin n'en éteint jamais un.
// Les ombres de tous se posent d'un seul geste : deux qui se croisent n'en font qu'une, et à huit ce sont sept formes de moins.
const dgeSousEux=(g,Q,L)=>{g.alpha(Math.min(1,L.sa*1.1));desTous(g,Q.map(([x,sol,u,dir])=>{const P=lumPlace(dgeCap(dir,u)(lumPave(0,0,1.44,1.08,0.12)),x,sol);return lumEnveloppe(P.concat(P.map((q)=>[q[0]+u*0.32*L.sx,q[1]+u*0.32*L.sy])))}),D.ombre);g.alpha(1)}// NOTE 2026-12-30 (2.17.0) : tracé autour de zéro puis porté à sa place, il garde les mêmes nombres quand l'engin roule, et le tracé se garde (§48.7).
const dgeAnneau=(g,x,sol,u,T)=>{g.push();g.translate(x,sol);g.path(dgeArc(0,0,u*0.8,u*0.56,0,DGE_TAU,25).slice(0,24),T.c,u*0.065,true);g.pop()}
const dgeSols=(g,s,L)=>{const l=desLum(s),Q=L.filter((q)=>s.pl[q[0].id].enJeu&&!s.pl[q[0].id].sorti)
dgeSousEux(g,Q.map(([p,x,y,u])=>[x,y+u*0.24,u,dgeFace(s.pl[p.id])]),l)
for(const[p,x,y,u]of Q)dgeAnneau(g,x,y+u*0.24,u,desTeintes(p))}// (x, sol) : le point du sol sous l'engin ; u : sa case, déjà à sa taille. o : T ses tons, L l'heure, dir comme dgeFace, roule un avancement de 0 à 1
// quand il avance, replie s'il range son bras, nu si son ombre est déjà posée, lueur la part de sa lueur, skin(x, y, taille, dir) dessine qui conduit.
function dgeEngin(g,x,sol,u,o){const T=o.T,L=o.L||LUM_JOUR,dir=o.dir||0,a=DGE_CAPS[dir],c=Math.cos(a),s=Math.sin(a)*LUM_TASSE,M=lumMat(L,'sombre'),A=lumMat(L,'acier'),V=dgeCap(dir,u),H=DGE_H
if(!o.nu){dgeSousEux(g,[[x,sol,u,dir]],L);dgeAnneau(g,x,sol,u,T)}g.push();g.translate(x,sol)// Une chenille : ses patins, qui défilent quand il roule (il glissait sur le sol comme un pion), et son garde-boue avec sa bande peinte. D'un ton
// sous la caisse : c'est la tôle au jour qui les détache, pas un trait. Celle du fond avant la caisse, celle de devant après.
// De face et de dos, les deux se posent ensemble ; de côté, on ne voit de celle du fond que son garde-boue : ses patins ne se tracent pas.
const pas=o.roule||0,long=Math.abs(c)<0.5,pres=c<0?0:1,flanc=(l)=>{desTous(g,l.map((n)=>lumEnveloppe(V(DGE_CHENILLES[n]).concat(V(DGE_CHENILLES[n],H.chenille)))),desMix(M[2],M[3],0.55))
const Q=[]
for(const n of l)if(long||n===pres)for(let i=0;i<5;i++){const v=n?0.43:-0.43,X=0.7-(i+1-pas)*0.29;Q.push(V([[X,v-0.12],[X+0.15,v-0.12],[X+0.15,v+0.12],[X,v+0.12]].map((q)=>[Math.min(0.7,Math.max(-0.7,q[0])),q[1]]),H.chenille))}if(Q.length)desTous(g,Q,M[1])
desTous(g,l.map((n)=>V(DGE_AILES[n],H.chenille+0.05)),desMix(M[0],M[1],0.6))}
flanc(long?[0,1]:[1-pres])// La caisse : ses pentes à l'ombre, son pont au jour, un seul liseré du côté de la source
const B=V(DGE_COQUE,H.bas),P=V(DGE_PONT,H.pont)
g.fade(lumEnveloppe(B.concat(P)),M[1],M[2],0.6)
if(dir!==3){const N=V(DGE_NEZ.slice(0,2),H.pont).concat(V(DGE_NEZ.slice(2),H.bas+0.03));g.fade(N,desMix(T.v,D.noir,0.18),desMix(T.v,D.noir,0.5),1.2)}g.fade(P,M[0],M[1],0.75)
let i=0
for(let j=1;j<8;j++)if(P[j][0]+P[j][1]<P[i][0]+P[i][1])i=j
g.path([P[(i+7)%8],P[i],P[(i+1)%8]],M[4],u*0.035)
if(!long)flanc([pres])
desTous(g,DGE_BANDES.map((q)=>V(q,H.chenille+0.05)),T.v)
g.fade(V(DGE_CAPOT_P,H.pont),T.c,T.v,0.8)// Ses phares disent où il va ; de dos on ne les voit pas, seul leur faisceau dépasse
if(dir!==3)desTous(g,DGE_PHARES.map((q)=>V(q,H.bas+0.1)),D.lueur)
const nuit=Math.max(0,(L.lampe-0.45)/0.55)                        // de jour, ils ne sont que deux points
if(nuit>0.05)lumPhare(g,c*u*0.6,s*u*0.6-u*0.06,Math.atan2(s,c),u*1.6,0.38*nuit*(o.lueur===undefined?1:o.lueur))
if(o.replie&&dir===3)dgeBras(g,0,0,u,dir,null,T,L)// Il est DANS l'engin : le puits, le pilote, puis le devant de la trappe, qui le cache jusqu'aux yeux. Son cerclage est peint, sa tôle non.
const X=-c*u*0.14,Y=-H.pont*u-s*u*0.14,r=u*0.3,t=H.trappe*u,R=(k,h)=>dgeArc(X,Y-h,r*k,r*k*0.62,LUM_TOUR/16,LUM_TOUR*17/16,9).slice(0,8),haut=R(1,t),dedans=R(0.8,t)
if(!o.skin)g.fade(lumEnveloppe(R(1.12,0).concat(haut)),M[1],M[3],0.4)      // avec un pilote, le devant de la trappe la recouvre toute
g.poly(haut,T.v);g.poly(dedans,desMix(M[3],D.ombre,0.5))
if(o.skin){o.skin(X,Y-t-u*0.07,u*0.54,dir)// Le bas du Skin est à l'ombre de la trappe : posé en pleine lumière, il restait un autocollant
g.fade(lumEnveloppe(haut.slice(0,4).concat(R(1.12,-0.02*u).slice(0,4))),M[2],M[3],0.4)
g.path(haut.slice(0,4),T.c,u*0.045)}if(o.replie&&dir!==3)dgeBras(g,0,0,u,dir,null,T,L)
g.pop()}// L'engin d'un joueur de la partie, tel que son état le demande ; son ombre et son anneau sont déjà au sol (dgeSols). Sans le « IA » du Skin :
// sa fiche le dit, et sur huit corps ce mot blanc faisait du bruit partout.
// Les patins avancent par seizièmes, à un quart de pixel près : une pose revient, et son tracé se garde d'un tour de chenille à l'autre.
const dgeEnginDe=(g,s,a,p,x,sol,u,roule,replie)=>dgeEngin(g,x,sol+(roule?Math.sin(a.t*31+p.id)*u*0.012*dgeVoit(a):0),u,{nu:1,T:desTeintes(p),L:desLum(s),dir:dgeFace(s.pl[p.id]),roule:roule?Math.floor(((a.t*4.2)%1)*16)/16:0,replie,lueur:dgeSerre(s,p.id)?0.45:1,skin:(X,Y,k,dir)=>g.skin(p,X,Y,k,{dir,robot:false})})// ---------- Le bras : levé, il prévient ; abattu, il casse ; tendu, il bâtit ----------
// Sa silhouette seule, pour une étiquette ou un plan (85) : la flèche, le coude, la masse. L'épaule à gauche.
const DGE_MARTEAU=[[0,0.36],[0.17,0.36],[0.38,-0.12],[0.56,-0.02],[0.47,0.13],[0.66,0.36],[0.94,0.08],[0.76,-0.17],[0.66,-0.11],[0.38,-0.36],[0.24,-0.3]]// Deux os de même longueur entre l'épaule S et la main H : le coude sort du côté donné. En cases.
const dgeCoude=(S,H,l,cote)=>{const dx=H[0]-S[0],dy=H[1]-S[1],d=Math.max(0.01,Math.min(l*1.98,Math.hypot(dx,dy))),h=Math.sqrt(l*l-d*d/4),n=Math.hypot(dx,dy)||1;return[(S[0]+H[0])/2-dy/n*h*cote,(S[1]+H[1])/2+dx/n*h*cote]}// Où est l'épaule, où la main monte et où elle retombe, pour chaque direction : jamais devant le visage. Vu de face, il se lève donc de côté.
const DGE_GESTE=[{S:[0.24,-0.38],haut:[0.86,-1.16],bas:[1.16,0.02],range:[0.74,-0.24],cote:-1},{S:[-0.24,-0.38],haut:[-0.86,-1.16],bas:[-1.16,0.02],range:[-0.74,-0.24],cote:1},{S:[0.36,-0.12],haut:[0.94,-1.02],bas:[0.32,0.9],range:[0.56,0.26],cote:-1},{S:[0.32,-0.42],haut:[0.9,-1.16],bas:[0.32,-1.24],range:[0.6,-0.6],cote:-1},]// geste : null au repos, sinon { q, k, main } : q le lever de 0 (repos) à 1 (il touche), k sa taille, ou main où il travaille (en cases, depuis le
// sol sous l'engin) avec teinte sa lueur. Quatre formes au repos ; sept quand il travaille, dont une lumière.
function dgeBras(g,x,sol,u,dir,geste,T,L){// Au travail, l'épaule est du côté de la chose : tendu depuis l'autre flanc, le bras barrait le visage de qui conduit
const G0=DGE_GESTE[dir],G=geste&&geste.main&&geste.main[0]*G0.S[0]<0?Object.assign({},G0,{S:[-G0.S[0],G0.S[1]],range:[-G0.range[0],G0.range[1]],cote:-G0.cote}):G0,q=geste&&geste.q!==undefined?geste.q:0,k=geste&&geste.k||1,lisse=(v)=>v*v*(3-2*v)
let H=G.range
if(geste&&geste.main){const v=geste.part,m=geste.main,d=Math.hypot(m[0]-G.S[0],m[1]-G.S[1]),r=Math.min(1,1.12/Math.max(0.01,d));H=[G.range[0]+(G.S[0]+(m[0]-G.S[0])*r-G.range[0])*v,G.range[1]+(G.S[1]+(m[1]-G.S[1])*r-G.range[1])*v]}// Il monte presque tout le lever et retombe au dernier cinquième : c'est la hauteur qui prévient, pas la vitesse. Il retombe en arc, par l'avant.
else if(geste&&q<0.8){const v=lisse(Math.min(1,q/0.62));H=[G.range[0]+(G.haut[0]-G.range[0])*v,G.range[1]+(G.haut[1]-G.range[1])*v]}else if(geste){const v=(q-0.8)/0.2,w=v*v,e=Math.sin(v*Math.PI)*0.18;H=[G.haut[0]+(G.bas[0]-G.haut[0])*w+e*Math.sign(G.haut[0]),G.haut[1]+(G.bas[1]-G.haut[1])*w]}const E=dgeCoude(G.S,H,0.58,G.cote),P=(v)=>[x+v[0]*u,sol+v[1]*u],A=[P(G.S),P(E),P(H)],M=lumMat(L,'acier')// Deux caissons effilés, une arête au jour, le vérin qui les ouvre : un engin de chantier, pas une main
// La face au jour touche l'arête tournée vers la lumière : centrée, elle laissait un trait sombre des deux côtés, donc un contour (AD1, D-616)
const os=(a,b,e,f,E=e,F=f)=>{const n=Math.hypot(b[0]-a[0],b[1]-a[1])||1,s=a[1]-b[1]+b[0]-a[0]>0?-1:1,X=-(b[1]-a[1])/n*u*k*s,Y=(b[0]-a[0])/n*u*k*s
return[[a[0]+X*E,a[1]+Y*E],[b[0]+X*F,b[1]+Y*F],[b[0]+X*(F-2*f),b[1]+Y*(F-2*f)],[a[0]+X*(E-2*e),a[1]+Y*(E-2*e)]]}
const v=(a,b,q)=>[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q]// La masse : un caisson à la couleur de qui frappe, et son coin d'acier, chauffé quand il travaille ; au repos il est du ton des os
const an=Math.atan2(H[1]-E[1],H[0]-E[0]),m=u*k*(geste?1:0.76),bloc=(B)=>dgePose(B,A[2][0],A[2][1],m,1,an),chaud=!geste?0:geste.main?geste.part:Math.min(1,q/0.5)
const coin=bloc([[0.08,-0.17],[0.2,-0.13],[0.4,0],[0.2,0.13],[0.08,0.17]])
desTous(g,[os(A[0],A[1],0.105,0.08),os(A[1],A[2],0.085,0.065)],M[3])
desTous(g,[os(A[0],A[1],0.066,0.05,0.105,0.08),os(A[1],A[2],0.054,0.04,0.085,0.065)].concat(geste?[]:[coin]),M[1])// Le vérin et le caisson de la masse ne se voient qu'au travail : au repos, à huit, ils coûteraient seize formes pour rien
const p=[v(A[0],A[1],0.35),v(A[1],A[2],0.45)];if(geste)g.line(p[0][0],p[0][1],p[1][0],p[1][1],M[4],u*0.035)
if(geste)g.poly(coin,chaud>0.1?geste.teinte||'#ffc07a':M[0])
if(geste)g.poly(bloc([[-0.18,-0.13],[-0.1,-0.2],[0.12,-0.2],[0.12,0.2],[-0.1,0.2],[-0.18,0.13]]),M[2])
g.poly(bloc([[-0.13,-0.11],[-0.07,-0.15],[0.07,-0.15],[0.07,0.15],[-0.07,0.15],[-0.13,0.11]]),T.v)
if(!geste)return
const f=bloc([[0.3,0]])[0]
g.light(f[0],f[1],u*(geste.main?0.5:0.62),geste.teinte||D.flamme,chaud*(geste.main?0.7:0.95))}// Bâtir, réparer, soigner : le bras se tend vers la chose et y travaille le temps de l'effet que la règle a déjà posé (s.fx). Rien de neuf dans l'état.
const DGE_TRAVAIL={pose:'#cfe6ff',niveau:'#cfe6ff',repare:'#cfe6ff',allume:D.soin}
const dgeTravail=(s,id,x,sol,u)=>{for(let i=s.fx.length-1;i>=0;i--){const e=s.fx[i]
if(e.id!==id||!DGE_TRAVAIL[e.g])continue
const q=1-e.t/FX_T
if(q<0||q>0.8)return null// Un arc qui grésille, sans jamais clignoter : sa force suit l'âge de l'effet, pas l'horloge
return{main:[(px(s,e.x)-x)/u,(py(s,e.y)-sol)/u],part:Math.min(1,q/0.12,(0.8-q)/0.2),teinte:DGE_TRAVAIL[e.g]}}return null}// Où attend celui qui est à terre : les noms de la mêlée l'évitent, donc la place se calcule à part du dessin. NOTE 2026-12-29 (2.16.0) : au pied du
// fortin, il en couvrait la porte, l'écriteau ou un garde. C'est maintenant la dalle du flanc tourné vers le bord : ni métier, ni poste, ni passage.
const dgeAttend=(s,a,p,u)=>{const[cx,cy]=centre(s,s.base[p.id].k),v=dgeU(s)
if(!s.av)return[px(s,cx)+(cx>s.C/2?0.96:-0.96)*v,py(s,cy)-v*0.06]// Un seul cœur en aventure : ceux qui attendent s'y rangent côte à côte
const file=a.players.filter((v)=>s.pl[v.id]&&!s.pl[v.id].sorti&&!s.pl[v.id].enJeu),F=dgeCadre(a,s),pas=Math.min(20,F.w*0.7/file.length),demi=file.length*pas/2
return[Math.max(F.x+demi,Math.min(F.x+F.w-demi,px(s,cx)))+(file.indexOf(p)+0.5)*pas-demi,Math.min(F.y+F.h-9,py(s,cy)+u*1.6)]}// Un nombre posé sur le terrain, sans boîte : il se détache par sa clarté et par son ombre portée, d'un seul côté (D-616).
const dgeNombre=(g,x,y,mot,teinte,k)=>{const h=y-3.5*k;g.alpha(0.6);g.text(mot,x+0.5,h+0.6,D.noir,{size:k,align:'center'});g.alpha(1);g.text(mot,x,h,teinte,{size:k,align:'center'})}// L'engin vu d'aplomb, avant en haut, en quatre morceaux : ses deux chenilles, son capot, sa caisse. Hauteur 1.
const DGE_PLAN=[[[-0.42,-0.46],[-0.24,-0.46],[-0.24,0.5],[-0.42,0.5]],[[0.24,-0.46],[0.42,-0.46],[0.42,0.5],[0.24,0.5]],[[-0.1,-0.5],[0.1,-0.5],[0.19,-0.36],[0.19,-0.18],[-0.19,-0.18],[-0.19,-0.36]],[[-0.19,-0.12],[0.19,-0.12],[0.19,0.4],[0.1,0.46],[-0.1,0.46],[-0.19,0.4]]]// Ce qui d'un morceau convexe est plus bas que Y.
const dgeSousY=(P,Y)=>P.flatMap((q,i)=>{const o=P[(i+P.length-1)%P.length],m=[o[0]+(q[0]-o[0])*(Y-o[1])/((q[1]-o[1])||1),Y];return q[1]>=Y?(o[1]<Y?[m,q]:[q]):o[1]>Y?[m]:[]})// NOTE 2026-12-29 (2.16.0, D-619) : c'était son Skin pâle, de face, dans un rond : un autocollant au milieu d'une base. On voit maintenant l'engin qu'on
// remonte, à plat, en trait de lumière au sol : il se rallume de bas en haut, la jauge à huit pans fait le tour, le nombre est au bout. Jamais
// un volume : on compterait un joueur de plus (Y58).
const dgeFantomeDe=(g,s,a,p,f,u)=>{const[x,y]=dgeAttend(s,a,p,u),v=Math.max(dgeU(s),7.5),r=v*0.52,T=desTeintes(p),O=lumPlace(lumRond(8,r,-LUM_TOUR/4),x,y),P=DGE_PLAN.map((q)=>lumPlace(q,x,y-r*0.2,r*1.36))
const tout=Math.max(1,s.tours?3:a.realSeconds(ATTENTE[a.opt.attente]||5)),fait=Math.max(0,Math.min(1,1-(s.tours?f.retour-1:f.retour)/tout))
g.alpha(0.62);g.poly(O,T.s);g.alpha(0.55);desTous(g,P,T.m);g.alpha(1)
const L=P.map((q)=>dgeSousY(q,y-r*0.2+r*0.68-r*1.36*fait)).filter((q)=>q.length>2)
if(L.length)desTous(g,L,T.c)
g.path(O,T.m,v*0.07,true)// La jauge part d'en haut et se remplit : pleine, il revient
if(fait>0.01){const n=fait*8,i=Math.floor(n),e=O[i%8],h=O[(i+1)%8],q=O.slice(0,i+1);if(i<8)q.push([e[0]+(h[0]-e[0])*(n-i),e[1]+(h[1]-e[1])*(n-i)]);else q.push(O[0]);g.path(q,T.c,v*0.09)}// Combien de temps encore, en chiffre : c'est la seule question de celui qui attend. Aux tours, le nombre de tours. Sans « s » : ce signe-là est
// au fortin fermé, et deux comptes à la même base se confondaient.
const reste=s.tours?f.retour-1:Math.ceil(f.retour/Math.max(1,a.realSeconds(1)))
if(reste>0){const m=String(reste);lumCartouche(g,x,y+r*1.02,m.length*5+2.6,7.2,T.v);g.text(m,x,y+r*1.02-2.95,D.creme,{size:0.84,align:'center'})}}// À moins de deux cases d'un autre : son bras levé se dessine alors avant tous les corps (dzOutil). Par-dessus, il cachait un visage entier.
const dgeSerre=(s,id)=>{const f=s.pl[id];return!!f&&f.enJeu&&!f.sorti&&s.pl.some((q,i)=>i!==id&&q.enJeu&&!q.sorti&&dist2(q.x,q.y,f.x,f.y)<6)}// Il frappe ou vient de frapper : le bras n'est plus à sa place sur le capot.
const dgeFrappe=(f)=>f.lev>0||f.rep>MARTEAU.cycle-MARTEAU.leve-5// part : 1 le bras seul, 2 ce qu'il porte seul, 3 les deux.
function dzOutil(g,s,a,p,part=3){const f=s.pl[p.id],u=dgeU(s)*dgeTaille(s,p.id),[x,y]=dgeOu(s,p.id),dos=dgeFace(f)===1?1:-1,sol=y+u*0.24
if(part&1){// Un peu plus gros que l'engin ne le voudrait : c'est lui qui prévient du coup
const leve=s.tours?MARTEAU.leve:signe(a,MARTEAU.leve),k=1.12*((s.voie[p.id]||0)===BELIER?1.25:1),fait=dgeFrappe(f)?{q:f.lev<=0?1:1-f.lev/leve,k}:dgeTravail(s,p.id,x,sol,u)
if(fait)dgeBras(g,x,sol,u,dgeFace(f),fait,desTeintes(p),desLum(s))}if(!(part&2))return// Sur le pont arrière, du côté opposé au regard : le visage reste libre et l'on sait d'un coup d'œil ce qu'il peut jouer.
if(f.sac)dzSort(g,x+dos*u*0.86,y-u*0.02,Math.max(u*0.4,3.3),artCle(s,f.sac))
if(p.bot&&!dgeFrappe(f))dgeIntention(g,s,a,p,x-dos*u*1.05,y-u*0.6,u*1.2)}function dzPerso(g,s,a,p){const f=s.pl[p.id],u=dgeU(s)*dgeTaille(s,p.id)
if(!f||f.sorti||!f.enJeu)return
const[x,y]=dgeOu(s,p.id),sol=y+u*0.24,serre=dgeSerre(s,p.id),dos=dgeFace(f)===3
const w=dgeTravail(s,p.id,x,sol,u),loin=dos||!dgeFrappe(f)&&!!w&&w.main[1]<-0.3   // ce qu'il bâtit au-dessus de lui est derrière lui
const roule=s.tours?!!f.glisse:Math.abs(p.x||0)+Math.abs(p.y||0)>0.2&&!(f.arret>0)// NOTE 2026-12 (2.15.1) : ni halo, ni signe de métier derrière la tête, ni piège sur le dos de qui n'a rien. Le halo passait pour la
// bulle de qui est protégé ; le métier dure toute la partie, sa place est dans la fiche. Ici, seulement ce qui sert à l'instant.
if(f.abri>0)dgeAbri(g,a,x,sol,u,p.id,0)
if(f.lent>0)dgeColleAuxPieds(g,x,sol,u,p.id,0)// Touché : un éclat rouge tout autour de l'engin, et son châssis qui chauffe. Jamais sur le Skin : rougi, un violet passait pour un rose.
if(f.choc>0)g.light(x,sol-u*0.45,u*1.45,DGE.rouge,serre?0.75:1)
if(!serre&&loin)dzOutil(g,s,a,p,1)                              // il tourne le dos, ou travaille plus haut : son bras travaille de l'autre côté de lui
dgeEnginDe(g,s,a,p,x,sol,u,roule,!dgeFrappe(f)&&!w)
if(f.choc>0)g.light(x,sol,u*0.5,D.flamme,0.7)
if(a.side(p.id)>=0)g.camp(p,x,sol+u*0.33,u*0.17)
if(!serre)dzOutil(g,s,a,p,loin?2:3)
if(f.lent>0)dgeColleAuxPieds(g,x,sol,u,p.id,1)
if(f.arret>0)dgeDents(g,x,sol,u)
if(f.abri>0)dgeAbri(g,a,x,sol,u,p.id,1)}// Une IA qui part à l'assaut le dit une seconde (Z53) : un bras à la couleur de qui elle va attaquer. Il a le temps de rentrer.
// Ses autres projets ne menacent personne : les montrer ne ferait que charger l'image.
const dgeIntention=(g,s,a,p,x,y,u)=>{const q=!s.av&&!s.tours&&s.ia&&s.ia[p.id],i=q&&q.signe>0&&q.plan==='assaut'?s.base.findIndex((b)=>b.k===q.but):-1
if(i<0||i===p.id)return// Le bras clair sur un voile à la couleur de sa proie : une plaque pleine cernée de noir pesait plus que l'engin (D-616)
const r=u*0.46,T=desTeintes(a.players[i])
g.alpha(0.55);g.poly(lumPlace(lumRond(8,r,LUM_TOUR/16),x,y),T.m);g.alpha(1)
g.poly(dgePose(DGE_MARTEAU.map((v)=>[v[0]-0.47,v[1]]),x,y,r*1.6),T.w)}// La vie : une barre verte en six crans, jamais des cœurs, ils sont au fortin. Une seule couleur (Y31) : rouge au dernier tiers, elle
// ressemblait à la vie d'un autre ; les crans vides, éteints mais là, disent déjà le danger. Sans cadre ni fond (D-616). Deux formes.
const dgeVie=(g,x,y,l,n,max,h=2.6)=>{const X=x-l/2,w=l/max,c=(i,m)=>[[X+i*w+0.25,y-h/2],[X+(i+m)*w-0.25,y-h/2],[X+(i+m)*w-0.25,y+h/2],[X+i*w+0.25,y+h/2]]
const v=Math.max(0,Math.min(max,Math.ceil(n))),pris=(de,k,col)=>{if(k)g.poly(dgeUn(Array.from({length:k},(z,i)=>c(de+i,1))),col)}
pris(0,v,DGE.vie);pris(v,max-v,DGE_VIDE)}
const DGE_VIDE='#4d5f59'// Ralenti : la résine tient les chenilles, une flaque dessous, des fils par-dessus.
const dgeColleAuxPieds=(g,x,y,u,i,devant)=>{if(!devant){g.poly(lumTache(x,y+u*0.12,u*0.92,u*0.56,14,i*20,0.3),DGE_MAT.resine2);g.poly(lumTache(x-u*0.03,y+u*0.08,u*0.82,u*0.47,14,i*20,0.3),DGE_MAT.resine);return}// Un bourrelet monte sur le devant du châssis et file en pointes : il s'arrache à chaque tour de chenille
const B=[[-0.86,0.2],[-0.72,0.16],[-0.62,0.3],[-0.5,0.04],[-0.4,0.33],[-0.2,0.36],[-0.1,0.1],[0,0.38],[0.24,0.36],[0.35,0.12],[0.44,0.35],[0.6,0.26],[0.7,0.02],[0.78,0.22],[0.86,0.18],[0.7,0.46],[0.36,0.62],[-0.04,0.66],[-0.46,0.6],[-0.76,0.42]]
g.fade(dgePose(B,x,y,u),desMix(DGE_MAT.resine,D.lueur,0.25),DGE_MAT.resine2,1.4)
g.path(dgePose([[-0.6,0.42],[-0.36,0.52],[-0.06,0.55]],x,y,u),D.lueur,u*0.045)}// Arrêté net : les deux mâchoires du piège se referment sur le châssis, dents vers l'intérieur, et leur sécurité passe au rouge.
const dgeDents=(g,x,y,u)=>{const M=LUM_NUIT.mat.acier,J=(d)=>dgeUn([-1,1].map((c)=>[[1.02,-0.02],[1.02,0.4],[0.62,0.62],[0.52,0.42],[0.24,0.46],[0.5,0.27],[0.2,0.22],[0.5,0.1],[0.34,-0.06],[0.7,-0.12]].map((q)=>[c*q[0],q[1]-d])))
g.poly(dgePose(J(0),x,y,u),M[3])
g.fade(dgePose(J(0.12),x,y,u),M[0],desMix(M[1],M[3],0.5),1.3)
g.poly(dgePose(dgeUn([-1,1].map((c)=>[[c*0.95,0],[c*0.95,0.24],[c*0.86,0.28],[c*0.86,-0.02]])),x,y,u),DGE.rouge)
g.light(x,y+u*0.2,u*1.2,DGE.rouge,0.75)}// Protégé : un champ à huit pans, tendu au-dessus de l'engin. Il ne clignote pas, il respire (F14), et s'arrête net quand la protection finit.
// NOTE 2026-12-28 : la partie s'ouvre sur douze secondes de protection pour tous (TREVE) ; huit bulles opaques se lavaient l'une l'autre et
// l'on ne se trouvait plus. La lumière reste derrière lui ; devant, seulement le bord et deux arêtes.
const dgeAbri=(g,a,x,y,u,i,devant)=>{const r=u*(1.02+0.04*dgeVoit(a)*Math.sin(a.t*6+i)),Y=y-u*0.42,P=lumRond(8,1,LUM_TOUR/16)
if(!devant)g.light(x,Y,r*1.35,'#7fd0ff',0.75)// De rayon 1, puis étiré : il respire à chaque image, son tracé reste le même
g.push();g.translate(x,Y);g.scale(r,r)
if(!devant){g.alpha(0.2);g.poly(P,'#9fdcff');g.alpha(1)}else{g.path(P,'#8fd6ff',u*0.045/r,true)
g.path([P[4],P[5],P[6]].map((q)=>[q[0]*0.88,q[1]*0.88]),'#eaf8ff',u*0.035/r)}g.pop()}// ---------- Les gardes : des sentinelles mécaniques sur trois pattes, sept ou huit formes (32 à l'écran) ----------
// NOTE 2026-12-29 (2.16.0, D-615) : c'était un petit soldat casqué, puis une machine basse et sombre : posée au coin d'une dalle de sa couleur, on ne
// la voyait plus, et l'on ne savait pas si un fortin était gardé. Elle est maintenant dressée, plus haute que large, sur des pattes d'acier clair, le
// capot et le flanc à la couleur de son maître, sa fente allumée, son canon qui dépasse. Tournée à droite, pieds vers 0,3.
const DGE_PATTES=[[[-0.2,-0.56],[-0.46,-0.3],[-0.38,0.28]],[[0.22,-0.52],[0.46,-0.26],[0.34,0.34]],[[0.02,-0.52],[0.14,-0.24],[0.02,0.18]]]
const DGE_PLIEES=[[[-0.2,-0.2],[-0.58,-0.3],[-0.5,0.28]],[[0.22,-0.18],[0.6,-0.24],[0.52,0.32]],[[0.02,-0.16],[0.16,0],[0.06,0.26]]]// Vue de trois quarts : le flanc peint, la face avant où est la fente, le capot.
const DGE_FLANC=[[-0.38,-1.06],[0.06,-0.92],[0.06,-0.46],[-0.24,-0.5],[-0.38,-0.66]].map((q)=>[q[0]*1.15-0.03,q[1]]),DGE_PLAQUE_G=[[-0.42,-0.99],[-0.02,-0.86],[-0.02,-0.56],[-0.24,-0.6],[-0.42,-0.72]]
const DGE_AVANT=[[0.04,-0.92],[0.47,-1.08],[0.5,-0.84],[0.34,-0.54],[0.04,-0.46]]
const DGE_CAPOT=[[-0.47,-1.07],[-0.3,-1.2],[0.14,-1.26],[0.47,-1.09],[0.04,-0.93]]
const DGE_BLESSE=[[-0.47,-1.07],[-0.3,-1.2],[-0.12,-1.23],[-0.18,-1.12],[0.02,-1.1],[-0.1,-0.98]]
const DGE_FENTE=[[0.12,-0.84],[0.4,-0.96],[0.4,-0.82],[0.12,-0.7]]
const DGE_ANTENNE=[[-0.31,-1.16],[-0.28,-1.6],[-0.2,-1.2]]// o : teinte, T, lum, pv, max ; en plus du §10.3 : `sens` (1 ou -1), `avec` (1 s'il suit son maître), `t` en secondes, `charge` (0 à 1, son coup).
// Une sentinelle est à la couleur de son maître, à sa plaque et à sa fente ; blessée, son capot est arraché, son mât et son percuteur cassés.
// Plus petite qu'une tourelle : à huit elles sont trente-deux, et c'est la base qu'on doit voir. Celle qui suit est encore plus petite, sa file
// ne cache pas les chenilles de son maître.
const dgeSentinelle=(x,y,u,o)=>{// Sur le terrain, les deux tiers de leur taille d'avant (D-618) ; seule une image fixe (88), où la case est bien plus grande, les garde en grand.
const sens=o.sens||1,suit=!!o.avec,k=u*(u>24?0.66:suit?0.46:0.66),pas=suit?Math.sin((o.t||0)*11+x):0// Celle qui suit se penche et trotte ; celle qui garde est dressée, mât haut ; maître à terre, elle est repliée au sol, fente éteinte :
// on voit de loin que ce fortin n'est plus gardé.
const dort=!!o.assis,elan=Math.max(0,((o.charge||0)-0.82)/0.18),ang=suit&&!dort?0.12:0,mal=o.pv<o.max
const X=x+sens*u*0.24*elan,Y=y+(dort?k*0.36:-Math.abs(pas)*k*0.05),M=(P)=>dgePose(P,X,Y,k,sens,ang),e=k*0.075// Une patte est un trait coudé d'épaisseur e : son genou monte quand elle se lève, les autres portent
const patte=(P,i)=>{const l=suit&&!dort?Math.max(0,Math.sin((o.t||0)*11+x+i*2.1))*0.14:0,[h,g0,f]=dgePose([P[0],[P[1][0],P[1][1]-l],[P[2][0]+l,P[2][1]-l]],X,y,k,sens);return[h,[g0[0],g0[1]-e*1.7],[f[0]+e,f[1]],[f[0]-e,f[1]],[g0[0]-e*0.4,g0[1]+e*1.3]]}
const bout=mal?0.66:0.92+0.36*elan
return{sol:lumRond(8,0.66,LUM_TOUR/16).map((q)=>[x+q[0]*k,y+(q[1]*0.56+0.18)*k]),pattes:(dort?DGE_PLIEES:DGE_PATTES).map(patte),flanc:M(DGE_FLANC),plaque:M(DGE_PLAQUE_G),avant:M(DGE_AVANT),ombre:[[-0.36,0.24],[0.4,0.18],[1.5,0.52],[1.2,0.64]].map((q)=>[x+q[0]*k,y+q[1]*k]),capot:M(mal?DGE_BLESSE:DGE_CAPOT),fente:M(DGE_FENTE),acier:[M([[0.26,-0.72],[bout,-0.74+(mal?0.16:0)],[bout,-0.62+(mal?0.18:0)],[0.28,-0.57]]),...(mal||dort?[]:[M(DGE_ANTENNE)])]}}// Plusieurs gardes d'un même maître, à leur poste : ils ne se touchent pas, chaque teinte se pose donc pour tous d'un seul geste. À huit
// joueurs, trente-deux gardes prenaient à eux seuls un sixième des formes de l'image.
function dzGardes(g,l){const S=l.map((q)=>dgeSentinelle(q[0],q[1],q[2],q[3])),O=l[0][3],T=lumTon(O),M=lumMat(O.lum,'acier'),dort=!!O.assis// En file derrière son maître, chacune se dessine seule : ni marque au sol ni ombre, l'anneau de son maître est là. En aventure, à huit, elles
// prenaient à elles seules le tiers de ce qui se retrace à chaque image.
// Au sol, un pan sombre et translucide : la dalle de leur base est de la même couleur qu'elles, sans lui elles s'y fondaient.
if(!O.avec){g.alpha(0.5);desTous(g,S.flatMap((q)=>[q.sol,q.ombre]),D.ombre)}g.alpha(1)
const N=lumMat(O.lum,'sombre'),clair=desMix(T.v,'#ffffff',0.25)
desTous(g,S.flatMap((q)=>q.pattes.concat(q.acier)),desMix(M[0],M[1],dort?0.8:0.25))// Celle qui suit est trop petite pour que ses deux faces sombres se distinguent : elles se posent ensemble
desTous(g,S.flatMap((q)=>O.avec?[q.flanc,q.avant]:[q.flanc]),N[1])
desTous(g,S.map((q)=>q.plaque),dort?T.m:T.v)
if(!O.avec)desTous(g,S.map((q)=>q.avant),N[2])
desTous(g,S.map((q)=>q.capot),dort?desMix(clair,D.noir,0.32):clair)
desTous(g,S.map((q)=>q.fente),dort?'#07090c':T.w)}function dzGarde(g,x,y,u,o){dzGardes(g,[[x,y,u,o]])}// ---------- Les tirs : des traçantes ----------
// Des traits effilés, chacun de b vers son bout [x, y], larges de e au départ : éclats, pluie, rais. Une forme par vingtaine.
const dgeLames=(g,l,teinte)=>desTous(g,l.map(([x,y,X,Y,e])=>{const d=Math.hypot(X-x,Y-y)||1,a=-(Y-y)/d*e/2,b=(X-x)/d*e/2;return[[x+a,y+b],[x-a,y-b],[X,Y]]}),teinte)// D'où part le coup : la bouche du canon, plus haute à chaque étage.
const dgeBouche=(s,x,y,niv,u)=>[px(s,x),py(s,y)-u*(0.32+0.16*(niv||1))]// La demi-seconde où une tourelle vise : un fil de sa couleur, tendu jusqu'à celui qu'elle va toucher, et une mire à quatre équerres qui se
// resserre sur lui. C'est le seul moment pour sortir de sa portée. Contre un garde, le fil suffit.
function dgeVisee(g,s,a,k,o,col){const c=o.ref&&o.eveil<=0?lisCible(s,o.ref):null
if(!c)return
const u=dgeU(s),w=centre(s,k),[x0,y0]=dgeBouche(s,w[0],w[1],o.niv,u),x=px(s,c.x),y=py(s,c.y)-u*0.12
const homme=o.ref[0]==='j',q=Math.max(0,Math.min(1,o.t/garTemps(s,a,o.ref)))
g.alpha(homme?0.85:0.5);g.line(x0,y0,x,y,col,homme?0.55:0.35);g.alpha(1)
if(!homme)return
g.poly(dgeCoins(x,y,u*(0.8+0.6*q),u*0.4,u*0.075),desMix(col,'#ffffff',0.35))}function dzTir(g,s,a,tir){const c=lisCible(s,tir.ref),u=dgeU(s)
if(!c)return
const q=Math.max(0,Math.min(1,1-tir.t/TOUR.vol)),[x0,y0]=dgeBouche(s,tir.x,tir.y,tir.niv,u),x1=px(s,c.x),y1=py(s,c.y)-u*0.25
const p=dgeJoueur(a,tir.de),T=p?{v:p.color}:{v:D.lueur},e=u*(0.13+0.035*(tir.niv||1)),an=Math.atan2(y1-y0,x1-x0)// Au départ, le feu à la bouche du canon : on voit d'où cela vient avant de voir où cela va
if(q<0.4)dgeLames(g,[[0,0.8,0.26],[1.1,0.34,0.16],[-1.1,0.34,0.16],[2.4,0.22,0.14],[-2.4,0.22,0.14]].map(([d,l,w])=>[x0,y0,x0+Math.cos(an+d)*u*l,y0+Math.sin(an+d)*u*l,u*w]),D.lueur)// La traîne remonte presque jusqu'au canon : la couleur dit qui tire, la direction dit sur qui
lumTracante(g,x0,y0,x1,y1,Math.max(0.12,q),T,0.55,e)}// ---------- Les modules annoncés ----------
// La matière de chacun, à sa seule teinte : acide jaune-vert, résine ambrée. Aucune n'est celle du danger ni d'un soin.
const DGE_MAT={acide:'#c9e052',acide2:'#5f7420',resine:'#f0a63c',resine2:'#5a300c'}// Le temps que dure chaque annonce, pour savoir où elle en est : l'état ne garde que ce qui reste.
const dgeAnnonce=(s,a,z)=>(z.tot?z.tot:s.tours?TT.temps:z.g==='coffre'?COFFRE.annonce:signe(a,a.realSeconds(z.g==='encre'?0.8:z.g==='raccourci'?1:0.5)))// Le bord d'une zone : le trait exact (dehors, on est sauf), quatre crans en croix, et la part du temps en trait fort. Trois formes.
const dgeBordZone=(g,x,y,r,u,col,part)=>{g.ring(x,y,r,desMix(col,'#ffffff',0.25),u*0.07)
g.arc(x,y,r,-Math.PI/2,-Math.PI/2+DGE_TAU*Math.max(0.03,Math.min(1,part)),col,u*0.13)
dgeLames(g,[0,1,2,3].map((i)=>{const b=i*Math.PI/2,c=Math.cos(b),d=Math.sin(b);return[x+c*(r+u*0.2),y+d*(r+u*0.2),x+c*(r-u*0.36),y+d*(r-u*0.36),u*0.17]}),col)}// Trois choses se lisent toujours : le bord exact, qui se remplit à mesure que le temps passe ; la matière au sol ; et l'image du module au milieu,
// la même que dans la fiche et sur le téléphone de qui l'a lancé. Rien d'opaque : on voit qui est dedans.
function dzZone(g,s,a,z){const u=dgeU(s),x=px(s,z.x),y=py(s,z.y),r=Math.max(0.6,z.r||0.8)*u,col=z.tot?D.danger:dgeCouleur(a,z.de),i=Math.round(z.x*7+z.y*31),t=a.t*dgeVoit(a)
if(z.t>0){const q=Math.max(0,Math.min(1,1-z.t/Math.max(1,dgeAnnonce(s,a,z))))
if(z.g==='coffre'){// Un cadeau qui descend n'est pas un danger : ni cercle ni matière, son ombre au sol, quatre équerres d'or, et ce qu'il porte.
const e=u*(0.5+0.4*(1-q))
g.push();g.translate(x,y+u*0.2);g.scale(1,0.6);g.shade(0,0,u*(0.9-0.2*q),D.noir,0.35+0.35*q);g.pop()
dzAtout(g,x,y,u*0.8,artCle(s,z.ref))
g.poly(dgeCoins(x,y,e,u*0.26,u*0.055),D.or)
return}const d=z.g==='raccourci'&&s.pl[z.de]// D'où il part et où il arrive : qui veut l'arrêter sait où frapper.
if(d&&d.enJeu)dgeRoute(g,px(s,d.x),py(s,d.y)+u*0.24,x,y,u,col,q)// Les cases d'abord : leurs hachures voilaient l'image du module
if(s.tours)dgeCases(g,s,x,y,z,col)
g.alpha(z.tot?0.2:0.13);g.circle(x,y,r,col);g.alpha(z.tot?0.26:0.2);g.pie(x,y,r,-Math.PI/2,-Math.PI/2+DGE_TAU*q,col);g.alpha(1)
dgeMatiere(g,z.g,x,y,r,u,q,i,col)// Au creux, on est sauf : du sol nu sous un trait vert, jamais une seconde cible
if(z.creux){g.alpha(0.75);g.circle(x,y,z.creux*u,D.panneau);g.alpha(1);g.ring(x,y,z.creux*u,D.soin,u*0.09)}dgeBordZone(g,x,y,r,u,col,q)
if(DCH_ATOUTS[z.g])artSort(g,artCle(s,z.g),x,y,Math.max(5.6,Math.min(11,r*0.4)),col)
return}// Une nappe ou une flaque reste des secondes : qui arrive après doit encore savoir ce que c'est, et combien de temps
if(!DCH_ATOUTS[z.g])return
if(z.g==='brume')dgeBrume(g,x,y,r,i,t,1)
else if(z.g==='colle')dgeFlaque(g,x,y,r,i,1)
else if(z.g==='encre'){dgeFlaque(g,x,y,r*0.96,i,1,DGE_MAT.acide,DGE_MAT.acide2);dgePluie(g,x,y,r,u,i,1)}dgeBordZone(g,x,y,r,u,col,z.dure/Math.max(1,atoDuree(s,a,z.g)))
artSort(g,artCle(s,z.g),x,y,Math.max(5,Math.min(8,r*0.3)),col)}// Le chemin d'un repli : des chevrons qui courent vers l'arrivée.
const dgeRoute=(g,x0,y0,x,y,u,col,q)=>{const d=Math.hypot(x-x0,y-y0),an=Math.atan2(y-y0,x-x0),n=Math.max(1,Math.min(9,Math.floor(d/(u*0.62)))),P=[]
for(let j=0;j<n;j++){const k=((j+q*3)%n+0.5)/n;P.push(dgePose([[-0.16,-0.22],[0,-0.22],[0.18,0],[0,0.22],[-0.16,0.22],[0.02,0]],x0+(x-x0)*k,y0+(y-y0)*k,u,1,an))}g.alpha(0.85);desTous(g,P,col);g.alpha(1)}
const dgeMatiere=(g,sorte,x,y,r,u,q,i,col)=>{if(sorte==='encre'){dgeFlaque(g,x,y,r*(0.35+0.5*q),i,0,DGE_MAT.acide,DGE_MAT.acide2,0.35+0.3*q);dgePluie(g,x,y,r,u,i,q)}else if(sorte==='brume')dgeBrume(g,x,y,r*(0.5+0.45*q),i,0,0.55+0.4*q)
else if(sorte==='colle')dgeFlaque(g,x,y,r*(0.3+0.62*q),i,q,DGE_MAT.resine,DGE_MAT.resine2,0.55+0.4*q)
else if(sorte==='froisse'){// La charge chauffe : des rais partent du bord et gagnent le centre, qui rougeoie
dgeLames(g,Array.from({length:16},(z,j)=>{const b=(j+0.5)/16*DGE_TAU,m=1-(j%2?0.62:0.34)*(0.25+0.75*q);return[x+Math.cos(b)*r*0.97,y+Math.sin(b)*r*0.97,x+Math.cos(b)*r*m,y+Math.sin(b)*r*m,u*0.16]}),col)
g.light(x,y,r*(0.45+0.3*q),D.flamme,0.25+0.6*q)}else if(sorte==='raccourci'){// Un couloir de lumière où il va tomber
g.push();g.translate(x,y-u*0.9);g.scale(0.3,1);g.light(0,0,u*2.4,col,0.35+0.55*q);g.pop()
g.light(x,y,r*1.3,col,0.3+0.4*q)}else if(sorte==='cle')dgeOndes(g,x,y,r*1.5,u,q*1.6%1,col)}// Le brouillage d'une tourelle qu'on pirate : trois fronts d'onde de part et d'autre, qui s'éloignent.
const dgeOndes=(g,x,y,r,u,q,col)=>{const L=[]
for(const c of[0,Math.PI])for(let j=0;j<3;j++){const d=r*((j+q)/3),e=u*0.07*(1.3-d/r),A=(k,m)=>[x+Math.cos(c+m*0.75)*k,y+Math.sin(c+m*0.75)*k];L.push([-1,-0.5,0,0.5,1].map((m)=>A(d+e,m)).concat([1,0.5,0,-0.5,-1].map((m)=>A(d-e,m))))}desTous(g,L,col)}// L'acide tombe en biais, du côté de la lumière, et pique le sol. q : de l'averse qui commence à l'averse pleine.
const dgePluie=(g,x,y,r,u,i,q)=>{const n=5+Math.round(9*q)
dgeLames(g,Array.from({length:n},(z,j)=>{const b=dgeRnd(i+j*7)*DGE_TAU,d=Math.sqrt(dgeRnd(i+j*7+3))*r*0.86,X=x+Math.cos(b)*d,Y=y+Math.sin(b)*d,l=u*(0.45+0.5*dgeRnd(i+j)),v=(q*2.4+dgeRnd(j+i+5))%1;return[X-l*0.34*(1-v),Y-l*(1.5-v),X-l*0.34*(1-v)-l*0.3,Y-l*(2.4-v),u*0.13]}),DGE_MAT.acide)}// Une flaque : des coulées de longueurs inégales, un liquide sombre où le jour passe au bord opposé à la lumière, un éclat net au bord qui lui fait
// face, des gouttes parties autour. Une nappe claire au bord ondulé faisait un biscuit. La résine d'office ; l'acide donne ses deux teintes.
const dgeFlaque=(g,x,y,r,i,plein=1,clair=DGE_MAT.resine,sombre=DGE_MAT.resine2,fort=1)=>{const L=[0,1,2,3,4,5,6].map((j)=>[(j+0.6*dgeRnd(i+j*3))/7*DGE_TAU,0.06+0.2*dgeRnd(i+j*5+1),0.24+0.1*dgeRnd(i+j)])
const bord=(b)=>L.reduce((n,[c,h,l])=>{const d=Math.atan2(Math.sin(b-c),Math.cos(b-c))/l;return n+h*Math.exp(-d*d*d*d)},0.68)
const P=(b,m)=>{const e=r*bord(b)*m;return[x+Math.cos(b)*e,y+Math.sin(b)*e]},nappe=(m)=>Array.from({length:56},(v,j)=>P(j/56*DGE_TAU,m))
const arc=(b0,b1,m,e)=>{const n=9,k=(j)=>Math.sin(Math.PI*j/n)*e,A=Array.from({length:n+1},(v,j)=>j);return A.map((j)=>P(b0+(b1-b0)*j/n,m)).concat(A.reverse().map((j)=>P(b0+(b1-b0)*j/n,m-k(j))))}
g.push();g.translate(r*0.03,r*0.05);g.alpha(0.3*fort);g.poly(nappe(1),D.ombre);g.pop()
g.alpha(0.9*fort)
g.fade(nappe(1),desMix(clair,sombre,0.9),desMix(clair,sombre,0.36),0.88)
g.alpha(fort)
if(!plein){g.alpha(1);return}desTous(g,[arc(-0.5,2,0.95,0.07)],desMix(clair,'#ffffff',0.12))
desTous(g,[arc(-2.95,-1.75,0.9,0.09),arc(-1.6,-1.3,0.88,0.05),...[0,1,2].map((j)=>{const b=i+j*2.3,d=r*0.36,k=r*0.025;return Array.from({length:6},(v,n)=>[x+Math.cos(b)*d+Math.cos(n)*k,y+Math.sin(b)*d+Math.sin(n)*k*0.7])})],desMix(clair,'#ffffff',0.6))
desTous(g,L.filter((v,j)=>j%2).map(([c,h],j)=>{const d=r*Math.min(0.95,0.76+h),k=r*(0.02+0.03*dgeRnd(i+j)),b=c+0.35;return Array.from({length:8},(v,n)=>[x+Math.cos(b)*d+Math.cos(n*0.785)*k,y+Math.sin(b)*d+Math.sin(n*0.785)*k])}),desMix(clair,sombre,0.45))
g.alpha(1)}// La fumée reste sous les gens et laisse voir le sol : elle aveugle les tourelles, jamais nous. Son dessous est sombre et son dessus prend le jour :
// des taches toutes claires faisaient un projecteur. Sept nappes sans bord, qui roulent lentement ; quatre pendant l'annonce.
const dgeBrume=(g,x,y,r,i,t,k)=>{g.shade(x+r*0.08,y+r*0.12,r*1.08,'#2c343b',0.8*k)
const n=k<1?3:5
for(let j=0;j<n;j++){const b=j*DGE_TAU/n+i+t*0.1;g.shade(x+Math.cos(b)*r*0.5,y+Math.sin(b)*r*0.46,r*0.62,j%2?'#6d8494':'#93aaba',0.62*k)}if(k>=1)g.shade(x-r*0.2,y-r*0.26,r*0.72,'#c3cdd3',0.34)}// Trois temps : on raisonne en cases, donc on montre les cases vraiment touchées (M16).
const dgeCases=(g,s,x,y,z,col)=>{const u=dgeU(s),L=[]
for(let k=0;k<s.C*s.R;k++){const[cx,cy]=centre(s,k);if(dist2(cx,cy,z.x,z.y)<=z.r*z.r)L.push([px(s,cx)-u/2,py(s,cy)-u/2,2])}if(L.length)g.zone(L,u,{color:col})}// ---------- Ce que A ferait ici, ce que B viserait ----------
// Plusieurs morceaux en un seul tracé, reliés par des ponts sans épaisseur : le budget compte les appels, pas les points.
const dgeUn=(parts)=>{const pts=[]
for(const p of parts)pts.push(...p,p[0])
for(let i=parts.length-2;i>0;i--)pts.push(parts[i][0])
return pts}
const dgeCoins=(x,y,r,l,e)=>dgeUn([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{const X=x+i*r,Y=y+j*r
return[[X+i*e,Y+j*e],[X-i*l,Y+j*e],[X-i*l,Y-j*e],[X-i*e,Y-j*e],[X-i*e,Y-j*l],[X+i*e,Y-j*l]]}))
function dzFantome(g,s,a,p){const f=s.pl[p.id]// NOTE 2026-12 (2.15.1) : ces quatre coins suivaient tout le monde, IA comprises, même là où A ne fait rien : personne ne savait ce qu'ils
// voulaient dire. Ils ne paraissent qu'autour de la case où A va vraiment poser quelque chose, sous l'image de cette chose (dgeBulle).
if(!f||p.bot||s.tours||!f.enJeu||f.sorti||dgeMelee(s)>0)return
const u=dgeU(s),fait=dgeFait(s,a,p,f),k=fait?fait.k:-1
if(k>=0)dgeCible(g,s,k,u,p.color)
if(!f.sac)return
const v=vise(s,a,p.id)
if(!v||(f.sac==='cle'&&!v.ref))return                      // le Piratage sans tourelle à portée ne part pas : rien à montrer
// Le cercle porte l'image du module : on voit que c'est le sien, et qui il toucherait. Un seul trait fin, sans matière : ce qui pourrait
// tomber ne ressemble jamais à ce qui tombe (dzZone).
// En pointillé pâle quand il ne toucherait personne : le module partirait dans le vide, et rien ne le montrait avant de l'avoir perdu.
const X=px(s,v.x),Y=py(s,v.y),r=Math.max(0.6,v.r||0)*u,sert=v.ref||(ATO_VISE[f.sac]&&atoProies(s,a,p.id,ATO_VISE[f.sac]).some((q)=>atoDans(v,q[1],q[2])))
if(!sert){// Les seize tirets en un seul tracé : huit joueurs visent en même temps, et chaque forme compte (I9)
const R=(e,b)=>[X+Math.cos(b*DGE_TAU/16)*e,Y+Math.sin(b*DGE_TAU/16)*e]
g.alpha(0.5);desTous(g,Array.from({length:16},(z,i)=>[R(r-u*0.035,i),R(r+u*0.035,i),R(r+u*0.035,i+0.5),R(r-u*0.035,i+0.5)]),p.color)
dzSort(g,X,Math.max(dgeCadre(a).y+5,Y-r),3.2,artCle(s,f.sac));g.alpha(1)
return}g.ring(X,Y,r,desMix(p.color,'#ffffff',0.3),u*0.075)
dzSort(g,X,Math.max(dgeCadre(a).y+5,Y-r),4.4,artCle(s,f.sac))}const dgeCible=(g,s,k,u,col)=>{const[cx,cy]=centre(s,k),x=px(s,cx),y=py(s,cy)
g.poly(dgeCoins(x,y,u*0.47,u*0.22,u*0.06),desMix(col,'#ffffff',0.3))}// Ce que A ferait à l'instant pour ce joueur, ou null. En courant, plus rien après trois poses : il sait, et l'image le suivrait partout.
const dgeFait=(s,a,p,f)=>{if(!f||p.bot||f.nonT>0||f.lev>0)return null
const poses=s.faits[p.id]?s.faits[p.id].poses:9
if(poses>=3&&!s.tours&&Math.abs(p.x||0)+Math.abs(p.y||0)>=0.2)return null
const r=s.tours?s.tt.plans[p.id].ici:ici(s,p,a)
return r&&r.fait?r:null}// La tôle d'une étiquette posée sur le terrain : pans coupés, dessus au jour, et sa tranche de gauche à la couleur donnée (celle du joueur, ou le
// rouge d'un refus). Assez claire pour qu'une chose en acier sombre s'y détache. Trois formes. claire : 0, un fond de texte ; 1, un fond d'image.
const dgeTole=(g,x,y,w,h,teinte,claire=0)=>{const c=Math.min(1.6,h*0.18),P=[[x,y],[x+w-c,y],[x+w,y+c],[x+w,y+h],[x+c,y+h],[x,y+h-c]]
g.alpha(0.35);g.poly(P.map((q)=>[q[0]+0.9,q[1]+1.1]),D.ombre);g.alpha(claire?0.94:0.8)
g.fade(P,claire?'#5d6b76':desMix(teinte,D.panneau,0.72),claire?'#2f3a44':desMix(teinte,D.encre,0.84),1.2);g.alpha(1)
g.poly([[x,y],[x+1.1,y],[x+1.1,y+h],[x+c,y+h],[x,y+h-c]],teinte)}// L'image vraie de ce que A ferait, celle qu'on verra posée : on ne traduit pas une silhouette, on la reconnaît.
const dgeImage=(g,s,p,fait,x,y,u)=>{const T=desTeintes(p),o={T,teinte:T.a,ombre:T.b,signe:p.id,niv:1,voie:0,pv:4,max:4,vise:0,charge:1,t:1,graine:3,etat:'plein',sens:1,lum:LUM_JOUR}
if(fait==='mur')dzMur(g,x,y,u,o,0)
else if(fait==='tourelle')dzTourelle(g,x,y+u*0.2,u*0.86,o)
else if(fait==='mine')dzMine(g,x,y,u,Object.assign(o,{charge:0}))
else if(fait==='gardes')dzGarde(g,x-u*0.04,y+u*0.3,u,Object.assign(o,{pv:2,max:2}))
else if(fait==='piege')dzPiege(g,x,y,u,o)
else artPic(g,{niveau:'etage',reparer:'reparer',rendre:'soigner'}[fait]||'batir',x,y,u,p.color)}// Le personnage couvre sa case : l'image se pose donc à côté de lui, sur une étiquette à sa couleur, avec son prix en chiffre et ce qu'il
// coûte. Jamais pour une IA : personne ne vise à travers elle, et huit étiquettes couvraient les bases au départ.
const dgeBulle=(g,s,a,p,f,u,noms)=>{const r=dgeFait(s,a,p,f)
if(!r)return
const n=r.prix||0,k=Math.max(9.5,Math.min(13,u)),w=k+3+(n?13:0),h=k+2.6,F=dgeCadre(a,s),v=u*dgeTaille(s,p.id)// Du côté où il n'y a personne ; seul, du côté où il regarde.
let cote=dgeFace(f)===1?-1:1,pres=9
for(const q of s.pl)if(q!==f&&q.enJeu&&Math.abs(q.y-f.y)<1.5&&Math.abs(q.x-f.x)<Math.min(3.5,pres)){pres=Math.abs(q.x-f.x);cote=q.x>f.x?-1:1}const x=Math.max(F.x+2,Math.min(F.x+F.w-2-w,px(s,f.x)+(cote>0?v*0.86:-v*0.86-w))),y0=py(s,f.y)-h*0.55// Un pseudo passait sur le prix. Elle descend juste sous lui, au plus d'une hauteur.
const sur=(noms||[]).reduce((d,m)=>(Math.abs(m.X-x-w/2)<w/2+m.w+2&&Math.abs(m.Y-y0-h/2)<h/2+m.h+1.7?Math.max(d,m.Y+DGE_NOM.h+2-y0):d),0)
const y=Math.max(F.y+2,Math.min(F.y+F.h-2-h,y0+Math.min(sur,h)))
dgeTole(g,x-1,y-0.6,w+1.6,h+1.2,p.color,1)
dgeImage(g,s,p,r.fait,x+k/2+1.4,y+h/2,k*0.94)
if(n)dchPrix(g,x+k+8,y+h/2,u,n,r.mat)}// ---------- Refus : le mot, et la chose dont on parle à côté ----------
const DGE_NON={manque:'IL MANQUE ',occupe:'CASE PRISE',ici:'PAS ICI',haut:'AU MAXIMUM',voie:'SANS MÉTIER',plein:' SUR ',tard:'FINI DE BÂTIR',loin:'RIEN À VISER',porte:'DÉJÀ UN MODULE',ferme:'FERMÉ'}
const dgeMot=(f)=>(f.non==='manque'?DGE_NON.manque+f.nonN:f.non==='plein'?f.nonN+DGE_NON.plein+f.nonN:DGE_NON[f.non]||'')// L'état ne garde que le mot : la chose se retrouve sous les pieds, là où le geste a échoué.
const dgeSujet=(s,p,f)=>{if(f.non==='plein')return f.nonN===MAX.pieges?'piege':f.nonN===MAX.tourelles?'tourelle':f.nonN===MAX.mines?'mine':'mur'
if(f.non==='comble')return f.nonN===MAX.eclat?'eclat':'pierre'
if(f.non!=='manque')return''
const k=caseDe(s,f.x,f.y),b=s.base[p.id],o=s.cases[k]
if(b.socles.includes(k)&&!s.voie[p.id])return'eclat'
if(b.k===k||dalles(s,b.k).includes(k))return'garde'
return o&&o.g===CHOSE.tourelle&&o.pv>=PV.tourelle?'eclat':'pierre'}// Une seconde sous les pieds, le plus petit possible : à huit, deux refus écrits en grand cachaient un tiers du terrain. Ce qui manque se
// dit « -2 » et la chose, ce qui est au complet « 3/3 » et la chose ; le reste garde son mot, à la plus petite taille lisible (Y1).
// NOTE 2026-12 (2.15.1) : l'image était barrée d'un trait rouge et le nombre nu : on lisait « interdit », pas « il t'en manque deux ».
const dgeRefus=(g,s,a,p,f,u,noms)=>{const sujet=dgeSujet(s,p,f),mot=sujet?(f.non==='plein'||f.non==='comble'?f.nonN+'/'+f.nonN:'-'+(f.nonN||1)):g.dit(dgeMot(f)),t=sujet?0.86:0.72,F=dgeCadre(a,s)
if(!mot||p.bot)return
const W=mot.length*6*t,h=sujet?10.4:7.4,w=W+5+(sujet?12.5:0)// Sous les pieds ; si un pseudo s'y trouve déjà, juste à côté, sinon au-dessus de la tête. Les pseudos sont lus là où ils sont vraiment :
// au départ, dans un coin, le sien passe sous ses pieds et le refus le couvrait.
const X0=px(s,f.x),bas=Math.min(F.y+F.h-3-h,py(s,f.y)+u*0.8),haut=Math.max(F.y+2,py(s,f.y)-u*1.5-h),bord=(d)=>Math.max(F.x+3,Math.min(F.x+F.w-3-w,X0-w/2+d))
const pris=(d,y)=>noms?noms.some((m)=>Math.abs(m.X-bord(d)-w/2)<w/2+m.w+1&&Math.abs(m.Y-y-h/2)<h/2+m.h+1):dgeMelee(s)<1&&s.pl.some((q)=>q!==f&&q.enJeu&&Math.abs(px(s,q.x)-bord(d)-w/2)<w/2+13&&Math.abs(py(s,q.y)-u*1.45-y-h/2)<h/2+6)
const cote=w/2+Math.max(u*0.9,22),[d,y]=[bas,haut].flatMap((v)=>[[0,v],[-cote,v],[cote,v]]).find((q)=>!pris(q[0],q[1]))||[0,bas],x=bord(d)
dgeTole(g,x,y,w,h,D.danger,sujet?1:0)// Ce qui manque s'écrit en rouge clair : c'est le nombre qu'on cherche, pas une étiquette de plus
if(sujet)g.text(mot,x+2.6,y+(h-7*t)/2,'#ffb0a8',{size:t});else g.text(mot,x+3,y+(h-7*t)/2,D.creme,{size:t})
if(!sujet)return
const X=x+w-6.8,Y=y+h/2,T=desTeintes(p),o={T,teinte:T.a,ombre:T.b,signe:p.id,niv:1,voie:0,pv:2,max:2,etat:'plein',lum:LUM_JOUR}
if(sujet==='garde')dzGarde(g,X,Y+2,10,o)
else if(sujet==='piege')dzPiege(g,X,Y,10,o)
else if(sujet==='eclat')dzEtoile(g,X,Y,10)
else if(sujet==='pierre')dzCarton(g,X,Y,9.5,2)
else dgeImage(g,s,p,sujet,X,Y,9)}// ---------- Effets : un choc éclate, une tôle saute, un feu retombe en fumée ----------
// Des éclats de tôle qui sautent, tournent sur eux-mêmes et retombent. haut : la part montante du vol. Une forme par quinzaine.
const dgeDebris=(g,x,y,r,q,n,graine,teinte)=>desTous(g,Array.from({length:n},(v,i)=>{const b=-Math.PI*(0.04+0.92*dgeRnd(graine+i)),d=r*(0.6+0.8*dgeRnd(graine+i+20)),v2=0.22+0.78*(1-(1-q)*(1-q)),t=q*(5+4*dgeRnd(graine+i+5))+i,k=r*(0.1+0.09*dgeRnd(graine+i+40))*(1-0.45*q)
const X=x+Math.cos(b)*d*v2,Y=y+Math.sin(b)*d*v2*1.25+r*1.35*q*q,c=Math.cos(t),e=Math.sin(t)
return[[-1,-0.45],[0.8,-0.6],[1,0.4],[-0.5,0.6]].map((p)=>[X+(p[0]*c-p[1]*e*0.6)*k,Y+(p[0]*e*0.6+p[1]*c)*k])}),teinte)// Un front de choc : une ellipse au sol, vive et fine, qui s'éteint en s'ouvrant. Deux formes.
const dgeFront=(g,x,y,r,e,t,teinte,k=0.9)=>{const P=Array.from({length:40},(z,i)=>[x+Math.cos(i/40*DGE_TAU)*r,y+Math.sin(i/40*DGE_TAU)*r*k])
g.alpha(0.42*t);g.path(P,teinte,e*(1.2+1.6*t),true);g.alpha(0.9*t);g.path(P,D.lueur,e*(0.2+0.45*t),true);g.alpha(1)}// Une gerbe d'étincelles : des traits très fins, inégaux, qui quittent le point d'impact et s'effilent. t de 1 à 0. Une forme.
const dgeGerbe=(g,x,y,r,t,i,n,teinte)=>dgeLames(g,Array.from({length:n},(z,j)=>{const b=(j+0.8*dgeRnd(i+j))/n*DGE_TAU,l=r*(0.5+0.95*Math.pow(dgeRnd(i+j+9),1.6))*(1.12-0.2*t),d=Math.min(l*0.88,r*(0.14+0.85*(1-t))),c=Math.cos(b),e=Math.sin(b)*0.86
return[x+c*d,y+e*d,x+c*l,y+e*l,r*0.105*(0.3+0.7*t)]}),teinte)// Le choc d'un coup : la lueur, deux couronnes d'éclats, le cœur blanc. t de 1 à 0. Quatre formes, deux lumières. lumImpact est réservé à ce qui tombe :
// dans la dernière mêlée huit coups partent ensemble, et sa fumée noyait les corps. foule : tout saute à la fois, le cœur devient un disque pour tenir sous 60 lumières mobiles.
const dgeChoc=(g,x,y,r,t,i,teinte=D.flamme,foule)=>{g.light(x,y,r*1.5,teinte,0.8*t)
dgeGerbe(g,x,y,r,t,i,13,'#ffbe62');dgeGerbe(g,x,y,r*0.8,t,i+31,7,D.lueur)
if(foule){g.alpha(t*t);g.circle(x,y,r*0.24,D.lueur);g.alpha(1)}else g.light(x,y,r*0.62,D.lueur,t*t)}// Ce qui est bon pour quelqu'un monte : trois chevrons fins, de plus en plus pâles, sur une lueur. gens : de part et d'autre, au milieu ils cachaient celui
// qui arrive au moment même où il arrive.
const dgeHausse=(g,x,y,u,q,sort,teinte,gens)=>{const h=u*(0.35+1.15*sort),P=(gens?[-0.95,0.95]:[0]).flatMap((c)=>[0,0.36,0.72].map((d,j)=>{const X=x+c*u,Y=y-h+d*u,w=u*(gens?0.2:0.42),v=u*(gens?0.15:0.26),l=u*(0.085-0.02*j)*(1.15-0.6*q)
return[[X-w,Y+v+l],[X-w,Y+v-l],[X,Y-l*1.3],[X+w,Y+v-l],[X+w,Y+v+l],[X,Y+l*1.3]]}))
g.light(x,y-u*0.1,u*(1.3+0.5*sort),teinte,0.65*(1-q))
g.alpha(Math.min(1,(1-q)*2.2));desTous(g,P,teinte);g.alpha(1)}// Durée vraie de chaque effet, en part de la vie commune : un coup est bref, un cœur perdu se regarde.
const DGE_FX={coup:0.35,choc:0.35,casse:0.8,pose:0.45,ramasse:0.6,cristal:1,brise:1,eteint:1,tombe:0.8,revient:0.8,claque:0.5,chute:0.8,allume:0.8,replie:0.45,voie:1,niveau:0.8,repare:0.7,encre:1,froisse:1,cle:1,raccourci:1,brume:0.8,colle:0.8}
function dzEffet(g,s,a,e){const vie=DGE_FX[e.g]||0.35,q=(1-e.t/FX_T)/vie
if(q<0||q>=1)return
const u=dgeU(s),x=px(s,e.x),y=py(s,e.y),i=Math.round(e.x*13+e.y*57),p=dgeJoueur(a,e.id),col=p?p.color:D.cendre,sort=1-(1-q)*(1-q),choc=Math.max(0,1-q*2.2)
if(ATO[e.g])dgePart(g,s,e.g,x,y,ATO[e.g].r*u,u,p?col:D.module,q,i)
else if(e.g==='casse'||e.g==='chute'){// Une construction qui saute : l'éclair, sa tôle et sa plaque peinte (on sait à qui c'était), puis la fumée
const foule=s.fx.reduce((n,v)=>n+(v.g==='casse'?1:0),0)>=6
if(choc>0)dgeChoc(g,x,y-u*0.15,u*0.95,choc,i,D.flamme,foule)
dgeDebris(g,x,y,u,q,7,i,'#1a2026');dgeDebris(g,x,y-u*0.05,u,q,5,i+9,col)// Quand la nuit tombe, tout le bâti saute à la fois : l'éclair suffit. À huit, la fumée de chacun portait l'image à 85 lumières mobiles, pour 60 admises.
if(!foule)lumFumee(g,x-u*0.1,y-u*0.1,u*0.62,0.62*Math.min(1,q*5),q)}else if(e.g==='cristal'||e.g==='brise'||e.g==='eteint')dgeSouffle(g,x,y,u,q,sort,i,col,e.g,e.id)
else if(e.g==='tombe'){// Un engin hors de combat : le plus gros choc après celui d'un fortin, à la couleur de qui tombe
dgeFront(g,x,y+u*0.2,u*(0.5+1.3*sort),u*0.13,1-q,col,0.62)
if(choc>0)dgeChoc(g,x,y-u*0.3,u*1.5,choc,i)
dgeDebris(g,x,y,u*1.35,q,8,i,'#1a2026');dgeDebris(g,x,y-u*0.06,u*1.35,q,7,i+9,col)
lumFumee(g,x,y-u*0.2,u*0.8,0.6*Math.min(1,q*4),q)}else if(e.g==='pose'||e.g==='replie'){// Une chose se verrouille au sol : quatre équerres se referment sur sa case
const pose=e.g==='pose',r=u*(pose?0.86-0.36*sort:0.5+0.4*sort)
g.light(x,y,u*1.2,col,0.7*(1-q));g.alpha(Math.min(1,(1-q)*2.5));g.poly(dgeCoins(x,y,r,u*0.26,u*0.05),p?desMix(col,'#ffffff',0.35):D.lueur);g.alpha(1)}else if(e.g==='ramasse')return                                      // après les noms (dgeGains)
else if(e.g==='voie'||e.g==='niveau'||e.g==='allume')dgeHausse(g,x,y,u,q,sort,D.ambre)
else if(e.g==='revient')dgeHausse(g,x,y,u,q,sort,col,1)
else if(e.g==='repare')dgeHausse(g,x,y,u,q,sort,D.soin)
else if(e.g==='claque'){// Le piège se referme : un choc rouge, ses éclats bas, à ras du sol
dgeFront(g,x,y+u*0.15,u*(0.5+0.5*sort),u*0.12,1-q,D.danger,0.62);dgeChoc(g,x,y,u*0.95,1-q,i,D.danger)}else{// Il se dessine derrière le corps : ses éclats doivent en dépasser. Un peu moins dans la dernière mêlée, où les coups pleuvent.
// Un coup qui compte double (Sapeur sur du bâti) se voit double : éclats plus longs et front de choc. Sinon le métier ne se sentait pas.
const fort=e.g==='coup'&&e.n>1,k=u*(1-0.25*dgeMelee(s))*(fort?1.55:1)
if(fort)dgeFront(g,x,y-u*0.1,k*(0.5+0.75*sort),u*0.13,1-q,D.flamme,0.8)
dgeChoc(g,x,y-u*0.3,k,1-q,i);dgeDebris(g,x,y-u*0.2,u*0.8,q,5,i,p?col:'#1a2026')}}// L'instant où un module part : une onde à la couleur de qui l'a lancé va jusqu'au bord exact de l'effet, sa matière éclate, et son image monte.
const dgePart=(g,s,cle,x,y,r,u,col,q,i)=>{const v=1-(1-q)*(1-q),t=1-q,vrai=artCle(s,cle),choc=Math.max(0,1-q*1.7)
if(vrai==='froisse'){g.light(x,y,r*1.15,D.flamme,0.8*t*t)
if(choc>0)lumImpact(g,x,y,r*0.8,choc,i)
dgeDebris(g,x,y,r*0.85,q,9,i,'#1a2026');for(const d of[-0.42,0.4])lumFumee(g,x+d*r,y+d*r*0.3,r*0.4,0.5*Math.min(1,q*4),q)}else if(cle==='encre'){g.light(x,y,r*1.3,DGE_MAT.acide,0.7*t);dgeGerbe(g,x,y,r*0.9,t,i,15,DGE_MAT.acide)}else if(cle==='colle'){dgeGerbe(g,x,y,r*0.8,t,i,10,DGE_MAT.resine);dgeDebris(g,x,y,r*0.6,q,6,i,DGE_MAT.resine)}else if(vrai==='brume')for(let j=0;j<3;j++)lumFumee(g,x+Math.cos(j*2.1+i)*r*0.4*v,y+Math.sin(j*2.1+i)*r*0.36*v,r*0.45,0.6*t,q*0.5)
else if(vrai==='cle'){dgeOndes(g,x,y,u*1.5,u,q,col);g.light(x,y,u*1.5,col,0.8*t)}else dgeHausse(g,x,y,u,q,v,vrai==='repare'?D.soin:vrai==='raccourci'?col:D.module,vrai==='raccourci')
dgeFront(g,x,y,Math.max(u*0.3,r*v),u*0.12,t,col,1)
if(q<0.85)artSort(g,vrai,x,y-u*(0.4+0.9*v),u*(0.85-0.25*q),col)}// Ce qu'on vient de prendre monte à côté de qui l'a pris (sous lui, son corps cachait l'image et il ne restait qu'un « +1 ») et s'efface.
// NOTE 2026-12 (2.15.1) : c'était la même petite image pour tout ; on croyait gagner la chose rare en ramassant la chose courante.
// La règle dit maintenant ce qui a été pris (e.quoi, e.n : 00, fx). Sans rien à montrer (l'or, un automate qui file), une simple onde.
const dgePrise=(g,s,e,x,y,u,col,q)=>{const quoi=e.quoi||'',k=Math.min(1,(1-q)*3),r=u*0.55*k
if(!quoi){dgeFront(g,x,y,u*(0.2+0.4*q),u*0.09,1-q,col,0.8);return}// L'image et le nombre seuls, sur une lueur à la couleur de qui l'a pris : dans une boîte, huit gains faisaient huit pavés de plus (D-616)
g.light(x,y,u*1.1,col,0.7*k)
if(DCH_ATOUTS[quoi])dzSort(g,x,y,r,artCle(s,quoi));else if(quoi==='eclat')dzEtoile(g,x,y,r*1.9);else dzCarton(g,x,y,r*1.8,2)
if(e.n>0){g.alpha(k);dgeNombre(g,x+u*0.55+5.4,y,'+'+e.n,D.creme,0.84);g.alpha(1)}}// Un fortin touché : le front pousse vraiment jusqu'où l'on est repoussé (2 cases), et le cœur perdu s'envole avec son « -1 ». Pris par
// la nuit, rien ne pousse : le courant tombe, quelques étincelles et de la fumée. Tombé, il saute. de : à qui il était, -1 si rien n'a été perdu.
const dgeSouffle=(g,x,y,u,q,sort,i,col,sorte,de)=>{if(sorte==='eteint'){g.light(x,y-u*0.2,u*1.6,col,0.7*Math.max(0,1-q*2.5))
if(q<0.5)dgeGerbe(g,x,y-u*0.3,u,1-q*2,i,9,D.lueur)
dgeDebris(g,x,y,u*1.1,q,7,i,'#1a2026');lumFumee(g,x,y-u*0.2,u*0.9,0.6*Math.min(1,q*4),q)}else{const gros=sorte==='brise',t=Math.max(0,1-q*(gros?1.5:1.9))
if(gros)g.light(x,y,u*4,D.flamme,0.55*t)
dgeFront(g,x,y,u*(0.5+COEUR.souffle*sort),u*(gros?0.24:0.16),1-q,gros?D.flamme:col)
if(t>0)lumImpact(g,x,y-u*0.4,u*(gros?2:1.35),t,i)
dgeDebris(g,x,y-u*0.2,u*(gros?2:1.2),q,gros?12:6,i,'#1a2026');dgeDebris(g,x,y-u*0.3,u*(gros?2:1.2),q,gros?9:4,i+9,col)// Tombé, il fume encore quand le reste est retombé
if(gros)for(const d of[-0.5,0.45])lumFumee(g,x+d*u,y-u*0.3,u*1.05,0.7*Math.min(1,q*3),q*0.9)}}// Ce qui se gagne et ce qui se perd, en chiffres, après les noms : dessous, un « 1 » coupé par une barre de vie ne se lisait plus. Du côté où aucun nom
// ne se trouve, à droite de préférence.
function dgeGains(g,s,a,noms){if(s.scene>0)return
const u=dgeU(s),F=dgeCadre(a)
for(const e of s.fx){const q=(1-e.t/FX_T)/(DGE_FX[e.g]||1),prise=e.g==='ramasse'
if(q<0||q>=1||!prise&&(e.g!=='cristal'||e.id<0))continue
const p=dgeJoueur(a,e.id),sort=1-(1-q)*(1-q),x=px(s,e.x),y=py(s,e.y)-u*(prise?0.2+0.7*sort:0.5+0.8*sort)
const pris=(X)=>X<F.x+6||X>F.x+F.w-18||(noms||[]).some((m)=>m.nu<1&&Math.abs(m.X-m.camp-X-4)<m.w+9&&Math.abs(m.Y-y)<m.h+u*0.5)
const X=[x+u*1.25,x-u*2.1].find((v)=>!pris(v))||(x+u+22>F.x+F.w?x-u*2.1:x+u*1.25)
if(prise)dgePrise(g,s,e,X,y,u,p?p.color:D.cendre,q)
else{artPic(g,'coeurs',X,y,11,DGE.rouge);dgeNombre(g,X+12,y,'-1',D.creme,0.84)}}}// ---------- Couche 12 : ce qui se lit par-dessus tout ----------
// Hors du clair on perd de l'énergie : l'engin est redessiné par-dessus la nuit, dans sa propre lueur, et des traits rouges en tombent. On se voit, et l'on
// sait pourquoi. Ces formes ne s'ajoutent à rien : à cette heure les bases sont tombées.
const dgeDansLeNoir=(g,s,a,x,y,u,p,f)=>{const i=p.id,col=p.color,Y=y+u*0.24
g.light(x,Y,u*1.9,col,0.6)// Par où rentrer : deux chevrons vers le clair, tant qu'il en reste. À deux pas du but, il se voit, et ils tombaient sur le visage de qui y est.
if(s.clair>0&&Math.hypot(f.x-s.C/2,f.y-s.R/2)>2.4){const cx=px(s,s.C/2),cy=py(s,s.R/2),an=Math.atan2(cy-y,cx-x),k=u*(1+0.08*Math.sin(a.t*6)*dgeVoit(a))
desTous(g,[0,0.36].map((d)=>dgePose([[-0.2+d,-0.36],[-0.02+d,-0.36],[0.3+d,0],[-0.02+d,0.36],[-0.2+d,0.36],[0.12+d,0]],x+Math.cos(an)*u*1.35,y-u*0.1+Math.sin(an)*u*1.25,k,1,an)),D.lueur)}// L'anneau sous ses roues se consume : quand il a fait le tour, il perd une vie. On sait ainsi combien de pas il reste pour rentrer.
const b=Array.from({length:25},(v,j)=>{const c=-Math.PI/2+j/24*DGE_TAU;return[x+Math.cos(c)*u*1.02,Y+Math.sin(c)*u*0.62]})
const part=Math.max(0,1-(f.noir||0)/(s.clair>0?NUIT.dehors:NUIT.partout))
g.path(b,desMix(col,D.noir,0.6),u*0.1,true);g.path(b.slice(0,Math.max(2,Math.ceil(24*part)+1)),part<0.35?D.danger:col,u*0.1)
dzPerso(g,s,a,p)
dgeLames(g,[-0.62,-0.1,0.5].map((d,j)=>{const t=(a.t*0.9+j*0.37+i*0.2)%1,X=x+d*u,V=y-u*(1-t*1.1);return[X,V+u*0.3*(1-t*0.6),X,V-u*0.16,u*0.15]}),D.danger)}// La couronne de la dernière mêlée. Chacun y garde sa place jusqu'au bout, du côté de sa base : il arrive de là, son trait croise peu
// les autres. Rangés d'après les corps, les noms sauteraient à chaque croisement et l'on perdrait le sien.
// Aux trois temps, c'est l'inverse : les corps ne bougent qu'une fois par temps, les noms peuvent les suivre sans sautiller. Rangés d'après
// les bases, le nom de l'un finissait collé au corps de l'autre au moment où tout se décide.
const dgePlace=(s,a,p)=>{const G=s.tours?dgeDebout(s,a):a.players,n=G.length,haut=Math.ceil(n/2)
const X=(q)=>(s.tours?s.pl[q].x:colDe(s,s.base[q].k)),Y=(q)=>(s.tours?s.pl[q].y:ligDe(s,s.base[q].k))
const L=G.map((q)=>q.id).sort((v,w)=>Y(v)-Y(w)||X(v)-X(w)||v-w),bas=L.indexOf(p.id)>=haut
const R=(bas?L.slice(haut):L.slice(0,haut)).sort((v,w)=>X(v)-X(w)||v-w),m=R.length,i=R.indexOf(p.id)
const u=dgeU(s),ry=s.R*Math.max(NUIT.tient,s.clair)/2*u,dx=(i-(m-1)/2)*Math.min(dgeCadre(a).w/m,Math.max(a.side(p.id)>=0?46:38,s.C*s.clair*u/m))
const loin=ry+(bas?u*0.5:u*1.15)+13-Math.abs(dx)*0.06
return[px(s,s.C/2)+dx,py(s,s.R/2)+(bas?loin:-loin)]}// La taille où le noyau écrit un pseudo sans contour (g.tag, tagSize) : 0,72 à plus de quatre, 0,82 sinon. L'étiquette se mesure sur elle : comptée plus
// grande, elle chassait pour rien celui qui se bat à côté.
const dgeTrame=(a)=>(!a.field?1:a.players.length>4?0.72:0.82)// Ce que les étiquettes cachent de chaque corps, au pire, de 0 à 1 pour chacune : 0, elle est pleine ; 1, elle se pose sur quelqu'un.
// NOTE 2026-12-29 (2.15.1, F46, Y58) : en mêlée, un nom doit bien passer devant quelqu'un pour changer de place. Il perd alors son cadre et
// laisse voir le corps, le sien ou celui d'un autre, puis redevient plein. Lu sur les places, qui glissent : rien ne clignote.
const dgeVoiles=(s,u,L)=>{const V=L.map(()=>0)
for(const c of L){const v=u*dgeTaille(s,c.p.id),P=L.map((m)=>Math.max(0,Math.min(c.x+v*0.55,m.X-m.camp+m.w)-Math.max(c.x-v*0.55,m.X-m.camp-m.w))*Math.max(0,Math.min(c.y+v*0.55,m.Y+m.h)-Math.max(c.y-v*0.5,m.Y-m.h))/(v*v*1.155)),tout=P.reduce((n,q)=>n+q,0)
P.forEach((q,i)=>{V[i]=Math.max(V[i],Math.max(0,Math.min(1,(tout-0.25)/0.2))*Math.min(1,q/0.15))})}return V}// Un nom et, blessé, sa vie en crans dessous. Pas de plaque (D-616) : g.tag écrit en clair sur un voile à la couleur du joueur, sans bord ; huit
// pavés noirs se voyaient avant les huit corps. L'écriteau d'une base reste un bandeau plein (80) : on ne les confond pas.
// lit : de dgeCede. voile : de dgeVoiles. Sur quelqu'un, le nom et la vie pâlissent. nu, de 0 à 1 : il est sur sa propre base, dont l'écriteau dit déjà son nom ; deux fois le
// même mot à un pas l'un de l'autre, on en cachait un. Il ne garde alors que sa vie.
const dgeEtiquette=(g,a,p,x,y,vie,max,voile=0,nu=0,lit=1)=>{const T=dgeTrame(a),camp=a.side(p.id)>=0?7:0,entier=vie>=max,k=(1-DGE_NOM.pale*voile)*lit
if(lit<0.05)return// Une barre pleine n'apprend rien : le nom seul, jusqu'à la première blessure.
if(nu<1){g.alpha(k*(1-nu));g.tag(p,x+camp/2,entier?y:y-1.9*T)}g.alpha(k)
if(!entier)dgeVie(g,x,y+(nu<1?4.9*T:0),Math.max(String(p.name||'').slice(0,8).length*6*T+1.6,17),vie,max,1.6)
g.alpha(1)}
const dgeRangs=(s,a,debout,u,k)=>{const L=debout.map((p)=>{const f=s.pl[p.id],[x,y]=dgeOu(s,p.id),[X,Y]=dgePlace(s,a,p),y0=y-u*1.6
return{p,f,x,y,X:x+(X-x)*k,Y:y0+(Y-y0)*k,vie:-1,camp:0,w:String(p.name||'').slice(0,8).length*3*dgeTrame(a)+(a.side(p.id)>=0?5.5:2),h:6.5*dgeTrame(a)}}).sort((v,w)=>v.y-w.y)// Un nom posé au bord couvrait celui qui se bat là : il s'écarte de côté. Aux trois temps seulement, où les corps ne bougent que par à-coups.
if(s.tours)for(const q of L)for(const b of L){const w=Math.max(26,String(q.p.name||'').slice(0,8).length*6+4)/2+u*0.7
if(b!==q&&Math.abs(q.X-b.x)<w&&Math.abs(q.Y-b.y+u*0.4)<7+u*0.7)q.X=b.x+(q.X<b.x?-w:w)}// Ni sur son propre corps : sorti du clair, celui qui se tient sous sa place d'étiquette disparaissait derrière son nom.
if(s.tours)for(const q of L)if(Math.abs(q.X-q.x)<u*2&&q.Y>q.y-u*1.2&&q.Y<q.y+u*1.3)q.Y=q.y+u*(q.Y<py(s,s.R/2)?-1.6:1.3)
return L}// Le fil d'un nom vers son corps, effilé vers lui, dans sa couleur éclaircie. Une forme.
const dgeFil=(g,X,Y,x,y,col,k=1)=>{g.alpha(0.9*k);g.blade(X,Y,x,y,desMix(col,'#ffffff',0.25),1.2,0.4);g.alpha(1)}// Traits, puis corps, puis noms : un trait passe derrière les corps, il mène au sien sans barrer les autres.
const dgeCouronne=(g,s,a,debout,u,k)=>{const L=dgeRangs(s,a,debout,u,k)// Les places gardées d'un pas à l'autre (dgeSuit) : l'entrée dans la couronne se fait en glissant, elle aussi
if(s.noms)for(const q of L){const o=s.noms[q.p.id];if(o){q.X=q.x+o[0];q.Y=q.y+o[1]}}for(const q of L){q.v=u*dgeTaille(s,q.p.id);q.nu=0}dgeCede(L,[])
dgeSols(g,s,L.map((q)=>[q.p,q.x,q.y,q.v]))
for(const q of L)if(q.lit>0.05)dgeFil(g,q.X,q.Y,q.x,q.y,q.p.color,q.lit)
for(const e of s.fx)dzEffet(g,s,a,e)
for(const q of L)if(!dgeNoir(s,q.f.x,q.f.y)&&dgeSerre(s,q.p.id))dzOutil(g,s,a,q.p)
for(const q of L)if(dgeNoir(s,q.f.x,q.f.y))dgeDansLeNoir(g,s,a,q.x,q.y,u*dgeTaille(s,q.p.id),q.p,q.f);else dzPerso(g,s,a,q.p)
const V=dgeVoiles(s,u,L)
L.forEach((q,i)=>dgeEtiquette(g,a,q.p,q.X,q.Y,q.f.energie,Math.max(q.f.energie,ENERGIE+(s.prime[q.p.id]||0)),V[i],0,q.lit))}// La couronne ne sert qu'à une vraie foule : à trois, chacun garde son nom sur sa tête jusqu'au dernier instant.
const dgeFoule=(s,a)=>!s.av&&dgeMelee(s)>0&&dgeDebout(s,a).length>3
const dgeDebout=(s,a)=>a.players.filter((p)=>{const f=s.pl[p.id];return f&&f.enJeu&&!f.sorti})// Celui que désigne un éliminé (60, finFanion) : la mire connue, à la couleur de l'éliminé, au-dessus du nom. Trois au plus, côte à côte ; jamais sur un
// pseudo : là où il n'y a pas de place, rien. NOTE 2026-12-29 (D-619) : le fanion d'avant ne se comprenait pas ; sans lui, le joystick ne faisait rien.
function dgeCibles(g,s,a,debout,u,noms){if(s.scene>0||!s.fan.some((v)=>v>=0))return
const F=desCadre(s),r=Math.max(2.8,u*0.32),pris=(noms||[]).map((m)=>[m.X-m.camp,m.Y,m.w,m.h])
for(const p of debout){const L=a.players.filter((o)=>s.pl[o.id].sorti&&s.fan[o.id]===p.id).slice(0,3)
if(!L.length)continue
const m=noms&&noms.find((q)=>q.p.id===p.id),[x,y]=dgeOu(s,p.id),w=L.length*r*1.2
const O=m?[[m.X-m.camp,m.Y-m.h-r-0.6],[m.X-m.camp-m.w-w-0.8,m.Y],[m.X-m.camp+m.w+w+0.8,m.Y],[x,y+u*1.1]]:[[x,y+u*1.1],[x,y-u*1.2]]
const ou=O.find(([X,Y])=>X-w>F.x&&X+w<F.x+F.w&&Y-r>F.y&&Y+r<F.y+F.h&&!pris.some((q)=>Math.abs(q[0]-X)<q[2]+w&&Math.abs(q[1]-Y)<q[3]+r))
if(ou)L.forEach((o,i)=>artPieces(g,ou[0]+(i-(L.length-1)/2)*r*2.4,ou[1],r*1.8,ART_MIRE(0,0,0.54,o.color)))}}// À appeler une fois par image, après la nuit : vies, pseudos, refus et bulles.
// NOTE 2026-12 (2.15.1) : retirés d'ici, faute d'être compris sans mode d'emploi : les fanions que plantaient les éliminés, les ronds de la
// force de nuit (elle est dans la fiche) et l'épingle des sorts (leur image est au sol, au milieu de leur cercle).
function dgeDessus(g,s,a,noms){const u=dgeU(s),debout=dgeDebout(s,a),k=dgeMelee(s)
if(dgeFoule(s,a))dgeCouronne(g,s,a,debout,u,k);else dgeTetes(g,s,a,debout,u,noms)
dgeGains(g,s,a,noms)
dgeCibles(g,s,a,debout,u,noms)
for(const p of debout)if(s.pl[p.id].nonT>0)dgeRefus(g,s,a,p,s.tours?tpsLa(s,a,p.id)||s.pl[p.id]:s.pl[p.id],u,noms)}// Le nom d'une technique, un peu plus d'une seconde et demie, au-dessus de qui vient de la réussir : jamais au milieu, rien à toucher (T25).
function dgeGestes(g,s,a,noms){if(s.scene>0)return
const dure=a.realSeconds(GESTE_DUREE),F=desCadre(s),u=dgeU(s)
s.ges.forEach((q,id)=>{if(!q||s.pas<q.t||s.pas-q.t>=dure||!s.pl[id].enJeu)return
const m=noms&&noms.find((v)=>v.p.id===id),mot=g.dit(GESTES[q.cle]),l=mot.length*6*0.72/2+2,k=Math.min(1,(s.pas-q.t)/5)// Au-dessus de son nom, sinon à côté, sinon dessous : là où il ne couvre le nom de personne
const tient=([x,y])=>[Math.max(F.x+l,Math.min(F.x+F.w-l,x)),Math.max(F.y+6,y)],d=m?m.w+l+2:0
const L=(m?[[m.X,m.Y-m.h-4],[m.X-m.camp+d,m.Y],[m.X-m.camp-d,m.Y],[m.X,m.Y+m.h+4.5]]:[[dgeOu(s,id)[0],dgeOu(s,id)[1]-u*2]]).map(tient)
const[X,y]=L.find((q)=>!(noms||[]).some((v)=>Math.abs(v.X-q[0])<v.w+l&&Math.abs(v.Y-q[1])<v.h+3.6))||L[0],Y=Math.max(F.y+6,y-3*k)
lumCartouche(g,X,Y,l*2,7.6,D.or);g.text(mot,X,Y-2.6,D.lueur,{size:0.72,align:'center'})})}// Le haut de tête du Skin, borné : une corne ou un chapeau ne chasse pas le nom trop loin.
const dgeHaut=(s,p,u)=>dgeOu(s,p.id)[1]-u*dgeTaille(s,p.id)*(0.36+0.42*Math.max(0.42,Math.min(0.62,Math.abs(p.haut||0.55))))// ---------- Les noms : chacun au plus près du sien ----------
// NOTE 2026-12 (2.15.1) : dans une mêlée, les noms partaient en rangée au bord, au bout d'un trait : près d'un sur deux était à plus de
// quatorze points de son corps, un sur six posé sur les cœurs d'un château. Chaque nom part maintenant de sa tête et se laisse pousser, un peu,
// par ce qu'il couvrirait. Essayé aussi : chercher la meilleure place parmi vingt. Deux joueurs qui se bousculent tremblent d'un point à
// chaque image, et leurs noms sautaient de l'une à l'autre ; une poussée, elle, ne bouge que d'un point quand le corps bouge d'un point.
// `ecart` : deux noms empilés sans jour ne faisaient qu'un écriteau.
const DGE_NOM={h:5.1,ecart:3,trait:9,tours:20,raide:0.12,frein:0.55,vite:2.6,tient:20,pale:0.25,coince:10}
const dgeMaxVie=(s,id)=>Math.max(s.pl[id].energie,ENERGIE+(s.clair<1?s.prime[id]||0:0))// vie : il est blessé, son étiquette porte sa barre. NOTE 2026-12-29 (2.15.1) : posée sous les pieds, elle tombait sur le ventre du voisin du
// dessous, et l'on croyait mourant celui qui ne l'était pas. Elle ne quitte plus le nom.
// Chez lui, de 0 à 1 : au milieu de sa base, et son écriteau est là (80 l'ôte dans la dernière mêlée).
const dgeChezLui=(s,a,id)=>{const f=s.pl[id],b=s.base[id],c=s.co[id]
if(s.av||!b||!c||c.pv<=0||dgeFoule(s,a))return 0
const w=centre(s,b.k)
return Math.max(0,Math.min(1,(1.65-Math.max(Math.abs(f.x-w[0]),Math.abs(f.y-w[1])))/0.1))}
const dgeNom=(s,a,p,u,F,tete=p)=>{const[x,y]=dgeOu(s,p.id),v=u*dgeTaille(s,p.id),camp=a.side(p.id)>=0?3.5:0,T=dgeTrame(a),w=Math.min(8,String(p.name||'').length)*3*T+1.8+camp,vie=s.pl[p.id].energie<dgeMaxVie(s,p.id),nu=dgeChezLui(s,a,p.id),h=nu>0.5?1.2:(vie?6.3:DGE_NOM.h)*T
return{p,x,y,v,camp,w:nu>0.5&&!vie?1:vie?Math.max(w,9.4+camp):w,h,X:x,Y:dgeHaut(s,tete,u)-h-0.4,vie,nu}}// Le corps d'un boss, tel que 86 le dessine : [x, y, demi-largeur, demi-hauteur], de sa fournaise à sa tête.
const dgeCorpsBoss=(s,a,t)=>{const[x,y,k]=dteBossOu(s,a,t),n=dteQuelBoss(s,t),v=dgeU(s)/10*k;return[x,y-DTB_HAUT[n]*v*0.45,DTB_LARGE[n]*v*0.7,DTB_HAUT[n]*v*0.36]}
const DGE_MOYEN=(p)=>({id:p.id,haut:0.55})
const dgeNoms=(s,a,debout,u,moyen)=>{const F=dgeCadre(a,s),O=[],M=debout.map((p)=>dgeNom(s,a,p,u,F,moyen?DGE_MOYEN(p):p))
const borne=(m)=>{m.X=Math.max(F.x+m.w+1,Math.min(F.x+F.w-m.w-1,m.X));m.Y=Math.max(F.y+m.h-0.3,Math.min(F.y+F.h-m.h-0.7,m.Y))}// Ce qu'un nom ne doit pas couvrir (le dernier nombre est sa force) : qui attend au sol, le visage des autres, et, en dernier parce que
// le dernier l'emporte, les cœurs d'un château debout : ce sont eux qui décident la partie.
for(const p of a.players)if(s.pl[p.id]&&!s.pl[p.id].enJeu&&!s.pl[p.id].sorti){const v=u*dgeTaille(s),[x,y]=dgeAttend(s,a,p,v);O.push([x,y,u*0.62,u*0.72,0.6,null,2])}// Ni la vie d'un boss, ni son corps, ni sa fournaise : quatre noms posés dessus cachaient ce qu'on frappe et le bras qui se lève.
if(s.av)for(const t of s.te)if(BOS[t.g]&&t.pv>0){const q=dteVieOu(s,a,t);O.push([q[0],q[1],18,3,1,null],[...dgeCorpsBoss(s,a,t),1,null,3])}// Ni l'automate contre lequel quelqu'un se bat : ce qu'il va faire se lit sur lui.
if(s.av)for(const t of s.te)if(!BOS[t.g]&&t.pv>0&&M.some((m)=>dist2(s.pl[m.p.id].x,s.pl[m.p.id].y,t.x,t.y)<2.6))O.push([px(s,t.x),py(s,t.y)-u*0.3,u*0.5,u*0.6,0.6,null,2])
for(const m of M)O.push([m.x,m.y-m.v*0.04,m.v*0.6,m.v*0.52,1,m])// À plus de quatre, le château entier : posé dessus, un nom passait pour celui de son maître.
if(!s.av&&s.pl.length>4)s.co.forEach((c,i)=>{if(c.pv>0&&s.base[i]){const w=centre(s,s.base[i].k);O.push([px(s,w[0]),py(s,w[1])-u*0.1,u*0.75,u*0.7,0.9,null])}})// Le septième nombre : combien coûte de le couvrir. NOTE 2026-12-29 (2.16.0) : un nom se posait sur les secondes d'un
// fortin fermé, que rien ne protégeait ; et le nom d'un attaquant sur l'écriteau d'une base faisait croire qu'elle était à lui.
if(!s.av)s.co.forEach((c,i)=>{if(c.pv<=0||!s.base[i])return
const q=desPlaque(s,a,i,u),w=centre(s,s.base[i].k)
if(c.ferme>0&&!s.tours)O.push([px(s,w[0]),py(s,w[1])+u*(s.pl.length>4?0.65:0.8),9,5,1,null,9])
if(q)O.push([q[0],q[1],q[2]+0.8,q[3]+0.8,1,null,9])})
else if(s.co[0]&&s.co[0].pv>0&&s.base[0]){const w=centre(s,s.base[0].k);O.push([px(s,w[0]),py(s,w[1])-u*0.2,u*1.05,u*1.05,1,null])}// Au cœur d'une vraie foule, empiler les noms ne suffit plus : ceux de gauche partent à gauche, ceux de droite à droite, ceux du bas sous
// les pieds, d'autant plus que la foule est serrée. Sans seuil, pour qu'aucun ne saute quand un cinquième arrive.
for(const m of M){let n=0,c=0,d=0
for(const q of M)if(q!==m){const k=Math.max(0,Math.min(1,(4-Math.hypot(q.x-m.x,q.y-m.y)/u)/2));n+=k;c+=k*Math.max(-1,Math.min(1,(m.x-q.x)/u));d+=k*Math.max(-1,Math.min(1,(m.y-q.y)/u))}m.seul=1-Math.min(1,n)
const f=Math.max(0,Math.min(1,(n-2)/2))
m.X+=f*Math.max(-1,Math.min(1,c*0.6))*(m.w+m.v*0.5)
m.Y+=f*Math.max(0,Math.min(1,d*0.5))*m.v*1.9}M.forEach(borne)// On repart de la place tenue, pas de la tête : chaque nom revenait chez lui dès qu'il y avait un jour, repartait au pas suivant, trois fois
// par seconde dans une mêlée, et traversait un visage à chaque trajet.
for(const m of M){m.chez=[m.X,m.Y];const o=moyen&&s.noms&&s.noms[m.p.id];if(o){m.la=1;m.X=m.x+o[5];m.Y=m.y+o[6];borne(m)}}// Dès qu'aucun nom ne touche plus rien, les tours suivants ne changeraient rien.
for(let e=0,bouge=true;bouge&&e<DGE_NOM.tours;e++){bouge=false
for(let i=0;i<M.length;i++)for(let j=i+1;j<M.length;j++){const m=M[i],n=M[j],ox=m.w+n.w-Math.abs(m.X-n.X),oy=m.h+n.h+(m.nu>0.5||n.nu>0.5?0:DGE_NOM.ecart)-Math.abs(m.Y-n.Y)
if(ox<=0||oy<=0)continue
bouge=true// Qui est plus haut garde le dessus ; à la même hauteur, le rang des places tranche, et ne change jamais
if(ox<oy){const c=(m.x-n.x||i-j)<0?-1:1;m.X+=c*ox/2;n.X-=c*ox/2}else{const c=m.y-n.y-3<0?-1:1;m.Y+=c*oy/2;n.Y-=c*oy/2}}for(const m of M){for(const o of O){const dx=m.X-o[0],dy=m.Y-o[1],ox=m.w+o[2]-Math.abs(dx),oy=m.h+o[3]-Math.abs(dy)
if(ox<=0||oy<=0)continue
bouge=true
if(ox<oy*1.4)m.X+=(dx<0?-1:1)*ox*o[4];else m.Y+=(dy<0&&o[1]-o[3]-m.h>F.y+5?-1:1)*(dy<0&&o[1]-o[3]-m.h<=F.y+5?m.h*2+o[3]*2-oy:oy)*o[4]}borne(m)}}// Au cœur d'une mêlée, les poussées se contrarient et laissent un nom sur un visage, souvent le sien : il prend alors, autour de son corps,
// l'endroit où il gêne le moins. Celui qu'il tenait déjà part avec une avance, pour qu'il n'hésite pas entre deux qui se valent ; un trajet
// qui passe sur quelqu'un coûte aussi ; sorti de la mêlée, il rentre au-dessus de sa tête, et au-delà de vingt-deux points de son corps on ne sait plus à qui il est.
const deux=(d,r)=>Math.max(0,r-Math.abs(d))
for(let e=0;e<2;e++)for(const m of M){const gene=(X,Y)=>O.reduce((n,o)=>n+deux(X-o[0],m.w+o[2])*deux(Y-o[1],m.h+o[3])*o[4]*(o[6]||1),0)+M.reduce((n,q)=>(q===m?n:n+deux(X-q.X,m.w+q.w)*deux(Y-q.Y,m.h+q.h+DGE_NOM.ecart)*1.5),0)
const c=m.w+m.v*0.5,h=m.y-m.v*0.6-m.h,b=m.y+m.v*0.72+m.h,k=m.y
let mieux=1e9,X=m.X,Y=m.Y// Plus près d'un voisin que du sien, un nom trompe : cela coûte autant que de couvrir un visage
const pres=M.filter((q)=>q!==m&&Math.hypot(q.x-m.x,q.y-m.y)<m.v*4),trompe=(X,Y)=>{const o={X,Y},sien=pres.length?dgeLit(o,m)+1.5:0;return pres.reduce((n,q)=>n+Math.max(0,sien-dgeLit(o,q)),0)*5}
const L=[[m.X,m.Y],m.chez,[m.x-c,k],[m.x+c,k]]
for(const d of[0,-0.4,0.4,-0.8,0.8,-1.2,1.2])for(const v of[h,b,h-m.h*1.5,b+m.h*1.5])L.push([m.x+d*c,v])// Et juste au-delà de chaque bandeau voisin, dessus, dessous et aux deux bouts
for(const o of O)if(o[6]&&Math.abs(m.x-o[0])<m.w+o[2]+m.v&&Math.abs(m.y-o[1])<m.v*4)L.push([m.x,o[1]+o[3]+m.h+0.4],[m.x,o[1]-o[3]-m.h-0.4],[o[0]+o[2]+m.w+0.4,o[1]],[o[0]-o[2]-m.w-0.4,o[1]])
for(const q of L){const x=Math.max(F.x+m.w+1,Math.min(F.x+F.w-m.w-1,q[0])),y=Math.max(F.y+m.h-0.3,Math.min(F.y+F.h-m.h-0.7,q[1])),loin=Math.hypot(x-m.x,y-m.y)
const n=gene(x,y)+trompe(x,y)+loin*0.8+Math.max(0,loin-22)*4+(m.la&&q!==L[0]?gene((x+L[0][0])/2,(y+L[0][1])/2)*0.15:0)-(m.la&&q===L[0]?DGE_NOM.tient*(1-m.seul):q===m.chez?12*m.seul:0)
if(n<mieux){mieux=n;X=x;Y=y}}m.X=X;m.Y=Y}return M}// Du bord du nom au bord du corps, pas de centre à centre : un long nom posé à côté touche encore le sien
const dgeVide=(m,q)=>Math.hypot(Math.max(0,Math.abs(m.X-q.x)-m.w),Math.max(0,Math.abs(m.Y-q.y)-q.v*0.6-4))// À quel point l'œil prête ce nom à ce corps : à la même hauteur, il le lui donne, même un peu à côté.
const dgeLit=(m,q)=>Math.hypot((m.X-q.x)*0.6,m.Y-q.y)// trait, de 0 à 1 : le nom est loin du sien, ou plus près d'un autre que du sien. NOTE 2026-12-29 (2.15.1, Y58) : seule la distance comptait ;
// à huit, un nom repoussé d'un corps se collait au voisin sans aucun trait, et l'on lisait SAM sous Inès. Il paraît en fondu : deux corps qui
// se croisent ne le font pas clignoter. Posé droit au-dessus de sa tête, un nom ne trompe personne.
// NOTE 2026-12-29 (2.16.0) : un écriteau change de côté d'un coup quand quelqu'un s'y tient, et deux noms se croisent en glissant : le temps de se
// ranger, l'un barrait l'autre et l'on ne lisait aucun des deux. Celui qui gêne s'éteint alors là où il est, sa vie et son trait avec lui, et se rallume
// dès qu'il a la place. De deux noms, le plus près de son corps reste. Les voiles peuvent se toucher, les lettres jamais : au bord près, un nom s'éteignait
// une demi-seconde pour un voisin qu'il ne gênait pas.
const dgeCede=(M,E)=>{const sur=(m,x,y,w,h,n)=>Math.max(0,Math.min(1,Math.min(m.w+w-Math.abs(m.X-x)-1.6*n,m.h+h-Math.abs(m.Y-y)-0.9*n)))
for(const m of M)m.lit=1-E.reduce((n,q)=>Math.max(n,sur(m,q[0],q[1],q[2],q[3],1)),0)
M.slice().sort((m,n)=>dgeVide(m,m)-dgeVide(n,n)||m.p.id-n.p.id).forEach((m,i,L)=>{for(const n of L.slice(0,i))if(n.lit>0&&n.nu<=0.5)m.lit=Math.min(m.lit,1-sur(m,n.X,n.Y,n.w,n.h,2))})}
const dgeFinNoms=(M,E)=>{dgeCede(M,E)
for(const m of M){const sien=dgeVide(m,m),droit=m.Y<m.y-m.v*0.6&&Math.abs(m.X-m.x)<m.v*0.45
const autre=droit?1e9:M.reduce((n,q)=>(q===m?n:Math.min(n,dgeLit(m,q))),1e9)
m.trait=Math.max(0,Math.min(1,Math.max((sien-DGE_NOM.trait)/2,(dgeLit(m,m)+3-autre)/4)))
m.fil=sien>2||m.trait>0.5   // tout près et sans voisin, la pointe suffit
}for(const m of M){m.X+=m.camp;m.trait*=(1-m.nu)*m.lit}return M}// NOTE 2026-12-29 (2.15.1, D-552) : recalculée à chaque image, la place d'un nom sautait de 20 à 40 points quand deux corps se croisaient, deux cents
// fois par minute et par joueur à huit. Chaque nom garde donc sa place dans l'état, relative à son corps, et la rejoint au bout d'un ressort
// amorti : deux places qui se disputent ne le font plus trembler. Appelée à chaque pas (90) ; le dessin ne fait que lire s.noms :
// [écart x, écart y, vitesse x, vitesse y, pas passés retenu ou, sous zéro, à traverser, écart visé x, écart visé y].
// Le haut de tête vient du Skin, et l'état n'a pas le droit d'en dépendre (U12) : ici une tête moyenne, le dessin ajoute la différence.
// Un nom qui se trouve sur un écriteau en sort tout de suite, par le bord le plus proche de la place qu'il vise, sans jamais sauter. NOTE 2026-12-29
// (2.16.0) : l'écriteau change de côté d'un coup quand quelqu'un s'y tient, et l'on lisait « MAXUNA » le temps que le ressort suive.
// haut : le bord du terrain, que le dessin ne lui laisse pas passer ; poussé par là, il restait sur l'écriteau.
const dgeHors=(E,m,o,haut)=>{const x=m.x+o[0],y=Math.max(haut+m.h,m.y+o[1]),q=E.find((v)=>Math.abs(x-v[0])<m.w+v[2]&&Math.abs(y-v[1])<m.h+v[3])
if(!q)return null
const w=m.w+q[2]+0.2,h=m.h+q[3]+0.2,L=[[q[0]-w-x,0],[q[0]+w-x,0],[0,q[1]+h-y]].concat(q[1]-h<haut+m.h?[]:[[0,q[1]-h-y]]),cout=(v)=>Math.hypot(v[0],v[1])+0.5*Math.hypot(x+v[0]-m.X,y+v[1]-m.Y)
const v=L.reduce((n,z)=>(cout(z)<cout(n)?z:n)),k=Math.min(1,2.8/Math.max(0.01,Math.hypot(v[0],v[1])))
return[v[0]*k,v[1]*k]}
function dgeSuit(etat,a){if(etat.scene>0)return
const arr=(v)=>Math.round(v*100)/100,bouge=(p)=>{const f=etat.pl[p.id];return f&&f.enJeu&&!f.sorti}// Ranger huit noms coûte un demi-pas de simulation : une fois sur deux suffit, le ressort garde le glissé
etat.nomsPas=!etat.nomsPas
let L=null,E=null,G=[],haut=0
if(etat.nomsPas||!etat.noms||a.players.some((p)=>bouge(p)&&!etat.noms[p.id])){const s=desVue(etat.tours?tpsVue(etat):etat,a),u=dgeU(s),debout=dgeDebout(s,a),ec=dgeEcarts(s,etat.ecart)// [écart x, écart y, visé x, visé y] ; qui arrive prend sa place d'emblée, les autres y glissent
etat.ecart=s.ecart=ec.map((e,i)=>{const o=etat.ecart&&etat.ecart[i],v=e&&e.map((q)=>Math.round(q*1000)/1000);return v&&(o?[o[0],o[1],v[0],v[1]]:[v[0],v[1],v[0],v[1]])})
L=dgeFoule(s,a)?dgeRangs(s,a,debout,u,dgeMelee(s)):dgeNoms(s,a,debout,u,true)
haut=dgeCadre(a,s).y-0.4
if(!s.av&&!dgeFoule(s,a))E=a.players.map((p)=>desPlaque(s,a,p.id,u)).filter((q)=>q)// Deux noms qui se rejoignent en glissant : le plus loin de son corps contourne l'autre au lieu d'attendre, éteint, qu'il ait passé.
if(E&&etat.noms)G=L.filter((m)=>etat.noms[m.p.id]&&m.nu<=0.5).map((m)=>{const o=etat.noms[m.p.id],n=Object.assign({},m,{X:m.x+o[0],Y:m.y+o[1]});return[n.X,n.Y,m.w-3.2,m.h-1.8,m.p.id,dgeVide(n,m)]})}for(const e of etat.ecart||[])if(e){const dx=e[2]-e[0],dy=e[3]-e[1],k=Math.min(0.2,0.08/Math.max(0.01,Math.hypot(dx,dy)))
e[0]=Math.round((e[0]+dx*k)*1000)/1000;e[1]=Math.round((e[1]+dy*k)*1000)/1000}etat.noms=a.players.map((p)=>{const m=L&&L.find((q)=>q.p.id===p.id),o=etat.noms&&etat.noms[p.id]
if(L&&!m)return null
if(!o)return m?[arr(m.X-m.x),arr(m.Y-m.y),0,0,0,arr(m.X-m.x),arr(m.Y-m.y)]:null
const X=m?arr(m.X-m.x):o[5],Y=m?arr(m.Y-m.y):o[6]
let vx=o[2]+(X-o[0])*DGE_NOM.raide-o[2]*DGE_NOM.frein,vy=o[3]+(Y-o[1])*DGE_NOM.raide-o[3]*DGE_NOM.frein
const k=Math.min(1,DGE_NOM.vite/Math.max(0.01,Math.hypot(vx,vy)))
vx*=k;vy*=k// Un pas sur deux, les places ne se relisent pas : retenu au pas d'avant, il attend au lieu de rentrer dans ce qui l'a arrêté ; chassé et pas
// encore dehors, il continue. Coincé trop longtemps, il traverse, éteint : c'est plus court que de chercher un passage.
const z=o[4]>DGE_NOM.coince?-DGE_NOM.coince:o[4],file=Math.hypot(o[2],o[3])>2.7?1:0
if(!L&&z>0)return[arr(o[0]+o[2]*file),arr(o[1]+o[3]*file),0,0,z+1,X,Y]
if(E&&m&&m.nu<0.5&&z>=0){const moi=G.find((q)=>q[4]===p.id),M=E.concat(moi?G.filter((q)=>q!==moi&&(q[5]-moi[5]||q[4]-moi[4])<0):[]),h=dgeHors(M,m,o,haut)
if(h)return[arr(o[0]+h[0]),arr(o[1]+h[1]),arr(h[0]),arr(h[1]),z+1,X,Y]// Dehors, il longe ce qui le gêne : rentré puis chassé à chaque pas, il tremblait.
const v=[[vx,vy],[vx,0],[0,vy]].find((q)=>!dgeHors(M,m,[o[0]+q[0],o[1]+q[1]],haut))||[0,0]
if(v[0]!==vx||v[1]!==vy)return[arr(o[0]+v[0]),arr(o[1]+v[1]),arr(v[0]),arr(v[1]),z+1,X,Y]}return[arr(o[0]+vx),arr(o[1]+vy),arr(vx),arr(vy),Math.min(0,z+1),X,Y]})}// Ce que le dessin lit : la place gardée, ou celle qu'on calcule quand il n'y a pas encore eu de pas (aperçu, première image).
const dgeNomsLus=(s,a,debout,u)=>{// L'état part avec la liste : dgeTraits pose au sol les ombres et les anneaux de tous, avant le premier corps
const rend=(M)=>Object.assign(dgeFinNoms(M,a.players.map((p)=>desPlaque(s,a,p.id,u)).filter((q)=>q)),{s})
if(!s.noms||debout.some((p)=>!s.noms[p.id]))return rend(dgeNoms(s,a,debout,u))
const F=dgeCadre(a,s)
return rend(debout.map((p)=>{const m=dgeNom(s,a,p,u,F),o=s.noms[p.id],tete=dgeHaut(s,p,u)-dgeHaut(s,DGE_MOYEN(p),u)
m.X=Math.max(F.x+m.w+1,Math.min(F.x+F.w-m.w-1,m.x+o[0]))
m.Y=Math.max(F.y+m.h-0.3,Math.min(F.y+F.h-m.h-0.7,m.y+o[1]+tete*Math.max(0,Math.min(1,-o[1]/m.v))))
return m}))}// Avant les corps : le trait mène au sien sans barrer le visage des autres.
function dgeTraits(g,noms){if(!noms)return
if(noms.s)dgeSols(g,noms.s,noms.map((m)=>[m.p,m.x,m.y,m.v]))
const L=noms.filter((m)=>m.fil&&m.trait>0.05)
for(const m of L)dgeFil(g,m.X,m.Y,m.x,m.y,m.p.color,m.trait)}// Une pointe au bord du nom, tournée vers son maître, par-dessus les corps : dans un tas, le trait passe derrière tout le monde.
function dgePointe(g,m){if(!(m.trait>0.05))return
const X=m.X-m.camp,dx=m.x-X,dy=m.y-m.Y,n=Math.hypot(dx,dy)||1,c=dx/n,d=dy/n
const k=Math.min((m.w+0.8)/Math.max(0.01,Math.abs(c)),(m.h+0.6)/Math.max(0.01,Math.abs(d))),x=X+c*k,y=m.Y+d*k
const P=(l,r)=>[[x+c*l,y+d*l],[x-d*r,y+c*r],[x+d*r,y-c*r]]// Courte : plus longue, elle se plantait dans le corps d'un autre
g.alpha(m.trait);g.poly(P(2.4,1.6),desMix(m.p.color,'#ffffff',0.25));g.alpha(1)}const dgeTetes=(g,s,a,debout,u,noms)=>{for(const p of debout){const f=s.pl[p.id];if(dgeNoir(s,f.x,f.y))dgeDansLeNoir(g,s,a,...dgeOu(s,p.id),u*dgeTaille(s,p.id),p,f)}// Les bulles d'abord : rien ne passe jamais sur un pseudo, sauf le refus de son propre maître.
for(const p of debout)dgeBulle(g,s,a,p,s.tours?tpsLa(s,a,p.id):s.pl[p.id],u,noms)
const L=noms||dgeNomsLus(s,a,debout,u),V=dgeVoiles(s,u,L)
L.forEach((m,i)=>{dgePointe(g,m)
dgeEtiquette(g,a,m.p,m.X-m.camp,m.Y,s.pl[m.p.id].energie,dgeMaxVie(s,m.p.id),V[i],m.nu,m.lit)})}// ---------- 85 : les plans du tour par tour (préfixe dtr) ----------
// Un ordre de mission posé sur le terrain. Huit plans se lisent d'un coup d'œil : un trait et ses flèches à la couleur du joueur (il ira là),
// la case où il s'arrêtera, avec son engin en transparence, et à chaque arrêt l'image vraie de ce qu'il fera, avec le numéro de l'action, 1, 2 ou 3.
// NOTE 2026-12 (2.15.1) : l'ordre se lisait en points sous un disque, le double était un drap marqué d'un signe, et trois rangées de ronds
// disaient ce qui restait. Il fallait connaître le code. Des chiffres et des images n'en demandent pas.
// Les pas qui restent : les deux chevrons d'un engin qui avance.
const DTR_PAS=[[-0.42,-0.36],[-0.2,-0.36],[0.06,0],[-0.2,0.36],[-0.42,0.36],[-0.16,0]]
const DTR_VERS=[[1,0],[0,1],[-1,0],[0,-1]]
const DTR_AUTOUR=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1],[2,0],[-2,0],[0,2]]// Deux plans qui suivent la même allée resteraient l'un sur l'autre : chaque place a son petit décalage, toujours le même.
// Huit rangs différents dans les deux sens : à huit dans la même allée, chaque trait garde sa couleur visible.
const dtrCentre=(s,id,k,u)=>{const w=centre(s,k);return[px(s,w[0])+((id%8)-3.5)*u*0.13,py(s,w[1])+((id*3)%8-3.5)*u*0.13]}
const dtrFinDe=(t)=>(t.l.length?t.l[t.l.length-1]:t.de)// Le chemin : un trait de lumière fin, à cœur clair, sur un halo discret ; des chevrons réguliers le parcourent, ses angles sont coupés. force : ce qu'il en
// reste quand ce n'est pas lui qu'on suit.
// NOTE 2026-12-29 (2.16.0) : un ruban plein, large d'un doigt et tout en angles droits, faisait un plan de métro ; à huit, un arc-en-ciel qui
// cachait les stations. Fin, chacun garde son écart et l'on voit le sol entre deux.
function dtrChemin(g,s,id,u,temps,col,force=1){const brut=[]
for(const t of temps)if(t.l.length){if(!brut.length)brut.push(dtrCentre(s,id,t.de,u));for(const k of t.l)brut.push(dtrCentre(s,id,k,u))}if(brut.length<2)return
const vers=(p,q,d)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,k=Math.min(0.5,d/l);return[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k]},L=[]
brut.forEach((q,i)=>{const a=brut[i-1],b=brut[i+1]// Il sort de derrière l'engin et s'arrête au bord de sa case d'arrivée
if(!a)L.push(vers(q,b,u*0.5));else if(!b)L.push(vers(q,a,u*0.42))// Un demi-tour va jusqu'au bout de sa case : confondu avec une ligne droite, un aller-retour se lisait comme un accroc du trait
else if(Math.abs((q[0]-a[0])*(b[1]-q[1])-(q[1]-a[1])*(b[0]-q[0]))<0.01){if((q[0]-a[0])*(b[0]-q[0])+(q[1]-a[1])*(b[1]-q[1])<0)L.push(q)}else L.push(vers(q,a,u*0.3),vers(q,b,u*0.3))})
const P=L.slice(0,64),clair=desMix(col,'#ffffff',0.45),pas=u*(s.pl.length>4?1.5:1),F=[]
g.alpha(0.26*force);g.path(P,col,u*0.2);g.alpha(0.95*force);g.path(P,col,u*0.085);g.path(P,clair,u*0.035)
let reste=pas*0.6
for(let i=1;i<P.length;i++){const[x0,y0]=P[i-1],[x1,y1]=P[i],l=Math.hypot(x1-x0,y1-y0),a=Math.atan2(y1-y0,x1-x0)
for(let n=0;reste<l&&n<24;n++){if(l>u*0.5)F.push(dgePose([[-0.16,-0.19],[-0.04,-0.19],[0.15,0],[-0.04,0.19],[-0.16,0.19],[0.03,0]],x0+(x1-x0)*reste/l,y0+(y1-y0)*reste/l,u,1,a));reste+=pas}reste-=l}if(F.length)desTous(g,F,clair)
g.alpha(1)}// Une plaque à huit pans, comme un boîtier de module : l'image d'un geste, « ? ». Son ombre d'un seul côté, son bord de couleur, son fond.
const dtrPlaque=(g,x,y,r,bord,fond,fond2=fond)=>{const P=(k,d=0)=>lumPlace(lumRond(8,k,LUM_TOUR/16),x+d*0.8,y+d)
g.alpha(0.35);g.poly(P(r,0.9),D.ombre);g.alpha(1);g.poly(P(r),bord);g.fade(P(r-Math.max(0.7,r*0.13)),fond,fond2,1.2)}// Le numéro d'une action : un chiffre clair sur un pan coupé à la couleur du joueur assombrie, le même partout. Sans anneau (D-616).
const dtrNumero=(g,x,y,mot,fond,encre,k=1)=>{g.poly(lumPave(x,y,6.6*k,7*k,1.6*k),fond);g.text(String(mot),x,y-2.55*k,encre,{size:0.73*k,align:'center'})}// Les images des gestes, sur une plaque à la couleur du joueur. Un coup se pose sur la chose frappée, une pose sur sa case : on voit qui vise
// quoi. \`ici\` : la case où se tient quelqu'un ; l'image s'y range à côté de lui, jamais sur son visage.
function dtrJetons(g,s,a,p,u,liste,gros,ici,pris=[]){const F=dgeCadre(a,s),id=p.id
for(const[t,j]of liste){if(!t.g)continue
const c=dtrCentre(s,id,dtrFinDe(t),u),v=t.g<5?DTR_VERS[t.g-1]:[0,0],r=Math.max(5.6,Math.min(7.4,u*0.52))*gros
const cote=t.g>4&&dtrFinDe(t)===ici?(c[0]>F.x+F.w-u*2?-1.05:1.05):0
const w=t.g<5?dtrCoin(v,u):[cote*u,0]
let x=c[0]+w[0],y=c[1]+w[1]
if(t.g<5)g.poly(dgeCoins(c[0]+v[0]*u,c[1]+v[1]*u,u*0.5,u*0.2,u*0.05),desMix(p.color,'#ffffff',0.3))// Deux gestes au même endroit, du même joueur ou de deux : le second prend la première place libre autour. L'un sur l'autre, on ne
// savait plus à qui était quelle action (2.15.1).
const tenir=(X,Y)=>[Math.max(F.x+r+1,Math.min(F.x+F.w-r-1,X)),Math.max(F.y+r+3,Math.min(F.y+F.h-r-1,Y))]
const place=DTR_AUTOUR.map((q)=>tenir(x+q[0]*r*2.3,y+q[1]*r*2.3)).find((q)=>!pris.some((o)=>Math.hypot(o[0]-q[0],o[1]-q[1])<r+o[2]))
;[x,y]=place||tenir(x,y)
pris.push([x,y,r*1.05])
if(t.g===6&&DCH_ATOUTS[t.ref])dzSort(g,x,y,r,artCle(s,t.ref))
else{dtrPlaque(g,x,y,r+0.6,p.color,'#5d6b76','#1d262e')
dtrGeste(g,s,p,t,x,y,r)}dtrNumero(g,x+(v[0]>0?r:-r)*0.85,y-r*0.8,j+1,desMix(p.color,D.encre,0.66),D.creme)   // du côté opposé au corps, qui le couvrirait
}}// Un coup qui vient : le bras relevé et son marteau, clairs sur leur pastille. NOTE 2026-12-29 (2.16.0) : plein et rouge dans des équerres rouges, on
// voyait une flèche cassée, la même pour tous ; la couleur dit maintenant qui frappe, l'image dit quoi.
const dtrBras=(g,x,y,r,sens,col)=>{const P=(L)=>dgePose(L,x,y,r,sens)
desTous(g,[P([[-0.62,0.62],[-0.34,0.62],[-0.26,-0.3],[-0.5,-0.36]]),P([[-0.52,-0.42],[-0.32,-0.62],[0.36,-0.34],[0.28,-0.1]])],'#c9d4dc')
g.poly(P([[0.02,0.02],[0.18,-0.52],[0.74,-0.34],[0.58,0.2]]),desMix(col,'#ffffff',0.45));g.poly(P([[0.02,0.02],[0.58,0.2],[0.24,0.58]]),D.lueur)}
const dtrGeste=(g,s,p,t,x,y,r)=>{if(t.g<5)dtrBras(g,x,y,r*0.92,t.g===3?-1:1,p.color)
else dgeImage(g,s,p,t.g===6?'piege':t.g===7?'gardes':t.ref,x,y,r*1.3)}// Où va la pastille d'un coup : à l'angle de la chose visée, jamais dessus, son état doit rester lisible.
const dtrCoin=(v,u)=>[v[0]*0.6*u+(v[0]?0:0.66*u),v[1]*0.6*u-(v[0]?0.66*u:0)]// La case où il s'arrêtera : huit pans à sa couleur posés au sol, son engin en transparence tourné comme il arrivera, et un point par action déjà
// prête. NOTE 2026-12-29 (2.16.0, Y58) : le visage d'une IA, net à sa case d'arrivée, faisait compter deux Inès ; la borne lumineuse
// qui l'a remplacé ne disait rien. À plat et translucide, personne ne le prend pour un joueur. Cinq formes.
const dtrCase=(g,x,y,u,p,a,n)=>{const T=desTeintes(p),O=(k)=>lumPlace(lumRond(8,u*k,LUM_TOUR/16),x,y),c=Math.cos(a+Math.PI/2),s=Math.sin(a+Math.PI/2)
g.alpha(0.5);g.fade(O(0.5),T.m,T.s,1.2);g.alpha(0.95);g.path(O(0.5),T.v,u*0.07,true);g.alpha(0.4);g.path(O(0.4),T.c,u*0.03,true)
g.alpha(0.85);desTous(g,DGE_PLAN.map((P)=>P.map((q)=>[x+(q[0]*c-q[1]*s)*u*0.6,y+(q[0]*s+q[1]*c)*u*0.6])),T.c);g.alpha(1)
if(n>0)desTous(g,Array.from({length:n},(z,i)=>lumPlace(lumRond(6,u*0.095),x+(i-(n-1)/2)*u*0.27,y+u*0.62)),T.w)}// Les cases d'arrivée de tous, [x, y, angle] par place : deux qui finissent au même endroit se rangent côte à côte.
const dtrArrivees=(s,a,u)=>{const L=[]
return a.players.map((p)=>{const q=s.tt.plans[p.id],f=s.pl[p.id]
if(!q||!f||!f.enJeu||q.k===caseDe(s,f.x,f.y))return null
const c=dtrCentre(s,p.id,q.k,u),v=q.l.reduce((n,t)=>(t&&t.l.length?[t.l.length>1?t.l[t.l.length-2]:t.de,t.l[t.l.length-1]]:n),null),d=v?centre(s,v[0]):[0,0],e=v?centre(s,v[1]):[1,0]
const o=DTR_AUTOUR.map((w)=>[c[0]+w[0]*u*0.95,c[1]+w[1]*u*0.95]).find((w)=>!L.some((m)=>Math.hypot(m[0]-w[0],m[1]-w[1])<u*0.85))||c
L.push(o)
return[o[0],o[1],Math.atan2(e[1]-d[1],e[0]-d[0])]})}// La préparation d'un joueur : ses gestes numérotés, son double, ce qui lui reste. Les chemins de tous passent avant, sous tous les jetons.
function dtrPlan(g,s,a,p,u,pris,la){const f=s.pl[p.id],q=s.tt.plans[p.id]
if(!f||!f.enJeu||!q)return
const vu=tpsVu(s,a,p.id),cache=q.t>vu// Une IA ne montre que son chemin et son double : ses numéros se mêlaient à ceux des joueurs, et personne ne les prépare (2.15.1).
if(!p.bot)dtrJetons(g,s,a,p,u,q.l.map((t,j)=>[t,j]).filter((v)=>v[0]&&v[1]<Math.min(vu,q.t)),1,q.k,pris)
const c=la||[px(s,f.x),py(s,f.y)]
if(la){pris.push([la[0],la[1],u*0.5]);dtrCase(g,la[0],la[1],u,p,la[2],p.bot?Math.min(3,vu,q.t):0)}// Un coup montré mais pas engagé : les équerres sur la chose, la pastille du bras à son angle, encore sans numéro
if(q.vise>0&&q.t<3&&!cache){const v=DTR_VERS[q.vise-1]
const[X,Y]=dtrCoin(v,u),r=Math.max(4.6,u*0.42)
g.poly(dgeCoins(c[0]+v[0]*u,c[1]+v[1]*u,u*0.52,u*0.2,u*0.05),desMix(p.color,'#ffffff',0.3))
dtrPlaque(g,c[0]+X,c[1]+Y,r,p.color,'#2c3640','#141b22');dtrGeste(g,s,p,{g:q.vise},c[0]+X,c[1]+Y,r)}// Un geste caché : « ? », il a joué et l'on ne sait pas quoi
if(cache){const x=c[0]+u*0.8,y=c[1]-u*0.7;dtrPlaque(g,x,y,6,desMix(p.color,'#ffffff',0.45),p.color,desMix(p.color,D.noir,0.3));g.text('?',x,y-3.4,D.noir,{size:0.98,align:'center'})}if(!p.bot&&q.t<3)dtrReste(g,s,a,p,q,c,u,pris)}// Sous le double de qui tient une manette : ses trois actions, 1 2 3, celle qu'il prépare en grand et à sa couleur ; dessous, deux chevrons et une
// pastille verte par pas qu'il peut encore faire (Y22). Chez une IA, personne ne compte : elle ne ferait que charger la page.
function dtrReste(g,s,a,p,q,c,u,pris){const F=dgeCadre(a,s),v=u*1.1,n=Math.min(12,tpsPas(s,a,p.id)),t=q.l[q.t],reste=Math.max(0,n-(t?t.l.length:0)),w=n*4.94+7.6
const x=Math.max(F.x+14,Math.min(F.x+F.w-14,c[0]))// Sous lui, sinon un peu plus bas ou au-dessus : posé sur l'image d'un geste, son 1 se lisait avec celui de l'autre
const libre=(Y)=>!pris.some((o)=>Math.abs(o[0]-x)<15+o[2]&&Math.abs(o[1]-Y-4)<8+o[2]),y=[0.95,1.8,-2.4,2.6].map((k)=>Math.max(F.y+6,Math.min(F.y+F.h-14,c[1]+v*k))).find(libre)||Math.min(F.y+F.h-14,c[1]+v*0.95)
for(const i of[0,1,2])if(i!==q.t)dtrNumero(g,x+(i-1)*8.6,y,i+1,desMix(p.color,D.encre,i<q.t?0.8:0.66),i<q.t?D.sourd:D.creme)
dtrNumero(g,x+(q.t-1)*8.6,y,q.t+1,p.color,D.encre,1.3)
g.alpha(0.5);g.poly(lumPave(x,y+8.7,w+1,6,1.2),desMix(p.color,D.encre,0.8));g.alpha(1)
desTous(g,[0,0.4].map((d)=>dgePose(DTR_PAS.map((v)=>[v[0]+d,v[1]]),x-w/2+4,y+8.5,4.6)),D.creme)
g.pips(x-w/2+7.4,y+8.4,n,reste,1.9)}// ---------- La révélation ----------
// Un battement : on marche, on bâtit, on frappe, on tombe, puis un souffle (parts d'une seconde, tours.md §3).
// Où l'on en est du dénouement, en mots. En bas : les cœurs des fortins et les repères du haut barraient l'annonce.
const DTR_MOTS=['ON MARCHE','ON BÂTIT','ON FRAPPE']
function dtrHorloge(g,s,a,j,q){// Seulement ce que quelqu'un fait vraiment pendant cette action, et toujours un mot : « ON BÂTIT » s'affichait quand plus personne ne le pouvait.
const T=s.tt.plans.map((P,id)=>(s.pl[id].sorti?null:P.l[j])).filter((t)=>t),fait0=[T.some((t)=>t.l.length),T.some((t)=>t.g===5||t.g===7),T.some((t)=>t.g>0&&t.g<5||t.g===6)]
const en=q<0.35?0:q<0.5?1:2,ou=[en,en-1,en-2,en+1,en+2].find((i)=>fait0[i]),mot=g.dit('ACTION '+(j+1)+'/3 : '+(ou===undefined?'RIEN NE BOUGE':DTR_MOTS[ou])),w=mot.length*5.04+8,F=dgeCadre(a),x=F.cx-w/2,y=Math.min(F.y+F.h,178)-17
lumCartouche(g,F.cx,y+5.5,w+3,12,D.ambre)
g.text(mot,F.cx,y+2.5,D.creme,{size:0.84,align:'center'})// Trois crans sous le mot : l'action qu'on joue se remplit
for(let i=0;i<3;i++){const l=(w-6)/3,X=x+1.5+i*(l+1.5);g.rect(X,y+13,l,1.2,DGE_VIDE);if(i<=j)g.rect(X,y+13,i<j?l:l*Math.max(0.05,q),1.2,D.ambre)}}// Le temps joué, chez un joueur : son trait s'efface derrière lui, son jeton attend son heure, grossit, et part.
function dtrJoue(g,s,a,p,u,j,q,pris){const f=s.pl[p.id],plan=s.tt.plans[p.id],t=plan&&plan.l[j]
if(!f||f.sorti||!t)return
if(q<0.5){g.alpha(Math.min(1,(0.5-q)/0.15));dtrChemin(g,s,p.id,u,[t],p.color);g.alpha(1)}const debut=t.g===5||t.g===7?0.35:0.5,fin=t.g===5||t.g===7?0.5:0.75
if(!t.g||q>=fin)return
dtrJetons(g,s,a,p,u,[[t,j]],q>=debut&&a.motion!==0?1+0.3*Math.sin((q-debut)/(fin-debut)*Math.PI):1,dtrFinDe(t),pris)}const dtrTemps=(tt)=>{const j=Math.min(2,Math.floor(tt.horloge/TT.battement));return[j,Math.min(1,tt.horloge/TT.battement-j)]}// Avant les corps : chemins, jetons et fantômes passent dessous. Un plan se devine encore derrière quelqu'un, quelqu'un sous un plan se perd.
function dtrSous(g,s,a){if(!s.tt||!s.tt.plans||s.scene>0)return
const u=desU(s),tt=s.tt
if(a.turn&&a.turn.together){// Un voile léger recule le décor : les plans passent devant sans que rien ne disparaisse ; la nuit fait déjà ce travail
g.alpha(s.clair<1?0.12:0.26);const F=dgeCadre(a,s);g.rect(F.x,F.y,F.w,F.h,D.encre);g.alpha(1)// Les plans commencés d'abord, les plus bas devant
const L=a.players.filter((p)=>tt.plans[p.id]).sort((p,q)=>ligDe(s,tt.plans[p.id].k)-ligDe(s,tt.plans[q.id].k)||p.id-q.id)// Quand quelqu'un prépare à la manette, les chemins des IA s'effacent devant le sien
const des=L.some((p)=>!p.bot)
for(const p of L)if(s.pl[p.id]&&s.pl[p.id].enJeu)dtrChemin(g,s,p.id,u,tt.plans[p.id].l.filter((t,j)=>t&&j<=Math.min(2,tt.plans[p.id].t)),p.color,p.bot&&des?0.4:1)// Ce qu'un jeton ne doit pas couvrir : le visage de ceux qui sont là, puis chaque jeton déjà posé, de qui qu'il soit
const pris=des?dgeDebout(s,a).map((p)=>{const[x,y]=dgeOu(s,p.id);return[x,y-u*0.4,u*0.5]}):[]
const la=dtrArrivees(s,a,u)
for(const p of L)dtrPlan(g,s,a,p,u,pris,la[p.id])
return}if(tt.temps>=3&&tt.horloge>=TT.battement*3)return
const[j,q]=dtrTemps(tt),pris=[]
for(const p of a.players)dtrJoue(g,s,a,p,u,j,q,pris)}// Après tout le reste, pendant que les actions se jouent. NOTE 2026-12 (2.15.1) : le numéro du tour et celui de la nuit étaient ici, en chiffres
// nus à côté d'une lune ; la bande du haut les dit en mots (moment, module 90).
function dtrTout(g,s,a){const tt=s.tt
if(!tt||!tt.plans||s.scene>0)return
if(a.turn&&a.turn.together){// Les cases d'arrivée repassent ici, après les bandeaux des bases qui les couvraient, sauf là où elles tomberaient sur quelqu'un
const u=desU(s),P=s.av?[]:a.players.map((p)=>desPlaque(s,a,p.id,u)).filter((q)=>q)
dtrArrivees(s,a,u).forEach((c,id)=>{if(!c||!P.some((q)=>Math.abs(q[0]-c[0])<q[2]+u*0.5&&Math.abs(q[1]-c[1])<q[3]+u*0.5))return
if(!dgeDebout(s,a).some((v)=>{const[x,y]=dgeOu(s,v.id);return Math.hypot(x-c[0],y-c[1])<u*1.1}))dtrCase(g,c[0],c[1],u,a.players[id],c[2],0)})
return}if((tt.temps>=3&&tt.horloge>=TT.battement*3))return
dtrHorloge(g,s,a,...dtrTemps(tt))}// 86-dessin-ternes.js : les automates de l'aventure, leurs boss et leurs lieux (CONTRAT §10.3). Dessin seul : rien ici n'écrit dans s.
//
// Pourquoi la rouille : à huit, tout ce qui est coloré est à nous, tout ce qui est rouillé est contre nous. Un automate est une machine sans
// peinture, avec un seul accent, la fente de son capteur : ambre il marche, rouge il va frapper, éteinte il est arrêté.
// NOTE 2026-12-29 (2.16.0, D-615) : c'étaient des bêtes de papier plié à gros œil rond, trouvées enfantines. Aucun visage : l'attitude parle.
//
// Ce que ce module lit d'un automate, en plus du §3 (tout est facultatif, un champ absent vaut « il marche ») :
//   t.etat : 'marche', 'attend' (derrière sa porte), 'dort', 'leve' (coup annoncé), 'jette' (coup parti), 'souffle' (Brouilleur arrêté),
//            'sous' (Foreuse sous terre), 'perce' (elle sort), 'nu' (Blindé sans bouclier), 'garde' (boss couvert), 'assis', 'gobe', 'aspire'
//   t.sac  : ce qu'emporte un Voleur. Boss : t.trous [PV des trois sas], t.ouvert (0 à 2, ou -1), t.coeur (vrai : il tient le fortin).
const DTE_TAU=Math.PI*2,DTE_ONDE='#9fdcff'
const dteRnd=desRnd,dteU=s=>desU(s)// Une lumière par lieu, calculée au chargement : la même heure que desHeure, sans refaire les matières pour chaque automate à chaque image.
// Le sol a sa propre terre : au jour, moyen, à l'ombre ; le reste vient de l'heure.
const dteJour=(h,page,page2,page3)=>Object.assign(lumA(h),{page,page2,page3})
const DTE_LUMS={verger:dteJour(8/24,'#8a6b4e','#5a4a41','#2b2a35'),gues:dteJour(1,'#8d6040','#55423a','#251f2b'),lanternes:dteJour(3,'#3a4656','#232d3b','#0d1219'),vents:dteJour(38/24,'#6f6877','#454152','#1c1b28')}// Où il va : [-1, 0, 1] de côté, [-1, 0, 1] de haut en bas. Un Blindé ne se bat que de dos : son sens doit se lire aussi à la verticale.
function dteSens(s,t){if(t.fx||t.fy)return[Math.sign(t.fx||0),Math.sign(t.fy||0)]
const N=s.av&&NIVEAUX[s.av.niveau],b=N&&DTE_BOSS[t.g]&&N.boss
const tr=b?(t.porte&&b.tracer2)||b.tracer:N&&N.portes[t.porte||0]&&nivTracer(s,t.porte||0)
const but=tr&&t.g!=='P'?tr[Math.min(tr.length-1,(t.i||0)+1)]:null
const dx=but?but[0]+0.5-t.x:s.C/2-t.x,dy=but?but[1]+0.5-t.y:0
return Math.abs(dy)>Math.abs(dx)+0.2?[0,Math.sign(dy)]:[Math.sign(dx)||1,0]}// Leur tôle : une rouille presque noire, plus sombre que n'importe quel sol. NOTE 2026-12-29 : tirée vers l'acier clair, elle avait la valeur de la
// terre, et trois automates serrés ne faisaient plus qu'un tas de pattes beiges. Sombre, chacun se découpe, et sa fente est le seul point vif.
const DTE_TOLE=['#75695a','#41392f','#2f2a26','#0f0e10','#e2c69c'],DTE_PATTE=['#8b8578','#4a463f','#332f2c','#100f11','#d8c4a4']
const dteTeinte=(L,T)=>[desMix(T[0],L.clair,L.kc*0.5),desMix(T[1],L.clair,L.kc*0.25),desMix(T[2],L.froid,L.kf*0.4),desMix(T[3],L.froid,L.kf),desMix(T[4],L.clair,0.35)]
const dteTole=L=>L.mat.tole||(L.mat.tole=dteTeinte(L,DTE_TOLE)),dteOs=L=>L.mat.os||(L.mat.os=dteTeinte(L,DTE_PATTE))// ---------- L'atelier : une machine se monte en volume, puis se tourne ----------
// Repère d'un automate : u vers l'avant, v sur le côté, h en hauteur, le pied en (0, 0), une case = 10. On le tourne vraiment, on ne le retourne
// pas : en miroir, la lumière changerait de côté. Un quart de profil à chaque sens, on voit toujours un flanc et un dessus.
const dteAngle=v=>(v[1]&&!v[0]?(v[1]>0?1.25:-1.25):v[0]<0?Math.PI-0.34:0.34)
const dteRepere=(K,a)=>{const c=Math.cos(a),s=Math.sin(a);return{K,a,P:(u,v,h=0)=>[(u*c-v*s)*K,((u*s+v*c)*LUM_TASSE-h)*K],loin:(u,v)=>u*s+v*c}}// Un bloc : emprise Q en (u, v), posé à la hauteur z, haut de h.
const dteBloc3=(g,R,Q,z,h,M)=>lumMasse(g,Q.map(q=>R.P(q[0],q[1],z)),h*R.K,M)// Une plaque posée à plat à la hauteur z.
const dtePlat=(g,R,Q,z,c1,c2)=>g.fade(Q.map(q=>R.P(q[0],q[1],z)),c1,c2,0.8)// Un tube d'un point à un autre du repère.
const dteTube=(g,R,a,b,e,f,M)=>dtePoutre(g,...R.P(...a),...R.P(...b),e*R.K,f*R.K,M)// Une poutre pliée sur son arête : [sa face au jour, sa face à l'ombre]. v, w : ses épaisseurs aux deux bouts.
function dteFaces(a,b,v,w){const d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,x=(b[0]-a[0])/d,y=(b[1]-a[1])/d,s=y*-0.8+x*0.6>0?-1:1,X=-y*s/2,Y=x*s/2,p=[a[0]-x*v*0.2,a[1]-y*v*0.2],q=[b[0]+x*w*0.2,b[1]+y*w*0.2]
return[[[p[0]+X*v,p[1]+Y*v],[q[0]+X*w,q[1]+Y*w],q,p],[p,q,[q[0]-X*w,q[1]-Y*w],[p[0]-X*v,p[1]-Y*v]]]}function dtePoutre(g,x1,y1,x2,y2,e,f=e,M=LUM_JOUR.mat.acier){const F=dteFaces([x1,y1],[x2,y2],e,f);g.poly(F[1],desMix(M[2],M[3],0.35));g.poly(F[0],M[0])}// Des pattes, de la hanche au genou puis au pied, par deux. L = [[hanche, genou, pied], [hanche, genou, pied]] ; un pied en l'air n'a pas de semelle.
// NOTE 2026-12-29 (D-616) : un bâton clair sur un tracé noir plus large faisait un contour de dessin animé. C'est la même tôle, pliée sur son arête : une
// face au jour, une à l'ombre. Deux formes pour deux pattes.
// Le tracé groupé se remplit selon le sens de chaque morceau : deux morceaux de sens contraires s'y annulaient là où ils se recouvrent, et les genoux
// et les pieds se perçaient en damier. Tous tournent donc dans le même sens.
const dteSensUn=P=>{let s=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];s+=p[0]*q[1]-q[0]*p[1]}return s<0?P.slice().reverse():P}
function dtePattes(g,R,L,e,M){const K=R.K,J=[],N=[],os=(a,b,v,w)=>{const F=dteFaces(a,b,v*K,w*K);J.push(F[0]);N.push(F[1])}
for(const l of L){const[a,b,c]=l.map(q=>R.P(...q)),w=e*0.62*K
os(a,b,e,e*1.05);os(b,c,e*1.05,e*0.6)
if(l[2][2]<0.5){J.push([[c[0]-w,c[1]-0.35*K],[c[0]-w*0.6,c[1]-0.9*K],[c[0]+w*0.6,c[1]-0.9*K],[c[0]+w,c[1]-0.35*K]]);N.push([[c[0]-w,c[1]-0.35*K],[c[0]+w,c[1]-0.35*K],[c[0]+w,c[1]+0.45*K],[c[0]-w,c[1]+0.45*K]])}}desTous(g,N.map(dteSensUn),desMix(M[2],M[3],0.35));desTous(g,J.map(dteSensUn),M[0])}// La fente du capteur, en travers de l'avant à la hauteur z. etat : 'leve' rouge, 'dort' éteinte, sinon ambre. Jamais deux points côte à côte.
// Elle rougeoie dans sa propre couleur, plus sourde sur ses bords : une boîte noire autour la cernait.
function dteFente(g,R,u,w,z,etat,e=1.35){const a=R.P(u,-w,z),b=R.P(u,w,z),l=etat==='leve',d=etat==='dort'
const n=Math.hypot(b[0]-a[0],b[1]-a[1])||1,x=(b[0]-a[0])/n*0.45*R.K,y=(b[1]-a[1])/n*0.45*R.K
g.blade(a[0]-x,a[1]-y,b[0]+x,b[1]+y,d?'#3b3a38':l?'#b3170f':'#a34c10',e*1.5*R.K,e*1.5*R.K)
g.blade(a[0],a[1],b[0],b[1],d?'#5b574f':l?'#ffb3a4':'#ffdc94',e*0.8*R.K,e*0.8*R.K)}// Une tôle fendue en travers, la braise en filet au fond. Deux formes.
const DTE_FENTE=[[-2.6,-1.7],[-0.9,-1.2],[-0.5,-0.3],[1,-0.4],[2.7,1.5],[0.9,1],[0.3,0.6],[-1,0.6]],DTE_BRAISE=[[-1.7,-0.9],[-0.6,-0.5],[0.8,0.1],[1.7,0.9],[0.4,0.3],[-0.9,0.1]]
function dteEntaille(g,x,y,k){g.poly(lumPlace(DTE_FENTE,x,y,k),'#7a2408');g.poly(lumPlace(DTE_BRAISE,x,y,k),'#ffa35a')}// À mi-vie : une entaille et un filet de fumée. Deux formes, une ombre.
function dtePlaie(g,R,p){dteEntaille(g,...R.P(...p),R.K)
const[x,y]=R.P(...p);g.shade(x+1.4*R.K,y-3*R.K,3.4*R.K,'#78848d',0.55)}const DTE_OCTO=lumRond(8,1,LUM_TOUR/16)
const dteRond=(r,u=0,v=0)=>DTE_OCTO.map(q=>[u+q[0]*r,v+q[1]*r])
const dteBoite=(u1,u2,w,c=0)=>(c?[[u1+c,-w],[u2-c,-w],[u2,-w+c],[u2,w-c],[u2-c,w],[u1+c,w],[u1,w-c],[u1,-w+c]]:[[u1,-w],[u2,-w],[u2,w],[u1,w]])// ---------- Les huit automates ----------
// Chacun sa silhouette, son outil, et le geste qui annonce son coup : on doit le nommer à trois mètres, sans couleur.
// (g, R, o) ; o : { e l'état, m son pas de -1 à 1, L la lumière, M la rouille, J ses pattes, A l'acier nu, S la tôle sombre, t le temps, mal, sac }
const DTE_FAIT={// Marcheur : une caisse blindée sur quatre pattes d'acier, sa visière à l'avant. Avant de frapper, il se cabre et lève les deux de devant.
T(g,R,o){const l=o.e==='leve',d=o.dort,z=d?1:l?4.4:3.4,m=o.m*1.2,pied=d?5.8:4.9
lumOmbre(g,dteRond(4).map(q=>R.P(...q)),(z+3)*R.K,o.L)
const patte=(du,dv,k)=>[[du*2.4,dv*2,z+1.2],[du*4.9,dv*3.9,z+(d?2.4:1.9)],l&&du>0?[8.2,dv*3,6.6]:[du*pied+k*m,dv*4.9,0]]
dtePattes(g,R,[patte(-1,-1,1),patte(1,-1,-1)],1.75,o.J)
if(!l&&R.loin(1,0)<0.6)dtePattes(g,R,[patte(-1,1,-1),patte(1,1,1)],1.75,o.J)
dteBloc3(g,R,[[-3.8,-2.2],[-2.8,-3],[2,-3],[3.8,-1.9],[3.8,1.9],[2,3],[-2.8,3],[-3.8,2.2]],z,1.6,o.S)
dteBloc3(g,R,[[-3.4,-2],[-2.4,-2.7],[1.4,-2.7],[3.4,-1.6],[3.4,1.6],[1.4,2.7],[-2.4,2.7],[-3.4,2]],z+1.6,2.4,o.M)
dteBloc3(g,R,dteBoite(-2.8,-0.4,1.4,0.5),z+4,0.9,o.S)
if(l||R.loin(1,0)>=0.6)dtePattes(g,R,[patte(-1,1,-1),patte(1,1,1)],1.75,o.J)
if(o.mal)dtePlaie(g,R,[-1.4,1.6,z+4])
dteFente(g,R,3.1,1.6,z+3.2,o.e)},// Broyeur : un rouleau à dents plus large que lui, tenu à bout de bras. Il tourne en marchant, et se lève avant de s'abattre sur un mur.
R(g,R,o){const l=o.e==='leve',z=l?8:2.6,u=l?5.4:6.2,r=2.5,d=R.loin(0,1)>=0?1:-1,K=R.K
lumOmbre(g,dteBoite(-6,8,4.6).map(q=>R.P(...q)),3.4*K,o.L)
const caisse=()=>{dteBloc3(g,R,dteBoite(-6,2.4,4.1,0.9),0,2.1,o.S)
dteBloc3(g,R,dteBoite(-5.4,2,3,0.9),2.1,2.9,o.M)
dtePlat(g,R,dteBoite(-4.6,-2.2,1.8),5,'#14171a','#2b2c2a')}
const bras=v=>dteTube(g,R,[-1,v*3.4,3],[u,v*5.1,z],1.7,1.4,o.M)
const rouleau=()=>{const a=R.P(u,-d*5,z),b=R.P(u,d*5,z),e=Math.hypot(b[0]-a[0],b[1]-a[1])||1,x=(b[0]-a[0])/e,y=(b[1]-a[1])/e,s=x>0||(x===0&&y<0)?1:-1,nx=y*s,ny=-x*s,q=(w,h)=>[a[0]+(b[0]-a[0])*w+nx*h*K,a[1]+(b[1]-a[1])*w+ny*h*K]
const L=[],n=7,tour=o.arret?0:o.t*0.9%1
for(let i=0;i<n;i++)for(const c of[-1,1]){const w=(i+(c>0?tour:1-tour))/n;L.push([q(w-0.055,c*r*0.9),q(w,c*(r+1.5)),q(w+0.055,c*r*0.9)])}if(l){const c=q(0.5,0);g.light(c[0],c[1],9*K,D.danger,0.95)}desTous(g,L,l?'#ffb3a4':'#dfe6ea')
g.fade([q(0,r),q(1,r),q(1,-r),q(0,-r)],o.A[0],o.A[3],Math.atan2(-ny,-nx))
for(let i=0;i<4;i++){const w=(i+tour)/4;g.blade(...q(Math.max(0,w-0.12),r),...q(w,-r),o.A[3],0.8*K,0.8*K)}g.fade(lumPlace(DTE_OCTO,b[0],b[1],r*0.95*K),o.A[1],o.A[3],0.8);g.poly(lumPlace(DTE_OCTO,b[0],b[1],0.9*K),o.A[0])}
if(R.loin(1,0)>=0){bras(-d);caisse();rouleau();bras(d)}else{rouleau();bras(-d);caisse();bras(d)}if(o.mal)dtePlaie(g,R,[-2.8,d*0.8,5])
dteFente(g,R,1.3,1.9,4.9,o.e)},// Planeur : une aile en delta, loin au-dessus de son ombre. C'est l'écart entre les deux qui dit « il vole ». Blessé, il lui manque un bout d'aile.
P(g,R,o){const l=o.e==='leve',z=o.dort?7:13.4+0.7*Math.sin(o.t*3),b=o.mal?0.5:1,r=0.1*o.m
const A=[[7.4,0],[1.6,-2.6],[-4,-10],[-6.2,-9.8],[-3.4,-1.4],[-3.4,1.4],[-3.4-2.8*b,9.8*b+0.2],[-3.4-0.6*b,10*b],[1.6,2.6]]
g.alpha(o.L.sa*0.9);g.poly(A.map(q=>{const p=R.P(q[0]*0.86,q[1]*0.86);return[p[0]+1.6*R.K,p[1]+0.4*R.K]}),D.ombre);g.alpha(1)
const V=A.map(q=>R.P(q[0],q[1],z+q[1]*r)),bas=V.map(q=>[q[0],q[1]+0.8*R.K])
g.poly(bas,o.M[3]);g.fade(V,desMix(o.M[0],o.M[4],0.3),o.M[1],1)
g.poly([A[8],A[7],A[6],A[5]].map(q=>R.P(q[0],q[1],z+q[1]*r)),desMix(o.M[1],o.M[3],0.45))
dteBloc3(g,R,[[6,0],[2,-1.5],[-4.4,-1.1],[-4.4,1.1],[2,1.5]],z,1.4,o.S)
const q=R.P(-5,0,z+0.6),q2=R.P(-8.6,0,z+0.6);g.blade(q[0],q[1],q2[0],q2[1],l?D.danger:D.flamme,1.6*R.K,0)
if(o.mal){const p=R.P(-2,5,z);g.shade(p[0]-1.6*R.K,p[1]-2*R.K,3.6*R.K,'#78848d',0.6);g.circle(p[0],p[1],0.8*R.K,D.flamme)}dteFente(g,R,2.4,1,z+1.5,o.e)},// Voleur : une benne plus grosse que lui et une grue à pince. La benne se remplit de ce qu'il a pris : cours-lui après.
C(g,R,o){const l=o.e==='leve',B=dteBoite(-6.4,0.2,3.3,0.8),roue=u=>{const p=R.P(u,(R.loin(0,1)>=0?1:-1)*2.9,1.3);return lumPlace(DTE_OCTO,p[0],p[1],1.55*R.K)}
lumOmbre(g,B.map(q=>R.P(...q)),8*R.K,o.L)
dteBloc3(g,R,dteBoite(-5.8,4.4,2.6,0.7),1,1.8,o.S)
desTous(g,[roue(-4.4),roue(-0.8),roue(2.8)],o.S[3]);desTous(g,[-4.4,-0.8,2.8].map(u=>{const p=R.P(u,(R.loin(0,1)>=0?1:-1)*2.9,1.3);return lumPlace(DTE_OCTO,p[0],p[1],0.6*R.K)}),'#6b6458')
const benne=()=>{dteBloc3(g,R,B,2.8,5,o.M)
dtePlat(g,R,dteBoite(-5.7,-0.5,2.6,0.6),7.8,'#040506','#191713')// Les flancs nervurés d'une benne : deux montants, du côté qu'on voit
const d=R.loin(0,1)>=0?1:-1;for(const u of[-4.6,-1.7]){const p=R.P(u,d*3.3,7.4),q=R.P(u,d*3.3,3);g.line(p[0],p[1],q[0],q[1],o.M[3],0.7*R.K)}if(o.sac)for(const[u,v,h]of[[-4.4,-0.7,0],[-1.9,0.5,0.3],[-3.2,0.2,1.5]])dteBloc3(g,R,dteBoite(u-1.5,u+1.5,1.2,0.5).map(q=>[q[0],q[1]+v]),7.4+h,1.3,o.A)}
const grue=()=>{const c=o.dort?[5,0,6]:[4,0,9.4],f=l?[8.6,0,2.6]:o.sac?[6.8,0,6.6]:[8,0,5.4+0.4*o.m]
dteTube(g,R,[2,0,2.6],c,1.7,1.3,o.M);dteTube(g,R,c,f,1.2,0.9,o.A)
const[x,y]=R.P(...f),K=R.K,w=l?2.3:1.3;g.path([[x-w*K,y+2.6*K],[x-w*1.15*K,y+0.7*K],[x,y],[x+w*1.15*K,y+0.7*K],[x+w*K,y+2.6*K]],o.A[0],0.8*K)}
if(R.loin(1,0)>=0){benne();grue()}else{grue();benne()}if(o.mal)dtePlaie(g,R,[-4,R.loin(0,1)>=0?3.2:-3.2,5])
dteFente(g,R,3.6,1.6,2.9,o.e)},// Blindé : une porte de coffre qui marche. Derrière, le moteur à nu, rouge : c'est là qu'on frappe. Bouclier tombé, il est rouge de partout.
V(g,R,o){const nu=o.e==='nu',dos=R.loin(-1,0)>0.3
lumOmbre(g,dteBoite(-5,nu?3:5.6,nu?4:5.6).map(q=>R.P(...q)),(nu?5:9)*R.K,o.L)
const porte=()=>{if(nu){dteBloc3(g,R,dteBoite(4.4,11,5,1.2),0,0.8,o.A);return}dteBloc3(g,R,[[3.6,-5.6],[5.4,-5.6],[5.4,5.6],[3.6,5.6]],0.3,10,o.A)
if(R.loin(1,0)>0.6){   // de face, on ne voit que l'acier : une meurtrière, quatre boulons, rien à frapper
const F=(v,h)=>R.P(5.4,v,h),b=[F(-4.4,8.6),F(4.4,8.6),F(4.4,2),F(-4.4,2)]
g.path([F(-3.6,5),F(3.6,5)],o.A[3],0.5*R.K);desTous(g,b.map(q=>lumPlace(DTE_OCTO,q[0],q[1],0.55*R.K)),o.A[3])
const p=F(-2.2,7.4),q=F(2.2,7.4);g.line(p[0],p[1],q[0],q[1],o.e==='leve'?'#b3170f':'#a34c10',1.9*R.K);g.line(p[0],p[1],q[0],q[1],o.e==='leve'?'#ffb3a4':'#ffdc94',1*R.K)}}
const corps=()=>{dteBloc3(g,R,dteBoite(-5,3,3.9,0.8),0,2.2,o.S)
dteBloc3(g,R,dteBoite(-4.6,2.8,3,0.9),2.2,3.4,o.M)
if(R.loin(1,0)>0.6&&!nu)return// Le moteur : une grille ardente, sur le dessus et, vu de dos, sur toute la face arrière
const Q=dos?[[-4.6,-2.5,1.2],[-4.6,2.5,1.2],[-4.6,2.5,5.4],[-2,2.5,5.6],[-2,-2.5,5.6],[-4.6,-2.5,5.4]]:[[-4.4,-2.4,5.6],[-0.8,-2.4,5.6],[-0.8,2.4,5.6],[-4.4,2.4,5.6]],P=Q.map(q=>R.P(...q)),c=P.reduce((m,q)=>[m[0]+q[0]/P.length,m[1]+q[1]/P.length],[0,0])
g.poly(P.map(q=>[c[0]+(q[0]-c[0])*1.22,c[1]+(q[1]-c[1])*1.22]),'#5c140a');g.fade(P,'#ffb27a','#d8260f',1.3)
desTous(g,[-1.2,0,1.2].map(v=>(dos?[[-4.6,v-0.22,1.2],[-4.6,v+0.22,1.2],[-4.6,v+0.22,5.4],[-4.6,v-0.22,5.4]]:[[-4.4,v-0.22,5.6],[-0.8,v-0.22,5.6],[-0.8,v+0.22,5.6],[-4.4,v+0.22,5.6]]).map(q=>R.P(...q))),'#1c0705')
g.light(c[0],c[1],(nu?9.5:7.5)*R.K,D.danger,0.85)}
if(R.loin(1,0)>=0){corps();porte()}else{porte();corps()}if(o.mal)dtePlaie(g,R,nu||dos?[0.8,-1.6,5.6]:[5.4,2.4,4])
if(nu||R.loin(1,0)<=0.6)dteFente(g,R,2,1.7,5.7,o.e==='nu'?'':o.e)},// Brouilleur : un pylône à trois plateaux sur un trépied. Arrêté, il se déploie et bat des ondes froides : ce sont elles qui éteignent les tourelles.
E(g,R,o){const b=o.e==='souffle',l=o.e==='leve',k=o.dort?0.55:b||l?1.12:0.9,w=b||l?6:4.2,m=o.m
lumOmbre(g,dteRond(3).map(q=>R.P(...q)),9*k*R.K,o.L)
dtePattes(g,R,[[[0,-1,2.4],[-2.6,-w*0.7,3.6],[-3.4+m,-w,0]],[[1,0,2.4],[w*0.8,0,3.4],[w+0.6-m,0.4,0]]],1.55,o.J)
dtePattes(g,R,[[[0,1,2.4],[-2.6,w*0.7,3.6],[-3.4-m,w,0]]],1.55,o.J)
dteBloc3(g,R,dteRond(4.1),1.2,3,o.M)
dteTube(g,R,[0,0,4],[0,0,4+9.6*k],2.2,1.2,o.A)
;[[4.4,2.6],[3.4,5.4],[2.4,8.2]].forEach(([r,h],i)=>{const P=lumPlace(DTE_OCTO,0,0,r*R.K).map(q=>[q[0],q[1]*0.42-(4.2+h*k)*R.K]),H=P.map(q=>[q[0],q[1]-0.7*R.K])
g.poly(lumEnveloppe(P.concat(H)),o.A[3]);g.fade(H,b?'#e6f7ff':o.A[0],b?'#4d8fb8':o.A[2],0.8)})
const p=R.P(0,0,4.4+9.6*k),v=o.dort?0:b?1:0.45
if(v){if(b)g.light(p[0],p[1],7*R.K,DTE_ONDE,0.9);g.circle(p[0],p[1],0.95*R.K,l?'#ff8a78':'#e2f6ff');dteOndes(g,p[0],p[1],(b?1.5:0.95)*R.K,o.t,l?D.danger:DTE_ONDE)}if(o.mal)dtePlaie(g,R,[1.2,1.4,4])
dteFente(g,R,3.4,1.7,3.2,o.e)},// Foreuse : une mèche d'acier plus longue que sa caisse. Sous terre, une crevasse qui avance, qu'on ne peut pas frapper ; elle sort, mèche en l'air.
F(g,R,o){const K=R.K
if(o.e==='sous'||o.e==='perce'){const T=[o.L.page,o.L.page2,desMix(o.L.page2,D.ombre,0.4),desMix(o.L.page3,D.ombre,0.4),desMix(o.L.page,o.L.clair,0.45)],p=o.e==='perce'
g.alpha(0.5);g.poly(desOvale(0,0.4*K,7.4*K,4*K,2),D.ombre);g.alpha(1)
const motte=(u,v,r,h,i)=>lumMasse(g,lumTache(u*K,v*K,r*K,r*0.62*K,6,i,0.5),h*K,T)
motte(-3.6,-2.2,2.4,1.6+0.3*o.m,3);motte(1.4,-2.8,2.6,2.2-0.3*o.m,9);motte(4.6,-0.6,2,1.4,14)
if(p){   // la mèche perce le sol à la verticale : une autre machine, plus haute que tout, et rouge à la base
g.light(0,-1*K,8*K,D.danger,0.9)
g.fade([[-3,0.6],[0,-13],[3,0.6]].map(q=>[q[0]*K,q[1]*K]),'#e8eef2','#2c343b',0.3)
for(let i=0;i<4;i++){const w=((i+(o.t*3)%1)/4),y=0.6-13*w,e=3*(1-w);g.blade(-e*K,(y-0.6)*K,e*K,(y+1)*K,'#12171b',0.5*K,1*K)}}else desTous(g,[[[-6,0.4],[-1,-0.9],[0.4,0.2],[6,-0.6],[1,1.1],[-0.6,0.5]]].map(q=>lumPlace(q,0,0,K)),'#040506')
motte(-1.6,1.2,2.6,1.7+0.3*o.m,21);motte(3,2,2.1,1.3,27);motte(-5,0.9,1.7,1.1,33)
if(!p)g.shade(-3*K,-3*K,5*K,desMix(o.L.page,'#ffffff',0.15),0.35)
return}const l=o.e==='leve',zb=l?4.6:2.9,bout=[10.4,0,l?6:1.5]
lumOmbre(g,dteBoite(-6,4,3.6).map(q=>R.P(...q)),4.6*K,o.L)
const caisse=()=>{dteBloc3(g,R,dteBoite(-6,2,3.8,0.8),0,2,o.S);dteBloc3(g,R,dteBoite(-5.4,1.8,2.8,1),2,3,o.M)
dteBloc3(g,R,dteRond(1.2,-3.4,0),5,1.6,o.S)}
const meche=()=>{const A=R.P(2,0,zb),B=R.P(...bout),d=Math.hypot(B[0]-A[0],B[1]-A[1])||1,nx=-(B[1]-A[1])/d*3*K,ny=(B[0]-A[0])/d*3*K,q=(w,e)=>[A[0]+(B[0]-A[0])*w+nx*e*(1-w),A[1]+(B[1]-A[1])*w+ny*e*(1-w)]
const haut=ny>0?-1:1
g.poly([q(-0.14,0.8),q(-0.14,-0.8),q(0,-1.12),q(0,1.12)],'#101418')
g.fade([q(0,1),B,q(0,-1)],haut<0?'#eaf0f3':'#333c43',haut<0?'#333c43':'#eaf0f3',Math.atan2(ny,nx)+Math.PI)
for(let i=0;i<4;i++){const w=(i+(o.arret?0:o.t*2%1))/4,a=q(w,1),b=q(Math.min(1,w+0.16),-1);g.blade(a[0],a[1],b[0],b[1],'#12171b',1*K*(1-w*0.6),0.6*K*(1-w*0.6))}}
if(R.loin(1,0)>=0){caisse();meche()}else{meche();caisse()}if(o.mal)dtePlaie(g,R,[-3,1.4,5])
dteFente(g,R,1.2,1.7,5,o.e)},// Lanceur : un trépied et un long bras à contrepoids. Bras couché en arrière, l'obus rougit : il va tirer. Bras jeté en avant, vide : c'est parti.
O(g,R,o){const l=o.e==='leve',j=o.e==='jette',a=l?2.75:j?0.5:o.dort?0.1:2.25,z=o.dort?5:7,c=Math.cos(a),s=Math.sin(a),H=(r,v=0)=>[c*r,v,z+s*r],m=o.m*0.8
lumOmbre(g,dteRond(3.2).map(q=>R.P(...q)),7*R.K,o.L)
dtePattes(g,R,[[[0,-1,2.6],[-2,-4,3.2],[-3+m,-5.8,0]],[[1,0,2.6],[4.6,0,3.2],[6.6-m,0,0]]],1.6,o.J)
dteBloc3(g,R,dteRond(4),1,2.8,o.M)
dtePattes(g,R,[[[0,1,2.6],[-2,4,3.2],[-3-m,5.8,0]]],1.6,o.J)
dteTube(g,R,[0,-2.1,3.4],[0,-0.6,z],2,1.5,o.M)
const cp=R.P(...H(-3));lumMasse(g,lumPave(cp[0],cp[1]+1.4*R.K,4*R.K,2.4*R.K,0.7*R.K),3*R.K,o.S)
dteTube(g,R,H(-3),H(8.6),3.1,2,o.A)
dteTube(g,R,[0,2.1,3.4],[0,0.6,z],2,1.5,o.M)
const b=R.P(...H(9)),K=R.K
g.path([R.P(...H(8.2,-1.7)),R.P(...H(9.8,-1.5)),R.P(...H(9.8,1.5)),R.P(...H(8.2,1.7))],o.A[1],0.8*K)
if(!j&&!o.dort){if(l)g.light(b[0],b[1],8*K,D.danger,0.95)
g.fade(lumPlace(DTE_OCTO,b[0],b[1]-0.8*K,2.4*K),l?'#ffd08a':'#8d8579',l?'#d2321a':'#14110f',0.9)}if(j)g.shade(b[0],b[1],4*K,'#78848d',0.5)
if(o.mal)dtePlaie(g,R,[1.4,1.2,3.6])
dteFente(g,R,3.4,1.8,2.8,o.e==='jette'?'':o.e)},}// Des ondes qui partent des deux côtés d'un mât : il brouille, ou une tourelle est brouillée. Froides : ce n'est ni un danger pour les gens, ni à nous.
function dteOndes(g,x,y,k,t,teinte=DTE_ONDE){for(let i=0;i<2;i++){const w=(t*0.9+i*0.5)%1,r=(2+3*w)*k,e=0.75*k*(1-0.5*w)
g.alpha(1-w*0.75)
for(const d of[0,Math.PI])g.path([-0.62,-0.3,0,0.3,0.62].map(q=>[x+Math.cos(d+q)*r,y+Math.sin(d+q)*r]),teinte,e)}g.alpha(1)}// Le même montage sert à la partie, à l'aide et aux images d'options : (x, y) est le point où il pose les pieds, u la taille d'une case.
// o : { g, etat, mal, sens: [dx, dy], pas (sa marche), sac, lum (la lumière du lieu), sombre (sans lum : une image de nuit) }
function dtePli(g,x,y,u,o){const e=o.etat==='attend'||o.etat==='dort'?'dort':o.etat||'',arret=!!e&&e!=='marche'&&e!=='nu'&&e!=='sous',t=o.pas||0
const L=o.lum||(o.sombre?LUM_NUIT:LUM_JOUR),m=arret?0:Math.sin(t*7),sens=o.sens||[1,0]
g.push();g.translate(x,y-(arret||o.g==='P'?0:Math.abs(m)*0.035*u))
DTE_FAIT[o.g](g,dteRepere(u/10,dteAngle(sens)),{e,dort:e==='dort',arret,m,t,L,M:dteTole(L),J:dteOs(L),A:lumMat(L,'acier'),S:lumMat(L,'sombre'),mal:o.mal,sac:o.sac})
g.pop()}// La vie d'un automate : une barre rouge, la nôtre est verte. Elle ne paraît qu'au premier coup reçu ; un boss la montre toujours.
// Ce qu'il a perdu reste en rouge sourd, sans cadre. Elles se dessinent ensemble, après les corps (dteReste) : chacune monte d'un cran tant qu'elle en
// toucherait une autre, et l'on compte ceux qui se serrent.
const DTE_BARRE={l:9,h:1.7,pas:2.3}
function dteVies(g,s){const u=dteU(s)*dteGrand(s)/10,haut=desCadre(s).y+3,P=[],B=DTE_BARRE
for(const t of s.te.filter(q=>DTE_FAIT[q.g]&&q.pv<q.max&&q.pv>0&&q.etat!=='sous'&&dteVu(s,q)).sort((m,n)=>n.y-m.y||n.n-m.n)){const[x,y]=dteOu(s,t),q=[x,Math.max(haut,y-DTE_HAUT[t.g]*u),t.pv/t.max]
for(let i=0;i<P.length;i++)if(Math.abs(P[i][0]-q[0])<B.l+0.6&&Math.abs(P[i][1]-q[1])<B.pas-0.01){if(P[i][1]-B.pas>haut)q[1]=P[i][1]-B.pas;else q[0]=P[i][0]+B.l+0.7;i=-1;if(P.length>40)break}P.push(q)}g.alpha(0.62);desTous(g,P.map(q=>lumPave(q[0],q[1],B.l,B.h)),'#6e1a1c');g.alpha(1)
desTous(g,P.map(q=>{const w=Math.max(1.2,B.l*Math.min(1,q[2]));return lumPave(q[0]-(B.l-w)/2,q[1],w,B.h)}),'#ff5a4c')}const DTE_HAUT={T:11.6,R:9.6,P:19,C:14.6,V:14.6,E:18,F:12.6,O:17.6}// NOTE 2026-12-29 (D-618) : 0,65 fois leur taille d'avant ; aussi gros que la route, ils la bouchaient et l'on ne voyait plus où ils allaient.
const dteGrand=s=>0.65*Math.max(1,Math.min(1.22,13/dteU(s)))// La nuit des balises : ce que les tourelles ne voient pas ne se voit pas. La règle est au module 55, on ne la recopie pas.
const dteVu=(s,t)=>typeof trnVoit!=='function'||trnVoit(s,t.x,t.y)// Où se dessinent ses pieds. À plusieurs sur une case, ils s'écartent en éventail, d'un tiers de case, dans un ordre fixe : on lit combien ils sont. Sans
// seuil, pour qu'aucun ne saute quand un autre le rejoint ; la règle, elle, garde leur vraie place.
function dteOu(s,t){let X=0,Y=0
for(const o of s.te){if(o===t||!DTE_FAIT[o.g])continue
const dx=t.x-o.x,dy=t.y-o.y,d=Math.hypot(dx,dy)
if(d>0.85)continue
const c=t.n>o.n?1:-1,b=(Math.max(t.n,o.n)*2.4)%DTE_TAU,x=dx+0.3*c*Math.cos(b),y=dy+0.3*c*Math.sin(b),l=Math.hypot(x,y)||1,k=0.48*Math.min(1,(0.85-d)/0.5)
X+=x/l*k;Y+=y/l*k*0.8}const l=Math.max(1,Math.hypot(X,Y)/0.68),v=dteU(s)
return[px(s,t.x+X/l),py(s,t.y+Y/l)+v*0.3]}function dzTerne(g,s,a,t){if(!dteVu(s,t))return
const v=dteU(s),u=v*dteGrand(s),[x,y]=dteOu(s,t),e=t.etat||''// Le rond du Brouilleur, à la vraie portée de la règle : on voit quelles tourelles il éteint, et jusqu'où il faut aller le chercher
if(t.g==='E'&&t.etat==='souffle')for(let i=0;i<2;i++){const w=(s.pas/70+i*0.5)%1;g.alpha(0.55*(1-w));g.path(desOvale(px(s,t.x),py(s,t.y),TRN_SOMME.r*v*w,TRN_SOMME.r*v*w,2),DTE_ONDE,0.9,true);g.alpha(1)}// Chacun a sa tache d'ombre, nette, sous ses seuls pieds : dans une vague serrée, on compte les ombres. Une lueur d'ambre au sol les noyait toutes en
// une flaque beige ; elle ne reste que discrète, quand ils sont peu. Rouge et franche, il va frapper. Arrêté, il est éteint, il n'en a pas.
if(e!=='sous'&&e!=='perce'&&t.g!=='P'){g.alpha(0.55);g.poly(desOvale(x,y-0.03*u,0.5*u,0.3*u,2),D.ombre);g.alpha(1)}if(e==='leve'||e==='perce')lumLueur(g,x,y+0.04*u,1.15*u,D.danger,1)
else if(e!=='dort'&&e!=='attend'&&e!=='sous'&&s.te.length<=10)lumLueur(g,x,y+0.04*u,u,D.ambre,0.35)
dtePli(g,x,y,u,{g:t.g,etat:e,mal:t.pv<=t.max/2,sens:dteSens(s,t),pas:s.pas/60+t.n*0.37,sac:t.sac,lum:DTE_LUMS[dteLieu(s)]})}// ---------- Les boss : quatre machines lourdes, et une seule chose à comprendre sur chacune (préfixe dtb) ----------
// Repère : pied en (0, 0), une case = 10, il regarde vers la droite ; M retourne les points quand il va à gauche, jamais la lumière.
// Une seule règle pour les quatre : ce qui rougeoie se frappe, ce qui est fermé en acier clair ne craint rien. L'ambre dit qu'il marche,
// le rouge à sa fente qu'il va frapper, et plus rien d'allumé qu'il s'est arrêté.
// q : { etat, m (sa marche, -1 à 1), t (temps, en s), an (l'annonce, de 0 à 1), L (l'heure), S, R, A, N (ses matières), eteint, mal }
const DTB_AMBRE=lumTons(D.ambre),DTB_ROUGE=lumTons(D.danger)// Le fortin commun en petit, aux proportions de dzCoeur (82) : dalle basse à pans coupés, halle, tour à gauche, grande vitre ambre, mât à voyant. C'est ce
// que le Colosse vient prendre et là où il ira : on doit y reconnaître celui du terrain. (x, y) : son milieu ; r : sa demi-largeur.
const DTE_FORTIN=[[-1,0.8],[-1,0.36],[-0.92,0.28],[-0.92,-0.86],[-0.76,-1.02],[-0.42,-1.02],[-0.26,-0.86],[-0.26,-0.42],[0.8,-0.42],[0.94,-0.26],[0.94,0.28],[1,0.36],[1,0.8]]
const DTE_VITRE=[[-0.04,-0.2],[0.76,-0.2],[0.76,0.24],[-0.04,0.24]],DTE_BAIE=[[-0.8,-0.68],[-0.38,-0.68],[-0.38,-0.46],[-0.8,-0.46]]
const dteFortin=(x,y,r,P=DTE_FORTIN)=>lumPlace(P,x,y,r)// Sa place vide : le contour ambre du même fortin, le mât, et ses deux vitres en plein, comme une découpe. e : l'épaisseur du trait.
function dteFortinVide(g,x,y,r,e,teinte=D.ambre){g.path(dteFortin(x,y,r),teinte,e,true);desTous(g,[dteFortin(x,y,r,DTE_VITRE),dteFortin(x,y,r,DTE_BAIE)],teinte)
g.blade(x+0.66*r,y-0.42*r,x+0.66*r,y-1.06*r,teinte,e,e*0.7)}// Le même, plein et allumé. Dix formes et deux lumières.
function dteFortinPlein(g,x,y,r,S){const p=(P)=>dteFortin(x,y,r,P)
g.light(x,y,r*2.4,D.ambre,0.55)
g.fade(p([[-0.6,-0.26],[-0.44,-0.42],[0.8,-0.42],[0.94,-0.26],[0.94,0.5],[-0.6,0.5]]),S[0],S[2],0.6)
g.fade(p([[-0.26,-0.4],[0.78,-0.4],[0.9,-0.28],[-0.26,-0.28]]),'#ffd48a',D.ambre,0.4)
g.fade(p([[-0.92,-0.86],[-0.76,-1.02],[-0.42,-1.02],[-0.26,-0.86],[-0.26,0.5],[-0.92,0.5]]),S[0],S[3],0.3)
g.fade(p([[-0.84,-0.85],[-0.73,-0.96],[-0.45,-0.96],[-0.34,-0.85],[-0.34,-0.76],[-0.84,-0.76]]),'#ffd48a',D.ambre,0.6)
g.fade(p([[-1,0.36],[-0.92,0.28],[0.94,0.28],[1,0.36],[1,0.8],[-1,0.8]]),S[1],S[3],1.2)
desTous(g,[p(DTE_BAIE)],D.lueur)
g.fade(p(DTE_VITRE),'#ffe2a6',D.flamme,1.2)
desTous(g,[0.1,0.36].map(a=>p([[a+0.16,-0.2],[a+0.28,-0.2],[a+0.12,0.24],[a,0.24]])),'#fff6e4')
g.blade(x+0.66*r,y-0.42*r,x+0.66*r,y-1.1*r,S[4],0.13*r,0.07*r);g.circle(x+0.66*r,y-1.14*r,0.13*r,D.lueur);g.light(x+0.36*r,y,r*0.8,D.lueur,0.25)}// Un volume debout, d'une seule face : il s'assombrit de la source vers la droite, un liseré sur ses arêtes au jour. Deux formes.
function dtbVolume(g,P,H,a=0.3){g.fade(P,H[0],H[3],a)
let s=0
const n=P.length,jour=[]
for(let i=0;i<n;i++){const p=P[i],r=P[(i+1)%n];s+=p[0]*r[1]-r[0]*p[1]}for(let i=0;i<n;i++){const p=P[i],r=P[(i+1)%n],d=Math.hypot(r[0]-p[0],r[1]-p[1])||1;jour.push(((r[1]-p[1])*-0.8+(r[0]-p[0])*0.6)/d*Math.sign(s)>0.35)}const i0=jour.findIndex((v,i)=>v&&!jour[(i+n-1)%n])
if(i0<0)return
const C=[P[i0]]
for(let i=i0;i<i0+n&&jour[i%n];i++)C.push(P[(i+1)%n])
g.path(C,H[4],0.42)}// Un train de chenilles vu de côté : sa masse, ses galets, ses patins qui défilent. (x, y) : le milieu de sa trace au sol. Cinq formes.
function dtbChenille(g,M,x,y,w,e,h,t,q){lumMasse(g,M(lumPave(x,y,w,e,e*0.42)),h,q.N)
const bas=y+e/2,n=Math.round(w/6),R=[],P=[]
for(let i=0;i<n;i++)R.push(M(lumPlace(lumRond(8,h*0.36),x-w/2+e*0.6+(w-e*1.2)*(i+0.5)/n,bas-h*0.44)))
for(let i=0;i<n*2;i++){const v=x-w/2+1.4+(w-3)*((i+((t*0.9)%1+1)%1)/(n*2));P.push(M([[v,bas-h+0.2],[v+0.8,bas-h+0.2],[v+0.8,bas-h-e*0.7],[v,bas-h-e*0.7]]))}desTous(g,P,q.N[3]);desTous(g,R,desMix(q.S[1],D.noir,0.25))}// Le voyant d'attitude, le même sur les quatre : ambre il avance, rouge et plus fort il frappe, éteint il s'est arrêté.
function dtbFente(g,M,x,y,l,e,q){const[a,b]=M([[x,y]])[0],v=q.etat==='leve'
if(q.eteint){g.rect(a-l/2,b-e/2,l,e,q.S[3]);return}g.light(a,b,l*1.4,v?D.danger:D.ambre,(v?0.6+0.4*q.an:0.55)*(0.5+0.5*q.L.lampe))
g.rect(a-l/2-e*0.35,b-e*0.85,l+e*0.7,e*1.7,v?'#b3170f':'#a34c10');g.rect(a-l/2,b-e/2,l,e,v?'#ffc4b8':'#ffe2a6')}// Entamé, il chauffe : une tôle arrachée, la braise dessous, la fumée qui monte. Une par boss, loin de la chose à frapper.
function dtbPlaie(g,M,x,y,r,q){const[a,b]=M([[x,y]])[0]
g.poly(lumTache(a,b,r*1.15,r*0.85,11,x*3+7,1),'#5c1c0a')
g.path([[-0.8,-0.3],[-0.3,0.1],[-0.1,-0.4],[0.3,0.2],[0.8,-0.05]].map(p=>[a+p[0]*r,b+p[1]*r]),D.flamme,r*0.34);g.path([[-0.5,-0.05],[-0.3,0.1],[-0.1,-0.4],[0.3,0.2]].map(p=>[a+p[0]*r,b+p[1]*r]),D.lueur,r*0.14)
g.light(a,b,r*1.9,D.flamme,0.55)
for(const d of[0,0.5]){const w=(q.t*0.3+d)%1;g.shade(a+r*w*2.4,b-r*w*4.4,r*(0.9+w*1.4),'#59636b',0.62*Math.min(1,w*5)*(1-w))}}// Le Porteur : un transport blindé à trois sas. Celui qui s'ouvre est une fournaise, c'est là qu'on frappe ; fermé, un volet froid ; mort, un trou
// noir et sa fumée. Ils se comptent d'un coup d'œil. Pour frapper, il se hisse sur ses vérins et se laisse retomber.
function dtbTertre(g,M,q,t){const l=q.an*3.6,h=9.4,B=P=>M(P.map(p=>[p[0],p[1]-l]))
lumOmbre(g,M(lumPave(0,-6,42,13,3)),15+l,q.L)
lumMasse(g,M(lumPave(-1,-12.4,38,4,1.6)),4,q.N)
dtbChenille(g,B,-1,-2.8,41,5.8,5.4,q.m===0?0:q.t*0.5,q)
if(l>0.1)for(const x of[-16,12]){dtePoutre(g,...M([[x,-5-l]])[0],...M([[x,-0.6]])[0],3.4,3,q.A);lumMasse(g,M(lumPave(x,0.4,7.4,3.2,0.8)),1.4,q.A)}// La caisse, son étrave en pente, et le bélier : il ne contourne rien, il passe au travers
lumMasse(g,B([[-21,-15.4],[-18.6,-16.6],[10,-16.6],[11,-5],[-19,-5],[-21,-7]]),h,q.R)
g.fade(B([[11,-14.6],[22,-6],[22,-2.4],[11,-4.6]]),q.R[2],q.R[3],0.6)
const pente=B([[9.8,-26],[20.6,-16],[22,-6],[11,-14.6]])
dtbVolume(g,pente,[q.R[0],0,0,q.R[1],q.R[4]],0.7)
desTous(g,[0.26,0.6].map(k=>B([[9.8+10.8*k,-26+10*k],[11.6+10.8*k,-24.4+10*k],[12.8+11*k,-13.2+8.6*k],[11+11*k,-14.6+8.6*k]])),q.R[3])
for(let i=2;i>=0;i--)g.fade(B([[20.8+0.7*(2-i),-6.6-i*4],[22+0.7*(2-i),-1.4-i*4],[27+0.3*(2-i),-2.4-i*3.8]]),q.A[0],q.A[3],1.2)
dtbVolume(g,B([[18.4,-17.4],[21.4,-16.6],[24,-5.4],[23.6,0.2],[20.6,-0.6],[20.8,-6]]),q.A,0.9)// Le pont : grille d'aération, échappements, la passerelle basse à l'arrière et son mât
desTous(g,[0,1,2,3].map(i=>B([[-1+i*1.7,-24.6],[0+i*1.7,-24.6],[0+i*1.7,-16.6],[-1+i*1.7,-16.6]])),D.noir)
for(const x of[7.4,10.4]){const[a,b]=B([[x,-20.4]])[0];dtePoutre(g,a,b,a,b-6.6,2.4,2.4,q.N);g.rect(a-1.2,b-7.2,2.4,1,q.etat==='leve'?D.flamme:D.ambre2)}lumMasse(g,B([[-19,-19.4],[-16,-23],[-6,-23],[-2.6,-20],[-3.4,-16.4],[-17.6,-16.4]].map(p=>[p[0],p[1]-0.6])),5,q.S)
lumMasse(g,B(lumPave(-14.6,-25.4,6,2.6,0.8)),2,q.S)
dtbFente(g,B,-9.4,-19.6,10.6,1.2,q)
const[mx,my]=B([[-6,-26]])[0]
g.blade(mx,my,mx,my-8,q.A[0],0.7,0.3)
if(!q.eteint)lumVoyant(g,mx,my-8,0.5,DTB_ROUGE,0.6)
if(!q.eteint)for(const[x,d]of[[7.4,0],[10.4,0.5]]){const w=(q.t*0.35+d)%1,[a,b]=B([[x,-28]])[0];g.shade(a+w*4,b-w*9,2.4+3.4*w,'#6b757d',0.55*Math.min(1,w*5)*(1-w))}if(q.mal)dtbPlaie(g,B,15.6,-13.6,2.6,q)// Une image fixe n'a pas d'état : son sas du milieu y est ouvert, puisque c'est lui qu'il faut reconnaître
const trous=t.trous||[8,8,8],ouvert=t.trous?t.ouvert:1
trous.forEach((pv,i)=>dtbSas(g,B,-14.6+i*10.3,-13.4,8.2,7.4,pv<=0?'mort':ouvert===i?'ouvert':'ferme',q,i))}// Un sas du Porteur : (x, y) le haut de sa porte. Trois états qui ne se ressemblent en rien, même de loin et sans la couleur.
function dtbSas(g,M,x,y,w,h,etat,q,i){const c=M([[x,y]])[0][0],b=M([[x,y]])[0][1],P=(e,f,k)=>lumPave(c,b+h/2+(f||0),w+e,h+e,k)
if(etat==='ouvert'){const bat=0.85+0.15*Math.sin(q.t*6)
g.poly(P(2.6,0,1.4),D.danger);g.poly(P(1,0,0.8),'#7c1408')
g.fade(P(0),'#fff0b8','#f04a10',1.57)
desTous(g,[-0.28,0.02,0.3].map(d=>[[c+d*w-0.5,b+h],[c+d*w-0.3,b+h*0.42],[c+d*w+0.9,b+h*0.42],[c+d*w+1.1,b+h]]),'#7c1c08')   // les râteliers, à contre-jour
g.fade([[c-w/2,b-1.4],[c+w/2,b-1.4],[c+w/2,b+1],[c-w/2,b+1]],q.A[1],q.A[3],1.57)   // le volet, relevé
g.light(c,b+h*0.55,11,D.flamme,0.8*bat);lumLueur(g,c+1,b+h+6,12,D.flamme,0.6*bat)
return}g.poly(P(2,0,1.2),q.R[3])
if(etat==='ferme'){g.fade(P(0),q.A[0],q.A[2],0.9)
desTous(g,[0.22,0.47,0.72].map(d=>[[c-w/2,b+h*d],[c+w/2,b+h*d],[c+w/2,b+h*d+0.9],[c-w/2,b+h*d+0.9]]),q.A[3])
return}g.fade([[c-w*0.5,b],[c-w*0.12,b],[c-w*0.3,b+h*0.5],[c-w*0.1,b+h*0.78],[c-w*0.5,b+h]],q.S[2],q.S[3],1.2)
g.path([[c+w*0.44,b+0.4],[c+w*0.18,b+h*0.4],[c+w*0.36,b+h*0.62],[c+w*0.1,b+h]],'#8a4a26',0.7)
const v=(q.t*0.28+i*0.4)%1
g.shade(c+v*3,b+h*0.3-v*12,3+3.5*v,'#59636b',0.75*Math.min(1,v*5)*(1-v))}// Les Jumeaux : un pylône par berge, penché vers l'autre, et l'arc qui les relie. Son réacteur se frappe tant qu'on le voit ; couvert, un bouclier d'acier
// clair le cache tout entier : inutile d'y taper, il faut changer de berge.
function dtbRives(g,M,q){const l=q.an,R=q.R,P=z=>M(z.map(p=>[p[0]+l*Math.max(0,-p[1]-8)*0.09,p[1]*(1+0.05*l)]))
lumOmbre(g,M(lumPave(1,-3,21,7,2)),15,q.L)
dtbChenille(g,M,0,-3,24,7,5,q.m===0?0:q.t*0.4,q)// Le contrepoids à l'arrière, puis le bras : une seule poutre massive qui se casse vers l'avant
lumMasse(g,M(lumPave(0,-7.6,19,5.4,1.6)),3.4,q.S);lumMasse(g,M(lumPave(-9,-8.4,7,4.6,1.2)),7.4,q.S)
dtbVolume(g,P([[-8.4,-7],[-8,-16],[-4,-24.2],[3.4,-30],[10.6,-31],[12.4,-27],[7.4,-22.4],[6,-15],[7,-7]]),R,0.25)
g.fade(P([[3,-7],[2.2,-14.6],[4.4,-21.4],[10,-27.4],[12.4,-27],[7.4,-22.4],[6,-15],[7,-7]]),R[2],R[3],0.4)
desTous(g,[[[-7.8,-18],[6,-18.6],[6,-17.4],[-8,-16.6]],[[-2.6,-25.8],[7,-20.6],[6.4,-19.4],[-3.6,-24.4]],[[4.4,-30.4],[9.4,-24.4],[8.4,-23.6],[2.8,-29.6]]].map(P),q.N[3])
dtePoutre(g,...P([[-10.4,-14]])[0],...P([[-5.4,-23.4]])[0],2.2,1.8,q.A)                       // le vérin qui le tient penché
// L'émetteur, un diapason d'acier : la charge monte entre ses deux branches avant qu'il balaie
const[ex,ey]=P([[17.8,-28.8]])[0]
dtbVolume(g,P([[9.4,-32.4],[12.4,-33],[14.4,-24.4],[11.2,-23.8]]),q.A,0.8)
g.fade(P([[12.6,-33.2],[21.4,-33.6],[21.8,-32],[13,-31.2]]),q.A[0],q.A[2],1.4);g.fade(P([[14,-26],[22.8,-26.4],[23.2,-24.8],[14.4,-24]]),q.A[0],q.A[3],1.4)
if(!q.eteint){g.light(ex,ey,5.5+7*l,l>0?D.danger:D.ambre,0.85)
for(const d of l>0?[-1,0,1]:[0])g.path([[14.6,-31.4],[15.6,-29.4],[14.9,-28.2],[16.3,-26.2]].map(p=>P([[p[0]+2.6+d*2.2,p[1]]])[0]),d?D.danger:D.lueur,0.55+0.35*l)}if(q.mal)dtbPlaie(g,P,-3.4,-20.4,2.1,q)
if(q.etat==='garde'){   // deux vantaux plus hauts et plus larges que lui, verrouillés : il n'y a plus rien à frapper
g.poly(M(lumPave(0,-10,6,20)),D.noir)
dtbVolume(g,M([[-12,-19.6],[-9.8,-22],[-0.6,-22],[-0.6,2],[-10.4,2],[-12,0.4]]),q.A,0.15)
dtbVolume(g,M([[0.6,-22],[9.8,-22],[12,-19.6],[12,0.4],[10.4,2],[0.6,2]]),q.A.map(c=>desMix(c,D.noir,0.14)),0.15)
desTous(g,[-17.6,-13.4,-4.6,-0.6].map(v=>M([[-11.5,v],[11.5,v],[11.5,v+1],[-11.5,v+1]])),q.A[3])
lumMasse(g,M(lumPave(0,-7.4,21,2.6,0.6)),1.6,q.S);desTous(g,[-8,0,8].map(v=>M(lumPave(v,-9,2.4,3.6,0.5))),q.A[4])
return}const[cx,cy]=P([[-0.8,-11.4]])[0],v=q.eteint?0.35:0.8+0.2*Math.sin(q.t*5)
g.poly(lumPlace(lumRond(8,5.2,LUM_TOUR/16),cx,cy),'#5c140a')
g.path(lumPlace(lumRond(8,4.5,LUM_TOUR/16),cx,cy),q.A[1],0.9,true)
g.fade(lumPlace(lumRond(8,3.5,LUM_TOUR/16),cx,cy),'#ffd98a','#d8300c',1.57)
desTous(g,[-1.9,0,1.9].map(d=>[[cx+d-0.45,cy-3.6],[cx+d+0.45,cy-3.6],[cx+d+0.45,cy+3.6],[cx+d-0.45,cy+3.6]]),'#3a0d06')
g.light(cx,cy,9,D.danger,0.85*v)}// L'arc entre les deux : le voir, c'est savoir qu'ils sont deux et qu'il faut se partager. Il rougit et grossit quand il va balayer.
function dtbArc(g,a,b,u,an,t,sens){const n=14,P=Array.from({length:n+1},(z,i)=>{const w=i/n,h=Math.sin(w*Math.PI);return[a[0]+(b[0]-a[0])*w+h*0.7*u*sens+h*0.14*u*Math.sin(t*13+i*2.4),a[1]+(b[1]-a[1])*w+h*0.14*u*Math.sin(t*17+i*1.7)]})
const c=an>0?D.danger:D.ambre
g.alpha(0.22+0.2*an);g.path(P,c,(0.7+0.5*an)*u);g.alpha(0.85);g.path(P,c,(0.2+0.16*an)*u);g.alpha(1);g.path(P,D.lueur,(0.07+0.06*an)*u)
for(const i of[3,7,11])g.light(P[i][0],P[i][1],(1.3+0.8*an)*u,c,0.45)}// Le Siphon : un tambour couché sur quatre pattes, une turbine au bout. En marche, son diaphragme est fermé ; il s'ouvre pour aspirer, et la lumière
// d'une balise brûle au fond. Rassasié, il cale : tout s'éteint, le diaphragme reste ouvert sur son cœur à vif. C'est là qu'on frappe.
function dtbSiphon(g,M,q){const dort=q.eteint,ouvre=q.etat==='aspire'||q.etat==='gobe',bas=dort?3.4:0,R=q.R,cx=3.4,cy=-16.6+bas,rx=10.4,ry=13.4
const E=(x,y,a,b,n=20)=>M(Array.from({length:n},(z,i)=>{const w=i/n*LUM_TOUR;return[x+Math.cos(w)*a,y+Math.sin(w)*b]}))
lumOmbre(g,M(lumPave(-1,-2.4,22,9,3)),19,q.L)// Quatre pattes de presse : une cuisse blindée, un vérin, un sabot
const patte=(x,d,y,m)=>{const z=y-m*1.2,k=-9.6+bas-m
dtePoutre(g,...M([[x+d*6.6,k+1]])[0],...M([[x+d*8.2,z-0.6]])[0],2.6,2,q.A)
dtbVolume(g,M([[x-d*1.6,k-2.4],[x+d*6,k-3],[x+d*9,k+0.4],[x+d*8.4,k+4],[x+d*5.4,k+3.6],[x-d*1.6,k+2.6]]),q.S,0.6)
lumMasse(g,M([[x+d*5.6,z-1],[x+d*10,z-1],[x+d*11.6,z+0.6],[x+d*11,z+1.4],[x+d*5,z+1.4]]),1.6,q.S)}
patte(-5,-1,-2.6,Math.max(0,q.m));patte(6,1,-2.6,Math.max(0,-q.m))// Le tambour, du fond vers la bouche
dtbVolume(g,lumEnveloppe(E(-7.4,cy-0.6,6.4,10.6).concat(E(cx-1,cy,rx,ry))),R,0.45)
g.path(M([[-6.6,cy-11],[-4.2,cy-5],[-3.6,cy],[-4.2,cy+5.4],[-6.4,cy+10.4]]),R[3],1.1)// Ce qu'il a bu : une jauge sur son flanc, vide quand il cale
const J=M([[-10.6,cy-5.6],[-8.2,cy-5.6],[-8.2,cy+5.6],[-10.6,cy+5.6]])
g.poly(J,q.S[3]);if(!dort){g.fade(M([[-10.2,cy-5.2],[-8.6,cy-5.2],[-8.6,cy+5.2],[-10.2,cy+5.2]]),D.lueur,D.ambre,1.57);g.light(...M([[-9.4,cy]])[0],6,D.ambre,0.45)}for(const x of[-5.4,-2.4])lumMasse(g,M(lumPave(x,cy-12.4,2.2,1.8,0.4)),5.4,q.S)       // deux cheminées
patte(-3.4,-1,0.6,Math.max(0,-q.m));patte(6.6,1,0.8,Math.max(0,q.m))// La bouche : couronne d'acier boulonnée, gorge noire
dtbVolume(g,E(cx,cy,rx+0.4,ry+0.4,16),q.A,0.6)
desTous(g,Array.from({length:12},(z,i)=>{const w=(i+0.5)/12*LUM_TOUR,a=cx+Math.cos(w)*(rx-0.7),b=cy+Math.sin(w)*(ry-0.8);return M([[a-0.5,b-0.5],[a+0.5,b-0.5],[a+0.5,b+0.5],[a-0.5,b+0.5]])}),q.A[3])// Des crocs vers la gorge : ce qui entre là ne ressort pas
const gx=rx-2,gy=ry-2.2,[ox,oy]=M([[cx,cy]])[0]
g.poly(E(cx,cy,gx,gy),D.noir)
const crocs=()=>desTous(g,Array.from({length:10},(z,i)=>{const w=(i+0.3)/10*LUM_TOUR,p=(v,k)=>[cx+Math.cos(v)*gx*k,cy+Math.sin(v)*gy*k];return M([p(w-0.13,1.03),p(w+0.13,1.03),p(w+0.06,0.74)])}),q.A[0])
const pale=(n,tour,de,a,vrille,teinte)=>desTous(g,Array.from({length:n},(z,i)=>{const w=i/n*LUM_TOUR+tour,p=(v,k)=>[cx+Math.cos(v)*gx*k,cy+Math.sin(v)*gy*k];return M([p(w,1),p(w+a*0.5,1),p(w+a,1),p(w+vrille+a*0.7,de),p(w+vrille,de)])}),teinte)
if(ouvre||dort){const tour=ouvre?q.t*(q.etat==='aspire'?7:4):0.3
if(dort)g.light(ox,oy,13,D.danger,0.9)
pale(9,tour,0.34,0.42,0.55,dort?q.S[2]:q.S[1]);pale(9,tour+0.06,0.5,0.12,0.42,dort?q.S[1]:q.A[0])
if(ouvre){g.light(ox,oy,12,D.ambre,1);g.fade(M(lumPave(cx,cy,4.2,6.4,1)),D.lueur,D.ambre,1.57);desTous(g,[M(lumPave(cx,cy-3.9,5,1.4,0.3)),M(lumPave(cx,cy+3.9,5,1.4,0.3))],q.N[1]);g.light(ox,oy,6,D.lueur,0.8)}else{const v=0.8+0.2*Math.sin(q.t*5);g.fade(M(lumPlace(lumRond(6,4.4),cx,cy)),'#ffe0a0','#d8300c',1.57);desTous(g,[-1.5,1.5].map(d=>M([[cx+d-0.4,cy-4],[cx+d+0.4,cy-4],[cx+d+0.4,cy+4],[cx+d-0.4,cy+4]])),'#3a0d06');g.light(ox,oy,10,D.danger,0.9*v)}}else{   // des lames d'acier qui se recouvrent ; elles s'écartent pendant l'annonce, et l'on voit la gorge s'ouvrir
const v=q.an*0.62
if(v>0)g.light(ox,oy,11,D.danger,0.7)
g.fade(E(cx,cy,gx,gy),q.S[0],q.S[3],0.6);pale(7,0.2+v,0.08,0.1,0.95,D.noir)
if(v>0){g.poly(M(lumPlace(lumRond(7,1),0,0).map(p=>[cx+p[0]*gx*v,cy+p[1]*gy*v])),D.noir);g.light(ox,oy,gx*v*1.5,D.danger,1)}else dtbFente(g,M,cx,cy,5.4,1.2,q)}crocs()
if(dort)for(const d of[0,0.5]){const w=(q.t*0.4+d)%1,[a,b]=M([[-4,cy-18]])[0];g.shade(a+w*4,b-w*10,2.6+4*w,'#aab6be',0.5*Math.min(1,w*5)*(1-w))}if(q.mal)dtbPlaie(g,M,-6.4,cy-8.4,2.3,q)}// Le Colosse : une machine de chantier haute comme trois fortins, plus large d'épaules que de pieds : de loin, on voit deux bras et une carrure, pas un
// bloc. Dans son ventre, une cage à la forme exacte de ce qu'il vient prendre : vide, le contour du fortin sur une fournaise, et c'est là qu'on frappe ;
// pleine, le fortin y brille et il s'en va. Le bras levé retombe là où le sol rougit.
function dtbColosse(g,M,q,t){const as=q.etat==='assis',leve=q.etat==='leve'&&!t.coeur,l=leve?q.an:0,y=as?7:-3-Math.abs(q.m)*0.6,m=q.m*2.8,R=q.R,H=P=>M(P.map(p=>[p[0],p[1]+y]))
if(!q.part)lumOmbre(g,M(lumPave(0,-2,24,8,2)),23,q.L)// Un membre : une poutre, de plus en plus lourde vers le bas ; une articulation à nu entre deux
const os=(A,B,a,b,T)=>{const d=Math.hypot(B[0]-A[0],B[1]-A[1])||1,nx=-(B[1]-A[1])/d,ny=(B[0]-A[0])/d;dtbVolume(g,M([[A[0]+nx*a,A[1]+ny*a],[B[0]+nx*b,B[1]+ny*b],[B[0]-nx*b,B[1]-ny*b],[A[0]-nx*a,A[1]-ny*a]]),T,0.3)}
const noeud=(p,r)=>{const[a,b]=M([p])[0];g.poly(lumPlace(lumRond(8,r),a,b),q.N[2]);g.poly(lumPlace(lumRond(6,r*0.42),a,b),q.A[1])}// Le bras qui frappe, un mouton de démolition : il monte pendant toute l'annonce, sa masse chauffe et s'éclaircit, il retombe là où le sol rougit.
// Il se redessine seul par-dessus les joueurs (dteVieBoss) : à ses pieds, ils le cachaient.
const bras=()=>{const k=l,ce=[22.4+3*k,-21+y*0.7-8*k],cm=[22.8+m*0.5-1.6*k,-10.6+y*0.5-28.4*k],sens=k>0.4?-1:1,vif=(c)=>desMix(c,D.lueur,0.4*k)
os([17,-32+y],ce,3.2,2.7,R);os(ce,cm,2.8,3.4,q.A.map(vif));noeud(ce,2.7)
dtbVolume(g,H([[5.6,-36],[7.6,-42.4],[16.6,-43],[23.2,-38.4],[24.2,-30],[16,-27.2],[8,-30]]),R,0.5)
dtbVolume(g,H([[9.4,-40.6],[16,-41],[20.8,-37.6],[21.4,-34.2],[9.8,-35.4]]),q.S,0.5)
const T=[[-5.4,0],[-4,-2],[4,-2],[5.4,0],[5.8,6.4],[4.6,7.6],[-4.6,7.6],[-5.8,6.4]].map(p=>[cm[0]+p[0],cm[1]+p[1]*sens]),[a,b]=M([[cm[0],cm[1]+5.6*sens]])[0]
if(k>0)g.light(a,b,9+9*k,D.danger,0.9)
dtbVolume(g,M(T),q.A.map(vif),0.5)
g.rect(a-5,b-1.1,10,2.2,k>0?D.danger:q.A[3])
if(k>0){g.rect(a-4,b-0.7,8,1.4,D.lueur);g.light(a,b,4+5*k,D.danger,0.8)}}
if(q.part){dtbFente(g,H,1,-33,7,1.7,q);bras();return}// Des jambes d'échassier, le genou en arrière : il ne tient debout que parce qu'il avance
const jambe=(hx,gx,gy,cx,cy,fx,fy)=>{os([hx,-13+y],[gx,gy],3,2.4,q.S);os([gx,gy],[cx,cy],2,1.7,q.A);noeud([gx,gy],2.3)
os([cx-0.4,cy-2],[fx,fy-1.6],1.8,2.8,R)
lumMasse(g,M([[fx-5,fy-1.8],[fx+4.6,fy-1.8],[fx+7.4,fy+0.2],[fx+6.6,fy+1.2],[fx-5,fy+1.2]]),1.8,q.S)}// Le fond d'abord : l'échappement, la pince, la jambe arrière
for(const x of[-13.4,-10.2]){const[a,b]=H([[x,-37]])[0];dtePoutre(g,a,b,a-1,b-8.4,2.3,2.3,q.S);if(!q.eteint){const w=(q.t*0.35+(x>-12?0.5:0))%1;g.shade(a+w*4,b-9-w*8,2.2+3*w,'#6b757d',0.55*Math.min(1,w*5)*(1-w))}}const pe=[-17,-31+y],pc=[-22.6,-20+y*0.7],pm=[-21-m*0.5,-10+y*0.5]
os(pe,pc,3,2.4,R);os(pc,pm,2.6,3.2,q.S);noeud(pc,2.5)
for(const d of[-1,1])dtbVolume(g,M([[pm[0]+d*1,pm[1]-1],[pm[0]+d*4.4,pm[1]+1.4],[pm[0]+d*4,pm[1]+5.4],[pm[0]+d*0.8,pm[1]+8.4],[pm[0]+d*1.8,pm[1]+4]]),q.A,0.5)
if(as){jambe(-5,-13,-7,-7,-4.6,-11,0.4);jambe(5,0.6,-5,9.6,-5.4,9.6,1)}else{jambe(-5,-11+m*0.5,-10.4,-7+m,-5.4,-9+m,-0.6-Math.max(0,q.m)*1.6);jambe(5,2-m*0.5,-10,8.4-m,-5.4,6.4-m,1-Math.max(0,-q.m)*1.6)}// Le bassin, la cage du ventre, puis les épaules, plus hautes que sa tête
dtbVolume(g,H([[-7,-15],[7.4,-15],[5,-9.8],[-4.6,-9.8]]),q.S,0.4)
dtbVolume(g,H([[-10.4,-30],[11,-30],[11.6,-21],[8.4,-13.4],[-8,-13.4],[-11,-21]]),R,0.25)
g.fade(H([[-7,-28],[7.4,-28],[8,-21],[6.4,-15],[-6,-15],[-7.6,-21]]),q.S[3],q.eteint?q.S[2]:'#6e160b',1.57)
const[vx,vy]=H([[0.2,-21]])[0],bat=1+0.05*Math.sin(q.t*5)
if(t.coeur){dteFortinPlein(g,vx,vy+0.5,6,q.A)}else{if(!q.eteint){g.fade(H([[-6,-27],[6.4,-27],[7,-21],[5.6,-16],[-5.2,-16],[-6.6,-21]]),'#ff8a3a','#a81c0a',1.57);g.light(vx,vy+1,14*bat,D.flamme,0.75)}g.fade(dteFortin(vx,vy+0.5,5.2),q.eteint?q.S[3]:'#4a0f08',q.eteint?q.S[2]:'#7d1c0a',1.57);dteFortinVide(g,vx,vy+0.5,5.2,0.55,q.eteint?D.ambre2:'#ffd48a')}// Quatre mâchoires qui tiennent la cage : écartées quand elle est vide, serrées sur ce qu'il a pris
const e=t.coeur?1.4:0
desTous(g,[[[-8.4,-26.6],[-5.2+e,-25],[-5.2+e,-23.4],[-9,-23]],[[8.8,-26.6],[5.6-e,-25],[5.6-e,-23.4],[9.4,-23]],[[-9,-20],[-5+e,-19],[-5+e,-17.4],[-8,-16.6]],[[9.4,-20],[5.4-e,-19],[5.4-e,-17.4],[8.4,-16.6]]].map(H),q.A[1])// La tête n'est qu'une fente au fond d'un col blindé, enfoncée entre deux plaques d'épaule
dtbVolume(g,H([[-8,-36],[-4,-38],[6,-38],[10,-36],[11.4,-29.4],[8.4,-27.4],[-8,-27.4],[-10.6,-29.4]]),q.S,0.6)
g.fade(H([[-4.4,-35.2],[7.8,-35.2],[6.6,-30.8],[-3,-30.8]]),q.S[3],q.S[2],1.57)
dtbFente(g,H,1,-33,7,1.7,q)
dtbVolume(g,H([[-23.8,-29.4],[-23,-38],[-16.8,-43.2],[-7.4,-42.8],[-4.8,-36.6],[-7.4,-29.8],[-13.4,-26.6]]),R,0.5)
dtbVolume(g,H([[-20.6,-35],[-20.2,-37.4],[-16,-41],[-8.8,-40.8],[-7.4,-37.2]]),q.S,0.5)
desTous(g,[-18.4,-15.8,-13.2].map(x=>H([[x,-33.6],[x+1.3,-33.8],[x+1.3,-29.8],[x,-29.8]])),q.S[3])
if(!q.eteint)g.light(...H([[-15,-38]])[0],9,'#a9cdec',0.3)
if(q.mal)dtbPlaie(g,H,-10.4,-33.4,2.6,q)
bras()}// lune est la clé du Siphon dans NIVEAUX, gobe celle de ses images
const DTE_BOSS={tertre:dtbTertre,rives:dtbRives,gobe:dtbSiphon,lune:dtbSiphon,creux:dtbColosse}// Sa hauteur, bras levé compris, et sa demi-largeur : sa barre de vie se pose au-dessus de tout ce qui bouge sur lui.
const DTB_HAUT={tertre:35,rives:34,gobe:35,lune:35,creux:51},DTB_LARGE={tertre:26,rives:20,gobe:14,lune:14,creux:26}// Le boss se reconnaît à sa clé ; à défaut, au chapitre du niveau.
const dteQuelBoss=(s,t)=>(DTE_BOSS[t.g]?t.g:['tertre','rives','gobe','creux'][Math.max(0,Math.min(3,Math.ceil(((s.av&&s.av.niveau)||6)/6)-1))])// (x, y) : ses pieds ; u : une case. o : { taille, f (1 ou -1), pas (secondes), lum, an (l'annonce, 0 à 1 ; levé tout à fait si elle manque) }
function dteBoss(g,x,y,u,nom,t,o={}){// NOTE 2026-12-29 : de la valeur du sol, le Colosse n'était qu'un bloc brun. Les quatre sont plus sombres que lui, et la seule clarté qui les cerne est
// celle du ciel, froide, sur les arêtes tournées vers la source : elle tranche sur la terre chaude comme sur la dalle.
const k=u/10*(o.taille||1),f=o.f||1,e=t.etat||'',L=o.lum||LUM_SOIR,arete='#b9d4ea',lame=(M,n,r)=>M.map((c,i)=>(i<4?desMix(c,D.noir,n):desMix(c,arete,r))),S=lame(lumMat(L,'sombre'),0.14,0.4),noir=c=>desMix(c,D.noir,0.5)
const q={etat:e,t:o.pas||0,m:e&&e!=='marche'?0:Math.sin((o.pas||0)*3),an:e==='leve'?(o.an===undefined?1:o.an):0,L,S,R:lame(lumMat(L,'rouille').map((c,i)=>desMix(c,S[i],0.42)),0.24,0.85),A:lame(lumMat(L,'acier'),0.1,0.5),N:S.map(noir),eteint:e==='dort'||e==='assis',mal:t.pv<=t.max/2,part:o.part}
g.push();g.translate(x,y);g.scale(k)
DTE_BOSS[nom](g,z=>(f>0?z:z.map(p=>[-p[0],p[1]])),q,t)
g.pop()}// Le Colosse tient le fortin et s'en va : la route qui lui reste, fléchée jusqu'au bord. C'est la seule défaite d'un coup, elle se voit venir.
function dteFuite(g,s,t){const B=(NIVEAUX[s.av.niveau]||{}).boss,u=dteU(s)
if(!B||!B.retour)return
const P=[[px(s,t.x),py(s,t.y)]].concat(B.retour.slice((t.i||0)+1).map(q=>[px(s,q[0]+0.5),py(s,q[1]+0.5)]))
if(P.length<2)return
g.alpha(0.5);g.path(P,D.danger,0.62*u);g.alpha(1)
const F=[]
for(let i=1;i<P.length;i++){const[x0,y0]=P[i-1],dx=P[i][0]-x0,dy=P[i][1]-y0,n=Math.min(10,Math.floor(Math.hypot(dx,dy)/(1.1*u))),b=Math.atan2(dy,dx)
for(let j=0;j<n;j++){const w=(j+s.pas/40%1)/n;F.push(lumTourne([[-0.2,-0.24],[-0.04,-0.24],[0.2,0],[-0.04,0.24],[-0.2,0.24],[0.04,0]].map(p=>[p[0]*u,p[1]*u]),x0+dx*w,y0+dy*w,b))}}desTous(g,F,D.lueur)}// Où il se dessine : [x, y de ses pieds, sa taille]. NOTE 2026-12-29 (2.16.0) : contre le bord du haut, sa tête passait sous le bandeau et l'on ne voyait
// ni ce que c'était ni son bras se lever. Il se tasse alors un peu (0,85 au plus), puis descend : c'est son ventre, et plus ses pieds, qui est à sa vraie
// place, celle où on le frappe. La règle n'en sait rien.
function dteBossOu(s,a,t){const u=dteU(s),H=DTB_HAUT[dteQuelBoss(s,t)]*u/10,haut=dgeCadre(a,s).y+8,y=py(s,t.y)+u*0.4,k=Math.max(1.12*0.85,Math.min(1.12,(y-haut)/H))
return[px(s,t.x),Math.max(y,Math.min(y+2.7*u,haut+H*k)),k]}// La vie du fortin, puis celle d'un boss : après les corps (80). Avec lui, elle passait derrière le bras de qui le frappe, et l'on ne savait pas si l'on gagnait. Au-dessus de
// lui ; s'il touche encore le bandeau, à côté, du côté où il reste de la place. Jamais sur son corps.
function dteVieOu(s,a,t){const F=dgeCadre(a,s),[x,y,k]=dteBossOu(s,a,t),nom=dteQuelBoss(s,t),v=dteU(s)/10*k,Y=y-DTB_HAUT[nom]*v-3.5,c=Y<F.y+4?(x>F.cx?-1:1)*(DTB_LARGE[nom]*v+19):0
return[Math.max(F.x+20,Math.min(F.x+F.w-20,x+c)),Math.max(F.y+4,Y)]}// Dix crans : on lit la part qui reste sans la mesurer. Les crans perdus restent, en rouge sourd.
// Quand le Colosse lève son bras, le bras et sa fente repassent devant ceux qui sont à ses pieds : c'est l'annonce, personne ne doit la cacher.
function dteVieBoss(g,s,a){dteFoyerVie(g,s,a)
for(const t of s.te)if(BOS[t.g]&&t.pv>0){if(t.etat==='leve'&&!t.coeur&&dteQuelBoss(s,t)==='creux')dteBossDe(g,s,a,t,'bras')// La fournaise du Colosse éclaire ceux qui sont venus la frapper : une lumière, posée après eux
if(dteQuelBoss(s,t)==='creux'&&!t.coeur&&t.etat!=='assis'&&t.etat!=='dort'){const[X,Y,K]=dteBossOu(s,a,t),v=dteU(s)/10*K;g.light(X,Y-20*v,24*v,D.flamme,0.3)}const[x,y]=dteVieOu(s,a,t),l=36,q=Math.max(0,Math.min(1,t.pv/t.max)),n=Math.max(1,Math.ceil(q*10)),C=i=>lumPave(x-l/2+(i+0.5)*l/10,y,l/10-0.6,2.8,0.4),T=Array.from({length:10},(z,i)=>i)
g.alpha(0.7);if(n<10)desTous(g,T.slice(n).map(C),'#7a1d1e')
g.alpha(1);desTous(g,T.slice(0,n).map(C),'#ff5a4c')}}// part : ce qu'on en dessine ; 'bras', le seul bras qui frappe et la fente
function dteBossDe(g,s,a,t,part){// stop compte à rebours pendant l'annonce ; le coup simple, lui, n'a pas de compte : le bras y est levé d'emblée
const[x,y,k]=dteBossOu(s,a,t),an=t.stop>0?Math.max(0.15,Math.min(1,1.15-t.stop/BOS_ANNONCE)):1
dteBoss(g,x,y,dteU(s),dteQuelBoss(s,t),t,{pas:s.pas/60,f:dteSens(s,t)[0]||1,taille:k,lum:DTE_LUMS[dteLieu(s)],an,part})}function dzBoss(g,s,a,t){if(t.coeur)dteFuite(g,s,t)
const u=dteU(s),pas=s.pas/60,v=dteSens(s,t)// Sa vraie place, celle de la règle, luit au sol : descendu, on sait encore où il est
lumLueur(g,px(s,t.x),py(s,t.y)+u*0.3,2.6*u,t.etat==='leve'?D.danger:D.flamme,t.etat==='dort'||t.etat==='assis'?0.15:t.etat==='leve'?0.7:0.4)
dteBossDe(g,s,a,t)
if(dteQuelBoss(s,t)!=='rives')return
const l=s.te.find(q=>q!==t&&q.g===t.g&&q.pv>0)// Posé par le second des deux dessinés, pour passer devant les deux pylônes
if(l&&(l.y<t.y||(l.y===t.y&&l.n<t.n))){const bout=(b)=>{const w=dteSens(s,b)[0]||1,[x,y,k]=dteBossOu(s,a,b);return[x+w*17.8*k*u/10,y-28.8*k*u/10]},levee=t.etat==='leve'||l.etat==='leve',st=Math.max(t.stop||0,l.stop||0)
dtbArc(g,bout(l),bout(t),u,levee?(st>0?Math.max(0.15,Math.min(1,1.15-st/BOS_ANNONCE)):1):0,pas,v[0]||1)}}// ---------- Fin des boss ----------
// ---------- Les quatre lieux : un sol, une heure et un obstacle propres à chacun ----------
// dzLieu couvre la page : en aventure, il tient lieu du décor de desSol. Une plaine de terre en fin de jour ; un delta et ses digues de béton au
// soleil couchant ; une ville éteinte, de nuit ; une crête au-dessus du vide, à l'heure bleue. On sait où l'on est avant de lire le titre.
// Les mécaniques se lisent dans s.av.meca et dans la donnée du niveau (52-niveaux.js), traduites en un seul endroit : dteVue.
// Facultatif, posé par 50-aventure : s.av.attendent [automates derrière chaque porte], s.av.bloc { x, y, n } (n porteurs ; null une fois posé).
// fond, tache, chemin, bord, clos, clos2, trou, trou2 : les teintes d'un lieu, lues aussi par les images d'options (88).
const DTE_LIEUX={verger:{fond:'#6b5442',tache:'#4f4038',chemin:'#3f3632',bord:'#c9a27a',clos:'#5f6a52',clos2:'#28302a',tapis:'#33291f',trou:'#14283a',trou2:'#0a1420'},gues:{fond:'#6d4f3c',tache:'#4a3a36',chemin:'#372e2e',bord:'#d29a72',clos:'#8b8e8c',clos2:'#3a3d40',tapis:'#2a2524',trou:'#2a4050',trou2:'#0c1722'},lanternes:{fond:'#2b3646',tache:'#1f2836',chemin:'#161d28',bord:'#8fa3b8',clos:'#525d69',clos2:'#1d232b',tapis:'#10151d',trou:'#14283a',trou2:'#0a1420'},vents:{fond:'#5b5563',tache:'#443f50',chemin:'#332f3d',bord:'#c0b4c4',clos:'#7d7486',clos2:'#2a2733',tapis:'#1c1a24',trou:'#15131d',trou2:'#07070c'},}
const DTE_CHAP=['verger','gues','lanternes','vents']
const dteLieu=s=>(DTE_LIEUX[s.lieu]?s.lieu:DTE_CHAP[Math.max(0,Math.min(3,Math.ceil(((s.av&&s.av.niveau)||1)/6)-1))])// Les cases d'une même lettre en aussi peu de rectangles que possible, trois cases de long au plus : [c, r, largeur, hauteur].
function dteBlocs(s,lettre,max=3){const pris=[],out=[],ok=(c,r)=>c<s.C&&r<s.R&&s.decor[r*s.C+c]===lettre&&!pris[r*s.C+c]
for(let r=0;r<s.R;r++)for(let c=0;c<s.C;c++){if(!ok(c,r))continue
let w=1,h=1,plein=true
for(let e=1;e<max&&ok(c+w,r);e++)w++
for(let e=1;e<max&&plein;e++){for(let i=0;i<w;i++)if(!ok(c+i,r+h))plein=false;if(plein)h++}for(let j=0;j<h;j++)for(let i=0;i<w;i++)pris[(r+j)*s.C+c+i]=true
out.push([c,r,w,h])}return out}// Un passage serré entre deux eaux, en long ou en large : un tablier d'acier. [c, r, longueur, vrai si couché]
function dtePonts(s){const eau=(c,r)=>c>=0&&r>=0&&c<s.C&&r<s.R&&s.decor[r*s.C+c]==='~',out=[]
for(const couche of[true,false])for(let i=0;i<(couche?s.R:s.C);i++)for(let j=0,n=0;j<=(couche?s.C:s.R);j++){const c=couche?j:i,r=couche?i:j,pont=c<s.C&&r<s.R&&!eau(c,r)&&(couche?eau(c,r-1)&&eau(c,r+1):eau(c-1,r)&&eau(c+1,r))
if(pont){n++;continue}if(n)out.push(couche?[c-n,r,n,true]:[c,r-n,n,false])
n=0}return out}// Une digue : des blocs de béton posés en désordre, jamais deux au même angle. Elle arrête la marche et les tirs.
function dteDigue(g,s,L){const u=dteU(s),M=lumMat(L,'beton')
desSocle(g,s,L)
for(const k of desCases(s,'#')){const x=px(s,k%s.C+0.5),y=py(s,Math.floor(k/s.C)+0.62),a=(dteRnd(k)-0.5)*0.7,h=(0.34+0.3*dteRnd(k+4))*u
lumMasse(g,lumTourne(lumPave(0,0,u*0.94,u*0.86,u*0.14),x,y,a),h,M,L)
if(dteRnd(k+9)>0.45)lumMasse(g,lumTourne(lumPave(0,0,u*0.6,u*0.42,u*0.1),x-u*0.1,y-h-u*0.02,a+0.7),u*0.26,M)
else{const q=lumTourne([[-0.3*u,0],[0.32*u,0.1*u]],x,y-h,a);g.line(q[0][0],q[0][1],q[1][0],q[1][1],M[3],0.5)}   // une fissure
}}// La ville éteinte : des toits plats, sombres et presque nus. Aucune fenêtre allumée : la seule lumière d'un lieu de nuit est celle des balises, et un
// toit clair ou chargé disputait l'œil aux joueurs.
function dteVille(g,s,L){const u=dteU(s),ton=k=>{const b=lumMat(L,'beton');return[0.52,0.5,0.45,0.3,0.4].map((v,i)=>desMix(b[i],'#0a0f16',v*k))},T=[ton(1),ton(1.25)]
desSocle(g,s,L)
for(const[c,r,w,h]of dteBlocs(s,'#')){const i=r*s.C+c,x=px(s,c+w/2),y=py(s,r+h/2),W=w*u-0.1*u,H=h*u-0.1*u,z=(0.5+0.35*dteRnd(i))*u,M=T[dteRnd(i+3)>0.5?1:0]
lumMasse(g,lumPave(x,y,W,H,0.12*u),z,M,L)
g.path(lumPave(x,y-z,W-0.26*u,H-0.26*u,0.08*u),M[3],0.35,true)// Un seul groupe d'aération par toit, un mât sur les plus grands
lumMasse(g,lumPave(x+(dteRnd(i+7)-0.5)*W*0.4,y-z+H*0.12,0.42*u,0.32*u,0.06*u),0.2*u,M)
if(w*h>2)g.blade(x-W*0.34,y-z-H*0.2,x-W*0.34,y-z-H*0.2-0.9*u,M[4],0.09*u,0.03*u)// La façade tournée vers nous : des baies noires, en un seul tracé
const n=Math.max(1,Math.round(w*2)),B=[]
for(let j=0;j<n;j++)B.push(lumPave(x-W/2+(j+0.5)/n*W,y+H/2-z*0.5,W/n*0.42,z*0.3))
desTous(g,B,'#05070a')}}// Le bord cassé d'un creux : une boucle de cases (desBoucles) reprise en segments droits inégaux. Rend des points [x, y, nx, ny] en cases, n tourné vers
// le fond. Au bord du terrain, le creux continue dehors : il n'y a pas de bord à cet endroit. j : jusqu'où il s'écarte de la grille, pas : sa maille.
function dteCasse(s,b,graine,j,pas){const P=[],n=b.length,dehors=(p)=>[p[0]<=0.01?-0.6:p[0]>=s.C-0.01?s.C+0.6:p[0],p[1]<=0.01?-DES_MARGE-0.3:p[1]>=s.R-0.01?s.R+0.6:p[1]]
const pose=(x,y,nx,ny,e,f)=>{const v=dehors([x,y]),a=v[0]===x&&v[1]===y;P.push([v[0]+(a?nx*e-ny*f:0),v[1]+(a?ny*e+nx*f:0),nx,ny])}
let total=0
for(let i=0;i<n;i++){const p=b[i],q=b[(i+1)%n];total+=Math.hypot(q[0]-p[0],q[1]-p[1])}const m=Math.max(pas,total/46)                                    // 64 points au plus par forme
for(let i=0;i<n;i++){const p=b[i],q=b[(i+1)%n],w=b[(i+n-1)%n],l=Math.hypot(q[0]-p[0],q[1]-p[1]),k=Math.max(1,Math.round(l/m)),nx=-p[3],ny=p[2]
pose(p[0],p[1],(nx-w[3])*0.8,(ny+w[2])*0.8,j*(0.2+0.7*dteRnd(graine+i*9)),0)
for(let c=1;c<k;c++){const z=(c+0.62*(dteRnd(graine+i*13+c*5)-0.5))/k;pose(p[0]+(q[0]-p[0])*z,p[1]+(q[1]-p[1])*z,nx,ny,j*(1.7*dteRnd(graine+i*31+c*7)-0.6),0)}}return P}// Le même bord, plus bas dans le creux : de h sous un bord haut, qu'on voit de face, de c sur les côtés. Le bord bas cache sa paroi.
const dteFond=(s,P,h,c,graine)=>P.map((p,i)=>{const k=0.7+0.45*dteRnd(graine+i*3);return[px(s,p[0]+p[2]*c*k),py(s,p[1]+(p[3]>0?p[3]*h*k:0))]})
const dteVers=(s,P)=>P.map((p)=>[px(s,p[0]),py(s,p[1])])// La lèvre qui regarde le soleil, à droite et en bas : un éclat de roche d'épaisseur inégale. L'autre bord reste dans l'ombre, sans trait.
function dteLevre(g,s,P,teinte,e,graine){const u=dteU(s),jour=P.map((p)=>p[2]<-0.1||p[3]<-0.1),n=P.length,F=[]
for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n]
if(!jour[i]||!jour[(i+1)%n])continue
const v=e*(0.15+1.1*dteRnd(graine+i)),w=e*(0.15+1.1*dteRnd(graine+i+1)),Q=(p,k)=>[px(s,p[0])-p[2]*k*u,py(s,p[1])-p[3]*k*u]
F.push([Q(a,0),Q(b,0),Q(b,w),Q(a,v)])}desTous(g,F,teinte)}// Le vide : la crête s'arrête net. Deux parois, l'une derrière l'autre : la première à nos pieds, au jour, la seconde plus bas, bleuie par l'air ; puis la
// brume, qui garde un peu de lumière au fond. Rien n'y tient debout.
// NOTE 2026-12-29 (D-615) : un ourlet clair d'épaisseur égale et des pans en dents de scie faisaient encore du papier déchiré ; puis un fond noir pur
// faisait un trou dans l'image, pas une profondeur. Plus loin veut dire plus froid, jamais plus noir ;
// mais un bleu franc y faisait un lac : la brume reste grise, et la paroi haute.
const DTE_BRUME='#5b6c94',DTE_FOND=['#0c101b','#161d2e']
function dteVide(g,s,L){const vide=[...desCases(s,'~'),...desCases(s,'#')]
if(!vide.length)return
const u=dteU(s),base=desMix(L.page2,L.clair,0.24),roc=(k)=>(k<0?desMix(base,L.clair,-k):desMix(base,DTE_FOND[0],k)),bleu=(k)=>desMix(desMix(base,'#2b3c58',0.62),DTE_FOND[0],k)
desBoucles(vide,s.C).forEach((b,i)=>{const P=dteCasse(s,b,11+i*40,0.17,0.56),F=(h,c)=>dteFond(s,P,h,c,i*7+h*90)
dteLevre(g,s,P,desMix(L.page,L.clair,0.45),0.13,i*17)// Première paroi : le jour rase celle de droite, celle de gauche est déjà dans l'ombre ; une strate la partage
g.fade(dteVers(s,P),roc(0.4),roc(-0.12),0.25);g.fade(F(0.3,0.06),roc(0.62),roc(0.2),0.3)// Une corniche prend un dernier filet de jour, puis la seconde paroi, dans le bleu, qui se perd dans l'air
g.fade(F(0.6,0.14),bleu(0),desMix(bleu(0),L.clair,0.2),0.4);g.fade(F(0.67,0.18),bleu(0.5),bleu(0.2),0.5)
g.fade(F(1,0.27),bleu(0.72),bleu(0.5),0.5);g.fade(F(1.24,0.34),DTE_FOND[0],DTE_FOND[1],1.3)})// La brume, au milieu du creux seulement : une case dont toutes les voisines sont vides. Elle ne déborde donc jamais sur la roche.
const creux=(c,r)=>c<0||c>=s.C||r<0||r>=s.R||s.decor[r*s.C+c]==='~'||s.decor[r*s.C+c]==='#'
const large=vide.filter((k)=>{const c=k%s.C,r=Math.floor(k/s.C);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)if(!creux(c+i,r+j))return false;return true})
for(const k of large)g.light(px(s,k%s.C+0.5+0.7*(dteRnd(k)-0.5)),py(s,Math.floor(k/s.C)+0.75+0.5*(dteRnd(k+9)-0.5)),(1.3+0.5*dteRnd(k+3))*u,DTE_BRUME,0.1+0.2*dteRnd(k+5))}// La rivière : une berge qui descend dans l'ombre, l'eau noire en contrebas, et le ciel qui s'y couche en traits parallèles. Aucun ourlet : on voit un
// creux, on n'y marche pas, et l'on tire par-dessus.
function dteEau(g,s,L){const eau=desCases(s,'~')
if(!eau.length)return
const u=dteU(s),t=(c)=>desMix(c,L.froid,L.kf*0.4)
desBoucles(eau,s.C).forEach((b,i)=>{const P=dteCasse(s,b,5+i*40,0.1,0.7),terre=desMix(L.page2,D.ombre,0.2)
dteLevre(g,s,P,desMix(L.page,L.clair,0.2),0.07,i*17)
g.fade(dteVers(s,P),desMix(terre,D.ombre,0.4),terre,0.3);g.fade(dteFond(s,P,0.16,0.06,i),desMix(terre,D.ombre,0.65),desMix(terre,D.ombre,0.3),0.3)
const E=dteFond(s,P,0.34,0.12,i+50),X=E.map(q=>q[0]),Y=E.map(q=>q[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y)
g.fade(E,t(desMix(D.eau[1],D.eau[2],0.55)),t(desMix(D.eau[0],D.eau[1],0.6)),1.2)// Le couchant s'y reflète d'un seul côté, celui de la source
g.push();g.translate(x0+(x1-x0)*0.4,(y0+y1)/2);g.scale(1,Math.min(1,(y1-y0)/Math.max(1,x1-x0)));g.light(0,0,(x1-x0)*0.55,desMix(D.eau[2],L.clair,0.35),0.4);g.pop()})
const V=[[],[]]
for(const k of eau)for(let i=0;i<2;i++){const x=px(s,k%s.C+0.24+0.5*dteRnd(k+i*50)),y=py(s,Math.floor(k/s.C)+0.42+0.34*i+0.12*dteRnd(k+7+i)),l=u*(0.12+0.24*dteRnd(k+13+i))
V[(k+i)%2].push([[x-l,y],[x,y-u*0.022],[x+l,y],[x,y+u*0.022]])}g.alpha(0.55);desTous(g,V[0],desMix(D.eau[3],L.clair,0.4));g.alpha(0.25);desTous(g,V[1],D.eau[3]);g.alpha(1)}// Le sol du lieu : il ne change qu'avec le niveau, la marée ou l'éboulement. Il se garde donc en calque.
function dteSol(g,s,portes){const nom=dteLieu(s),L=DTE_LUMS[nom],T=DTE_LIEUX[nom],u=dteU(s),[x0,y0,x1,y1]=desBord(s),haut=py(s,0)
lumSol(g,x0,y0,x1-x0,y1-y0,L,{u,graine:s.av.niveau*17})
const col=[],lig=[]
for(let c=1;c<s.C;c++){const x=px(s,c),b=c%2;col.push([x,b?haut:y1],[x,b?y1:haut])}for(let r=0;r<s.R;r++){const y=py(s,r),b=r%2;lig.push([b?x0:x1,y],[b?x1:x0,y])}g.alpha(0.1);g.path(col,L.trait,0.25);g.path(lig,L.trait,0.25);g.alpha(1)// Terre retournée : c'est là que la Foreuse sort
for(const q of(NIVEAUX[s.av.niveau]||{}).meuble||[]){const x=px(s,q[0]+0.5),y=py(s,q[1]+0.5);g.poly(lumTache(x,y,0.5*u,0.42*u,12,q[0]*7+q[1],0.4),L.page3);desTous(g,[0,1,2,3,4].map(i=>lumTache(x+(dteRnd(i+q[0])-0.5)*0.7*u,y+(dteRnd(i+q[1]+9)-0.5)*0.5*u,0.13*u,0.09*u,5,i*3+q[0],0.5)),desMix(L.page,L.clair,0.25))}// La route des automates : une piste damée, deux ornières, un bord net. On sait par où ils passent avant la première vague.
const B=(NIVEAUX[s.av.niveau]||{}).boss,routes=portes.map(p=>p.tracer).concat(B?[B.tracer,B.tracer2].filter(z=>z):[])
const R=routes.map(t=>t.map(q=>[px(s,q[0]+0.5),py(s,q[1]+0.5)]))
g.alpha(0.55);for(const t of R)g.path(t,T.bord,0.92*u)
g.alpha(1);for(const t of R)g.path(t,desMix(T.chemin,L.page2,0.25),0.84*u)
for(const t of R)g.path(t,desMix(T.chemin,L.page2,0.6),0.5*u)
for(const t of R)g.path(t,T.chemin,0.3*u)
if(nom==='vents')dteVide(g,s,L);else dteEau(g,s,L)
for(const[c,r,n,couche]of dtePonts(s)){const M=lumMat(L,'acier'),S=lumMat(L,'sombre'),P=(a,b)=>(couche?[px(s,c+a),py(s,r+b)]:[px(s,c+b),py(s,r+a)]),z=[]
g.alpha(0.6);g.poly([P(-0.1,0.2),P(n+0.1,0.2),P(n+0.1,1.12),P(-0.1,1.12)],'#000000');g.alpha(1)
g.fade([P(-0.22,0.06),P(n+0.22,0.06),P(n+0.22,0.94),P(-0.22,0.94)],S[0],S[1])
for(let i=0;i<=n*3&&z.length<62;i++)z.push(...(i%2?[P(i/3,0.9),P(i/3,0.1)]:[P(i/3,0.1),P(i/3,0.9)]))
g.path(z,S[3],0.045*u);for(const b of[0.07,0.93])g.path([P(-0.22,b),P(n+0.22,b)],b<0.5?M[4]:M[1],0.09*u)}if(!s.decor.includes('#'))return
if(nom==='verger')desBois(g,s,L);else if(nom==='gues')dteDigue(g,s,L);else if(nom==='lanternes')dteVille(g,s,L)}// Les chevrons, seulement sur les chemins de cette vague. NOTE 2026-12-28 (2.15.1) : peints une fois pour toutes sur tous les chemins, ceux d'une
// porte murée ou du boss allaient à contresens de ceux d'à côté, et personne ne savait par où les automates passent.
function dteChevrons(g,s,routes){const u=dteU(s),mis=[],F=[]
for(const t of routes){let reste=2.2
for(let i=0;i<t.length-1;i++){const[x,y]=t[i],[x2,y2]=t[i+1],d=Math.abs(x2-x)+Math.abs(y2-y),dx=Math.sign(x2-x),dy=Math.sign(y2-y)
for(;reste<d;reste+=2.4){const X=px(s,x+0.5+dx*reste),Y=py(s,y+0.5+dy*reste)
if(mis.some(m=>Math.hypot(m[0]-X,m[1]-Y)<1.6*u))continue   // deux routes confondues : une seule rangée de chevrons
mis.push([X,Y]);F.push([[-0.16,-0.26],[0,-0.26],[0.2,0],[0,0.26],[-0.16,0.26],[0.04,0]].map(q=>[X+(q[0]*dx-q[1]*dy)*u,Y+(q[0]*dy+q[1]*dx)*u]))}reste-=d}}g.alpha(0.8);desTous(g,F,desMix(DTE_LIEUX[dteLieu(s)].bord,D.danger,0.4));g.alpha(1)}// Deux chevrons allumés dans le sol, ceux de la route en plus grand : rouges, ils sortent par là ; ambre, c'est par là qu'on pousse. L'éclat passe de
// l'un à l'autre dans le sens de la marche, sans jamais s'éteindre (F14). (dx, dy) : ce sens.
function dteFleche(g,x,y,u,dx,dy,loin,t,teinte){g.light(x+dx*(loin+0.1)*u,y+dy*(loin+0.1)*u,0.95*u,teinte,0.6)
for(const i of[0,1]){const e=loin-0.24+i*0.52,k=0.5+0.5*Math.cos(t*4-i*1.6)
g.poly([[-0.26,-0.4],[0,-0.4],[0.32,0],[0,0.4],[-0.26,0.4],[0.06,0]].map(v=>[x+(dx*(v[0]+e)-dy*v[1])*u,y+(dy*(v[0]+e)+dx*v[1])*u]),desMix(teinte,D.lueur,0.15+0.45*k))}}// Une entrée : une bouche de tunnel en béton, rouge au fond, et une flèche qui en sort dans le sens du chemin. Fermée, un rideau d'acier et pas de flèche.
function dtePorte(g,s,p,nb,ouverte){const u=dteU(s),L=DTE_LUMS[dteLieu(s)],[c,r]=p.tracer[0],q=p.tracer[1]||[s.C/2,r],dx=Math.sign(q[0]-c),dy=dx?0:Math.sign(q[1]-r)||1,x=px(s,c+0.5),y=py(s,r+0.5),M=lumMat(L,'beton'),A=lumMat(L,'acier')
g.push();g.translate(x,y)
lumMasse(g,lumPave(0,0.12*u,1.72*u,0.86*u,0.2*u),0.98*u,M,L)
const B=lumPave(0,0.17*u,1.16*u,0.74*u,0.12*u)
if(!ouverte){g.fade(B,A[1],A[3]);for(const h of[-0.06,0.12,0.3])g.rect(-0.56*u,h*u,1.12*u,0.05*u,A[3])
g.pop();return}g.fade(B,'#4a0f0b','#a8241a');g.light(0,0.5*u,1.2*u,D.danger,0.6)
g.rect(-0.6*u,-0.66*u,1.2*u,0.09*u,'#ff8a78')// Ceux qui attendent derrière : la fente de leur capteur, l'une au-dessus de l'autre
for(let j=0;j<Math.min(2,nb);j++)g.rect(-0.3*u,(0.3-j*0.2)*u,0.6*u,0.07*u,'#ffcf7a')
g.pop()
dteFleche(g,x,y,u,dx,dy,1.3,s.pas/60,D.danger)}// ---------- Ce qui bouge dans un lieu : la forme dit l'état, jamais la couleur seule ----------
// Balise sur son mât : une colonne de verre dans une cage d'acier. Elle est sa propre jauge : pleine quand on vient de l'allumer, noire et vide éteinte.
function dteLampe(g,x,y,u,part,L=LUM_NUIT){const S=lumMat(L,'sombre'),A=lumMat(L,'acier'),h=1.1*part
g.push();g.translate(x,y)
lumMasse(g,lumTourne(lumRond(8,0.42*u,LUM_TOUR/16),0,0.26*u),0.2*u,S,L)
dtePoutre(g,0,0.1*u,0,-0.36*u,0.2*u,0.2*u,A)
g.fadeRect(-0.27*u,-1.5*u,0.54*u,1.18*u,'#2b343c','#161c22')
if(part>0){g.fadeRect(-0.21*u,(-0.36-h)*u,0.42*u,h*u,'#fff4dc',D.ambre);g.light(0,-0.9*u,1.5*u,D.ambre,0.45+0.5*part)}for(const e of[-0.24,0.24])g.rect((e-0.045)*u,-1.54*u,0.09*u,1.24*u,e<0?A[0]:A[2])
for(const e of[-0.72,-1.1])g.rect(-0.24*u,e*u,0.48*u,0.05*u,A[2])
g.fade(lumPave(0,-1.6*u,0.74*u,0.2*u,0.06*u),part>0?A[0]:S[0],part>0?A[2]:S[2])
g.pop()}// Le phare : une tour de béton cerclée d'acier, sa lanterne tournée vers le faisceau. Allumé fort quand quelqu'un le tient.
function dtePhare(g,x,y,u,a,tenu,L=LUM_NUIT){const M=lumMat(L,'beton'),S=lumMat(L,'sombre'),A=lumMat(L,'acier')
g.push();g.translate(x,y)
lumMasse(g,lumTourne(lumRond(8,0.8*u,LUM_TOUR/16),0,0.2*u),0.26*u,S,L)
g.fade([[-0.52,0.1],[-0.36,-1.7],[0.36,-1.7],[0.52,0.1],[0.2,0.22],[-0.2,0.22]].map(p=>[p[0]*u,p[1]*u]),M[0],M[3],0.15)
for(const[h,w]of[[-0.45,0.48],[-1.05,0.43]])g.fadeRect(-w*u,h*u,2*w*u,0.16*u,D.danger,'#5c1410',0)
lumMasse(g,lumTourne(lumRond(8,0.58*u,LUM_TOUR/16),0,-1.62*u),0.14*u,A)
g.rect(-0.36*u,-2.3*u,0.72*u,0.6*u,S[2])
g.fadeRect((-0.3+0.12*Math.cos(a))*u,-2.24*u,0.36*u,0.48*u,'#fffaf0',tenu?D.ambre:'#b06a1c');g.light(Math.cos(a)*0.2*u,-2*u,(tenu?2.2:1.3)*u,D.lueur,tenu?1:0.7)
lumMasse(g,lumTourne(lumRond(8,0.52*u,LUM_TOUR/16),0,-2.3*u),0.16*u,S)
g.pop()}// Le vent : une girouette d'acier, son ailette à la matière du lieu, un voyant ambre au contrepoids, pointée là où il pousse. NOTE 2026-12-29 : une manche
// rayée de rouge avait l'air d'un cône de chantier, et c'était l'objet le plus vif de l'écran. La poussière qui file dit déjà le sens.
function dteFanion(g,x,y,u,dx,dy,t,L=LUM_SOIR){const A=lumMat(L,'acier'),S=lumMat(L,'sombre'),h=1.15*u,a=Math.atan2(dy,dx)+0.09*Math.sin(t*4+x),c=Math.cos(a),s=Math.sin(a),Q=(f,e,z=0)=>[x+(c*f-s*e)*u,y-h+((s*f+c*e)*LUM_TASSE-z)*u],pied=lumTourne(lumRond(6,0.22*u),x,y)
lumOmbre(g,lumPave(x,y,0.09*u,0.09*u),h,L);lumMasse(g,pied,0.14*u,S)
for(const e of[-0.46,0.46])g.blade(x,y-h*0.72,x+e*u,y+0.1*u,A[2],0.035*u,0.035*u)   // les haubans
g.blade(x,y-0.1*u,x,y-h,A[1],0.11*u,0.07*u)
const[p,q]=[Q(-0.62,0),Q(0.5,0)]// L'ailette, debout sur la queue ; elle donne au vent, la pointe montre où il va
g.fade([Q(-0.78,0,0.26),Q(-0.42,0,0.17),Q(-0.3,0),Q(-0.42,0,-0.17),Q(-0.78,0,-0.26),Q(-0.66,0)],A[1],S[2],0.8)
g.blade(p[0],p[1],q[0],q[1],A[1],0.06*u,0.06*u)
g.poly([Q(0.44,-0.17),Q(0.82,0),Q(0.44,0.17),Q(0.52,0)],desMix(A[0],A[1],0.4));g.circle(x,y-h,0.075*u,D.ambre)}// Où se plantent les girouettes : sur la roche, au ras du bord, dans la case libre la plus proche de chaque coin ; jamais au-dessus du vide, ni sur une route.
function dteAuBord(s){const libre=(c,r)=>c>=0&&r>=0&&c<s.C&&r<s.R&&s.decor[r*s.C+c]==='.',N=NIVEAUX[s.av.niveau]||{},route={},out=[],portes=(N.portes||[]).map(p=>p.tracer[0]).concat(N.boss?[N.boss.tracer[0]]:[])
for(const T of(N.portes||[]).map((p,i)=>nivTracer(s,i)||p.tracer).concat(N.boss?[N.boss.tracer]:[]))for(let i=1;i<T.length;i++){const[c,r]=T[i-1],[c2,r2]=T[i],n=Math.max(Math.abs(c2-c),Math.abs(r2-r))
for(let j=0;j<=n;j++)route[Math.round(r+(r2-r)*j/n)*s.C+Math.round(c+(c2-c)*j/n)]=true}for(const[X,Y]of[[0,1],[s.C-1,1],[0,s.R-1],[s.C-1,s.R-1]]){let mieux=null,d=1e9
for(let r=1;r<s.R;r++)for(let c=0;c<s.C;c++){if(!libre(c,r)||route[r*s.C+c]||portes.some(p=>Math.abs(p[0]-c)<2.5&&Math.abs(p[1]-r)<2))continue
const v=[[-1,0],[1,0],[0,-1],[0,1]].filter(([i,j])=>c+i>=0&&c+i<s.C&&r+j>=0&&r+j<s.R&&!libre(c+i,r+j)),e=Math.hypot(c-X,r-Y)+(v.length?0:3)
if(e<d){d=e;const o=v[0]||[0,0];mieux=[c+0.5+o[0]*0.24,r+0.5+o[1]*0.2]}}if(mieux&&!out.some(q=>Math.hypot(q[0]-mieux[0],q[1]-mieux[1])<2))out.push(mieux)}return out}// Une plaque de pression et ses deux semelles : « monte ici ». Le même dessin partout où une place attend quelqu'un ; elle s'allume quand on y est.
function dtePas(g,x,y,u,pris){const P=lumTourne(lumRond(8,0.66*u,LUM_TOUR/16),x,y),I=lumTourne(lumRond(8,0.52*u,LUM_TOUR/16),x,y-0.05*u),c=pris?'#2a1a06':D.ambre
g.fade(P,'#59646d','#2a3239',0.9);g.fade(I,pris?'#ffe2a6':'#3b444c',pris?D.ambre:'#1a2026',0.9);g.path(I,D.ambre,pris?0.7:0.4,true)
if(pris)g.light(x,y,1.3*u,D.ambre,0.6)
desTous(g,[-1,1].flatMap(d=>{const X=x+d*0.16*u,Y=y-(d>0?0.12:0.02)*u;return[lumPave(X,Y-0.06*u,0.17*u,0.24*u,0.05*u),lumPave(X,Y+0.17*u,0.15*u,0.12*u,0.03*u)]}),c)}// Un panneau de vote : son image est la réponse, dessous le nombre de ceux qui s'y tiennent.
// image : 0, un pont coupé ; 2 ou 4, combien d'entrées les automates prendront.
function dteDrapeau(g,x,y,u,image,n){const P=z=>z.map(p=>[x+p[0]*u,y+p[1]*u])
dtePas(g,x,y+0.2*u,u,n>0)
dtePoutre(g,x-0.7*u,y+0.1*u,x-0.7*u,y-2.8*u,0.16*u,0.12*u)
g.fade(lumPave(x+0.18*u,y-1.95*u,1.9*u,1.5*u,0.2*u),'#2b3640','#10161c',1);g.path(lumPave(x+0.18*u,y-1.95*u,1.9*u,1.5*u,0.2*u),n>0?D.ambre:'#8b9aa5',0.5,true)
if(!image){   // un tablier rompu au milieu, au-dessus d'un filet d'eau
desTous(g,[P([[-0.62,-2.05],[-0.02,-2.05],[0.12,-1.84],[-0.1,-1.72],[-0.62,-1.78]]),P([[0.98,-2.05],[0.38,-2.05],[0.3,-1.8],[0.5,-1.7],[0.98,-1.78]])],'#d8e2e8')
g.path(P([[0.22,-2.5],[0.12,-2.24],[0.28,-2.1],[0.16,-1.86]]),D.danger,0.12*u);g.path(P([[-0.6,-1.42],[-0.3,-1.5],[0,-1.42],[0.3,-1.5],[0.6,-1.42],[0.9,-1.5]]),'#5fa8cf',0.09*u)}const T=[]
for(let i=0;i<image;i++){   // des bouches de tunnel, à compter
const X=0.18+(image>2?(i%2?0.42:-0.42):(i?0.44:-0.44)),Y=image>2?-2.04+Math.floor(i/2)*0.66:-1.5,h=image>2?0.5:0.86,w=image>2?0.28:0.33
T.push(P([[X-w,Y],[X-w,Y-h*0.7],[X-w*0.6,Y-h],[X+w*0.6,Y-h],[X+w,Y-h*0.7],[X+w,Y]]))}if(image)desTous(g,T,'#ff7a66')
if(n>0)dchNombre(g,x,y+0.95*u,n+(n>1?' VOTES':' VOTE'),D.lueur)}// Le gros bloc : un conteneur de cellules, lourd, et une flèche vers le fortin tant que personne ne le pousse. Poussé, il quitte le sol.
function dteBloc(g,x,y,u,n,vers,t,L=LUM_JOUR){const z=n>0?0.24*u:0,M=lumMat(L,'caisse'),S=lumMat(L,'sombre'),P=lumPave(0,0.2*u,1.7*u,0.98*u,0.16*u)
g.push();g.translate(x,y)
lumOmbre(g,P,0.9*u+z,L)
if(n>0)g.light(0,0.4*u,1.3*u,D.ambre,0.6)
g.translate(0,-z)
lumMasse(g,P,0.72*u,M)
for(const e of[-0.56,0.56])g.fade([[e-0.1,-0.98],[e+0.1,-0.98],[e+0.1,0.68],[e-0.1,0.68]].map(p=>[p[0]*u,p[1]*u]),S[0],S[3])
g.rect(-0.42*u,0.1*u,0.84*u,0.46*u,'#5a3a14')
for(const e of[-0.27,0,0.27])g.fadeRect((e-0.1)*u,0.16*u,0.2*u,0.34*u,'#fff1d6',D.ambre)
g.light(0,0.34*u,1*u,D.ambre,0.7)
g.pop()
dzEtoile(g,x,y-0.55*u-z,u*0.95)
if(vers){const d=Math.max(0.01,Math.hypot(vers[0]-x,vers[1]-y))
dteFleche(g,x,y,u,(vers[0]-x)/d,(vers[1]-y)/d,1.5,t,D.ambre)}}function dteMeca(g,s,v){const u=dteU(s),t=s.pas/60,X=k=>px(s,k%s.C+0.5),Y=k=>py(s,Math.floor(k/s.C)+0.5),x0=px(s,0),x1=px(s,s.C),y0=py(s,0),y1=py(s,s.R)
for(const l of v.lampes||[])if(l.t>0){   // la lumière au sol montre jusqu'où l'on voit, donc jusqu'où l'on tire : son bord est tracé
const r=(l.r||4)*u,q=l.t/(l.max||1200),bat=q<0.2?0.1*Math.sin(t*9):0
g.light(X(l.k),Y(l.k),r*1.1,'#ffd08a',0.4+bat)
g.alpha(0.3);g.path(desOvale(X(l.k),Y(l.k),r,r,2).map(p=>[Math.max(x0,Math.min(x1,p[0])),Math.max(y0,Math.min(y1,p[1]))]),D.ambre,0.4,true);g.alpha(1)}if(v.phare){const p=v.phare,x=X(p.k),y=Y(p.k),r=p.r*u
for(const w of[NIV_FAISCEAU*0.94,NIV_FAISCEAU*0.5]){g.alpha(0.13);g.pie(x,y,r,p.a-w,p.a+w,D.lueur)}g.alpha(0.55);for(const w of[-NIV_FAISCEAU,NIV_FAISCEAU])g.blade(x,y,x+Math.cos(p.a+w)*r,y+Math.sin(p.a+w)*r,D.lueur,0.7,0.2);g.alpha(1)
lumPhare(g,x,y,p.a,r,p.tenu?0.7:0.4)}// Ce qui va changer, montré une vague à l'avance : des rides là où l'eau monte, du sable là où elle se retire, une fissure là où le sol tombe
const ch=v.change||[],sec=[],eau=[],vide=[],rides=[],fentes=[],T=DTE_LIEUX[dteLieu(s)]
for(let i=0;i<ch.length&&i<40;i++){const x=X(ch[i]),y=Y(ch[i]),q=0.47*u,c=lumPave(x,y,2*q,2*q,0.1*u),z=d=>[[-0.34,d],[-0.12,d-0.05],[0.34,d],[0.12,d+0.05]].map(p=>[x+p[0]*u,y+p[1]*u])
if(v.pans){vide.push(c);fentes.push([[-0.44,-0.34],[-0.1,-0.06],[0.04,-0.22],[0.44,0.3],[0.08,-0.02],[-0.08,0.12]].map(p=>[x+p[0]*u,y+p[1]*u]))}else if(s.decor[ch[i]]==='~'){sec.push(c);fentes.push(z(-0.1),z(0.2))}else{eau.push(c);rides.push(z(-0.14),z(0.18))}}g.alpha(0.58+0.18*Math.sin(t*4));desTous(g,sec,desMix(T.fond,T.bord,0.4));desTous(g,eau,'#2c6d92');desTous(g,vide,'#0a070c');g.alpha(1)
desTous(g,rides,'#a9dcf2');desTous(g,fentes,v.pans?'#ff6a50':T.chemin)
if(v.rail){   // une voie ferrée, du fortin jusqu'à sa place vide : c'est là qu'il ira
const x=X(v.rail.de),y=Y(v.rail.de),X2=X(v.rail.vers),Y2=Y(v.rail.vers),l=Math.hypot(X2-x,Y2-y)||1,ex=(X2-x)/l,ey=(Y2-y)/l,n=Math.min(40,Math.round(l/(0.42*u))),T2=[]
for(let i=0;i<=n;i++){const a=x+(X2-x)*i/n,b=y+(Y2-y)*i/n,p=0.34*u,q=0.08*u;T2.push([[a-ey*p-ex*q,b+ex*p-ey*q],[a-ey*p+ex*q,b+ex*p+ey*q],[a+ey*p+ex*q,b-ex*p+ey*q],[a+ey*p-ex*q,b-ex*p-ey*q]])}desTous(g,T2,'#1b1614');for(const e of[-0.2,0.2])g.line(x-ey*e*u,y+ex*e*u,X2-ey*e*u,Y2+ex*e*u,'#a9b6bf',0.07*u)
g.alpha(0.5);g.poly(lumPave(X2,Y2,2.7*u,2.7*u,0.4*u),DTE_LUMS[dteLieu(s)].page3);g.alpha(0.6+0.3*Math.sin(t*3));lumEquerres(g,X2,Y2,2.4*u,2.4*u,0.5*u,D.ambre,0.8);g.alpha(0.4);g.poly(dteFortin(X2,Y2,0.92*u),D.ambre);g.alpha(0.8);dteFortinVide(g,X2,Y2,0.92*u,0.08*u);g.alpha(1)}}function dteDebout(g,s,v){const u=dteU(s),t=s.pas/60,L=DTE_LUMS[dteLieu(s)],X=k=>px(s,k%s.C+0.5),Y=k=>py(s,Math.floor(k/s.C)+0.5)
for(const l of v.lampes||[])dteLampe(g,X(l.k),Y(l.k),u,Math.max(0,Math.min(1,l.t/(l.max||1200))),L)
if(v.phare)dtePas(g,X(v.phare.borne),Y(v.phare.borne),u,v.phare.tenu)
for(const l of v.lampes)if(l.p>0){g.alpha(0.5);g.arc(X(l.k),Y(l.k),0.78*u,0,DTE_TAU,D.ambre2,0.14*u);g.alpha(1);g.arc(X(l.k),Y(l.k),0.78*u,-1.57,-1.57+DTE_TAU*Math.min(1,l.p/90),D.ambre,0.14*u)}if(v.phare)dtePhare(g,X(v.phare.k),Y(v.phare.k),u,v.phare.a,v.phare.tenu,L)
for(const b of v.bornes||[])dteDrapeau(g,X(b.k),Y(b.k),u,0,b.n)
for(const e of v.etendards||[])dteDrapeau(g,X(e.k),Y(e.k),u,e.portes,e.n||0)
if(v.bloc){const b=s.base&&s.base[0]
dteBloc(g,px(s,v.bloc.x),py(s,v.bloc.y),u,v.bloc.n||0,b?[X(b.k),Y(b.k)]:null,t,L)}if(v.vent){const[dx,dy]=v.vent
for(const[c,r]of dteAuBord(s))dteFanion(g,px(s,c),py(s,r),u,dx,dy,t,L)
for(let i=0;i<10;i++){   // de la poussière qui file : on lit le sens sans chercher une girouette
const w=(t*0.4+dteRnd(i))%1,N=dx?s.C-3:s.R-3,q=1.5+(dx+dy>0?w:1-w)*N,e=0.6+dteRnd(i+9)*((dx?s.R:s.C)-1.2),x=dx?q:e,y=dx?e:q,l=1.3+dteRnd(i+20)
g.alpha(0.5*Math.sin(w*Math.PI));g.blade(px(s,x),py(s,y),px(s,x-dx*l),py(s,y-dy*l),'#d9cfe0',0.09*u,0)}g.alpha(1)}}// Ce qu'il y a à montrer, une vague à l'avance quand le lieu va changer : on bâtit en le sachant (Z29).
function dteVue(s){const N=NIVEAUX[s.av.niveau]||{},m=s.av.meca||{},k=q=>q[1]*s.C+q[0],v=Math.max(0,s.av.vague||0),calme=s.av.etat!=='vague',o={change:[]}
const suite=N.vagues&&N.vagues[v+(calme?0:1)]
if(N.gues&&suite&&suite.m!==undefined&&suite.m!==(m.maree||0))o.change=N.gues[0].concat(N.gues[1]).map(k)
for(const p of N.pans||[])if(p.apres<=v)for(const q of p.cases)if(s.decor[k(q)]==='.')o.change.push(k(q))
o.pans=!!N.pans
o.lampes=(m.lanternes||[]).map(l=>({k:l.k,t:Math.max(0,l.t),max:1200,r:4,p:l.p}))
if(N.phare)o.phare={k:k(N.phare.pied),borne:k(N.phare.borne),r:N.phare.portee,a:m.angle||0,tenu:m.tenu>=0}
if(N.ponts&&calme)o.bornes=N.ponts.map((p,i)=>({k:k(p.borne),n:(m.voix&&m.voix[i])||0}))
if(N.etendards&&calme)o.etendards=N.etendards.bornes.map((b,i)=>({k:k(b),portes:i?4:2,n:(m.voix&&m.voix[i])||0}))
if(m.vent&&(m.vent[0]||m.vent[1]))o.vent=m.vent
if(N.coeur2&&(m.rail||0)<1)o.rail={de:k(N.coeur),vers:k(N.coeur2)}
o.sommeil=!!m.dort
o.bloc=s.av.bloc!==undefined?s.av.bloc:N.bloc?{x:N.bloc[0]+0.5,y:N.bloc[1]+0.5,n:0}:null
return o}// ---------- La plateforme du fortin commun ----------
// 82 dessine le fortin. Ici, ce qui le fait voir de loin : la même plateforme qu'une base, à la couleur de personne. Ce qu'il lui reste se lit
// sur sa dalle (dteFoyerVie), et en grand dans la bande du bas.
function dteFoyer(g,s){const b=s.base&&s.base[0]
if(!b||!s.co||!s.co[0])return
const L=DTE_LUMS[dteLieu(s)],u=dteU(s),K=u/12,w=3*u-1.8*K,k=4.4*K
g.push();g.translate(px(s,b.k%s.C+0.5),py(s,Math.floor(b.k/s.C)+0.5))
lumOmbre(g,lumPave(0,0,w,w,k),1.6*K,L)
g.fade(lumPave(0,0,w,w,k),'#d8b27c','#5a4128',0.9);g.fade(lumPave(0,0,w-2.2*K,w-2.2*K,k*0.86),'#3a3a3c','#17191d',0.9)
g.alpha(0.35);for(const e of[-0.5,0.5]){g.line(e*u,-1.34*u,e*u,1.34*u,D.noir,0.35);g.line(-1.34*u,e*u,1.34*u,e*u,D.noir,0.35)}g.alpha(0.8);lumEquerres(g,0,0,w*0.78,w*0.78,3.4*K,D.ambre,0.65*K);g.alpha(1)
g.light(0,0,2.5*u,D.ambre,0.12+0.16*L.lampe)
for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]])g.circle(i*(w/2-1.9*K),j*(w/2-1.9*K),0.7*K,D.lueur)
g.pop()}// Sa vie : des crans d'ambre sur la tranche de sa dalle, à l'intérieur de son emprise. NOTE 2026-12-29 : au-dessus de lui, avec un gros cœur, elle
// couvrait les tourelles d'à côté et passait pour la vie de l'engin voisin ; peinte au sol devant lui, ses gardes la cachaient. Sur lui, elle ne peut être
// qu'à lui, et personne d'autre n'a de vie ambre. Un cran perdu reste, éteint ; au dernier tiers, elle bat et rougeoie. Posée après les engins (80 dessine
// le fortin parmi eux), elle laisse donc de côté les crans qu'un engin devant lui recouvre : elle ne raye personne.
function dteFoyerVie(g,s,a){const b=s.base&&s.base[0],c=s.co&&s.co[0]
if(!b||!c||c.pv<=0)return
const u=dteU(s),x=px(s,b.k%s.C+0.5),y=py(s,Math.floor(b.k/s.C)+0.5)+0.985*u,bas=c.pv*3<=c.max,bat=bas?0.5+0.5*Math.sin(s.pas/60*8):0
const n=Math.max(1,Math.min(12,Math.round(c.max))),q=Math.max(1,Math.ceil(c.pv/c.max*n)),l=1.6*u,h=(0.19+0.05*bat)*u
const engins=dgeDebout(s,a).map(p=>{const v=u*dgeTaille(s,p.id),[X,Y]=dgeOu(s,p.id);return[X,Y,v]}),C=[]
for(let i=0;i<n;i++){const X=x-l/2+(i+0.5)/n*l;if(!engins.some(p=>Math.abs(p[0]-X)<0.6*p[2]&&y>p[1]-1.05*p[2]&&y<p[1]+0.5*p[2]))C.push([lumPave(X,y,l/n-0.05*u,h),i<q])}if(bas)g.light(x,y,1.5*u,D.flamme,0.3+0.4*bat)                // avant les crans : dessus, elle rallumait ceux qu'il a perdus
desTous(g,C.filter(z=>!z[1]).map(z=>z[0]),'#33241a');desTous(g,C.filter(z=>z[1]).map(z=>z[0]),bas?D.flamme:D.ambre)}function dzLieu(g,s,a){if(!s.av)return
const N=NIVEAUX[s.av.niveau]||{},v=dteVue(s),att=s.av.attendent,vag=Math.max(0,s.av.vague||0)
const portes=(N.portes||[]).map((p,i)=>({tracer:nivTracer(s,i)||p.tracer,k:p.k})),ouv=N.vagues&&N.vagues[vag]?nivPortes(s,vag):[]
g.layer('lieu',()=>{dteSol(g,s,portes);g.part();dteFoyer(g,s)})
dteMeca(g,s,v)
desHors(g,s,DTE_LUMS[dteLieu(s)])                                    // après les lueurs : aucune ne déborde du terrain
const antre=nivAntre(N),libre=nivAntreOuvert(N,vag)
dteChevrons(g,s,portes.filter((p,i)=>ouv.includes(i)).map((p)=>p.tracer).concat(libre?[N.boss.tracer]:[]))
portes.forEach((p,i)=>{const o=ouv.includes(i);dtePorte(g,s,p,att?att[i]||0:o?2:0,o)})
if(antre)dtePorte(g,s,{tracer:N.boss.tracer},libre?2:0,libre)
dteDebout(g,s,v)}// Sous les personnages depuis le 2026-12-29 (80) : la vie des automates, et des ondes sur les tourelles quand tout est brouillé. Essais et vagues sont
// dans les fiches et dans la bande du haut, écrits en mots : les flammes et les points de la marge les répétaient sans rien dire.
function dteReste(g,s){dteVies(g,s)
const u=dteU(s),t=s.pas/60
if(s.av.meca&&s.av.meca.dort)s.cases.forEach((o,k)=>{if(o&&o.g===CHOSE.tourelle){const x=px(s,k%s.C+0.5),y=py(s,Math.floor(k/s.C)+0.5)-0.75*u;g.circle(x,y,0.09*u,'#e2f6ff');dteOndes(g,x,y,u/10,t+k*0.13)}})}// Carton Plein : les images de la préparation, de l'aide, du bandeau et du téléphone (CONTRAT §10.5). Préfixe art.
// Repère 100 × 100 ; la couverture et les images de mode, en 320 × 180, sont au module 89. Aucun mot : l'écran pose les libellés en vrai texte.
// Une chose qu'on verra sur le terrain est montrée par le dessin du terrain (82 à 86) ; une idée (réparer, la nuit, un module) l'est par un picto.
// NOTE 2026-12-29 (2.16.0, D-615) : les pictos étaient des vignettes de papier à gros trait. Ce sont des signes d'instrument : deux tons, la face
// au jour et la face à l'ombre, aucun contour (D-616). Pas même une ombre pleine décalée : elle se lisait comme un trait noir sur deux côtés.
// NOTE 2026-12 : même rôle, même Skin, même couleur sur toutes les images (D-423). « Toi » est Bobine, une IA serait Boulon.
const ART_TOI={skin:'bobine',c:0,color:'#1dd7a8',signe:0}
const ART_RIVAL={skin:'cepe',c:4,color:'#e63d33',signe:1}// Ce qui n'est à personne en particulier : une vie, un métier, une sentinelle. Aux couleurs de « toi », ces signes prenaient celle d'un joueur dans
// les fiches de tous les autres, et le buste vert se lisait « en bonne santé ».
const ART_COMMUN={color:'#b6c4ce',signe:0}
const ART_T=1.3                            // l'instant figé : le même à chaque rendu (Q6)
// Le fond d'une image dit l'heure de la partie : on bâtit au soleil, on attaque au couchant, on finit la nuit.
const ART_HEURES={jour:LUM_JOUR,aube:lumA(0.8),soir:LUM_SOIR,nuit:LUM_NUIT,prune:lumA(1.2),eau:lumA(2)}
const ART_PAGE=Object.fromEntries(Object.entries(ART_HEURES).map(([k,L])=>[k,L.page]))// L'heure d'une couleur de page, ou une lumière tirée de la couleur d'un lieu de l'aventure.
const artHeure=(c)=>(typeof c!=='string'?c:Object.values(ART_HEURES).find((L)=>L.page===c)||{page:desMix(c,LUM_JOUR.clair,0.12),page2:desMix(c,D.ombre,0.32),page3:desMix(c,D.ombre,0.6),clair:LUM_JOUR.clair,trait:desMix(c,D.lueur,0.5)})
const artDe=(q,o={})=>{const T=desTeintes(q);return{T,teinte:T.v,ombre:T.b,signe:q.signe,t:ART_T,etat:'plein',lum:LUM_JOUR,graine:7,...o}}// Un morceau de plateau à pans coupés, à l'heure L (ou d'une couleur donnée) : une crête au jour, une lueur du côté de la source, le bas à l'ombre.
function artSol(g,cx,cy,w,h,L,graine=3,coupe=Math.min(w,h)*0.09){const F=artHeure(L),x0=cx-w/2,y0=cy-h/2,m=Math.min(w,h)
g.fade(lumPave(cx,cy,w,h,coupe),F.page,F.page3,0.8)
for(let i=0;i<3;i++){const y=y0+h*(0.24+i*0.27),a=x0+w*(0.06+0.4*desRnd(graine+i)),l=w*(0.3+0.2*desRnd(graine+i+5)),P=[]
for(let j=0;j<=6;j++)P.push([Math.min(x0+w-coupe*0.6,a+l*j/6),y-Math.sin(j/6*Math.PI)*m*0.05*(0.7+0.6*desRnd(graine+i*7+j))])
for(let j=5;j>0;j--)P.push([Math.min(x0+w-coupe*0.6,a+l*j/6+2),y+Math.sin(j/6*Math.PI)*m*0.03])
g.alpha(0.45);g.fade(P,desMix(F.page,F.clair,0.3),F.page2,1.35);g.alpha(1)}g.light(x0+w*0.34,y0+h*0.36,m*0.42,F.clair,0.2)
g.alpha(0.3);g.path(lumPave(cx,cy,w-1,h-1,coupe),F.trait,0.6,true);g.alpha(1)}// La plateforme d'un joueur, comme sous sa base (80, desBase) : un bord peint, une dalle sombre, quatre équerres, une balise par angle.
function artCour(g,cx,cy,w,h,q,bord=5,L=LUM_JOUR){const T=desTeintes(q),k=Math.min(w,h),c=k*0.12,P=lumPave(cx,cy,w,h,c),I=lumPave(cx,cy,w-bord*1.1,h-bord*1.1,c*0.86)
lumOmbre(g,P,k*0.045,L)
g.fade(P,T.c,desMix(T.b,D.noir,0.3),0.9)
g.fade(I,desMix(desMix(T.d,L.page2,0.25),D.noir,0.22),desMix(T.n,D.noir,0.18),0.9)
g.alpha(0.8);lumEquerres(g,cx,cy,w*0.76,h*0.76,k*0.09,T.v,k*0.018);g.alpha(1)
for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]])g.circle(cx+i*(w/2-c*0.44),cy+j*(h/2-c*0.44),k*0.018,T.w)}// Ce qui n'est pas là : le rond barré du SDK dirait « interdit ». Une seule barre rouge en travers.
function artRaye(g,x,y,r){const e=3.8
g.fade([[x-r,y+r*0.8-e],[x-r+e,y+r*0.8],[x+r,y-r*0.8+e],[x+r-e,y-r*0.8]],'#ff7a6a','#c4261f',0.4)}// ---------- Les pictos : une seule forme par chose, la même partout ----------
// NOTE 2026-12-28 (2.15.1, D-600) : « on ne comprend rien aux deux jeux ». Une forme montre l'effet, jamais un objet à interpréter.
// Terrain, fiche, téléphone, règles et options passent tous par artPic.
// Un picto est une liste de morceaux [teinte, points, taille à partir de laquelle il se voit] dans une case de côté 1. Une teinte est
// une couleur, ou deux : la face au jour, la face à l'ombre. Il se lit d'abord à 10 px : la silhouette seule, une ou deux masses, jamais trois ;
// un détail n'arrive qu'au-dessus de sa taille, sinon il salit la silhouette.
// Les matières d'un signe, en deux tons. Une seule famille : l'acier mat, clair ou sombre, et un accent d'ambre, ce qui agit ou ce qu'on y gagne. Le
// rouge reste au danger et au cœur du fortin, le vert à la vie ; la couleur d'un joueur n'y entre que donnée par qui dessine.
// clair et pale : le trait d'un module sur sa plaque violette. ecu : la plaque d'un métier.
const ART_M={acier:['#e0e9ee','#93a4b1'],tole:['#8796a2','#3f4b56'],ecu:['#51606c','#28323b'],clair:['#ffffff','#cdbff2'],pale:['#c3b2ee','#8a72cc'],ambre:['#ffd489','#f08c22'],feu:['#ffb067','#e2501c'],danger:['#ff7462','#cf2a22'],soin:['#9af5bd','#35b96d'],lune:['#ffffff','#93a9bb'],froid:['#b5dcff','#4a86c6'],rouille:['#b39f80','#4d4236']}
const artTon=(T)=>(T?[desMix(T,'#ffffff',0.28),desMix(T,D.noir,0.22)]:ART_M.acier)
const artRond=(cx,cy,r,n=16,ry=1)=>Array.from({length:n},(z,i)=>[cx+Math.cos(i/n*LUM_TOUR)*r,cy+Math.sin(i/n*LUM_TOUR)*r*ry])
const artRect=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]
const artVa=(P,dx,dy,k=1,a=0)=>P.map((q)=>[dx+(q[0]*Math.cos(a)-q[1]*Math.sin(a))*k,dy+(q[0]*Math.sin(a)+q[1]*Math.cos(a))*k])
const artPose=(L,dx,dy,k=1,a=0)=>L.map((m)=>[m[0],artVa(m[1],dx,dy,k,a),m[2]])// Plusieurs morceaux disjoints en un seul tracé : l'aller et le retour par le même chemin ne couvrent rien.
function artUn(L){const P=[]
for(const m of L)P.push(...m,m[0])
for(let i=L.length-2;i>0;i--)P.push(L[i][0])
return P}// Un croissant dont les pointes regardent en haut à droite : deux cercles, coupés là où ils se croisent.
const artLune=(cx,cy,r)=>Array.from({length:17},(z,i)=>{const b=0.26+i/16*4.53;return[cx+Math.cos(b)*r,cy+Math.sin(b)*r]}).concat(Array.from({length:13},(z,i)=>{const b=4.28-i/12*3.5;return[cx+r*0.41+Math.cos(b)*r*0.78,cy-r*0.29+Math.sin(b)*r*0.78]}))// Une bande épaisse le long d'une courbe, finie par une pointe : toutes les flèches du jeu.
function artFleche(L,e,tete=2.3){const n=L.length,G=[],R=[],N=(i)=>{const a=L[Math.max(0,i-1)],b=L[Math.min(n-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/d,(b[0]-a[0])/d]}
for(let i=0;i<n;i++){const m=N(i);G.push([L[i][0]+m[0]*e,L[i][1]+m[1]*e]);R.unshift([L[i][0]-m[0]*e,L[i][1]-m[1]*e])}const m=N(n-1),f=L[n-1],w=e*tete
return G.concat([[f[0]+m[0]*w,f[1]+m[1]*w],[f[0]+m[1]*w*1.25,f[1]-m[0]*w*1.25],[f[0]-m[0]*w,f[1]-m[1]*w]],R)}const artArc=(cx,cy,r,de,a,n=9,ry=1)=>Array.from({length:n},(z,i)=>{const b=de+(a-de)*i/(n-1);return[cx+Math.cos(b)*r,cy+Math.sin(b)*r*ry]})// Une bande d'épaisseur e entre deux angles : les ondes, les anneaux, les cadrans.
const artBande=(cx,cy,r,e,de,a,n=9,ry=1)=>artArc(cx,cy,r,de,a,n,ry).concat(artArc(cx,cy,r-e,a,de,n,ry))
const artBarre=(x1,y1,x2,y2,e)=>{const d=Math.hypot(x2-x1,y2-y1)||1,a=-(y2-y1)/d*e/2,b=(x2-x1)/d*e/2;return[[x1+a,y1+b],[x2+a,y2+b],[x2-a,y2-b],[x1-a,y1-b]]}// Les silhouettes de base, vues de côté : un picto se lit de profil. Tourelle : une tête et son canon levé. Fortin : une salle basse et une
// seule tour (deux tours et une porte feraient un visage). La teinte du maître est sur la tête et la tour, jamais partout.
const ART_TOUR=(a,b=ART_M.tole)=>[[b,[[-0.42,0.48],[-0.3,0.2],[0.22,0.2],[0.34,0.48]]],[b,artBarre(0,-0.04,0.5,-0.3,0.13)],[a,[[-0.36,0.17],[-0.36,-0.1],[-0.22,-0.26],[0.06,-0.26],[0.2,-0.1],[0.2,0.17]]]]
const ART_FORT=[[-0.16,0.48],[-0.16,0.02],[0.3,0.02],[0.3,-0.3],[0.36,-0.3],[0.36,0.02],[0.56,0.02],[0.56,0.15],[0.5,0.15],[0.5,0.48]]// Une tour de guet, vitre sombre sous un toit plat qui déborde : un donjon crénelé annonçait un château que le terrain ne montre nulle part.
const ART_GUET=[[-0.4,0.48],[-0.36,-0.06],[-0.54,-0.2],[-0.54,-0.42],[-0.62,-0.42],[-0.62,-0.52],[0.14,-0.52],[0.14,-0.42],[0.06,-0.42],[0.06,-0.2],[-0.12,-0.06],[-0.08,0.48]]
const ART_CHATEAU=(a,b=ART_M.tole)=>[[b,ART_FORT],[a,ART_GUET],['#33434f',[[-0.54,-0.41],[0.06,-0.41],[0.06,-0.31],[-0.02,-0.23],[-0.46,-0.23],[-0.54,-0.31]]],['#12181e',[[0.12,0.48],[0.12,0.28],[0.18,0.22],[0.3,0.22],[0.36,0.28],[0.36,0.48]]]]
const ART_MIRE=(cx,cy,r,t=ART_M.danger)=>[[t,artBande(cx,cy,r*0.76,r*0.24,0,LUM_TOUR,21)],[t,artUn([[0,-1],[1,0],[0,1],[-1,0]].map(([i,j])=>artBarre(cx+i*r*0.42,cy+j*r*0.42,cx+i*r,cy+j*r,r*0.22)))]]// Le cœur d'un fortin, taillé en deux facettes : on y lit une vie sans mot, et rien d'un cœur de peluche.
const ART_COEUR=[[[0,-0.24],[-0.22,-0.46],[-0.48,-0.32],[-0.48,0.03],[0,0.5]],[[0,-0.24],[0.22,-0.46],[0.48,-0.32],[0.48,0.03],[0,0.5]]]
const ART_CLE=[[-0.2,-0.54],[-0.1,-0.46],[-0.1,-0.3],[0,-0.24],[0.1,-0.3],[0.1,-0.46],[0.2,-0.54],[0.3,-0.34],[0.24,-0.14],[0.1,-0.04],[0.1,0.44],[0,0.54],[-0.1,0.44],[-0.1,-0.04],[-0.24,-0.14],[-0.3,-0.34]]
const ART_BUSTE=(x,y,k)=>artUn([lumRond(8,0.2*k,0.39).map((q)=>[x+q[0],y-0.24*k+q[1]*1.12]),[[-0.46,0.42],[-0.46,0.22],[-0.26,0.05],[0.26,0.05],[0.46,0.22],[0.46,0.42]].map((q)=>[x+q[0]*k,y+q[1]*k])])
const ART_PLUS=(x,y,r,e)=>[[x-e,y-r],[x+e,y-r],[x+e,y-e],[x+r,y-e],[x+r,y+e],[x+e,y+e],[x+e,y+r],[x-e,y+r],[x-e,y+e],[x-r,y+e],[x-r,y-e],[x-e,y-e]]
const ART_COCHE=(x,y,k)=>[[-0.5,0.02],[-0.3,-0.18],[-0.1,0.04],[0.36,-0.46],[0.56,-0.26],[-0.1,0.44]].map((q)=>[x+q[0]*k,y+q[1]*k])
const ART_CHEVRON=(x,y,w,h,e)=>[[x-w,y+h],[x,y],[x+w,y+h],[x+w,y+h+e],[x,y+e],[x-w,y+h+e]]
const ART_ECLAT=(cx,cy,r,n=8,a=0.2,k=0.4)=>Array.from({length:n*2},(z,i)=>{const b=a+i/(n*2)*LUM_TOUR,d=i%2?r*k:r*(i%4?0.82:1);return[cx+Math.cos(b)*d,cy+Math.sin(b)*d]})// Une sentinelle de profil (84) : un caisson sur trois jambes raides, un canon, une antenne. Avec deux pattes pliées, à 60 px, c'était un chien.
const ART_SENTINELLE=[[ART_M.tole,artUn([artBarre(-0.2,0.02,-0.46,0.52,0.1),artBarre(0,0.02,0,0.52,0.1),artBarre(0.2,0.02,0.46,0.52,0.1),artBarre(0.2,-0.17,0.7,-0.17,0.11),artBarre(-0.26,-0.3,-0.26,-0.62,0.05)])],[ART_M.acier,[[-0.4,0.08],[-0.44,-0.2],[-0.3,-0.38],[0.2,-0.38],[0.4,-0.24],[0.4,-0.02],[0.3,0.08]]],['#26313b',[[0.04,-0.27],[0.27,-0.27],[0.34,-0.17],[0.04,-0.17]],14]]
const ART_EQUERRES=(r,l,e)=>artUn([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[[r,r],[r-l,r],[r-l,r-e],[r-e,r-e],[r-e,r-l],[r,r-l]].map((q)=>[q[0]*i,q[1]*j])))// Le Marcheur (86) de trois quarts : une caisse claire qui prend la moitié de la hauteur, quatre pattes coudées écartées, une large fente. De face, ses
// deux genoux plus hauts que la caisse dessinaient une lettre M à côté de « Vague 2/4 ». f : la couleur de sa fente, tout ce qu'il y a de vif.
const ART_MACHINE=(f=ART_M.ambre)=>[[ART_M.tole,artUn([[-0.3,-0.02,-0.55,0.06,-0.47,0.34],[0.36,-0.08,0.6,-0.02,0.56,0.26]].flatMap(([a,b,c,d,e,h])=>[artBarre(a,b,c,d,0.13),artBarre(c,d-0.03,e,h,0.11)]))],[['#c3cdd4','#76858f'],artUn([[-0.12,0.1,-0.36,0.22,-0.31,0.54],[0.26,0.06,0.45,0.18,0.4,0.54]].flatMap(([a,b,c,d,e,h])=>[artBarre(a,b,c,d,0.15),artBarre(c,d-0.04,e,h,0.13)]))],[['#8d7f6c','#54493c'],[[-0.42,-0.26],[0,-0.12],[0,0.24],[-0.32,0.14],[-0.42,0.04]]],[['#b7a78f','#7c6d59'],[[0,-0.12],[0.44,-0.3],[0.44,0],[0.34,0.1],[0,0.24]]],[['#f1e6d3','#cbbca3'],[[-0.42,-0.26],[-0.28,-0.44],[0.12,-0.53],[0.44,-0.3],[0,-0.12]]],[['#7d8892','#46525d'],[[-0.17,-0.34],[-0.17,-0.44],[-0.05,-0.5],[0.13,-0.43],[0.13,-0.33],[0,-0.26]],30],[f,[[0.05,-0.07],[0.42,-0.22],[0.42,-0.06],[0.05,0.1]]],]
const ART_DALLE=[[-0.5,-0.38],[0.02,-0.38],[-0.06,-0.18],[0.12,-0.06],[0,0.12],[0.16,0.24],[0.1,0.46],[-0.5,0.46]]// T : la couleur du joueur, quand l'appelant en donne une ; sans elle, tout est d'acier. Une clé d'ici est aussi une clé item: ou signe: ; les noms et les phrases sont ceux de NOMS.md.
// Les modules sont clairs sur leur plaque violette, avec une seule touche d'ambre : ce qui agit.
const ART_PICS={// Modules
cle:()=>[...artPose(ART_TOUR(ART_M.clair,ART_M.pale),0.02,0.1,0.86),[ART_M.ambre,artBande(-0.08,-0.08,0.28,0.1,-2.75,-0.8,7)],[ART_M.ambre,artBande(-0.08,-0.08,0.48,0.1,-2.6,-0.95,8)]],froisse:()=>[[ART_M.pale,artUn([[[-0.52,0.02],[-0.3,0.02],[-0.14,0.24],[-0.24,0.46],[-0.52,0.46]],[[0.52,0.02],[0.32,0.02],[0.12,0.24],[0.02,0.46],[0.52,0.46]]])],[ART_M.ambre,ART_ECLAT(0,-0.1,0.48)],[ART_M.clair,ART_ECLAT(0,-0.1,0.22)]],onde:()=>[...[0,1].map((i)=>[ART_M.pale,artBande(0,0,0.56,0.11,i*Math.PI-0.85,i*Math.PI+0.85,7)]),...[0,1].map((i)=>[ART_M.clair,artBande(0,0,0.37,0.1,i*Math.PI-0.75,i*Math.PI+0.75,6)]),[ART_M.ambre,ART_ECLAT(0,0,0.24,6,0,0.45)]],// Des traits serrés qui tombent de biais, et le sol qu'ils rongent : des gouttes rondes avaient l'air de trois œufs
encre:()=>[[ART_M.clair,artUn([[-0.2,-0.54,-0.44,0.02],[0.08,-0.54,-0.22,0.16],[0.36,-0.54,0.12,0.02],[0.56,-0.36,0.32,0.2]].map((q)=>artBarre(...q,0.085)))],[ART_M.pale,[[-0.56,0.18],[-0.5,0.16],[-0.4,0.34],[-0.29,0.26],[-0.2,0.42],[-0.06,0.36],[0,0.22],[0.1,0.2],[0.16,0.36],[0.28,0.42],[0.38,0.3],[0.48,0.34],[0.56,0.22],[0.56,0.32],[0.36,0.52],[-0.36,0.52],[-0.56,0.32]]],[ART_M.ambre,artUn([[[-0.5,0.16],[-0.4,0.34],[-0.29,0.26],[-0.2,0.42],[-0.06,0.36],[0,0.22],[-0.07,0.29],[-0.18,0.33],[-0.27,0.17],[-0.38,0.24]],[[0.1,0.2],[0.16,0.36],[0.28,0.42],[0.38,0.3],[0.48,0.34],[0.56,0.22],[0.5,0.25],[0.39,0.2],[0.28,0.32],[0.2,0.28]]])]],// La mire se perd dans des nappes de fumée, à plat : en volutes, c'était un nuage de beau temps. Aucune tourelle : au même toit que « Piratage », les deux
// se confondaient au fond de la pièce.
brume:()=>[...ART_MIRE(0.04,-0.14,0.42,ART_M.ambre),[ART_M.clair,artUn([[-0.14,0.08,0.8],[0.12,0.44,0.7]].map(([x,y,w])=>lumPave(x,y-0.02,w,0.13,0.05)))],[ART_M.pale,artUn([lumPave(0.1,0.24,0.96,0.13,0.05),lumPave(0.42,0.06,0.2,0.13,0.05),lumPave(-0.38,0.42,0.18,0.13,0.05)])]],// Un sablier : le temps de l'autre se traîne
nappe:()=>[[ART_M.clair,artUn([artRect(-0.38,-0.5,0.38,-0.36),artRect(-0.38,0.36,0.38,0.5)])],[ART_M.pale,[[-0.3,-0.36],[0.3,-0.36],[0.05,0],[0.3,0.36],[-0.3,0.36],[-0.05,0]]],[ART_M.ambre,artUn([[[-0.17,-0.18],[0.17,-0.18],[0,0.04]],[[0,0.12],[0.2,0.36],[-0.2,0.36]]])]],// Une roue prise dans une nappe luisante, qui file quand elle veut partir
colle:()=>[[ART_M.clair,artBande(0.02,-0.08,0.37,0.13,0,LUM_TOUR,19)],[ART_M.clair,artUn(Array.from({length:9},(z,i)=>{const b=i/9*LUM_TOUR+0.2,p=(r)=>[0.02+Math.cos(b)*r,-0.08+Math.sin(b)*r];return artBarre(...p(0.34),...p(0.45),0.13)}))],[ART_M.pale,artRond(0.02,-0.08,0.12,8)],[ART_M.ambre,[[-0.56,0.32],[-0.47,0.22],[-0.41,0.16],[-0.4,-0.12],[-0.35,-0.12],[-0.3,0.06],[-0.2,0.16],[0,0.2],[0.18,0.17],[0.3,0.06],[0.37,-0.2],[0.42,-0.2],[0.43,0.12],[0.5,0.21],[0.56,0.32],[0.36,0.5],[-0.36,0.5]]],['#fff1cf',[[-0.4,0.36],[-0.12,0.31],[0.12,0.34],[-0.1,0.36],[-0.36,0.4]],16]],// Une porte et la flèche qui y entre : devant une tour entière, la flèche se perdait à la taille d'une fiche.
raccourci:()=>[[ART_M.clair,[[-0.02,-0.5],[0.42,-0.5],[0.52,-0.4],[0.52,0.5],[-0.02,0.5],[-0.02,0.35],[0.36,0.35],[0.36,-0.35],[-0.02,-0.35]]],[ART_M.ambre,artFleche([[-0.56,0],[-0.2,0],[-0.03,0]],0.1,2.3)]],repare:()=>[...artPose(ART_TOUR(ART_M.clair,ART_M.pale),-0.08,0.02,0.9),[ART_M.ambre,artVa(ART_CLE,0.22,0.18,0.72,0.7)]],// Métiers : l'outil est d'acier, son accent d'ambre
belier:()=>[[ART_M.ambre,artVa([[-0.055,-0.26],[0.055,-0.26],[0.075,0.6],[-0.075,0.6]],0.06,-0.06,1,0.72)],[ART_M.acier,artVa([[-0.54,0],[-0.32,-0.28],[0,-0.4],[0.32,-0.28],[0.54,0],[0.3,-0.13],[0,-0.18],[-0.3,-0.13]],0.06,-0.06,1,0.72)]],rempart:()=>[[ART_M.acier,[[0,-0.5],[-0.44,-0.4],[-0.44,0.06],[-0.28,0.32],[0,0.52]]],[ART_M.tole,[[0,-0.5],[0.44,-0.4],[0.44,0.06],[0.28,0.32],[0,0.52]]],[ART_M.ambre,[[-0.44,-0.16],[0.44,-0.16],[0.44,-0.02],[-0.44,-0.02]]]],ombre:()=>[[ART_M.ambre,[[-0.5,-0.4],[-0.32,-0.4],[-0.02,0],[-0.32,0.4],[-0.5,0.4],[-0.2,0]]],[ART_M.acier,[[-0.06,-0.46],[0.18,-0.46],[0.54,0],[0.18,0.46],[-0.06,0.46],[0.28,0]]]],sansmetier:()=>[[ART_M.ecu,[[-0.46,-0.48],[0.46,-0.48],[0.46,0.22],[0.24,0.5],[-0.24,0.5],[-0.46,0.22]]],[ART_M.acier,artRect(-0.2,-0.06,0.2,0.05)]],// Ce qu'on a : la vie d'un joueur est un buste d'acier et sa barre verte, seule à dire combien ; le cœur rouge est celui du fortin, jamais l'inverse
vie:()=>[[ART_M.acier,ART_BUSTE(0,-0.14,0.86)],['#3a4854',artRect(-0.47,0.3,0.47,0.47)],[ART_M.soin,artRect(-0.47,0.3,0.2,0.47)]],coeurs:()=>[[['#ff6f5e','#dc3a2f'],ART_COEUR[0]],[['#b42c26','#7d191a'],ART_COEUR[1]]],force:()=>[[ART_M.lune,artLune(-0.12,0.08,0.42)],[ART_M.soin,artUn([ART_CHEVRON(0.3,-0.52,0.22,0.2,0.13),ART_CHEVRON(0.3,-0.26,0.22,0.2,0.13)])]],ferme:()=>[[ART_M.acier,artBande(0,0,0.33,0.13,Math.PI,LUM_TOUR,7,1.15)],[ART_M.tole,lumPave(0,0.22,0.84,0.56,0.08)],[ART_M.ambre,artRect(-0.05,0.12,0.05,0.34)]],cible:()=>ART_MIRE(0,0,0.54),// Un écran autour de quelqu'un : rien ne l'atteint
abri:()=>[[ART_M.froid,artBande(0,0,0.54,0.1,0,LUM_TOUR,9)],[ART_M.acier,ART_BUSTE(0,0.02,0.66)]],// Moments de la partie
batir:()=>[[ART_M.tole,artUn([artRect(-0.54,0.22,-0.04,0.48),artRect(0.02,0.22,0.52,0.48)])],[ART_M.acier,artRect(-0.54,-0.1,-0.04,0.16)],[ART_M.ambre,ART_PLUS(0.27,-0.22,0.26,0.075)]],attaque:()=>[...artPose(ART_CHATEAU(ART_M.tole).slice(0,3),-0.08,0.05,0.88),...ART_MIRE(0.14,0.1,0.44)],use:()=>[[ART_M.feu,ART_DALLE],[ART_M.feu,artUn([artVa(artRect(-0.09,-0.08,0.1,0.08),0.28,-0.22,1,0.5),artVa(artRect(-0.07,-0.07,0.08,0.06),0.4,0.06,1,0.9),artVa(artRect(-0.09,-0.07,0.1,0.08),0.38,0.38,1,0.2)])],['#7a2410',[[-0.36,-0.38],[-0.26,-0.38],[-0.3,-0.1],[-0.18,0.08],[-0.28,0.46],[-0.34,0.46],[-0.28,0.1],[-0.4,-0.08]],16]],noir:()=>[[ART_M.lune,artLune(-0.02,0.02,0.5)]],// Une éclipse : la même lune pour « Nuit » et « Tout noir » ne disait pas que cela empire.
toutnoir:()=>[[ART_M.danger,artBande(0,0,0.55,0.075,-1.75,1.1,15)],[ART_M.lune,artRond(-0.01,0.01,0.47,26)],['#0f161d',artRond(0.045,-0.045,0.43,26)]],lanterne:()=>[[ART_M.tole,[[-0.07,0],[0.07,0],[0.1,0.36],[0.32,0.52],[-0.32,0.52],[-0.1,0.36]]],[ART_M.ambre,lumPave(0,-0.14,0.42,0.36,0.1)],[ART_M.ambre,artUn([[-0.54,-0.14,-0.32,-0.14],[-0.4,-0.5,-0.25,-0.36],[0.25,-0.36,0.4,-0.5],[0.32,-0.14,0.54,-0.14]].map((q)=>artBarre(...q,0.1)))]],// Une action choisie : une fiche cochée, jamais un chronomètre
pret:()=>[[ART_M.tole,lumPave(-0.06,0.04,0.84,0.88,0.12)],[ART_M.soin,ART_COCHE(0,0,0.92)]],monstre:()=>ART_MACHINE(),derniere:()=>ART_MACHINE(ART_M.danger),// Où l'on vote : la dalle aux deux semelles du terrain (86, dtePas), et le panneau qui dit pour quoi. La clé date des étendards.
drapeau:()=>[[ART_M.acier,artRect(-0.44,-0.5,-0.36,0.1)],[ART_M.ecu,lumPave(0.06,-0.33,0.88,0.36,0.06)],[ART_M.acier,artUn([artBarre(0.06,-0.3,0.06,-0.18,0.09),artFleche([[0.06,-0.25],[-0.14,-0.38]],0.045,2.2),artFleche([[0.06,-0.25],[0.26,-0.38]],0.045,2.2)])],[ART_M.ambre,artVa(lumRond(8,0.56,LUM_TOUR/16),0,0).map((q)=>[q[0],0.2+q[1]*0.62])],[['#33404b','#151c22'],lumRond(8,0.47,LUM_TOUR/16).map((q)=>[q[0],0.19+q[1]*0.6])],[ART_M.ambre,artUn([-0.14,0.14].flatMap((x)=>{const y=0.19-x*0.22,s=Math.sign(x);return[[[x-0.075,y+0.06],[x-0.09+s*0.02,y-0.1],[x-0.04+s*0.03,y-0.2],[x+0.04+s*0.03,y-0.2],[x+0.09+s*0.02,y-0.1],[x+0.075,y+0.06]],[[x-0.07,y+0.095],[x+0.07,y+0.095],[x+0.06,y+0.18],[x-0.06,y+0.18]]]}))]],essais:()=>[[ART_M.ambre,artFleche(artArc(0,0.02,0.38,-0.9,-5.6,15),0.055,2.6)]],sauve:(T)=>[...ART_CHATEAU(artTon(T)).slice(0,3),[ART_M.soin,ART_COCHE(0.12,0.14,0.74)]],// Gestes
reparer:()=>[[ART_M.tole,ART_DALLE],[ART_M.ambre,artVa(ART_CLE,0.12,0.02,0.96,0.7)]],soigner:(T)=>[...ART_CHATEAU(artTon(T)).slice(0,3),[ART_M.ambre,artVa(ART_CLE,0.24,0.16,0.76,0.7)]],etage:(T)=>[...artPose(ART_TOUR(artTon(T)),-0.02,0.14,0.8),[ART_M.ambre,artUn([ART_CHEVRON(-0.06,-0.54,0.26,0.18,0.11),ART_CHEVRON(-0.06,-0.34,0.26,0.18,0.11)])]],// La même sentinelle dans les deux signes : la flèche dit qu'elle suit, les quatre équerres qu'elle tient sa place
avec:()=>[...artPose(ART_SENTINELLE,-0.16,-0.02,0.76),[ART_M.ambre,artFleche([[0.1,0.28],[0.36,0.28]],0.08,2.4)]],restent:()=>[...artPose(ART_SENTINELLE,-0.03,0.02,0.62),[ART_M.ambre,ART_EQUERRES(0.54,0.24,0.09)]],}// Acier, cellule et butin sont ceux qu'on ramasse par terre (82) : une seule image, donc un seul dessin (F46).
const ART_VRAIS={carton:(g,x,y,u)=>dzCarton(g,x,y+u*0.02,u*1.12,3),lueur:(g,x,y,u)=>dchEtoiles(g,[[x,y,u*0.5]]),piece:(g,x,y,u)=>dchPiece(g,x,y,u*0.42),butin:(g,x,y,u)=>{dzCarton(g,x-u*0.12,y+u*0.14,u*0.84,2);dchEtoiles(g,[[x+u*0.24,y-u*0.18,u*0.32]])},}
const ART_SORTS={cle:1,froisse:1,encre:1,brume:1,colle:1,raccourci:1,repare:1,onde:1,nappe:1}
const ART_METIERS=['','belier','rempart','ombre']// Des morceaux posés dans l'ordre : (x, y) leur centre, u leur côté.
// Autour de l'origine : un picto posé sur quelqu'un qui marche garde ainsi son dégradé d'une image à l'autre.
function artPieces(g,x,y,u,L){g.push();g.translate(x,y)
for(const[c,F,des]of L){if(des&&u<des)continue;const P=F.map((q)=>[q[0]*u,q[1]*u]);if(typeof c==='string')g.poly(P,c);else g.fade(P,c[0],c[1],1.1)}g.pop()}// Le picto sans fond. teinte : la couleur du joueur, pour ce qu'il fait lui-même.
function artPic(g,id,x,y,u,teinte){if(ART_VRAIS[id])ART_VRAIS[id](g,x,y,u);else if(ART_PICS[id])artPieces(g,x,y,u,ART_PICS[id](teinte))}// Un module : son signe clair sur une plaque violette à pans coupés, la même dans la fiche, sur un coffre et au-dessus d'un cercle.
// bord : la couleur de qui le lance ; sans maître, le violet de la famille.
function artSort(g,id,x,y,r,bord=D.module){g.push();g.translate(x,y)
g.fade(lumPave(0,0,r*1.9,r*1.9,r*0.56),'#57409a','#21184a',0.9)
g.path(lumPave(0,0,r*1.83,r*1.83,r*0.54),bord,r*0.07,true)
g.pop()
artPic(g,id,x,y,r*1.36)}// Un métier : un écusson de tôle, jamais la forme d'un module. Il n'est à la couleur de personne : la même image sert dans la fiche de chacun.
const ART_ECUSSON=[[-1,-1],[1,-1],[1,0.42],[0.5,1],[-0.5,1],[-1,0.42]]
function artMetier(g,voie,x,y,r){const id=ART_METIERS[voie]
if(!id){artPic(g,'sansmetier',x,y,r*2);return}g.push();g.translate(x,y)
g.fade(ART_ECUSSON.map((q)=>[q[0]*r*0.98,q[1]*r*0.98]),...ART_M.ecu,0.9)
g.path([[-1,0.42],[-1,-1],[1,-1]].map((q)=>[q[0]*r*0.95,q[1]*r*0.95]),'#a9b9c4',r*0.05)
g.pop()
artPic(g,id,x,y-r*0.1,r*1.3)}// ----- Un module sur le terrain : qui, quoi, combien de temps -----
// Contre les automates, trois clés font autre chose : l'image suit l'effet, jamais la clé.
const ART_AVENTURE={cle:'repare',froisse:'onde',brume:'nappe'}
const artCle=(s,cle)=>(s.ensemble&&ART_AVENTURE[cle])||cle// ---------- Étape Terrain ----------
// NOTE 2026-12-29 (2.16.0, D-615) : deux familles d'images d'option, qu'on reconnaît d'un coup d'œil. Une SCÈNE (lieu, niveau, difficulté, heure de
// la nuit) est un bout du plateau, avec sa lumière. Un COMPTE (caisses, coffres, gardes, temps, cœurs, part perdue) est posé nu sur la carte du SDK :
// ce qui est là est allumé, ce qui manque est une place vide, à l'ombre.
// Le vrai dessin du terrain, par terrain(). NOTE 2026-12 : les cinq sur la même grille de 15 × 13, qu'on compare d'une tuile à l'autre.
// C'est la plus petite où Monts a encore ses massifs (à 13 × 11, des barres qu'on prendrait pour Ravins) et où une rivière garde sa largeur.
const ART_LIEU_C=15,ART_LIEU_R=13
function artLieu(g,id){const C=ART_LIEU_C,R=ART_LIEU_R,K=(c,r)=>r*C+c,m=(C-1)/2
const s={C,R,lieu:id,decor:terrain(id,C,R).join(''),cases:Array(C*R).fill(null),base:[],sources:[{k:K(m,1)},{k:K(m,R-2)}],phase:0,pas:0,fin0:4320}
const L=LUM_JOUR,u=desU(s),P=(c,r)=>[px(s,c+0.5),py(s,r+0.5)],coins=[[1,1,ART_TOI],[C-2,R-2,ART_RIVAL]]
g.push();g.translate(50,50);g.scale(0.6,0.64);g.translate(-160,-(py(s,0)+py(s,R))/2)
desPage(g,s,L)
for(const[c,r,q]of coins){const p=P(c,r);artCour(g,p[0],p[1],u*3,u*3,q,3)}desRelief(g,s,L)
for(const q of s.sources){const p=P(q.k%C,Math.floor(q.k/C));dzSource(g,p[0],p[1],u*1.3,{charge:0.5,t:ART_T,lum:L,graine:q.k,etat:'plein'})}for(const[c,r,q]of coins){const p=P(c,r);dzCoeur(g,p[0],p[1],u*1.1,artDe(q,{pv:24,max:24}))}g.pop()}// Sans valeur : une carte d'état-major. Des courbes autour d'un sommet, un cours d'eau, un fortin. Aucun des cinq lieux n'a les trois.
function artCarte(g){g.fade(lumPave(50,50,94,86,8),'#33424f','#141c25',0.9)
g.path(lumPave(50,50,94,86,8),'#5d7282',1.2,true)
g.path([[79,8],[70,24],[77,42],[64,60],[70,76],[62,92]],'#4f9ad6',6)
for(const[k,e]of[[1,1.6],[0.66,2],[0.33,2.6]])g.path(lumTache(36,38,27*k,23*k,14,5,0.3),k<0.5?'#ffd38a':'#a9bccb',e,true)
artPieces(g,40,70,34,ART_CHATEAU(ART_M.acier))}// La taille : un morceau du vrai plateau, deux camps à ses bouts, et une cote fine le long du côté qui grandit. De 17 à 21 l'écart vrai ne se verrait pas :
// on compte les travées, une de plus par cran. haut : elles s'empilent au lieu de se suivre.
// NOTE 2026-12-29 (2.16.0) : un pavé brun barré d'une grosse flèche orange se lisait comme un colis.
function artTaille(g,haut,pans,max){const w=92/max,l=pans*w,x0=50-l/2,L=LUM_JOUR,[x,y,a,b]=haut?[22,x0,56,l]:[x0,22,l,56],P=(t,v)=>(haut?[v,t]:[t,v])// Ce qu'on pourrait encore ouvrir : les coins du plus grand terrain
lumEquerres(g,50,50,haut?60:94,haut?94:60,10,'#5d7282',2)
lumSol(g,x,y,a,b,L,{u:9,graine:4})
g.alpha(0.55);for(let i=1;i<pans;i++){const t=x0+i*w;g.line(...P(t,22),...P(t,78),L.trait,0.9)}g.alpha(1)
const c=Math.min(20,l*0.44)
for(const[t,v,q]of[[x0+c*0.62,36,ART_TOI],[x0+l-c*0.62,64,ART_RIVAL]]){const[X,Y]=P(t,v);artCour(g,X,Y,c,c,q,2.4);dzCoeur(g,X,Y,c*0.42,artDe(q,{pv:24,max:24,taille:1.6}))}// La cote, comme sur un plan : deux butées, un trait
const v=haut?88:90,F=(p,q,e)=>g.line(...P(...p),...P(...q),D.ambre,e)
F([x0+0.8,v],[x0+l-0.8,v],1.6);F([x0+0.8,v-4],[x0+0.8,v+4],1.8);F([x0+l-0.8,v-4],[x0+l-0.8,v+4],1.8)}// La flèche à deux pointes, au centre : demi-longueur l, demi-épaisseur e.
function artDouble(g,haut,l,e){const t=Math.min(l*0.8,e*2),P=[[-l,0],[-l+t,-t],[-l+t,-e],[l-t,-e],[l-t,-t],[l,0],[l-t,t],[l-t,e],[-l+t,e],[-l+t,t]]
g.fade(P.map((q)=>[50+(haut?q[1]:q[0]),50+(haut?q[0]:q[1])]),...ART_M.ambre,1.1)}// Sans valeur : la flèche seule entre deux murs qu'on écarte. Jamais une des tailles (Y28).
function artCote(g,haut){const mur=(x,y,w,d)=>g.fade(lumPave(x,y,w,d,1.5),...ART_M.acier,0.7)
if(haut){mur(50,7,72,8);mur(50,93,72,8)}else{mur(7,50,8,72);mur(93,50,8,72)}artDouble(g,haut,36,10)}// Des caisses comptées, de plus en plus serrées : aucune (une seule, barrée), deux, cinq, douze, vingt-cinq.
const ART_ROCS={aucune:[76,[[48,52]]],peu:[50,[[26,52],[74,52]]],normal:[36,[[22,24],[78,24],[50,52],[22,80],[78,80]]],beaucoup:[25,[16,39,62,85].flatMap((y)=>[20,50,80].map((x)=>[x,y]))],partout:[18,[14,33,52,71,90].flatMap((y)=>[13,31.5,50,68.5,87].map((x)=>[x,y]))],}
function artRochers(g,v){const[u,l]=ART_ROCS[v]||[92,[[48,52]]]
dzCaisses(g,l.map((q,i)=>[q[0],q[1],v&&v!=='aucune'?i*13+23:16]),u,LUM_JOUR)
if(v==='aucune')artRaye(g,50,52,40)}// Un niveau : le lieu de son chapitre à son heure, ce qui y attend sur la route, et six crans pour dire où l'on en est. Le sixième de chaque
// chapitre montre son boss.
const ART_CHAP=[['verger',['T','TT','TTT','TR','RTR'],'tertre'],['gues',['P','CP','CTC','TV','VCR'],'rives'],['lanternes',['PP','TE','EF','FPF','EFT'],'lune'],['vents',['O','OP','OTV','OFO','VOE'],'creux']]
const ART_CIEL=[LUM_JOUR,lumA(1.05),LUM_NUIT,lumA(1.9)]
const ART_GROS={P:0.82,O:0.82,C:0.86,R:0.86,V:0.86}// Le décor d'un chapitre, en haut de sa tuile : des sapins, la rivière, une rangée de balises dans la nuit, des pics enneigés. Il se reconnaît sans
// mot, et laisse la route libre.
const ART_FONDS=[(g,L)=>{for(const[x,y,h]of[[12,31,20],[25,27,16],[78,29,18],[90,35,23]])lumSapin(g,x,y,h,x,L);lumRoche(g,55,26,11,4,L,0.8)},(g,L)=>{const P=[[0,16],[30,13],[62,22],[100,17],[100,36],[60,41],[32,31],[0,34]];g.poly(P.map((q)=>[q[0],q[1]+2]),desMix(L.page,L.clair,0.4));g.fade(P,D.eau[1],D.eau[2],1.2);for(const[x,y,l]of[[18,22,9],[52,30,11],[80,25,8]])g.blade(x-l,y,x+l,y,D.eau[3],1.2,0.2)},(g,L)=>{for(const[x,y]of[[14,30],[50,24],[86,30]]){g.light(x,y-11,19,D.ambre,0.6);lumTube(g,x,y,x,y-12,2.2,1.6,L.mat.acier);g.fade(lumPave(x,y-13.5,6,5,1),'#ffe3a1','#ff9a1f')}},(g,L)=>{for(const[x,y,r]of[[18,38,17],[80,40,20],[48,33,14]])lumRoche(g,x,y,r,x,L,1.5,lumMat(L,'roche'),true)},]
function artNiveau(g,n){if(!n){artMarches(g);return}const c=Math.floor((n-1)/6),i=(n-1)%6,q=ART_CHAP[c],L=ART_CIEL[c],sombre=c===2
lumSol(g,0,0,100,100,L,{u:13,graine:c*9+2})
ART_FONDS[c](g,L)
const route=[[0,60],[30,62],[62,54],[100,57]]
g.alpha(0.55);g.path(route,L.page3,27);g.alpha(0.3);g.path(route,L.clair,21);g.alpha(1)
if(i===5){g.light(50,58,40,D.danger,0.4);artBoss(g,q[2],50,72,14.5,L)}else{const qui=q[1][i].split(''),m=qui.length,u=[0,38,27,20][m]
qui.forEach((e,j)=>dtePli(g,50+(j-(m-1)/2)*30,70+(j%2)*3,u*(ART_GROS[e]||1),{g:e,etat:'',sens:[1,0],pas:0.35+j,sombre,lum:L}))}g.fadeRect(0,82,100,18,'#0b0f14','#06080b')
for(let k=0;k<6;k++){const x=6+k*15;if(k===i)g.light(x+6.5,91,10,D.ambre,0.7);g.rect(x,k===i?86.5:88.5,13,k===i?9:5,k<i?'#b87424':k===i?'#ffd082':'#33414e')}}// Sans valeur : des paliers d'acier, et la balise rouge allumée sur le dernier : là-haut attend le boss.
function artMarches(g){for(let i=0;i<4;i++){const x=15+i*23,h=12+i*15;lumMasse(g,lumPave(x,88,22,11,1.5),h,LUM_JOUR.mat.acier);g.rect(x-9,91-h,18,2.4,D.ambre)}lumTube(g,84,31,84,14,3.4,2.4,LUM_JOUR.mat.acier);g.light(84,12,24,D.danger,0.75);g.fade(lumPave(84,11,12,11,3),'#ff9c8c','#dc2f25',1.2)}const ART_BOSS={tertre:1,rives:1.35,lune:1.2,creux:0.95}// ---------- Étape Règles : la partie ----------
// Quand vient la nuit : le même horizon, le jour à gauche, la nuit à droite, et le bord net entre les deux. L'image dit plus tôt ou plus tard, jamais
// l'heure : à parts vraies (38, 57, 70), les trois tuiles se ressemblaient.
const ART_JOUR={tot:27,normale:50,tard:73}
const ART_CRETES=[[0,66],[12,55],[21,61],[36,46],[47,58],[58,52],[73,63],[86,50],[100,60]]
function artFin(g,v){const f=v?ART_JOUR[v]:0,coupe=(P,de,a)=>P.map((q)=>[Math.max(de,Math.min(a,q[0])),q[1]])
g.fadeRect(0,0,100,100,'#1c2c44','#070b13')
const r=v?Math.min(19,(100-f)*0.33):27,lx=v?(f+101)/2:50,ly=v?27:32
g.light(lx,ly,r*2.2,'#8fb4d8',0.5);g.fade(artLune(lx,ly,r),...ART_M.lune,1)
g.fade(ART_CRETES.concat([[100,100],[0,100]]),'#22303f','#06090d')
if(!v){g.fade(lumPave(50,82,34,17,2),'#8fa3b3','#3f4f5f');g.light(50,82,26,D.lueur,0.45);lumEquerres(g,50,82,38,21,7,D.lueur,1.8);return}g.fadeRect(0,0,f,100,'#ffbf73','#c65a2c')
const R=Math.min(15,f*0.36)
g.light(f/2,40,R*2.6,D.lueur,0.9);g.circle(f/2,40,R,'#fff4dc')// Les mêmes crêtes au jour : seul l'éclairage change, le lieu est le même
g.fade(coupe(ART_CRETES,0,f).concat([[f,100],[0,100]]),'#94573a','#3a2320')
g.rect(f-1.1,0,2.2,100,D.creme)}// Des coffres fermés, comptés ; ouvert et porteur d'un module, c'est l'option elle-même.
const ART_COFFRES={aucun:[72,[[50,50]]],rares:[82,[[50,50]]],normal:[49,[[26,50],[74,50]]],foison:[35,[[21,22],[79,22],[50,50],[21,78],[79,78]]]}
function artAtouts(g,v){const[u,l]=ART_COFFRES[v]||[84,[[50,54]]]
for(const[x,y]of l)dzCoffre(g,x,y,u,artDe(ART_TOI,{max:3,pv:3,graine:x,atout:v?undefined:'froisse'}))
if(v==='aucun')artRaye(g,50,50,40)}// Sept secteurs pour 28 secondes : chacun en vaut 4. Autant de secteurs allumés, autant de temps.
function artChrono(g,v){const n=Math.round((v||0)/4),P=(r,a)=>[50+Math.cos(a)*r,54+Math.sin(a)*r]
g.fade(lumPave(50,6,17,10,2),...ART_M.acier,1.2)
g.circle(50,54,45,'#5b6a76');g.fade(artRond(50,54,43,36),'#26323c','#131b22',1)
if(!n){// Sans valeur : un cadran nu, ses crans et son aiguille
for(let i=0;i<12;i++){const a=i/12*LUM_TOUR,k=i%3?34:29;g.line(...P(k,a),...P(39,a),i%3?'#7d8a94':D.creme,i%3?2.4:4.4)}g.blade(...P(9,2.35),...P(34,-0.79),D.ambre,7,1.5);g.circle(50,54,6,D.creme);return}// Une seule teinte à toute valeur : peu de temps se lit au nombre de parts, jamais à un rouge (Y31)
for(let i=0;i<7;i++){const a=-Math.PI/2+i/7*LUM_TOUR+0.06;g.fade(artBande(50,54,39,21,a,a+LUM_TOUR/7-0.12,7),...(i<n?ART_M.ambre:['#303c46','#1f2830']),1)}const a=-Math.PI/2+n/7*LUM_TOUR
g.blade(50,54,...P(40,a),D.creme,5.5,2);g.circle(50,54,6,D.creme)}// Les vrais automates, de plus en plus nombreux et de plus en plus gros (D-485), sous un ciel qui tombe.
const ART_FOULE={tranquille:[0.35,[['T',50,78,54]]],vive:[1.1,[['T',28,74,38],['C',70,80,34]]],rude:[1.9,[['P',72,54,25],['T',28,48,31],['C',30,90,29],['V',72,90,30]]],terrible:[3,[['T',17,93,25],['R',50,95,22],['V',82,93,23]]],}
function artDifficulte(g,v){// Sans valeur : le vrai Marcheur, et toute l'échelle allumée à côté. Aucune des quatre foules, qui aurait l'air déjà choisie (Y28).
if(!v){const L=lumA(0.75)
lumSol(g,0,0,100,100,L,{u:14,graine:5});g.light(38,52,46,L.clair,0.35)
dtePli(g,35,82,49,{g:'T',etat:'',sens:[1,0],pas:0.35,lum:L})
g.fadeRect(76,0,24,100,'#0b0f14','#06080b')
;['#ffd489','#ffae4a','#ff7a3a','#f0352b'].forEach((c,i)=>{const w=7+i*3,y=80-i*22;g.light(88,y,12,c,0.35);g.fade(lumPave(88,y,w,13,1.5),c,desMix(c,'#7d1a14',0.35),1.2)})
return}const[h,l]=ART_FOULE[v],L=lumA(h),dur=v==='terrible'
lumSol(g,0,0,100,100,L,{u:14,graine:5})
if(dur){g.light(50,46,46,D.danger,0.5);dteBoss(g,50,66,16.5,'tertre',{g:'tertre',etat:'marche',pv:9,max:9,x:0,y:0,i:0,t:0,n:1},{taille:1.12,pas:0.3,lum:L})}for(const[e,x,y,u]of l)dtePli(g,x,y,u,{g:e,etat:'',sens:[x>55?-1:1,0],pas:0.35,sombre:h>2,lum:L})}// ---------- Étape Règles : la mort ----------
// Les six modules ensemble, sans coffre : cette tuile-là dit lesquels, celle d'à côté dit combien.
function artSorts(g){ATO_CLES.forEach((cle,i)=>artSort(g,cle,18+(i%3)*32,33+Math.floor(i/3)*34,16))}// Ce qu'on lâche en tombant : quatre places. Au sol, la plaque d'acier est là ; gardée, il n'en reste que la place. Rien du tout : la même plaque, barrée, comme partout.
// NOTE 2026-12-28 (D-330) : quatre plaques et rien d'autre. Un personnage couché prenait la moitié de l'image, et on ne comptait plus.
function artPerte(g,v){const n={quart:1,moitie:2,troisquarts:3,tout:4}[v]
if(!v){artPic(g,'butin',50,50,96);return}if(!n){dzCarton(g,50,42,104,3);artRaye(g,50,52,40);return}for(let i=0;i<4;i++){const x=26+(i%2)*48,y=27+Math.floor(i/2)*46
lumEquerres(g,x,y,42,40,9,i<n?D.ambre:'#465562',2.2)
if(i<n){g.light(x,y,21,D.ambre,0.4);dzCarton(g,x,y-7,48,3)}}}// L'attente : l'anneau de qui revient, découpé à la seconde. Trois, cinq ou neuf crans de la même taille.
function artAttente(g,v){const n={court:3,moyen:5,long:9}[v],k=9,qui=(u)=>artPieces(g,50,51,u,[[ART_M.acier,ART_BUSTE(0,0,1)]])// Sans valeur : il revient, la flèche en boucle autour de lui
if(!n){artPieces(g,50,50,116,[[ART_M.ambre,artFleche(artArc(0,0,0.36,-0.9,-5.9,19),0.036,2.6)]]);qui(44);return}for(let i=0;i<k;i++){const a=-Math.PI/2+i/k*LUM_TOUR+0.06;g.fade(artBande(50,50,47,14,a,a+LUM_TOUR/k-0.12,6),...(i<n?ART_M.ambre:['#33404b','#222b34']),1)}qui(46)}// ---------- Étape Stats ----------
// NOTE 2026-12-28 (D-330, SPEC §46.10) : une quantité est un seul picto répété, sans décor ni personnage, sur la tuile nue.
// Avant, un Skin, des traits et des chevrons disaient la vitesse, une page quadrillée les mouvements : deux images pour une statistique.
const ART_RANGS={2:[47,[[25.5,50],[74.5,50]]],3:[45,[[26,28],[74,28],[50,73]]],4:[45,[[26,27],[74,27],[26,74],[74,74]]],5:[37,[[21,21],[79,21],[50,50],[21,79],[79,79]]]}
function artCoeur(g,v){// Le picto sous un pseudo : le fortin et un seul grand cœur, qu'on lit à 14 px ; le nombre est écrit à côté.
if(v===undefined){artPieces(g,49,46,78,ART_CHATEAU(ART_M.acier));artPieces(g,71,69,56,ART_PICS.coeurs());return}const R=ART_RANGS[v]
for(const[x,y]of R[1])artPieces(g,x,y,R[0],ART_PICS.coeurs())}// Vitesse et Mouvements sont la même statistique (§46.8) : cinq barrettes penchées vers l'avant, allumées une à une, au même endroit dans les deux modes.
// NOTE 2026-12-29 (D-615) : le picto speed du SDK posait ici de gros carrés vert bonbon cernés de noir, qui ne disaient rien. Il reste celui des fiches.
// Sans valeur : un cadran et son aiguille ; une jauge à trois barrettes aurait l'air d'un choix déjà fait (Y28).
function artCrans(g,n){if(!n){for(let i=0;i<9;i++){const a=Math.PI*(0.8+i*0.175),r=i%2?40:46,p=(d)=>[50+Math.cos(a)*d,58+Math.sin(a)*d];g.poly(artBarre(...p(33),...p(r),i%2?4:6.5),i>5?ART_M.soin[1]:'#93a4b1')}g.blade(41,67.5,77,30,'#e9eff3',8,1.6);g.fade(artRond(50,58,8.5,8),...ART_M.tole,0.9)
return}const w=14,pas=17,h=52,p=13,c=3.4
for(let i=0;i<5;i++){const x=2.5+i*pas,y=50-h/2,k=p*c/h
g.fade([[x+p-k,y+c],[x+p+c,y],[x+p+w,y],[x+w+k,y+h-c],[x+w-c,y+h],[x,y+h]],...(i<n?['#83e3aa','#2f9f62']:['#475662','#303c46']),1.2)}}// Des sentinelles comptées, en grand ; aucune : la même, barrée.
const ART_POSTES={0:[66,[[42,70]]],2:[46,[[20,61],[68,61]]],4:[34,[[22,36],[71,36],[22,86],[71,86]]]}
function artGardes(g,v){const[u,P]=ART_POSTES[v===undefined?0:v]
dzGardes(g,P.map(([x,y])=>[x,y,u,artDe(ART_COMMUN,{pv:2,max:2,sens:1,avec:0})]))
if(v===0)artRaye(g,50,52,40)}// ---------- Objets, métiers, sources d'or ----------
// Le fond dit la famille : violet, un module ; écusson de tôle, un métier ; terre au soleil, ce qu'on bâtit ; terre à l'heure bleue,
// un automate ; nuit, un boss. Ce qu'on ramasse et les signes du bandeau sont seuls (Y32) : à 10 px, un cadre leur prenait la moitié de la place.
const ART_TUILE={papier:ART_PAGE.jour,gris:ART_PAGE.eau,nuit:ART_PAGE.nuit,noir:'#121a22'}
function artTuile(g,teinte){if(teinte===ART_TUILE.noir)g.fade(lumPave(50,50,98,98,11),'#2a3843','#121a22',0.9);else artSol(g,50,50,98,98,teinte,5,11)}// Un boss au repos, comme sur le terrain. ART_PLEIN : une lumière franche, toutes ses tôles tirées vers le clair, pour un signe posé sur un panneau sombre.
const artBoss=(g,b,x,y,u,lum)=>dteBoss(g,x,y,u,b,{g:b,etat:'marche',pv:9,max:9,x:0,y:0,i:0,t:0,n:1},{taille:ART_BOSS[b],pas:0.3,lum})
const ART_PLEIN=Object.assign({},LUM_JOUR,{sa:0.001,mat:Object.fromEntries(LUM_NOMS.map((k)=>[k,LUM_MAT[k].map((c,i)=>desMix(c,'#fff3de',[1,0.84,0.6,0.12,1][i]))]))})
const ART_NOMME={tertre:[48,84,20],rives:[44,88,18.5],lune:[49,90,21],creux:[51,94,18]}
const ART_ENNEMIS={terne:'T',trottin:'T',rongemur:'R',plumet:'P',chipeur:'C',pavois:'V',eteignoir:'E',fouisse:'F',fronde:'O'}// Où se pose chaque automate dans sa tuile, et de quelle taille : [x, y, u].
const ART_CADRE={T:[49,84,62],P:[49,98,42],C:[46,86,52],R:[41,80,45],V:[48,84,53],O:[48,87,44],E:[50,87,51],F:[42,81,53]}
function artItem(g,id){// Dit une fois pour toutes : sans opacité à lui, un dessin garde celle de son voisin, et le premier cœur perdu d'une fiche paraissait plein.
g.alpha(1)
const o=(e={})=>artDe(ART_TOI,e),v=ART_METIERS.indexOf(id)
if(ART_SORTS[id]){artSort(g,id,50,50,50);return}if(v>0){artMetier(g,v,50,50,47);return}if(ART_VRAIS[id]){artPic(g,id,50,50,id==='lueur'?92:98);return}// Une lueur derrière un croissant et une lampe : elle dit la nuit avant la forme
if(id==='noir'||id==='force')g.light(48,50,50,'#8fb4d8',0.35)
if(id==='lanterne')g.light(50,28,34,D.ambre,0.5)
if(ART_PICS[id]){artPic(g,id,49.5,49.5,86);return}if(id==='boss'){artTuile(g,ART_TUILE.nuit);g.light(50,56,46,D.danger,0.3);artBoss(g,'tertre',48,81,18.5,LUM_SOIR);return}// Le signe d'un boss se lit d'abord dans le bandeau, à vingt pixels : pas de fond, toute la place, sa tôle au plein jour
if(DTE_BOSS[id]){const[x,y,u]=ART_NOMME[id];artBoss(g,id,x,y,u,ART_PLEIN);return}const E=ART_ENNEMIS[id]
if(E){const[x,y,u]=ART_CADRE[E];artTuile(g,ART_TUILE.gris);g.light(50,50,46,'#9fb4c8',0.28);dtePli(g,x,y,u,{g:E,etat:'',sens:[1,0],pas:0.35});return}if(id==='nuit'){artAbri(g);return}// Bâti et posé : le vrai dessin de la partie, sans rien autour, pour qu'on reconnaisse au sol ce qu'on a lu ici. Une clé inconnue ne peint rien, pas
// même son sol : un carré de terre vide avait l'air d'une image qui n'a pas chargé, et passait le contrôle (Q8).
const F={mur:()=>dzMur(g,50,55,82,o({pv:3,max:3}),0),tourelle:()=>dzTourelle(g,34,60,62,o({niv:1,vise:0,charge:1,pv:4,max:4})),mine:()=>dzMine(g,51,60,62,o({charge:1,pv:3,max:3})),piege:()=>dzPiege(g,50,50,84,o({})),rocher:()=>dzRocher(g,48,47,76,o({graine:16})),coffre:()=>{g.light(50,50,48,D.module,0.45);dzCoffre(g,50,47,64,o({atout:'cle',max:3,pv:3}))},coeur:()=>dzCoeur(g,50,64,60,o({pv:24,max:24,nu:true})),socle:()=>artTapis(g),garde:()=>dzGarde(g,44,66,60,artDe(ART_COMMUN,{pv:2,max:2,sens:1,avec:0})),}[id]
if(F){artTuile(g,ART_TUILE.papier);F()}}// La dernière place : le carré éclairé, quelqu'un dedans, quatre flèches qui y mènent. Dehors, on perd de la vie.
function artAbri(g){artTuile(g,ART_TUILE.noir)
g.fade(lumPave(50,50,52,52,3),LUM_JOUR.page,LUM_JOUR.page2,0.8);g.light(50,48,34,D.lueur,0.5)
lumEquerres(g,50,50,54,54,13,D.lueur,3.2)
artPieces(g,50,51,42,[[ART_M.acier,ART_BUSTE(0,0,1)]])
for(let i=0;i<4;i++){const b=i/4*LUM_TOUR;g.poly(artVa([[-7,-10],[8,0],[-7,10]],50+Math.cos(b)*37,50+Math.sin(b)*37,0.95,b+Math.PI),D.ambre)}}// Le rond de métier : une dalle ronde et les trois écussons qu'on y choisit.
function artTapis(g){g.fade(lumRond(16,45).map((q)=>[50+q[0],50+q[1]]),'#4a5560','#151b21',0.9)
g.ring(50,50,38,D.ambre,2.4)
for(const[x,y,k]of[[50,31,1],[33,60,2],[67,60,3]])artMetier(g,k,x,y,14.5)}// NOTE 2026-12-29 (2.16.0) : la couverture et les trois images de mode sont en 89, bâties en volume ; les deux images d'astuces (tip:), que rien ne
// déclarait, sont retirées : une astuce change avec le mode, et leur clé non.
// ---------- La porte d'entrée : art.draw ----------
// Une option seule montre ce qu'on règle, jamais une de ses valeurs : sa tuile aurait l'air déjà choisie (Y28). Une clé inconnue ne dessine rien : le contrôle du SDK la refuse (Q8), on le sait donc.
function artDessine(g,key,a){const p=key.split(':'),q=(p[1]||'').split('='),v=q[1],n=v===undefined?undefined:+v
if(p[0]==='opt'){const F={lieu:()=>(v?artLieu(g,v):artCarte(g)),largeur:()=>(n?artTaille(g,false,n-2,4):artCote(g,false)),hauteur:()=>(n===undefined?artCote(g,true):artTaille(g,true,n+1,3)),rochers:()=>artRochers(g,v),niveau:()=>artNiveau(g,n),fin:()=>artFin(g,v),atouts:()=>artAtouts(g,v),chrono:()=>artChrono(g,n),difficulte:()=>artDifficulte(g,v),perte:()=>artPerte(g,v),sorts:()=>(v?artItem(g,v):artSorts(g)),attente:()=>artAttente(g,v),coeur:()=>artCoeur(g,n),vitesse:()=>artCrans(g,n),mouvements:()=>artCrans(g,n),gardes:()=>artGardes(g,n)}
if(F[q[0]])F[q[0]]()}const M={battle:couBattle,tours:couTours,aventure:couAventure}
if(p[0]==='mode'&&M[p[1]])M[p[1]](g)
if(p[0]==='cover')couCouverture(g)
if(p[0]==='item'||p[0]==='signe')artItem(g,q[0])}// ---------- 89 : les grandes images, couverture et modes (préfixe cou) ----------
// artDessine (88) appelle couCouverture pour la clé 'cover', couBattle, couTours et couAventure pour les trois modes.
// NOTE 2026-12-29 (2.16.0, D-615) : l'ancienne couverture montrait un personnage de face devant un château de carton. Une affiche se regarde à
// hauteur d'homme, là où la partie se voit de haut : les mêmes engins, fortins et tourelles y sont donc bâtis en volume, puis vus par une caméra.
// Ces images sont fixes et rendues d'avance par la fabrique : leur calcul ne pèse sur aucune partie. Rien n'y est tiré au hasard (Q6).
const COU_LOIN=0.05                                                      // plus près que cela, un point passerait derrière la caméra
const couPt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const couMoins=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const couUn=(a)=>{const n=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/n,a[1]/n,a[2]/n]}
const couCroix=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const couEntre=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k)
const couRgb=(h)=>{const p=parseInt(h.slice(1,7),16);return[(p>>16)/255,(p>>8&255)/255,(p&255)/255]}
const couHex=(c)=>'#'+(0x1000000+c.reduce((s,v)=>s*256+Math.round(255*Math.max(0,Math.min(1,v))),0)).toString(16).slice(1)// Une scène : l'œil, sa visée (lacet, tangage), sa focale en points, où tombe le centre ; puis le soleil (vers lui), et l'air qui éloigne.
// x va à droite, y au fond, z en haut ; une unité vaut à peu près un mètre.
function couScene(o){const S=Object.assign({oeil:[0,0,2],lacet:0,tang:0,f:260,cx:160,cy:90,soleil:[-0.6,0.7,0.3],feu:[1.5,0.85,0.45],ciel:[0.34,0.36,0.5],rebond:[0.2,0.13,0.1],air:[0.75,0.42,0.3],loin:90,trait:'#ffe2b0',lisere:0.95,appoint:[-0.5,-0.6,0.62],froid:[0.3,0.34,0.46],lampes:[],corps:[]},o)
S.soleil=couUn(S.soleil);S.appoint=couUn(S.appoint)
const cl=Math.cos(S.lacet),sl=Math.sin(S.lacet),ct=Math.cos(S.tang),st=Math.sin(S.tang)
S.vise=(q)=>{const x=q[0]-S.oeil[0],y=q[1]-S.oeil[1],z=q[2]-S.oeil[2],X=x*cl-y*sl,Y=x*sl+y*cl;return[X,Y*ct+z*st,z*ct-Y*st]}// Un point de la scène devient [x, y, points par unité] à l'écran.
S.voit=(q)=>{const v=S.vise(q),d=Math.max(COU_LOIN,v[1]),k=S.f/d;return[S.cx+v[0]*k,S.cy-v[2]*k,k]}
return S}// Ce que renvoie une matière en un point : le ciel d'en haut, le sol d'en bas, le soleil, les lampes, puis l'air entre l'œil et elle.
function couLueur(S,q,n,M){const o=S.oeil,w=S.soleil,haut=0.55+0.45*n[2],bas=0.5-0.5*n[2],s=Math.max(0,couPt(n,w)),L=[0,0,0],C=[0,0,0]// Le métal accroche le contre-jour : rasant, il renvoie le soleil même quand la face lui tourne presque le dos.
let e=0
if(s>0){const v=couUn(couMoins(o,q)),m=couUn([v[0]+w[0],v[1]+w[1],v[2]+w[2]]);e=M.b*Math.pow(Math.max(0,couPt(n,m)),9)}// Un appoint froid, du côté de l'œil : à contre-jour, une plaque peinte doit rester de sa couleur.
const ap=Math.max(0,couPt(n,S.appoint));for(let i=0;i<3;i++)L[i]=S.ciel[i]*haut+S.rebond[i]*bas+S.feu[i]*s+S.froid[i]*ap
for(const l of S.lampes){const x=l.p[0]-q[0],y=l.p[1]-q[1],z=l.p[2]-q[2],d=Math.hypot(x,y,z),r=d/l.r,k=Math.max(0,0.25+0.75*(n[0]*x+n[1]*y+n[2]*z)/(d||1))/(1+r*r*r)
for(let i=0;i<3;i++)L[i]+=l.c[i]*k}// Une peinture garde sa teinte sous toutes les lumières : la dragée devenait mauve à l'ombre, et l'on ne savait plus à qui était la tour.
if(M.p){const m=L[0]*0.4+L[1]*0.45+L[2]*0.15;const e=m>0.72?(0.72+(m-0.72)*0.22)/m:1;for(let i=0;i<3;i++)L[i]=1.4*e*(L[i]+(m-L[i])*0.78)}// Au ras du sol, le ciel n'entre pas : les pieds des choses s'assombrissent, elles pèsent.
const pied=0.6+0.4*Math.min(1,Math.max(0,q[2])/1.6),air=1-Math.exp(-Math.hypot(q[0]-o[0],q[1]-o[1])/S.loin)
for(let i=0;i<3;i++)C[i]=(M.c[i]*L[i]*pied+S.feu[i]*e)*(1-air)+S.air[i]*air
return C}// Les matières : c sa couleur, b ce qu'elle renvoie, e une lumière propre (rien ne l'éclaire ni ne l'éteint).
const couMat=(h,b=0.25,e=false)=>({c:couRgb(h),h,b,e})
const COU_M={tole:couMat('#56616b',0.4),nuit:couMat('#2c343b',0.35),acier:couMat('#98a4ad',0.75),beton:couMat('#8a8680',0.1),beton2:couMat('#615f5e',0.08),pneu:couMat('#1d2125',0.16),roche:couMat('#8a6a50',0.05),roche2:couMat('#6b5346',0.05),rouille:couMat('#6d5644',0.25),noir:couMat('#0b0e12',0.05),feu:couMat('#ff8a3c',0,true),blanc:couMat('#fff1d6',0,true),rouge:couMat('#ff4438',0,true),ambre:couMat('#ffb445',0,true),boue:couMat('#5b4232',0.02),eclat:couMat('#9aa5ac',0.5),vitre:couMat('#ffc26a',0,true),}// La peinture d'un camp : sa couleur, un quart de vivacité en moins. À pleine couleur, une tôle devient du plastique et l'engin un jouet.
const couSourd=(h,k)=>{const c=couRgb(h),m=c[0]*0.3+c[1]*0.59+c[2]*0.11;return couHex(c.map((v)=>(v+(m-v)*k)*0.94))}
const couPeint=(T)=>Object.assign(couMat(couSourd(T.v,0.26),0.3),{p:true})// ---------- Les corps : toujours convexes, ce qui suffit pour cacher et trier ----------
// v ses sommets, f ses faces (listes de rangs, dans n'importe quel sens : la normale se tourne vers le dehors).
function couCorps(v,f,M,o){return Object.assign({v,f,M},o)}// Une emprise convexe P (x, y) montée de z0 à z1 ; k : son haut rétréci autour de son centre, dx, dy : son haut décalé.
function couPrisme(P,z0,z1,M,k=1,dx=0,dy=0){const n=P.length,mx=P.reduce((s,q)=>s+q[0],0)/n,my=P.reduce((s,q)=>s+q[1],0)/n
const v=P.map((q)=>[q[0],q[1],z0]).concat(P.map((q)=>[mx+(q[0]-mx)*k+dx,my+(q[1]-my)*k+dy,z1])),f=[P.map((q,i)=>i),P.map((q,i)=>i+n)]
for(let i=0;i<n;i++)f.push([i,(i+1)%n,(i+1)%n+n,i+n])
return couCorps(v,f,M)}const couBloc=(x,y,w,d,z0,z1,M,c=0,k=1,dx=0,dy=0)=>couPrisme(lumPave(x,y,w,d,c),z0,z1,M,k,dx,dy)// Un profil convexe (x, z) étiré de y0 à y1 : coques, têtes de tourelle, ailes.
function couProfil(P,y0,y1,M,k=1){const C=couPrisme(P,y0,y1,M,k);C.v=C.v.map((q)=>[q[0],q[2],q[1]]);return C}// Un tube de a vers b, de rayon r puis s, à n pans.
function couTube(a,b,r,s,M,n=8){const u=couUn(couMoins(b,a)),t=couUn(couCroix(u,Math.abs(u[2])>0.9?[1,0,0]:[0,0,1])),w=couCroix(u,t),v=[],f=[[],[]]
for(const[c,e]of[[a,r],[b,s]])for(let i=0;i<n;i++){const g=(i+0.5)/n*LUM_TOUR,x=Math.cos(g)*e,y=Math.sin(g)*e;v.push([0,1,2].map((j)=>c[j]+t[j]*x+w[j]*y))}for(let i=0;i<n;i++){f[0].push(i);f[1].push(i+n);f.push([i,(i+1)%n,(i+1)%n+n,i+n])}return couCorps(v,f,M)}// Une plaque posée sur une surface plane : quatre coins ou plus, à peine décollée le long de sa normale.
function couPlaque(P,M,e=0.03){let n=couUn(couCroix(couMoins(P[1],P[0]),couMoins(P[2],P[0])));const m=P.length
if(e<0){n=n.map((v)=>-v);e=-e}const f=[P.map((q,i)=>i),P.map((q,i)=>i+m)]
for(let i=0;i<m;i++)f.push([i,(i+1)%m,(i+1)%m+m,i+m])
return couCorps(P.map((q)=>q.map((c,i)=>c+n[i]*0.004)).concat(P.map((q)=>q.map((c,i)=>c+n[i]*e))),f,M,{mince:true})}// Une plaque peinte qui a servi : sa face, et la tôle à nu là où elle a pris des coups. Q : ses quatre coins ; n éclats, toujours aux mêmes endroits.
function couUsee(Q,T,graine,n=4,e=0.04){const N=couUn(couCroix(couMoins(Q[1],Q[0]),couMoins(Q[2],Q[0]))),L=[couPlaque(Q,couPeint(T),e)],P=(u,v)=>couEntre(couEntre(Q[0],Q[1],u),couEntre(Q[3],Q[2],u),v).map((c,i)=>c+N[i]*(e+0.004))
for(let i=0;i<n;i++){const r=(j)=>desRnd(graine+i*5+j),bord=i%2,u=bord?0.12+0.76*r(1):r(1)<0.5?0.03:0.86,v=bord?(r(2)<0.5?0.02:0.84):0.15+0.6*r(2),l=bord?0.06+0.1*r(3):0.1,h=bord?0.12:0.1+0.16*r(3)
L.push(couPlaque([P(u,v),P(u+l,v+h*0.2),P(u+l*0.8,v+h),P(u+l*0.15,v+h*0.75)],COU_M.eclat,0.012))}return L}// Pose une liste de corps : grossie de k, cabrée de tang (autour de y), roulée, tournée de lacet, puis déplacée en (x, y, z).
function couPose(L,x,y,z,lacet=0,k=1,tang=0,roulis=0){const c=Math.cos(lacet),s=Math.sin(lacet),a=Math.cos(tang),b=Math.sin(tang),e=Math.cos(roulis),h=Math.sin(roulis)
const T=(q)=>{const Y=q[1]*e-q[2]*h,Z=q[1]*h+q[2]*e,X=q[0]*a-Z*b,W=q[0]*b+Z*a;return[x+(X*c-Y*s)*k,y+(X*s+Y*c)*k,z+W*k]}
return L.map((C)=>Object.assign({},C,{v:C.v.map(T),T:C.T?(q)=>T(C.T(q)):T}))}// ---------- Dessiner une scène : trier, éclairer, ombrer ----------
// Les faces d'un corps : leur normale vers le dehors, et si l'œil les voit.
function couFaces(S,C){const m=C.v.reduce((s,q)=>[s[0]+q[0],s[1]+q[1],s[2]+q[2]],[0,0,0]).map((v)=>v/C.v.length)
C.F=C.f.map((I)=>{let n=couCroix(couMoins(C.v[I[1]],C.v[I[0]]),couMoins(C.v[I[2]],C.v[I[0]]))
n=couUn(n);if(couPt(n,couMoins(C.v[I[0]],m))<0)n=n.map((v)=>-v)
const d=couPt(n,C.v[I[0]])
return{I,n,d,vue:couPt(n,S.oeil)-d>1e-6}})
C.P=C.v.map(S.voit)
C.cadre=[Math.min(...C.P.map((q)=>q[0])),Math.min(...C.P.map((q)=>q[1])),Math.max(...C.P.map((q)=>q[0])),Math.max(...C.P.map((q)=>q[1]))]
C.H=lumEnveloppe(C.P.map((q)=>[q[0],q[1]]))
C.B=couBords(C.H)
C.z=Math.hypot(...couMoins(m,S.oeil))}// Deux contours convexes se touchent-ils à l'écran ? Sans quoi leur ordre est indifférent, et l'imposer faisait des boucles.
// NOTE 2026-12-29 : la scène du gagnant se bâtit au chargement (89-scene-fin). Des dizaines de milliers de paires y passent : elle prenait 0,7 s, et le
// validateur, qui coupe à 2 s, refusait le jeu sur une machine chargée. D'où les bords de chaque contour mesurés une fois, et des boucles simples.
const couBords=(P)=>P.map((a,i)=>{const b=P[(i+1)%P.length],nx=b[1]-a[1],ny=a[0]-b[0];let u=-Infinity
for(const q of P)u=Math.max(u,q[0]*nx+q[1]*ny)
return[nx,ny,u-0.02*Math.hypot(nx,ny)]})
function couEcarte(B,Q){const m=Q.length
for(let i=0;i<B.length;i++){const e=B[i],nx=e[0],ny=e[1],u=e[2];let loin=true
for(let j=0;j<m&&loin;j++)loin=Q[j][0]*nx+Q[j][1]*ny>=u
if(loin)return true}return false}const couTouche=(A,B)=>!couEcarte(A.B,B.H)&&!couEcarte(B.B,A.H)// Deux corps convexes disjoints : le plan d'une face les sépare toujours, ou presque. Celui qui est du côté de l'œil se dessine après l'autre.
// Rend 1 si A cache B, -1 si B cache A, 0 si leur ordre est indifférent. Trier par la seule distance mettait les roues devant les ailes.
function couDevant(A,B){if(!couTouche(A,B))return 0
let mieux=Infinity,sens=0
for(let s=1;s>-2;s-=2){const L=(s>0?A:B).F,V=(s>0?B:A).v
for(let i=0;i<L.length;i++){const F=L[i],x=F.n[0],y=F.n[1],z=F.n[2];let e=0
for(let j=0;j<V.length&&e<mieux;j++){const q=V[j],h=F.d-(x*q[0]+y*q[1]+z*q[2]);if(h>e)e=h}if(e<mieux-1e-9){mieux=e;sens=F.vue?-s:s}if(mieux<=1e-9)return sens                                       // un plan net : aucun autre ne fera mieux
}}return mieux<0.12?sens:0                                           // sans plan net, l'ordre d'éloignement suffit
}function couTrie(L){L.sort((a,b)=>b.z-a.z)
const n=L.length,avant=L.map(()=>[])
for(let i=0;i<n;i++){const[x0,y0,x1,y1]=L[i].cadre
for(let j=i+1;j<n;j++){const q=L[j].cadre
if(x1<=q[0]||q[2]<=x0||y1<=q[1]||q[3]<=y0)continue   // presque toutes les paires s'arrêtent ici
const d=couDevant(L[i],L[j]);if(d)avant[d>0?i:j].push(d>0?j:i)}}const vu=Array(n).fill(0),R=[],va=(i)=>{if(vu[i])return;vu[i]=1;for(const j of avant[i])va(j);R.push(L[i])}
for(let i=0;i<n;i++)va(i)
return R}// L'ombre d'un corps, couchée sur le sol à l'opposé du soleil. Sa teinte ne dépend que de l'éloignement : deux ombres qui se croisent ne se
// voient donc pas deux fois.
function couOmbre(g,S,C,noir){if(C.mince||C.sansOmbre||C.cadre[2]-C.cadre[0]+C.cadre[3]-C.cadre[1]<6)return
const k=S.soleil,P=lumEnveloppe(C.v.map((q)=>{const t=Math.min(14,Math.max(0,q[2])/Math.max(0.05,k[2])),l=Math.hypot(k[0],k[1]);return S.voit([q[0]-k[0]*t,q[1]-k[1]*t,0])}).map((q)=>[q[0],q[1]]))
if(P.length>2){const h=P.map((q)=>q[1]),y0=Math.min(...h),y1=Math.max(...h);g.fade(P,noir(y0),noir(y1))}}// Un corps : chaque face vue, de son point le plus éclairé au plus sombre ; puis, à contre-jour, le liseré de lumière sur ses arêtes.
function couPeins(g,S,C){if(C.dessin)return C.dessin(g,S,C)
const A={},vues=C.mince?C.F.slice(0,2).filter((F)=>F.vue):C.F.filter((F)=>F.vue)      // d'une plaque, on ne voit que la face
// Un fond sous toutes les faces : entre deux bords lissés, le ciel passait en pointillé le long de chaque arête.
if(vues.length>1&&!C.M.e&&C.cadre[3]-C.cadre[1]>2.5){const F=vues[0],q=couLueur(S,C.v[F.I[0]],F.n,C.M);g.poly(C.H,couHex(q.map((v)=>v*0.8)))}for(const F of C.F){for(let i=0;i<F.I.length;i++){const a=F.I[i],b=F.I[(i+1)%F.I.length],c=a<b?a+','+b:b+','+a;(A[c]=A[c]||[]).push(F)}if(!vues.includes(F))continue
const P=F.I.map((i)=>[C.P[i][0],C.P[i][1]])
if(C.M.e){g.poly(P,C.M.h);continue}let c=null,d=null,lc=-1,ld=9,pc=0,pd=0
F.I.forEach((i,j)=>{const q=couLueur(S,C.v[i],F.n,C.M),l=q[0]*0.3+q[1]*0.6+q[2]*0.1;if(l>lc){lc=l;c=q;pc=j}if(l<ld){ld=l;d=q;pd=j}})
if(lc-ld<0.012)g.poly(P,couHex(c));else g.fade(P,couHex(c),couHex(d),Math.atan2(P[pd][1]-P[pc][1],P[pd][0]-P[pc][0]))}if(C.M.e||C.mince)return// Le liseré ne court que du côté du soleil : tout autour, il redevenait un contour.
const Z=S.voit(couPt(S.soleil,[0,1,0])>0?[S.oeil[0]+S.soleil[0]*900,S.oeil[1]+S.soleil[1]*900,S.oeil[2]+S.soleil[2]*900]:[-900,S.oeil[1]+900,900]),mx=(C.cadre[0]+C.cadre[2])/2,my=(C.cadre[1]+C.cadre[3])/2,ux=Z[0]-mx,uy=Z[1]-my,un=Math.hypot(ux,uy)||1
for(const c of Object.keys(A)){const[F,H]=A[c];if(!H||F.vue===H.vue)continue
const[i,j]=c.split(',').map(Number),a=C.P[i],b=C.P[j],ex=b[1]-a[1],ey=a[0]-b[0],en=Math.hypot(ex,ey)||1;if(en<2.4)continue;const dehors=((a[0]+b[0])/2-mx)*ex+((a[1]+b[1])/2-my)*ey<0?-1:1
const q=Math.max(couPt(F.n,S.soleil),couPt(H.n,S.soleil))*Math.max(0,dehors*(ex*ux+ey*uy)/en/un);if(q<0.1)continue
g.alpha(Math.min(1,q*1.25)*(0.3+0.7*Math.exp(-C.z/S.loin))*S.lisere);g.blade(a[0],a[1],b[0],b[1],S.trait,Math.min(0.6,Math.max(0.12,a[2]*0.03)),Math.min(0.6,Math.max(0.12,b[2]*0.03)));g.alpha(1)}}function couRend(g,S,noir){for(const C of S.corps)couFaces(S,C)
const L=couTrie(S.corps.filter((C)=>C.cadre[2]>-4&&C.cadre[0]<324&&C.cadre[3]>-4&&C.cadre[1]<184&&C.z>0.3))
if(noir)for(const C of L)couOmbre(g,S,C,noir)
for(const C of L)couPeins(g,S,C)}// ---------- Les choses de la partie, en volume ----------
// Le même rôle garde partout le même Skin et la même couleur (D-423) : « toi » est Bobine menthe, l'adversaire est cerise, trappe fermée. En dragée, tout
// son camp tournait au pastel.
const COU_MOI=Object.assign(lumTons('#1dd7a8'),{skin:'bobine',rang:0}),COU_LUI=Object.assign(lumTons('#e63d33'),{rang:4})
const COU_AMI=Object.assign(lumTons('#8ebc6c'),{skin:'crapouille',rang:9}),COU_AMIE=Object.assign(lumTons('#007fff'),{skin:'piaf',rang:2})// Une chenille, du côté y : la bande et ses patins, cinq galets, le barbotin et la poulie, puis le garde-boue et ses jupes de tôle. fin : tous les patins ;
// cache : le flanc que l'œil ne voit pas, réduit à sa masse (une image tient en 3 000 formes, F2).
function couChenille(T,y,fin,cache){const M=COU_M,L=[],a=y*1.0,b=y*1.74,Y=(u,v)=>[Math.min(u,v),Math.max(u,v)],P=[[-2.35,1.26],[-2.78,0.8],[-2.2,0.09],[1.95,0.09],[2.8,0.86],[2.38,1.26]]
L.push(couProfil(P,...Y(a,b),M.pneu))
for(let i=0;i<(cache?0:5);i++){const p=P[i],q=P[i+1],l=Math.hypot(q[0]-p[0],q[1]-p[1]),t=[(q[0]-p[0])/l,(q[1]-p[1])/l],pas=fin?0.33:0.8,m=Math.max(1,Math.floor(l/pas))
const N=[t[1],-t[0]],s=(p[0]+q[0])/2*N[0]+((p[1]+q[1])/2-0.66)*N[1]>0?0.09:-0.09
for(let j=0;j<m;j++){const u=(j+0.18)*l/m,v=(j+0.76)*l/m,A=[p[0]+t[0]*u,p[1]+t[1]*u],B=[p[0]+t[0]*v,p[1]+t[1]*v];L.push(couProfil([A,B,[B[0]+N[0]*s,B[1]+N[1]*s],[A[0]+N[0]*s,A[1]+N[1]*s]],...Y(a,y*1.8),i===2?M.boue:M.nuit))}}const roue=(x,z,r,m)=>{L.push(couTube([x,b+y*0.004,z],[x,b+y*0.09,z],r,r*0.94,m,fin?20:8),couTube([x,b+y*0.094,z],[x,b+y*0.14,z],r*0.42,r*0.34,M.acier,fin?6:4))}
if(!cache){for(let i=0;i<5;i++)roue(-1.5+i*0.74,0.45,0.345,M.tole);roue(-2.28,0.74,0.33,M.nuit);roue(2.28,0.8,0.33,M.nuit)}// Le garde-boue, et trois jupes boulonnées dont une seule est peinte : la masse reste en acier, on sait quand même à qui il est.
L.push(couBloc(-0.1,y*1.42,5.0,0.98,1.31,1.44,M.nuit,0.12))
for(let i=0;i<(cache?0:3);i++){const x0=-2.42+i*1.56,x1=x0+1.5,e=y*1.93,bas=i===1?0.84:0.9
L.push(couCorps([x0,x1].flatMap((x)=>[[x,y*1.85,bas],[x,e,bas],[x,e,1.3],[x,y*1.85,1.3]]),[[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],M.tole))
const Q=[[x0+0.08,e,bas+0.05],[x1-0.08,e,bas+0.05],[x1-0.08,e,1.26],[x0+0.08,e,1.26]],F=y<0?Q:Q.reverse()
if(i===1)L.push(...couUsee(F,T,y>0?3:8,fin?5:2,0.03))// La boue remonte d'en bas, plus haut derrière
if(fin){const h=(k)=>0.05+(0.2-i*0.05)*desRnd(i*4+k+2),B=[[x0+0.02,e,bas],[x1-0.02,e,bas],[x1-0.02,e,bas+h(0)],[x1-0.5,e,bas+h(1)],[x0+0.7,e,bas+h(2)*1.4],[x0+0.02,e,bas+h(3)]];if(i!==1)L.push(couPlaque(y<0?B:B.reverse(),M.boue,0.02))}}return L}// L'engin d'un joueur, avant vers x : le blindé à chenilles du terrain (84), sa trappe où se tient le Skin, le bras qui casse.
// o.flanc : le côté du bras (-0,62 à droite) ; o.vu : le seul flanc que l'œil voit, -1 à droite, 1 à gauche. o.bras : 0 levé, 1 abattu, plus de 1 au ras du sol ; o.K : la taille du Skin. La masse reste en acier,
// quelques plaques usées portent la couleur : tout peint et sur quatre roues, c'était une voiture télécommandée, et pas l'engin qu'on conduit.
function couEngin(T,o={}){const M=COU_M,p=couPeint(T),L=[...couChenille(T,-1,o.fin,o.vu>0),...couChenille(T,1,o.fin,o.vu<0)],ajoute=(...q)=>L.push(...q),w=couMat(desMix(T.w,D.ambre,0.5),0,true)
ajoute(couProfil([[-2.4,0.8],[-2.55,1.2],[-2.25,1.62],[1.15,1.62],[2.5,1.14],[2.4,0.74],[1.9,0.5],[-2,0.5]],-0.98,0.98,M.tole))// L'arrière : la grille du moteur, chaude, et deux feux. De dos, c'est ce qu'on voit d'abord.
const cul=(z)=>-2.4-(z-0.8)*0.375,dos=(y0,y1,z0,z1,m,e)=>ajoute(couPlaque([[cul(z0),y1,z0],[cul(z0),y0,z0],[cul(z1),y0,z1],[cul(z1),y1,z1]],m,e))
dos(-0.6,0.6,0.84,1.18,M.noir,0.03);for(let i=0;i<3;i++)dos(-0.52,0.52,0.88+i*0.1,0.93+i*0.1,M.feu,0.05)
for(const y of[-0.8,0.8])dos(y-0.12,y+0.12,0.9,1.14,w,0.05)// Le capot peint, usé, deux phares, l'étrave.
ajoute(...couUsee([[1.3,-0.8,1.565],[1.3,0.8,1.565],[2.3,0.7,1.22],[2.3,-0.7,1.22]],T,21,o.fin?6:2))
for(const y of[-0.68,0.68])ajoute(couTube([2.44,y,0.95],[2.58,y,0.93],0.16,0.18,M.blanc,8))
ajoute(couProfil([[2.42,0.5],[2.46,0.76],[2.72,0.7],[2.7,0.44]],-1.0,1.0,M.acier),couBloc(-1.78,0,0.84,1.5,1.63,1.92,M.nuit,0.1,0.9))
for(const y of[-0.5,0.5])ajoute(couTube([-1.95,y,1.93],[-2.12,y,2.5],0.1,0.1,M.acier,6))// La trappe : huit pans autour du Skin. Ceux de devant lui cachent le corps, il est DANS l'engin ; sans Skin, un couvercle et sa fente la ferment.
const X=-0.32,R=0.94,C8=lumRond(8,1,LUM_TOUR/16)
for(let i=0;i<8;i++){const a=C8[i],b=C8[(i+1)%8],q=(c,r)=>[X+c[0]*r,c[1]*r];ajoute(couPrisme([q(a,R),q(b,R),q(b,R*0.82),q(a,R*0.82)],1.63,2.16,M.tole),couPrisme([q(a,R*1.04),q(b,R*1.04),q(b,R*0.82),q(a,R*0.82)],2.17,2.25,p))}const rond=(k)=>C8.map((q)=>[X+q[0]*k,q[1]*k])
if(!T.skin){ajoute(couPrisme(rond(0.74),1.64,2.5,M.nuit,0.86),couPrisme(rond(0.66),2.51,2.72,M.tole,0.7))
for(const s of[-1,1])ajoute(couPlaque([[X+s*0.6,-s*0.26,2.3],[X+s*0.6,s*0.26,2.3],[X+s*0.585,s*0.26,2.4],[X+s*0.585,-s*0.26,2.4]],w,0.1))
return L.concat(couBras(T,o.bras||0,o.flanc))}ajoute(Object.assign(couPrisme(rond(0.6),1.64,3.1,M.noir),{dessin:(g,S,C)=>{const b=S.voit(C.T?C.T([X,0,1.95]):[X,0,1.95]),h=b[2]*1.7*(o.K||0.86),y=b[1]-h*(S.tang<-0.4?0.2:0.36)   // vu d'en haut, le rebord lui cache moins les jambes
g.skinAt(T.skin,T.rang,b[0],y,h,{dir:o.dir===undefined?3:o.dir,seed:1})// Le Skin est peint à plat : à contre-jour, une ombre du côté de l'œil le met dans la même lumière que l'engin.
g.shade(b[0]+h*0.06,y+h*0.14,h*0.46,'#0a1024',o.sombre||0.4)}}))
return L.concat(couBras(T,o.bras||0,o.flanc))}// Le bras : une tourelle sur le flanc, deux segments, un vérin, et au bout le brise-béton, un coin d'acier à tranche chauffée.
// k : 0 levé, l'outil pend au-dessus de la cible ; 1 abattu ; au-delà, au ras du sol.
function couBras(T,k,y=-0.62){const M=COU_M,m=(a,b)=>a+(b-a)*k,A=[0.95,y,1.95],B=[m(0.1,1.9),y,m(4.7,4.1)],C=[m(2.6,3.9),y,m(5.9,3.2)],t=m(-1.35,-0.72),u=[Math.cos(t),0,Math.sin(t)],v=[-u[2],0,u[0]],L=[]
const P=(a,b,c=0)=>[C[0]+u[0]*a+v[0]*b,y+c,C[2]+u[2]*a+v[2]*b],cote=(q)=>q.map((e,i)=>(i===1?y-0.32:e))// Un bloc de l'outil : de a0 à a1 le long de sa course, demi-hauteurs h0 et h1, demi-largeurs c0 et c1
const bloc=(a0,a1,h0,h1,c0,c1,Z)=>{const q=[];for(const[a,h,c]of[[a0,h0,c0],[a1,h1,c1]])q.push(P(a,-h,-c),P(a,h,-c),P(a,h,c),P(a,-h,c));return couCorps(q,[[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],Z)}
L.push(couPrisme(lumRond(8,0.46).map((q)=>[q[0]+A[0],q[1]+A[1]]),1.63,2.25,M.nuit))
L.push(couTube(A,B,0.3,0.23,M.tole,6),couTube([B[0],y-0.36,B[2]],[B[0],y+0.36,B[2]],0.33,0.33,M.acier,10),couTube(B,C,0.23,0.18,M.tole,6))// Le vérin, à côté du bras : sans lui, c'est une patte d'insecte.
const h=cote(couEntre(A,B,0.6));L.push(couTube([A[0]+0.55,y-0.32,A[2]+0.15],h,0.14,0.14,M.nuit,6),couTube(h,cote(couEntre(B,C,0.42)),0.075,0.075,M.acier,6))
L.push(couTube([C[0],y-0.42,C[2]],[C[0],y+0.42,C[2]],0.27,0.27,M.acier,10))
L.push(bloc(0.12,0.72,0.4,0.47,0.4,0.45,M.nuit),bloc(0.73,0.98,0.5,0.52,0.47,0.49,couPeint(T)),bloc(0.99,1.15,0.49,0.52,0.46,0.5,M.nuit),bloc(1.16,1.4,0.58,0.58,0.56,0.56,M.tole),bloc(1.41,2.25,0.46,0.2,0.5,0.56,M.acier),bloc(2.26,2.5,0.2,0.05,0.56,0.58,M.feu))
return L}// Une tourelle d'étage n (1 à 3), tournée de a : plus haute, mieux armée, et ses chevrons. haut : sur quoi elle est posée.
function couTourelle(T,x,y,a,n=1,haut=0){const M=COU_M,h=[0.9,1.5,2.2][n-1],z=h+0.05,L=[couPrisme(lumRond(8,1.35,LUM_TOUR/16),0,h*0.45,M.beton2,0.94),couPrisme(lumRond(8,1.12,LUM_TOUR/16),h*0.45+0.01,h,M.tole,0.86)]
const tete=[couProfil([[-1.15,z+0.1],[-1,z+0.85],[0.35,z+0.95],[1.1,z+0.5],[1.05,z+0.06]],-0.78,0.78,M.tole),...couUsee([[-0.86,-0.56,z+0.88],[0.1,-0.56,z+0.95],[0.1,0.56,z+0.95],[-0.86,0.56,z+0.88]],T,5+n,3,0.05)]
for(const d of n===1?[0]:[-0.36,0.36])tete.push(couTube([1,d,z+0.42],[2.9,d,z+0.5],0.17,0.13,M.acier,8),couTube([2.9,d,z+0.5],[3.25,d,z+0.515],0.2,0.2,M.nuit,8))
if(n===3)for(const d of[-1.12,1.12]){tete.push(couBloc(-0.1,d,1.5,0.56,z+0.3,z+1.05,M.nuit));for(let i=0;i<2;i++)tete.push(couTube([0.66,d,z+0.5+i*0.34],[0.7,d,z+0.5+i*0.34],0.12,0.12,M.ambre,8))}return couPose(L.concat(couPose(tete,0,0,0,a)),x,y,haut)}// Un mur en béton, le long de y : deux pans et leur bande à la couleur du maître. trou : le pan du milieu a cédé, il n'en reste que des chicots.
function couMur(T,x,y,lacet,long=3,trou=0,k=1){const M=COU_M,p=couPeint(T),L=[],pan=(a,b,h=1.9)=>{L.push(couProfil([[-0.6,0],[-0.55,0.3],[-0.34,h],[0.34,h],[0.55,0.3],[0.6,0]],a,b,M.beton))
if(h<1.8)return
for(const s of[-1,1]){const q=[[s*0.4,a+0.12,1.36],[s*0.4,b-0.12,1.36],[s*0.365,b-0.12,1.66],[s*0.365,a+0.12,1.66]];L.push(couPlaque(s<0?q.reverse():q,p,0.04))}}
const n=Math.max(1,Math.round(long/1.6)),e=long/n
for(let i=0;i<n;i++){const a=-long/2+i*e+0.03,b=a+e-0.06;if(trou===i+1){pan(a,a+e*0.3,1.15);pan(a+e*0.31,a+e*0.62,0.5);pan(a+e*0.63,b,0.85)}else pan(a,b)}return couPose(L,x,y,0,lacet,k)}// Le fortin, entrée vers -y : une halle à deux niveaux, une tour d'un seul côté, un mât. Dissymétrique exprès : deux tours et une porte font un visage.
// o.ouvert : la porte brûle, on peut le frapper. Repère : la porte en x = 1,4 ; la tour à gauche ; seize de large, onze de haut.
function couFortin(T,o={}){const M=COU_M,p=couPeint(T),w=M.vitre,L=[],etage=(x,y,l,d,c,z0,z1,m,k)=>L.push(couPrisme(lumPave(x,y,l,d,c),z0,z1,m,k))// Le socle de béton, sa plinthe peinte, la rampe.
etage(0,0,17,12,2.6,0,1.3,M.beton2,0.93);etage(0,0,15.6,10.9,2.4,1.31,1.5,M.beton,1)
L.push(couCorps([[-0.6,-5,0],[3.4,-5,0],[3.4,-5,1.5],[-0.6,-5,1.5],[-1,-9,0],[3.8,-9,0]],[[0,1,2,3],[4,5,2,3],[0,1,5,4],[0,3,4],[1,2,5]],M.beton))// La halle basse, son bandeau de meurtrières allumées, la halle haute en retrait et sa grande plaque peinte.
etage(1.6,0.6,11.4,8,1.6,1.51,4.7,M.tole,0.93);etage(1.6,0.6,10.9,7.7,1.5,4.71,5.15,M.beton,1)
etage(2.2,0.9,7.6,5.6,1.2,5.16,7.1,M.nuit,0.88);etage(2.2,0.9,6,4.3,0.9,7.11,7.24,M.tole,0.98)// La peinture : un panneau usé sur le toit, un autre sur le fût. Le reste est de tôle et de béton, une seule plaque par volume.
L.push(...couUsee([[-0.1,-0.7,7.25],[3.1,-0.7,7.25],[3.1,2.4,7.25],[-0.1,2.4,7.25]],T,31,5),couBloc(3.9,0.9,0.8,2.2,7.25,7.5,M.nuit))
const front=(x0,x1,z0,z1,m,e=0.05,y=-3.4,f=0.088)=>L.push(couPlaque([[x0,y+(z0-1.5)*f,z0],[x1,y+(z0-1.5)*f,z0],[x1,y+(z1-1.5)*f,z1],[x0,y+(z1-1.5)*f,z1]],m,e))
for(let i=0;i<4;i++)front(-0.6+i*1.5,0.4+i*1.5,5.75,6.1,i===2?M.nuit:w,0.05,-1.9-0.37,0.17)
front(4.2,5.8,2.9,3.2,w);front(4.2,5.8,3.5,3.8,M.noir)// Quatre contreforts de béton : ils rythment la façade et portent l'ombre.
for(const x of[-1.6,3.55,6.4])L.push(couPrisme(lumPave(x,-3.75,0.8,1.2),1.51,4.3,M.beton,0.66,0,0.35))// La porte : un sas qui avance, deux vantaux, des chevrons de chantier au linteau.
etage(1.4,-3.7,3.7,1.6,0.4,1.51,4.35,M.beton2,0.95)
front(0.05,2.75,1.55,3.75,o.ouvert?M.feu:M.acier,0.04,-4.53,0.03)
if(o.ouvert){front(1.32,1.48,1.55,3.75,M.noir,0.04,-4.6,0.03);front(0.05,2.75,3.3,3.75,couMat('#ffd9a0',0,true),0.04,-4.59,0.03)}else for(let i=0;i<4;i++)front(0.05,2.75,1.8+i*0.5,1.9+i*0.5,M.noir,0.04,-4.6,0.03)
for(let i=0;i<5;i++)front(0.05+i*0.56,0.33+i*0.56,3.88,4.16,i%2?M.noir:M.ambre,0.04,-4.53,0.03)// La tour : un fût qui se resserre, une vigie en surplomb, l'anneau de lumière du camp.
const X=-4.6,Y=-1.6
etage(X,Y,4.6,4.6,1.1,1.51,7.4,M.tole,0.76);etage(X,Y,4.3,4.3,1.1,7.41,7.9,M.beton,1.12);etage(X,Y,4,4,1,7.91,8.75,w,1);lumPave(X,Y,4.16,4.16,1.04).forEach((q)=>L.push(couBloc(q[0],q[1],0.22,0.22,7.91,8.75,M.nuit)));etage(X,Y,5.2,5.2,1.3,8.76,9.5,M.nuit,0.9);etage(X,Y,3.7,3.7,1,9.51,9.66,M.tole,0.95);etage(X+0.6,Y+0.4,1.3,1.3,0.3,9.76,10.6,M.tole,0.8)
const fut=(x0,x1,z0,z1,m)=>L.push(couPlaque([z0,z0,z1,z1].map((z,i)=>[X+(i===0||i===3?x0:x1),Y-2.3+(z-1.5)*0.094,z]),m,0.05))
L.push(...couUsee([[-0.6,2.4],[0.6,2.4],[0.6,6.7],[-0.6,6.7]].map(([x,z])=>[X+x,Y-2.3+(z-1.5)*0.094,z]),T,44,5,0.05));fut(0.85,1.15,3,3.9,M.ambre);fut(0.85,1.1,5,5.9,M.noir)// Le mât, une citerne et sa conduite derrière la halle.
L.push(couTube([5.4,2.4,5.1],[5.4,2.4,13],0.2,0.05,M.acier,6),couTube([4.5,2.4,10],[6.3,2.4,10],0.06,0.06,M.acier,4),couTube([4.8,2.4,11],[6,2.4,11],0.05,0.05,M.acier,4))
return L}// Une station : un socle, un mât, la cellule qui brille. C'est ce que tout le monde vient chercher.
function couStation(S,x,y,k=1){const M=COU_M,w=couMat('#ffd37a',0,true);S.lampes.push({p:[x,y,2.6*k],c:[1.7,0.95,0.3],r:2.2*k})
return couPose([couPrisme(lumRond(8,1.7,LUM_TOUR/16),0,0.4,M.tole,0.9),couPrisme(lumRond(8,1.2,LUM_TOUR/16),0.41,0.5,M.ambre),couPrisme(lumRond(6,0.7),0.51,1.3,M.nuit,0.7),couPrisme(lumRond(8,0.5),1.31,1.5,M.acier),couPrisme(lumRond(8,0.44),1.51,2.9,w),couPrisme(lumRond(8,0.5),2.91,3.15,M.acier,0.8)],x,y,0,0,k)}// Un garde : la sentinelle du terrain (84), un caisson bas à pans sur quatre pattes raides écartées, son mât à l'arrière, un canon court sous la fente.
// NOTE 2026-12-29 : sur deux longues pattes pliées, elle rappelait trop les marcheurs d'un film connu (K1) et ne ressemblait à rien du jeu.
function couGarde(T,x,y,lacet,pas=0,k=1){const M=COU_M,L=[],w=couMat(T.w,0,true)// Les pattes par paires croisées : deux portent, deux se lèvent à peine. Une patte sort du flanc, puis tombe droit.
for(const[a,b,d]of[[1,1,0],[-1,-1,0],[1,-1,1],[-1,1,1]]){const e=Math.sin(pas+d*Math.PI),H=[a*0.5,b*0.5,0.98],G=[a*0.98+e*0.12,b*0.98,1.12+Math.max(0,e)*0.12],P=[a*1.12+e*0.3,b*1.14,Math.max(0,e)*0.2]
L.push(couTube(H,G,0.15,0.13,M.nuit,5),couTube(G,[P[0],P[1],P[2]+0.1],0.13,0.08,M.acier,5),couBloc(P[0],P[1],0.36,0.32,P[2],P[2]+0.1,M.nuit,0.08))}// La caisse : un ventre sombre, une coque à pans qui plonge vers l'avant, une plaque peinte sur le toit et une sur chaque flanc
L.push(couPrisme(lumPave(0,0,1.6,1.1,0.3),0.8,1.14,M.nuit),couProfil([[-0.98,1.4],[-0.9,1.86],[-0.48,2.16],[0.36,2.06],[1,1.66],[0.96,1.3],[0.7,1.15],[-0.72,1.15]],-0.62,0.62,M.tole))
L.push(couPlaque([[-0.44,-0.46,2.155],[0.3,-0.46,2.065],[0.3,0.46,2.065],[-0.44,0.46,2.155]],couPeint(T),0.05))
const flanc=(Q,m)=>{for(const s of[-1,1]){const q=Q.map((c)=>[c[0],s*0.625,c[1]]);L.push(couPlaque(s<0?q:q.reverse(),m,0.04))}}
flanc([[-0.74,1.4],[0.12,1.4],[0.12,1.84],[-0.46,1.94],[-0.74,1.72]],couPeint(T))// La fente court sur l'avant et tourne sur les deux joues : on la voit de profil comme de face
flanc([[0.34,1.44],[0.96,1.44],[0.98,1.6],[0.34,1.6]],w);L.push(couPlaque([[0.99,-0.6,1.44],[0.99,0.6,1.44],[1.0,0.6,1.6],[1.0,-0.6,1.6]],w,0.05))
L.push(couTube([0.8,0,1.2],[1.7,0,1.22],0.12,0.1,M.acier,6),couTube([1.71,0,1.22],[1.94,0,1.225],0.15,0.15,M.nuit,6))
L.push(couTube([-0.72,0.4,1.9],[-0.78,0.4,2.95],0.05,0.03,M.acier,4))
return couPose(L,x,y,0,lacet,k)}// Un rocher : une emprise irrégulière qui se resserre en deux étages.
function couRoche(x,y,r,h,graine,M=COU_M.roche){const P=lumEnveloppe(lumTache(x,y,r,r*0.8,9,graine,0.5)),dx=(desRnd(graine)-0.5)*r*0.3
const A=couPrisme(P,0,h*0.55,M,0.8,dx*0.5,0),H=A.v.slice(P.length).map((q)=>[q[0],q[1]])
return[A,couPrisme(H,h*0.551,h,M,0.45+0.25*desRnd(graine+4),dx,0)]}// ---------- Le ciel, l'horizon, le sol ----------
// Un horizon de plateaux : des tables de roche, chacune avec sa face au jour. n tables entre x0 et x1, sommets vers y - h.
function couMesas(g,y,h,n,graine,clair,sombre,jour,x0=-20,x1=340){const w=(x1-x0)/n
for(let i=0;i<n;i++){const a=x0+w*(i+0.5+0.5*(desRnd(graine+i)-0.5)),l=w*(0.45+0.5*desRnd(graine+i+20)),H=h*(0.35+0.65*desRnd(graine+i+40)),t=l*(0.45+0.3*desRnd(graine+i+60)),m=a-t*0.35
g.fade([[a-l,y],[a-l*0.72,y-H*0.34],[a-t,y-H*0.42],[a-t*0.94,y-H*0.95],[a-t*0.4,y-H],[a+t*0.5,y-H*0.96],[a+t*0.9,y-H*0.84],[a+t,y-H*0.4],[a+l*0.8,y-H*0.3],[a+l,y]],clair,sombre)
g.fade([[a-l,y],[a-l*0.72,y-H*0.34],[a-t,y-H*0.42],[a-t*0.94,y-H*0.95],[m,y-H*0.98],[m-t*0.1,y-H*0.4],[m-t*0.3,y]],jour,sombre,0.9)}}// Un nuage du soir : une lame étirée, éclairée par-dessous.
function couNuage(g,x,y,l,e,haut,bas){g.fade([[x-l,y],[x-l*0.4,y-e*0.7],[x+l*0.1,y-e],[x+l*0.6,y-e*0.45],[x+l,y-e*0.1],[x+l*0.3,y+e*0.18],[x-l*0.3,y+e*0.22]],haut,bas)}// De la poussière au ras du sol, prise dans la lumière.
function couPoudre(g,x,y,r,teinte,k,plat=0.3){g.push();g.translate(x,y);g.scale(1,plat);g.light(0,0,r,teinte,k);g.pop()}// Un ciel de fin de jour : la nuit vient d'en haut, le soleil est posé en (sx, sy). hy : l'horizon.
function couCielSoir(g,hy,sx,sy,r){g.fadeRect(0,0,320,hy*0.5,'#0f1531','#3b2a4c');g.fadeRect(0,hy*0.5,320,hy*0.5+0.5,'#3b2a4c','#dc6a34')
g.light(sx,sy,150,'#ff7a30',0.6);g.light(sx,sy,80,'#ffa24e',0.6);g.circle(sx,sy,r,'#ffe9bd');g.light(sx,sy,r*2.1,'#fff1d6',0.8)}function couEtoiles(g,n,h){for(let i=0;i<n;i++){g.alpha(0.25+0.5*desRnd(i+5));g.circle(320*desRnd(i*3+1),h*desRnd(i*3+2)*desRnd(i+77),0.28,'#dfe6f5')}g.alpha(1)}// La plaine sous l'horizon, et la traînée de lumière sous le soleil.
function couPlaine(g,S,sx,clair,sombre){const hy=S.cy
g.fadeRect(0,hy,320,180-hy,clair,sombre)// Des coulées de lumière et des plis de terrain, de plus en plus larges vers nous
for(let i=0;i<16;i++){const k=Math.pow((i+0.5)/16,1.7),y=hy+2+k*(178-hy),x=320*desRnd(i*7+3),l=30+90*k;g.alpha(0.35);g.fade([[x-l,y],[x-l*0.3,y-1.4-3*k],[x+l*0.4,y-0.8-2*k],[x+l,y+0.4],[x+l*0.2,y+0.8+1.5*k]],desMix(clair,'#ffb070',0.35*(1-k)),desMix(clair,sombre,0.4+0.5*k),1.4);g.alpha(1)}couPoudre(g,sx,hy+5,150,'#ff9a4a',0.65,0.1)}// Des éclats de béton en vol, éclairés comme le reste. L : [x, y, z, taille, graine].
function couGravats(L,M){return L.map(([x,y,z,t,s])=>couPose([couBloc(0,0,t,t*(0.6+0.5*desRnd(s)),-t*0.35,t*0.35,M,t*0.18,0.55+0.3*desRnd(s+2))],x,y,z,s*1.7,1,desRnd(s+5)*3,desRnd(s+8)*3)[0])}// Le choc d'une affiche : un cœur blanc, une couronne de feu, une gerbe d'étincelles fines qui fuient la masse. a : vers où elle part, e : son ouverture.
function couGerbe(g,x,y,r,a,e,graine){g.light(x,y,r*2.3,'#ff7a2e',0.8);g.light(x,y,r*1.1,'#ffb45e',0.9)
for(let i=0;i<46;i++){const v=a+(desRnd(graine+i)+desRnd(graine+i+60)-1)*e,l=r*(0.5+1.7*Math.pow(desRnd(graine+i+120),1.6)),d=r*0.12+l*0.45*desRnd(graine+i+180),c=Math.cos(v),s=Math.sin(v),w=l*0.12*(desRnd(graine+i+200)-0.2)
g.blade(x+c*l,y+s*l+w,x+c*d,y+s*d,i%3?'#ffc56b':'#fff1d6',0.35+0.75*desRnd(graine+i+240),0)}g.light(x,y,r*0.62,'#fff6e4',1);g.light(x,y,r*0.4,'#ffffff',1)}// La poussière que lèvent les roues : des volutes basses, claires du côté du soleil.
function couTraine(g,x,y,r,n,graine,k=0.5){for(let i=0;i<n;i++){const t=i/n,R=r*(0.35+0.75*t),X=x-r*2.6*t+(desRnd(graine+i)-0.5)*r*0.5,Y=y-R*0.35-desRnd(graine+i+9)*r*0.3;g.shade(X,Y,R,'#8a5a48',k*(1-0.6*t));g.light(X-R*0.1,Y-R*0.35,R*0.8,'#ffa860',k*0.4*(1-0.5*t))}}// Un camp au loin, à contre-jour : sa tour, sa halle, sa lumière. On n'est jamais seul sur le plateau.
function couLointain(g,x,y,k,T){g.poly([[x-1.6*k,y],[x-1.2*k,y-5*k],[x-1.9*k,y-5.4*k],[x-1.9*k,y-7*k],[x+1.5*k,y-7*k],[x+1.5*k,y-5.4*k],[x+0.9*k,y-5*k],[x+1*k,y-3*k],[x+6*k,y-3*k],[x+6.6*k,y]],'#3a2433')
g.rect(x-1.7*k,y-6.4*k,3*k,0.7*k,T.w);g.light(x,y-6*k,4*k,T.v,0.9)}// ---------- Le titre : au pochoir, sur de la tôle ----------
// Dessiné à la main : la police du jeu, agrandie, se lit comme du pixel art (leçon de la 2.13.1, S1). Une lettre fait 1 de haut ; l sa largeur,
// p ses pièces, que séparent les ponts du pochoir. Le O est coupé en deux : la mire s'y glisse.
const COU_ARCHE=[[0,1],[0,0],[0.54,0],[0.7,0.14],[0.7,0.46],[0.56,0.6],[0.26,0.6],[0.26,0.42],[0.48,0.42],[0.48,0.2],[0.22,0.2],[0.22,1]]
const COU_DEMI=[[0.16,0],[0.33,0],[0.33,0.2],[0.22,0.2],[0.22,0.8],[0.33,0.8],[0.33,1],[0.16,1],[0,0.84],[0,0.16]]
const COU_LETTRES={C:{l:0.7,p:[[[0.16,0],[0.7,0],[0.7,0.2],[0.22,0.2],[0.22,0.8],[0.7,0.8],[0.7,1],[0.16,1],[0,0.84],[0,0.16]]]},A:{l:0.7,p:[[[0,1],[0,0.16],[0.16,0],[0.54,0],[0.7,0.16],[0.7,1],[0.48,1],[0.48,0.2],[0.22,0.2],[0.22,1]],[[0.26,0.52],[0.44,0.52],[0.44,0.7],[0.26,0.7]]]},R:{l:0.7,p:[COU_ARCHE,[[0.28,0.65],[0.5,0.65],[0.7,1],[0.46,1]]]},T:{l:0.7,p:[[[0,0],[0.7,0],[0.7,0.2],[0,0.2]],[[0.24,0.25],[0.46,0.25],[0.46,1],[0.24,1]]]},O:{l:0.7,p:[COU_DEMI,COU_DEMI.map((q)=>[0.7-q[0],q[1]])]},N:{l:0.7,p:[[[0,1],[0,0],[0.22,0],[0.48,0.56],[0.48,0],[0.7,0],[0.7,1],[0.48,1],[0.22,0.44],[0.22,1]]]},P:{l:0.7,p:[COU_ARCHE]},L:{l:0.62,p:[[[0,0],[0.22,0],[0.22,0.8],[0.62,0.8],[0.62,1],[0,1]]]},E:{l:0.64,p:[[[0,0],[0.64,0],[0.64,0.2],[0.22,0.2],[0.22,0.8],[0.64,0.8],[0.64,1],[0,1]],[[0.27,0.4],[0.55,0.4],[0.55,0.6],[0.27,0.6]]]},I:{l:0.22,p:[[[0,0],[0.22,0],[0.22,1],[0,1]]]},}// Un mot posé en (x, y), haut de h : sa tranche, dans son propre métal (en noir, elle cernait les lettres, D-616), puis sa face. Rend le x de chaque lettre.
function couMot(g,mot,x,y,h,face,bas,flanc){const X=[],P=[]
for(const l of mot){const L=COU_LETTRES[l];X.push(x);for(const p of L.p)P.push(p.map((q)=>[x+q[0]*h,y+q[1]*h]));x+=(L.l+0.12)*h}for(const e of[1.2,0.6])for(const p of P)g.poly(p.map((q)=>[q[0]+e*h*0.05,q[1]+e*h*0.05]),flanc)
for(const p of P){g.poly(p,face)// Seule la moitié basse se voile : la face garde sa teinte franche, on la lit en carte d'un pouce.
const m=y+h*0.5,B=couCoupe(p,m);if(B.length>2)g.fade(B,face,bas)}return X}// La part d'un polygone sous la ligne y = m.
function couCoupe(P,m){const R=[]
P.forEach((a,i)=>{const b=P[(i+1)%P.length];if(a[1]>=m)R.push(a);if(a[1]<m!==b[1]<m)R.push([a[0]+(b[0]-a[0])*(m-a[1])/(b[1]-a[1]),m])})
return R}// « Carton plein » : toutes les balles au centre. Le O du titre est la mire.
function couTitre(g,x,y,h){const X=couMot(g,'CARTON',x,y,h,D.creme,'#93a4b1','#596976'),o=X[4]+0.35*h,m=y+h/2
couMot(g,'PLEIN',x,y+h*1.17,h,'#ffc65a','#ee7424','#93401a')
for(let i=0;i<4;i++){const c=Math.cos(i*LUM_TOUR/4),s=Math.sin(i*LUM_TOUR/4);g.blade(o+c*h*0.78,m+s*h*0.78,o+c*h*0.13,m+s*h*0.13,D.danger,0.055*h,0.035*h)}g.circle(o,m,0.055*h,D.danger)}// ---------- La couverture, 320 x 180 ----------
// Le haut passe derrière le bandeau, la gauche s'estompe, les coins du bas sont coupés (§53.2) : rien que du ciel dans le tiers du haut (D-402).
// Une seule histoire, lisible en carte d'un pouce : mon engin se cabre sur le soleil et défonce le mur d'un rival. Mon Skin est de dos et l'ami
// petit : de face et en grand, ils ramenaient l'image vers le dessin animé.
// NOTE 2026-12-29 : trois compositions essayées (par-dessus l'épaule, le choc de profil, vue de haut) ; le choc gagne en petit, par sa diagonale.
function couCouverture(g){const hy=137,sx=178,sy=100,S=couScene({oeil:[0,-12.5,1.5],f:240,cx:168,cy:hy,soleil:[-0.42,1,0.24],feu:[2.2,1.05,0.4],ciel:[0.36,0.42,0.68],rebond:[0.42,0.2,0.12],froid:[0.24,0.34,0.52],air:[0.74,0.36,0.24],loin:170})
couCielSoir(g,hy,sx,sy,31);couEtoiles(g,26,34)
couNuage(g,40,34,110,5,'#1f1c3e','#8a4048');couNuage(g,246,20,90,4,'#191a38','#5c3448');couNuage(g,220,48,60,2.6,'#4a2c4c','#d87048')
g.shade(20,84,120,'#120f28',0.6)                                    // le titre se lit sur du sombre, le soleil reste à l'engin
couMesas(g,hy+1,34,6,3,'#8f4636','#7a3c34','#ee9a5a');couMesas(g,hy+1,15,9,17,'#5d3134','#3f2632','#c06a3e')
couLointain(g,10,hy-1,1.9,lumTons(D.camps[0]))
couPlaine(g,S,sx,'#a5553a','#191722')// Les tirs passent derrière l'engin : devant, ils le rayaient
const v=S.voit([8.35,4.6,5.6]);lumTracante(g,40,118,229,74,0.93,COU_MOI,0.3,1.6);
S.corps.push(...couPose(couFortin(COU_LUI,{ouvert:true}),14.2,12.5,0,-0.42,1.15))
S.corps.push(...couPose(couEngin(COU_MOI,{bras:1.25,K:0.8,fin:true,vu:-1,sombre:0.6}),-0.9,0,0.2,0.3,1.12,0.13))
S.corps.push(...couMur(COU_LUI,6.7,1.2,0.62,14,5,1.25))
S.corps.push(...couGarde(COU_MOI,-6.3,0.8,0.12,0.6,0.8),...couGarde(COU_MOI,-13.4,9,0.12,2.2,0.9),...couGarde(COU_MOI,-10.2,14,0.12,1.4,0.9))
S.corps.push(...couPose(couEngin(COU_AMIE,{bras:0,vu:-1}),-12.4,26,0,0.15,1))
S.corps.push(...couPose(couTourelle(COU_LUI,0,0,3.55,3,1.4),12.3,6.4,0,0,1.35))
S.corps.push(...couGravats([[5.4,0.2,3.7,0.5,3],[6.0,-0.4,4.3,0.34,8],[7.6,-0.8,1.9,0.42,13],[4.6,-0.8,1.0,0.3,21],[7.0,-0.4,3.5,0.24,33],[6.9,-1.4,1.3,0.36,41],[5.2,-1.6,0.2,0.4,47],[6.4,-1.8,0.2,0.3,52]],COU_M.beton))
S.lampes.push({p:[6,0.4,2.6],c:[1.5,0.65,0.22],r:1.7},{p:[16,3,3],c:[1.6,0.6,0.25],r:4})
couRend(g,S,(y)=>desMix('#6b3834','#100e19',Math.pow(Math.min(1,Math.max(0,(y-hy)/26)),0.6)))
const c=S.voit([6.4,1.2,2.25]);couGerbe(g,c[0],c[1],21,-0.9,2.2,13)
g.light(v[0],v[1],12,D.lueur,1);g.light(v[0],v[1],22,COU_LUI.v,0.5);g.light(230,73,8,COU_MOI.v,0.9)
couTraine(g,88,168,15,9,4,0.5)
couTitre(g,15,63,22)}// ---------- Les trois modes, 320 x 180 ----------
// Vus d'un peu plus haut que la couverture : on y lit une règle, plus seulement une envie. Une heure par mode, on les distingue avant de les lire.
// Le plateau vu de biais : terre, relief peint, grille éventuelle, pistes d'engins. h : la ligne d'horizon, hors de l'image si négative.
function couPlateau(g,S,clair,moyen,sombre){g.fadeRect(0,0,320,180,moyen,sombre,1.25)
for(let i=0;i<26;i++){const x=-34+68*desRnd(i*3+7),y=-14+60*desRnd(i*3+8),r=2+4.5*desRnd(i*3+9),P=lumTache(x,y,r*1.7,r,12,i*5,0.5).map((q)=>S.voit([q[0],q[1],0])).map((q)=>[q[0],q[1]])
g.alpha(0.3);g.fade(P,i%3?clair:sombre,moyen,1.3);g.alpha(1)}const N=[]
for(let i=0;i<36;i++){const q=S.voit([-30+60*desRnd(i+300),-13+46*desRnd(i+400),0]),r=q[2]*(0.05+0.09*desRnd(i+500));N.push([[q[0]-r,q[1]+r*0.3],[q[0]-r*0.4,q[1]-r*0.5],[q[0]+r*0.8,q[1]-r*0.2],[q[0]+r,q[1]+r*0.4]])}for(let i=0;i<36;i++)g.poly(N[i],i%2?desMix(clair,'#ffffff',0.15):sombre)}// Une piste : deux ornières qui suivent les points donnés, au sol.
function couPiste(g,S,P,teinte,e=0.95){g.alpha(0.5)
for(const s of[-e,e])g.path(P.map((q,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,v=S.voit([q[0]-(b[1]-a[1])/l*s,q[1]+(b[0]-a[0])/l*s,0]);return[v[0],v[1]]}),teinte,S.voit([P[0][0],P[0][1],0])[2]*0.42)
g.alpha(1)}// La plateforme peinte d'un camp : la même qu'au terrain, on sait à qui est le sol.
function couAire(g,S,x,y,w,d,a,T){const c=Math.cos(a),s=Math.sin(a),P=(k)=>lumPave(0,0,w*k,d*k,w*0.14).map((q)=>{const v=S.voit([x+q[0]*c-q[1]*s,y+q[0]*s+q[1]*c,0.02]);return[v[0],v[1]]}),m=S.voit([x,y,0])
g.push();g.translate(m[0],m[1]);g.scale(1,0.5);g.light(0,0,w*m[2]*0.85,T.v,0.4);g.pop()
g.fade(P(1),T.v,desMix(T.v,D.noir,0.4),1.2);g.fade(P(0.94),desMix(T.d,'#4a4048',0.4),T.n,1.2)}// La battle : je casse le fortin d'un autre pendant que le mien reste seul. Fin de jour, tout le monde à la fois.
function couBattle(g){const S=couScene({oeil:[0,-25,17.5],tang:-0.56,f:246,cx:160,cy:92,soleil:[-0.8,0.4,0.5],feu:[1.7,0.95,0.5],ciel:[0.36,0.4,0.58],rebond:[0.3,0.18,0.12],froid:[0.18,0.24,0.36],air:[0.4,0.24,0.24],loin:260})
couPlateau(g,S,'#b0764e','#805039','#33232c');couPoudre(g,60,20,190,'#ff9a50',0.34,0.6);g.shade(320,180,170,'#120d1c',0.6)
couPiste(g,S,[[-9,-5],[-5,-7],[-1,-7.5]],'#2b1d25');couPiste(g,S,[[-9,19],[-6,16],[-3,13]],'#2b1d25')
couAire(g,S,-13.5,0,14,12,0.12,COU_MOI);couAire(g,S,11.5,4.5,18,15,-0.2,COU_LUI);couAire(g,S,-11.5,27,15,13,0.1,COU_AMIE)
S.corps.push(...couPose(couFortin(COU_MOI),-13.5,1.2,0,0.12,0.62),...couPose(couFortin(COU_LUI,{ouvert:true}),12,5.6,0,-0.25,0.86),...couPose(couFortin(COU_AMIE),-11.5,27,0,0.2,0.7))
S.corps.push(...couPose(couEngin(COU_MOI,{bras:1.1,vu:-1}),0.2,-6.4,0,0.42,1.2),...couPose(couEngin(COU_AMIE,{bras:0,vu:-1}),-1.2,12,0,-0.5,1.05),...couPose(couEngin(COU_LUI,{bras:0,vu:1}),13,-7.8,0,2.7,1.05))
S.corps.push(...couMur(COU_LUI,5.6,-4.2,0.35,6.4,2,1.1),...couPose(couTourelle(COU_LUI,0,0,-2.7,3),2.6,4,0,0,1),...couPose(couTourelle(COU_MOI,0,0,0.3,2),-6,1.5,0,0,0.95))
S.corps.push(...couGarde(COU_MOI,-4.6,-8.6,0.4,0.4,1.15),...couGarde(COU_MOI,-4.2,-4.2,0.3,2,1.15),...couStation(S,-6.4,9.4,1.1),...couRoche(5,21,2,2,8))
S.corps.push(...couGravats([[5,-5,2.8,0.44,3],[6.2,-5.6,2.2,0.34,8],[4.6,-6.4,0.2,0.36,21],[6.2,-6.6,0.2,0.3,41]],COU_M.beton))
S.lampes.push({p:[4.9,-4.8,2],c:[2,0.85,0.3],r:2},{p:[10,-1.4,2],c:[1.4,0.45,0.2],r:2.4})
couRend(g,S,(y)=>desMix('#4a3034','#1a131b',Math.min(1,Math.max(0,y/180))))
const c=S.voit([5.2,-4.8,1.8]),t=S.voit([-0.6,2.4,3]),v=S.voit([-6.4,9.4,2.4]);couGerbe(g,c[0],c[1],15,-0.9,2.4,13)
g.light(t[0],t[1],9,D.lueur,1);g.light(v[0],v[1],20,D.ambre,0.6)}// Trois temps : chacun a posé ses trois gestes sur le sol, à sa couleur, et rien ne bouge encore. L'heure est bleue, tout est arrêté.
// Un geste : sa case allumée au sol, un voile à sa couleur avec son rang en points, et l'image de ce qu'il fera.
function couGeste(g,S,x,y,n,T,quoi,a){const C=(e,z=0.02)=>lumPave(x,y,4.2*e,4.2*e,0.6*e).map((q)=>{const v=S.voit([q[0],q[1],z]);return[v[0],v[1]]}),m=S.voit([x,y,0]),P=(L)=>L.map((q)=>{const c=Math.cos(a),s=Math.sin(a),v=S.voit([x+(q[0]*c-q[1]*s)*1.3,y+(q[0]*s+q[1]*c)*1.3,0.03]);return[v[0],v[1]]})
g.push();g.translate(m[0],m[1]);g.scale(1,0.6);g.light(0,0,m[2]*4,T.v,0.4);g.pop()
g.alpha(0.3);g.poly(C(1),T.v);g.alpha(1);g.path(C(0.98),T.v,0.9,true);g.path(C(0.84),T.c,0.3,true)
if(quoi==='va')for(const d of[-0.62,0.1])g.poly(P([[d-0.1,-0.8],[d+0.35,-0.8],[d+1.05,0],[d+0.35,0.8],[d-0.1,0.8],[d+0.6,0]]),T.w)
if(quoi==='frappe'){for(let i=0;i<4;i++){const c=Math.cos(i*LUM_TOUR/4),s=Math.sin(i*LUM_TOUR/4),A=P([[c*1.15,s*1.15],[c*0.35,s*0.35]]);g.blade(A[0][0],A[0][1],A[1][0],A[1][1],T.w,1.5,0.5)}g.path(P(lumRond(12,0.78)),T.w,0.8,true)}}function couRang(g,S,x,y,z,n,T){const v=S.voit([x,y,z]),b=S.voit([x,y,0.1]),w=9+n*4.4,h=9.6
g.blade(v[0],v[1],b[0],b[1],T.v,0.5,0.15);g.light(v[0],v[1],15,T.v,0.45)
g.alpha(0.55);g.poly(lumPave(v[0],v[1],w,h,1.6),T.s);g.alpha(1);g.rect(v[0]-w/2+1.6,v[1]+h/2-0.7,w-3.2,0.7,T.v)
for(let i=0;i<n;i++)g.circle(v[0]+(i-(n-1)/2)*4.6,v[1],1.55,T.w)}function couTours(g){const S=couScene({oeil:[0,-19,21],tang:-0.86,f:246,cx:160,cy:98,soleil:[-0.7,0.5,0.66],feu:[0.75,0.62,0.66],ciel:[0.4,0.5,0.74],rebond:[0.14,0.15,0.22],froid:[0.24,0.32,0.48],trait:'#cfe0f5',air:[0.1,0.14,0.24],loin:300})
couPlateau(g,S,'#5f6b7e','#3d4759','#141a27');g.shade(320,180,150,'#070a14',0.6);couPoudre(g,40,10,170,'#8fb0d8',0.3,0.7)// La grille du plateau : une case par geste
g.alpha(0.3);for(let i=-4;i<=4;i++){const a=S.voit([i*4.6+2.3,-11,0]),b=S.voit([i*4.6+2.3,15,0]);g.line(a[0],a[1],b[0],b[1],'#a8bdd6',0.35)}for(let j=-2;j<=3;j++){const a=S.voit([-22,j*4.6+0.2,0]),b=S.voit([22,j*4.6+0.2,0]);g.line(a[0],a[1],b[0],b[1],'#a8bdd6',0.35)}g.alpha(1)
const X=(i)=>i*4.6,bas=-6.9,haut=6.9,moi=[[-1,'va'],[0,'bati'],[1,'frappe']],lui=[[1,'va'],[0,'piege'],[-1,'frappe']]
couAire(g,S,X(-2.2),bas,5.4,5,0,COU_MOI);couAire(g,S,X(2.2),haut,5.4,5,0,COU_LUI)
moi.forEach(([c,q],i)=>couGeste(g,S,X(c),bas,i+1,COU_MOI,q,0));lui.forEach(([c,q],i)=>couGeste(g,S,X(c),haut,i+1,COU_LUI,q,Math.PI))
S.corps.push(...couPose(couEngin(COU_MOI,{bras:0,flanc:0.62,vu:-1}),X(-2.2),bas,0,0,1),...couPose(couEngin(COU_LUI,{bras:0,vu:1}),X(2.2),haut,0,Math.PI,1))
S.corps.push(...couPose(couTourelle(COU_MOI,0,0,0.1,1),X(0),bas,0,0,0.95),...couMur(COU_LUI,X(1.72),bas,0,3.8,0,1),...couMur(COU_MOI,X(-1.72),haut,0,3.8,0,1),...couPose(couTourelle(COU_LUI,0,0,3.3,1),X(0),haut,0,0,0.95))
couRend(g,S,(y)=>desMix('#283245','#111723',Math.min(1,Math.max(0,y/180))))
moi.forEach(([c],i)=>couRang(g,S,X(c),bas+1.6,i===1?3.3:2.4,i+1,COU_MOI));lui.forEach(([c],i)=>couRang(g,S,X(c),haut+1.6,i===1?3.7:2.6,i+1,COU_LUI))// Au milieu, le temps commun : trois crans, le premier joué, le deuxième qui se remplit
for(let i=0;i<3;i++){const x=122+i*38,y=84
if(i<2){g.rect(x+10.5,y-0.7,17,1.4,i?'#3a4658':D.ambre)}g.light(x,y,i<2?20:0.1,D.ambre,i?0.25:0.6);g.fade(lumRond(8,9.6,LUM_TOUR/16).map((q)=>[x+q[0],y+q[1]]),'#4b5b70','#2b3648')
if(i===1)g.pie(x,y,7,-Math.PI/2,-Math.PI/2+LUM_TOUR*0.6,D.ambre);else if(!i)g.circle(x,y,7,D.ambre)}}// ---------- L'aventure ----------
// Un automate du jeu, tourné vers -x : tôle rouillée, une fente rouge ou ambre, jamais d'œil. quoi : marcheur, foreuse ou planeur.
function couAutomate(quoi,x,y,lacet,k=1,pas=0,teinte='#ffb445'){const M=COU_M,w=couMat(teinte,0,true),L=[],fente=(X,z,l)=>L.push(couPlaque([[X,-l,z+0.2],[X,l,z+0.2],[X+0.03,l,z],[X+0.03,-l,z]],w,0.07))
if(quoi==='planeur'){L.push(couCorps([[1.5,0,0],[0.2,-0.5,0.1],[-1,0,0.2],[0.2,0.5,0.1],[0.1,0,0.42],[0.1,0,-0.22]],[[0,1,4],[1,2,4],[2,3,4],[3,0,4],[0,1,5],[1,2,5],[2,3,5],[3,0,5]],M.rouille))
for(const s of[-1,1])L.push(couCorps([[0.6,s*0.42,0.08],[-0.6,s*0.36,0.14],[-1.5,s*2.9,0.55],[-1,s*3,0.52],[0,s*0.4,0.02]],[[0,1,2,3],[0,4,3],[4,1,2,3]],M.tole))
L.push(couTube([1.2,0,0.02],[1.6,0,0],0.13,0.1,w,6));return couPose(L,x,y,5.6,lacet,k,0,0.18)}if(quoi==='foreuse'){for(const s of[-1,1])L.push(couProfil([[-1.9,0.5],[-1.5,0],[0.9,0],[1.3,0.5],[0.9,0.95],[-1.5,0.95]],s>0?0.62:-1.12,s>0?1.12:-0.62,M.pneu))
L.push(couBloc(-0.4,0,2.2,1.3,0.6,1.9,M.rouille,0.2,0.86),couTube([0.75,0,1.15],[1.25,0,1.12],0.74,0.8,M.nuit,10))
for(let i=0;i<4;i++)L.push(couTube([1.26+i*0.42,0,1.1-i*0.03],[1.66+i*0.42,0,1.07-i*0.03],0.74-i*0.18,0.5-i*0.16,i%2?M.tole:M.acier,10))
fente(0.62,1.46,0.4);return couPose(L,x,y,0,lacet,k)}// Le marcheur : quatre pattes pliées, un corps bas, un heaume d'acier incliné
for(const[a,b,d]of[[0.7,-1,0],[0.7,1,2],[-0.8,-1,3],[-0.8,1,1]]){const f=Math.sin(pas+d)*0.35,H=[a*0.7,b*0.5,1.5],G=[a*1.5+f*0.4,b*1.25,2.05],P=[a*1.8+f,b*1.5,0];L.push(couTube(H,G,0.2,0.15,M.nuit,5),couTube(G,P,0.16,0.05,M.rouille,5))}L.push(couProfil([[-1.2,1.3],[-1.35,1.85],[-0.5,2.35],[0.7,2.1],[1.1,1.55],[0.7,1.15]],-0.66,0.66,M.rouille),couProfil([[-0.4,2.36],[0.72,2.11],[1.16,1.56],[1.28,1.66],[0.8,2.3],[-0.36,2.56]].slice(0,6).filter((q,i)=>i!==1&&i!==2),-0.72,0.72,M.tole))
fente(1.2,1.42,0.56);return couPose(L,x,y,0,lacet,k)}// Le Porteur, au loin et immense : le transport blindé du terrain (86, dtbTertre), étrave à dents devant, un seul sas en feu sur trois.
// NOTE 2026-12-29 : une usine sur six pattes, deux sas allumés côte à côte sous une fente rouge : un visage, et un boss qu'on ne rencontrait nulle part.
function couPorteur(x,y,lacet,k){const M=COU_M,L=[],a=0.075                                       // a : ce que les flancs penchent vers le dedans
// Le flanc vers nous, en (x, z) ; les plaques s'y posent
const F=(x0,x1,z0,z1,m,e=0.08)=>{const Y=(z)=>-3.6+(z-2.6)*a;L.push(couPlaque([[x0,Y(z0),z0],[x1,Y(z0),z0],[x1,Y(z1),z1],[x0,Y(z1),z1]],m,e))}
for(const s of[-1,1]){const y0=Math.min(s*2.3,s*4.1),y1=Math.max(s*2.3,s*4.1)
L.push(couProfil([[-7.6,1.9],[-8.4,1.2],[-7.4,0.05],[6.6,0.05],[7.8,1.2],[7,1.9]],y0,y1,M.pneu))
if(s<0)for(let i=0;i<7;i++)L.push(couTube([-6.6+i*2.1,y0-0.02,0.85],[-6.6+i*2.1,y0-0.16,0.85],0.72,0.66,M.tole,10))}// La caisse, et l'étrave en pente qui descend jusqu'aux dents
L.push(couProfil([[-7.8,1.95],[-7.8,6.6],[5,6.6],[5,1.95]],-3.62,3.62,M.rouille,1))
L.push(couProfil([[5.01,1.95],[5.01,6.4],[8.4,3],[8.6,1.2],[7.4,1.2]],-3.5,3.5,M.tole))// Deux nervures d'acier sur la pente, puis les dents
for(const c of[-1.5,1.5])L.push(couPlaque([[5.05,c-0.35,6.36],[8.38,c-0.35,3.02],[8.38,c+0.35,3.02],[5.05,c+0.35,6.36]],M.acier,0.14))
for(let i=0;i<7;i++){const c=-3.2+i*1.07;L.push(couCorps([[8.62,c-0.48,1],[8.42,c-0.48,2.9],[8.42,c+0.48,2.9],[8.62,c+0.48,1],[10.2,c,0.7]],[[0,1,2,3],[0,1,4],[1,2,4],[2,3,4],[3,0,4]],M.acier))}// Le pont : la passerelle basse à l'arrière et sa fente, deux cheminées devant, le mât et son voyant
L.push(couPrisme(lumPave(-4.6,0,5.6,5.2,1),6.61,8.6,M.nuit,0.84),couPrisme(lumPave(-5,0,2.4,2.2,0.5),8.61,9.4,M.tole,0.8))
L.push(couPlaque([[-6.3,-2.44,7.5],[-3,-2.44,7.5],[-3,-2.36,7.95],[-6.3,-2.36,7.95]],M.ambre,0.08))
for(const c of[1.4,3.4])L.push(couTube([c,1,6.61],[c,1,9.6],0.62,0.54,M.rouille,8),couTube([c,1,9.61],[c,1,9.95],0.66,0.66,M.nuit,8))
L.push(couTube([-2.4,-1.4,8.4],[-2.4,-1.4,12],0.12,0.06,M.acier,4),couPrisme(lumRond(6,0.2).map((q)=>[q[0]-2.4,q[1]-1.4]),12.01,12.4,M.rouge))// Trois sas : celui de l'avant est une fournaise, les deux autres sont fermés de lames froides
;[-5.7,-1.5,2.7].forEach((c,i)=>{F(c-1.6,c+1.6,2.7,5.9,M.noir,0.06)
if(i<2){for(let j=0;j<4;j++)F(c-1.3,c+1.3,3+j*0.7,3.46+j*0.7,M.acier,0.16);return}F(c-1.35,c+1.35,2.9,5.1,M.feu,0.14);F(c-1.35,c+1.35,2.9,3.7,M.vitre,0.18);for(const d of[-0.7,0.1,0.8])F(c+d-0.1,c+d+0.12,2.9,4.4,M.noir,0.22);F(c-1.5,c+1.5,5.15,5.8,M.acier,0.3)})
return couPose(L,x,y,0,lacet,k)}// Un seul fortin pour toute l'équipe, dos à nous, et la nuit qui marche dessus : l'essaim, puis la chose énorme derrière.
function couAventure(g){const hy=50,S=couScene({oeil:[2,-18.5,10],tang:-0.215,f:240,cx:160,cy:102,soleil:[-0.7,0.75,0.24],feu:[0.62,0.7,0.95],ciel:[0.3,0.38,0.62],rebond:[0.16,0.13,0.17],froid:[0.2,0.28,0.44],trait:'#cfe2ff',air:[0.17,0.2,0.34],loin:90})
g.fadeRect(0,0,320,hy,'#070c1c','#2c3a5c');couEtoiles(g,44,40)
g.light(84,60,130,'#5a76b0',0.5);g.light(84,66,60,'#ff6a3a',0.3)
couNuage(g,200,26,90,4,'#0c1226','#33446a');couNuage(g,40,14,80,4,'#0a1022','#2a3858')
couMesas(g,hy+1,22,7,23,'#25304c','#1b2338','#46587e')
g.fadeRect(0,hy,320,180-hy,'#343f59','#0c1019')
for(let i=0;i<22;i++){const x=-26+54*desRnd(i*3+7),y=-8+60*desRnd(i*3+8),r=2+4*desRnd(i*3+9),P=lumTache(x,y,r*1.8,r,12,i*5,0.5).map((q)=>S.voit([q[0],q[1],0])).map((q)=>[q[0],q[1]]);g.alpha(0.28);g.fade(P,i%2?'#6d7fa3':'#0c1019','#28324a',1.3);g.alpha(1)}S.corps.push(...couPorteur(-13,38,-0.62,1.45))
const F=[['marcheur',-5.4,8,-0.75,1,0.4],['marcheur',-10,13,-0.6,1,2],['marcheur',-2.4,17,-0.9,1,1.1],['foreuse',-9.4,4.6,-0.35,1.1,0],['foreuse',1.4,23,-1.2,1.1,0],['marcheur',-15.5,20,-0.7,1,3],['planeur',-8,12,-0.6,1,0],['planeur',-1.5,18,-0.9,1,0]]
for(const[q,x,y,a,k,p]of F)S.corps.push(...couAutomate(q,x,y,a,k,p,q==='marcheur'&&y<9?'#ff4438':'#ffb445'))// Le fortin commun est couleur de lampe : il n'est à personne, il est à tous
const T=lumTons(D.ambre)
S.corps.push(...couPose(couFortin(T),10,9,0,2.2,0.72),...couPose(couTourelle(COU_AMIE,0,0,2.7,2),3.8,5.4,0,0,1),...couPose(couTourelle(COU_AMI,0,0,2.3,3),5.2,14,0,0,1))
S.corps.push(...couPose(couEngin(COU_MOI,{bras:0,vu:1}),0.8,-3.2,0,2.3,1.05),...couPose(couEngin(COU_LUI,{bras:0.9,vu:1}),8.4,-1.6,0,2.5,1.05),...couPose(couEngin(COU_AMI,{bras:1.1,flanc:0.62}),-7.2,-2.2,0,1.35,1.05))
S.lampes.push({p:[5,3,3.5],c:[0.9,0.7,0.4],r:6},{p:[-14,32,6],c:[2,0.7,0.3],r:6})
couPoudre(g,80,74,120,'#ff8a50',0.35,0.22)
S.lampes.push(...F.map(([q,x,y])=>({p:[x+1,y-2,2.4],c:[0.5,0.42,0.34],r:3})))
couRend(g,S,(y)=>desMix('#262f46','#080b12',Math.min(1,Math.max(0,(y-hy)/90))))
for(const[q,x,y,a,k]of F){const v=S.voit([x+Math.cos(a)*1.3*k,y+Math.sin(a)*1.3*k,q==='planeur'?5.6:1.5*k]);g.light(v[0],v[1],v[2]*1.5,q==='marcheur'&&y<9?D.danger:D.ambre,0.8)}// Le sas ouvert du Porteur, seul à rougeoyer, et le voyant de son mât
const w=S.voit([-13+2.7*1.18-3.6*0.843,38-2.7*0.843-3.6*1.18,5.8]),r=S.voit([-13-2.4*1.18-1.4*0.843,38+2.4*0.843-1.4*1.18,17.7])
g.light(w[0],w[1],24,D.flamme,0.75);g.light(w[0],w[1]+14,20,D.flamme,0.35);g.light(r[0],r[1],7,D.danger,0.9)// Les projecteurs de la tour balaient l'essaim ; les tourelles répondent
const v=S.voit([13,11,6]),t=S.voit([1.2,6.6,2.1]),m=S.voit([-5.2,8,1.9]),n=S.voit([3.4,16,2.9]),o=S.voit([-1.8,17.6,5.7])
lumPhare(g,v[0],v[1],Math.PI*0.945,190,0.3)
g.light(t[0],t[1],12,D.lueur,1);lumTracante(g,t[0],t[1],m[0],m[1],0.96,COU_AMIE,0.7,1.6);couGerbe(g,m[0],m[1],9,-0.6,3,5)
g.light(n[0],n[1],9,D.lueur,0.9);lumTracante(g,n[0],n[1],o[0],o[1],0.95,COU_AMI,0.7,1.4)}// ---------- 89, suite : la scène du gagnant (V31) ----------
// NOTE 2026-12-29 (D-615) : la scène du gagnant est un vrai plan, bâti en volume comme la couverture et les images de mode (89) : à hauteur d'homme, son engin
// au premier plan, le bras levé, son fortin encore allumé derrière lui, le jour qui se lève sur les épaves. Dessinés de face et posés sur une dalle debout,
// ils flottaient. En équipe, un seul fortin, celui de tous, et les engins étagés en profondeur, chacun sous son angle : quatre copies du même tableau ne
// racontaient rien. Le titre du noyau tient en haut, les fiches de chaque côté : tout ce qui compte est entre x = 56 et x = 264, sous y = 40.
const DES_AUBE=97                                                        // la ligne d'horizon
// Une épave à l'horizon : une carcasse penchée et son canon tordu, en ombre chinoise, une braise dedans. k : sa taille.
function desEpaveLoin(g,x,y,k,sens){const P=(l)=>l.map((q)=>[x+q[0]*k*sens,y+q[1]*k])
desTous(g,[P([[-9,1],[-8,-3],[-2,-4.6],[6,-2.6],[9,1]]),P([[-4,-4],[-2.6,-7.6],[2.4,-6.4],[3.4,-3]]),P([[2,-6.2],[10,-10.4],[10.4,-9.6],[2.6,-4.8]])],'#2a1c28')
g.path(P([[-8,-3],[-2,-4.6],[-2.6,-7.6],[2.4,-6.4],[10,-10.4]]),'#b5694a',0.3)
g.light(x,y-2*k,7*k,D.flamme,0.5)
for(let i=0;i<4;i++)g.shade(x+(2+i*4)*k*sens,y-(7+i*8)*k,(4+i*3)*k,'#4a3440',0.55-i*0.11)}// Où se tient chacun : [x, y du fond, angle, taille]. Jamais deux au même angle ni à la même distance. Les deux premiers au milieu : à deux ou à trois,
// c'est la même scène, des places en moins.
const DES_SEUL=[[3.5,-1.2,3.72,1.5]],DES_RANG=[[-3.2,-1.5,-0.7,1.14],[3.7,-0.4,3.8,1.16],[7.4,5.4,3.7,1.06],[-7.2,5,-0.6,1.1]]// À plus de quatre, huit engins se cachaient l'un l'autre et les noms se recouvraient : les autres se tiennent sur le rempart, entre ceux de devant.
const DES_REMPART=9,DES_CRETE=5// Le rempart se garnit du milieu vers les bords : à cinq ou à six, il ne penche pas d'un côté.
const desPlaces=(n)=>(n<2?DES_SEUL:[...DES_RANG,...[-2.25,2.25,-6.75,6.75].map((x)=>[x,DES_REMPART,null,1])].slice(0,n))
const DES_NEUTRE={v:D.creme,m:D.creme,s:D.creme,b:D.creme,w:D.creme}// Le rempart : la tôle peinte de chacun sous ses pieds, un parapet qui lui cache les jambes.
function desRempart(O){const M=COU_M,C=[couBloc(0,DES_REMPART+0.5,21,2.4,0,DES_CRETE,M.beton2,0.4,0.97),couBloc(0,DES_REMPART-1.1,21.4,0.5,0,DES_CRETE+0.25,M.tole)],m=O.length-4
for(let i=0;i<=m;i++)C.push(couBloc((i-m/2)*4.5,DES_REMPART-1.7,0.8,0.8,0,DES_CRETE+0.7,M.beton,0.1,0.8))
for(const s of[-1,1])C.push(couBloc(s*10.4,DES_REMPART-1.2,1.4,1.4,0,DES_CRETE+1.3,M.tole,0.2,0.86))
O.forEach(([x,y,a],i)=>{if(a!==null)return
const y0=DES_REMPART-1.4
C.push(...desAPeindre([couPlaque([[x-1.6,y0,DES_CRETE-1.45],[x+1.6,y0,DES_CRETE-1.45],[x+1.6,y0,DES_CRETE],[x-1.6,y0,DES_CRETE]],couPeint(DES_NEUTRE),0.04)],i))
C.push(Object.assign(couBloc(x,y,1.2,0.6,DES_CRETE+0.02,DES_CRETE+2.4,M.noir),{sansOmbre:true,dessin:(g,S)=>{const b=S.voit([x,y,DES_CRETE]),h=b[2]*2.5
g.skinAt(i+1,0,b[0],b[1]-h*0.46,h,{dir:0,seed:1});g.shade(b[0]+h*0.06,b[1]-h*0.3,h*0.46,'#0a1024',0.14)}}))})
return C}const desScene=()=>couScene({oeil:[0,-16.5,3.9],f:250,cy:DES_AUBE,soleil:[-0.34,1,0.3],feu:[2,1.05,0.5],ciel:[0.34,0.38,0.58],rebond:[0.34,0.18,0.14],appoint:[-0.5,-1,0.7],froid:[0.62,0.6,0.62],air:[0.62,0.32,0.26],loin:150})// De loin, les patins des chenilles et la boue des jupes ne se voient plus : à quatre engins, c'était le tiers des formes de l'image.
function desDeLoin(C){if(C.mince)return C.M.p||C.M.e
const X=C.v.map((q)=>q[0]),Z=C.v.map((q)=>q[2])
return!((C.M===COU_M.nuit||C.M===COU_M.boue)&&!C.dessin&&Math.max(...X)-Math.min(...X)<0.52&&Math.max(...Z)<1.3)}// Un corps peint attend sa couleur : il se note entier, avec le rang de son maître (-1 : le fortin), et ne se peint qu'à la fin de la partie.
const desAPeindre=(L,i)=>L.map((C)=>(C.M.p?Object.assign(C,{dessin:(film,S,q)=>film.peint(q,i)}):C))// Tout ce qui ne bouge pas, pour un gagnant seul, ou pour huit au plus. film : ce qui note les gestes (DES_FILMS).
function desPlan(film,S,n){const O=desPlaces(n),hy=DES_AUBE,sx=n>1?160:176,seul=n===1
couCielSoir(film,hy,sx,hy-17,seul?24:20)
couNuage(film,70,52,90,4,'#2c2444','#a04c44');couNuage(film,250,60,80,3.2,'#3b2a4a','#c8623f');couNuage(film,120,72,60,2,'#6b3a4c','#e6844c')
couMesas(film,hy+1,22,7,5,'#8f4636','#74382f','#ee9a5a');couMesas(film,hy+1,9,10,23,'#5d3134','#432834','#c06a3e')
couPlaine(film,S,sx,'#94503a','#17141f')
desEpaveLoin(film,84,hy+5,1.15,1);desEpaveLoin(film,243,hy+6,1.3,-1);if(seul)desEpaveLoin(film,128,hy+2,0.5,-1)// Deux projecteurs plantés derrière le fortin : leurs faisceaux se croisent au-dessus du gagnant
for(const[x,a]of[[70,0.5],[250,-0.5]]){const X=x+Math.sin(a)*92,Y=hy+4-Math.cos(a)*92;film.alpha(0.3);film.fade([[x-1,hy+4],[X-15,Y],[X+15,Y],[x+1,hy+4]],'#5a3a44','#ffe9c2',1.57);film.alpha(1);film.light(x,hy+4,10,D.lueur,0.9)}// Un tas par chose, dessinés du plus loin au plus près : trier trois cents corps d'un coup coûtait quatre fois plus que trier chaque engin à part.
// Chaque tas dit de combien à combien de gagnants il paraît.
const fort=(x,y,a,k)=>desAPeindre(couPose(couFortin(DES_NEUTRE),x,y,0,a,k),-1)
const tas=seul?[[30,fort(-5,12.5,0.2,0.94)]]:[[30,fort(0,17,-0.1,1.02),1,4],[30,fort(0,22,-0.1,1.3),5,8],[DES_REMPART,desRempart(O),5,8]]
O.forEach(([x,y,a,k],i)=>{if(a===null)return// L'œil voit un seul flanc ; le bras se tient de l'autre côté, sinon il passe devant celui qui conduit
const gauche=Math.cos(a)<0,T=Object.assign({},DES_NEUTRE,{skin:i+1,rang:0}),E=couEngin(T,{bras:seul?0.22:i?0:0.4,K:0.98*k,vu:gauche?1:-1,flanc:gauche?-0.62:0.62,dir:gauche?2:1,sombre:0.12,fin:seul})// Devant le rempart, le bras en moins : il barrait ceux qui s'y tiennent
const nb=couBras(T,0).length,pose=(C)=>desAPeindre(couPose(seul?C:C.filter(desDeLoin),x,y,0,a,k),i)
tas.push([y,pose(E.slice(0,-nb)),i+1,8],[y-0.1,pose(E.slice(-nb)),i+1,4])})
for(const[x,y,r,h,s]of[[-11.5,1.5,1.5,1.2,8],[11.8,0.5,1.7,1.4,21],[-8.8,-5.6,0.7,0.5,33],[9,-6.4,0.6,0.5,40]])tas.push([y,couRoche(x,y,r,h,s)])
S.lampes.push({p:[seul?-3.4:0,seul?6.5:9,3],c:[1.2,0.62,0.24],r:3.4})
const noir=(y)=>desMix('#5c3230','#120f1a',Math.pow(Math.min(1,Math.max(0,(y-hy)/40)),0.7))
tas.sort((a,b)=>b[0]-a[0]).forEach(([,corps,de,a])=>{film.place(de||1,a||8);couRend(film,Object.assign({},S,{corps}),noir)});film.place(1,8)// La couleur de chacun éclaire la terre autour de lui : qui est qui, avant de lire un nom
O.forEach(([x,y,a,k],i)=>{if(a===null)return;const v=S.voit([x,y,0]);film.push();film.translate(v[0],v[1]+2);film.scale(1,0.26);film.lueur(v[2]*4.6*k,i);film.pop()})
film.shade(0,180,90,'#0b0914',0.7);film.shade(320,180,90,'#0b0914',0.7)}// NOTE 2026-12-29 : bâtir, trier et éclairer cette scène prend trente millisecondes : à chaque image, elle tombait à quinze par seconde. Rien n'y dépend
// de la partie, sauf les couleurs : on la note au chargement, une fois pour un gagnant seul, une fois pour huit ; à moins, les places vides se taisent. C'est pourquoi ce module vient après 89 : ces tables se remplissent en s'écrivant (A3).
const DES_FILMS=[1,8].map((n)=>{const l=[],g={},S=desScene()
for(const m of['push','pop','translate','scale','rotate','alpha','light','shade','fade','fadeRect','rect','circle','poly','path','line','blade','skinAt','peint','lueur','place'])g[m]=(...q)=>{l.push([m,q])}
desPlan(g,S,n)
return{S,l}})// Rejoue la scène aux couleurs des gagnants. L : { p, T } de chacun ; F : les tons du fortin.
function desRejoue(g,L,F){const n=L.length,{S,l}=DES_FILMS[n<2?0:1],M=L.map((q)=>couPeint(q.T)),f=couPeint(F)
let vide=false,tait=false
for(const[m,q]of l){if(vide){vide=false;continue}                                   // l'ombre portée sur un Skin absent
if(m==='place')tait=n<q[0]||n>q[1]
if(tait||m==='place')continue
if(m==='peint'){if(q[1]<n)couPeins(g,S,Object.assign({},q[0],{dessin:null,M:q[1]<0?f:M[q[1]]}))}else if(m==='lueur'){if(q[1]<n)g.light(0,0,q[0],L[q[1]].T.v,0.5)}else if(m==='skinAt'){if(q[0]<=n)g.skin(L[q[0]-1].p,q[2],q[3],q[4],Object.assign({},q[5],{robot:false}));else vide=true}else g[m](...q)}}// ===== Contrat avec le SDK et aiguillage (CONTRAT §4.10, §8, §9) =====
// ----- Sons -----
// Trois variantes jouées tour à tour, le compte dans s.son : le même bruit répété fatigue en une minute (H13).
const SON_TIRS=['shoot','tir2','tir3'],SON_COUPS=['coup1','coup2','coup3']// Millisecondes d'a.rumble à la victime. Le son est dans la salle, la main dit « c'est toi » : à deux, un ton seulement sépare les bases.
const SON_VIBRE={alarme:400,fele:120,cran:400,brise:400,effrite:200,vol:200,croule:200,tombe:300,sorti:400}// Un son tait ceux de sa liste s'ils disent le même fait au même pas : on n'entend que le plus grave.
const SON_TAIT={brise:['cran','fele','croule'],cran:['fele'],sorti:['tombe'],vol:['rare','coin']}// Ceux qui prennent la voix d'une place. Les autres disent un fait de la partie : la hauteur d'un joueur y ferait chercher le sien.
const SON_PLACE=['alarme','fele','cran','croule','hit','tombe','revient','vol','ameliore','appel','rappel','refus','power','gel','piege','sorti']
const SON_SILENCE=36                       // pas de calme avant la phase 2 et avant la nuit : on n'y entend que le compte
// Seule porte des sons du jeu, et des vibrations qui vont avec. Le tri au-delà de huit par seconde est au SDK (H2).
// Un son attend la fin du pas (jeuSonne) : le plus grave de deux faits simultanés n'est connu qu'à ce moment.
function son(s,a,nom,o){const seat=o&&o.seat>=0?o.seat:-1,reste=[s.fin0-s.pas,s.fin0+NUIT.debut-s.pas],calme=!s.tours&&!s.ensemble&&reste.some((r)=>r>0&&r<=SON_SILENCE)
let step=(o&&o.step)||0
if(seat>=0&&SON_VIBRE[nom])vibre(s,seat,SON_VIBRE[nom])
if(SON_TIRS.includes(nom)){if(calme||s.son.tir++%3)return     // un tir sur trois : à huit, les tourelles couvriraient tout le reste
nom=SON_TIRS[Math.floor(s.son.tir/3)%3]}if(nom==='eboule'){if(calme||s.pas-s.son.eboule<PAS_S)return
s.son.eboule=s.pas}if(SON_COUPS.includes(nom))nom=SON_COUPS[s.son.coup++%3]
if(nom==='coin'){                      // une série ramassée d'affilée monte la gamme
s.son.serie=s.pas-s.son.serieT<PAS_S?Math.min(12,s.son.serie+1):0
s.son.serieT=s.pas
step=s.son.serie}s.son.file.push({nom,seat:SON_PLACE.includes(nom)?seat:-1,step})}function jeuSonne(s,a){regVibre(s,a)
const noms=s.son.file.map((x)=>x.nom)
for(const x of s.son.file){if(noms.some((n)=>SON_TAIT[n]&&SON_TAIT[n].includes(x.nom)))continue
a.sfx(x.nom,x.seat<0?x.step:x.step?{seat:x.seat,step:x.step}:{seat:x.seat})}s.son.file=[]}// ----- État -----
const jeuFaits=()=>({poses:0,murs:0,assaut:0,veille:0,troupe:0,eclats:0,vol:0,atouts:0,cristaux:0,sansCoeur:0,sert:0,gestes:0,par:-1,parT:-9999,vu:0,oisif:0,})
function jeuInit(a){const n=a.players.length,plein=(v)=>new Array(n).fill(v),ensemble=a.variant==='aventure',tours=a.variant==='tours'// `pl` d'abord : le validateur lit la première liste de n fiches qu'il trouve.
const s={pl:plein(null),tours,ensemble,pas:0,phase:0,voie:plein(0),bourse:a.players.map(()=>({pierre:tours?TT.pierre:n<NOMBREUX.joueurs?DEPART.pierre:NOMBREUX.pierre,eclat:DEPART.eclat})),prime:plein(0),pris:plein(0),cadre:a.field?{...a.field}:null,                                   // où le terrain se dessine : px et py le lisent (80)
fin0:ensemble?0:tours?TT.fin[a.opt.fin]:T_FIN[a.opt.fin],clair:1,scene:0,done:false,last:-9999,C:0,R:0,lieu:'',decor:'',cases:[],base:[],sources:[],rochers:[],co:[],ga:[],nee:plein(0),tirs:[],pieges:[],tas:[],zones:[],coups:[],jour:[],coffres:{t:0,anneau:[],i:0,suite:[]},faits:a.players.map(jeuFaits),ges:plein(null),fan:plein(-1),fx:[],son:{tir:0,coup:0,alarme:plein(-9999),eboule:-9999,serie:0,serieT:-9999,file:[]},ia:a.players.map((p)=>iaFiche(p.id)),su:a.players.map(lecSu),tt:null,av:null,te:[],num:0,}
if(ensemble){aveInit(s,a);return s}terPlace(s,a)
for(const p of a.players)regFiche(s,a,p.id)
if(a.preview)return s                    // l'aperçu ne lit que le terrain
for(const p of a.players)nesGardes(s,a,p.id,a.statOpt(p).gardes)
atoJour(s,a)
if(tours)tpsInit(s)
return s}// ----- Un pas -----
// Un sorti désigne une cible aux autres : une poussée franche, un pas de désignation, jamais un défilement.
function jeuRegarde(s,a,p){const q=s.pl[p.id],e=a.input(p),[dx,dy]=franche(e.x,e.y)
if((dx||dy)&&(dx!==q.fx||dy!==q.fy))finFanion(s,a,p.id,dx,dy)
q.fx=dx
q.fy=dy}// L'ordre du §4.10. Les places se lisent dans un sens un pas sur deux : ni la première ni la dernière n'agit toujours
// avant les autres (I15).
function jeuPas(s,a){const file=s.pas%2?a.players:a.players.slice().reverse()
s.pas++
for(const e of s.fx)e.t--
s.fx=s.fx.filter((e)=>e.t>0)
iaPense(s,a)
for(const p of file)compteurs(s,a,p.id)
for(const p of file){if(s.pl[p.id].sorti){jeuRegarde(s,a,p);continue}const e=a.input(p)
marche(s,a,p.id,e.x,e.y,1)
frappe(s,a,p.id)
if(a.pressed(p,'a'))fais(s,a,p.id)
if(a.pressed(p,'b'))joue(s,a,p.id)
socles(s,a,p.id)}gardes(s,a)
tourelles(s,a)
tirs(s,a)
pieges(s,a)
zones(s,a)
coffres(s,a)
sources(s,a)
mines(s,a)
rochers(s,a)
if(s.ensemble)avePas(s,a)
else{balPhase(s,a)
balUsure(s,a)
balNuit(s,a)}lecCoups(s)
applique(s,a)
if(!s.ensemble)balSaut(s,a)
ramasse(s,a)
lecSuit(s,a)}// Tour par tour : le noyau donne la main à un joueur, on ouvre aussitôt la phase commune et on la lui reprend (M13).
function jeuTour(s,p,a){if(!s.tours||s.scene>0||s.done)return
if(!tpsTour(s,a)){a.endTurn(3);return}a.together(Math.min(TT.plafond,a.turn.seconds+(s.tt.tour===1?TT.premier:0)))
a.endTurn()}function jeuCloche(s){if(s.tours){s.tt.temps=0;s.tt.horloge=0}}function jeuUpdate(s,a){if(s.tours){tpsUpdate(s,a);if(!s.done)lecSuit(s,a);return}if(s.scene>0){ending(s,a);return}if(s.ensemble){if(!aveFige(s))jeuPas(s,a)
a.intensity(s.av.etat!=='vague'?0.4:nivDe(s).vagues[s.av.vague].boss?1:0.7)
aveSuivi(s,a)
jeuSonne(s,a)
return}jeuPas(s,a)// La musique tendue commence avec la phase 2, pas aux dix dernières secondes que le SDK devinerait.
a.intensity(s.phase>1?1:s.phase>0?0.6:0.4)// La nuit finit toujours la partie avant `duration` ; le temps écoulé n'est qu'un filet, qui garde des places justes.
if(over(s,a)||a.timeLeft<a.realSeconds(1.5)/60+0.1)finish(s,a)
jeuSonne(s,a)}// L'or du compte, ouvert par la porte de la partie pour le contrôle du SDK (J21). Aucun Terne hors de l'aventure.
function jeuOr(s,a,source){if(!s.ensemble&&source!=='rocher'&&source!=='coffre')return null
return orDe(s,a,source,s.ensemble?s.base[0].seuil:s.sources[0].k)}// Z77, Z78 : la racine ne porte que ce que les trois modes partagent. Paris, camps, taille du terrain et but sont écrits dans chaque
// mode : l'aventure en hériterait sinon, et l'on y parierait contre ses propres amis.
Arcadian.game({
	title: 'Carton Plein',
	tagline: 'Qui garde ta base pendant que tu casses la leur ?',
	genre: ['strategie', 'arene', 'cooperation'], tags: ['base', 'construction', 'nuit', 'tourelles', 'equipes'],
	render: 'flat', controls: 'stick+ab', cast: 'skins', save: true, grades: { max: 10 }, account: { record: 'Meilleur niveau' },
	// `duration` ferme la partie et compte des secondes de jeu ; `durations`, médianes à la montre et à « Normale », est ce qu'on annonce (B17).
	players: { min: 2, max: 8, fair: [2, 4, 8] }, duration: 140, durations: { base: 160, tours: 300, aventure: 3600 }, pace: true,
	palette: { encre: '#0b0f14', table: '#141b23', creme: '#e9eff3', brume: '#93a4b1', lueur: '#ffb445', flamme: '#a9b6bf', menthe: '#5fe08e', braise: '#ff4438', citron: '#ffc857', azur: '#5fd0ff', page: '#5a4a41', kraft: '#98927e', eau: '#2f5068', roche: '#262a31', prune: '#b18bff' },
	theme: { font: { title: 'signal', text: 'systeme' }, lettering: 'technical', trait: false, radius: 1, border: 1, sides: ['citron', 'azur'], picto: { speed: 'menthe', life: 'braise' }, colors: { bg: 'encre', panel: 'table', ink: 'creme', muted: 'brume', accent: 'lueur', accent2: 'flamme', good: 'menthe', bad: 'braise' } },
	art: {
		draw: artDessine,
		keys: ['cover', 'signe:batir', 'signe:attaque', 'signe:use', 'signe:noir', 'signe:monstre', 'signe:derniere', 'signe:sauve', 'signe:cible', 'signe:essais', 'signe:drapeau', 'mode:tours', 'opt:chrono', 'opt:mouvements', 'opt:mouvements=1', 'opt:mouvements=2', 'opt:mouvements=3', 'opt:mouvements=4', 'opt:mouvements=5', 'mode:battle', 'mode:aventure', 'opt:niveau', 'opt:difficulte', 'opt:difficulte=tranquille', 'opt:difficulte=vive', 'opt:difficulte=rude', 'opt:difficulte=terrible', 'item:cle', 'item:froisse', 'item:encre', 'item:brume', 'item:colle', 'item:raccourci', 'item:mur', 'item:tourelle', 'item:mine', 'item:piege', 'item:belier', 'item:rempart', 'item:ombre', 'item:rocher', 'item:coffre', 'item:carton', 'item:lueur', 'item:coeur', 'item:garde', 'item:socle', 'item:nuit', 'opt:lieu', 'opt:lieu=prairie', 'opt:lieu=gues', 'opt:lieu=ile', 'opt:lieu=ravins', 'opt:lieu=monts', 'opt:largeur', 'opt:largeur=4', 'opt:largeur=5', 'opt:largeur=6', 'opt:hauteur', 'opt:hauteur=0', 'opt:hauteur=1', 'opt:hauteur=2', 'opt:rochers', 'opt:rochers=aucune', 'opt:rochers=peu', 'opt:rochers=normal', 'opt:rochers=beaucoup', 'opt:rochers=partout', 'opt:fin', 'opt:fin=tot', 'opt:fin=normale', 'opt:fin=tard', 'opt:atouts', 'opt:atouts=aucun', 'opt:atouts=rares', 'opt:atouts=normal', 'opt:atouts=foison', 'opt:perte', 'opt:perte=rien', 'opt:perte=quart', 'opt:sorts', 'opt:sorts=cle', 'opt:sorts=froisse', 'opt:sorts=encre', 'opt:sorts=brume', 'opt:sorts=colle', 'opt:sorts=raccourci', 'opt:perte=moitie', 'opt:perte=troisquarts', 'opt:perte=tout', 'opt:attente', 'opt:attente=court', 'opt:attente=moyen', 'opt:attente=long', 'opt:coeur', 'opt:coeur=2', 'opt:coeur=3', 'opt:coeur=4', 'opt:coeur=5', 'opt:vitesse', 'opt:vitesse=1', 'opt:vitesse=2', 'opt:vitesse=3', 'opt:vitesse=4', 'opt:vitesse=5', 'opt:gardes', 'opt:gardes=0', 'opt:gardes=2', 'opt:gardes=4', 'opt:chrono=4', 'opt:chrono=8', 'opt:chrono=12', 'opt:chrono=16', 'opt:chrono=20', 'opt:chrono=24', 'opt:chrono=28', 'opt:niveau=1', 'opt:niveau=2', 'opt:niveau=3', 'opt:niveau=4', 'opt:niveau=5', 'opt:niveau=6', 'opt:niveau=7', 'opt:niveau=8', 'opt:niveau=9', 'opt:niveau=10', 'opt:niveau=11', 'opt:niveau=12', 'opt:niveau=13', 'opt:niveau=14', 'opt:niveau=15', 'opt:niveau=16', 'opt:niveau=17', 'opt:niveau=18', 'opt:niveau=19', 'opt:niveau=20', 'opt:niveau=21', 'opt:niveau=22', 'opt:niveau=23', 'opt:niveau=24', 'item:trottin', 'item:rongemur', 'item:plumet', 'item:chipeur', 'item:pavois', 'item:eteignoir', 'item:fouisse', 'item:fronde', 'item:boss', 'signe:tertre', 'signe:rives', 'signe:lune', 'signe:creux', 'item:repare', 'item:onde', 'signe:vie', 'signe:coeurs', 'signe:avec', 'signe:restent', 'item:force', 'signe:ferme', 'signe:abri', 'signe:reparer', 'item:piece', 'item:etage', 'item:nappe', 'signe:sansmetier', 'signe:pret', 'signe:lanterne', 'signe:toutnoir'],
	},
	gold: {
		sources: [
			{ id: 'rocher', name: 'Caisse', p: 0.24, art: 'item:rocher', group: 'Terrain' },
			{ id: 'coffre', name: 'Coffre', p: 0.4, art: 'item:coffre', group: 'Terrain' },
			// D-390 : plus il est dur, plus la chance monte, 20 % pour un boss ; 40 % reste à ce qui s'ouvre en trois coups. Mesure : mesures/or-monstres.md.
			{ id: 'petit', name: 'Marcheur', p: 0.1, art: 'item:trottin', group: 'Automates' },
			{ id: 'ruse', name: 'Rusés', p: 0.12, art: 'item:chipeur', group: 'Automates' },
			{ id: 'dur', name: 'Durs', p: 0.15, art: 'item:fronde', group: 'Automates' },
			{ id: 'fort', name: 'Blindé', p: 0.18, art: 'item:pavois', group: 'Automates' },
			{ id: 'boss', name: 'Boss', p: 0.2, art: 'item:boss', group: 'Automates' },
		],
		draw: jeuOr,
	},
	odds: { by: ['atouts', 'niveau'], of: lecOdds, draw: lecTire },
	maps: {
		prairie: {
			label: 'Plaine', solid: '#~', fit: (c, r) => terrain('prairie', c, r),
			rows: ['.................',
				'.................',
				'.....#.....#.....',
				'....#.......#....',
				'.................',
				'....#.......#....',
				'.....#.....#.....',
				'.................',
				'.................'],
			starts: { 2: { sym: 'c', at: [[0, 0], [16, 8]] }, 4: { sym: 'hv', at: [[0, 0], [16, 0], [16, 8], [0, 8]] } },
		},
		gues: {
			label: 'Rivière', solid: '#~', fit: (c, r) => terrain('gues', c, r),
			rows: ['.................',
				'.................',
				'........~........',
				'.................',
				'..~~~.~...~.~~~..',
				'.................',
				'........~........',
				'.................',
				'.................'],
			starts: { 2: { sym: 'c', at: [[0, 0], [16, 8]] }, 4: { sym: 'hv', at: [[0, 0], [16, 0], [16, 8], [0, 8]] } },
		},
		ile: {
			label: 'Île', solid: '#~', fit: (c, r) => terrain('ile', c, r),
			rows: ['.................',
				'.................',
				'....~~~~.~~~~....',
				'....~.......~....',
				'.................',
				'....~.......~....',
				'....~~~~.~~~~....',
				'.................',
				'.................'],
			starts: { 2: { sym: 'c', at: [[0, 0], [16, 8]] }, 4: { sym: 'hv', at: [[0, 0], [16, 0], [16, 8], [0, 8]] } },
		},
		ravins: {
			label: 'Couloirs', solid: '#~', fit: (c, r) => terrain('ravins', c, r),
			rows: ['.................',
				'.................',
				'...#....#....#...',
				'...#....#....#...',
				'...#.........#...',
				'...#....#....#...',
				'...#....#....#...',
				'.................',
				'.................'],
			starts: { 2: { sym: 'c', at: [[0, 0], [16, 8]] }, 4: { sym: 'hv', at: [[0, 0], [16, 0], [16, 8], [0, 8]] } },
		},
		monts: {
			label: 'Montagnes', solid: '#~', fit: (c, r) => terrain('monts', c, r),
			rows: ['.................',
				'.................',
				'.................',
				'...###.###.###...',
				'.................',
				'...###.###.###...',
				'.................',
				'.................',
				'.................'],
			starts: { 2: { sym: 'c', at: [[0, 0], [16, 8]] }, 4: { sym: 'hv', at: [[0, 0], [16, 0], [16, 8], [0, 8]] } },
		},
	},
	stats: { garde: { label: 'Gardes', picto: 'opt:gardes' } },
	pages: ['terrain', 'reglages', 'mort', 'depart'],
	variants: {
		battle: {
			label: 'Bataille', sides: { sizes: [2, 4] }, bets: { min: 0, max: 100000, default: 10 },
			terrain: {
				layout: 'lieu', parts: ['rochers'],
				size: {
					w: 'largeur', h: 'hauteur', base: 9, step: 2, min: [17, 9], max: [21, 13], auto: [[4, 17, 11], [8, 19, 11]], plan: terPlan,
					legend: {'#':['mur', '#262a31'], '~':['mur', '#264459'], '+':['caisse', '#7d8b88'], '.':['sol', '#5f4839'], d: ['dalle', '#434c56'], c: ['coeur', '#ff4438', 'rond'], f: ['filon', '#66727b'], e: ['source', '#ffb445', 'rond'] },
				},
			},
			howto: {
				aim: 'Casse les autres fortins et reste le dernier debout',
				// NOTE 2026-12-29 (D-619) : l'acier du départ, que la fiche montre dès la première seconde, cède la place au choix qui fait la partie.
				// Où sa vie remonte, le guide le dit quand elle baisse.
				tips: ['Chaque garde te suit ou tient ta base', 'Tes coups épargnent ton équipe ; entre rivaux, on se pousse'],
			},
		},
		tours: {
			label: 'Tour par tour', tagline: 'Trois actions chacun, jouées en même temps',
			mode: 'mixed', turn: { seconds: 20, option: 'chrono' }, duration: 720, players: { min: 2, max: 8, fair: [2, 4, 8] },
			sides: { sizes: [2, 4] }, bets: { min: 0, max: 100000, default: 10 },
			terrain: {
				layout: 'lieu', parts: ['rochers'],
				size: {
					w: 'largeur', h: 'hauteur', base: 9, step: 2, min: [17, 9], max: [21, 13], auto: [[4, 17, 11], [8, 19, 11]], plan: terPlan,
					legend: {'#':['mur', '#262a31'], '~':['mur', '#264459'], '+':['caisse', '#7d8b88'], '.':['sol', '#5f4839'], d: ['dalle', '#434c56'], c: ['coeur', '#ff4438', 'rond'], f: ['filon', '#66727b'], e: ['source', '#ffb445', 'rond'] },
				},
			},
			howto: {
				aim: 'Casse les autres fortins et reste le dernier debout',
				pad: { stick: 'Aller, frapper', a: 'Bâtir', b: 'Module ou fini' },
				tips: ['Tes choix se voient, sauf les 3 dernières secondes', 'Tes coups épargnent ton équipe ; tout le monde se croise'],
				// Ce que le tour par tour a de plus passe devant ; étages et réparations s'apprennent alors du guide, à l'instant où ils servent (Y53).
				items: [
					{ art: 'item:carton', kind: 'tresor', name: 'Acier', says: 'Pour bâtir et réparer. 9 au plus' },
					{ art: 'item:lueur', kind: 'tresor', name: 'Cellule', says: 'Métier : 2. Étage : 2, puis 3. 6 au plus' },
					{ art: 'item:piece', kind: 'tresor', name: "Pièce d'or", says: 'Pour ton compte. En cassant' },
					{ art: 'item:coeur', kind: 'sol', name: 'Fortin', says: '8 coups par cœur. Sans cœur, plus de retour.' },
					{ art: 'item:mur', kind: 'sol', name: 'Mur', says: '1 d\'acier. Ton équipe passe, pas les rivaux' },
					{ art: 'item:tourelle', kind: 'sol', name: 'Tourelle', says: '3 d\'acier, sur ton mur. 3 au plus' },
					{ art: 'item:mine', kind: 'sol', name: 'Usine', says: '3 d\'acier, sur son coin. Elle en fabrique' },
					{ art: 'item:garde', kind: 'sol', name: 'Gardes', says: 'Contre ton fortin, appelle-les' },
					{ art: 'item:rocher', kind: 'sol', name: 'Caisse', says: '2 coups : +2 d\'acier' },
					{ art: 'item:coffre', kind: 'sol', name: 'Coffre', says: '3 coups : le module tombe, prends-le' },
					{ art: 'item:socle', kind: 'sol', name: 'Rond de métier', says: '2 cellules. Un seul, pour toute la partie' },
					{ art: 'item:nuit', kind: 'sol', name: 'Nuit', says: 'À la fin, une case claire' },
					{ art: 'item:belier', kind: 'role', group: 'Métiers', name: 'Sapeur', says: 'Casse murs et cœurs 2 fois plus vite' },
					{ art: 'item:rempart', kind: 'role', name: 'Défenseur', says: 'Répare tout, tire plus loin' },
					{ art: 'item:ombre', kind: 'role', name: 'Éclaireur', says: '+1 case par action, ses tourelles ralentissent' },
					{ art: 'item:cle', kind: 'sort', group: 'Modules', name: 'Piratage', says: 'Tourelle rivale à toi, 3 actions' },
					{ art: 'item:froisse', kind: 'sort', name: 'Explosif', says: '-2 coups au bâti rival proche' },
					{ art: 'item:encre', kind: 'sort', name: 'Pluie acide', says: '-2 vie aux rivaux du cercle' },
					{ art: 'item:brume', kind: 'sort', name: 'Fumigène', says: 'Tourelles aveugles, 3 actions' },
					{ art: 'item:colle', kind: 'sort', name: 'Résine', says: 'Rivaux ralentis, 3 actions' },
					{ art: 'item:raccourci', kind: 'sort', name: 'Repli', says: 'Au fortin. Un coup l\'annule' },
				],
				panels: [
					{
						id: 'temps', title: 'Préparer, révéler',
						rows: [
							{ art: 'item:socle', name: 'Préparer', says: '3 actions : marche, geste. Ombres pâles : celles des autres' },
							{ art: 'item:coeur', name: 'Frapper', says: 'Pousse vers la cible, relâche, repousse' },
							{ art: 'item:tourelle', name: 'Révéler', says: 'Tout se joue ensemble. Même case : le plus court chemin passe' },
						],
					},
				],
			},
		},
		aventure: {
			label: 'Aventure', tagline: 'Les automates veulent votre fortin',
			format: 'adventure', goal: 'coop', stages: 24, duration: 3600, players: { min: 1, max: 8 },
			terrain: {
				parts: ['niveau'], plan: nivPlan,
				legend: {
					'#': ['mur', '#262a31'],
					'~': ['mur', '#264459'],
					'+': ['caisse', '#7d8b88'],
					'.': ['sol', '#5f4839'],
					d: ['dalle', '#434c56'],
					c: ['coeur', '#ff4438', 'rond'],
					f: ['filon', '#66727b'],
					e: ['lueur', '#ffb445', 'rond'],
					p: ['porte', '#0b0f14'],
					l: ['lanterne', '#ffc857', 'rond'],
					r: ['chemin', '#a08460'],
					h: ['phare', '#fff1d6', 'bloc'],
				},
			},
			howto: {
				aim: 'Gardez le fortin, tous ensemble',
				tips: ['Bâtis tes tourelles dans les virages du chemin', 'Vie basse ? Elle remonte contre le fortin, au calme'],
				// Contre les monstres, un sort ne gêne aucun joueur : c'est un bonus, et l'option « Sorts » de la bataille n'a rien à y couper (F41, Z69).
				items: [
					{ art: 'item:carton', kind: 'tresor', name: 'Acier', says: 'Pour bâtir. +2 par caisse. 30 au plus' },
					{ art: 'item:lueur', kind: 'tresor', name: 'Cellule', says: 'Étage : 2, puis 3. 6 au plus' },
					// Le mur est le pied de la tourelle : une ligne pour les deux laisse sa place à la pièce (D-298) sans passer les 24 (Y53).
					{ art: 'item:piece', kind: 'tresor', name: "Pièce d'or", says: 'Pour ton compte. Prise par une IA : à un joueur' },
					{ art: 'item:tourelle', kind: 'sol', name: 'Mur, tourelle', says: 'Un mur, puis 3 d\'acier dessus : elle tire' },
					{ art: 'item:mine', kind: 'sol', name: 'Usine', says: '3 d\'acier, sur son coin. Elle en fabrique' },
					{ art: 'item:piege', kind: 'sol', name: 'Piège', says: '2 d\'acier. -2 vie aux automates' },
					{ art: 'item:garde', kind: 'sol', name: 'Gardes', says: 'Contre le fortin, appelle-les' },
					{ art: 'item:coffre', kind: 'sol', name: 'Coffre', says: '3 coups : le module tombe, prends-le' },
					{ art: 'item:socle', kind: 'sol', name: 'Rond de métier', says: 'Gratuit. Sapeur, Défenseur ou Éclaireur' },
					{ art: 'item:trottin', kind: 'sol', name: 'Marcheur', says: "Suit le chemin jusqu'au fortin" },
					{ art: 'item:rongemur', kind: 'sol', name: 'Broyeur', says: 'Broie murs et tourelles' },
					{ art: 'item:plumet', kind: 'sol', name: 'Planeur', says: 'Passe par-dessus les murs' },
					{ art: 'item:chipeur', kind: 'sol', name: 'Voleur', says: 'Prend 4 d\'acier. Battu, il le rend' },
					{ art: 'item:pavois', kind: 'sol', name: 'Blindé', says: 'Frappe-le de dos' },
					{ art: 'item:eteignoir', kind: 'sol', name: 'Brouilleur', says: 'Brouille les tourelles : va le frapper' },
					{ art: 'item:fouisse', kind: 'sol', name: 'Foreuse', says: 'Frappe-la quand elle sort' },
					{ art: 'item:fronde', kind: 'sol', name: 'Lanceur', says: 'Casse les tourelles de loin' },
					{ art: 'item:boss', kind: 'sol', name: 'Boss', says: 'Aux niveaux 6, 12, 18 et 24' },
					{ art: 'item:repare', kind: 'bonus', name: 'Réparation', says: 'Remet une tourelle à neuf' },
					{ art: 'item:onde', kind: 'bonus', name: 'Onde de choc', says: '-1 à tous les automates du cercle' },
					{ art: 'item:encre', kind: 'bonus', name: 'Pluie acide', says: '-2 vie aux automates du cercle' },
					{ art: 'item:nappe', kind: 'bonus', name: 'Lenteur', says: 'Les automates y marchent lentement' },
					{ art: 'item:colle', kind: 'bonus', name: 'Résine', says: 'Ralentit les automates du cercle' },
					{ art: 'item:raccourci', kind: 'bonus', name: 'Repli', says: 'Au fortin. Un coup l\'annule' },
				],
			},
		},
	},
	options: {
		chrono: {
			label: 'Chrono',
			type: 'range',
			min: 4,
			max: 28,
			step: 4,
			default: 20,
			page: 'reglages',
			modes: ['tours'],
			hint: 'Pour préparer tes 3 actions',
			labels: { 4: '4 secondes', 8: '8 secondes', 12: '12 secondes', 16: '16 secondes', 20: '20 secondes', 24: '24 secondes', 28: '28 secondes' },
		},
		mouvements: {
			label: 'Mouvements',
			type: 'range',
			min: 1,
			max: 5,
			default: 4,
			page: 'depart',
			stat: 'moves',
			modes: ['tours'],
			hint: 'Cases à marcher par action',
			labels: { 1: '1 case', 2: '2 cases', 3: '3 cases', 4: '4 cases', 5: '5 cases' },
		},
		niveau: {
			label: 'Niveau',
			type: 'range',
			min: 1,
			max: 24,
			default: 1,
			stage: true,
			marks: { boss: [6, 12, 18, 24] },
			page: 'terrain',
			modes: ['aventure'],
			hint: "Où commence l'aventure",
		},
		difficulte: {
			label: 'Difficulté',
			type: 'choice',
			choices: ['tranquille', 'vive', 'rude', 'terrible'],
			default: 'vive',
			page: 'reglages',
			modes: ['aventure'],
			labels: { tranquille: 'Facile', vive: 'Normale', rude: 'Dure', terrible: 'Très dure' },
			hint: 'Force des automates : -30 % à +60 %',
			hints: {
				// Le nombre ne bouge que de 15 à 20 %, la solidité fait le reste (NIV_FOULE, nivForce) : promettre un nombre serait faux.
				tranquille: '30 % de force en moins',
				vive: 'La force prévue',
				rude: '30 % de force en plus',
				terrible: '60 % de force en plus',
			},
		},
		lieu: {
			modes: ['battle', 'tours'],
			type: 'choice', choices: ['prairie', 'gues', 'ile', 'ravins', 'monts'], default: 'prairie', page: 'terrain',
			label: 'Terrain', hint: "L'endroit où l'on bâtit",
			labels: { prairie: 'Plaine', gues: 'Rivière', ile: 'Île', ravins: 'Couloirs', monts: 'Montagnes' },
			hints: { prairie: "Rien n'arrête personne", gues: 'Une rivière, et quelques passages', ile: "De l'eau autour du centre",
				ravins: 'Des couloirs étroits et décalés', monts: 'Quatre gros blocs, deux avenues' } },
		largeur: {
			modes: ['battle', 'tours'],
			type: 'range', min: 4, max: 6, default: 5, page: 'terrain',
			label: 'Largeur', hint: 'Plus grand, des voisins plus loin',
			labels: { 4: '17 cases', 5: '19 cases', 6: '21 cases' } },
		hauteur: {
			modes: ['battle', 'tours'],
			type: 'range', min: 0, max: 2, default: 1, page: 'terrain',
			label: 'Hauteur', hint: 'Plus grand, des voisins plus loin', labels: { 0: '9 cases', 1: '11 cases', 2: '13 cases' } },
		rochers: {
			modes: ['battle', 'tours'],
			type: 'choice', choices: ['aucune', 'peu', 'normal', 'beaucoup', 'partout'], default: 'normal', page: 'terrain',
			label: 'Caisses', hint: 'Chacune donne 2 d\'acier', labels: { aucune: 'Aucune', peu: 'Peu', normal: 'Normal', beaucoup: 'Beaucoup', partout: 'Partout' },
			hints: { aucune: 'Seule ton usine donne de l\'acier', peu: 'Acier rare, petites bases', normal: 'De quoi bâtir sans attendre', beaucoup: 'De l\'acier près de chacun', partout: 'Des chemins à ouvrir à coups' } },
		fin: {
			modes: ['battle', 'tours'],
			type: 'choice',
			choices: ['tot', 'normale', 'tard'],
			default: 'normale',
			page: 'reglages',
			// D-185 : la durée se dit Courte, Normale, Longue, jamais « Tôt » ou « Tard ». Pas de « Jamais » : sans la nuit, deux joueurs bien gardés ne finiraient pas (T38).
			label: 'Durée',
			// NOTE 2026-12-28 : aucune heure ici. Elle change avec la vitesse du jeu, et la nuit vient plus tôt quand un seul château reste (D-507).
			hint: 'La nuit finit la partie',
			labels: { tot: 'Courte', normale: 'Normale', tard: 'Longue' },
			hints: { tot: 'La nuit tombe plus tôt', normale: 'Le temps de bâtir et d\'attaquer', tard: 'La nuit tombe plus tard' },
			byMode: { tours: { hints: { tot: 'Nuit au tour 10 au plus tard', normale: 'Nuit au tour 14 au plus tard', tard: 'Nuit au tour 18 au plus tard' } } },
		},
		atouts: {
			modes: ['battle', 'tours'],
			type: 'choice', choices: ['aucun', 'rares', 'normal', 'foison'], default: 'normal', page: 'reglages',
			// Il en vient plus ou moins ; lesquels, c'est l'option d'après. « Sorts » pour les deux ne disait pas laquelle régler.
			label: 'Coffres', hint: 'Combien il en arrive', labels: { aucun: 'Aucun', rares: 'Peu', normal: 'Normal', foison: 'Beaucoup' },
			hints: { aucun: 'Pas de coffre, aucun module', rares: 'Deux fois moins de coffres', normal: 'Un coffre de temps en temps',
				foison: 'Deux fois plus de coffres' } },
		// NOTE 2026-12-28 (F41) : ce qui frappe les autres depuis un objet tiré au sort se coupe un par un, à part du nombre de coffres.
		sorts: {
			modes: ['battle', 'tours'],
			type: 'set', choices: ['cle', 'froisse', 'encre', 'brume', 'colle', 'raccourci'], default: ['cle', 'froisse', 'encre', 'brume', 'colle', 'raccourci'], page: 'reglages',
			when: { atouts: ['rares', 'normal', 'foison'] },
			min: 1, label: 'Modules', hint: 'La partie en tire trois',
			labels: { cle: 'Piratage', froisse: 'Explosif', encre: 'Pluie acide', brume: 'Fumigène', colle: 'Résine', raccourci: 'Repli' },
			hints: { cle: 'Une tourelle rivale, pour un temps', froisse: '-2 coups au bâti rival proche', encre: '-2 vie aux rivaux du cercle', brume: 'Dedans, aucune tourelle ne vise', colle: 'Ralentit les rivaux du cercle', raccourci: 'Au fortin, avec tes gardes' } },
		// F32 : la clé et ses valeurs sont d'avant (sauvegardes) ; nom, crans et dessin sont ceux de l'option « Butin » du SDK (S80, D-230).
		perte: {
			modes: ['battle', 'tours'],
			type: 'choice', choices: ['rien', 'quart', 'moitie', 'troisquarts', 'tout'], default: 'moitie', page: 'mort',
			label: 'Butin', hint: 'Ce que lâche celui qui tombe', labels: { rien: 'Rien', quart: 'Quart', moitie: 'Moitié', troisquarts: 'Trois quarts', tout: 'Tout' },
			hints: { rien: 'On garde tout, même son module', quart: "Un quart de ce qu'il porte", moitie: "La moitié de ce qu'il porte",
				troisquarts: "Trois quarts de ce qu'il porte",
				tout: 'Tout son acier, toutes ses cellules' } },
		// J14 : une attente se dit en secondes (D-185) ; un mot ne dirait pas combien de temps on regarde.
		// « Retour » seul est le bouton qui revient en arrière : traduits d'un seul mot, l'un des deux serait faux (2.16.0).
		attente: {
			byMode: { tours: { default: 'court' } },
			inTurns: { hint: 'Ton attente quand tu tombes', labels: { court: 'Aussitôt', moyen: '1 de tes tours', long: '2 de tes tours' } },
			modes: ['battle', 'tours'],
			type: 'choice', choices: ['court', 'moyen', 'long'], default: 'moyen', page: 'mort',
			label: 'Retour en jeu', hint: 'Ton attente quand tu tombes', labels: { court: '3 secondes', moyen: '5 secondes', long: '9 secondes' } },
		coeur: {
			modes: ['battle', 'tours'],
			// NOTE 2026-12-27 : pas de château à 1 cœur. Il tombait à 0:41 et la partie passait sous la minute une fois sur trois (T38).
			type: 'range', min: 2, max: 5, default: 3, stat: 'lives', page: 'depart',
			label: 'Fortin', hint: 'Cœurs au départ, 8 coups chacun',
			labels: { 2: '2 cœurs', 3: '3 cœurs', 4: '4 cœurs', 5: '5 cœurs' } },
		/*
			* D-206 : ni château, ni vitesse, ni gardes à régler en aventure. Les 24 niveaux sont chiffrés pour une allure « Normale » (NIV_TIENT, 52),
			* et le record compte les niveaux tenus : plus vite ou mieux gardé serait une seconde Difficulté cachée, et deux records ne se
			* compareraient plus. Aux tours, on compte des cases par action : la vitesse n'y change rien.
			*/
		vitesse: {
			modes: ['battle'],
			type: 'range', min: 1, max: 5, default: 2, stat: 'speed', page: 'depart',
			label: 'Vitesse', hint: 'Ton allure quand tu marches',
			labels: { 1: 'Lente', 2: 'Normale', 3: 'Vive', 4: 'Rapide', 5: 'Très rapide' } },
		gardes: {
			modes: ['battle', 'tours'],
			type: 'range', min: 0, max: 4, step: 2, default: 4, stat: 'garde', page: 'depart',
			label: 'Gardes', hint: 'Tes sentinelles au départ', labels: { 0: 'Aucun', 2: '2 gardes', 4: '4 gardes' } },
	},
	sound: {
		/*
			* NOTE 2026-12-29 (D-615, Q11) : refait dans la matière de l'image, l'acier. Trois familles, et rien d'autre.
			* L'acier frappé : un corps et ses partiels à 2,76 et 5,40 fois, ceux d'une barre libre ; c'est ce rapport faux qui dit « métal », jamais
			* une note juste. Le moteur et la basse : deux triangles à un demi-ton ou à 2 Hz, qui grondent ensemble. La tôle et les vérins : du bruit
			* filtré, bref pour un choc, long pour un frottement. Toujours aucune onde carrée ni en dents de scie : elles sonnent comme une vieille
			* console. Aucune sirène (pas de hauteur qui monte et redescend), aucun coup de feu : une tourelle rivette.
			*/
		recipes: {
			alarme: [['tone', 'triangle', 622.25, 616, 0, 0.14, 0.9], ['tone', 'triangle', 622.25, 616, 0.13, 0.14, 0.9], ['tone', 'triangle', 622.25, 616, 0.26, 0.14, 0.9], ['tone', 'triangle', 622.25, 616, 0.39, 0.14, 0.9], ['tone', 'triangle', 622.25, 610, 0.52, 0.6, 0.95], ['tone', 'sine', 1717, 1700, 0, 0.5, 0.5], ['tone', 'sine', 1717, 1690, 0.52, 0.5, 0.5], ['noise', 9000, 2500, 0, 0.05, 0.6]],
			fele: [['noise', 11000, 3500, 0, 0.04, 0.8], ['tone', 'sine', 830.61, 822, 0, 0.7, 0.75], ['tone', 'sine', 880, 871, 0.01, 0.7, 0.6], ['tone', 'sine', 2292, 2260, 0, 0.4, 0.4], ['tone', 'triangle', 150, 60, 0, 0.18, 0.6], ['noise', 7000, 1800, 0.1, 0.06, 0.5], ['noise', 5000, 1200, 0.19, 0.08, 0.35]],
			cran: [['tone', 'triangle', 130, 50, 0, 0.26, 0.9], ['tone', 'triangle', 115, 46, 0.24, 0.28, 0.8], ['tone', 'triangle', 130, 50, 0.8, 0.26, 0.9], ['tone', 'triangle', 115, 46, 1.04, 0.28, 0.8], ['tone', 'sine', 932.33, 830.61, 0, 1.3, 0.5], ['tone', 'sine', 987.77, 880, 0, 1.3, 0.4], ['noise', 2600, 180, 0, 0.3, 0.6], ['noise', 1800, 120, 0.8, 0.45, 0.6]],
			brise: [['noise', 11000, 900, 0, 0.5, 0.8], ['noise', 900, 70, 0.05, 1.4, 0.7], ['tone', 'triangle', 140, 40, 0, 1, 0.9], ['tone', 'sine', 1318.51, 1240, 0, 0.8, 0.5], ['tone', 'sine', 3639, 3400, 0, 0.4, 0.3], ['tone', 'sine', 987.77, 930, 0.24, 0.5, 0.45], ['tone', 'sine', 1567.98, 1480, 0.46, 0.4, 0.35], ['tone', 'sine', 739.99, 660, 0.66, 0.8, 0.4]],
			croule: [['noise', 3000, 250, 0, 0.42, 0.7], ['tone', 'triangle', 150, 55, 0, 0.3, 0.8], ['tone', 'sine', 554.37, 530, 0.04, 0.22, 0.4], ['tone', 'sine', 1530, 1470, 0.04, 0.16, 0.3], ['tone', 'sine', 415.3, 390, 0.2, 0.34, 0.4], ['noise', 1300, 160, 0.2, 0.5, 0.6], ['tone', 'triangle', 110, 48, 0.2, 0.34, 0.6]],
			vol: [['noise', 7000, 1600, 0, 0.12, 0.6], ['tone', 'triangle', 523.25, 415.3, 0, 0.15, 0.75], ['noise', 5000, 1200, 0.13, 0.12, 0.6], ['tone', 'triangle', 392, 277.18, 0.13, 0.18, 0.8], ['noise', 3400, 600, 0.28, 0.26, 0.7], ['tone', 'triangle', 261.63, 174.61, 0.28, 0.34, 0.9], ['tone', 'sine', 1444, 1146, 0, 0.14, 0.35], ['tone', 'sine', 722, 482, 0.28, 0.3, 0.35]],
			compte: [['tone', 'triangle', 293.66, 292, 0, 0.42, 0.75], ['tone', 'triangle', 311.13, 309, 0, 0.42, 0.55], ['tone', 'triangle', 98, 80, 0, 0.24, 0.8], ['noise', 9000, 2600, 0, 0.03, 0.7], ['noise', 4500, 1500, 0.11, 0.025, 0.5]],
			attaque: [['tone', 'triangle', 146.83, 146.83, 0, 0.42, 0.9], ['tone', 'triangle', 146.83, 146.83, 0.35, 0.42, 0.9], ['tone', 'triangle', 146.83, 146.83, 0.7, 1.2, 0.9], ['tone', 'triangle', 220, 220, 0.7, 1.1, 0.7], ['tone', 'triangle', 311.13, 293.66, 0.7, 1.1, 0.6], ['noise', 3200, 160, 0, 0.24, 0.8], ['noise', 3200, 160, 0.35, 0.24, 0.8], ['noise', 6000, 140, 0.7, 0.5, 0.9]],
			effrite: [['noise', 500, 60, 0, 1.9, 0.8], ['noise', 3400, 300, 0.1, 0.28, 0.5], ['noise', 2800, 260, 0.5, 0.28, 0.5], ['noise', 2200, 180, 0.95, 0.4, 0.5], ['tone', 'triangle', 185, 92.5, 0, 1.6, 0.7], ['tone', 'triangle', 196, 98, 0, 1.6, 0.6], ['tone', 'triangle', 98, 46, 0, 1.9, 0.6], ['tone', 'sine', 510, 392, 0.5, 0.7, 0.3]],
			eboule: [['noise', 2400, 500, 0, 0.1, 0.4], ['tone', 'sine', 329.63, 300, 0, 0.13, 0.35], ['tone', 'triangle', 120, 70, 0.03, 0.1, 0.35]],
			sauf: [['tone', 'triangle', 146.83, 146.83, 0, 0.2, 0.6], ['tone', 'triangle', 220, 220, 0.16, 0.2, 0.6], ['tone', 'triangle', 293.66, 293.66, 0.32, 0.75, 0.55], ['tone', 'triangle', 440, 440, 0.32, 0.7, 0.5], ['tone', 'sine', 1214, 1210, 0.32, 0.4, 0.2], ['noise', 2600, 400, 0, 0.07, 0.4], ['noise', 5000, 600, 0.32, 0.14, 0.4]],
			cloche: [['tone', 'sine', 440, 438, 0, 0.65, 0.7], ['tone', 'sine', 1214, 1208, 0, 0.4, 0.4], ['tone', 'sine', 2376, 2360, 0, 0.2, 0.25], ['tone', 'triangle', 220, 219, 0, 0.4, 0.4], ['noise', 8000, 2500, 0, 0.03, 0.5]],
			shoot: [['noise', 5200, 1100, 0, 0.05, 0.4], ['tone', 'triangle', 220, 95, 0, 0.08, 0.5]],
			tir2: [['noise', 4700, 1000, 0, 0.055, 0.4], ['tone', 'triangle', 200, 88, 0, 0.09, 0.5]],
			tir3: [['noise', 5800, 1250, 0, 0.045, 0.4], ['tone', 'triangle', 245, 105, 0, 0.07, 0.5]],
			gel: [['noise', 2600, 220, 0, 0.42, 0.6], ['tone', 'triangle', 329.63, 246.94, 0, 0.13, 0.65], ['tone', 'triangle', 246.94, 185, 0.13, 0.14, 0.6], ['tone', 'triangle', 185, 123.47, 0.27, 0.2, 0.6], ['noise', 6000, 6000, 0.1, 0.02, 0.5], ['noise', 6000, 6000, 0.24, 0.02, 0.5]],
			coup1: [['noise', 9000, 2600, 0, 0.025, 0.5], ['tone', 'sine', 392, 384, 0, 0.13, 0.5], ['tone', 'sine', 1082, 1060, 0, 0.1, 0.4], ['tone', 'triangle', 150, 80, 0, 0.06, 0.4]],
			coup2: [['noise', 8200, 2400, 0, 0.025, 0.5], ['tone', 'sine', 369.99, 362, 0, 0.14, 0.5], ['tone', 'sine', 1021, 1000, 0, 0.1, 0.4], ['tone', 'triangle', 140, 75, 0, 0.06, 0.4]],
			coup3: [['noise', 9800, 2800, 0, 0.025, 0.5], ['tone', 'sine', 415.3, 407, 0, 0.12, 0.5], ['tone', 'sine', 1146, 1123, 0, 0.09, 0.4], ['tone', 'triangle', 160, 85, 0, 0.06, 0.4]],
			fort: [['noise', 9000, 600, 0, 0.12, 0.8], ['tone', 'triangle', 140, 45, 0, 0.24, 0.9], ['tone', 'sine', 523.25, 505, 0, 0.32, 0.55], ['tone', 'sine', 1444, 1400, 0, 0.22, 0.4], ['noise', 1400, 160, 0.05, 0.18, 0.7]],
			// NOTE 2026-12-27 : en un seul bruit court, il ressemblait à mes propres coups (H9). Deux chocs qui tombent d'une octave : c'est moi qui ai mal.
			hit: [['tone', 'triangle', 311.13, 293.66, 0, 0.08, 0.8], ['noise', 2600, 700, 0, 0.05, 0.6], ['tone', 'triangle', 155.56, 116.54, 0.09, 0.25, 0.9], ['tone', 'triangle', 164.81, 123.47, 0.09, 0.25, 0.7], ['noise', 1100, 200, 0.09, 0.16, 0.7]],
			menace: [['tone', 'triangle', 554.37, 554.37, 0, 0.1, 0.8], ['tone', 'triangle', 587.33, 587.33, 0.15, 0.1, 0.8], ['tone', 'triangle', 622.25, 622.25, 0.27, 0.1, 0.85], ['tone', 'triangle', 659.26, 659.26, 0.37, 0.09, 0.9], ['tone', 'triangle', 739.99, 739.99, 0.45, 0.18, 0.95], ['noise', 7000, 2400, 0, 0.03, 0.6], ['noise', 7000, 2400, 0.27, 0.03, 0.6], ['noise', 9000, 2400, 0.45, 0.06, 0.7]],
			boom: [['noise', 2200, 70, 0, 0.55, 0.9], ['tone', 'triangle', 110, 35, 0, 0.45, 0.9], ['noise', 9000, 1200, 0, 0.05, 0.6], ['tone', 'sine', 622.25, 580, 0.14, 0.22, 0.2], ['noise', 3800, 700, 0.22, 0.2, 0.25]],
			piege: [['noise', 8000, 3000, 0, 0.03, 0.7], ['tone', 'triangle', 233.08, 220, 0, 0.07, 0.7], ['noise', 10000, 1800, 0.08, 0.05, 0.8], ['tone', 'sine', 698.46, 680, 0.08, 0.3, 0.6], ['tone', 'sine', 1928, 1880, 0.08, 0.2, 0.45], ['tone', 'triangle', 147, 80, 0.08, 0.2, 0.7]],
			tombe: [['tone', 'triangle', 587.33, 110, 0, 0.42, 0.6], ['tone', 'triangle', 311.13, 58, 0.02, 0.42, 0.5], ['noise', 3000, 140, 0.42, 0.26, 0.7], ['tone', 'triangle', 120, 48, 0.42, 0.26, 0.8], ['tone', 'sine', 493.88, 470, 0.42, 0.2, 0.3]],
			revient: [['noise', 250, 2800, 0, 0.32, 0.35], ['tone', 'triangle', 82.41, 164.81, 0, 0.32, 0.6], ['tone', 'triangle', 123.47, 246.94, 0, 0.32, 0.4], ['tone', 'triangle', 220, 220, 0.3, 0.26, 0.55], ['tone', 'triangle', 329.63, 329.63, 0.3, 0.26, 0.5], ['noise', 6000, 1800, 0.3, 0.04, 0.5]],
			sorti: [['tone', 'triangle', 220, 220, 0, 0.26, 0.8], ['tone', 'triangle', 207.65, 207.65, 0.2, 0.26, 0.8], ['tone', 'triangle', 174.61, 174.61, 0.4, 0.26, 0.8], ['tone', 'triangle', 110, 103.83, 0.6, 0.95, 0.95], ['tone', 'triangle', 116.54, 110, 0.6, 0.95, 0.6], ['tone', 'sine', 607, 590, 0.6, 0.7, 0.45], ['noise', 2400, 100, 0.6, 0.55, 0.8]],
			coin: [['tone', 'sine', 739.99, 736, 0, 0.05, 0.45], ['tone', 'sine', 2039, 2028, 0, 0.04, 0.3], ['noise', 9000, 3200, 0, 0.02, 0.4], ['tone', 'sine', 739.99, 736, 0.055, 0.1, 0.45], ['tone', 'sine', 2039, 2028, 0.055, 0.07, 0.3], ['noise', 9000, 3200, 0.055, 0.02, 0.35]],
			rare: [['noise', 1200, 9000, 0, 0.16, 0.3], ['tone', 'triangle', 440, 440, 0, 0.1, 0.5], ['tone', 'triangle', 659.26, 659.26, 0.07, 0.1, 0.5], ['tone', 'triangle', 880, 880, 0.14, 0.34, 0.5], ['tone', 'sine', 2429, 2420, 0.14, 0.26, 0.25]],
			pose: [['tone', 'triangle', 146.83, 120, 0, 0.1, 0.7], ['noise', 2600, 500, 0, 0.05, 0.5], ['tone', 'triangle', 185, 150, 0.09, 0.11, 0.6], ['tone', 'sine', 510, 500, 0.09, 0.14, 0.35], ['noise', 6000, 1200, 0.09, 0.04, 0.5]],
			ameliore: [['noise', 7000, 2500, 0, 0.025, 0.5], ['noise', 7600, 2700, 0.07, 0.025, 0.5], ['noise', 8200, 2900, 0.14, 0.025, 0.5], ['tone', 'triangle', 146.83, 220, 0, 0.2, 0.5], ['noise', 5000, 700, 0.21, 0.07, 0.6], ['tone', 'triangle', 293.66, 293.66, 0.21, 0.36, 0.55], ['tone', 'triangle', 440, 440, 0.21, 0.3, 0.4], ['tone', 'sine', 810, 806, 0.21, 0.24, 0.35]],
			power: [['noise', 400, 5000, 0, 0.28, 0.4], ['tone', 'triangle', 146.83, 293.66, 0, 0.2, 0.6], ['tone', 'triangle', 293.66, 293.66, 0.18, 0.55, 0.55], ['tone', 'triangle', 440, 440, 0.2, 0.55, 0.45], ['tone', 'triangle', 587.33, 587.33, 0.22, 0.6, 0.45], ['tone', 'triangle', 73.42, 73.42, 0.18, 0.5, 0.5]],
			refus: [['tone', 'triangle', 174.61, 164.81, 0, 0.08, 0.85], ['noise', 1500, 400, 0, 0.04, 0.6], ['tone', 'triangle', 164.81, 155.56, 0.1, 0.15, 0.9], ['tone', 'triangle', 174.61, 164.81, 0.1, 0.15, 0.75], ['noise', 1500, 300, 0.1, 0.06, 0.6]],
			appel: [['noise', 3000, 900, 0, 0.08, 0.5], ['tone', 'triangle', 220, 220, 0, 0.2, 0.75], ['noise', 1400, 500, 0.18, 0.4, 0.3], ['tone', 'triangle', 293.66, 293.66, 0.18, 0.7, 0.8], ['tone', 'triangle', 296.5, 296.5, 0.18, 0.7, 0.6], ['tone', 'triangle', 440, 440, 0.18, 0.55, 0.4]],
			rappel: [['noise', 4000, 700, 0, 0.05, 0.6], ['tone', 'triangle', 293.66, 293.66, 0, 0.18, 0.6], ['noise', 4000, 600, 0.18, 0.06, 0.6], ['tone', 'triangle', 196, 196, 0.18, 0.5, 0.65], ['tone', 'triangle', 98, 98, 0.18, 0.5, 0.5], ['tone', 'sine', 541, 535, 0.18, 0.25, 0.35]],
			lueur: [['tone', 'sine', 1046.5, 1046.5, 0, 0.3, 0.45], ['tone', 'sine', 1046.5, 1046.5, 0.3, 0.3, 0.45], ['tone', 'sine', 1396.91, 1396.91, 0.6, 0.8, 0.5], ['tone', 'triangle', 523.25, 523.25, 0.6, 0.8, 0.4], ['tone', 'sine', 2888, 2880, 0, 0.12, 0.2], ['tone', 'sine', 2888, 2880, 0.3, 0.12, 0.2], ['noise', 900, 4000, 0, 0.6, 0.2]],
			nuit: [['noise', 2000, 90, 0, 0.3, 0.8], ['tone', 'triangle', 120, 50, 0, 0.35, 0.9], ['noise', 2000, 90, 0.4, 0.3, 0.8], ['tone', 'triangle', 120, 50, 0.4, 0.35, 0.9], ['noise', 6000, 80, 0.8, 0.55, 0.85], ['tone', 'triangle', 120, 45, 0.8, 0.7, 0.9], ['tone', 'triangle', 138.59, 138.59, 0.8, 1.1, 0.8], ['tone', 'triangle', 146.83, 146.83, 0.8, 1.1, 0.75]],
			clic: [['noise', 8000, 3000, 0, 0.02, 0.45], ['tone', 'sine', 698.46, 670, 0, 0.045, 0.5]],
			page: [['noise', 500, 2800, 0, 0.16, 0.5], ['tone', 'triangle', 185, 150, 0.12, 0.08, 0.5], ['noise', 5000, 1500, 0.12, 0.03, 0.4]],
			choix: [['tone', 'triangle', 293.66, 293.66, 0, 0.07, 0.55], ['tone', 'triangle', 440, 440, 0.06, 0.17, 0.6], ['noise', 6000, 1800, 0.06, 0.02, 0.35]],
			mise: [['tone', 'sine', 1318.51, 1310, 0, 0.06, 0.5], ['tone', 'sine', 1108.73, 1100, 0.06, 0.12, 0.5], ['tone', 'sine', 3060, 3040, 0.06, 0.06, 0.3], ['noise', 8000, 3000, 0, 0.02, 0.4], ['tone', 'triangle', 164.81, 140, 0.06, 0.06, 0.4]],
			cagnotte: [['tone', 'sine', 1108.73, 1100, 0, 0.1, 0.45], ['tone', 'sine', 1318.51, 1310, 0.07, 0.1, 0.45], ['tone', 'sine', 987.77, 980, 0.13, 0.1, 0.45], ['tone', 'sine', 1479.98, 1470, 0.2, 0.12, 0.5], ['tone', 'triangle', 293.66, 293.66, 0.28, 0.45, 0.55], ['tone', 'triangle', 440, 440, 0.28, 0.45, 0.45], ['tone', 'sine', 1214, 1208, 0.28, 0.35, 0.35], ['noise', 9000, 3000, 0, 0.3, 0.25]],
			grade: [['tone', 'triangle', 146.83, 146.83, 0, 0.18, 0.75], ['tone', 'triangle', 220, 220, 0.15, 0.18, 0.75], ['tone', 'triangle', 293.66, 293.66, 0.3, 0.18, 0.75], ['tone', 'triangle', 440, 440, 0.45, 0.75, 0.75], ['tone', 'triangle', 587.33, 587.33, 0.45, 0.7, 0.45], ['noise', 5000, 800, 0, 0.06, 0.5], ['noise', 7000, 900, 0.45, 0.18, 0.5], ['tone', 'sine', 1214, 1208, 0.45, 0.4, 0.25]],
			blip: [['noise', 6000, 2100, 0, 0.02, 0.45], ['tone', 'sine', 1214, 1208, 0, 0.05, 0.35], ['noise', 4000, 1400, 0.05, 0.02, 0.4], ['tone', 'triangle', 440, 438, 0.05, 0.16, 0.6], ['tone', 'triangle', 220, 219, 0.05, 0.12, 0.35]],
			win: [['tone', 'triangle', 146.83, 146.83, 0, 0.2, 0.85], ['tone', 'triangle', 220, 220, 0.17, 0.2, 0.85], ['tone', 'triangle', 293.66, 293.66, 0.34, 0.2, 0.8], ['tone', 'triangle', 293.66, 293.66, 0.51, 1.2, 0.75], ['tone', 'triangle', 369.99, 369.99, 0.51, 1.1, 0.6], ['tone', 'triangle', 440, 440, 0.51, 1.2, 0.7], ['noise', 3000, 160, 0, 0.22, 0.7], ['noise', 7000, 150, 0.51, 0.5, 0.8]],
			lose: [['tone', 'triangle', 293.66, 293.66, 0, 0.22, 0.6], ['tone', 'triangle', 261.63, 261.63, 0.2, 0.22, 0.6], ['tone', 'triangle', 220, 220, 0.4, 0.22, 0.6], ['tone', 'triangle', 164.81, 155.56, 0.6, 0.85, 0.65], ['tone', 'triangle', 174.61, 164.81, 0.6, 0.85, 0.35], ['noise', 900, 100, 0.6, 0.4, 0.5]],
		},
		prio: { alarme: 5, fele: 5, cran: 5, brise: 5, compte: 5, attaque: 5, effrite: 5, menace: 5, cloche: 5, nuit: 5, croule: 4, vol: 4, boom: 4, piege: 4, sorti: 4, hit: 3, gel: 2, tombe: 3, sauf: 3, power: 3, rare: 3, ameliore: 2, appel: 3, rappel: 3, lueur: 3, revient: 2, refus: 3, pose: 2, coup1: 2, coup2: 2, coup3: 2, fort: 2, coin: 2, shoot: 1, tir2: 1, tir3: 1, eboule: 1, clic: 1, page: 1, choix: 1, mise: 2, cagnotte: 2, grade: 2, blip: 2, win: 4, lose: 4 },
		gain: { alarme: -3, cloche: 1, brise: -1, hit: 2, refus: 1, nuit: -1, shoot: 3, tir2: 3, tir3: 3, coup1: -1, coup2: -1, coup3: -1, eboule: 1, blip: 1, clic: 3, page: 3, vol: -1, fort: -2, cagnotte: -2, revient: -1, ameliore: -1, menace: 1, sauf: -1, tombe: 1 },
		music: { lobby: 'carton-lobby.mp3', menu: 'carton-menu.mp3', play: 'carton-play.mp3', tense: 'carton-tense.mp3', podium: 'carton-podium.mp3' },
		loops: { lobby: [0.3, 42.039], menu: [0.3, 35.856], play: [0.3, 160.3], tense: [0.3, 48.3] },
		credits: [
			{ file: 'carton-lobby.mp3', title: 'Avant la nuit', author: 'The Arcadian', source: 'https://thearcadians.io/jeux/carton-plein.html', license: 'CC0-1.0' },
			{ file: 'carton-menu.mp3', title: 'Ordre de mission', author: 'The Arcadian', source: 'https://thearcadians.io/jeux/carton-plein.html', license: 'CC0-1.0' },
			{ file: 'carton-play.mp3', title: 'Aux armes', author: 'The Arcadian', source: 'https://thearcadians.io/jeux/carton-plein.html', license: 'CC0-1.0' },
			{ file: 'carton-tense.mp3', title: 'Courant coupé', author: 'The Arcadian', source: 'https://thearcadians.io/jeux/carton-plein.html', license: 'CC0-1.0' },
			{ file: 'carton-podium.mp3', title: 'Carton plein', author: 'The Arcadian', source: 'https://thearcadians.io/jeux/carton-plein.html', license: 'CC0-1.0' },
		],
	},
	howto: {
		aim: 'Casse les autres fortins et reste le dernier debout',
		pad: { stick: 'Aller, frapper', a: 'Bâtir', b: 'Module ou piège' },
		tips: ['Bâtis encore sur ton mur : il devient une tourelle', 'Vie basse ? Rentre au fortin : elle y remonte, au calme'],
		/*
			* NOTE 2026-12-28 (Y53, D-337) : une ligne par chose, 24 lignes et 200 mots par mode, le nombre avec l'image. Cette liste et ses trois
			* panneaux faisaient 55 lignes et 625 mots, quatre fois l'aide de Boom Royal ; personne n'y trouvait rien. Le reste est dit par le
			* guide (78) à l'instant où il sert. Chaque image item: a sa ligne (Z15) ; un état (vie, protégé, fermé) est un signe:, sans ligne.
			*/
		items: [
			{ art: 'item:carton', kind: 'tresor', name: 'Acier', says: 'Pour bâtir et réparer. 9 au plus' },
			{ art: 'item:lueur', kind: 'tresor', name: 'Cellule', says: 'Métier : 2. Étage : 2, puis 3. 6 au plus' },
			{ art: 'item:coeur', kind: 'sol', name: 'Fortin', says: '8 coups par cœur. Sans cœur, plus de retour.' },
			{ art: 'item:mur', kind: 'sol', name: 'Mur', says: '1 d\'acier. Ton équipe passe, pas les rivaux' },
			{ art: 'item:tourelle', kind: 'sol', name: 'Tourelle', says: '3 d\'acier, sur ton mur. 3 au plus' },
			{ art: 'item:mine', kind: 'sol', name: 'Usine', says: '3 d\'acier, sur son coin. Elle en fabrique' },
			{ art: 'item:piege', kind: 'sol', name: 'Piège', says: '2 d\'acier. -2 vie aux rivaux. 2 au plus' },
			{ art: 'item:garde', kind: 'sol', name: 'Gardes', says: 'Contre ton fortin, appelle-les' },
			{ art: 'item:rocher', kind: 'sol', name: 'Caisse', says: '2 coups : +2 d\'acier' },
			{ art: 'item:coffre', kind: 'sol', name: 'Coffre', says: '3 coups : le module tombe, prends-le' },
			{ art: 'item:socle', kind: 'sol', name: 'Rond de métier', says: '2 cellules. Un seul, pour toute la partie' },
			{ art: 'item:nuit', kind: 'sol', name: 'Nuit', says: 'Dans le noir, ta vie baisse' },
			{ art: 'item:belier', kind: 'role', group: 'Métiers', name: 'Sapeur', says: 'Casse murs et cœurs 2 fois plus vite' },
			{ art: 'item:rempart', kind: 'role', name: 'Défenseur', says: 'Répare tout, tire plus loin' },
			{ art: 'item:ombre', kind: 'role', name: 'Éclaireur', says: '20 % plus vite, ses tourelles ralentissent' },
			{ art: 'item:cle', kind: 'sort', group: 'Modules', name: 'Piratage', says: 'Tourelle rivale à toi 8 s' },
			{ art: 'item:froisse', kind: 'sort', name: 'Explosif', says: '-2 coups au bâti rival proche' },
			{ art: 'item:encre', kind: 'sort', name: 'Pluie acide', says: '-2 vie aux rivaux du cercle' },
			{ art: 'item:brume', kind: 'sort', name: 'Fumigène', says: 'Dedans, tourelles aveugles 5 s' },
			{ art: 'item:colle', kind: 'sort', name: 'Résine', says: 'Rivaux ralentis 2,5 s' },
			{ art: 'item:raccourci', kind: 'sort', name: 'Repli', says: 'Au fortin. Un coup l\'annule' },
			{ art: 'item:etage', kind: 'sol', name: 'Étage', says: 'Avec un métier : 2 cellules, puis 3' },
			{ art: 'item:piece', kind: 'tresor', name: "Pièce d'or", says: 'Pour ton compte. Dans caisses et coffres' },
			{ art: 'item:force', kind: 'tresor', name: 'Vie nuit', says: 'Pris : +1 cœur, +1 vie la nuit. Perdu : -1 vie' },
		],
		titles: {
			'CHEF DE CHANTIER': 'A bâti le plus de choses',
			'DÉMOLISSEUR': 'A cassé le plus de murs et de tourelles',
			'ASSIÉGEANT': 'A le plus frappé les fortins',
			'INDÉLOGEABLE': 'A le plus frappé près de son fortin',
			'CHEF DES GARDES': 'A le plus frappé avec ses gardes',
			'ACCAPAREUR': "A ramassé le plus de cellules",
			'PILLARD': 'A pris le plus d\'acier chez les autres',
			'TECHNICIEN': 'A touché le plus souvent avec ses modules',
			'INTACT': "N'a perdu aucun cœur avant la fin",
			'SANS FILET': 'A tenu le plus longtemps sans fortin',
			'OPÉRATEUR': 'A le plus aidé les tourelles',
			'SANG-FROID': 'A réussi le plus de techniques',
			'RIEN À SIGNALER': 'N\'a mené dans aucun compte',
		},
		shared: 'RIEN À SIGNALER',
	},
	init: jeuInit,
	turnStart: jeuTour,
	togetherEnd: jeuCloche,
	stage: aveStage,
	update(s, a) { jeuUpdate(s, a); dgeSuit(s, a) },                            // dgeSuit (84) : la place des pseudos, gardée d'un pas à l'autre
	panel: lecFiche,
	moment: lecMoment,
	guide: lecGuide,
	marks: lecRepere,
	acts: lecActes,
	draw(s, g, a) { desTout(g, s.tours ? tpsVue(s) : s, a) },
	bot(s, p, a) { return iaMain(s, p, a) },
})
