// Sac de Nœuds : constantes de règle et petits outils communs (CONTRAT §2.11, §4.1).
// Les mots montrés et les mots d'ici (NOTE 2026-12-29, D-615, 2.16.0) : le jeu a quitté la laine pour un poste électrique, les clés non, car
// sauvegardes, IA, sons et suites les lisent. laine : la charge ; pelote : la pile ; fonte, folie : la surcharge ; ciseaux : les pinces ;
// ourson : le Blindé ; herisson : le Canon ; souris, souriceau : les Éclaireurs ; belier : le Foreur ; ver : le Soudeur ; epingle : Court-jus ;
// paquet : le colis ; Grignote : Rongeuse ; Croque-nœud : Broyeuse ; Pondeuse et œuf : Porteuse et Capsule ; Endormeuse : Brouilleuse ;
// Mite : un parasite ; bobineuse : La Bobineuse ; reine : La Matrice ; manege : Rotor ; goulue : La Rame ; cocon : Le Caisson, et ses couches des plaques ; poudre, endormi : brouillé. Un commentaire parle avec les clés.
// M16 (danger annoncé au sol) : rien ne frappe une case ici ; aux tours, chaque ordre montre sa troupe et sa route sur le fil avant de partir.
// Un nombre de règle ne se change qu'ici, avec sa mesure avant et après dans mesures/.
const PAS_S=36                             // pas par seconde de montre à « Normale »
const PERSONNE=-1,EQUIPE=-2,MITE=-3  // les maîtres qui ne sont pas une place : bois, toute l'équipe en aventure, les Mites
// T17 : un revenu qui monte avec ce qu'on tient est interdit ; ici le propriétaire l'a demandé. Plafonné à quatre nœuds,
// un nœud se reprend sans cesse ; mesuré (§13), et réglé ici d'abord si le meneur s'envole.
// NOTE 2026-12-29 (D-617) : 6, 12, 17 puis 20 % ne se devinaient pas. Chaque nœud vaut 5 % du revenu sans nœud (1,25), et la fiche l'écrit.
const ENERGIE={max:10,periode:86,bonus:[0.25,0.3125,0.375,0.4375,0.5],fois:2,prise:2,depart:[0,3,4,5,6,7]}   // periode : pas pour un point, sans nœud
// prise : ce que rend un nœud qu'on vient de prendre. NOTE 2026-12 : sans elle, une troupe à 4 pour un nœud ne se remboursait jamais, et qui
// attendait chez soi battait qui jouait (mesures/battle-2.md). Le revenu sans nœud a monté pour la même raison : pris en grippe, on joue encore.
// Longueurs en mailles, vit en mailles par s à la montre, repos en pas de coup à coup, laine : coup contre un point,
// bande : ce qu'une bande ôte au plus à un point par coup ; loin : mailles qui s'ajoutent à l'écart, prefere : ce que la cape ajoute.
// fauche : têtes d'une même bande qu'un seul coup atteint, 1 pour les autres.
// Le Hérisson gagne de peu contre l'Ourson, cape et Manteau compris (outils/duels.js) : ses PV et son repos ne bougent pas sans elle.
// NOTE 2026-12 : quatre troupes au même prix, pour qu'on choisisse sur ce qui est en face et non sur ce qui est le moins cher. Quand les
// Souriceaux coûtaient 3 et ôtaient 2 à un point, ils prenaient 78 % de l'énergie et toutes les victoires (mesures/battle-1.md).
const TROUPE={ourson:{prix:4,pv:14,tetes:1,vit:1.6,coup:2,fauche:3,laine:2,repos:43,loin:0,proie:'souris',prefere:{pv:4}},herisson:{prix:4,pv:5,tetes:1,vit:2.5,coup:1,laine:0.5,repos:29,loin:4,proie:'ourson',prefere:{pv:1}},souris:{prix:4,pv:2,tetes:3,vit:3.6,coup:1,laine:1,bande:1,repos:29,loin:0,proie:'herisson',prefere:{tetes:1}},belier:{prix:4,pv:8,tetes:1,vit:2.2,coup:1,laine:4,repos:50,loin:0,proie:'',prefere:{pv:2}},ver:{prix:2,pv:4,tetes:1,vit:2.5,coup:1,laine:1,repos:72,loin:0,proie:'',prefere:{soin:1,rend:4}},}
const RONDE=['ourson','herisson','souris','belier','ver']    // l'ordre de B, qui ne change jamais
const SOIN={cadence:36,pv:1,laine:4}                      // Ver : pas pour 1 PV ou 1 de laine ; laine rendue avant de repartir
const LEVE=18,EVEIL=11,ENTRE=18,FOIS=3,FILE={souris:5,paire:2,ver:2}   // FILE : mailles pour les Souris, écarts pour les deux autres
const PREFERE=3                            // au combien-ième lâcher la troupe devient la préférée
// parFil : par joueur et par sens ; allie : le même quand il a des alliés ; camp : tout le camp, par sens, jamais plus que ce que le fil porte (placesFil).
const PLAFOND={troupes:[0,6,6,6,6,4,4,3,3],parFil:[0,3,3,3,3,2,2,2,2],allie:2,camp:4},ECART=[0,2,1.5,2,2,3,3,3,3]
const DORT=144                             // pas sans avancer ni frapper : le camp de cette troupe ne retient plus sa place sur le fil
const NOEUD={plein:8,pris:4,portee:2,cadence:54,vise:18,calme:180,repos:72,memoire:180,finMax:4,finPris:2}   // fin… : dès la phase 2
// tirs : combien de camps une pelote vise à la fois. Elle rend aussi les coups à qui la frappe de plus loin que sa portée. petit : laine au plus d'un petit nœud.
// abri : imprenable, à chaque retour ; reserve : énergie au moins au retour ; tard, abriTard : ce que laisse une pelote défaite au premier rythme de la fonte.
// folie : la charge qu'une pile garde au plus en entrant dans la dernière phase, par nombre de joueurs ; elan : ce qu'elle a au moins. À deux, sans
// eux, le meneur de 2:00 gagnait 94 fois sur 100. NOTE 2026-12-29 (D-589) : réservés à deux joueurs pendant quelques heures (« deux minutes de
// vols effacées »), puis remis partout : à quatre, l'ami qu'un complice sert passait de 47 à 57 parties gagnées sur 100, 45 au plus demandées ;
// remonter les plus basses à 15 et non à 12, à trois et quatre, le ramène à 43 (mesures/regles-7.md). NOTE 2026-12-28 (B15, D-048) : aucun plafond dès cinq. À huit, le meneur de la mi-partie ne gagnait que 13 fois sur 100, autant que
// n'importe qui, et mener ne servait à rien ; sans plafond, 31. mesures/regles-3.md.
const PELOTE={laine:[0,18,24,30,38,46],plus:10,garde:0.5,portee:2,cadence:54,tirs:1,petit:30,abri:216,souffle:4,memoire:360,refaite:8,reserve:5,tard:4,abriTard:108,duel:1.5,elan:[0,0,12,15,15,12,12,12,12],folie:[0,0,12,30,30,99,99,99,99],}
const PONT={de:0.25,a:0.75,prix:2,annonce:22,ouvert:216,solide:360,ciseaux:288,chute:36}
const SKIN={vit:[0,6,7,8,9,10],teint:3,touche:0.4,assis:0.2,rentre:0.6,repit:3,garde:0.4,perd:2}   // touche : part d'écart ; perd : l'énergie qu'un rival fait lâcher en touchant ; garde : secondes où A attend l'énergie
const BOITE={premiere:720,periode:{aucune:0,rares:1800,normal:900,foison:540},annonce:108,coups:3,avant:360}
const MANEGE={periode:540,avant:72}   // pas entre deux crans du Bouton qui tourne ; pas de prévenance
const T_ACTIF=62,T_AFFRONTER=1260,T_FIN={tot:3420,normale:4320,tard:5220},PLANCHER_FIN=3780,SAUT=360
const FONTE={pas:[36,24,12],a:[0,720,1440],fin:2520}  // pas pour un point de laine, et dès quand, depuis s.fin0
// Ce que vaut chaque mot d'une option (§8.1).
const NOEUDS={mous:2,souples:3,normaux:4,fermes:6,serres:8}
const VOL={rien:0,quart:0.25,moitie:0.5,troisquarts:0.75,tout:1}
const RESTE={miette:4,noeud:8,demi:16}
const RETOUR={court:4,moyen:8,long:14}                    // secondes à la montre
const OBJETS=['manteau','grelot','de','epingle','elastique','double']// NOTE 2026-12-29 (D-617) : 4 de vie sauf 2 au Blindé, moitié prix sauf le Soudeur offert. Un seul nombre pour toutes : à 3, le Canon abat encore
// le Blindé dans le même nombre de coups (outils/duels.js).
const OBJET={vie:3,grelot:4/3,de:6,epingle:1,double:36,part:0.5,patience:360}   // de : tirs arrêtés ; part : ce que coûte la seconde ; patience : pas où elle attend sa place
// pas : images d’un battement ; cloche : image du compte. Le noyau borne une révélation à 3 s, soit 180 images.
const PT={chrono:20,premier:8,plafond:30,presse:8,calme:8,cache:3,battements:4,pas:42,cloche:170,ordres:3,energie:5,bonus:[0,0,1,1,2],marche:{ourson:2,herisson:3,belier:3,ver:3,souris:4},loin:6,repos:2,ver:2,affronter:5,plancher:8,fonte:[3,5,7,9,11,13],noeud:3,fin:{tot:9,normale:12,tard:15},boites:{aucune:[],rares:[4,9],normal:[3,6,9],foison:[2,4,6,8,10]},attente:2,}
const AV={// cadence : pas entre deux tirs d'un nœud, bien plus lents qu'en bataille. NOTE 2026-12-28 (T43) : ces tirs faisaient plus de la moitié du travail
// d'une équipe qui tapait A sans bouger, et tenaient des niveaux à sa place. NOTE 2026-12-29 : 108, puis 144. Dix pour cent par nœud jusqu'à cinq
// (D-617) nourrit mieux qui ne joue pas ; borner à quatre ôtait aux IA un niveau sur trois en fin d'aventure (mesures/regles-7.md). rage : ce que frappe une vague qui dépasse sa durée (50).
prepare:720,reprepare:432,calme:360,hate:1.6,rage:2,retard:1,cadence:144,reprises:4,ecran:24,solide:432,ecart:2,force:[0,0.5,1,1.4,1.75,2,2.2,2.4,2.6],gros:[0,1,1,1,1,1.15,1.25,1.4,1.5],points:[0,8,10,14,14,16,16,20,20],laine:2,seul:900,troupes:[0,6,6,5,4,3,3,2,2],difficulte:{tranquille:0.7,vive:1,rude:1.2,terrible:1.4},bonus:[0,0.1,0.2,0.3,0.4,0.5],ouvre:{souris:1,ourson:3,herisson:4,belier:7,ver:13},}
const FX_T=36,FX_MAX=20                 // vie d'un effet à dessiner : son champ t part de là et descend à 0
const r2=(v)=>Math.round(v*100)/100
const borne=(v,min,max)=>Math.max(min,Math.min(max,v))// Refaite à chaque appel, cette petite liste coûtait un dixième de l'image à huit joueurs. Partagées, donc figées : on les copie pour les changer.
const RANGS=Array.from({length:65},(z,n)=>Object.freeze(Array.from({length:n},(y,i)=>i)))
const autour=(n)=>RANGS[n]||Array.from({length:n},(z,i)=>i)// Une demi-seconde vraie aux cinq vitesses du jeu : ce qui prévient ne raccourcit pas quand la partie accélère (E11).
const signe=(a,n)=>Math.max(n,Math.ceil(a.realSeconds(0.5))+2)
const sec=(a,v)=>Math.round(a.realSeconds(v))
const equipe=(a,id)=>{if(id===PERSONNE||id===MITE)return id
if(a.variant==='aventure')return EQUIPE
const c=a.side(id)
return c<0?id:c}// Un nœud de bois n'est l'ami de personne, pas même d'un autre nœud de bois.
const amis=(a,i,j)=>i!==PERSONNE&&j!==PERSONNE&&(i===j||equipe(a,i)===equipe(a,j))// ----- Le long d'un fil : q = { f, u, sens } -----
const long=(s,f)=>s.res.fils[f][2]
const boutDe=(s,f,sens)=>s.res.fils[f][sens>0?1:0]
const departDe=(s,f,sens)=>s.res.fils[f][sens>0?0:1]
const reste=(s,q)=>(q.sens>0?long(s,q.f)-q.u:q.u)
const surPont=(s,f,u)=>f>=0&&s.res.fils[f][3]>0&&u>=long(s,f)*PONT.de&&u<=long(s,f)*PONT.a
const pontDe=(s,f)=>s.ponts.find((p)=>p.f===f)||null
const prixDe=(g)=>TROUPE[g].prix
const prixDouble=(g)=>Math.ceil(TROUPE[g].prix*OBJET.part)
const parFil=(a,id)=>(a.players.some((p)=>p.id!==id&&amis(a,id,p.id))?PLAFOND.allie:PLAFOND.parFil[a.players.length])// Un fil court à l'écart large ne porte pas quatre corps : la file déborderait en tas (feuille, décision 8).
const placesFil=(s,f)=>Math.min(PLAFOND.camp,Math.max(1,Math.floor(long(s,f)/s.res.e)))// Le double, à qui m'a vidé et à lui seul : tout, au réglage d'origine. NOTE 2026-12-29 (D-619) : le double valait contre n'importe qui, la
// vengeance ne visait personne. « Rien » reste rien.
const volDe=(a,vengeance)=>Math.min(1,VOL[a.opt.vol]*(vengeance?2:1))
const resteDe=(a)=>RESTE[a.opt.reste]*(a.players.length===2?PELOTE.duel:1)// NOTE 2026-12-28 : l'option « Retour » n'est plus offerte aux tours : on n'y attend son point qu'une partie sur six, elle ne changeait rien (J9).
// Le premier retour prend tout le délai réglé, les suivants la moitié : personne ne passe la partie assis.
const retourDe=(s,a,dejaRevenu)=>(s.tours?Math.max(1,Math.floor(PT.attente/(dejaRevenu?2:1))):Math.round(a.realSeconds(RETOUR[a.opt.attente])/(dejaRevenu?2:1)))
const fx=(s,g,x,y,id)=>{if(s.fx.length>=FX_MAX)s.fx.shift()
s.fx.push({g,x:r2(x),y:r2(y),t:FX_T,id})}// ===== Le réseau : cinq dessins, leurs chemins, leurs ponts, le plan de l'aperçu (CONTRAT §2.1, §4.2) =====
// L'égalité vient d'ici et de rien d'autre : chaque dessin est la même tranche recopiée d'une place à la suivante, comptée
// en mailles. L'écran, lui, étire les fils : un angle ou un pixel n'entre jamais dans une règle. outils/test-reseaux.js le prouve.
const RES_CX=160,RES_CY=102,RES_W=132,RES_H=55// Part de tour de la première pelote. À huit, zéro : les rayons du Bouton tombent sur les huit directions d'un clavier.
const RES_CALE=[0,0,0.5,0.25,0.125,0.25,0.25,0.25,0]// Rives pose un îlot là où le tissu est le plus large : aux deux bouts à quatre, dans les quatre coins à huit.
const RES_CALE_RIVES=[0,0,0.5,0.25,0.875,0.25,0.25,0.25,0.0625]
const RES_GARDE=0.12                       // 7 degrés, en radians : le fil déjà regardé garde la main
// L'ovale carré (exposant 3), à pas égaux le long du bord : rend t (en places) vers le point du bord, rayon 1.
const resBord=(n,cale)=>{const N=480,pts=[],loin=[0]
for(let i=0;i<=N;i++){const c=Math.cos(2*Math.PI*i/N),s=Math.sin(2*Math.PI*i/N)
const k=Math.pow(Math.pow(Math.abs(c),3)+Math.pow(Math.abs(s),3),-1/3)
pts.push([RES_W*k*c,RES_H*k*s])
if(i)loin.push(loin[i-1]+Math.sqrt((pts[i][0]-pts[i-1][0])**2+(pts[i][1]-pts[i-1][1])**2))}return(t)=>{const d=(((t/n+cale)%1)+1)%1*loin[N],i=Math.max(1,loin.findIndex((v)=>v>=d)),w=(d-loin[i-1])/(loin[i]-loin[i-1])
return[pts[i-1][0]+(pts[i][0]-pts[i-1][0])*w,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*w]}}// L'atelier d'un dessin : point(part de rayon, part de tour, sorte) et fil(a, b, mailles, pont, sens unique).
const resAtelier=(n,cale)=>{const bord=resBord(n,cale),lieux=[],fils=[]
const point=(r,t,sorte)=>{lieux.push([r,t,sorte]);return lieux.length-1}// Un fil entre deux points du bord suit l'ovale au lieu de couper le coin : son départ s'écarte des rayons.
const fil=(a,b,l,pont,unique)=>{const[r1,t1]=lieux[a],[r2b,t2]=lieux[b],[x1,y1]=bord(t1),[x2,y2]=bord(t2)
const mx=(x1*r1+x2*r2b)/2,my=(y1*r1+y2*r2b)/2
let cx=mx,cy=my
if(r1===1&&r2b===1){const e=((t2-t1)%n+n)%n,[ox,oy]=bord(t1+(e>n/2?e-n:e)/2)
cx=mx+1.4*(ox-mx)
cy=my+1.4*(oy-my)}fils.push([a,b,l,pont,unique,r2(RES_CX+cx),r2(RES_CY+cy)])}
for(let i=0;i<n;i++)point(1,i,0)
return{n,bord,lieux,fils,point,fil}}// Au Bouton, tout droit : le rayon d'en face ; à un nombre impair, le premier des deux d'en face, dans le sens de l'horloge.
const resEnFace=(o,bouton,q)=>{const v=[]
for(const x of o.fils)if(x[0]===bouton||x[1]===bouton)v.push(x[0]===bouton?x[1]:x[0])
v.sort((a,b)=>o.lieux[a][1]-o.lieux[b][1])
return v[(v.indexOf(q)+Math.floor(v.length/2))%v.length]}// Un point à deux fils : on ressort par l'autre. Un cul-de-sac : on revient.
const resAutre=(o,p,q)=>{for(const x of o.fils){if(x[0]===p&&x[1]!==q)return x[1]
if(x[1]===p&&x[0]!==q)return x[0]}return q}// Chaque dessin pose ses points et ses fils, puis rend va(p, q) : arrivée en p depuis q, où va une troupe.
// Numéros : les pelotes d'abord, dans l'ordre du tour.
const resRosace=(o)=>{const n=o.n,M=[],D=[],petit=n<=4
if(n===2)for(let i=0;i<2;i++){M.push(o.point(1,i+0.33,1));M.push(o.point(1,i+0.67,1))}else for(let i=0;i<n;i++)M.push(o.point(1,i+0.5,1))
if(petit)for(let i=0;i<n;i++)D.push(o.point(0.5,i,1))
const B=o.point(0,0,2),k=n===2?2:1
for(let i=0;i<n;i++){o.fil(i,M[k*i],10,0,0)
if(k===2)o.fil(M[2*i],M[2*i+1],8,0,0)
o.fil(M[k*i+k-1],(i+1)%n,10,0,0)}if(k===2)for(const m of M)o.fil(m,B,10,0,0)
for(let i=0;i<n;i++){if(petit){o.fil(i,D[i],8,0,0);o.fil(D[i],B,8,1,0)}else o.fil(i,B,14,1,0)}return(p,q)=>{if(p===B)return resEnFace(o,B,q)
if(p<n)return q===M[k*p]?M[(k*p+M.length-1)%M.length]:M[k*p]
const m=M.indexOf(p)
if(k===1||m<0)return resAutre(o,p,q)// À deux, chaque nœud du bord a une pelote d'un côté (rang pair : derrière lui) et son jumeau de l'autre.
const pelote=m%2?(Math.floor(m/2)+1)%2:m/2
return q===pelote?M[m%2?m-1:m+1]:pelote}}
const resCollier=(o)=>{// NOTE 2026-12-28 : à trois et quatre joueurs, on le prenait pour la Rosace (4 % des cases de l'aperçu changeaient à quatre). L'anneau du
// dedans s'écarte du centre, qui reste vide : le trou se voit. Les mailles, elles, n'ont pas bougé.
const n=o.n,M=[],A=[],large=n===4?0.6:n===3?0.57:0.5
for(let i=0;i<n;i++)M.push(o.point(1,i+0.5,1))
for(let i=0;i<n;i++)A.push(o.point(large,i,1))
for(let i=0;i<n;i++){o.fil(i,M[i],10,0,0);o.fil(M[i],(i+1)%n,10,0,0)}for(let i=0;i<n;i++)o.fil(i,A[i],8,0,0)
for(let i=0;i<(n===2?1:n);i++)o.fil(A[i],A[(i+1)%n],10,1,0)// Venue d'une pelote, elle suit l'anneau d'un cran puis sort chez ce voisin.
return(p,q)=>{if(p<n)return q===M[p]?M[(p+n-1)%n]:M[p]
const i=A.indexOf(p)
return i<0?resAutre(o,p,q):q===i?A[(i+1)%n]:i}}// Les fils A-Bouton se suivent, dans l'ordre des places : resSuite y ajoute le décalage s.k.
const resManege=(o)=>{// NOTE 2026-12 : la seule route entre deux pelotes passait par le Bouton, où tout se bat : aucune troupe n'arrivait jamais. Le bord les relie.
const n=o.n,A=[],E=[]
for(let i=0;i<n;i++)A.push(o.point(0.55,i,1))
const B=o.point(0,0,2)
for(let i=0;i<n;i++)E.push(o.point(n>7?0.97:0.92,i+0.5,1))   // rentré : au bord, l’aperçu passerait pour un Collier
for(let i=0;i<n;i++)o.fil(i,A[i],8,0,0)
for(let i=0;i<n;i++)o.fil(A[i],B,8,1,0)
for(let i=0;i<n;i++){o.fil(i,E[i],10,0,0);o.fil(E[i],(i+1)%n,10,0,0)}return(p,q)=>(p===B?A[(A.indexOf(q)+1)%n]:p<n?(q===E[p]?E[(p+n-1)%n]:E[p]):resAutre(o,p,q))}// Îlots de deux pelotes aux effectifs pairs dès quatre, sinon d'une. Deux pelotes d'un îlot sont en miroir : tout s'écrit
// « du côté d'où elle vient », jamais « dans le sens de l'horloge ». De sa pelote, par H on va chez le voisin d'îlot, par A
// on quitte l'îlot de son côté : deux portes, deux projets, et une troupe ne tourne jamais en rond entre deux pelotes défaites.
const resRives=(o)=>{const n=o.n,w=n%2===0&&n>2?2:1,m=n/w,A=[],X=[],H=[],G=[]
for(let k=0;k<m;k++)A.push(o.point(0.56,k*w+(w-1)/2,1))
for(let k=0;k<m;k++)X.push(o.point(m===2?0.62:0.75,(k+0.5)*w+(w-1)/2,1))
if(w===2)for(let k=0;k<m;k++)H.push(o.point(1,k*w+0.5,1))
else if(n<=4)for(let k=0;k<m;k++){H.push(o.point(0.85,k+0.3,1));G.push(o.point(0.85,k-0.3,1))}for(let i=0;i<n;i++)o.fil(i,A[Math.floor(i/w)],8,0,0)
for(let i=0;i<n&&H.length;i++)o.fil(i,H[Math.floor(i/w)],w===2?10:6,0,0)
for(let k=0;k<G.length;k++)o.fil(k,G[k],6,0,0)// Aux effectifs où chaque pelote n'a qu'un fil, un pont sur deux au milieu : sinon « Partout » n'en ajouterait aucun.
const seul=H.length?1:0
for(let k=0;k<m;k++){o.fil(A[k],X[k],8,1,0);o.fil(X[k],A[(k+1)%m],8,seul,0)}return(p,q)=>{const k=A.indexOf(p)
if(k>=0&&w===2)return q===2*k?X[(k+m-1)%m]:q===2*k+1?X[k]:q===X[k]?2*k+1:2*k
if(k>=0)return q===k?X[k]:k
if(p<n&&G.length)return q===A[p]?H[p]:q===H[p]?G[p]:A[p]
return resAutre(o,p,q)}}// Sur le tour, les troupes ne vont que dans le sens de l'horloge. Une arrivée à contresens n'existe pas : la table y répond
// par un demi-tour, le seul sens permis.
const resSens=(o)=>{const n=o.n,petit=n<=4,A=[]
for(let i=0;i<n;i++){if(petit){A.push(o.point(0.62,i+0.33,1));A.push(o.point(0.62,i+0.67,1))}else A.push(o.point(0.62,i+0.5,1))}const B=o.point(0,0,2),k=petit?2:1,l=petit?8:10
for(let i=0;i<n;i++){o.fil(i,A[k*i],l,1,1)
if(petit)o.fil(A[2*i],A[2*i+1],l,1,1)
o.fil(A[k*i+k-1],(i+1)%n,l,0,1)}for(const x of A)o.fil(x,B,l,0,0)
const tour=[]
for(let i=0;i<n;i++){tour.push(i);for(let j=0;j<k;j++)tour.push(A[k*i+j])}return(p,q)=>{if(p===B)return resEnFace(o,B,q)
return tour[(tour.indexOf(p)+1)%tour.length]}}
const RES_DESSINS={rosace:resRosace,collier:resCollier,manege:resManege,rives:resRives,sens:resSens}// ----- Les flèches : une direction franche mène toujours au même fil -----
const resCourbe=(a,b,q,v)=>{const w=1-v
return[w*w*a[0]+2*w*v*q[5]+v*v*b[0],w*w*a[1]+2*w*v*q[6]+v*v*b[1]]}// L'angle d'un fil à 16 px de son point : là où l'œil lit son départ (gestes.md §1).
const resAngle=(pts,fils,f,n)=>{const q=fils[f],a=pts[q[0]],b=pts[q[1]],d=Math.sqrt((a[0]-b[0])**2+(a[1]-b[1])**2),v=Math.min(0.5,16/d)
const[x,y]=resCourbe(a,b,q,q[0]===n?v:1-v),o=pts[n]
return Math.atan2(y-o[1],x-o[0])}// Écart entre deux angles, de 0 à un demi-tour.
const resTour=(e)=>{const x=Math.abs(e)%(2*Math.PI);return x>Math.PI?2*Math.PI-x:x}// Donne à chaque fil d'un point une direction à lui, en gardant l'ordre du tour, puis prête les directions restantes au fil
// le plus proche. Quatre fils au plus : est, sud, ouest, nord. Davantage (le Bouton seul) : huit, diagonales comprises,
// sinon deux rayons voisins se disputeraient la même touche et l'un d'eux serait hors d'atteinte au clavier. Un fil à plus de
// 60 degrés de sa touche la perd : une touche ne mène jamais de travers, et il reste une diagonale pour lui.
const resPartage=(angles,nd)=>{const pas=2*Math.PI/nd,ordre=autour(angles.length).slice().sort((i,j)=>angles[i]-angles[j])
let mieux=Infinity,garde=[]
const cherche=(j,prem,der,prix,pris)=>{if(j===ordre.length){mieux=prix;garde=pris;return}for(let d=j?der+1:0;d<(j?prem+nd:nd);d++){const e=resTour(angles[ordre[j]]-d*pas),p=prix+e*e+(e>Math.PI/3?100:0)
if(p<mieux-1e-6)cherche(j+1,j?prem:d,d,p,pris.concat(d%nd))}}
cherche(0,0,0,0,[])
return{prix:mieux,touches:autour(nd).map((d)=>{const i=garde.indexOf(d)
if(i>=0&&resTour(angles[ordre[i]]-d*pas)<Math.PI/3+1e-6)return ordre[i]
let bon=-1,min=Math.PI/3
angles.forEach((x,k)=>{const e=resTour(x-d*pas);if(e<min-1e-6){min=e;bon=k}})
return bon})}}
const resFilsDe=(fils,n)=>autour(fils.length).filter((f)=>fils[f][0]===n||fils[f][1]===n)// Courbe les fils pour que chacun parte bien à part de ses voisins et sous une touche à lui. Une troupe compte en mailles :
// rien ici ne touche une règle. Quelques essais par fil, le meilleur gardé ; deux passages suffisent à poser l'ensemble.
const RES_PLIS=[0,0.12,-0.12,0.24,-0.24,0.36,-0.36,0.48,-0.48]
const RES_ANGLE=50*Math.PI/180// Ce que coûte un point, x l'angle de ses fils : deux trop serrés, ou pas une touche pour chacun. Au Bouton, seul l'écart
// compte : ses rayons se partagent déjà le tour. Les touches coûtent cher à calculer : on ne les demande qu'à un pli encore en course.
const resGene=(x,touches)=>{const min=x.length>4?0.4:RES_ANGLE
let g=0
for(let i=0;i<x.length;i++)for(let j=0;j<i;j++){const e=min-resTour(x[i]-x[j]);if(e>0)g+=20*e*e}return touches&&x.length<5?g+resPartage(x,4).prix*0.5:g}// Vrai si deux fils se coupent ailleurs qu'à leurs bouts : on y verrait un carrefour qui n'existe pas.
const resCroise=(pts,q,r)=>{// Une courbe reste dans la boîte de ses trois points : la plupart des paires s'écartent sans calcul.
for(const k of[0,1]){const a=pts[q[0]][k],b=pts[q[1]][k],c=q[5+k],d=pts[r[0]][k],e=pts[r[1]][k],f=r[5+k]
if(Math.max(a,b,c)<=Math.min(d,e,f)||Math.max(d,e,f)<=Math.min(a,b,c))return false}const l=[q,r].map((x)=>autour(6).map((i)=>resCourbe(pts[x[0]],pts[x[1]],x,i/5)))
const cote=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
for(let i=0;i<5;i++)for(let j=0;j<5;j++){const[a,b,c,d]=[l[0][i],l[0][i+1],l[1][j],l[1][j+1]]
if(cote(a,b,c)*cote(a,b,d)<-1e-6&&cote(c,d,a)*cote(c,d,b)<-1e-6)return true}return false}// Vrai si le fil sort du tissu, frôle un point qui n'est pas à lui ou croise un autre fil.
const resFrole=(pts,fils,q)=>{for(let i=1;i<4;i++){const[x,y]=resCourbe(pts[q[0]],pts[q[1]],q,i/4)
if(x<16||x>304||y<28||y>166)return true
for(let k=0;k<pts.length;k++)if(k!==q[0]&&k!==q[1]&&(pts[k][0]-x)**2+(pts[k][1]-y)**2<256)return true}return fils.some((r)=>r!==q&&resCroise(pts,q,r))}// À 2 et 4, l'écran lui-même est en miroir : un pli se choisit une fois pour un fil et toutes ses images, et chacun a les
// mêmes touches que son vis-à-vis. Rend, par fil, [fil image, sens du pli], ou null si son image est lui-même : il reste droit.
const resImages=(pts,fils,n)=>{const sym=[[1,1]]
const image=(k,mx,my)=>pts.findIndex((p)=>Math.abs(p[0]-RES_CX-mx*(pts[k][0]-RES_CX))+Math.abs(p[1]-RES_CY-my*(pts[k][1]-RES_CY))<0.1)
for(const[mx,my]of n===2?[[-1,-1]]:n===4?[[-1,1],[1,-1],[-1,-1]]:[])if(pts.every((p,k)=>image(k,mx,my)>=0))sym.push([mx,my])
return fils.map((q,f)=>{const l=[]
for(const[mx,my]of sym){const x=image(q[0],mx,my),y=image(q[1],mx,my),g=fils.findIndex((z)=>(z[0]===x&&z[1]===y)||(z[0]===y&&z[1]===x))
if(g<0)continue
if(g===f&&l.length)return null
l.push([g,mx*my*(fils[g][0]===x?1:-1)])}return l})}
const resPlie=(pts,fils,n)=>{const chez=pts.map((p,k)=>resFilsDe(fils,k)),angles=chez.map((l,k)=>l.map((f)=>resAngle(pts,fils,f,k))),images=resImages(pts,fils,n)
const droit=fils.map((q)=>[q[5],q[6]])
for(let tour=0;tour<2;tour++){fils.forEach((q,f)=>{const l=images[f]
if(!l||l.some(([g])=>g<f))return
const[a,b]=q
let min=Infinity,garde=0
const met=(o)=>l.forEach(([g,sens])=>{const x=fils[g],dx=pts[x[1]][0]-pts[x[0]][0],dy=pts[x[1]][1]-pts[x[0]][1]
x[5]=r2(droit[g][0]-dy*o*sens)
x[6]=r2(droit[g][1]+dx*o*sens)
for(const k of[x[0],x[1]])angles[k][chez[k].indexOf(g)]=resAngle(pts,fils,g,k)})
for(const o of RES_PLIS){if(o*o>=min)continue
met(o)
let g=resGene(angles[a],false)+resGene(angles[b],false)+o*o
if(g<min)g=resGene(angles[a],true)+resGene(angles[b],true)+o*o
if(g<min&&resFrole(pts,fils,q))g+=200
if(g<min-1e-3){min=g;garde=o}}met(garde)})}}
const resFleches=(pts,fils)=>pts.map((p,n)=>{const l=resFilsDe(fils,n),huit=resPartage(l.map((f)=>resAngle(pts,fils,f,n)),l.length>4?8:4).touches.map((i)=>(i<0?-1:l[i]))// Rangées est, sud, ouest, nord, puis sud-est, sud-ouest, nord-ouest, nord-est.
return l.length>4?[0,2,4,6,1,3,5,7].map((d)=>huit[d]):huit})// { pts, fils, suite, fleche } d'un réseau à n places (2 à 8), sans état ni hasard ; ponts de l'option « milieu ».
const resTrace=(cle,n)=>{const o=resAtelier(n,(cle==='rives'?RES_CALE_RIVES:RES_CALE)[n]),va=RES_DESSINS[cle](o)
const pts=o.lieux.map(([r,t,sorte],i)=>{const[x,y]=o.bord(t);return[r2(RES_CX+x*r),r2(RES_CY+y*r),sorte,i<n?i:-1]})
resPlie(pts,o.fils,n)
const file=(p,q)=>{const z=va(p,q),f=o.fils.findIndex((x)=>(x[0]===p&&x[1]===z)||(x[1]===p&&x[0]===z))
return[f,o.fils[f][0]===p?1:-1]}
return{pts,fils:o.fils,suite:o.fils.map(([a,b])=>[...file(b,a),...file(a,b)]),fleche:resFleches(pts,o.fils)}}// `partout` : tous les fils, sauf un par pelote, le premier sans pont qui en part (à défaut, qui y arrive) : la même image
// pour chacun, puisque les fils se posent place après place. Une pelote garde donc toujours une sortie (E12).
const resPonts=(r,choix)=>{const fils=r.fils.map((q)=>q.slice())
if(choix==='aucun')for(const q of fils)q[3]=0
if(choix==='partout'||choix==='ailleurs'){const garde=[]
r.pts.forEach((p,n)=>{if(p[2]!==0)return
const part=r.fils.findIndex((q)=>!q[3]&&q[0]===n)
garde.push(part>=0?part:r.fils.findIndex((q)=>!q[3]&&q[1]===n))})// « Ailleurs » : les mêmes, sauf ceux du milieu. La même image pour chaque place, elle aussi.
fils.forEach((q,f)=>{q[3]=garde.includes(f)||(choix==='ailleurs'&&r.fils[f][3])?0:1})}return{pts:r.pts,fils,suite:r.suite,fleche:r.fleche}}
const resPose=(s,r,e)=>{s.res={cle:r.cle||'aventure',parts:r.parts||r.pts.filter((p)=>p[2]===0).length,e,cap:PLAFOND.camp,pts:r.pts,fils:r.fils,suite:r.suite,fleche:r.fleche}
s.pts=r.pts.map((p)=>({de:p[2]===0&&p[3]>=0?p[3]:PERSONNE,laine:p[2]===1?NOEUD.pris:0,max:p[2]===1?NOEUD.plein:0,petit:0,abri:0,calme:0,vise:'',vise2:'',t:0,ote:[],paquet:0,}))
s.ponts=[]
r.fils.forEach((q,f)=>{if(q[3])s.ponts.push({f,etat:0,t:0,par:PERSONNE})})
s.k=1}// NOTE 2026-12-28 (2.15.1) : les fiches des joueurs prennent les deux côtés de l'écran ; le réseau se resserre dans ce qui reste (a.field).
// Une seule transformation, posée une fois quand le réseau se pose, et tout suit : marche, tirs, effets, guide, repères, et le joystick, qui
// lit ainsi les angles que l'œil voit. Rien ne change au jeu : une règle compte en mailles (fils[f][2]), jamais en pixels, et les flèches du
// clavier gardent leur table. Le tissu garde sa hauteur ; seule la largeur se resserre. marge : du bord du terrain à la dernière pelote.
// Sans a.field, ou sans fiches (le terrain y fait alors tout l'écran), rien ne bouge.
const RES_MARGE={x:23,y:23}
const resCadreDe=(a)=>{const F=a&&a.field
if(!F||F.w>300)return{k:1,x:0,l:1,y:0}
const l=(F.w/2-RES_MARGE.x)/RES_W,k=(F.h/2-RES_MARGE.y)/RES_H
return{l,k,x:F.cx-RES_CX*l,y:F.cy-RES_CY*k}}
const resVersX=(Z,x)=>(Z.l===1?x:r2(Z.x+x*Z.l)),resVersY=(Z,y)=>(Z.l===1?y:r2(Z.y+y*Z.k))
const resCadre=(s,a)=>{const Z=resCadreDe(a)
s.res.cadre=Z
if(Z.l===1)return
s.res.pts=s.res.pts.map((p)=>[resVersX(Z,p[0]),resVersY(Z,p[1]),p[2],p[3]])
s.res.fils=s.res.fils.map((q)=>[q[0],q[1],q[2],q[3],q[4],resVersX(Z,q[5]),resVersY(Z,q[6])])}// Du bord d'un point vers le milieu du tissu : le premier regard d'un joueur qui se pose.
const resCentre=(s,x,y)=>{const Z=s.res.cadre;return Z?[resVersX(Z,160)-x,resVersY(Z,98)-y]:[160-x,98-y]}// Qui s'assoit où : en équipes, les alliés côte à côte, et sur le même îlot dans Rives (d'où un décalage par deux là seulement).
// NOTE 2026-12-28 : qui a sa fiche à gauche de l'écran s'assoit à gauche. Une fois sur deux, elle était du côté opposé à sa pelote, et l'on
// prenait celle d'un autre pour la sienne. Tous les sièges se valent (outils/test-reseaux.js le prouve) : le sort ne joue plus que dans chaque
// moitié, et les sièges du milieu se tirent d'abord. En équipes, on garde le meilleur de vingt-quatre tirages.
const resSieges=(a,pts)=>{const ids=a.players.map((p)=>p.id),n=ids.length,tiers=(n+1)>>1,camps=[],xs=ids.map((id,i)=>pts[i][0]-RES_CX)
if(a.side(ids[0])<0){const rangs=a.shuffle(autour(n)).sort((i,j)=>xs[i]-xs[j]),milieu=rangs.filter((i)=>Math.abs(xs[i])<1),siege=new Array(n)
let g=a.shuffle(ids.slice(0,tiers)),d=a.shuffle(ids.slice(tiers))
if(milieu.length===1){const x=a.shuffle(ids)[0],reste=ids.filter((id)=>id!==x)
siege[milieu[0]]=x
g=a.shuffle(reste.slice(0,reste.length>>1));d=a.shuffle(reste.slice(reste.length>>1))}else if(milieu.length===2){const deux=a.shuffle([g.pop(),d.pop()]);milieu.forEach((i,j)=>{siege[i]=deux[j]})}const suite=g.concat(d)
rangs.forEach((i)=>{if(siege[i]===undefined)siege[i]=suite.shift()})
return siege}for(const id of ids){const c=a.side(id);(camps[c]=camps[c]||[]).push(id)}const note=(l)=>l.reduce((v,id,i)=>v+(Math.abs(xs[i])<1?0.5:(id<tiers)===(xs[i]<0)?1:0),0)
let mieux=[],haut=-1
const pas=a.opt.reseau==='rives'?2:1
for(let k=0;k<24;k++){const file=[].concat(...a.shuffle(camps.filter((c)=>c)).map((c)=>a.shuffle(c))),d=pas*Math.floor(a.rand()*Math.ceil(n/pas))
const l=file.map((z,i)=>file[(i+d)%n]),v=note(l)
if(v>haut){haut=v;mieux=l}}return mieux}// NOTE 2026-12-28 (D-193, J15) : le tissu ne dépend plus du seul nombre de joueurs. « Grand » : deux tranches chacun, et la place libre d'une
// tranche sur deux devient un nœud à prendre. Une rotation de deux tranches échange toujours deux joueurs : l'égalité tient. Jusqu'à quatre
// joueurs : à cinq, il y faudrait dix tranches, et l'on ne verrait plus rien. Le même tissu y a donc des fils plus longs à marcher (S84 : une
// option choisie agit toujours), les mêmes pour tous.
// « Petite » : les mêmes fils d'un cinquième plus courts, à tout effectif.
const RES_LONG=1.25,RES_COURT=0.8
const resParts=(a)=>(a.opt.taille==='grand'&&a.players.length<5?2:1)
const resPlace=(s,a)=>{const n=Math.max(2,a.players.length),k=resParts(a),cle=a.opt.reseau,r=resPonts(resTrace(cle,n*k),a.opt.ponts)
const sieges=a.fresh(()=>resSieges(a,r.pts.filter((p,i)=>i<n*k&&i%k===0)))
r.cle=cle;r.parts=n*k
const fois=a.opt.taille==='petit'?RES_COURT:a.opt.taille==='grand'&&k<2?RES_LONG:1
if(fois!==1)for(const q of r.fils)q[2]=Math.round(q[2]*fois)
for(let i=0;i<n*k;i++){const libre=i%k>0;if(libre)r.pts[i][2]=1;r.pts[i][3]=!libre&&i/k<sieges.length?sieges[i/k]:-1}resPose(s,r,ECART[n*k])
resCadre(s,a)
s.pts.forEach((p,k)=>{if(p.de>=0){p.laine=PELOTE.laine[a.statOpt(p.de).pelote]
p.max=p.laine+PELOTE.plus}else if(r.pts[k][2]===1){p.laine=NOEUDS[a.opt.noeuds]
p.paquet=1}})}// ----- Lire le réseau -----
const resPt=(s,n)=>[s.res.pts[n][0],s.res.pts[n][1]]
const resXY=(s,f,u)=>{const q=s.res.fils[f];return resCourbe(s.res.pts[q[0]],s.res.pts[q[1]],q,u/q[2])}
const resLieu=(s,q)=>(q.f>=0?resXY(s,q.f,q.u):resPt(s,q.n))
const resDir=(s,f,u,sens)=>{const q=s.res.fils[f],a=s.res.pts[q[0]],b=s.res.pts[q[1]],v=borne(u/q[2],0,1),w=1-v
const x=w*(q[5]-a[0])+v*(b[0]-q[5]),y=w*(q[6]-a[1])+v*(b[1]-q[6]),d=Math.sqrt(x*x+y*y)||1
return[x/d*sens,y/d*sens]}
const resSorties=(s,n)=>{const l=[]
s.res.fils.forEach((q,f)=>{if(q[0]===n)l.push({f,sens:1});else if(q[1]===n)l.push({f,sens:-1})})
return l}
const resPasse=(s,f,sens)=>!s.res.fils[f][4]||sens>0
const resVise=(s,n,x,y,avant)=>{if(x*x+y*y<0.04)return avant
const l=s.res.fleche[n],X=Math.abs(x),Y=Math.abs(y)
if(!x||!y)return l[x>0?0:y>0?1:x<0?2:3]// Deux flèches du clavier ensemble : une diagonale exacte, qu'un pouce ne fait pas.
if(l.length>4&&Math.abs(X-Y)<0.001)return l[y>0?(x>0?4:5):x<0?6:7]
const veut=Math.atan2(y,x)
let bon=-1,min=Math.PI/3+1e-6
for(const q of resSorties(s,n)){const e=resTour(resAngle(s.res.pts,s.res.fils,q.f,n)-veut)
const juste=e>Math.PI/3+1e-6?Infinity:e-(q.f===avant?RES_GARDE:0)
if(juste<min){min=juste;bon=q.f}}return bon}// NOTE 2026-12-28 (C14, D-437) : le joystick n'a que quatre directions, et le Bouton jusqu'à huit fils : à huit joueurs, la moitié ne
// s'atteignait plus qu'aux flèches d'un clavier. Un côté mène donc à une famille : le fil de sa touche d'abord, puis ceux qu'aucune touche
// n'a et qui partent de ce côté-là (un huitième de tour au plus, davantage si ce côté n'a pas de fil à lui). Pousser suit le fil regardé
// s'il est de la famille ; un petit coup de plus regarde le suivant. Les IA gardent resVise : rien ne change pour elles.
const RES_COTE=[47*Math.PI/180,70*Math.PI/180]
const resFamille=(s,n,x,y)=>{if(x&&y)return[]
const d=x>0?0:y>0?1:x<0?2:3,l=s.res.fleche[n].slice(0,4),g=l[d]>=0?[l[d]]:[]
const loin=RES_COTE[g.length?0:1]
for(const q of resSorties(s,n))if(!l.includes(q.f)&&resTour(resAngle(s.res.pts,s.res.fils,q.f,n)-d*Math.PI/2)<=loin)g.push(q.f)
return g}// Où mène cette poussée quand on regarde `fil` : [le fil, celui qu'un petit coup de plus ferait regarder, ou -1].
const resPrend=(s,a,id,n,x,y,fil)=>{const g=a.players[id].level>0?[]:resFamille(s,n,x,y),i=g.indexOf(fil)
if(!g.length)return[resVise(s,n,x,y,fil),-1]
if(g.length<2)return[g[0],-1]
if(!s.pl[id].dit){s.pl[id].dit=1;a.tell(a.players[id],'Retape : autre fil')}return i<0?[g[0],g[0]]:[fil,g[(i+1)%g.length]]}// Un cran toutes les 15 s, à l'horloge de la partie. De 1 à n - 1 : jamais chez soi.
const resTourne=(s,a)=>{if(s.res.cle!=='manege')return
s.k=resCran(s,Math.floor(s.pas/MANEGE.periode))}
const resCran=(s,i)=>1+i%Math.max(1,s.res.parts-1)// Au tour par tour, un cran par tour de table, lu sur le tour lui-même : le compte ne se perd pas d'un tour à l'autre.
// Au Bouton du Rotor, tous sortent s.k places plus loin : le même décalage pour chacun, donc égal pour chacun.
const resSuite=(s,f,sens)=>{const q=s.res.suite[f]
if(s.res.cle==='manege'&&s.res.pts[boutDe(s,f,sens)][2]===2){const n=s.res.parts,k=s.pt?resCran(s,s.pt.tour-1):s.k
return{f:n+(f-n+k)%n,sens:-1}}return sens>0?{f:q[0],sens:q[1]}:{f:q[2],sens:q[3]}}// Mailles à marcher depuis chez soi : un Skin remonte un sens unique, la fonte et les retours comptent comme lui.
const resDistances=(s,id)=>{const d=s.res.pts.map(()=>Infinity),chez=s.pl[id].chez
if(chez>=0)d[chez]=0
for(let i=0,bouge=true;bouge&&i<d.length;i++){bouge=false
for(const q of s.res.fils){if(d[q[0]]+q[2]<d[q[1]]){d[q[1]]=d[q[0]]+q[2];bouge=true}if(d[q[1]]+q[2]<d[q[0]]){d[q[0]]=d[q[1]]+q[2];bouge=true}}}return d}// Mailles d'une place à l'autre par un point au plus : au-delà, on ne se voit pas. Appelée des centaines de fois par pas :
// aucun tableau n'y est créé.
const resBoutA=(s,q,n)=>{if(q.f<0)return q.n===n?0:Infinity
const x=s.res.fils[q.f]
return x[0]===n?q.u:x[1]===n?x[2]-q.u:Infinity}
const resEntre=(s,q,r)=>{if(q.f>=0&&q.f===r.f)return Math.abs(q.u-r.u)
if(q.f<0&&r.f<0){if(q.n===r.n)return 0
const f=s.res.fils.find((x)=>(x[0]===q.n&&x[1]===r.n)||(x[0]===r.n&&x[1]===q.n))
return f?f[2]:Infinity}if(q.f<0)return resBoutA(s,r,q.n)
const x=s.res.fils[q.f]
return Math.min(q.u+resBoutA(s,r,x[0]),x[2]-q.u+resBoutA(s,r,x[1]))}// ----- L'aperçu : le réseau de la vraie partie, sur 25 × 15 cases -----
// NOTE 2026-12-28 (D-218) : chaque valeur de l'étape Terrain change l'aperçu. « Nœuds » posait toujours la même case ; « Sens unique »
// était un trait sans bout : son dernier quart, plus clair, dit maintenant de quel côté on arrive.
// Un fil allongé (`resPlace`, dès cinq joueurs) a la même place à l'écran : ses points clairs disent qu'il y a plus à marcher.
const RES_PLAN_NOEUD={mous:'m',souples:'k',normaux:'n',fermes:'h',serres:'d'}
const resPlan=(s,a)=>{const cols=25,rows=15,plan=new Array(cols*rows).fill('.'),starts=a.players.map(()=>[0,0]),long=a.opt&&a.opt.taille==='grand'&&resParts(a)<2// Le plan de l'aperçu est celui du tissu entier : on défait la transformation, sinon le réseau y paraîtrait plus étroit qu'il n'est.
// Un tissu « Petite » a la même place à l'écran et moins à marcher : son aperçu se resserre autour du milieu.
const Z=s.res.cadre||{l:1,k:1,x:0,y:0},z=a.opt&&a.opt.taille==='petit'?RES_COURT:1
const plat=(p)=>[160+((p[0]-Z.x)/Z.l-160)*z,98+((p[1]-Z.y)/Z.k-98)*z]
const lieu=(p)=>{const[x,y]=plat(p);return[borne(Math.floor(x*cols/320),0,cols-1),borne(Math.floor(y*rows/180),0,rows-1)]}
const pose=(p,c)=>{const[x,y]=lieu(p);plan[y*cols+x]=c}// Un fil qui saute d'une case à l'autre par le coin se lisait comme un escalier de planches coupées : on pose aussi le coin.
s.res.fils.forEach((q,f)=>{let av=null
for(let i=0;i<=60;i++){const u=q[2]*i/60,[x,y]=lieu(resXY(s,f,u)),c=surPont(s,f,u)?'u':!q[4]?'f':(q[4]>0?i>45:i<15)?'e':'s',deux=long&&(c==='f'||c==='s')&&i%20>9?'l':c
if(av&&av[0]!==x&&av[1]!==y&&plan[av[1]*cols+x]==='.')plan[av[1]*cols+x]=deux
if(plan[y*cols+x]!=='u')plan[y*cols+x]=deux
av=[x,y]}})
s.res.pts.forEach((p)=>{pose(p,p[2]===0?'p':p[2]===1?RES_PLAN_NOEUD[a.opt&&a.opt.noeuds]||'n':'b')
const i=p[3]>=0?a.players.findIndex((z)=>z.id===p[3]):-1
if(i>=0){const[x,y]=plat(p);starts[i]=[borne(Math.floor(x*cols/320),0,cols-1),borne(Math.floor(y*rows/180),0,rows-1)]}})
return{cols,rows,plan:plan.join(''),starts}}// Les règles communes aux trois modes (CONTRAT §2.2, §2.3, §2.6, §2.10, §4.3) : le Skin, l'énergie, les coups, la laine,
// la pelote perdue et le retour. Rien n'est tiré au sort ici, et l'ordre des places ne décide de rien.
const REG_MOU=0.04                         // carré de l'inclinaison sous laquelle le pouce est au repos (C10)
const REG_COS={tient:0.707,avance:0.34,retourne:0.34}   // cosinus de 45 degrés, puis de 70 et 110
const REG_GLISSE=1                         // mailles : plus près, un pouce relâché finit sur le point
const REG_BORD=0.25                        // mailles gardées avant un pont ouvert : on attend au bouton cousu, pas sur le vide
const REG_FILE=25                          // laine sous laquelle le brin de la pelote pend, puis 10 : deux alertes
const REG_CALME={alarme:216,tell:288} // pas sans coup avant qu'un nouveau coup sonne, puis s'écrive au téléphone
const REG_REVIENT=3                        // secondes : le point où quelqu'un va revenir se fixe et se montre
const REG_DIT=20                           // signes d'un message au téléphone : au-delà, le SDK coupe
const REG_CHOC={gel:5,tous:90}        // pas figés quand une pelote cède sous des coups ; pas avant de pouvoir recommencer
// Un pseudo ne se coupe pas : la phrase cède, de la plus longue à la plus courte, et le nom reste entier.
const regDit=(p,...suites)=>{const v=suites.find((t)=>(p.name+t).length<=REG_DIT);return p.name+(v===undefined?'':v)}
const regVide=()=>Object.fromEntries(RONDE.map((g)=>[g,0]))
const regStat=(s,a,id,cle)=>(s.ensemble?3:a.statOpt(a.players[id])[cle])
const regPlein=(v)=>Math.round(v*1e4)/1e4            // à deux décimales, un pas d'énergie perdrait la moitié de son bonus
// Une pelote encore entière : à qui, ou -1. Celle de l'équipe, en aventure, n'est la fiche de personne.
const regPelote=(s,n)=>{const id=s.pts[n].de
return id>=0&&s.pl[id].chez===n&&!s.pl[id].perdue?id:-1}
const regA=(s,id)=>s.pts.some((p)=>p.de===id&&p.laine>0)
function regFiche(s,a,id){const siege=s.res.pts.findIndex((p)=>p[2]===0&&p[3]===id),n=siege>=0?siege:Math.max(0,s.res.pts.findIndex((p)=>p[2]===0))
const[x,y]=resPt(s,n),devant=resVise(s,n,...resCentre(s,x,y),-1),sorties=resSorties(s,n),o=sorties.find((q)=>q.f===devant)||sorties[0]
if(s.faits[id]&&!s.faits[id].etourdi)s.faits[id].etourdi=0
s.pl[id]={enJeu:true,sorti:false,fell:0,n,f:-1,u:0,sens:o.sens,cap:[0,0],fil:o.f,vers:o.sens,autre:-1,dit:0,porte:gesRonde(s,a)[0],energie:ENERGIE.depart[regStat(s,a,id,'energie')],prefere:'',laches:regVide(),obj:'',vole:0,chez:n,perdue:0,voleur:-1,retours:0,assis:0,attend:0,ou:-1,secoue:0,repit:0,entre:0,ciseaux:0,coupe:-1,voulu:0,vg:0,but:o.f,montre:0,montres:0,vu:0,non:'',nonT:0,nonN:0,}}function regTeint(s,a,id,q){if(q.f<0)return amis(a,id,s.pts[q.n].de)
if(surPont(s,q.f,q.u))return false
const l=long(s,q.f),t=Math.min(SKIN.teint,l/4),d=amis(a,id,s.pts[s.res.fils[q.f][0]].de),b=amis(a,id,s.pts[s.res.fils[q.f][1]].de)
return(d&&b)||(d&&q.u<=t)||(b&&l-q.u<=t)}// ----- Marcher (gestes.md §4) -----
const regCos=(x,y,d)=>(x*d[0]+y*d[1])/Math.sqrt((x*x+y*y)*(d[0]*d[0]+d[1]*d[1])||1)// Le regard d'un Skin qui se pose : tout droit, comme irait sa troupe, jamais le fil d'où il vient.
function regRegard(s,q,f,sens){const o=resSuite(s,f,sens)
q.fil=o.f;q.vers=q.sens=o.sens}function regPart(s,q,f){if(q.n===q.chez&&q.assis<=0)q.but=f        // par où je sors de chez moi : c'est là que je regarderai si l'on m'y ramène
q.f=q.fil=f
q.sens=q.vers=s.res.fils[f][0]===q.n?1:-1
q.u=q.sens>0?0:long(s,f)
q.autre=-1}// Un pont ouvert ne se franchit pas ; qui est déjà dessus est l'affaire de la coupe.
function regButee(s,q){const p=pontDe(s,q.f),l=long(s,q.f)
if(!p||p.etat!==2)return Infinity
const bord=q.sens>0?l*PONT.de-REG_BORD-q.u:q.u-l*PONT.a-REG_BORD
return bord>-REG_BORD?Math.max(0,bord):Infinity}// Le pouce relâché tout près d'un point : on s'y pose. Un petit coup de pouce au départ tourne donc le regard sans faire partir.
function regGlisse(s,q,d){if(q.f<0)return
const l=long(s,q.f),devant=reste(s,q),derriere=l-devant
if(Math.min(devant,derriere)>REG_GLISSE*(q.autre>=0?2:1))return      // choisir son fil laisse le temps d'un vrai petit coup
const avance=devant<=derriere?q.sens:-q.sens
if(Math.min(devant,derriere)>d){q.u=r2(q.u+avance*d);return}q.n=boutDe(s,q.f,avance)
if(avance===q.sens)regRegard(s,q,q.f,q.sens)
else if(q.autre>=0){q.fil=q.autre;q.vers=q.sens=departDe(s,q.fil,1)===q.n?1:-1}q.f=-1;q.u=0;q.autre=-1}
/*
	* Avance de d mailles, points franchis compris. Le reste d'un pas sert au fil suivant : sans cela on ralentirait à chaque nœud.
	* Arrivé, pouce toujours poussé, on enchaîne sur le fil visé, sauf celui d'où l'on vient ; sinon on se pose, et `cap` retient
	* cette poussée pour que la même ne nous renvoie pas en arrière au pas d'après.
	*/
function regAvance(s,q,x,y,d){for(let i=0;i<3&&d>0;i++){const l=long(s,q.f),fait=Math.min(d,reste(s,q),regButee(s,q))
q.u=borne(q.u+q.sens*fait,0,l)
d-=fait
if(reste(s,q)>0.005){q.u=r2(q.u);return}const vient=q.f
q.n=boutDe(s,vient,q.sens)
regRegard(s,q,vient,q.sens)
q.f=-1;q.u=0
const f=resVise(s,q.n,x,y,-1)
if(f<0||f===vient)return
regPart(s,q,f)}}function regMarche(s,a,id,x,y){const q=s.pl[id]
if(q.sorti||!q.enJeu||q.assis>0||q.attend>0||q.coupe>=0)return
const d=SKIN.vit[regStat(s,a,id,'vitesse')]/PAS_S,pousse=x*x+y*y>=REG_MOU
if(!pousse){q.cap=[0,0];regGlisse(s,q,d);return}const libre=!q.cap[0]&&!q.cap[1],tenu=!libre&&regCos(x,y,q.cap)>=REG_COS.tient
if(q.f<0){if(tenu)return
const[f,autre]=resPrend(s,a,id,q.n,x,y,q.fil)
q.cap=[r2(x),r2(y)]
if(f<0)return
regPart(s,q,f)
q.autre=autre>=0||resSorties(s,q.n).length<5?autre:f      // au Bouton, un petit coup a la même durée de tous les côtés
}else if(!tenu){// Le sens du fil ne se lit qu'au moment où le pouce tourne : ensuite un coude ou une boucle n'arrête ni ne renvoie personne.
const c=regCos(x,y,resDir(s,q.f,q.u,q.sens))
if(libre&&Math.abs(c)<REG_COS.avance)return
if(c<-REG_COS.retourne){q.sens=q.vers=-q.sens;q.autre=-1}q.cap=[r2(x),r2(y)]}q.fil=q.f;q.vers=q.sens
regAvance(s,q,x,y,d)}// ----- Étourdi (§2.3) -----
// Ce qui touche un Skin sur un fil. Sur un point on est à l'abri, et une bête qui naît ou qui tombe ne touche personne.
function regTouche(s,a,id){const q=s.pl[id]
if(q.f<0||q.sorti||q.assis>0||q.repit>0||(!s.tours&&s.pas<T_ACTIF))return
for(const t of trpSur(s,q.f)){if(t.eveil>0||t.tombe>0||amis(a,id,t.de)||Math.abs(t.u-q.u)>=SKIN.touche*s.res.e)continue
regEtourdi(s,a,id,t.de)
return}}function regEtourdi(s,a,id,par){const q=s.pl[id],p=a.players[id]
if(q.sorti||!q.enJeu||q.assis>0||q.repit>0||(!s.tours&&s.pas<T_ACTIF))return// Coupe interrompue avant que le pont cède : l'énergie revient, les ciseaux aussi. Après, elle est faite, donc due.
if(q.coupe>=0){const pont=s.ponts[q.coupe]
if(pont&&pont.etat===1&&pont.par===id){pont.etat=0;pont.t=0;pont.par=PERSONNE
q.energie=Math.min(ENERGIE.max,q.energie+PONT.prix)
q.ciseaux=0}q.coupe=-1}// Perdue, jamais donnée à qui touche : un complice qui se jetterait sur les troupes de son ami doublerait son énergie (T41, D-589).
const perte=par>=0?Math.min(q.energie,SKIN.perd):0
if(perte>0){q.energie=regPlein(q.energie-perte);fait(s,id,'perdu',perte)}// Aux tours, un seul cran : il finit le tour assis, et le compte du tour le ramène chez lui.
q.assis=s.tours?1:sec(a,SKIN.assis)+sec(a,SKIN.rentre)
q.cap=[0,0];q.voulu=0
const[x,y]=resLieu(s,q)
fx(s,'etourdi',x,y,id)
son(s,a,'hit',{seat:id})
fait(s,id,'etourdi',1)
if(s.faits[id].etourdi<=2)a.tell(p,perte>=SKIN.perd?'Touché : -'+SKIN.perd+' énergie':'Touché : tu rentres')}// Où l'on rentre : sa pelote ; perdue, son nœud le plus proche ; plus rien, sa place de départ.
function regChez(s,a,id){const q=s.pl[id],tient=(n)=>(s.ensemble?amis(a,id,s.pts[n].de):s.pts[n].de===id)&&s.pts[n].laine>0
if(tient(q.chez))return
const d=resDistances(s,id)
let bon=-1
for(let n=0;n<s.pts.length;n++)if(tient(n)&&(bon<0||d[n]<d[bon]))bon=n
const siege=s.res.pts.findIndex((p)=>p[3]===id)
q.chez=bon>=0?bon:siege>=0?siege:q.chez}// Qui se relève regarde encore du côté où il se battait, sinon vers le milieu : un A tapé en se relevant ne part pas n'importe où.
function regPose(s,id,n){const q=s.pl[id],l=resSorties(s,n),va=l.filter((z)=>resPasse(s,z.f,z.sens)),[x,y]=resPt(s,n),milieu=resVise(s,n,...resCentre(s,x,y),-1)
const o=va.find((z)=>z.f===q.but)||va.find((z)=>z.f===milieu)||va[0]||l[0]
q.n=n;q.f=-1;q.u=0;q.cap=[0,0]
q.fil=o.f;q.vers=q.sens=o.sens}// Le fil de laine le ramène : la même part du chemin à chaque pas, pour arriver juste quand il se relève.
function regRentre(s,id){const q=s.pl[id],d=resDistances(s,id),bout=(f,sens)=>d[boutDe(s,f,sens)]
let loin=q.f<0?d[q.n]:Math.min(long(s,q.f)-q.u+bout(q.f,1),q.u+bout(q.f,-1)),pas=loin/Math.max(1,q.assis)
for(let i=0;i<s.res.fils.length&&pas>0&&loin>0.01;i++){if(q.f<0)regPart(s,q,resSorties(s,q.n).reduce((m,z)=>(long(s,z.f)+bout(z.f,z.sens)<long(s,m.f)+bout(m.f,m.sens)?z:m)).f)
else q.sens=q.vers=long(s,q.f)-q.u+bout(q.f,1)<=q.u+bout(q.f,-1)?1:-1
const v=Math.min(pas,reste(s,q))
q.u+=q.sens*v;pas-=v;loin-=v
if(reste(s,q)<0.005){q.n=boutDe(s,q.f,q.sens);q.f=-1;q.u=0}}q.u=r2(q.u)}// ----- Énergie et compteurs (§2.2) -----
// Les nœuds qui paient : jamais une pelote ni un petit nœud, sans quoi perdre sa pelote rapporterait.
function regTenus(s,a,id){let n=0
for(let k=0;k<s.pts.length;k++){const p=s.pts[k]
if(s.res.pts[k][2]===2||p.petit||p.laine<=0||regPelote(s,k)>=0)continue
if(s.ensemble?p.de>=0:p.de===id)n++}return n}function regEnergie(s,a,id){const q=s.pl[id]
if(q.sorti)return
const table=s.ensemble?AV.bonus:ENERGIE.bonus,bonus=table[Math.min(table.length-1,regTenus(s,a,id))]
const total=q.energie+(1+bonus)*(s.phase>1?ENERGIE.fois:1)/ENERGIE.periode,trop=total-ENERGIE.max
q.energie=regPlein(Math.min(ENERGIE.max,total))
if(trop<=0)return
fait(s,id,'perdu',trop)
if(!s.ensemble)return// En équipe, qui s'endort sur son énergie en laisse la moitié au moins riche : un absent ne prive personne.
const pauvre=a.players.reduce((m,p)=>(s.pl[p.id].energie<s.pl[m].energie?p.id:m),id)
if(pauvre!==id)s.pl[pauvre].energie=regPlein(Math.min(ENERGIE.max,s.pl[pauvre].energie+trop/2))}function regCompteurs(s,a,id){const q=s.pl[id]
if(q.sorti)return
for(const cle of['repit','entre','ciseaux','nonT','vu'])if(q[cle]>0)q[cle]--
if(q.assis>0){if(q.assis<=sec(a,SKIN.rentre))regRentre(s,id)
if(--q.assis===0){regPose(s,id,q.chez);q.repit=sec(a,SKIN.repit)}}// Une vibration en cours avale la suivante : celle d'une pelote défaite se redemande quand la main est libre. Déjà sentie, le SDK l'écarte.
if(q.secoue>0&&--q.secoue===0)a.rumble(a.players[id],400)
if(q.attend<=0)return
if(q.ou<0&&q.attend<=sec(a,REG_REVIENT))regVers(s,a,id)
if(--q.attend===0)regRefait(s,a,id)}// ----- Les coups (§2.5, §2.6) -----
function blesse(s,ref,n,par,cause){if(n>0)s.coups.push({ref,n,par,cause})}function lisCible(s,ref){const n=+ref.slice(1),g=ref[0]
if(g==='n'){const p=s.pts[n]
return p?{x:s.res.pts[n][0],y:s.res.pts[n][1],de:p.de,pv:p.laine}:null}if(g==='b'){const b=s.boites[n]
return b?{x:s.res.pts[b.n][0],y:s.res.pts[b.n][1],de:PERSONNE,pv:BOITE.coups-b.coups.reduce((t,c)=>t+c[1],0)}:null}const t=(g==='t'?s.tr:g==='m'?s.mi:[]).find((q)=>q.n===n)
if(!t)return null
const[x,y]=resXY(s,t.f,t.u)
return{x,y,de:t.de,pv:t.pv.reduce((u,v)=>u+v,0)}}
/*
	* Un coup ne touche qu'une tête, la première encore entière ; une chute les touche toutes. Les plus gros coups d'abord : sinon le
	* même pas ne laisserait pas les mêmes têtes selon l'ordre des places. Rend qui a ôté le plus, pour les titres.
	*/
function regTetes(t,coups){const part={}
let par=PERSONNE,max=0
for(const c of coups.slice().sort((u,v)=>v.n-u.n)){const avant=t.pv.reduce((u,v)=>u+v,0)
if(c.cause==='chute')t.pv=t.pv.map((v)=>Math.max(0,v-c.n))
else{const k=t.pv.findIndex((v)=>v>0);if(k>=0)t.pv[k]=Math.max(0,t.pv[k]-c.n)}part[c.par]=(part[c.par]||0)+avant-t.pv.reduce((u,v)=>u+v,0)
if(part[c.par]>max){max=part[c.par];par=c.par}}return par}// Une ligne par joueur, huit au plus : tout son travail, oublié s'il s'arrête plus longtemps que la mémoire du point.
function regNote(p,par,n,pas,memoire){p.ote=p.ote.filter((l)=>pas-l[2]<=memoire)
const l=p.ote.find((q)=>q[0]===par)
if(l){l[1]=r2(l[1]+n);l[2]=pas}else p.ote.push([par,r2(n),pas])}// À qui revient un point tombé à zéro : au camp qui a le plus travaillé, puis à celui des siens qui en a fait le plus. -1 : égalité.
function regMieux(s,a,p,memoire){// Un sorti ne reçoit plus rien : son travail revient à qui a fini le point.
const l=p.ote.filter((q)=>s.pas-q[2]<=memoire&&!(q[0]>=0&&s.pl[q[0]].sorti)),camps=[]
for(const q of l){const c=camps.find((z)=>z.c===equipe(a,q[0]))
if(c){c.n+=q[1];if(q[1]>c.max){c.max=q[1];c.id=q[0]}}else camps.push({c:equipe(a,q[0]),n:q[1],max:q[1],id:q[0]})}camps.sort((u,v)=>v.n-u.n)
return!camps.length||(camps[1]&&camps[1].n>=camps[0].n-0.005)?PERSONNE:camps[0].id}
/*
	* Ce qu'un point perd vraiment. Avant l'affrontement, une pelote garde la moitié de son départ (GARDE_REPIT ; 80 % DEPRECATED 2026-12, D-619) ; un point tout neuf ne se prend pas,
	* mais la fonte passe : sans cela un retour tardif arrêterait l'horloge.
	*/
function regOte(s,n,coups){const p=s.pts[n],bons=p.abri>0?coups.filter((c)=>c.cause==='fonte'):coups,veut=bons.reduce((t,c)=>t+c.n,0)
const sol=s.phase===0&&regPelote(s,n)>=0?Math.ceil((p.max-PELOTE.plus)*PELOTE.garde):0
return{bons,veut,fait:Math.max(0,Math.min(veut,p.laine-sol))}}// La pelote de l'équipe : une seule laine, même quand il y a deux pelotes.
function regEquipe(s,a,n,k){const av=s.av
av.laine=r2(Math.max(0,av.laine-k))
for(const m of av.pelotes)s.pts[m].laine=av.laine
if(k>0){son(s,a,'file');fx(s,'maille',...resPt(s,n),EQUIPE)}}// La vibration va avec le son (SON_VIBRE, 90) : demandée ici une seconde fois, elle en avalait une plus grave.
function regAlerte(s,a,n,id,avant,par){const p=s.pts[n]
if(p.calme>=REG_CALME.alarme)son(s,a,'alarme',{seat:id})
if(p.calme>=REG_CALME.tell)a.tell(a.players[id],par>=0?regDit(a.players[par]," t'attaque",' attaque'):'Pile attaquée',{art:'signe:attaque'})
for(const seuil of[REG_FILE,10])if(avant>=seuil&&p.laine<seuil&&p.laine>0)son(s,a,'file',{seat:id})}// Une pelote ne nourrit que plus maigre qu'elle, ou son égale. NOTE 2026-12-29 (D-589) : un complice qui se laissait vider, et vidait les deux
// autres pour son ami, lui donnait 6 à 7 parties sur 10 ; le premier ne grossit plus de ce qu'on lui cède (mesures/regles-4.md).
const regNourrit=(s,id,laine)=>laine>=(s.pts[s.pl[id].chez].de===id?s.pts[s.pl[id].chez].laine:0)// Les sacs de chacun avant les coups du pas : lus un par un, l'ordre des points déciderait qui vole.
const regSacs=(s)=>s.pl.map((q,id)=>(s.pts[q.chez].de===id?s.pts[q.chez].laine:0))// Un point encaisse ses coups du pas. Rend la laine volée, [voleur, points, à qui], à verser une fois tous les morts comptés.
function regPoint(s,a,n,coups,sacs){const p=s.pts[n],avant=p.laine
if(s.res.pts[n][2]===2||avant<=0)return[]
if(s.ensemble&&p.de===EQUIPE){regEquipe(s,a,n,coups.reduce((t,c)=>t+c.n,0));return[]}const id=regPelote(s,n),o=regOte(s,n,coups),vols=[]
if(o.fait<=0)return[]
p.laine=r2(avant-o.fait)
let troupes=false,fort=0,qui=-1
for(const c of o.bons){if(c.cause==='fonte')continue
troupes=true
const pris=c.n*o.fait/o.veut
if(c.par>=0&&c.n>fort){fort=c.n;qui=c.par}regNote(p,c.par,c.cause==='mite'?c.n:pris,s.pas,id>=0?PELOTE.memoire:NOEUD.memoire)
if(id>=0&&c.par>=0){if(avant>=sacs[c.par])vols.push([c.par,pris,id]);fait(s,c.par,'pousse',pris)}}if(troupes){if(id>=0)regAlerte(s,a,n,id,avant,qui);p.calme=0}if(p.laine<=0)p.laine=0
return vols}// Ce qui tombe à zéro : la pelote se perd, le reste change de main. Rend [perdant, auteur, cause], ou null si nul n'y tenait.
function regTombe(s,a,n,fonte){const p=s.pts[n],cause=fonte?'fonte':'troupe',id=regPelote(s,n)
if(id>=0){const qui=fonte?PERSONNE:regMieux(s,a,p,PELOTE.memoire)
regPerd(s,a,id,qui,cause)
return[id,qui,cause]}const avant=p.de,par=fonte?PERSONNE:regMieux(s,a,p,NOEUD.memoire)
regPrend(s,a,n,par===MITE?PERSONNE:par)
return avant>=0&&avant!==p.de?[avant,par,cause]:null}
/*
	* Tous les coups du pas, ensemble (§2.5). D'abord ce que chacun perd, ensuite ce qui meurt, enfin la laine volée : celle qu'on
	* gagne à l'instant où l'on tombe ne sauve pas une pelote déjà vide, sinon l'ordre des coups déciderait.
	*/
function applique(s,a){if(!s.coups.length)return
const par={},ordre=[]
for(const c of s.coups){if(!par[c.ref]){par[c.ref]=[];ordre.push(c.ref)}par[c.ref].push(c)}s.coups=[]
const vols=[],morts=[],vides=[],sacs=regSacs(s)
for(const ref of ordre){const n=+ref.slice(1),l=par[ref]
if(ref[0]==='n'){const avant=s.pts[n].laine
vols.push(...regPoint(s,a,n,l,sacs))
if(avant>0&&s.pts[n].laine<=0&&s.pts[n].de!==EQUIPE)vides.push([n,l.every((c)=>c.cause==='fonte')])
continue}const t=(ref[0]==='t'?s.tr:s.mi).find((q)=>q.n===n)
if(!t||t.pv.every((v)=>v<=0))continue
if(ref[0]==='m'){const m=l.map((c)=>({n:mitTouche(s,a,t,c.n,c.cause),par:c.par,cause:c.cause})).filter((c)=>c.n>0)
if(m.length)t.par=regTetes(t,m)
continue}const auteur=regTetes(t,l)
if(t.pv.every((v)=>v<=0))morts.push([t,auteur])}for(const[t,auteur]of morts)trpDefait(s,a,t,auteur)
s.tr=s.tr.filter((t)=>t.pv.some((v)=>v>0))
vides.sort((u,v)=>u[0]-v[0])
const pertes=vides.map(([n,fonte])=>regTombe(s,a,n,fonte)).filter((q)=>q)
regSansRien(s,a,pertes)
for(const[id,n,de]of vols)regVole(s,a,id,n,de)}// ----- Prendre, perdre, revenir (§2.6, §2.10) -----
const regBois=(s)=>(s.rythme>1?0:s.phase>1?NOEUD.finPris:NOEUD.pris)// Un point passe à id, ou au bois. Au dernier cran de la fonte il reste défait : plus rien ne se tient, donc plus rien ne prolonge.
function regPrend(s,a,n,id){const p=s.pts[n],avant=p.de,[x,y]=resPt(s,n),vide=s.rythme>1&&!s.ensemble
p.de=vide?PERSONNE:id
p.laine=regBois(s);p.max=s.phase>1&&!s.ensemble?NOEUD.finMax:NOEUD.plein
p.petit=0;p.abri=0;p.calme=0;p.vise='';p.vise2='';p.t=0;p.ote=[]// Dans la dernière phase, un nœud que la fonte rend au bois se tait : seules les prises comptent à l'œil et à la main.
if(id<0&&s.phase>1&&!s.ensemble)return
fx(s,id>=0?'noue':'gris',x,y,id)
if(avant>=0&&!(id>=0&&amis(a,id,avant)))son(s,a,'perdu',{seat:avant})
if(id<0)return
son(s,a,'noue',{seat:id})
fait(s,id,'noeuds',1)// Prendre rembourse la moitié de la troupe : s'étendre vaut mieux qu'attendre chez soi. En aventure, l'énergie est l'affaire de l'équipe.
if(!s.ensemble&&!vide)s.pl[id].energie=regPlein(Math.min(ENERGIE.max,s.pl[id].energie+ENERGIE.prise))
if(p.paquet){p.paquet=0;orDe(s,a,'paquet',n,id)}// Le point sous mes pieds passe à un rival : je n'y suis plus à l'abri.
for(const q of a.players){const o=s.pl[q.id]
if(o.f<0&&o.n===n&&!amis(a,id,q.id)&&(avant<0||amis(a,avant,q.id)))regEtourdi(s,a,q.id,id)}}// Le souffle renvoie les troupes d'en face à quatre mailles, file en ordre : un écart entre deux corps, jamais un tas.
function regSouffle(s,a,id,n){fx(s,'souffle',...resPt(s,n),id)
for(const o of resSorties(s,n)){const l=long(s,o.f),loin=(t)=>(o.sens>0?t.u:l-t.u)
let place=PELOTE.souffle
for(const t of s.tr.filter((q)=>q.f===o.f&&!amis(a,id,q.de)).sort((p,q)=>loin(p)-loin(q)||p.n-q.n)){if(loin(t)>=place)break
const d=Math.min(place,l)
t.u=r2(o.sens>0?d:l-d)
t.leve=0;t.cible=''
place=d+s.res.e}}}function regPetit(s,a,id,n,laine,abri){const p=s.pts[n]
p.de=id;p.laine=laine;p.max=PELOTE.petit;p.petit=1
p.abri=s.tours?1:abri                // aux tours, un tour de table entier
p.calme=0;p.vise='';p.vise2='';p.t=0;p.ote=[]
regSouffle(s,a,id,n)}// Encore dans la partie. NOTE 2026-12-29 : parti sans remplaçant, on n'est jamais `sorti` : le dernier joueur attendait que tout fonde devant
// une pelote vide, et une équipe partie en entier passait pour debout : à égalité avec les vrais gagnants.
const regLa=(s,a,id)=>!s.pl[id].sorti&&!a.isOut(id)
const regCamps=(s,a,bon)=>a.players.filter((p)=>regLa(s,a,p.id)&&bon(p.id)).map((p)=>equipe(a,p.id)).filter((c,i,l)=>l.indexOf(c)===i)
const regLaine=(s,a,id)=>s.pts.reduce((t,p)=>t+(p.de===id?p.laine:0),0)
/*
	* Une pelote est défaite. Avant la dernière phase il en reste un petit nœud ; au premier cran de la fonte aussi, mais par des
	* troupes seulement : qui se défait de lui-même ne gagne pas un second souffle.
	*/
function regPerd(s,a,id,par,cause){const q=s.pl[id],n=q.chez,p=a.players[id],tard=s.phase>1,qui=par>=0?a.players[par]:null
if(q.perdue)return
q.perdue=1;q.voleur=qui?par:-1
const[x,y]=resPt(s,n),garde=!tard?resteDe(a):s.rythme===0&&cause!=='fonte'?PELOTE.tard*RESTE[a.opt.reste]/RESTE.noeud:0
if(garde>0)regPetit(s,a,id,n,garde,tard?PELOTE.abriTard:PELOTE.abri)
else Object.assign(s.pts[n],{de:PERSONNE,laine:0,max:PELOTE.petit,petit:0,abri:0,vise:'',vise2:'',ote:[]})
fx(s,'deroule',x,y,id)
son(s,a,'deroule',{seat:id})
q.secoue=sec(a,0.45)// Le fait le plus grave de la partie secoue l'écran et retient son souffle, sous des coups seulement : la fonte en emporte parfois huit
// d'un coup. Aux tours, rien ne se fige : la révélation est comptée par le noyau.
if(cause!=='fonte'&&!(s.pas-s.secousse<REG_CHOC.tous)){s.secousse=s.pas;a.shake(0.6);if(!s.tours)a.hitstop(REG_CHOC.gel)}if(regCamps(s,a,(i)=>!s.pl[i].perdue).length===1)a.highlight({who:id,by:par>=0?par:null,label:'Dernière pile'})
if(!regA(s,id))return                   // la sortie dit sa cause elle-même : une seule bande par fait
a.cause(p,'Pile vidée',qui,{life:true})
a.took(qui,p,'out')
a.took(null,p,'back')// Qui m'a vidé, par son nom : c'est à lui que l'on reprendra.
a.tell(p,qui?regDit(qui," t'a vidé",' te vide'):'Pile vidée')
if(!garde)regChez(s,a,id)}
/*
	* Qui n'a plus aucun point : avant la dernière phase, il attend le sien ; ensuite il est sorti, avec tout son camp ou pas du tout.
	* Jugé une fois tous les points du pas rendus : prendre et perdre au même instant ne sort personne à tort.
	*/
function regSansRien(s,a,pertes){if(s.ensemble||!pertes.length)return
const perte=(id)=>pertes.find((q)=>q[0]===id)||pertes.find((q)=>amis(a,q[0],id))
for(const p of a.players){const q=s.pl[p.id]
if(q.sorti||q.attend>0||regA(s,p.id))continue
const w=perte(p.id)
if(!w)continue
if(s.phase>1){if(!a.players.some((o)=>amis(a,o.id,p.id)&&regA(s,o.id)))finSort(s,a,p.id,w[1],w[2])
else if(w[0]===p.id)regChez(s,a,p.id)
continue}const dit=q.attend=retourDe(s,a,q.retours>0)      // aux tours, 45 ne compte pas celui où l'on tombe
q.enJeu=false;q.assis=0;q.coupe=-1;q.voulu=0;q.ou=-1
regChez(s,a,p.id)
regPose(s,p.id,q.chez)
a.took(w[1]>=0?a.players[w[1]]:null,p,'out')
if(s.tours)a.tell(p,'RETOUR DANS '+dit+(dit>1?' TOURS':' TOUR'))
else a.tell(p,'RETOUR DANS '+Math.ceil(q.attend/a.realSeconds(1))+' S')}for(const w of pertes)if(!s.pl[w[0]].sorti&&regA(s,w[0]))regChez(s,a,w[0])}// Mailles depuis un point quelconque, fil par fil.
function regDepuis(s,n){const d=s.pts.map(()=>Infinity)
d[n]=0
for(let i=0;i<d.length;i++){let bouge=false
for(const q of s.res.fils){if(d[q[0]]+q[2]<d[q[1]]){d[q[1]]=d[q[0]]+q[2];bouge=true}if(d[q[1]]+q[2]<d[q[0]]){d[q[0]]=d[q[1]]+q[2];bouge=true}}if(!bouge)break}return d}// Où revenir : la première fois chez soi, sinon tout près ; ensuite le plus loin des troupes d'en face, pour ne pas retomber aussitôt.
function regOu(s,a,id){const siege=s.res.pts.findIndex((p)=>p[3]===id),libres=autour(s.pts.length).filter((n)=>s.res.pts[n][2]!==2&&s.pts[n].de===PERSONNE)
if(!s.pl[id].retours&&libres.includes(siege))return siege
if(!libres.length){// Tout est tenu : je reprends un nœud à qui en a le plus, jamais le dernier point de quelqu'un, qui sortirait sans un coup reçu.
const nb=(n)=>s.pts.filter((p)=>p.de===s.pts[n].de&&p.laine>0).length
const pris=autour(s.pts.length).filter((n)=>s.res.pts[n][2]!==2&&regPelote(s,n)<0&&nb(n)>1)
if(!pris.length)return s.pts[siege].de===id||nb(siege)>1?siege:-1
return pris.includes(siege)?siege:pris.reduce((m,n)=>(nb(n)>nb(m)?n:m))}const dehors=s.tr.filter((t)=>!amis(a,id,t.de)),chez=regDepuis(s,siege)
const note=(n)=>{if(!s.pl[id].retours||!dehors.length)return-chez[n]
const d=regDepuis(s,n)
return Math.min(...dehors.map((t)=>Math.min(d[s.res.fils[t.f][0]]+t.u,d[s.res.fils[t.f][1]]+long(s,t.f)-t.u)))}
let bon=libres[0],mieux=-Infinity
for(const n of libres){const v=note(n);if(v>mieux+0.005){mieux=v;bon=n}}return bon}// Le point du retour se fixe un peu avant : il bat à sa couleur (84), et celui qui le tient l'apprend sur son téléphone.
// NOTE 2026-12-28 : neuf retours sur dix prenaient un nœud déjà tenu, imprenable six secondes, sans que son maître reçoive un signe.
function regVers(s,a,id){const q=s.pl[id],n=q.ou=regOu(s,a,id),la=n>=0?s.pts[n].de:-1
if(la>=0&&la!==id)a.tell(a.players[la],regDit(a.players[id],' revient ici',' revient'),{art:'item:noeud'})}// Encore bon à prendre au moment de revenir : ni une pelote, ni le dernier point de quelqu'un.
const regVaut=(s,n)=>n>=0&&regPelote(s,n)<0&&(s.pts[n].de<0||s.pts.filter((p)=>p.de===s.pts[n].de&&p.laine>0).length>1)
function regRefait(s,a,id){const q=s.pl[id],p=a.players[id],n=regVaut(s,q.ou)?q.ou:regOu(s,a,id)// Plus une place sans sortir quelqu'un : l'attente dure encore un peu, elle ne fait pas de victime.
if(n<0){q.attend=s.tours?1:PAS_S;return}const avant=s.pts[n].de
regPetit(s,a,id,n,PELOTE.refaite,PELOTE.abri)
q.retours++
q.chez=n;q.attend=0;q.enJeu=true;q.ou=-1
q.energie=Math.max(q.energie,PELOTE.reserve)
q.repit=sec(a,SKIN.repit)
regPose(s,id,n)
son(s,a,'noue',{seat:id})
a.took(null,p,'back')
a.tell(p,'DE RETOUR')
if(avant>=0)regSansRien(s,a,[[avant,id,'troupe']])}// L'entrée dans la dernière phase, une fois : les nœuds aident à finir, ils ne font pas une seconde pelote ; personne n'attend plus.
function regFin(s,a){const folie=PELOTE.folie[a.players.length],elan=PELOTE.elan[a.players.length]
for(let n=0;n<s.pts.length;n++){const p=s.pts[n]// Le meneur ne peut plus dormir sur son tas : toute pelote repart d'une laine que les autres peuvent encore rattraper.
// Aux tours, la fonte prend déjà de grosses bouchées : la même coupe y ferait un tirage au sort.
if(!s.tours&&(p.petit||regPelote(s,n)>=0)&&p.laine>folie){p.laine=folie;fx(s,'maille',...resPt(s,n),p.de)}if(s.res.pts[n][2]===2||p.petit||regPelote(s,n)>=0)continue
p.max=Math.min(p.max,NOEUD.finMax);p.laine=Math.min(p.laine,NOEUD.finMax)}for(const p of a.players)if(s.pl[p.id].attend>0)regRefait(s,a,p.id)// Et chacun entre dans la fin avec de quoi la jouer : un rival harcelé y arrivait avec 4 à 8 de charge, six secondes à vivre. Pas aux tours, pour
// la même raison que le plafond. NOTE 2026-12-29 (D-589) : sans ce minimum ni le plafond, qu'un complice serve son ami dès 0:35 décidait la partie.
if(!s.tours)for(const p of a.players){const q=s.pl[p.id],ici=s.pts[q.chez]
if(!q.sorti&&q.enJeu&&ici.de===p.id&&ici.laine<elan){ici.laine=elan;ici.max=Math.max(ici.max,elan);fx(s,'maille',...resPt(s,q.chez),p.id)}}}// La laine ôtée à une pelote rivale ; ce qui ne fait pas encore un point attend dans `vole`, le reste grossit la mienne.
function regVole(s,a,id,n,de){const q=s.pl[id]
if(q.sorti)return
q.vole=r2(q.vole+n*volDe(a,q.voleur===de))
const p=s.pts[q.chez],k=Math.floor(q.vole+0.005)
if(k<1||p.de!==id||p.laine<=0)return
q.vole=r2(Math.max(0,q.vole-k))
p.laine=Math.min(p.max,r2(p.laine+k))
fx(s,'vole',...resPt(s,q.chez),id)}// Sac de Nœuds : les troupes sur les fils, et les points qui tirent (CONTRAT §2.4 à §2.6, §4.4).
//
// Rien ici ne dépend de l'ordre des places : chacun choisit sa cible d'après le pas d'avant, tous les coups s'inscrivent par
// blesse, puis tout le monde avance d'après les mêmes positions. Les seules entrées sur un fil se jouent une à une, dans un ordre
// qui s'inverse un pas sur deux.
const TRP={proche:0.001,bord:0.1,dos:0.3,remonte:72}        // mailles, sauf remonte : pas où une troupe tombée attend un départ libre
const trpR=(v)=>Math.round(v*1000)/1000                        // à deux décimales, l'Ourson perdait un dixième de son allure
const trpSens=(t)=>(t.dos?-t.sens:t.sens)                      // sens de sa route, même retournée pour un combat
const trpVie=(t)=>{let v=0;for(const x of t.pv)v+=x;return v}
const trpTetes=(t)=>t.pv.filter((v)=>v>0).length               // une tête tombée reste dans la liste, à zéro
const trpHors=(t)=>t.tombe>0||trpVie(t)<=0
const trpDe=(s,id)=>s.tr.filter((t)=>t.de===id)
const trpSur=(s,f)=>s.tr.concat(s.mi).filter((t)=>t.f===f&&trpVie(t)>0).sort((x,y)=>x.u-y.u||x.n-y.n)
const trpDepart=(s,f,sens)=>(sens>0?0:long(s,f))// Mailles de la place q au point n si n est un bout de son fil, sinon Infinity.
const trpAuPoint=(s,q,n)=>{const F=s.res.fils[q.f]
return F[0]===n?q.u:F[1]===n?F[2]-q.u:Infinity}// Mailles de t à e, un point franchi au plus : positif devant le nez de t, négatif dans son dos, Infinity hors d'atteinte.
const trpEcart=(s,t,e)=>{if(e.f===t.f)return(e.u-t.u)*t.sens
const F=s.res.fils[t.f],b=trpAuPoint(s,e,F[1])+F[2]-t.u,d=trpAuPoint(s,e,F[0])+t.u
if(b===d)return Infinity
return(b<d)===(t.sens>0)?Math.min(b,d):-Math.min(b,d)}// Les autres, troupes puis Mites, dont le fil touche le sien. trpPas dresse cette liste une fois par troupe et par pas et la passe à
// toutes les questions qui suivent (pres) : à huit, la refaire à chacune coûtait le tiers du pas.
const trpPres=(s,t)=>{const F=s.res.fils,x=F[t.f][0],y=F[t.f][1],out=[]
for(const l of[s.tr,s.mi])for(const e of l){const q=F[e.f]
if(e!==t&&(e.f===t.f||q[0]===x||q[1]===x||q[0]===y||q[1]===y))out.push(e)}return out}// ----- Naître -----
function trpNe(s,a,id,g,q,obj){const T=TROUPE[g],p=s.pl[id]
p.laches[g]++
if(!p.prefere&&p.laches[g]>=PREFERE){p.prefere=g
fx(s,'prefere',...resXY(s,q.f,q.u),id)
son(s,a,'power',{seat:id})}const cape=p.prefere===g?1:0,plus=cape?T.prefere:{},max=T.pv+(plus.pv||0)
const t={n:++s.num,de:id,g,f:q.f,u:trpR(q.u),sens:q.sens,pv:autour(T.tetes+(plus.tetes||0)).map(()=>max),max,cape,leve:0,repos:0,cible:'',eveil:EVEIL,obj:obj||'',use:obj==='de'?OBJET.de:0,tombe:0,rend:0,dos:0,fixe:0,}
if(obj==='manteau')t.pv[0]+=OBJET.vie
s.tr.push(t)
return t}// ----- Qui entre sur un fil (§2.1) -----
const trpMaitres=(s,a,f)=>{const out=[]
for(const n of[s.res.fils[f][0],s.res.fils[f][1]]){const c=equipe(a,s.pts[n].de)
if(c!==PERSONNE&&!out.includes(c))out.push(c)}return out}
function trpCamps(s,a,f,sauf){const out=trpMaitres(s,a,f)
for(const t of s.tr){if(t.f!==f||t.n===sauf||t.fixe>=DORT)continue
const c=equipe(a,t.de)
if(!out.includes(c))out.push(c)}return out}// Un pont ouvert n'interdit pas l'entrée : on va attendre à son bouton. Les Mites, elles, n'attendent la place de personne.
function trpEntre(s,a,t,f,sens){if(!resPasse(s,f,sens))return false
if(t.de===MITE)return true
const c=equipe(a,t.de)
if(!trpMaitres(s,a,f).includes(c)&&trpCamps(s,a,f,t.n).filter((x)=>x!==c).length>1)return false
let miens=0,camp=0
for(const o of s.tr){if(o.f!==f||o.n===t.n||trpSens(o)!==sens||!amis(a,o.de,t.de))continue
camp++
if(o.de===t.de)miens++}return miens<parFil(a,t.de)&&camp<placesFil(s,f)}// ----- Qui est en face (§2.5) -----
// Le point arrête t : à un autre, ou de bois, et il tient encore. Une pelote disparue et un nœud défait sont des passages.
const trpBarre=(s,a,t,n)=>s.res.pts[n][2]!==2&&s.pts[n].laine>0&&!amis(a,s.pts[n].de,t.de)
const trpBoite=(s,n)=>s.boites.findIndex((b)=>b.n===n&&b.t<=0)// Une Mite repue dort ; en vol, seuls le Hérisson et les points l'atteignent.
const trpVisable=(a,t,e)=>!trpHors(e)&&!amis(a,t.de,e.de)&&(e.de!==MITE||(e.etat!=='repue'&&(t.g==='herisson'||!mitVole(e))))
const trpMieux=(d,e,b)=>!b||d<b.d-TRP.proche||(d<b.d+TRP.proche&&(trpVie(e)<trpVie(b.e)||(trpVie(e)===trpVie(b.e)&&e.n<b.e.n)))
/*
	* L'ennemi devant t : { e, d } en mailles, ou null. Les Souris filent entre les pattes jusqu'au premier Hérisson, s'il suit la tête
	* de file de près et que rien d'aussi petit ne leur barre la route : c'est la réponse au tireur caché.
	*/
function trpFace(s,a,t,pres){let tete=null,pique=null,souris=null
const suite=t.g==='souris'?resSuite(s,t.f,t.sens).f:-1
for(const e of pres||trpPres(s,t)){if(e.n===t.n)continue
const d=trpEcart(s,t,e)
if(d<-TRP.dos||d===Infinity||!trpVisable(a,t,e))continue
if(trpMieux(d,e,tete))tete={e,d}
if(suite<0||(e.f!==t.f&&e.f!==suite))continue
if(e.g==='herisson'&&trpMieux(d,e,pique))pique={e,d}
if(e.g==='souris'&&trpMieux(d,e,souris))souris={e,d}}return pique&&pique.d-tete.d<=FILE.souris&&!(souris&&souris.d<pique.d)?pique:tete}const trpLoin=(s,t)=>s.res.e+(s.tours&&t.g==='herisson'?PT.loin:TROUPE[t.g].loin)+(t.cape?TROUPE[t.g].prefere.loin||0:0)
const trpRef=(e)=>(e.de===MITE?'m':'t')+e.n// À portée, ou toutes deux à un écart du même point, chacune de son côté : sans cela deux bandes égales frappaient le même nœud de
// bois jusqu'à la fin, l'égalité le rendant neutre à chaque fois.
const trpAtteint=(s,t,e,d,loin)=>{if(d<=loin)return true
const ecart=s.res.e+TRP.proche
return e.de!==MITE&&e.f!==t.f&&reste(s,t)<=ecart&&trpAuPoint(s,e,boutDe(s,t.f,t.sens))<=ecart}// D'où t frappe le point n. Un nœud de bois ne tire pas : le Hérisson de tête va donc jusqu'à lui, où il voit qui le lui dispute ;
// de loin, deux Hérissons l'auraient frappé à égalité sans jamais se voir. Derrière un des siens, il tire par-dessus.
const trpSiege=(s,a,t,n)=>{if(!TROUPE[t.g].loin||amis(a,s.pts[n].de,s.pts[n].de))return trpLoin(s,t)
const o=trpAutour(s,a,t,1,false)
return o&&o.d<=reste(s,t)?trpLoin(s,t):s.res.e}// Une troupe passe avant la laine ; le Bélier, lui, ne lâche le point qu'il casse que si l'on se met en travers, ou pour un autre Bélier.
function trpCible(s,a,t,pres){if(trpHors(t)||t.eveil>0)return''
const loin=trpLoin(s,t)+TRP.proche,face=trpFace(s,a,t,pres),n=boutDe(s,t.f,t.sens),r=reste(s,t)
const point=t.dos||r>loin||r>trpSiege(s,a,t,n)+TRP.proche?'':trpBarre(s,a,t,n)?'n'+n:trpBoite(s,n)>=0?'b'+trpBoite(s,n):''
if(t.g==='belier'&&point&&!(face&&(face.d<r-TRP.proche||face.e.g==='belier')))return point
return face&&trpAtteint(s,t,face.e,face.d,loin)?trpRef(face.e):point}// Deux Hérissons qui se suivent tirent ensemble : le second, un écart trop loin, attendait sans rien faire que le premier meure.
function trpSalve(s,a,t){if(t.g!=='herisson'||trpHors(t)||t.eveil>0)return''
const o=trpAutour(s,a,t,1,true)
return o&&o.e.g==='herisson'&&!o.e.dos&&o.d<=s.res.e+TRP.proche&&lisCible(s,o.e.cible||'x0')?o.e.cible:''}// Ce qu'elle regarde ce pas-ci. Frappée dans le dos et personne devant : elle se retourne, puis reprend sa route.
function trpChoix(s,a,t,pres){const ref=trpCible(s,a,t,pres)
if(ref[0]==='t'||ref[0]==='m')return{ref,tour:false}
const tir=ref||t.dos?'':trpSalve(s,a,t)
if(tir)return{ref:tir,tour:false}
if(t.dos)return{ref:trpCible(s,a,{...t,sens:-t.sens,dos:0},pres),tour:true}
if(trpHors(t)||t.eveil>0)return{ref,tour:false}// Des Souris qui filent vers un Hérisson ne se laissent pas retenir par celui qu'elles viennent de passer.
if(t.g==='souris'&&(trpFace(s,a,t,pres)||{e:t}).e.g==='herisson')return{ref,tour:false}
const loin=trpLoin(s,t)+TRP.proche,moi='t'+t.n,dos={...t,sens:-t.sens}
let bon=null
for(const e of pres||trpPres(s,t)){if(e.cible!==moi||!trpVisable(a,t,e))continue
const d=-trpEcart(s,t,e)
if(d>0&&trpAtteint(s,dos,e,d,loin)&&trpMieux(d,e,bon))bon={e,d}}return bon?{ref:trpRef(bon.e),tour:true}:{ref,tour:false}}// ----- Frapper -----
const TRP_CHOC=6                           // images où l'on voit qu'une troupe vient d'être frappée
const trpChocs=(s)=>{for(const l of[s.tr,s.mi])for(const e of l)if(e.choc&&--e.choc.t<=0)e.choc=null}// Force d'un coup d'une tête sur une troupe ou une Mite ; de toute la bande, objet compris, sur un point.
function trpForce(t,ref,s){const T=TROUPE[t.g],n=+ref.slice(1)
if(ref[0]==='n')return Math.min(T.bande||Infinity,T.laine*trpTetes(t))+(t.obj==='epingle'?OBJET.epingle:0)
if(ref[0]==='b')return 1
const e=(ref[0]==='t'?s.tr:s.mi).find((q)=>q.n===n)// NOTE 2026-12-28 : en aventure, nul point à prendre aux Mites : l'Épingle n'y ôtait jamais rien. Elle y pique donc les Mites elles-mêmes.
return T.coup*(e&&(ref[0]==='t'?T.proie===e.g:MITES[e.g].proie===t.g)?FOIS:1)+(ref[0]==='m'&&t.obj==='epingle'?OBJET.epingle:0)}function trpFrappe(s,a,t){const ref=t.cible,n=+ref.slice(1),genre=ref[0]
if(!ref)return
t.fixe=0
if(genre==='b'){if(s.boites[n])gesFrappeBoite(s,a,n,t.de);return}if(genre==='n'){blesse(s,ref,trpForce(t,ref,s),t.de,'troupe');return}const e=(genre==='t'?s.tr:s.mi).find((q)=>q.n===n)
if(!e)return
const f=trpForce(t,ref,s)// Celle qui encaisse le montre (84) : l'éclat dit à qui est le coup, et s'il est le triple.
e.choc={t:TRP_CHOC,de:t.de,fort:f>TROUPE[t.g].coup+(t.obj==='epingle'?OBJET.epingle:0),pique:t.g==='herisson'}// La patte de l'Ourson balaie plusieurs têtes : sans cela trois Souriceaux à 3 occupaient un Ourson à 5 le temps de trois coups,
// et deux bandes le battaient pour le même prix ; sa proie n'en était plus une. Celles qui lui filent entre les pattes vers un
// Hérisson n'y perdent qu'une tête : elles restent la réponse au tireur caché.
for(let i=trpTetes(t)*((e.cible==='t'+t.n&&e.pv.length>1&&TROUPE[t.g].fauche)||1);i>0;i--)blesse(s,ref,f,t.de,'troupe')// La parade ne sonne qu'au premier coup d'un duel : elle dit « bonne réponse », elle ne bat pas la mesure.
if(e.choc.fort&&trpVie(e)>=e.max*e.pv.length)son(s,a,'parade',{seat:t.de})
else son(s,a,t.g==='herisson'?'shoot':'choc1')
if(t.g==='herisson'){const o=trpAutour(s,a,t,1,false)
if(o&&o.e.g==='ourson'&&o.d<=TROUPE.herisson.loin+s.res.e)fait(s,t.de,'escorte',1)}}// Elle se détricote et quitte la liste ; qui l'a battue avec ce qui la bat, ou devant chez soi, le retrouve au bilan.
function trpDefait(s,a,t,par){if(!s.tr.includes(t))return
s.tr=s.tr.filter((o)=>o!==t)
fx(s,'defait',...resXY(s,t.f,t.u),t.de)
son(s,a,'defait1')
if(!(par>=0)||amis(a,par,t.de))return
if(s.tr.some((o)=>o.de===par&&TROUPE[o.g].proie===t.g&&o.cible==='t'+t.n))fait(s,par,'proies',1)
if(trpAuPoint(s,t,s.pl[par].chez)<=6){fait(s,par,'garde',1);s.faits[par].repousse=s.pas}}// ----- La file (§2.1) -----
/*
	* La troupe de son camp qui va dans le même sens, la plus proche devant (cote 1) ou derrière (cote -1) : { e, d } ou null, sur son
	* fil ou, au-delà du point, sur celui que la table lui fait suivre. file : ce qui l'arrête vraiment, donc sans les bêtes que des
	* Souris doublent, ni un Hérisson qui tire quand t s'arrêtera au moins un écart plus loin que lui (libre : mailles jusqu'à son arrêt) :
	* il se range, les siens passent devant. Sans cela il bouchait le fil à toute sa file. À place égale, la plus ancienne passe devant.
	*/
function trpAutour(s,a,t,cote,file,libre){const sens=trpSens(t),l=long(s,t.f),fait=sens>0?t.u:l-t.u,v=cote>0?resSuite(s,t.f,sens):null
let bon=null
const F=s.res.fils,bout=sens>0?F[t.f][1]:F[t.f][0],pied=sens>0?F[t.f][0]:F[t.f][1]
for(const e of s.tr){if(e.n===t.n||(e.f!==t.f&&F[e.f][0]!==(v?bout:pied)&&F[e.f][1]!==(v?bout:pied))||(file&&t.g==='souris'&&e.g!=='souris'))continue
if(trpHors(e)||!amis(a,e.de,t.de))continue
const se=trpSens(e)
let d=-1
if(e.f===t.f&&se===sens){d=(e.u-t.u)*sens*cote
if(Math.abs(d)<=TRP.proche)d=(e.n<t.n)===(cote>0)?0:-1}else if(v&&e.f===v.f&&se===v.sens)d=l-fait+(se>0?e.u:long(s,e.f)-e.u)
else if(!v){const o=resSuite(s,e.f,se)
if(o.f===t.f&&o.sens===sens)d=fait+(se>0?long(s,e.f)-e.u:e.u)}if(libre&&e.g==='herisson'&&t.g!=='herisson'&&e.cible&&(d+s.res.e<=libre+TRP.proche||(d>=0&&d<s.res.e-TRP.bord)))continue
if(d>=0&&(!bon||d<bon.d))bon={e,d}}return bon}const trpSeule=(s,t)=>TROUPE[t.g].vit*(t.obj==='grelot'?OBJET.grelot:1)// La paire : deux troupes de deux alliés (les deux siennes, seul en aventure) qui se suivent vont à l'allure de la plus rapide.
function trpPaire(s,a,t){const seul=s.ensemble&&a.players.length===1
if(!seul&&!a.players.some((p)=>p.id!==t.de&&amis(a,p.id,t.de)))return null
for(const cote of[1,-1]){const o=trpAutour(s,a,t,cote,false)
if(o&&o.d<FILE.paire*s.res.e&&(seul||o.e.de!==t.de))return o.e}return null}function trpVite(s,a,t){const o=trpPaire(s,a,t)
return o?Math.max(trpSeule(s,t),trpSeule(s,o)):trpSeule(s,t)}// ----- Avancer -----
// Mailles libres devant t : l'ennemi, le point qui barre, la boîte, la file, le bouton d'un pont ouvert. Rien ne bouge ici.
function trpLibre(s,a,t,pres){const loin=trpLoin(s,t),r=reste(s,t),n=boutDe(s,t.f,t.sens),face=trpFace(s,a,t,pres),p=pontDe(s,t.f)
let d=Infinity
if(face)d=face.d-loin
if(trpBarre(s,a,t,n)||trpBoite(s,n)>=0)d=Math.min(d,r-trpSiege(s,a,t,n))
if(p&&p.etat===2&&t.obj!=='elastique'){const l=long(s,t.f),bord=(t.sens>0?l*PONT.de-t.u:t.u-l*PONT.a)-TRP.bord
if(bord>-2*TRP.bord)d=Math.min(d,bord)}const file=trpAutour(s,a,t,1,true,d)
if(file)d=Math.min(d,file.d-s.res.e)
return Math.max(0,d)}// Le Ver s'arrête au point allié entamé où il arrive, tant qu'il a de la laine à rendre ; en phase 2, plus nulle part.
const trpRecoud=(s,a,t)=>{if(t.g!=='ver'||reste(s,t)>TRP.proche||(s.phase>1&&!s.ensemble))return false
const n=boutDe(s,t.f,t.sens),p=s.pts[n]
return amis(a,p.de,t.de)&&p.laine>0&&p.laine<p.max&&t.rend<SOIN.laine+(t.cape?TROUPE.ver.prefere.rend:0)}
function trpAvance(s,a,t,d){if(trpHors(t)||t.eveil>0||t.dos)return 0
let fait=0
for(let i=0;i<3&&d>0;i++){const r=reste(s,t),v=Math.min(d,r,trpLibre(s,a,t))
if(v>0){t.u=trpR(borne(t.u+t.sens*v,0,long(s,t.f)));fait+=v;d-=v}if(reste(s,t)>TRP.proche)break
t.u=trpDepart(s,t.f,-t.sens)
const n=boutDe(s,t.f,t.sens),o=resSuite(s,t.f,t.sens)
if(d<=0||o.f<0||trpBarre(s,a,t,n)||trpBoite(s,n)>=0||trpRecoud(s,a,t)||trpLibre(s,a,t)<=0||!trpEntre(s,a,t,o.f,o.sens))break
t.f=o.f;t.sens=o.sens;t.u=trpDepart(s,o.f,o.sens);t.rend=0}if(fait>0)t.fixe=0
return fait}// ----- Recoudre -----
// La première troupe devant le Ver qui n'est pas un Ver, à deux écarts au plus : deux Vers de suite visent donc la même.
function trpSoignee(s,a,t){let q=t,loin=0
for(let i=0;i<3;i++){const o=trpAutour(s,a,q,1,false)
if(!o||(loin+=o.d)>FILE.ver*s.res.e+TRP.proche)return null
if(o.e.g!=='ver')return o.e
q=o.e}return null}// Une cadence de tous les Vers. Chaque troupe ne reçoit que le meilleur soin : un convoi de Vers ne rend personne increvable.
function trpSoin(s,a){const recus=[]
for(const t of s.tr){if(t.g!=='ver'||trpHors(t)||t.eveil>0)continue
if(trpRecoud(s,a,t)){const n=boutDe(s,t.f,t.sens)
s.pts[n].laine=Math.min(s.pts[n].max,s.pts[n].laine+1)
t.rend++;t.fixe=0
fait(s,t.de,'recoud',1)
if(t.rend%2)fx(s,'recoud',...resPt(s,n),t.de)
continue}const e=trpSoignee(s,a,t),v=SOIN.pv+(t.cape?TROUPE.ver.prefere.soin:0)
if(!e)continue
if(e.pv.some((x)=>x>0&&x<e.max))t.fixe=0        // il recoud : ce n'est pas une troupe oubliée
const vu=recus.find((q)=>q.e===e)
if(vu)vu.v=Math.max(vu.v,v);else recus.push({e,v,par:t.de})}for(const{e,v,par}of recus){const i=e.pv.findIndex((x)=>x>0&&x<e.max)
if(i<0)continue
e.pv[i]=Math.min(e.max,e.pv[i]+v)// Le soin d'un ami ne se devine pas : son téléphone le dit une fois, ensuite on connaît son Ver.
if(e.de>=0&&par!==e.de&&!s.faits[e.de].soigne){fait(s,e.de,'soigne',1);a.tell(a.players[e.de],regDit(a.players[par],' te répare',' répare'),{art:'item:ver'})}}}// ----- Tomber d'un pont (§2.7) -----
// La moitié des PV de départ de chaque tête ; ce qui était déjà entamé de moitié se défait. Le reste remonte d'où il venait.
function trpTombe(s,a,f,u0,u1,par){const touches=[]
let nombre=0
for(const t of s.tr.slice()){if(t.f!==f||t.u<u0||t.u>u1||trpHors(t)||t.obj==='elastique')continue
nombre++
if(t.de>=0&&!touches.includes(t.de))touches.push(t.de)
fait(s,t.de,'tombees',1)
if(par>=0&&!amis(a,par,t.de))fait(s,par,'chutes',trpTetes(t))
t.pv=t.pv.map((v)=>Math.max(0,v-Math.floor(t.max/2)))
if(!trpTetes(t)){trpDefait(s,a,t,par);continue}fx(s,'chute',...resXY(s,t.f,t.u),t.de)
if(t.dos){t.sens=-t.sens;t.dos=0}t.tombe=PONT.chute;t.fixe=0;t.cible='';t.leve=0
t.u=trpDepart(s,t.f,t.sens)}// Sans cela, on croit que sa troupe a reculé toute seule.
for(const id of touches)a.rumble(a.players[id],200)
for(const m of s.mi){if(m.f!==f||m.u<u0||m.u>u1||trpHors(m)||mitVole(m))continue
nombre++
blesse(s,'m'+m.n,Math.floor(m.max/2),par,'chute')
if(mitGros(m))continue
m.u=trpDepart(s,m.f,m.sens);m.cible='';m.leve=0}return nombre}// Une à une, dès que le départ est libre ; au bout de deux secondes elle remonte quand même, une file arrêtée ne la garde pas dessous.
function trpRemonte(s,a,t){if(t.tombe>1){t.tombe--;return}if(++t.fixe<TRP.remonte&&s.tr.some((o)=>o.n!==t.n&&o.f===t.f&&!trpHors(o)&&amis(a,o.de,t.de)&&trpSens(o)===t.sens&&Math.abs(o.u-t.u)<s.res.e-TRP.proche))return
t.tombe=0;t.fixe=0}// ----- Un pas de toutes -----
function trpPas(s,a){const L=s.tr,geste=signe(a,LEVE)
trpChocs(s)
for(const t of L){if(t.tombe>0){trpRemonte(s,a,t);continue}if(t.eveil>0)t.eveil--
if(t.repos>0)t.repos--
t.fixe++}const pres=L.map((t)=>trpPres(s,t)),choix=L.map((t,i)=>trpChoix(s,a,t,pres[i]))
L.forEach((t,i)=>{const{ref,tour}=choix[i]
if(tour){t.sens=-t.sens;t.dos=t.dos?0:1}if(ref!==t.cible){t.cible=ref;t.leve=0}})
for(const t of L){if(!t.cible||(!t.leve&&t.repos>geste))continue
t.leve=(t.leve||geste)-1
if(t.leve>0)continue
trpFrappe(s,a,t)
t.repos=TROUPE[t.g].repos}const pas=L.map((t)=>(t.cible||trpHors(t)||t.eveil>0||t.dos?0:trpVite(s,a,t)/PAS_S)),libre=L.map((t,i)=>(pas[i]?Math.min(pas[i],trpLibre(s,a,t,pres[i])):0))
const passent=[]
L.forEach((t,i)=>{if(!pas[i])return
if(libre[i]>=reste(s,t)-TRP.proche||reste(s,t)<=TRP.proche){passent.push([t,pas[i]]);return}if(libre[i]<=0)return
t.u=trpR(t.u+t.sens*libre[i])
t.fixe=0})
if(s.pas%2)passent.reverse()
for(const[t,d]of passent)trpAvance(s,a,t,d)
if(s.pas%SOIN.cadence===0)trpSoin(s,a)}// ----- Les points qui tirent (§2.6) -----
// Une pelote entière tire plus loin et sur deux camps ; un petit nœud n'est qu'un nœud. Celle de l'équipe, en aventure, ne tire pas.
const trpMaison=(s,n)=>s.res.pts[n][2]===0&&!s.pts[n].petit
const trpArme=(s,n)=>s.res.pts[n][2]!==2&&s.pts[n].de>=0&&s.pts[n].laine>0&&!(s.pts[n].poudre>0)// À portée du point n, ou en train de le frapper de plus loin : aucun siège n'est sans risque.
const trpSousTir=(s,a,n,e)=>{const d=trpAuPoint(s,e,n)
if(d===Infinity||trpHors(e)||amis(a,s.pts[n].de,e.de)||e.etat==='repue')return Infinity
const loin=s.res.e+(trpMaison(s,n)?PELOTE.portee:NOEUD.portee)
return d<=loin+TRP.proche||(e.cible==='n'+n&&trpMaison(s,n))?d:Infinity}
function trpVise(s,a,n,pres){const p=s.pts[n],L=pres||s.tr.concat(s.mi)
let un=null,deux=null
p.vise='';p.vise2=''
for(const e of L){const d=trpSousTir(s,a,n,e)
if(d<Infinity&&trpMieux(d,e,un))un={e,d}}if(!un)return
p.vise=trpRef(un.e)
if(!trpMaison(s,n)||PELOTE.tirs<2)return
for(const e of L){const d=amis(a,e.de,un.e.de)?Infinity:trpSousTir(s,a,n,e)
if(d<Infinity&&trpMieux(d,e,deux))deux={e,d}}if(deux)p.vise2=trpRef(deux.e)}const trpDeRef=(s,ref)=>(ref[0]==='t'?s.tr:s.mi).find((e)=>e.n===+ref.slice(1))||null// Un tir complet. Aux tours, rien n'est visé d'avance : on choisit au moment de tirer.
function pointTire(s,a,n){const p=s.pts[n]
if(!trpArme(s,n)){p.vise='';p.vise2='';return}if(s.tours)trpVise(s,a,n)
for(const ref of[p.vise,p.vise2]){const e=ref?trpDeRef(s,ref):null
if(!e)continue
if(e.obj==='de'&&e.use>0){if(--e.use===0){e.obj='';fx(s,'fend',...resXY(s,e.f,e.u),e.de);son(s,a,'defait1')}continue}blesse(s,ref,1,p.de,'tir')
son(s,a,'shoot')}}function points(s,a){const geste=signe(a,NOEUD.vise),autourDe=s.pts.map(()=>[])
for(const l of[s.tr,s.mi])for(const e of l){const q=s.res.fils[e.f];autourDe[q[0]].push(e);autourDe[q[1]].push(e)}s.pts.forEach((p,n)=>{if(p.abri>0)p.abri--
if(s.res.pts[n][2]===2)return
p.calme++
const c=p.calme-NOEUD.calme
if(s.res.pts[n][2]===1&&p.de!==PERSONNE&&c>=0&&c%NOEUD.repos===0&&(s.phase<2||s.ensemble)&&p.laine<p.max)p.laine=Math.min(p.max,p.laine+1)
if(!trpArme(s,n)){p.vise='';p.vise2='';p.t=0;return}if(p.t>0)p.t--// La cible se fige pendant la visée, pour que l'aiguille sorte vers celle qui recevra le coup ; partie ou battue, on revise.
const e=p.vise?trpDeRef(s,p.vise):null,tient=e&&trpSousTir(s,a,n,e)<Infinity
if(!tient||p.t>=geste){const vide=!p.vise
trpVise(s,a,n,autourDe[n])
if(!tient)p.t=Math.max(p.t,vide&&trpMaison(s,n)?PELOTE.cadence:geste)
if(!p.vise)return}if(p.t>0)return
pointTire(s,a,n)
p.t=trpMaison(s,n)?PELOTE.cadence:s.ensemble?AV.cadence:NOEUD.cadence})}// Les gestes (CONTRAT §2.4, §2.7, §2.8, §8.3, §9) : lâcher, couper, changer, refuser, et les boîtes à couture.
// L'image sur la tête, le bouton et l'IA lisent la même fonction, ici() : ce qui se voit est ce qui se fera.
// Effets posés pour le dessin : 'coupe' au milieu du pont, 'recoud' quand il revient, 'boite' quand elle s'ouvre.
// NOTE 2026-12-28 : bord valait 0,75 maille, 90 ms : un appui en retard d'un dixième coupait son propre pont, deux d'énergie et le chemin perdus.
// bord : secondes de course où A, à peine passé le bouton cousu en venant de chez soi, lâche encore ; pend : mailles avant un pont ouvert où l'on
// se dit à son bord ; presque : mailles avant d'être chez soi, et appel, les images où A y est attendu (gestes.md §10).
const GES={bord:0.22,pend:0.3,court:0.2,presque:1,appel:6,colle:0.05,detours:12,retenues:8,montre:0.4,montres:3,vu:1.5}
const GES_SONS={ourson:'lourd',souris:'vif',herisson:'fleche',belier:'belier',ver:'aide'}// Où est le joueur, et où il regarde. Pendant la préparation des tours, c'est son fantôme qui pose les ordres, pas son corps.
const gesPrepare=(s,a)=>s.tours&&!!s.pt&&!!a.turn&&!!a.turn.together
const gesOu=(s,a,id)=>{const q=gesPrepare(s,a)?s.pt.f[id]:s.pl[id]
if(q.f>=0)return{n:-1,f:q.f,u:q.u,sens:q.sens,fil:q.f}
return{n:q.n,f:-1,u:0,sens:q===s.pl[id]?q.vers:q.sens,fil:q.fil}}// Les ordres déjà posés de tout un camp, ou d'un seul : aux tours, un ordre compte comme la troupe qu'il fera naître.
const gesPoses=(s,a,id,seul)=>(gesPrepare(s,a)?a.players.filter((p)=>(seul?p.id===id:amis(a,p.id,id))):[]).reduce((liste,p)=>liste.concat(s.pt.f[p.id].ordres.map((o)=>({de:p.id,fait:o.fait,g:o.g,f:o.f,sens:o.sens,prix:o.prix}))),[])
const gesLibre=(s,a,id)=>r2(s.pl[id].energie-gesPoses(s,a,id,true).reduce((t,o)=>t+o.prix,0))
const gesMax=(s,a)=>(s.ensemble?AV.troupes[nivGens(s,a)]:PLAFOND.troupes[a.players.length])// Le plafond suit l'effectif : il se dit une fois, quand il ne reste qu'une place, avant qu'un bouton ne le refuse (D-070).
// NOTE 2026-12-29 (D-617) : dit à tous au départ, il s'ajoutait à l'instant le plus chargé, et beaucoup n'y arrivent jamais.
function gesPlafond(s,a,id){const max=gesMax(s,a)
if(s.faits[id].plafond||trpDe(s,id).length+gesPoses(s,a,id,true).filter((o)=>o.fait==='lacher').length<max-1)return
fait(s,id,'plafond',1)                                    // pas sur la fiche : l'aventure la refait à chaque niveau
a.tell(a.players[id],max+' troupes au plus',{art:'item:ourson'})}// Les troupes qu'on peut porter. L'ordre ne change jamais (il s'apprend) : une absente est sautée.
// La case de l'option dit « souriceau » : écrite dans une clé, « souris » passerait pour une touche (G9).
const gesCase=(g)=>(g==='souris'?'souriceau':g)
const gesRonde=(s,a)=>RONDE.filter((g)=>(s.ensemble?AV.ouvre[g]<=(s.av?s.av.niveau:1):a.opt.troupes.includes(gesCase(g))))
const gesDebut=(s,f,sens)=>(sens>0?0:long(s,f))// Le départ d'une troupe lâchée d'ici. À contresens d'un fil à sens unique elle ne part pas à l'envers et A ne reste pas muet : sur
// le fil elle prend le bon sens, sur un point elle suit le chemin de celles qui y arrivent. Le bâti le montre avant l'appui.
function gesPart(s,o){if(resPasse(s,o.fil,o.sens))return{f:o.fil,u:o.f<0?gesDebut(s,o.fil,o.sens):o.u,sens:o.sens}
if(o.f>=0)return{f:o.f,u:o.u,sens:-o.sens}
const v=resSuite(s,o.fil,-o.sens)
return{f:v.f,u:gesDebut(s,v.f,v.sens),sens:v.sens}}
/*
	* Où naîtrait la troupe g, ou null (COMPLET). Les Souris doublent : toujours à mes pieds. Les autres, derrière la file de mon camp
	* tant que c'est encore chez moi, sinon au départ du fil. `lieu` : une autre place que celle du joueur (seconde du Double fil, ordre
	* des tours qu'on exécute).
	*/
function gesNait(s,a,id,g,lieu){const d=gesPart(s,lieu||gesOu(s,a,id)),e=s.res.e,zero=gesDebut(s,d.f,d.sens)
if(g==='souris')return d
const file=trpSur(s,d.f).filter((t)=>t.sens===d.sens&&amis(a,t.de,id))
let u=d.u,gene=true
for(let i=0;i<=file.length&&gene;i++){gene=false
for(const t of file)if(Math.abs(t.u-u)<e-0.005){u=r2(t.u-d.sens*e);gene=true}}if(!gene&&(u-zero)*d.sens>=0&&(u===d.u||regTeint(s,a,id,{n:-1,f:d.f,u}))){if(u!==zero||!gesPrepare(s,a))return{f:d.f,u,sens:d.sens}}// Au départ du fil, donc sur un point : il faut qu'il soit à mon camp, sinon la troupe naîtrait chez l'adversaire que je regarde.
if(!regTeint(s,a,id,{n:departDe(s,d.f,d.sens),f:-1,u:0}))return null
const attend=file.filter((t)=>t.g!=='souris'&&Math.abs(t.u-zero)<GES.colle).length+gesPoses(s,a,id).filter((o)=>o.fait==='lacher'&&o.g!=='souris'&&o.f===d.f&&o.sens===d.sens).length
return attend>=(s.tours?2:1)?null:{f:d.f,u:zero,sens:d.sens}}// Combien des miennes, et de mon camp, vont déjà par là ; un ordre posé compte.
const gesCompte=(s,a,f,sens,bon)=>trpSur(s,f).filter((t)=>t.sens===sens&&bon(t.de)).length
const gesOrdres=(l,f,sens)=>l.filter((o)=>o.fait==='lacher'&&o.f===f&&o.sens===sens).length// Une place où naître, sinon la première raison vraie de la liste fermée (§9). `depart` : { n, f, u, sens, fil }.
function gesPlace(s,a,id,g,depart){const d=gesPart(s,depart),miens=gesPoses(s,a,id,true),max=gesMax(s,a),mien=parFil(a,id)
if(gesCompte(s,a,d.f,d.sens,(de)=>de===id)+gesOrdres(miens,d.f,d.sens)>=mien)return{non:'COMPLET',n:mien}
const camp=gesCompte(s,a,d.f,d.sens,(de)=>amis(a,de,id))+gesOrdres(gesPoses(s,a,id),d.f,d.sens),nait=gesNait(s,a,id,g,depart)
if(camp>=placesFil(s,d.f)||!nait)return{non:'COMPLET',n:Math.max(1,camp)}
if(!trpEntre(s,a,{n:0,de:id,g},d.f,d.sens)){// « COMPLET » seul dit que deux autres camps y sont : jamais à qui tient un bout du fil, il y a toujours sa place.
const q=s.res.fils[d.f]
return{non:'COMPLET',n:amis(a,s.pts[q[0]].de,id)||amis(a,s.pts[q[1]].de,id)?Math.max(1,camp):0}}if(trpDe(s,id).length+miens.filter((o)=>o.fait==='lacher').length>=max)return{non:max+' SUR '+max,n:max}
return{nait}}// Sur un pont, ou au bord d'un pont ouvert : 'pend', 'coupe', ou la place d'où l'on lâche encore ; null ailleurs.
function gesPont(s,a,id,o){const pont=o.f>=0?pontDe(s,o.f):null
if(!pont)return null
const l=long(s,o.f),de=l*PONT.de,vers=l*PONT.a,avance=o.sens>0?o.u-de:vers-o.u
if(pont.etat===2&&avance>=-GES.pend&&avance<l*(PONT.a-PONT.de)/2)return'pend'
if(!surPont(s,o.f,o.u))return null
const bord=(u)=>({n:-1,f:o.f,u:r2(u),sens:o.sens,fil:o.f})
if(pont.etat===2)return bord(o.sens>0?vers+0.01:de-0.01)       // tourné vers chez soi : on y lâche, le pont est derrière
const entree=bord(o.sens>0?de-0.01:vers+0.01)
return avance<=gesElan(s,a,id,l)&&regTeint(s,a,id,entree)?entree:'coupe'}// Mailles d'un pont de longueur l où A lâche encore. Aux tours, on ne court pas : au milieu du pont, A coupe. Sur un pont court, il reste
// toujours de quoi couper.
const gesElan=(s,a,id,l)=>(s.tours?0:Math.min(l*GES.court,SKIN.vit[regStat(s,a,id,'vitesse')]/PAS_S*a.realSeconds(GES.bord)))
function gesIciCouper(s,a,id,o){const q=s.pl[id],pont=pontDe(s,o.f),l=long(s,o.f),e=gesLibre(s,a,id)
if(pont.etat===1||pont.etat===2)return{non:'FIL COUPÉ',n:0}
if(e<PONT.prix)return{non:'MANQUE',n:Math.ceil(PONT.prix-e)}
if(trpSur(s,o.f).some((t)=>t.tombe<=0&&amis(a,t.de,id)&&t.u>l*PONT.de&&t.u<l*PONT.a))return{non:'TES TROUPES',n:0}
if(pont.etat===3)return{non:'SOLIDE',n:0}
if(q.ciseaux>0)return{non:'DANS',n:Math.ceil(q.ciseaux/a.realSeconds(1))}
if(gesPoses(s,a,id,true).some((p)=>p.fait==='couper'))return{non:'DÉJÀ COUPÉ',n:0}
return{fait:'couper',prix:PONT.prix}}// La place d'où part la troupe, une fois réglé le bord des ponts ; ou 'pend', ou 'coupe'.
const gesAppui=(s,a,id)=>{const o=gesOu(s,a,id);return gesPont(s,a,id,o)||o}// `lieu` : la place d'un appui gardé, quand le pouce a tourné depuis.
function ici(s,p,a,lieu){const id=p.id,g=s.pl[id].porte,o=lieu||gesAppui(s,a,id)
if(o==='pend')return{non:'FIL COUPÉ',n:0}
if(o==='coupe')return gesIciCouper(s,a,id,gesOu(s,a,id))
if(!regTeint(s,a,id,o))return{non:'PAS À TOI',n:0}
const place=gesPlace(s,a,id,g,o),prix=prixDe(g),e=gesLibre(s,a,id)
if(!place.nait)return place
return e<prix?{non:'MANQUE',n:Math.ceil(prix-e)}:{fait:'lacher',prix}}// Un refus répété prolonge la bulle sans autre son : qui martèle n'en fait pas un bruit de fond.
function gesDit(s,a,id,mot,n){const q=s.pl[id]
if(q.non!==mot||q.nonT<=0)son(s,a,'refus',{seat:id})
q.non=mot;q.nonN=n||0;q.nonT=sec(a,1)}
/*
	* Le chemin que prendra la troupe portée, jusqu'à la première chose qu'elle attaquera : le bâti et l'IA lisent celui-ci. Il suit la
	* marche des troupes (§2.1, §2.5) ; un pont ouvert, un détour ou un fil fermé l'arrêtent, sans rien au bout.
	*/
function gesChemin(s,a,id){const g=s.pl[id].porte,o=gesAppui(s,a,id),pas=[],fin=(ref)=>({pas,ref})
if(o==='pend'||o==='coupe'||!regTeint(s,a,id,o))return fin('')
const d=gesNait(s,a,id,g,o),ref=(t)=>(t.de===MITE?'m':'t')+t.n
if(!d)return fin('')
let f=d.f,sens=d.sens,u=d.u
for(let i=0;i<GES.detours;i++){const l=long(s,f),pont=pontDe(s,f),bord=l*(sens>0?PONT.de:PONT.a),dit=(t)=>(t.u-u)*sens
const face=trpSur(s,f).filter((t)=>!amis(a,t.de,id)&&dit(t)>=0).sort((x,y)=>dit(x)-dit(y)),cible=gesFace(g,face,dit)
const trou=pont&&pont.etat===2&&s.pl[id].obj!=='elastique'&&(bord-u)*sens>=0?(bord-u)*sens:Infinity
if(cible&&dit(cible)<=trou){pas.push({f,u0:u,u1:r2(cible.u)});return fin(ref(cible))}if(trou<Infinity){pas.push({f,u0:u,u1:r2(bord)});return fin('')}const n=boutDe(s,f,sens),pt=s.pts[n]
pas.push({f,u0:u,u1:sens>0?l:0})
const b=s.boites.findIndex((x)=>x.n===n&&x.t<=0)
if(b>=0)return fin('b'+b)// Bouton, pelote disparue, nœud défait : plus de laine, on passe. Un Ver s'arrête chez un ami entamé tant qu'il peut le recoudre.
if(pt.laine>0&&!amis(a,pt.de,id))return fin('n'+n)
if(g==='ver'&&s.phase<2&&pt.laine>0&&pt.laine<pt.max)return fin('n'+n)// Autour du point où l'on arrive, un ennemi au contact arrête aussi.
for(const x of resSorties(s,n)){const t=x.f===f?null:trpSur(s,x.f).find((v)=>!amis(a,v.de,id)&&Math.abs(v.u-gesDebut(s,x.f,x.sens))<=s.res.e)
if(t)return fin(ref(t))}const v=resSuite(s,f,sens)
if(!v||v.f<0||!resPasse(s,v.f,v.sens)||pas.some((x)=>x.f===v.f&&(x.u1-x.u0)*v.sens>0))return fin('')
f=v.f;sens=v.sens;u=gesDebut(s,f,sens)}return fin('')}// Qui l'on frappera dans une file : le premier. Les Souris la traversent pour un Hérisson tout proche derrière, d'autres Souris les arrêtent.
function gesFace(g,face,dit){if(g!=='souris'||!face.length||face[0].g==='souris')return face[0]||null
for(const t of face){if(t.g==='souris'||dit(t)-dit(face[0])>FILE.souris)break
if(t.g==='herisson')return t}return face[0]}// ----- A et B -----
function gesLache(s,a,id,prix,lieu){const q=s.pl[id],g=q.porte,d=gesNait(s,a,id,g,lieu||gesAppui(s,a,id)),obj=q.obj
q.energie=r2(q.energie-prix)
q.obj='';q.repit=0;q.entre=ENTRE;q.voulu=0;q.vg=0
if(q.f<0&&q.n===q.chez)q.but=d.f
const t=trpNe(s,a,id,g,d,obj)
if(obj==='double')gesSuivra(s,id,g,d,t.n,OBJET.double+OBJET.patience)
son(s,a,GES_SONS[g],{seat:id})
gesPlafond(s,a,id)
return true}function gesCoupe(s,a,id){const q=s.pl[id],pont=pontDe(s,q.f)
q.energie=r2(q.energie-PONT.prix)
q.repit=0;q.voulu=0;q.coupe=s.ponts.indexOf(pont)
pont.etat=1;pont.t=signe(a,PONT.annonce);pont.par=id
son(s,a,'menace')// Une troupe à moi sur la partie qui va céder : ma main le sent avant que l'œil le trouve.
const l=long(s,pont.f),dessus=trpSur(s,pont.f).filter((t)=>t.de>=0&&t.u>l*PONT.de&&t.u<l*PONT.a).map((t)=>t.de)
for(const p of a.players)if(p.id!==id&&dessus.includes(p.id))a.rumble(p,120)
return true}// Un appui gardé retient la troupe et le fil qu'on voyait en appuyant : B ou le pouce, une image plus tard, ne changent pas ce qui part.
function gesGarde(s,a,id,n){const q=s.pl[id],o=gesAppui(s,a,id)
q.voulu=n
q.vg={g:q.porte,o:q.assis>0||typeof o==='string'?0:o}}
/*
	* A. Trop tôt d'un rien (délai du lâcher d'avant, énergie qui arrive, un pas avant chez soi, réveil), l'appui est gardé et repart seul ;
	* sinon la raison est dite au même pas. Seul un lâcher se garde : gardée, une coupe partirait d'un appui qui voulait une troupe.
	*/
function fais(s,a,id){const q=s.pl[id],garde=sec(a,SKIN.garde)
if(q.sorti||!q.enJeu||q.coupe>=0||q.attend>0)return false
if(q.assis>0||s.pas<T_ACTIF){if(q.assis>0?q.assis<=sec(a,SKIN.assis):T_ACTIF-s.pas<=garde)gesGarde(s,a,id,garde)
return false}if(q.entre>0){gesGarde(s,a,id,Math.max(garde,q.entre+1));return false}const w=ici(s,a.players[id],a)
if(w.fait==='couper')return gesCoupe(s,a,id)
if(w.fait)return gesLache(s,a,id,w.prix)
const appel=gesAppel(s,a,id,w,garde)
if(appel){gesGarde(s,a,id,Math.max(q.voulu,appel));return false}q.voulu=0
gesDit(s,a,id,w.non,w.n)
return false}// Combien d'images l'appui vaut la peine d'être gardé, 0 s'il faut refuser tout de suite.
function gesAppel(s,a,id,w,garde){const q=s.pl[id],prix=prixDe(q.porte),o=gesOu(s,a,id)
if(w.non==='MANQUE'&&gesAppui(s,a,id)!=='coupe')return(prix-q.energie)*ENERGIE.periode/(s.phase>1?ENERGIE.fois:1)<=garde?garde:0
if(w.non!=='PAS À TOI'||o.f<0)return 0
return regTeint(s,a,id,{n:-1,f:o.f,u:borne(o.u+o.sens*GES.presque,0,long(s,o.f))})?GES.appel:0}// Un pas de l'appui gardé : il part dès que c'est possible, et dit sa raison s'il expire.
function gesVoulu(s,a,id){const q=s.pl[id]
if(q.voulu<=0)return
q.voulu--
if(q.sorti||!q.enJeu||q.coupe>=0){q.voulu=0;return}if(q.assis>0||q.entre>0||s.pas<T_ACTIF)return
const v=q.vg,porte=q.porte,o=gesOu(s,a,id),avant=v&&v.o// Le même fil dans le même sens, ou le bout de celui qu'on suivait : on part d'où l'on est. Sinon, d'où l'on regardait en appuyant.
const lieu=!avant||(o.fil===avant.fil&&o.sens===avant.sens)||(avant.f>=0&&o.n===boutDe(s,avant.f,avant.sens))?null:avant
if(v)q.porte=v.g
const w=ici(s,a.players[id],a,lieu)
if(w.fait==='lacher')gesLache(s,a,id,w.prix,lieu)
else if(w.fait)q.voulu=0
else if(q.voulu===0)gesDit(s,a,id,w.non,w.n)
q.porte=porte}function change(s,a,id){const q=s.pl[id],ronde=gesRonde(s,a)
if(q.sorti||q.assis>0)return false
if(ronde.length<2){q.porte=ronde[0];gesDit(s,a,id,'UNE SEULE',0);return false}q.porte=ronde[(ronde.indexOf(q.porte)+1)%ronde.length]
son(s,a,'trie',{seat:id})
if(s.tours||q.montres<GES.montres)q.montre=sec(a,GES.montre)
if(!s.tours)q.vu=sec(a,GES.vu)                                    // la grande case, le temps de lire laquelle on tient (84)
return true}// L'image des Souriceaux porte leur nom affiché, pas la clé de la troupe (G9, voir 90).
const gesImage=(g)=>'item:'+(g==='souris'?'souriceau':g)// Le téléphone nomme la troupe qu'on vient de choisir, une fois le pouce posé : un message par appui ferait défiler toute la ronde.
// Trois fois par partie, ensuite on connaît sa ronde ; à chaque fois aux tours, où l'écran cache les choix à la fin du compte. Appelée à chaque pas de tous les modes.
function gesMontre(s,a){for(const p of a.players){const q=s.pl[p.id]
if(!q||q.montre<=0||--q.montre>0||q.sorti)continue
q.montres++
a.tell(p,FIN_NOMS[q.porte],{art:gesImage(q.porte)})}}// ----- La seconde du Double fil -----
const gesSuivra=(s,id,g,d,n,t)=>{if(s.double.length>=GES.retenues)s.double.shift()
s.double.push({de:id,g,f:d.f,u:d.u,sens:d.sens,n,t})}// Elle naît là où est partie la première, si la place, le plafond et l'énergie le permettent ; vrai si elle est née.
function gesSeconde(s,a,e){const q=s.pl[e.de],prix=prixDouble(e.g),lieu={n:-1,f:e.f,u:e.u,sens:e.sens,fil:e.f}
const bout=e.u===gesDebut(s,e.f,e.sens)?{n:departDe(s,e.f,e.sens),f:-1,u:0}:lieu
if(q.energie<prix||!regTeint(s,a,e.de,bout))return false
const place=gesPlace(s,a,e.de,e.g,lieu)
if(!place.nait)return false
q.energie=r2(q.energie-prix)
q.laches[e.g]--                                              // trpNe compte un lâcher : une troupe à moitié prix n'approche pas de la préférée
trpNe(s,a,e.de,e.g,place.nait,'')
son(s,a,GES_SONS[e.g],{seat:e.de})
return true}const gesPerdue=(s,e)=>s.pl[e.de].sorti||!s.pl[e.de].enJeu// ----- Les ponts, un pas -----
const gesPose=(s,id,pont,u)=>{const q=s.pl[id],l=long(s,pont.f)
q.f=pont.f;q.n=-1
q.u=r2(u<l/2||(u===l/2&&q.sens>0)?l*PONT.de-0.01:l*PONT.a+0.01)}
function gesCede(s,a,i){const pont=s.ponts[i],par=pont.par,l=long(s,pont.f),de=l*PONT.de,vers=l*PONT.a,[x,y]=resXY(s,pont.f,l/2)
pont.etat=2;pont.t=PONT.ouvert
for(const p of a.players){const o=s.pl[p.id]
if(p.id===par){o.coupe=-1;o.ciseaux=PONT.ciseaux}if(o.sorti||o.assis>0||o.f!==pont.f||o.u<=de||o.u>=vers)continue// Un ami, ou un rival encore en répit, est posé au bord comme celui qui coupe : personne d'autre ne tombe assis.
const touche=!amis(a,p.id,par)&&o.repit<=0
gesPose(s,p.id,pont,o.u)
if(touche)regEtourdi(s,a,p.id,par)}trpTombe(s,a,pont.f,de,vers,par)
fx(s,'coupe',x,y,par)
son(s,a,'coupe',{seat:par})}function gesPonts(s,a){// Un pas sur deux dans l'autre sens (I15) : deux secondes ou deux appuis gardés qui veulent la même place ne servent pas toujours le même.
const file=s.pas%2?a.players:a.players.slice().reverse()
if(s.ensemble){const ronde=gesRonde(s,a);for(const q of s.pl)if(!ronde.includes(q.porte))q.porte=ronde[0]}for(const p of file)gesVoulu(s,a,p.id)
for(const e of s.double)e.t--
s.double=s.double.filter((e)=>e.t>0&&!gesPerdue(s,e)&&!(e.t<=OBJET.patience&&gesSeconde(s,a,e)))
for(let i=0;i<s.ponts.length;i++){const b=s.ponts[i]
if(b.etat===0)continue
b.t--
if(b.t>0)continue// Qui est touché pendant l'annonce ou sort du jeu a déjà rendu le pont : regEtourdi et finSort s'en chargent.
if(b.etat===1)gesCede(s,a,i)
else if(b.etat===2){const[x,y]=resXY(s,b.f,long(s,b.f)/2)
b.etat=3;b.t=s.ensemble?AV.solide:PONT.solide
fx(s,'recoud',x,y,b.par)
son(s,a,'recoud')}else{b.etat=0;b.t=0;b.par=PERSONNE}}}// ----- Boîtes à couture -----
// Trois objets du jour sur six : montrés au départ, neufs même en « Rejouer ».
function gesJour(s,a){s.jour=a.opt.objets==='aucune'?[]:a.fresh(()=>a.shuffle(gesPool(s,a))).slice(0,3)}// Un objet qui ne peut servir à rien ne sort pas : l'Élastique là où rien ne se coupe sous nos troupes, le Dé en aventure, où aucun point ne
// tire sur nous. En aventure un ami n'ouvre jamais un pont sous les nôtres (TES TROUPES) : seul le Coupe-fil les fait tomber.
const gesTombe=(s)=>(s.ensemble?!!s.av&&(NIVEAUX[s.av.niveau].vagues||[]).some((v)=>v.some((e)=>e.e==='X')):s.ponts.length>0)
const gesUtiles=(s)=>OBJETS.filter((o)=>(o!=='elastique'||gesTombe(s))&&(o!=='de'||!s.ensemble))// Battle et tours : parmi les objets que l'hôte a cochés. Il n'a gardé que l'Anti-chute et aucun pont : mieux vaut les autres qu'une boîte vide.
const gesPool=(s,a)=>{const l=gesUtiles(s),garde=l.filter((o)=>a.opt.sortes.includes(o));return garde.length?garde:l}
const gesReserve=(s)=>(s.ensemble?gesUtiles(s):s.jour)
const gesTirage=(s,a)=>a.bag('boite',gesReserve(s))// Au Bouton ; sans Bouton (Collier, Rives), sur les nœuds qui touchent le moins de pelotes, tous à la fois pour rester égal.
function gesLieux(s){const centre=s.res.pts.findIndex((p)=>p[2]===2)
if(centre>=0)return[centre]
const pres=s.res.pts.map((p,n)=>(p[2]===1?resSorties(s,n).filter((x)=>s.res.pts[boutDe(s,x.f,x.sens)][2]===0).length:Infinity)),moins=Math.min(...pres)
return autour(pres.length).filter((n)=>pres[n]===moins)}function gesAnnonce(s,a,n){if(!gesReserve(s).length||s.boites.some((b)=>b.n===n))return false
s.boites.push({n,obj:gesTirage(s,a),coups:[],t:BOITE.annonce})
return true}function gesBoites(s,a){for(const b of s.boites)if(b.t>0)b.t--
const periode=BOITE.periode[a.opt.objets],T=s.tournee
if(s.ensemble||!periode)return
const pose=BOITE.premiere+T.i*periode
T.t=pose>s.fin0-BOITE.avant?0:Math.max(0,pose-BOITE.annonce-s.pas)
if(T.t>0||pose>s.fin0-BOITE.avant||s.pas<pose-BOITE.annonce)return
const lieux=gesLieux(s),annoncees=lieux.length===1||T.i%2===0?lieux.filter((n)=>gesAnnonce(s,a,n)).length:0
if(annoncees)son(s,a,'boite')
T.i++}// Un coup sur la boîte i ; ouverte, elle va à qui a donné le plus de coups, à égalité au dernier. Vrai quand elle s'ouvre.
function gesFrappeBoite(s,a,i,id){const b=s.boites[i]
if(!b||b.t>0||id<0)return false
const deja=b.coups.find((c)=>c[0]===id)
b.coups=b.coups.filter((c)=>c[0]!==id).concat([[id,(deja?deja[1]:0)+1]])
if(b.coups.reduce((t,c)=>t+c[1],0)<BOITE.coups)return false
const gagne=b.coups.reduce((m,c)=>(c[1]>=m[1]?c:m))[0],[x,y]=resPt(s,b.n)
s.boites.splice(i,1)// Un second objet prend la place du premier : son téléphone dit lequel il porte, et qu'il en a perdu un.
const vieux=s.pl[gagne].obj
s.pl[gagne].obj=b.obj
a.tell(a.players[gagne],vieux&&vieux!==b.obj?'Objet remplacé':LEC_OBJETS[b.obj],{art:'item:'+b.obj})
fait(s,gagne,'boites',1)
fx(s,'boite',x,y,gagne)
son(s,a,'power',{seat:gagne})
orDe(s,a,'boite',b.n,gagne)
return true}// ----- Les chances montrées (SPEC §52) -----
const gesOdds=(s)=>{const l=gesReserve(s)
return l.length?[{id:'boite',name:'Boîte',art:'opt:objets=normal',shown:true,list:l.map((item)=>({item,p:1/l.length}))}]:[]}// Pour le seul contrôle : la boîte posée rend son objet. Avant la première, elle ouvre un sac entier par le même tirage que la partie,
// sans quoi le validateur, qui regarde dès le premier pas, croirait l'annonce vide.
const gesTire=(s,a)=>{if(s.boites.length)return[s.boites.shift().obj]
return s.tournee.i<gesReserve(s).length?(s.tournee.i++,[gesTirage(s,a)]):null}// Le temps de la battle (CONTRAT §2.9, §4.6) : phases, horloge, fonte, saut vers la fin, fin certaine. Tout se compte depuis s.fin0.
const BAL_COMPTE=[0,2,4]                 // demi-tons du 3, 2, 1
const BAL_EGAL=0.25                        // secondes vraies : ceux qui tombent presque ensemble finissent ensemble
const BAL_DUEL=8                           // secondes vraies : un dernier duel plus court ne se joue pas, on ne l'accélère donc pas
const balDepuis=(s)=>s.pas-s.fin0// Le SDK n'en garde qu'une en attente et trois secondes entre deux : une annonce qui peut tomber n'importe quand se tait si l'autre vient de passer.
function balCrie(s,a,texte,siLibre){if(siLibre&&s.pas-s.cri<a.realSeconds(3.2))return
s.cri=s.pas
a.announce(texte,'ecru')}function balPhase(s,a){const t=balDepuis(s),avant=s.phase
if(s.pas===1)balCrie(s,a,'AUX NŒUDS')
s.phase=t>=0?2:s.pas>=T_AFFRONTER?1:0
if(s.phase===avant)return
if(s.phase===1){balCrie(s,a,"À L'ATTAQUE");son(s,a,'phase');return}balCrie(s,a,'SURCHARGE')
son(s,a,'folie')
regFin(s,a)
for(const p of a.players)if(!s.pl[p.id].sorti)a.tell(p,'Énergie doublée')}function balHorloge(s,a){const t=balDepuis(s)
for(const cible of[s.fin0,s.fin0+FONTE.a[2]]){const d=cible-s.pas
if(d>0&&d<=3*PAS_S&&d%PAS_S===0)son(s,a,'compte',{step:BAL_COMPTE[3-d/PAS_S]})}// L'horloge ne dit que la fin, au plus tard, et ne remonte jamais ; le temps d'ici là se lit dans la bande du moment (78).
// NOTE 2026-12-28 : elle visait d'abord « tout fond » : à 0:01 en rouge on croyait la partie finie, puis elle repartait à 0:42. En duel
// elle dit la vraie fin, celle où l'avant-dernier camp n'aura plus rien : elle annonçait quarante secondes quand il en restait quatre.
const reste=Math.max(0,s.fin0+FONTE.fin-s.pas),duel=s.rythme>1?Math.max(PAS_S,Math.min(reste,balTient(s,a))):reste
s.reste=t>0&&s.reste>0?Math.min(s.reste,duel):duel
a.clock(s.reste/60)}// Pas que tiendra encore l'avant-dernier camp au dernier cran, si plus personne ne se vole.
function balTient(s,a){const camps=regCamps(s,a,()=>true).map((c)=>Math.max(...a.players.filter((p)=>equipe(a,p.id)===c).map((p)=>regLaine(s,a,p.id))))
return Math.ceil(camps.sort((x,y)=>y-x)[1]||0)*FONTE.pas[2]}// Le prochain point qu'un joueur perdra : son nœud le plus loin de chez lui, sa pelote en dernier. Le dessin le met en pointillé.
function balProchain(s,id){const chez=s.pl[id].chez,d=resDistances(s,id)
let bon=-1
for(let n=0;n<s.pts.length;n++)if(n!==chez&&s.pts[n].de===id&&s.pts[n].laine>0&&(bon<0||d[n]>d[bon]))bon=n
return bon>=0?bon:s.pts[chez].de===id&&s.pts[chez].laine>0?chez:-1}
/*
	* La fonte : le même nombre de points à chacun, au même pas, donc aucune place n'y gagne. Le cran ne redescend jamais, et le
	* dernier duel (balSaut) peut le monter d'avance.
	*/
function balFonte(s,a){const t=balDepuis(s)
if(t<=0)return
for(const cran of[1,2]){if(t!==FONTE.a[cran]||s.rythme>=cran)continue
s.rythme=cran
balCrie(s,a,cran===1?'PLUS VITE':'EXTINCTION')
son(s,a,cran===1?'phase':'folie')}if(t<FONTE.fin&&t%FONTE.pas[s.rythme])return
for(const p of a.players){if(s.pl[p.id].sorti)continue// Au bout, plus rien ne tient, quoi qu'on ait volé : une partie finit à l'heure dite.
if(t>=FONTE.fin)s.pts.forEach((q,n)=>{if(q.de===p.id)blesse(s,'n'+n,q.laine,PERSONNE,'fonte')})
else{const n=balProchain(s,p.id);if(n>=0)blesse(s,'n'+n,1,PERSONNE,'fonte')}}}function balPas(s,a){balPhase(s,a)
balHorloge(s,a)
balFonte(s,a)}
/*
	* Plus qu'un camp avec sa pelote : l'attente ne serait qu'une course vide, on saute vers la fin, jamais avant l'heure plancher, car
	* le mené doit avoir le temps de voler. Plus que deux camps en laine alors qu'on était davantage : le dernier duel va au plus vite, s'il
	* lui reste de quoi se jouer. Les deux s'annoncent : l'horloge sautait de quinze secondes sans un mot. Aux tours, 45 a le sien.
	*/
function balSaut(s,a){if(s.phase<2){if(regCamps(s,a,(id)=>!s.pl[id].perdue).length>1)return
const tot=Math.max(PLANCHER_FIN,s.pas+SAUT)
if(tot>=s.fin0)return
s.fin0=tot
balCrie(s,a,'FIN AVANCÉE',true)
son(s,a,'phase')
for(const p of a.players)if(!s.pl[p.id].sorti)a.tell(p,'Surcharge dans '+Math.round((tot-s.pas)/a.realSeconds(1))+' s',{art:'item:fond1'})
return}if(s.rythme>1||a.players.map((p)=>equipe(a,p.id)).filter((c,i,l)=>l.indexOf(c)===i).length<3)return
if(regCamps(s,a,(id)=>regLaine(s,a,id)>0).length!==2||balTient(s,a)<a.realSeconds(BAL_DUEL))return
s.rythme=2
balCrie(s,a,'DERNIER DUEL',true)
son(s,a,'folie')}
/*
	* Finie quand il ne reste qu'un camp, ou que des IA. Le quart de seconde laisse sortir ex aequo ceux qui tombent presque ensemble ;
	* aux tours, l'heure est le tour et l'égalité est exacte. L'aventure se gagne ou se perd dans son propre module.
	*/
function over(s,a){if(s.ensemble)return false
const la=a.players.filter((p)=>regLa(s,a,p.id))
if(!s.tours&&s.pas-s.last<a.realSeconds(BAL_EGAL))return false// Aux tours, une révélation se joue jusqu'au bout avant de compter les camps : le dernier debout au premier battement pouvait tomber au
// troisième, et battus dans le même tour ils ont la même place.
if(s.tours&&!a.turn.together&&s.pt.horloge<PT.pas*PT.battements)return false
return regCamps(s,a,()=>true).length<2||a.onlyBots(la)}// « Point par point », le tour par tour (CONTRAT §5) : tous choisissent ensemble, puis quatre battements se jouent à la fois.
// Les règles sont celles de la battle : ce module range des gestes dans le temps, il n'en invente aucun. État : outils/pieces/tours-etat.md.
const TOU_DEBUT=20,TOU_PENCHE=21,TOU_TIR=28,TOU_COUP=34   // images d'un battement : fin de la marche, le geste se voit, les tirs, les coups
const TOU_TOUT=999                         // laine : plus qu'aucune pelote n'en porte
const TOU_BRINS=80                         // au-delà, plus personne n'a de laine : la grosse pelote et tout ce qu'elle peut voler
const TOU_PAS=15                           // images tenues entre deux arrêts : un quart de seconde
const TOU_SOUFFLE=30,TOU_COURT=120      // images : le temps de se raviser quand tous sont prêts ; la plus courte préparation
const TOU_IA=60                            // images sans geste : le plan d'une IA est fini
const TOU_FINI=36                          // images où l'on tient B pour dire « j'ai fini » : six dixièmes de seconde, plus qu'un appui, moins que l'ennui
const TOU_PLEIN=120                        // images sans geste quand il n'y a plus rien à poser : le temps de relire ses trois ordres
const TOU_DORT=2                           // tours sans un geste : on ne fait plus attendre personne, et le moindre geste réveille
const TOU_COMPTE=5                         // le compte du tour, après les quatre battements
const touFiche=(s,id)=>{const q=s.pl[id]
return{n:q.n,f:q.f,u:q.u,fil:q.fil,sens:q.vers,arrets:[],ordres:[],tient:0,autre:-1,calme:0,touche:false,pret:false,fini:false,b:0,avant:'',dehors:q.attend>0}}
function touInit(s,a){s.pt={tour:1,bat:TOU_COMPTE,horloge:0,presse:0,presses:0,prets:0,tete:0,duree:0,dort:a.players.map(()=>0),f:a.players.map((p)=>touFiche(s,p.id))}}// ----- Préparer : le fantôme et ses ordres -----
const touReste=(s,id)=>r2(s.pl[id].energie-s.pt.f[id].ordres.reduce((t,o)=>t+o.prix,0))
const touVoit=(s,a,id)=>ici(s,a.players[id],a)
const touCache=(s)=>s.pt.tete>0&&s.pt.tete<=PT.cache*60
const touJoue=(s,id)=>s.pl[id].enJeu&&!s.pl[id].sorti&&s.pl[id].attend<=0// L'ordre que A reprendrait ici : même endroit, même fil visé, même troupe. Sur un pont il n'y a qu'une chose à faire.
const touOrdre=(s,id)=>{const F=s.pt.f[id]
return F.ordres.findIndex((o)=>(F.f>=0?o.fait==='couper'&&o.f===F.f:o.fait==='lacher'&&o.n===F.n&&o.fil===F.fil&&o.g===s.pl[id].porte))}// Le fantôme regarde un fil. Venu par un fil, il regarde déjà droit devant : A y lâche sans autre geste.
const touRegarde=(s,F,f)=>{F.fil=f;F.sens=s.res.fils[f][0]===F.n?1:-1}// L'arrêt suivant par le fil visé : le milieu du pont, sinon le point d'en face ; null si le pont est ouvert.
function touSuivant(s,F){const f=F.f>=0?F.f:F.fil,p=pontDe(s,f)
if(F.f<0&&s.res.fils[f][3])return p&&p.etat===2?null:{n:-1,f,u:r2(long(s,f)/2),par:f,vers:F.sens}
return{n:boutDe(s,f,F.sens),f:-1,u:0,par:f,vers:F.sens}}const touMeme=(x,y)=>(x.f>=0?x.f===y.f:y.f<0&&x.n===y.n)
function touAvance(s,a,id){const F=s.pt.f[id],v=touSuivant(s,F),l=F.arrets
if(!v)return// Revenir d'où l'on vient rend l'arrêt : essayer un chemin ne coûte rien.
if(l.length&&touMeme(v,l.length>1?l[l.length-2]:s.pl[id]))l.pop()
else if(l.length>=a.statOpt(a.players[id]).mouvements)return
else l.push(v)
F.n=v.n;F.f=v.f;F.u=v.u
if(v.f>=0){F.fil=v.f;return}const w=resSuite(s,v.par,v.vers)
F.fil=w.f;F.sens=w.sens}// Pousser vise, pousser encore ou tenir fait partir : on peut tourner sur place sans dépenser un arrêt.
function touPousse(s,a,id,x,y){const F=s.pt.f[id],neuf=F.tient===0,temps=F.tient>0&&F.tient%TOU_PAS===0
F.tient++
if(!neuf&&!temps)return
F.autre=-1
if(F.f>=0){const d=resDir(s,F.f,F.u,1),c=d[0]*x+d[1]*y
if(Math.abs(c)<0.25)return
F.sens=c>0?1:-1
touAvance(s,a,id)
return}const[f,autre]=resPrend(s,a,id,F.n,x,y,F.fil)
if(f<0)return
const vise=f===F.fil
touRegarde(s,F,f)// Plusieurs fils de ce côté : l'appui bref choisit lequel (touLache), et tenir fait partir.
if(neuf&&autre>=0){F.autre=autre;return}if(vise||temps)touAvance(s,a,id)}function touLache(s,F){if(F.autre>=0&&F.f<0)touRegarde(s,F,F.autre)
F.autre=-1;F.tient=0}function touPose(s,a,id){const F=s.pt.f[id],q=s.pl[id],deja=touOrdre(s,id)
if(deja>=0){F.ordres.splice(deja,1);q.nonT=0;return}const w=touVoit(s,a,id)
if(w.non){gesDit(s,a,id,w.non,w.n);return}if(F.ordres.length>=PT.ordres){gesDit(s,a,id,'COMPLET',PT.ordres);return}const coupe=w.fait==='couper'// Le fil retenu est celui que prendra la troupe : à contresens d'un sens unique, ce n'est pas celui qu'on regarde.
const v=coupe?F:gesNait(s,a,id,q.porte)
if(!v){gesDit(s,a,id,'COMPLET',0);return}F.ordres.push({fait:w.fait,n:coupe?-1:F.n,f:v.f,u:v.u,sens:v.sens,fil:F.fil,g:coupe?'':q.porte,prix:w.prix,tard:touCache(s)?1:0})
gesPlafond(s,a,id)}
/*
	* Prêt : on le dit en tenant B (SPEC M22). Sans rien dire, seulement quand il n'y a plus rien à poser, ou quand on dort depuis deux tours.
	* Le moindre geste l'annule, et une demi-seconde reste toujours pour se raviser. Une IA, dès qu'elle ne bouge plus.
	* NOTE 2026-12-28 : trois secondes sans un geste valaient « j'ai fini » : qui regardait la carte voyait le tour partir sans lui.
	*/
function touPretDe(s,a,p){const F=s.pt.f[p.id]
if(!touJoue(s,p.id))return true
if(p.level>0)return F.calme>=TOU_IA&&s.pt.duree>=TOU_COURT
if(F.fini||!a.connected(p)||touDort(s,p.id))return true
return F.calme>=TOU_PLEIN&&(F.ordres.length>=PT.ordres||(F.touche&&touReste(s,p.id)<PONT.prix))}const touDort=(s,id)=>s.pt.dort[id]>=TOU_DORT
const touPrets=(s,a)=>s.pt.prets>=TOU_SOUFFLE
/*
	* L'heure, une fois par image. La presse part quand la moitié des humains est prête : des IA prêtes ne volent le temps de personne. Jamais
	* au premier tour, jamais avant la moitié du chrono choisi, huit secondes au moins, et ceux qu'on attend le lisent sur leur téléphone (M23).
	* Si tous les humains dorment, le chrono court en entier : personne n'attend, et l'endormi garde le temps de revenir.
	*/
function touHeure(s,a){const T=s.pt,reste=Math.round(a.turn.timeLeft*60),humains=a.players.filter((p)=>!(p.level>0)&&touJoue(s,p.id)&&a.connected(p))
T.duree++// L'horloge de la battle ne court que pendant la révélation, sauf ses trois premières secondes : le temps de montrer les objets du jour.
if(T.tour===1&&s.pas<sec(a,3))s.pas++
if(T.duree===1&&T.tour===1){a.announce('CHOISISSEZ','white');touBoites(s,a,1)}for(const p of a.players)T.f[p.id].pret=touPretDe(s,a,p)
const gens=humains.filter((p)=>!touDort(s,p.id)),attendus=gens.filter((p)=>!T.f[p.id].pret)
if(!attendus.length||attendus.length*2>gens.length||T.tour===1)T.presse=0
else if(T.presse>1)T.presse--
else if(!T.presse){const v=Math.max(PT.presse*60,Math.round(a.turn.seconds*30)-T.duree)
if(v<reste){T.presse=v;if(!T.presses++)for(const p of attendus)a.tell(p,"ON T'ATTEND : "+Math.ceil(v/60)+' S')}}T.tete=T.presse>0?Math.min(reste,T.presse):reste
a.clock(T.tete/60)
T.prets=a.players.every((p)=>T.f[p.id].pret)&&(gens.length||!humains.length)?T.prets+1:0}// B bref change de troupe ; tenu, il rend celle qu'on avait et dit « j'ai fini ».
function touFinit(s,a,p,tenu,neuf){const F=s.pt.f[p.id],q=s.pl[p.id]
if(neuf){F.avant=q.porte;F.b=0;change(s,a,p.id)}if(!tenu||!F.avant){F.b=0;F.avant='';return}if(++F.b<TOU_FINI)return
q.porte=F.avant;q.montre=0
F.avant='';F.b=0;F.fini=true
a.rumble(p,60)}function touPrepare(s,a,p){const id=p.id,F=s.pt.f[id],q=s.pl[id]
if(a.players.find((o)=>!s.pl[o.id].sorti).id===id)touHeure(s,a)
if(q.nonT>0)q.nonT--
if(!touJoue(s,id))return
const e=a.input(p),pousse=e.x*e.x+e.y*e.y>=0.04,A=a.pressed(p,'a'),B=a.pressed(p,'b')
F.calme++
if(pousse||A||B){F.calme=0;F.touche=true;F.fini=false;s.pt.dort[id]=0}if(pousse)touPousse(s,a,id,e.x,e.y);else touLache(s,F)
if(A)touPose(s,a,id)
touFinit(s,a,p,e.b,B)}// ----- Révéler : quatre battements, pour tous à la fois -----
// Un ordre devenu impossible ne part pas, il le dit, et ne coûte rien : l'énergie n'est prise qu'ici.
function touPart(s,a,id,o){const q=s.pl[id],prix=o.fait==='couper'?PONT.prix:prixDe(o.g),p=o.fait==='couper'?pontDe(s,o.f):null
if(!q.enJeu||q.energie<prix)return false
if(p){// Deux joueurs sur le même pont : une seule coupe, l'autre garde son énergie.
if(p.etat===1)return true
if(p.etat)return false
p.etat=1;p.t=signe(a,PONT.annonce);p.par=id
q.coupe=s.ponts.indexOf(p)
son(s,a,'menace')}else{if(!regTeint(s,a,id,{n:o.n,f:-1,u:0})||!trpEntre(s,a,{n:0,de:id,g:o.g},o.f,o.sens))return false
const v=gesNait(s,a,id,o.g,{n:o.n,f:-1,u:0,fil:o.f,sens:o.sens})
if(!v)return false
const t=trpNe(s,a,id,o.g,v,q.obj)
t.eveil=0// Le Double fil vaut pour la première troupe du tour ; la seconde naît au battement suivant, ou jamais.
if(q.obj==='double')s.double.push({de:id,g:o.g,f:o.f,u:v.u,sens:o.sens,n:t.n,t:1})
q.obj=''}q.energie=r2(q.energie-prix)
return true}function touOuvre(s,a){const T=s.pt
for(const p of a.players){const q=s.pl[p.id];T.f[p.id].de={n:q.n,f:q.f,u:q.u}}// Rang par rang, et non joueur par joueur : le premier ordre de chacun passe avant le second de quiconque. Un fil ne porte que deux camps :
// qui sert le premier tourne donc à chaque tour de table, sans quoi la première place prenait la moitié des parties à quatre.
const N=a.players.length,table=a.players.map((p,i)=>a.players[(i+T.tour)%N])
for(let i=0;i<PT.ordres;i++)for(const p of i%2?table.slice().reverse():table){const o=T.f[p.id].ordres[i]
if(o&&!touPart(s,a,p.id,o))gesDit(s,a,p.id,'PERDU',0)}son(s,a,'cloche')}function touSeconde(s,a){for(const d of s.double){const q=s.pl[d.de],prix=prixDouble(d.g),de={n:departDe(s,d.f,d.sens),f:-1,u:0,fil:d.f,sens:d.sens}
if(!q.enJeu||q.energie<prix||!regTeint(s,a,d.de,de)||trpDe(s,d.de).length>=PLAFOND.troupes[a.players.length])continue
const v=trpEntre(s,a,{n:0,de:d.de,g:d.g},d.f,d.sens)?gesNait(s,a,d.de,d.g,de):null
if(!v)continue
trpNe(s,a,d.de,d.g,v,'').eveil=0
q.energie=r2(q.energie-prix)}s.double=[]}// Le coupeur touché sur son pont a déjà tout annulé (regEtourdi, au battement d'avant). Tous les ponts sont tranchés avant qu'aucun ne
// cède : sinon le premier coupé, en étourdissant le coupeur du suivant, sauverait ce pont-là.
function touCede(s,a){const cedent=s.ponts.filter((p)=>p.etat===1)
for(const p of cedent)s.pl[p.par].coupe=-1
for(const p of cedent){gesCede(s,a,s.ponts.indexOf(p))
p.t=2                                  // tours de table : celui qui se joue, puis un entier
s.pl[p.par].ciseaux=0                  // une coupe par tour suffit à les compter
}}// Le corps suit les arrêts du fantôme, d'un trait, pendant la marche du premier battement.
function touTrajet(s,id,part){const F=s.pt.f[id],q=s.pl[id],l=F.arrets
if(!l.length||q.assis>0||q.sorti)return
const bouts=l.map((v,i)=>{const w=i?l[i-1]:F.de,u0=w.f>=0?w.u:v.vers>0?0:long(s,v.par)
return[u0,v.f>=0?v.u:v.vers>0?long(s,v.par):0]})
let d=part*bouts.reduce((t,b)=>t+Math.abs(b[1]-b[0]),0)
for(let i=0;i<l.length;i++){const[u0,u1]=bouts[i],v=l[i],m=Math.abs(u1-u0)
if(d<m-0.001){q.f=v.par;q.sens=v.vers;q.u=r2(u0+v.vers*d);return}d-=m
q.n=v.n<0?q.n:v.n;q.f=v.f;q.u=v.u;q.sens=v.vers}q.fil=F.fil;q.vers=F.sens}
/*
	* Une image de marche : un vingtième de bond. Les places libres se lisent pour tous avant que quiconque bouge ; seuls les passages d'un
	* fil à l'autre se jouent un à un, dans un ordre qui s'inverse d'une image à l'autre.
	*/
function touMarche(s,a){const vont=s.tr.filter((t)=>t.tombe<=0&&!t.dos&&!trpCible(s,a,t)).map((t)=>{const d=PT.marche[t.g]*trpVite(s,a,t)/TROUPE[t.g].vit/TOU_DEBUT
return{t,d,libre:Math.min(d,trpLibre(s,a,t))}})
const passent=vont.filter((v)=>v.libre>=reste(s,v.t)-0.001)
for(const v of vont)if(v.libre>0&&!passent.includes(v)){v.t.u=trpR(v.t.u+v.t.sens*v.libre);v.t.fixe=0}if(s.pt.horloge%2)passent.reverse()
for(const v of passent)trpAvance(s,a,v.t,v.d)}const touTireur=(t)=>TROUPE[t.g].loin>0
const touProie=(s,a,t)=>{const ref=trpCible(s,a,t);return ref[0]==='t'&&trpForce(t,ref,s)>TROUPE[t.g].coup}
function touPenche(s,a){for(const t of s.tr){t.cible=t.tombe>0?'':trpCible(s,a,t)
t.leve=t.cible?(touTireur(t)?TOU_TIR:TOU_COUP)-TOU_PENCHE+1:0}}// D'abord les Hérissons, avec les points ; les autres frappent ensuite ceux qui restent. Un Hérisson pique sa proie
// trois fois en deux battements, sa cadence de la battle face à celle de l'Ourson (29 pas contre 43) : à un tir par battement, l'Ourson
// préféré gagnait. Contre les autres, un tir : à trois pour deux, il abattait les Souris, qui doivent le battre.
function touFrappe(s,a,frappe){for(const t of s.tr){if(t.tombe>0||!frappe(t))continue
t.cible=trpCible(s,a,t)
t.leve=0
if(!t.cible)continue
trpFrappe(s,a,t)
t.repos=0;t.fixe=0}}// Un point tiré par battement pour une pelote, un sur deux pour un nœud.
function touTirs(s,a,k){s.pts.forEach((p,n)=>{if(p.de>=0&&p.laine>0&&s.res.pts[n][2]<2&&(k%2||(s.res.pts[n][2]===0&&!p.petit)))pointTire(s,a,n)})}// Qui est dans le dos se fait face : le regard se tourne pour ce combat, et reprend sa route dès que personne ne le retient.
function touTourne(s,a){for(const t of s.tr){if(t.tombe>0)continue
const v=trpChoix(s,a,t)
if(v.tour&&(v.ref||t.dos)){t.sens=-t.sens;t.dos=1-t.dos}}}function touDebut(s,a,k){for(const t of s.tr)t.fixe+=Math.round(DORT/PT.battements)
if(k===0)touOuvre(s,a)
if(k===1){touCede(s,a);touSeconde(s,a)}touTourne(s,a)}
/*
	* L'image `i` (0 à 41) du battement k. Marcher, puis tirer, puis frapper : chaque étape finit pour tous avant la suivante, et les
	* coups d'une étape s'appliquent d'un bloc. L'ordre des places ne compte donc nulle part.
	*/
// Un Ver soigne un battement sur deux : à chacun, deux files suivies d'un Ver se frappaient jusqu'à la fin sans qu'aucune ne cède.
function touImageDe(s,a,k,i){if(i===0)touDebut(s,a,k)
if(i>=1&&i<=TOU_DEBUT){if(k===0)for(const p of a.players)touTrajet(s,p.id,i/TOU_DEBUT)
touMarche(s,a)}if(i===TOU_PENCHE){touPenche(s,a);for(const p of a.players)regTouche(s,a,p.id)}if(i>TOU_PENCHE&&i<TOU_COUP)for(const t of s.tr)if(t.leve>0)t.leve--
if(i===TOU_TIR){touFrappe(s,a,touTireur);touTirs(s,a,k)}if(i===TOU_COUP){touFrappe(s,a,(t)=>(touTireur(t)?k%2===1&&touProie(s,a,t):true));if(k%PT.ver===1)trpSoin(s,a)}applique(s,a)}// Un battement entier d'un coup : ce que joue touImage en quarante-deux images. Les suites et l'aperçu s'en servent.
function touBattement(s,a,k){s.pt.bat=k
for(let i=0;i<PT.pas;i++)touImageDe(s,a,k,i)}function touImage(s,a){const T=s.pt,k=Math.floor(T.horloge/PT.pas),i=T.horloge%PT.pas
s.pas++
T.horloge++
for(const q of s.pl)if(q.nonT>0)q.nonT--
if(T.horloge%2)trpChocs(s)
for(const p of s.pts){if(p.abri>0)p.abri--;p.calme++}for(const t of s.tr)if(t.tombe>0)trpRemonte(s,a,t)
for(const p of s.ponts)if(p.etat===1&&p.t>0)p.t--
if(k<PT.battements){T.bat=k;touImageDe(s,a,k,i)}if(T.horloge===PT.cloche)touTour(s,a)}// ----- Compter, une fois par tour -----
// Combien de camps comptent au moins un joueur qui répond à `tient`.
const touCamps=(a,tient)=>a.players.filter((p)=>tient(p.id)&&!a.players.some((o)=>o.id<p.id&&tient(o.id)&&amis(a,o.id,p.id))).length// Pelote et petit nœud fondent du même pas : sans cela, trente points de laine dans un petit nœud tiendraient dix tours.
// Passé le dernier cran, tout part : aucune partie ne dépasse six tours de fonte et un septième qui tranche.
/*
	* La laine part brin par brin, pour tous à la fois, et la partie s'arrête au brin où il ne reste qu'un camp : 9 contre 5, le second tombe
	* et le premier garde 4. À nombre égal, ils tombent ensemble et sont ex aequo.
	* NOTE 2026-12-28 : le cran entier emportait souvent les deux derniers d'un coup ; on sauvait alors en silence le plus riche en laine, puis
	* en troupes. Ne départage plus que ce que chacun lit sur sa pelote (SPEC §57.1) : ex aequo en tête, 11 parties sur 38 à deux sans cela.
	*/
function touBrins(s,a,cran,fond){const la=s.pts.map((p,n)=>n).filter((n)=>s.pts[n].de>=0&&s.pts[n].laine>0),debout=(k)=>la.filter((n)=>s.pts[n].laine>Math.min(k,fond(n))).map((n)=>equipe(a,s.pts[n].de)).filter((c,i,l)=>l.indexOf(c)===i).length
if(debout(0)<2)return cran
for(let k=1;k<=Math.min(cran,TOU_BRINS);k++)if(debout(k)<2)return k
return cran}function touFonte(s,a){const rang=s.pt.tour-s.fin0,cran=rang>=PT.fonte.length?TOU_TOUT:PT.fonte[s.rythme>1?PT.fonte.length-1:rang],plein=(n)=>(s.res.pts[n][2]===0||s.pts[n].petit?cran:PT.noeud)
const brins=touBrins(s,a,cran,plein),fond=(n)=>Math.min(brins,plein(n))
s.pts.forEach((p,n)=>{if(p.de<0||p.laine<=0)return
blesse(s,'n'+n,fond(n),PERSONNE,'fonte')})
applique(s,a)}// Annoncées un tour avant, sur les mêmes points et au même rythme qu'en battle : au Bouton, ou sur les nœuds, une fois sur deux.
function touBoites(s,a,tour){for(const b of s.boites)b.t=0
const i=PT.boites[a.opt.objets].indexOf(tour+1)
if(i<0)return
s.tournee.i=i+1
if(gesLieux(s).filter((n)=>gesAnnonce(s,a,n)).length)son(s,a,'boite')}function touPhase(s,a,tour){const avant=s.phase
s.phase=tour>=s.fin0?2:tour>=PT.affronter?1:0
if(s.phase===avant)return
if(s.phase===2)regFin(s,a)
a.announce(s.phase===2?'SURCHARGE':"À L'ATTAQUE",'white')
son(s,a,s.phase===2?'folie':'phase')}function touEnergie(s,a,id){const q=s.pl[id],n=PT.energie*(s.phase>1?ENERGIE.fois:1)+PT.bonus[Math.min(PT.bonus.length-1,regTenus(s,a,id))]
fait(s,id,'perdu',Math.max(0,r2(q.energie+n-ENERGIE.max)))
q.energie=Math.min(ENERGIE.max,r2(q.energie+n))}// Le corps ne passe jamais une préparation au bord d'un pont ouvert, et l'étourdi rentre chez lui.
function touRange(s,a,id){const q=s.pl[id]
if(q.sorti)return
if(q.assis>0){q.assis=0;regChez(s,a,id);regPose(s,id,q.chez);return}if(q.f<0)return
const p=pontDe(s,q.f),l=long(s,q.f),n=s.res.fils[q.f][q.u<l/2?0:1]
if(!p||p.etat>1)regPose(s,id,n)}
/*
	* Le compte du tour qui s'achève, puis tout ce qui prépare le suivant (CONTRAT §5, dans cet ordre). Appelé par touImage seule, dix
	* images avant la fin de la révélation : après, le noyau a déjà rendu la main.
	*/
function touTour(s,a){const T=s.pt,t=T.tour
T.bat=TOU_COMPTE
if(t>=s.fin0){touFonte(s,a)
const duel=touCamps(a,()=>true)>2&&touCamps(a,(id)=>regLaine(s,a,id)>0)===2
if(duel&&s.rythme<2){a.announce('DERNIER DUEL','white');son(s,a,'folie')}s.rythme=duel?2:1}else if(touCamps(a,(id)=>!s.pl[id].sorti&&!s.pl[id].perdue)<2){const tot=Math.max(PT.plancher,t+1)
if(tot<s.fin0){s.fin0=tot;if(tot>t+1)a.announce('FIN AVANCÉE','white')}}touPhase(s,a,t+1)
for(const p of a.players)if(!s.pl[p.id].sorti)touEnergie(s,a,p.id)
if(s.phase<2)s.pts.forEach((p,n)=>{if(p.de>=0&&p.laine>0&&p.laine<NOEUD.plein&&s.res.pts[n][2]<2&&(s.res.pts[n][2]===1||p.petit)&&p.calme>PT.cloche-TOU_TIR)p.laine=Math.min(NOEUD.plein,p.laine+PT.repos)})
for(const p of s.ponts){if(p.etat<2||--p.t>0)continue
p.etat=p.etat===2?3:0
p.t=p.etat?1:0
if(p.etat){const[x,y]=resXY(s,p.f,long(s,p.f)/2);fx(s,'recoud',x,y,p.par);son(s,a,'recoud')}else p.par=PERSONNE}for(const p of a.players){const q=s.pl[p.id]// Le tour où l'on a tout perdu ne compte pas : « un tour de table » en fait attendre un entier.
if(!q.sorti&&q.attend>0&&T.f[p.id].dehors&&--q.attend===0)regRefait(s,a,p.id)
else if(!q.sorti&&q.attend===1&&q.ou<0)regVers(s,a,p.id)
q.repit=0;q.entre=0;q.ciseaux=0;q.coupe=-1
touRange(s,a,p.id)}s.double=[]
touBoites(s,a,t+1)
for(const p of a.players){if(p.level>0||!a.connected(p)||!touJoue(s,p.id)||T.f[p.id].dehors)continue
T.dort[p.id]=T.f[p.id].touche?0:T.dort[p.id]+1
if(T.dort[p.id]===TOU_DORT)a.tell(p,'Bouge pour revenir')}T.f=a.players.map((p)=>touFiche(s,p.id))
T.presse=0;T.presses=0;T.prets=0;T.duree=0
T.tour++}// Sac de Nœuds : le déroulé d'un niveau d'aventure (CONTRAT §6) : se préparer, les vagues, les calmes, les reprises, la fin. Les niveaux
// et leurs lieux sont au module 52, les Mites et les boss au 55.
//
// Trois règles tiennent tout. Le temps seul fait partir une vague, personne n'attend personne. La pelote est à tous, et une seule laine
// la remplit, même quand il y en a deux. Un niveau repris repart entier : rien de ce qu'on y avait raté ne pèse (Z2).
//
// s.av : niveau, etat ('prepare', 'vague', 'calme', 'gagne', 'perdu'), vague (0 à 2 : en cours, ou celle qui vient), t (pas restants de
//   cet état, négatif quand une vague traîne), depuis (pas écoulés), reprises (celles qui restent), hate, repris, file [{ g, porte, quand,
//   neuf }] (à naître ; pendant un calme, la vague qui vient, à dessiner sur les accrocs), pelotes, accrocs, laine, boss, lieu, dits (55),
//   gens (ceux qui sont là au début du niveau), force (de ses Mites), mal ({ 'espèce.accroc': laine mangée }), pire ({ g, porte, cote },
//   ce qui a fait perdre l'essai d'avant, null sinon), rendus (vrai : les essais viennent d'être rendus), lent (pas de ralenti restants),
//   du (menace que l'arrondi des points de vie doit encore à la Mite suivante, 55).
const AVE_FIN=90                           // pas : deux secondes et demie de lumière avant la suite, ou de silence avant la reprise
const AVE_SIGNES=['mite','bobineuse','cocon','reine','croque','pondeuse','coupefil']   // images sans ligne d'aide : une image item: en veut une (SPEC §83)
const AVE_TOUTES=1.35,AVE_DEFAIT=[2,3.2]   // fois la durée prévue : tout ce qui restait à naître sort ; puis ce qui est coincé s'use ; puis l'accroc se referme et tout s'use, pour qu'aucun niveau ne se bloque
const AVE_COINCE=108                       // pas sans bouger ni se battre : coincée
const AVE_RESTE=[4,100]                   // s de jeu : la partie se clôt ; aucun niveau ne commence qu'on ne pourrait finir
const AVE_SEUL=288                         // pas : seul, un second accroc ne s'ouvre qu'après le premier, on ne court pas partout
const AVE_BOUT=0.2                         // mailles du bout du fil : plus que le pas de la plus rapide, elle ne passe jamais au travers
const AVE_BANDE=0.4,AVE_NUEE=45         // la bande d'un boss sort en moins de la moitié du temps d'une vague ; pas entre deux Nuées
const AVE_SOIN=0.25                        // part de la pelote que les Vers recousent au plus, d'une vague à la suivante
const AVE_COMPTE=[0,2,4]
const AVE_RALENTI=2,AVE_LENT=7,AVE_PERDUE=3.2   // secondes vraies de ralenti au dernier coup, où un pas sur sept avance ; et avant la reprise, le temps de lire l'annonce (G8)
// La vague qui s'emballe se voit venir (J10) : une barre dans les quinze dernières secondes de montre, l'annonce, puis un éclat rouge sur chaque Mite.
const AVE_RAGE={avant:540,eclat:54}   // pas
const AVE_RAPPEL=72                        // pas : le trou qui a fait perdre se rappelle toutes les deux secondes de la préparation suivante
// Part du revenu d'énergie que chacun touche, selon l'effectif. NOTE 2026-12-28 : à quatre et plus, les places manquaient avant l'énergie,
// pleine huit fois sur dix : lâcher n'importe quoi ne coûtait rien, et huit personnes qui tapotaient tenaient presque tout.
const AVE_REVENU=[1,1,1,0.8,0.62,0.54,0.48,0.43,0.38]
const AVE_BOSS={goulue:'LA RAME',bobineuse:'LA BOBINEUSE',cocon:'LE CAISSON',reine:'LA MATRICE'}
const aveDure=(v)=>v.t+v.depuis
const avePasse=(v,etat,dure)=>{v.etat=etat;v.t=dure;v.depuis=0;v.hate=0}// ----- Bâtir un niveau -----
// Chacun part de la pelote, un fil chacun tant qu'il y en a, puis en file sur ces fils, encore chez soi : on se voit tous d'un coup.
function avePlaces(s,a){const v=s.av,n=nivGens(s,a),la=a.players.filter((p)=>!a.isOut(p))
for(const p of a.players){regFiche(s,a,p.id)
const moi=Math.max(0,la.indexOf(p)),q=s.pl[p.id],maison=v.pelotes[moi%v.pelotes.length],sorties=resSorties(s,maison),i=Math.floor(moi/v.pelotes.length),o=sorties[i%sorties.length]
const rangs=Math.ceil(n/v.pelotes.length/sorties.length),rang=Math.floor(i/sorties.length),u=r2(Math.min(SKIN.teint,long(s,o.f)/4)*(rang+1)/(rangs+0.2))
Object.assign(q,{chez:maison,n:maison,f:o.f,u:o.sens>0?u:r2(long(s,o.f)-u),sens:o.sens,vers:o.sens,fil:o.f,energie:ENERGIE.depart[3],porte:v.niveau>=AV.ouvre.ourson?'ourson':'souris'})
if(a.isOut(p))Object.assign(q,{enJeu:false,sorti:true,energie:0})
s.ia[p.id]=iaFiche(p.id)}}function aveNiveau(s,a,n){const v=s.av// Qui est parti n'attire plus de Mites : tout le niveau se compte sur ceux qui sont là quand il commence, jamais en cours de route.
Object.assign(v,{niveau:n,vague:0,file:[],boss:null,repris:false,recousu:0,soins:0,mal:{},pire:null,lent:0,du:0,gens:Math.max(1,a.players.filter((p)=>!a.isOut(p)).length)})
v.force=nivForce(n,v.gens,a.opt.difficulte)
avePasse(v,'prepare',AV.prepare)
Object.assign(s,{tr:[],mi:[],coups:[],boites:[],double:[],fx:[],phase:1,k:1})
nivCharge(s,a,n)
avePlaces(s,a)
v.file=aveFile(s,a)}// Dans init, en aventure (90-jeu.js) : le niveau demandé, entier, pour que l'aperçu et la première image aient de quoi se lire.
function aveOuvre(s,a){a.stageRecord(Math.max(0,...a.players.map((p)=>finLoin(a,p))))
a.goStage(a.opt.niveau)
s.av={reprises:AV.reprises,dits:''}
aveNiveau(s,a,a.opt.niveau)}function aveStage(s,a){if(!s.av)s.av={reprises:AV.reprises,dits:''}
aveNiveau(s,a,a.stage)
const N=NIVEAUX[a.stage]
a.stageInfo({title:N.nom,news:N.news,art:(AVE_SIGNES.includes(N.image)?'signe:':'item:')+N.image})}// ----- Ce qui sort -----
function aveFile(s,a){const v=s.av,n=nivGens(s,a),L=NIVEAUX[v.niveau].meca==='patron'?v.lieu:null,l=nivVague(v.niveau,v.vague,nivFois(v.niveau,n,a.opt.difficulte),!v.repris)
const file=l.map((q)=>({g:L&&L.de===q.g?L.vers:q.g,porte:q.porte,quand:q.quand+(n===1?q.porte*AVE_SEUL:0),neuf:!!q.neuf}))
return file.sort((x,y)=>x.quand-y.quand||x.porte-y.porte)}// Ce qu'un boss appelle à la moitié de sa vie : une part de la vague d'avant, à la file, par les accrocs qu'on connaît.
function aveBande(s,a,part){const v=s.av
for(const q of nivVague(v.niveau,1,nivFois(v.niveau,nivGens(s,a),a.opt.difficulte)*part,false))v.file.push({g:q.g,porte:q.porte,quand:v.depuis+Math.round(PAS_S+q.quand*AVE_BANDE),neuf:false})
v.file.sort((x,y)=>x.quand-y.quand||x.porte-y.porte)}// L'accroc par où sort vraiment celle qui devait sortir par `porte` : bouché, il l'envoie au suivant.
function avePorte(v,porte){for(let i=0;i<v.accrocs.length;i++){const k=(porte+i)%v.accrocs.length;if(!v.accrocs[k].bouche)return k}return porte}// Une file ne naît pas en tas : il faut que la précédente ait dégagé l'accroc. Une Nuée passe au-dessus.
const aveBouchon=(s,g,n)=>g!=='N'&&s.mi.some((m)=>!mitVole(m)&&nivPres(s,m,n)<MIT.file&&departDe(s,m.f,m.sens)===n)
function aveNaissances(s,a){const v=s.av,portes=[]// Plus une Mite dehors : la suivante n'attend pas son heure. Bien défendre raccourcit le niveau, au lieu de regarder un tissu vide.
if(!s.mi.length&&v.file.length&&v.file[0].quand>v.depuis+PAS_S){const d=v.file[0].quand-v.depuis-PAS_S;for(const q of v.file)q.quand-=d}for(let i=0;i<v.file.length&&s.mi.length<AV.ecran;i++){const q=v.file[i]
if(q.quand>v.depuis)return
const porte=avePorte(v,q.porte),gros=MITES[q.g].boss// Une à la fois par accroc : les autres attendent leur tour, comptées dessus. Les Nuées ont leur rang, au-dessus : retenues derrière
// une file bouchée, elles sortaient ensuite neuf d'un coup.
const rang=q.g==='N'?'N'+porte:porte
if(portes.includes(rang)||(q.g==='N'?v.depuis-v.nuee<AVE_NUEE:!gros&&aveBouchon(s,q.g,v.accrocs[porte].n))){portes.push(rang);continue}portes.push(rang)
if(q.g==='N')v.nuee=v.depuis
v.file.splice(i,1)
i--
mitNe(s,a,q.g,porte)
if(s.mi.length===1&&!gros)son(s,a,'mite')}}// ----- Le temps d'un niveau -----
const aveBoss=(v)=>NIVEAUX[v.niveau].boss&&v.vague===2
function aveVague(s,a){const v=s.av,boss=aveBoss(v)
v.boss=boss?NIVEAUX[v.niveau].boss:null
v.nuee=-AVE_NUEE
v.soins=0
v.file=aveFile(s,a)
avePasse(v,'vague',nivDure(v.niveau,v.vague))
a.announce(boss?AVE_BOSS[NIVEAUX[v.niveau].boss]:v.vague===2?'DERNIÈRE VAGUE':'LES PARASITES','white')
son(s,a,boss?'folie':'phase')}// La boîte du niveau : le nœud libre le plus loin des accrocs, sinon un des nôtres. Toujours le même calcul, donc une place qui s'apprend.
function aveBoite(s,a){const v=s.av,d=nivLoin(s.res.fils,s.pts.length,v.accrocs.map((c)=>c.n),()=>true)
let bon=-1,note=-1
s.pts.forEach((p,n)=>{if(s.res.pts[n][2]!==1||p.de===MITE)return
const x=d[n]+(p.de===PERSONNE?1000:0)
if(x>note){note=x;bon=n}})
if(bon>=0&&gesAnnonce(s,a,bon))son(s,a,'boite')}function aveCalme(s,a){const v=s.av
v.vague++
avePasse(v,'calme',AV.calme)
if(NIVEAUX[v.niveau].meca==='patron'&&v.vague===2)nivApprend(s)
v.file=aveFile(s,a)
if(v.vague===1)aveBoite(s,a)
son(s,a,'sauf')}function aveGagne(s,a){const v=s.av
avePasse(v,'gagne',AVE_FIN)
v.file=[]
nivRecoud(s)
for(const n of v.pelotes)fx(s,'sauvee',...resPt(s,n),EQUIPE)
a.announce('NIVEAU TENU','white')
son(s,a,'sauf')}function avePerdu(s,a){const v=s.av
avePasse(v,'perdu',sec(a,AVE_PERDUE))
v.pire=avePire(s)
v.lent=sec(a,AVE_RALENTI)
v.file=[];s.mi=[];s.coups=[]
for(const n of v.pelotes)fx(s,'deroule',...resPt(s,n),EQUIPE)
son(s,a,'deroule')
a.shake(0.4)
a.announce('PILE PERDUE','white')
if(!v.pire)return
const M=MITES[v.pire.g]
for(const p of a.players)if(!a.isOut(p))a.tell(p,v.pire.cote?'Vidée par '+v.pire.cote:'Elle a tout vidé',{art:M.art})}// Qui a le plus mangé, et par quel trou : une image et un côté, sinon on recommence sans savoir quoi changer. Un seul trou n'a pas de côté.
function avePire(s){const v=s.av
let bon=null,plus=0
for(const k in v.mal)if(v.mal[k]>plus){plus=v.mal[k];bon=k}if(!bon)return null
const[g,porte]=bon.split('.'),c=v.accrocs[+porte]
if(!c||v.accrocs.length<2)return{g,porte:+porte,cote:''}
const[x,y]=resPt(s,c.n),l=v.accrocs.map((o)=>resPt(s,o.n)),large=Math.max(...l.map((q)=>q[0]))-Math.min(...l.map((q)=>q[0])),mx=l.reduce((t,q)=>t+q[0],0)/l.length,my=l.reduce((t,q)=>t+q[1],0)/l.length
return{g,porte:+porte,cote:large>24&&Math.abs(x-mx)>8?(x<mx?'la gauche':'la droite'):y<my?'en haut':'en bas'}}function aveMord(s,m,n){const k=m.g+'.'+m.porte;s.av.mal=s.av.mal||{};s.av.mal[k]=(s.av.mal[k]||0)+n}
/*
	* Le dernier coup se voit (D-471) : au boss abattu et à la pelote perdue, le monde n'avance qu'un pas sur sept, effets compris. Vrai : jeuUpdate saute
	* ce pas. Le compte de l'état descend quand même, la suite n'attend donc pas plus longtemps.
	*/
function aveFige(s){const v=s.av
if(!v||!v.lent||s.done||s.scene>0)return false
v.lent--
if(v.lent%AVE_LENT===0)return false
if(v.etat==='perdu'&&v.t>1){v.t--;v.depuis++}return true}function aveApres(s,a){const v=s.av,court=a.timeLeft<AVE_RESTE[1]
if(v.etat==='gagne'){if(a.stage>=a.stages){closeGroup(s,a,true);return}if(court){closeGroup(s,a,false);return}// Un boss battu rend les essais : vingt-quatre niveaux sur les mêmes punissaient, au dernier chapitre, une faute du premier.
v.rendus=!!NIVEAUX[v.niveau].boss&&v.reprises<AV.reprises
if(v.rendus)v.reprises=AV.reprises
a.nextStage()
return}// Les essais sont à toute l'équipe, jusqu'au prochain boss : le dernier perdu, on s'arrête sur le niveau atteint.
if(v.reprises<=1||court){v.reprises=0;closeGroup(s,a,false);return}const pire=v.pire
v.reprises--
aveNiveau(s,a,v.niveau)
v.repris=true
v.pire=pire
v.t=AV.reprepare                         // on connaît déjà le tissu : moins d'attente avant la revanche
v.file=aveFile(s,a)}// Un Ver qui recoud une des pelotes recoud la laine de toutes : un point pour deux, et un quart de pelote par vague au plus.
// NOTE 2026-12-28 : à un pour un et sans borne, les Vers rendaient tout ce que les Mites avaient mangé, et rien ne pressait plus.
function aveLaine(s){const v=s.av,haut=Math.max(...v.pelotes.map((n)=>s.pts[n].laine)),plus=haut-v.laine
if(plus>0){v.recousu=(v.recousu||0)+plus;const n=Math.min(Math.floor(v.recousu/2),Math.max(0,Math.ceil(s.pts[v.pelotes[0]].max*AVE_SOIN)-v.soins));v.laine+=n;v.soins+=n;v.recousu%=2}else v.laine=haut
for(const n of v.pelotes)s.pts[n].laine=v.laine}// Une vague qui s'éternise se hâte et frappe de plus en plus fort (v.hate : 2 fois au début, 16 fois au double de sa durée) : elle casse
// ce qui la bloque, ou ce qui la bloque gagne vraiment. Seule une Mite coincée, que personne n'atteint, s'use toute seule.
// NOTE 2026-12-28 (T43) : toutes s'usaient dès 1,8 fois la durée. Quatre joueurs qui tapaient A sans bouger n'avaient qu'à l'attendre.
const aveRage=(v)=>Math.round(aveDure(v)*AV.retard)-v.depuis      // pas avant que la vague s'emballe
function aveTraine(s,a){const v=s.av,dure=aveDure(v),avant=v.hate
v.hate=v.depuis>dure*AV.retard?Math.round(AV.rage*(v.depuis/dure)**3):0
if(v.hate&&!avant){a.announce('EMBALLEMENT','red');son(s,a,'mite')}if(v.hate&&v.depuis%AVE_RAGE.eclat===0)for(const m of s.mi)if(mitVie(m)>0&&!trpHors(m))fx(s,'choc',...resXY(s,m.f,m.u),MITE)// NOTE 2026-12-28 : l'accroc se refermait sur les dernières ; il suffisait de tenir sur place en attendant, la fin de vague était offerte.
if(v.depuis>dure*AVE_TOUTES)for(const q of v.file)q.quand=Math.min(q.quand,v.depuis)
if(v.depuis<=dure*AVE_DEFAIT[0]||v.depuis%PAS_S)return
const tard=v.depuis>dure*AVE_DEFAIT[1],lutte=s.mi.some((m)=>m.cible[0]==='t')
if(tard&&!aveBoss(v))v.file=[]
for(const m of s.mi)if(tard||(!lutte&&m.fixe>=AVE_COINCE))blesse(s,'m'+m.n,Math.max(1,Math.ceil(m.max/12)),PERSONNE,'mite')}
/*
	* Au bout de la route, accroc ou pelote (sauf quand il y en a deux : on passe de l'une à l'autre), une troupe sans personne à battre rentre, et son énergie est perdue. Sans cela elle tournait
	* sans fin : la place restait prise, et des appuis au hasard finissaient par border tout le tissu. Lâcher trop tôt coûte donc.
	*/
function aveRentre(s,a){const v=s.av
for(const t of s.tr){const n=boutDe(s,t.f,t.sens),occupee=t.cible||t.leve||t.repos>0||t.tombe||t.eveil>0||trpRecoud(s,a,t)
t.seul=occupee?0:(t.seul||0)+1// Sur un tissu en anneau, elle ne passe ni par l'accroc ni par la pelote : vingt-cinq secondes sans adversaire, et elle rentre au nœud suivant.
// Arrêtée pour de bon, au bord d'un pont ou devant un accroc imprenable, elle rentre d'où elle est.
if(occupee||(reste(s,t)>AVE_BOUT&&t.seul<=AV.seul*1.4)||!(t.seul>AV.seul||(v.pelotes.length<2&&v.pelotes.includes(n))||(v.accrocs.some((c)=>c.n===n)&&s.pts[n].de!==MITE)))continue
t.rentre=true
fx(s,'recoud',...resXY(s,t.f,t.u),t.de)
if(v.dits.includes('r'+t.de+' '))continue
v.dits+='r'+t.de+' '
a.tell(a.players[t.de],'Au bout : perdue')}if(s.tr.some((t)=>t.rentre))s.tr=s.tr.filter((t)=>!t.rentre)}// Le boss tombé, sa suite n'a plus rien à faire là : on fête sa chute, on ne court pas après une dernière petite.
function aveSuite(s){const v=s.av
if(!aveBoss(v)||v.file.some((q)=>MITES[q.g].boss)||s.mi.some((m)=>mitGros(m)&&mitVie(m)>0))return
v.file=[]
for(const m of s.mi)blesse(s,'m'+m.n,999,PERSONNE,'chute')}function aveRevenu(s,a){const n=nivGens(s,a)
if(AVE_REVENU[n]===1)return
for(const p of a.players){const q=s.pl[p.id]
if(!q.sorti&&q.energie<ENERGIE.max)q.energie=Math.max(0,q.energie-(1-AVE_REVENU[n])*(1+AV.bonus[Math.min(AV.bonus.length-1,regTenus(s,a,p.id))])/ENERGIE.periode)}}function avePas(s,a){const v=s.av
if(s.done)return
aveRevenu(s,a)// D-453 : plus aucun humain dans l'équipe, personne ne regarde des IA garder une pelote.
if(a.timeLeft<AVE_RESTE[0]||a.onlyBots()){closeGroup(s,a,false);return}if(v.etat!=='gagne'&&v.etat!=='perdu'){aveLaine(s)
if(v.laine<=0){avePerdu(s,a);return}}if(v.etat==='prepare'){if(v.depuis===0){a.announce(v.repris?(v.reprises>1?'RESTE '+v.reprises+' ESSAIS':'DERNIER ESSAI'):v.rendus?AV.reprises+' ESSAIS':'PRÉPAREZ-VOUS','white')
v.rendus=false}if(v.pire&&v.accrocs[v.pire.porte]&&v.depuis%AVE_RAPPEL===PAS_S){fx(s,'choc',...resPt(s,v.accrocs[v.pire.porte].n),MITE);son(s,a,'mite')}}aveRentre(s,a)
gesBoites(s,a)                            // elle ne fait ici que mûrir la boîte annoncée : aucune tournée en aventure
v.t--
v.depuis++
if(v.etat==='prepare'||v.etat==='calme'){a.clock(Math.max(0,v.t)/60)
if(v.t<=3*PAS_S&&v.t>0&&v.t%PAS_S===0)son(s,a,'compte',{step:AVE_COMPTE[3-v.t/PAS_S]})
if(v.t<=0)aveVague(s,a)
return}if(v.etat!=='vague'){if(v.t<=0)aveApres(s,a);return}aveNaissances(s,a)
aveTraine(s,a)
aveSuite(s)
if(v.file.length||s.mi.length)return
if(v.vague<2)aveCalme(s,a)
else aveGagne(s,a)}// Sac de Nœuds : les 24 niveaux de l'aventure et ce que chaque lieu change (CONTRAT §6, conception/modes.md §9 à §13).
// Tout est écrit d'avance, rien n'est tiré : un même niveau revient identique, qu'on y arrive, qu'on y parte ou qu'on le reprenne (Z2).
//
// s.av.lieu, selon NIVEAUX[n].meca (null sinon) :
//   'dents'   { fils: [f, f], coupe: rang du fil ouvert, t: pas avant l'échange }
//   'pente'   { fils: [f…], bas: [sens de la descente…] }
//   'poche'   { poches: [[x, y, rayon]…] }
//   'navette' { de: point, a: point, t: pas avant le départ, vol: pas de vol restants, g: bête emportée ou '' }
//   'trame'   { seul: [pas sans visite, par point] }
//   'patron'  { de: lettre de l'espèce retirée ou '', vers: celle qui la remplace }
// Un nœud ou un fil mangé par la Reine (nivDefait) reste dans le réseau : ses fils deviennent des ponts ouverts pour de bon, que tout le
// monde sait déjà lire.
//   'accrocs' {} : tout est dans s.av.accrocs, [{ n, pv, bouche }], bouche : pas avant de se rouvrir, -1 pour toujours, 0 ouvert.
// Une espèce s'écrit par sa lettre, celle de MITES (55), un boss par son nom ; menace et proie se lisent là-bas.
const NIV_PART=[0.24,0.33,0.43],NIV_PART_BOSS=[0.42,0.58],NIV_TEMPS=[0.27,0.33,0.4]   // part de menace, puis de durée, par vague
const NIV_ACCROC={8:{pv:12,dure:720},20:{pv:16,dure:-1}}   // laine à ôter pour le boucher ; pas avant qu'il se rouvre
// En pas : période des dents et de la navette, prévenance d'une dent, vol de la navette, oubli d'un nœud ; pente : part de vitesse gagnée, puis perdue.
const NIV_LIEU={dents:540,navette:540,previens:72,vol:36,trame:900,pente:[0.5,0.3],elan:0.5,toujours:99999}
const NIV_PATRON={ourson:'OF',herisson:'XF',souris:'XO',belier:'FX',ver:'SD'}     // à menace égale : ce que notre troupe bat, contre ce qui lui résiste
/*
	* Difficulté (SPEC §33.9, Z64). La liste des vagues dit qui vient ; ces tables disent combien, et avec quelle force. NIV_BUT : la part de
	* ce qu'une équipe d'IA de niveau 3 tient au plus (NIV_TIENT, points de menace à 1, 2, 4 et 8 joueurs, tirés de parties jouées :
	* mesures/aventure-3.md). Une marche par niveau, une et demie en entrant dans un chapitre, deux pour son boss.
	* NOTE 2026-12-29 (T43) : relevés, le 4 seul (75 puis 92), le 19 à deux (145 puis 155) et le 13 à quatre (199 puis 240). Les IA de niveau 3 y
	* gardaient la moitié de la pile, et marteler A ou appuyer au hasard y suffisait (mesures/regles-7.md).
	* NOTE 2026-12-29 : le 12 à deux, 140 puis 115 : des IA de niveau 3 l'y tenaient une fois sur cinq, et les suivants à chaque fois.
	* NIV_NOMBRE : Mites d'un niveau, du premier au dernier, par effectif. On juge un niveau au nombre qui sort : il monte donc toujours, et
	* la force des Mites (nivForce) fait le reste, pour tomber juste sur le but.
	* NOTE 2026-12-28 : remplace une table « combien de fois la vague », où chaque niveau tombait au ras de ce que l'équipe tenait. Le septième
	* envoyait à huit moins de Mites que le premier, le dernier deux fois moins que l'avant-dernier.
	*/
const NIV_BUT=[0,0.3,0.327,0.353,0.38,0.407,0.46,0.5,0.527,0.553,0.58,0.607,0.66,0.7,0.727,0.753,0.78,0.807,0.86,0.88,0.894,0.908,0.922,0.936,0.955]
const NIV_NOMBRE={1:[14,30],2:[28,60],4:[44,88],8:[56,100]}
const NIV_FOULE={tranquille:0.7,vive:1,rude:1.1,terrible:1.2}       // ce que la Difficulté change au nombre ; le reste passe dans la force
const NIV_BOSS={6:0.6,12:0.6,18:0.6,24:0.4}   // part de Mites d'un niveau à boss, qui tient la place d'une vague : devant la Reine, au plus court chemin, moins encore
const NIV_TIENT={1:[0,47,50,53,92,71,63,100,79,70,84,63,50,64,79,41,52,52,71,82,65,41,100,51,43],2:[0,93,100,110,165,200,200,210,166,144,214,152,115,142,145,107,148,122,125,155,93,80,145,135,74],4:[0,154,164,174,260,330,220,175,275,360,260,225,155,240,240,182,212,210,151,200,183,187,205,210,107],8:[0,194,205,215,310,365,350,395,325,325,330,255,220,270,290,280,218,230,196,240,167,240,315,265,111],}
const NIV_NAIT=0.7,NIV_SEULE=216        // part de la durée où l'on naît ; pas d'avance de l'espèce découverte
// Un point : colonne (0 à 8) puis ligne (0 à 4). `-` un fil, `~` un pont. Une espèce : lettre, nombre à deux joueurs, `!` pour celle
// qu'on découvre. Les Grignotes ne s'écrivent pas : elles prennent la menace qui reste.
const NIV_LISTE=[['Premier fil','LÂCHE TES ÉCLAIREURS','souriceau','72','02','02-22-42-72',110,' /  / '],['Deux bouts','PRENDS LES NŒUDS','noeud','42','02 82','02-22-42-62-82 22-30-50-62',115,' /  / '],['La fourche',"LE BLINDÉ ENCAISSE",'ourson','72','02','02-22-30-60-72 22-34-64-72 30-42-34',120,' /  / '],['Le rotor','VISE LES VOLANTES','nuee','42','10 74','22-30-50-62-54-34-22 10-30 74-54 22-42-62',125,' / N3! / N9'],['Les rails','COUPE LE PONT','pont','72','00 04','00-20-40~60-72 04-24-44~64-72 20-22-24 40-42-44 42-72',130,'N2 / C1! N4 / C2 N7'],['Le dépôt','LA RAME','goulue','42','00','00-20-40~60-80-82-84-64~44-24-04-02-22-42-62-82 40-42-44',130,'N2 / C2 N1','','goulue'],['Le hangar','LE FOREUR OUVRE','belier','72','02','02-22-42-72 22-30-60-72 22-34-64-72',130,'N2 C1 / F1! N3 / F2 C1 N4'],['Deux trous','BOUCHE LE TROU','noeud','22','80 84','22-30-50-80 22-34-54-84 50-62-54 22-42-62',135,'C1 N3 / F2 N5 / F2 C2 N6','accrocs'],['Le gros nœud','CHASSE LES CRACHEUSES','cracheuse','42','02 82','20-40-60-62-64-44-24-22-20 40-42-44 02-22 82-62',135,'F1 N3 / S1! F1 C1 N4 / S3 F1 N6'],["L'alternance",'UN PONT SUR DEUX SE FERME','pont','02','82','02-10-30-50-70-82 02-14-34-54-74-82 30~34 50~54',140,'F2 N2 / S2 F2 N4 / S2 F3 C1 N5','dents'],['Les pylônes',"CASSE LA CAPSULE",'pondeuse','72','00 04','00-20-40-60-72 04-24-44-64-72 20-32-24 32-52-72 40-52-44',140,'F1 S2 N4 / O1! F1 C2 N6 / O1 F2 S3 N8'],['La bobine','LA BOBINEUSE','bobineuse','02','82','02-10-30-50-70-82 02-14-34-54-74-82 30-42-50 34-42-54',140,'F2 S1 N3 / O2 S2 F2 N3','','bobineuse'],['Les pentes','DESCENDRE VA PLUS VITE','ver','44','00 80','00-20-40-60-80 20-32-24-44 60-52-64-44 32-52',145,'F2 C1 N4 / F2 S3 N6 / O1 F2 S3 C2 N7','pente'],['La panne','RALLUME TES NŒUDS','poudreuse','12','72','12-20-40-60-72 12-24-44-64-72 12-32-52-72 40-32-44',145,'F2 S2 N2 / D1! O2 F2 N6 / D2 O2 F3 S1 N7'],['Deux piles','DEUX À GARDER','pelote','22 62','40 44','40-20-22 40-60-62 44-24-22 44-64-62 22-42-62 40-42-44',150,'F2 S2 C1 N2 / D2 O2 F2 S1 N4 / D2 O3 F3 S1 N6'],['La fumée','ILS PASSENT CACHÉS','mite','72','00 04','00-20-40-60-72 04-24-44-64-72 20-32-24 32-52-72',150,'F2 S2 N4 / D2 F2 S3 N6 / D2 O1 F2 S3 C2 N8','poche'],['Les lignes','ILS COUPENT TES FILS','coupefil','72','00 04','00-20-40-60-72 04-24-44-64-72 40~32~44 32~52-72 60-52-64',150,'F2 S3 N3 / X1! F3 S3 N6 / X3 F3 D1 S2 N8'],['Le coffre','LE CAISSON','cocon','12','82','12-20-40-42 12-24-44-42 40-60-62 44-64-62 42-62-82',150,'X1 F3 S2 N3 / X2 O2 F3 S2 D1 N4','','cocon'],['La navette','PRENDS LA NAVETTE','noeud','72','00 04','00-20-40-60-72 04-24-44-64-72 20-22-24 40-42-44',155,'X1 F3 S2 N2 / X2 O2 F3 D1 N4 / X3 O2 F4 S1 D1 N5','navette'],['Trois trous','BOUCHES-EN DEUX','noeud','42','00 80 84','00-20-22-42 80-60-62-42 84-64-62 20-40-60 22-24-44-64 40-42-44',155,'X1 F3 S1 C1 N2 / X2 O2 F4 S1 N1 / X3 O2 F4 S2 D1 N2','accrocs'],['La grille','REPASSE SUR TES NŒUDS','noeud','42','00 84','00-20-40-60-80-82-84 00-02-04-24-44-64-84 20-22-24 40-42-44 60-62-64 02-22-42-62-82',160,'X1 F3 S2 C1 N2 / X2 O2 F4 D1 N2 / X3 O2 F5 S2 D1 N2','trame'],['Ils apprennent','CHANGE DE TROUPE','mite','44','00 80','00-20-40-60-80 20-12-24-44 60-72-64-44 40-42-44 12-42-72',160,'X1 F4 S1 C1 N2 / X2 O2 F4 S1 D1 N4 / X3 O3 F5 S1 D1 N4','patron'],['Sac de nœuds',"TOUT S'EMMÊLE",'pont','42','02 82','02-10-30-50-70-82 02-14-34-54-74-82 10-22-14 70-62-74 22-42-62 50~42~34 22~30 62~54',165,'X2 F4 S1 N1 / X3 O2 F4 S1 D1 N1 / X4 O3 F5 S1 D1 N2','poche'],['Le réacteur','LA MATRICE','reine','42','02 82','00-20-40-60-80 04-24-44-64-84 20-22-24 60-62-64 40-42-44 02-22-42-62-82',165,'X2 F4 O1 S1 N2 / X3 O3 F4 S2 D1 N2','','reine'],]// L'index 0 ne sert pas : NIVEAUX[n] est le niveau n.
const NIVEAUX=[null].concat(NIV_LISTE.map(([nom,news,image,pelotes,accrocs,trace,duree,vagues,meca,boss])=>({nom,news,image,trace,duree,meca:meca||null,boss:boss||'',pelotes:pelotes.split(' '),accrocs:accrocs.split(' '),vagues:vagues.split('/').map((v)=>v.split(' ').filter(Boolean).map((e)=>({e:e[0],n:parseInt(e.slice(1)),neuf:e.endsWith('!')}))),})))// ----- Le réseau d'un niveau -----
// Tout droit, et seulement si le fil tourne d'un rien : à une fourche, une troupe va du côté des accrocs, jamais au hasard.
const NIV_DROIT=0.35                       // radians : en dessous, deux fils sont aussi droits l'un que l'autre
function nivReseau(n){const N=NIVEAUX[n],noms=N.pelotes.concat(N.accrocs),fils=[]
const point=(c)=>{if(!noms.includes(c))noms.push(c);return noms.indexOf(c)}
for(const c of N.trace.split(' '))for(let i=0;i<c.length-4;i+=3)fils.push([point(c.slice(i,i+2)),point(c.slice(i+3,i+5)),c[i+2]==='~'?1:0])
const np=N.pelotes.length,na=N.accrocs.length,trou=N.meca==='accrocs'?1:2      // qui se bouche se frappe ; les autres se traversent
const pts=noms.map((c,i)=>[24+34*parseInt(c[0]),44+29*parseInt(c[1]),i<np?0:i<np+na?trou:1,-1])
const longs=fils.map(([p,q,pont])=>[p,q,Math.round(Math.hypot(pts[p][0]-pts[q][0],pts[p][1]-pts[q][1])/8),pont,0,r2((pts[p][0]+pts[q][0])/2),r2((pts[p][1]+pts[q][1])/2)])
const autre=(f,p)=>(fils[f][0]===p?fils[f][1]:fils[f][0]),de=(p)=>autour(fils.length).filter((f)=>fils[f][0]===p||fils[f][1]===p)
const angle=(f,p)=>Math.atan2(pts[autre(f,p)][1]-pts[p][1],pts[autre(f,p)][0]-pts[p][0])
const ecart=(x,y)=>{const z=Math.abs(x-y)%(2*Math.PI);return z>Math.PI?2*Math.PI-z:z}
const loin=nivLoin(longs,pts.length,autour(na).map((i)=>np+i),()=>true)
const suite=fils.map((q,f)=>[q[1],q[0]].flatMap((p)=>{let bon=f,tourne=9,court=9999
for(const h of de(p)){if(h===f)continue
const e=ecart(angle(h,p),angle(f,p)+Math.PI),l=longs[h][2]+loin[autre(h,p)]
if(e<tourne-NIV_DROIT||(e<tourne+NIV_DROIT&&l<court)){bon=h;tourne=Math.min(tourne,e);court=l}}return[bon,bon===f?(fils[f][0]===p?1:-1):fils[bon][0]===p?1:-1]}))
return{pts,fils:longs,suite,fleche:resFleches(pts,longs)}}// Mailles de chaque point au plus proche des points `buts`, par les seuls fils que `passe` admet.
function nivLoin(fils,n,buts,passe){const d=new Array(n).fill(9999)
for(const p of buts)d[p]=0
for(let i=0,bouge=true;bouge&&i<n;i++){bouge=false
fils.forEach((q,f)=>{if(!passe(f))return
if(d[q[1]]+q[2]<d[q[0]]){d[q[0]]=d[q[1]]+q[2];bouge=true}if(d[q[0]]+q[2]<d[q[1]]){d[q[1]]=d[q[0]]+q[2];bouge=true}})}return d}// Le point d'un niveau, par son nom de la liste, et le fil entre deux d'entre eux.
// Un point se retrouve à sa place d'écran : la même transformation que le réseau (resCadre), au même arrondi.
const nivPoint=(s,c)=>{const Z=s.res.cadre||{l:1},x=resVersX(Z,24+34*parseInt(c[0])),y=resVersY(Z,44+29*parseInt(c[1]))
return s.res.pts.findIndex((p)=>p[0]===x&&p[1]===y)}
const nivFil=(s,c,d)=>{const p=nivPoint(s,c),q=nivPoint(s,d);return s.res.fils.findIndex((x)=>(x[0]===p&&x[1]===q)||(x[0]===q&&x[1]===p))}// Deux pelotes à garder, deux fois la laine : elles se vident ensemble, et l'on ne peut pas être aux deux.
const nivLaine=(n,joueurs)=>Math.round(AV.points[joueurs]*AV.laine*NIVEAUX[n].pelotes.length)
function nivCharge(s,a,n){const N=NIVEAUX[n],v=s.av,np=N.pelotes.length
resPose(s,nivReseau(n),AV.ecart)
resCadre(s,a)
s.res.cle='aventure'
v.pelotes=autour(np).slice()
v.laine=nivLaine(n,nivGens(s,a))
v.accrocs=N.accrocs.map((c,i)=>({n:np+i,pv:N.meca==='accrocs'?NIV_ACCROC[n].pv:0,bouche:0}))
s.pts.forEach((p,i)=>{const sorte=s.res.pts[i][2],pelote=i<np
Object.assign(p,{de:pelote?EQUIPE:PERSONNE,laine:pelote?v.laine:sorte===1?NOEUDS.normaux:0,max:pelote?v.laine:NOEUD.plein,petit:0,paquet:sorte===1?1:0})})
if(N.meca==='accrocs')for(const c of v.accrocs)nivTrou(s,c)
v.lieu=nivLieu(s,n)}// ----- Ce que le lieu change -----
function nivLieu(s,n){const N=NIVEAUX[n]
if(N.meca==='dents')return{fils:[nivFil(s,'30','34'),nivFil(s,'50','54')],coupe:0,t:NIV_LIEU.dents}
if(N.meca==='pente'){const fils=[nivFil(s,'20','32'),nivFil(s,'24','32'),nivFil(s,'60','52'),nivFil(s,'64','52')]
return{fils,bas:fils.map((f)=>(s.res.pts[s.res.fils[f][1]][1]>s.res.pts[s.res.fils[f][0]][1]?1:-1))}}// La poche ne couvre jamais une pelote : ce qu'on garde se voit toujours.
if(N.meca==='poche')return{poches:n===16?[[160,102,42]]:[[92,102,26],[228,102,26]]}
if(N.meca==='navette')return{de:nivPoint(s,'22'),a:nivPoint(s,'42'),t:NIV_LIEU.navette,vol:0,g:''}
if(N.meca==='trame')return{seul:s.res.pts.map(()=>0)}
if(N.meca==='patron')return{de:'',vers:''}
return N.meca?{}:null}// Un accroc à boucher est un nœud des Mites : nos troupes le frappent comme n'importe quel nœud, il ne tire pas.
function nivTrou(s,c){const niv=NIV_ACCROC[s.av.niveau]
Object.assign(s.pts[c.n],{de:MITE,laine:niv.pv,max:niv.pv,paquet:0,ote:[],abri:0})
c.pv=niv.pv
c.bouche=0}
/*
	* Bouché, l'accroc devient un nœud à qui l'a pris, le temps qu'il tienne. Le dernier ouvert ne se bouche pas : toute la vague sort par
	* lui, on le sait d'avance.
	*/
function nivAccrocs(s,a){const v=s.av,dure=NIV_ACCROC[v.niveau].dure
for(const c of v.accrocs){const p=s.pts[c.n],[x,y]=resPt(s,c.n)
if(!c.bouche&&p.de!==MITE){if(v.accrocs.some((o)=>o!==c&&!o.bouche)){c.bouche=dure
c.pv=0
fx(s,'recoud',x,y,p.de)
son(s,a,'recoud')}else nivTrou(s,c)}else if(c.bouche>0&&--c.bouche===0){nivTrou(s,c)
fx(s,'coupe',x,y,MITE)
son(s,a,'mite')}if(c.bouche)continue
p.t=NOEUD.cadence                      // jamais l'heure de tirer
p.vise=''
if(!v.accrocs.some((o)=>o!==c&&!o.bouche))p.abri=2
c.pv=p.laine}}// Un pont toujours ouvert sur les deux. L'ouvert se recousra à l'heure dite ; l'autre tremble deux secondes avant de céder.
function nivDents(s,a){const v=s.av.lieu,ouvert=pontDe(s,v.fils[v.coupe]),ferme=pontDe(s,v.fils[1-v.coupe]),prevenu=Math.max(NIV_LIEU.previens,signe(a,PONT.annonce))
v.t--
if(v.t<=0){if(ferme.etat!==2)nivCede(s,a,ferme)
ouvert.etat=3
ouvert.par=PERSONNE
v.coupe=1-v.coupe
v.t=NIV_LIEU.dents
ouvert.t=v.t
fx(s,'recoud',...resXY(s,ouvert.f,long(s,ouvert.f)/2),PERSONNE)
son(s,a,'recoud')
return}if(ouvert.etat!==2)nivCede(s,a,ouvert)
ouvert.t=v.t+1// Solide tant qu'elle ne tremble pas : personne ne coupe une dent, la fermeture seule décide.
if(v.t===prevenu)son(s,a,'menace')
if(v.t<=prevenu){ferme.etat=1;ferme.t=v.t+1}else{ferme.etat=3;ferme.t=v.t+1}}function nivCede(s,a,p){const l=long(s,p.f)
p.etat=2
p.par=PERSONNE
p.t=NIV_LIEU.dents
trpTombe(s,a,p.f,l*PONT.de,l*PONT.a,PERSONNE)
fx(s,'coupe',...resXY(s,p.f,l/2),PERSONNE)
son(s,a,'coupe')}const nivR=(v)=>Math.round(v*1000)/1000                      // à deux décimales, un pas en pente disparaîtrait dans l'arrondi
// Ce qui descend gagne la moitié de sa vitesse, ce qui monte en perd un tiers : troupes et Mites, sans distinction.
function nivPente(s,a){const v=s.av.lieu,e=s.res.e
for(const[l,vite]of[[s.tr,(t)=>trpVite(s,a,t)],[s.mi,(m)=>MITES[m.g].vit]])for(const t of l){const i=v.fils.indexOf(t.f),marche=t.fixe===0&&!t.leve&&!t.tombe&&!t.cible&&!t.dos&&!(t.eveil>0)&&(t.de!==MITE||t.etat==='marche'||mitVole(t))
if(i<0||!marche)continue
const bas=t.sens===v.bas[i],d=(bas?NIV_LIEU.pente[0]:-NIV_LIEU.pente[1])*vite(t)/PAS_S,r=reste(s,t),pres=e+(bas?d:NIV_LIEU.elan)// Jamais sur les talons de celui de devant, ni au-delà du bout du fil. En montée, on ne recule pas devant ce qu'on va toucher : sans
// cela, chaque pas repris annulerait le dernier dixième de maille, et deux ennemis se regarderaient sans fin.
if((bas?r<d+0.1:r<pres||long(s,t.f)-r<0.2)||s.tr.concat(s.mi).some((o)=>o!==t&&o.f===t.f&&(o.u-t.u)*t.sens>0&&(o.u-t.u)*t.sens<pres))continue
t.u=nivR(t.u+t.sens*d)}}// Mailles d'une bête à un point au bout de son fil ; 9999 ailleurs.
const nivPres=(s,t,n)=>{const q=s.res.fils[t.f];return q[0]===n?t.u:q[1]===n?q[2]-t.u:9999}
/*
	* Toutes les quinze secondes, la navette file d'un nœud à l'autre avec la bête la plus proche du départ, à nous ou à elles. Celle-ci
	* ne se bat ni ne se frappe en vol, puis reprend sa route : les nôtres vers un accroc, une Mite vers la pelote.
	*/
function nivNavette(s,a){const v=s.av.lieu
if(v.vol>0&&--v.vol===0)v.g=''
if(v.t===NIV_LIEU.previens)son(s,a,'compte',{step:4})
if(--v.t>0)return
v.t=NIV_LIEU.navette
v.vol=NIV_LIEU.vol
let qui=null,court=s.res.e+0.01
for(const t of s.tr.concat(s.mi)){const d=nivPres(s,t,v.de)
if(d<court&&!t.tombe&&!(t.eveil>0)&&(t.de!==MITE||(MITES[t.g].vit>0&&!mitVole(t)&&!mitGros(t)))){court=d;qui=t}}if(!qui)return
const vers=nivLoin(s.res.fils,s.pts.length,qui.de===MITE?s.av.pelotes:s.av.accrocs.map((c)=>c.n),()=>true)
const o=resSorties(s,v.a).sort((x,y)=>long(s,x.f)+vers[boutDe(s,x.f,x.sens)]-long(s,y.f)-vers[boutDe(s,y.f,y.sens)]||x.f-y.f)[0]
Object.assign(qui,{f:o.f,sens:o.sens,u:o.sens>0?0:long(s,o.f),tombe:NIV_LIEU.vol,cible:'',leve:0,fixe:0})
v.g=qui.g
son(s,a,'vif')}// Un nœud que rien ne visite se desserre : il faut y repasser, soi-même ou par une troupe.
function nivTrame(s,a){const l=s.av.lieu.seul
s.pts.forEach((p,n)=>{if(s.res.pts[n][2]!==1||p.de<0){l[n]=0;return}const vu=s.pl.some((q)=>q.f<0&&q.n===n)||s.tr.some((t)=>nivPres(s,t,n)<=s.res.e)
l[n]=vu?0:l[n]+1
if(l[n]<NIV_LIEU.trame)return
l[n]=0
regPrend(s,a,n,PERSONNE)})}// Avant la dernière vague du Patron, les Mites changent une espèce contre une autre, à menace égale : celle qui résiste à la troupe
// que nous avons le plus lâchée. Dessiné sur les accrocs pendant le calme, on a donc le temps de changer d'habitude.
function nivApprend(s){const v=s.av.lieu,n=(g)=>s.pl.reduce((t,q)=>t+q.laches[g]*prixDe(g),0),g=RONDE.reduce((m,x)=>(n(x)>n(m)?x:m))
v.de=NIV_PATRON[g][0]
v.vers=NIV_PATRON[g][1]}// Un nœud et ses fils mangés pour de bon : tout ce qui était dessus tombe, plus rien n'y passe jusqu'à nivRecoud.
function nivDefait(s,a,n){s.pts[n].de=PERSONNE
s.pts[n].laine=0
s.res.pts[n]=[s.res.pts[n][0],s.res.pts[n][1],2,-1]
s.res.fils.forEach((q,f)=>{if(q[0]!==n&&q[1]!==n)return
let p=pontDe(s,f)
if(!p){p={f,etat:0,t:0,par:PERSONNE};s.ponts.push(p)}q[3]=1
if(p.etat!==2)trpTombe(s,a,f,0,q[2],PERSONNE)
Object.assign(p,{etat:2,t:NIV_LIEU.toujours,par:PERSONNE})})}const nivMange=(s,f)=>{const p=pontDe(s,f);return!!p&&p.etat===2&&p.t>NIV_LIEU.dents+1}// La Reine battue, tout le réseau se recoud d'un coup.
function nivRecoud(s){for(const p of s.ponts)if(nivMange(s,p.f))Object.assign(p,{etat:0,t:0})}const NIV_PAS={accrocs:nivAccrocs,dents:nivDents,pente:nivPente,navette:nivNavette,trame:nivTrame}
function nivPas(s,a){const pas=NIV_PAS[NIVEAUX[s.av.niveau].meca]
for(const p of s.ponts)if(p.t>NIV_LIEU.dents+1)p.t=NIV_LIEU.toujours
if(pas&&s.av.etat!=='gagne'&&s.av.etat!=='perdu')pas(s,a)}// ----- Ce qui sort -----
// Ceux qui sont là : une place quittée n'attire plus de Mites. Fixé au début du niveau (aveNiveau) ; hors d'un niveau, tous.
const nivGens=(s,a)=>(s.av&&s.av.gens)||a.players.length// Les effectifs mesurés sont 1, 2, 4 et 8 : entre deux, la droite.
const nivEntre=(T,joueurs,lis)=>{const bas=joueurs<2?1:joueurs<4?2:joueurs<8?4:8,w=(joueurs-bas)/bas
return w>0?lis(T[bas])*(1-w)+lis(T[2*bas])*w:lis(T[bas])}
const nivMenace=(n)=>{const N=NIVEAUX[n];return(0.3+0.03*(n-1)+0.02*Math.floor(n/6))*0.8*N.duree-(N.boss?MITES[N.boss].menace:0)}// La vague écrite : ses espèces, et les Grignotes qui prennent la menace restante. n : combien de Mites en tout.
function nivEcrite(n,v){const N=NIVEAUX[n],m=(N.boss?NIV_PART_BOSS:NIV_PART)[v]*nivMenace(n),G=Math.max(0,Math.round(m-N.vagues[v].reduce((t,q)=>t+q.n*MITES[q.e].menace,0)))
return{G,n:G+N.vagues[v].reduce((t,q)=>t+q.n,0)}}// Combien de fois la vague écrite pour que le niveau envoie son nombre. Devant un boss, la Difficulté passe toute dans la force : avec plus de
// petites Mites, il lui en restait moins, et l'Araignée avait 22 de vie en Facile contre 18 en Normale.
const nivFois=(n,joueurs,difficulte)=>{const N=NIVEAUX[n],total=nivEntre(NIV_NOMBRE,joueurs,([de,a])=>de+(a-de)*(n-1)/23)*(NIV_BOSS[n]||NIV_FOULE[difficulte])
return total/N.vagues.reduce((t,q,v)=>t+(N.boss&&v===2?0:nivEcrite(n,v).n),0)}// Pas prévus pour la vague v (0 à 2). NOTE 2026-12-28 : NIV_PRESSE est neuve. Sur toute la durée écrite, les Mites arrivaient une à une et
// n'importe quelle troupe les arrêtait : des touches au hasard tenaient autant que des IA. Serrées, il faut la bonne troupe, au bon endroit.
const NIV_PRESSE=0.55
const nivDure=(n,v)=>Math.round(NIVEAUX[n].duree*NIV_PRESSE*NIV_TEMPS[v]*PAS_S)
/*
	* La vague v (0 à 2) du niveau n, dans l'ordre où elle naît : [{ g, porte, quand }], quand en pas depuis son début. k : combien de fois
	* la vague écrite (nivFois). Les Grignotes complètent le nombre. `neuf` : l'espèce découverte sort seule, en tête ; sinon elle attend au
	* milieu des autres, comme à la reprise du même niveau.
	*/
function nivVague(n,v,k,neuf){const N=NIVEAUX[n],portes=N.accrocs.length,dure=nivDure(n,v)
if(N.boss&&v===2)return[{g:N.boss,porte:0,quand:PAS_S}]
const sorte=N.vagues[v].map((q)=>({e:q.e,neuf:q.neuf,n:Math.max(q.neuf?1:0,Math.floor(q.n*k+1e-9))}))// Le compte se tient d'une vague à l'autre : ce que l'arrondi ôte à l'une, la suivante l'envoie.
let avant=0
for(let i=0;i<v;i++)avant+=nivEcrite(n,i).n*k
const G=Math.max(0,Math.round(avant+nivEcrite(n,v).n*k)-Math.round(avant)-sorte.reduce((t,q)=>t+q.n,0))
const rares=[],tete=[]
for(let i=0;i<40;i++)for(const q of sorte)if(i<q.n)(neuf&&q.neuf&&i===0?tete:rares).push(q.e)
const devant=Math.ceil(G/2),file=new Array(devant).fill('G').concat(rares,new Array(G-devant).fill('G')),libre=tete.length?NIV_SEULE:0
const pas=(dure*NIV_NAIT-libre)/Math.max(1,file.length)// Chaque espèce se partage entre les accrocs : une file de Fourreaux d'un seul côté y durerait une partie entière.
const rang={}
file.forEach((g,i)=>{if(rang[g]===undefined)rang[g]=i})
const porte=(g)=>rang[g]++%portes
return tete.map((g)=>({g,porte:0,quand:1,neuf:true})).concat(file.map((g,i)=>({g,porte:porte(g),quand:1+libre+Math.round(i*pas)})))}
/*
	* Ce que pèse une espèce quand les points de vie sont multipliés par f : une Mite garde au moins un point, et l'étui d'une Carapace ne
	* grandit pas. Puis la force qui met le niveau sur son but, cherchée par moitiés : le poids monte toujours avec elle.
	*/
const nivPese=(g,f)=>{const M=MITES[g],etui=g==='F'?MIT.etui:0
return M.menace*(Math.max(1,M.pv*f)+etui)/(M.pv+etui)}
function nivPoids(n,joueurs,difficulte,f){const N=NIVEAUX[n],k=nivFois(n,joueurs,difficulte)
let m=N.boss?MITES[N.boss].menace*nivEntre({1:1,2:2,4:4,8:8},joueurs,(j)=>AV.force[j])*f:0
for(let v=0;v<(N.boss?2:3);v++)for(const q of nivVague(n,v,k,true))m+=nivPese(q.g,f)
return m}const nivBut=(n,joueurs,difficulte)=>NIV_BUT[n]*AV.difficulte[difficulte]*nivEntre(NIV_TIENT,joueurs,(l)=>l[n])
function nivForce(n,joueurs,difficulte){const but=nivBut(n,joueurs,difficulte)
let bas=0.1,haut=12
for(let i=0;i<24;i++){const f=(bas+haut)/2;if(nivPoids(n,joueurs,difficulte,f)<but)bas=f;else haut=f}return Math.round(bas*1000)/1000}// ----- L'aperçu (étape Terrain) -----
const NIV_LARGE=25,NIV_HAUT=15
const nivCase=(x,y)=>[borne(Math.floor(x/320*NIV_LARGE),0,NIV_LARGE-1),borne(Math.round((y-44)/116*12)+1,0,NIV_HAUT-1)]// Le vrai réseau du niveau choisi, sur une grille : f fil, u pont, n nœud, a accroc, p pelote.
function nivPlan(s,a){const n=borne(a.opt.niveau||1,1,24),r=nivReseau(n),N=NIVEAUX[n],np=N.pelotes.length,d=new Array(NIV_LARGE*NIV_HAUT).fill('.')
const met=(x,y,l)=>{const[c,q]=nivCase(x,y);d[q*NIV_LARGE+c]=l}
for(const q of r.fils)for(let i=0;i<=40;i++){const u=i/40,A=r.pts[q[0]],B=r.pts[q[1]]
met(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u,q[3]&&u>=PONT.de&&u<=PONT.a?'u':'f')}r.pts.forEach((p,i)=>met(p[0],p[1],i<np?'p':i<np+N.accrocs.length?'a':'n'))// Tout le monde part de la pelote : des cases voisines, une par joueur, pour qu'on compte bien tout le monde.
const starts=[]
a.players.forEach((j,i)=>{const[c,q]=nivCase(r.pts[i%np][0],r.pts[i%np][1]),rang=Math.floor(i/np),[dx,dy]=[[0,0],[1,1],[-1,1],[1,-1],[-1,-1],[0,2],[2,0],[-2,0]][rang]
starts.push([borne(c+dx,0,NIV_LARGE-1),borne(q+dy,0,NIV_HAUT-1)])})// D-317 : le tissu du chapitre, le même qu'en partie ; l'aperçu change de lieu avec le niveau.
return{cols:NIV_LARGE,rows:NIV_HAUT,plan:d.join(''),starts,tint:{'.':DES_CHAP[Math.floor((n-1)/6)].jean}}}// Sac de Nœuds : les huit Mites et les quatre boss (CONTRAT §4.7, §6 ; conception/modes.md §9, §10).
// Chacune pose une question ; sa réponse se voit une demi-seconde au moins avant le coup, une seconde pour un boss.
//
// Appelé par jeuPas après trpPas et points, avant applique : mitPas joue tout le monde, boss compris (mitBoss). Lu : s.av.pelotes,
// s.av.accrocs[porte].n, et mitHate(s), vrai quand la vague dure trop : tous pressent le pas, toute protection tombe.
// Une Mite est toujours sur un fil ({ f, u, sens }), même arrivée : son champ n est son numéro. Morte, elle reste à 0 PV jusqu'au
// pas suivant, où mitPas rend ce qu'elle laisse et la retire. Une vague est vaincue quand s.mi est vide.
// Pour les autres modules : mitVole(m), que seuls le Hérisson et les points atteignent ; mitGros(m), un boss ; MITES[g].proie, la
// troupe qui la frappe trois fois plus fort ; s.pts[n].poudre, pas pendant lesquels ce nœud ne tire plus.
// dit : la réponse, vingt signes au plus ; l'image `art`, jointe, dit de quelle Mite on parle. NOTE 2026-12-28 : sans elle, « Frappe-la de dos »
// arrivait sans sujet.
// vit en mailles par s ; coup : PV ôtés à une troupe ; repos en pas de coup à coup ; mange : points de la pelote, AV.laine chacun.
const MITES={G:{nom:'Rongeuse',pv:2,vit:1.6,coup:1,repos:40,menace:1,mange:1,proie:'ourson',art:'item:grignote',dit:'Envoie un Blindé'},N:{nom:'Volantes',pv:1,tetes:3,vit:3,coup:0,repos:40,menace:2,mange:2,proie:'herisson',art:'item:nuee',dit:'Envoie un Canon'},C:{nom:'Broyeuse',pv:6,vit:1.8,coup:2,repos:46,menace:3,mange:2,proie:'herisson',art:'signe:croque',dit:'Envoie un Canon'},F:{nom:'Carapace',pv:8,vit:1.2,coup:1,repos:54,menace:4,mange:3,proie:'belier',art:'item:fourreau',dit:'Envoie un Foreur'},S:{nom:'Cracheuse',pv:4,vit:1.6,coup:1,repos:72,menace:3,mange:2,proie:'souris',art:'item:cracheuse',dit:'Lâche les Éclaireurs'},O:{nom:'Porteuse',pv:8,vit:1.4,coup:1,repos:54,menace:4,mange:2,proie:'ourson',art:'signe:pondeuse',dit:'Envoie un Blindé'},D:{nom:'Brouilleuse',pv:5,vit:1.6,coup:1,repos:54,menace:3,mange:2,proie:'souris',art:'item:poudreuse',dit:'Va sur le nœud'},X:{nom:'Coupe-fil',pv:6,vit:2.2,coup:2,repos:40,menace:4,mange:2,proie:'souris',art:'signe:coupefil',dit:'Lâche les Éclaireurs'},// Le cocon d'une Pondeuse : posé, sans défense, compté comme une Mite de l'écran ; il éclôt ou on le crève.
K:{nom:'Capsule',pv:4,vit:0,coup:0,repos:40,menace:0,mange:0,proie:'ourson',oeuf:true,art:'signe:pondeuse',dit:''},goulue:{nom:'La Rame',pv:40,vit:1.15,coup:3,repos:54,menace:16,mange:2,proie:'',boss:true,art:'item:goulue',dit:'Coupe-lui le pont'},bobineuse:{nom:'La Bobineuse',pv:44,vit:1.1,coup:2,repos:54,menace:24,mange:2,proie:'',boss:true,art:'signe:bobineuse',dit:'Bobineuse : de dos'},cocon:{nom:'Le Caisson',pv:56,vit:1.1,coup:3,repos:54,menace:32,mange:2,proie:'',boss:true,art:'signe:cocon',dit:'Ôte ses 3 plaques'},reine:{nom:'La Matrice',pv:90,vit:1.3,coup:3,repos:54,menace:52,mange:2,proie:'',boss:true,art:'signe:reine',dit:'Frappe-la posée'},}
const MIT={naitre:20,file:1.3,mange:36,repue:54,reste:90,            // pas, sauf file : mailles entre deux qui attendent
etui:6,ouvre:3,tombe:1080,                                    // Fourreau : PV de l'étui, ce qu'en ôte un Bélier, pas où il tombe seul
croque:2,noeuds:2,                                              // Croque-nœud : laine par coup ; nœuds grisés avant d'aller à la pelote
crache:{loin:6,vise:36,repos:108,n:2,fois:5},          // au cinquième crachat elle repart : elle n'assiège pas sans fin
pond:{fois:3,eclot:360,petites:2,vise:30},poudre:{dure:216,vise:30},coupe:{signe:72,dure:288,fois:2},faux:0.3,                                                         // ce que garde un coup de troupe qui n'est pas la réponse
}// Seule la Grignote se bat avec n'importe quoi. NOTE 2026-12-28 : sans ce tiers (la moitié ne suffisait pas), des appuis au hasard tenaient presque tous les
// niveaux à quatre et à huit ; le choix de la troupe, qui est tout le mode, ne comptait pas.
const mitFaux=(m,n,cause)=>cause==='troupe'&&m.g!=='G'&&MITES[m.g].proie&&n<FOIS
const mitVole=(m)=>m.etat==='vol'
const mitGros=(m)=>!!MITES[m.g].boss
const mitVie=(m)=>m.pv.reduce((u,v)=>u+v,0)
const mitHate=(s)=>!!s.av.hate
const mitUne=(a)=>Math.max(36,sec(a,1))                        // une seconde pour tout coup de boss, à la montre et jamais moins qu'en jeu
const mitPas1=(s,m)=>MITES[m.g].vit/PAS_S*(mitHate(s)?AV.hate:m.demi?MITB.vif:1)// ----- Les routes -----
/*
	* Mailles de chaque point au plus proche des points `buts`. v : ce qu'on relève une fois par pas, un objet local, pour ne pas refaire
	* la même table par Mite. Un pont coupé ne change rien : le chemin cousu en rouge ne ment jamais, on attend au bord.
	*/
function mitLoin(s,v,buts){const cle=buts.join(' ')
if(v[cle])return v[cle]
const d=s.res.pts.map(()=>9999),F=s.res.fils
for(const n of buts)d[n]=0
for(let i=0,bouge=true;bouge&&i<d.length;i++){bouge=false
for(const q of F){if(d[q[1]]+q[2]<d[q[0]]){d[q[0]]=d[q[1]]+q[2];bouge=true}if(d[q[0]]+q[2]<d[q[1]]){d[q[1]]=d[q[0]]+q[2];bouge=true}}}v[cle]=d
return d}// Le fil à prendre au point p. Deux routes aussi courtes : une Mite sur deux, d'après `cote`.
function mitSortie(s,d,p,cote){let bon=[],court=9998
s.res.fils.forEach((q,f)=>{if(q[0]!==p&&q[1]!==p)return
const l=q[2]+d[q[0]===p?q[1]:q[0]]
if(l<court-0.01){court=l;bon=[]}if(l<court+0.01)bon.push({f,sens:q[0]===p?1:-1})})
return bon.length?bon[cote%bon.length]:null}// La route montrée d'un accroc à la pelote, fil après fil : le dessin et la marche lisent la même.
function mitRoute(s,p,cote){const d=mitLoin(s,{},s.av.pelotes),out=[]
for(let i=0;i<d.length&&d[p]>0;i++){const q=mitSortie(s,d,p,cote)
if(!q)break
out.push(q)
p=boutDe(s,q.f,q.sens)}return out}// Le nœud tenu le plus proche de la Mite, ou -1.
function mitNoeud(s,v,m){let bon=-1,court=9999
s.res.pts.forEach((p,n)=>{if(p[2]!==1||s.pts[n].de<0)return
const l=reste(s,m)+mitLoin(s,v,[n])[boutDe(s,m.f,m.sens)],c=long(s,m.f)-reste(s,m)+mitLoin(s,v,[n])[departDe(s,m.f,m.sens)]
if(Math.min(l,c)<court){court=Math.min(l,c);bon=n}})
return bon}// Mailles d'une Mite au point p, par le bout qu'elle a devant elle ou celui qu'elle quitte ; 9999 s'il n'est pas sur son fil.
const mitVers=(s,m,p)=>(boutDe(s,m.f,m.sens)===p?reste(s,m):departDe(s,m.f,m.sens)===p?long(s,m.f)-reste(s,m):9999)
const mitR=(v)=>Math.round(v*1000)/1000                      // trois décimales : à deux, une Mite lente perdait un dixième de son allure
// ----- Naître, être touchée, tomber -----
/*
	* g : une lettre d'espèce ou la clé d'un boss ; porte : l'accroc. ou : { f, u, sens } pour naître ailleurs (cocon, boss du centre).
	* L'effectif de cinq et plus la rend deux fois plus solide, jamais plus nombreuse que l'écran n'en porte (§12).
	*/
function mitNe(s,a,g,porte,ou){const M=MITES[g],n=nivGens(s,a),F=s.av.force||1
if(M.dit&&!(s.av.dits||'').includes(g+' ')){s.av.dits=(s.av.dits||'')+g+' '
for(const p of a.players)a.tell(p,M.dit,{art:M.art})}const q=ou||mitDepart(s,g,porte),f=M.boss?AV.force[n]*F:F
s.num++// Les points de vie sont entiers : ce que l'arrondi ôte à l'une, la suivante le porte (v.du, en menace), et le niveau pèse juste.
const v=s.av,un=M.menace/(M.pv+(g==='F'?MIT.etui:0)),pv=Math.max(1,Math.round(M.pv*f+(M.boss||!un?0:(v.du||0)/un)))
if(!M.boss&&un)v.du=r2((v.du||0)+nivPese(g,f)-un*(pv+(g==='F'?MIT.etui:0)))
const m={n:s.num,de:MITE,g,f:q.f,u:q.u,sens:q.sens,pv:autour(M.tetes||1).map(()=>pv),max:pv,cape:0,leve:0,repos:0,cible:'',eveil:MIT.naitre,obj:'',use:0,tombe:0,rend:0,dos:0,fixe:0,etat:'sort',t:0,mange:M.mange,porte,age:0,vise:-1,par:-1,}
if(g==='F')m.use=Math.round(MIT.etui*AV.gros[n])
if(M.boss)mitBossNe(s,a,m,f)
s.mi.push(m)
return m}function mitDepart(s,g,porte){const p=MITES[g].boss?mitBossOu(s,g,porte):s.av.accrocs[porte].n
const q=mitSortie(s,mitLoin(s,{},s.av.pelotes),p,s.num+1)
return{f:q.f,sens:q.sens,u:q.sens>0?0:long(s,q.f)}}// Ce qu'un coup ôte vraiment ; g : sa cause. Tombée d'un pont, elle ne remonte qu'une seconde après, comme une troupe. L'étui prend
// tout à la place du corps : un point par coup, trois pour la force triple du Bélier.
function mitTouche(s,a,m,n,g){if(n<=0||m.etat==='repue')return 0
if(mitGros(m))return g==='chute'||m.etat==='sort'?0:m.etat==='pose'?n*2:n
if(g==='chute')m.tombe=PONT.chute
if(mitFaux(m,n,g))n*=MIT.faux
if(m.g!=='F'||m.use<=0||g==='chute')return n
m.use=Math.max(0,m.use-(n>=MIT.ouvre?MIT.ouvre:1))
if(!m.use)mitDecoud(s,a,m)
return 0}function mitDecoud(s,a,m){m.use=0
fx(s,'etui',...resXY(s,m.f,m.u),-1)
son(s,a,'defait1')}// Source d'or (90) d'une Mite, par sa menace : la plus dure paie le mieux (D-390).
const OR_MITE=['','petite','volante','dure','forte']// Ce qu'elle laisse, rendu une seule fois ; une repue qui s'endort pour de bon n'est pas une prise, un cocon crevé non plus.
function mitMorts(s,a){const morts=s.mi.filter((m)=>mitVie(m)<=0)
if(!morts.length)return
s.mi=s.mi.filter((m)=>mitVie(m)>0)
for(const m of morts){const[x,y]=resXY(s,m.f,m.u)
fx(s,mitGros(m)?'envol':m.g==='K'?'creve':'poussiere',x,y,m.par)
if(m.g==='K')continue
if(mitGros(m)){mitBossMeurt(s,a,m);orDe(s,a,'boss',boutDe(s,m.f,m.sens),m.par)}else orDe(s,a,OR_MITE[MITES[m.g].menace],boutDe(s,m.f,m.sens),m.par)}}// ----- Marcher -----
/*
	* Avance de d mailles au plus : jusqu'au bout du fil, au bord d'un pont coupé, ou derrière une Mite qui se bat. On double celle qui
	* s'est arrêtée pour son métier (cracher, pondre, couper) : sans cela, une seule boucherait la route à toute la vague.
	*/
function mitAvance(s,m,d){const p=pontDe(s,m.f),l=long(s,m.f)
let max=reste(s,m),bute=false
if(p&&p.etat===2&&!mitVole(m)&&!mitGros(m)){const bord=m.sens>0?l*PONT.de-m.u:m.u-l*PONT.a
if(bord>=-0.02){max=Math.max(0,bord);bute=true}}if(!mitVole(m)&&!mitGros(m))for(const o of s.mi){if(o===m||o.f!==m.f||o.sens!==m.sens||!(o.etat==='bat'||o.etat==='attend'||(o.g===m.g&&o.etat==='marche')))continue
const e=(o.u-m.u)*m.sens
if((e>0.01||(e>-0.01&&o.n<m.n))&&e-MIT.file<max){max=Math.max(0,e-MIT.file);bute=true}}m.u=mitR(borne(m.u+m.sens*Math.min(d,max),0,l))
m.fixe=max>0.001?0:m.fixe+1
if(bute&&max<d){m.etat='attend';return false}return reste(s,m)<=0.001}// Au point p, elle prend le fil suivant vers `buts`. Rend faux si elle y est déjà.
function mitTourne(s,v,m,p,buts){const q=buts.includes(p)?null:mitSortie(s,mitLoin(s,v,buts),p,m.n)
if(!q)return false
m.f=q.f;m.sens=q.sens;m.u=q.sens>0?0:long(s,q.f)
return true}// Le but est derrière elle : demi-tour sur place, c'est encore le même fil.
function mitDemi(s,v,m,buts){const d=mitLoin(s,v,buts),r=reste(s,m)
if(long(s,m.f)-r+d[departDe(s,m.f,m.sens)]<r+d[boutDe(s,m.f,m.sens)]-0.01)m.sens=-m.sens}// ----- Se battre -----
// La troupe au contact : devant elle ou autour du point où elle arrive ; sinon celle qui la frappe dans le dos.
function mitContact(s,m){const e=s.res.e,p=boutDe(s,m.f,m.sens),r=reste(s,m)
let bon=null,court=e+0.001
for(const t of s.tr){if(t.tombe>0)continue
const d=t.f===m.f?(t.u-m.u)*m.sens:departDe(s,t.f,1)===p?r+t.u:boutDe(s,t.f,1)===p?r+long(s,t.f)-t.u:9999
if(d>=-0.05&&d<court){court=d;bon=t}}m.dos=0
if(bon)return bon
bon=s.tr.find((t)=>t.cible==='m'+m.n&&t.f===m.f&&Math.abs(t.u-m.u)<=e)||null
if(bon)m.dos=1
return bon}// Un geste visible, puis le coup ; vrai au pas où il tombe. temps : pas du geste.
function mitGeste(m,ref,temps,repos){if(m.cible!==ref){m.cible=ref;m.leve=0}if(m.repos>0)return false
if(!m.leve){m.leve=temps;return false}if(--m.leve>0)return false
m.repos=Math.max(0,repos-temps)
return true}function mitBat(s,a,m){const t=MITES[m.g].coup?mitContact(s,m):null
if(!t)return false
m.etat='bat'
if(mitGeste(m,'t'+t.n,signe(a,LEVE),Math.round(MITES[m.g].repos/Math.max(1,s.av.hate/4))))blesse(s,'t'+t.n,MITES[m.g].coup*(s.av.hate||1),MITE,'mite')
return true}// Arrivée : elle mord une fois, bien annoncé, puis s'endort. Jamais une morsure sans fin.
function mitMange(s,a,m){if(--m.t>0)return
if(m.etat==='repue'){m.parti=true;return}const p=boutDe(s,m.f,m.sens)
blesse(s,'n'+p,m.mange*AV.laine,MITE,'mite')
aveMord(s,m,m.mange*AV.laine)
fx(s,'mord',...resPt(s,p),-1)
son(s,a,'file')
m.etat='repue';m.t=MIT.repue}// ----- Ce que fait chaque espèce -----
// Avancer vers `buts`, la pelote par défaut ; au bout du dernier fil, une pelote se mange.
function mitVa(s,a,m,v,buts){m.etat=m.g==='N'?'vol':'marche'
if(!mitAvance(s,m,mitPas1(s,m)))return-1
const p=boutDe(s,m.f,m.sens)
if(s.av.pelotes.includes(p)){m.etat='mange';m.cible='';m.leve=0;m.t=mitUne(a)*(m.g==='N'?2:1);return p}if(!mitTourne(s,v,m,p,buts||s.av.pelotes))return p
return-1}const MIT_FAIT={// Elle va griser un nœud, puis un autre, et file enfin à la pelote : on peut donc le lui laisser.
C(s,a,m,v){const p=m.vise
if(p>=0&&s.pts[p].de<0){if(m.etat==='croque')m.use++;m.vise=-1;m.leve=0}if(m.vise<0&&m.use<MIT.noeuds&&!mitHate(s))m.vise=mitNoeud(s,v,m)
if(m.vise<0||mitHate(s)){m.vise=-1;mitVa(s,a,m,v);return}const buts=[m.vise]
if(m.etat==='croque'&&mitVers(s,m,m.vise)<0.01){if(mitGeste(m,'n'+m.vise,signe(a,LEVE),MITES.C.repos))blesse(s,'n'+m.vise,Math.round(MIT.croque*AV.gros[nivGens(s,a)]),MITE,'mite')
return}mitDemi(s,v,m,buts)
if(mitVa(s,a,m,v,buts)===m.vise){m.etat='croque';m.cible='n'+m.vise}},// L'étui tombe seul au bout de trente secondes : un Bélier fait gagner du temps, il n'est jamais obligé.
F(s,a,m,v){if(m.use>0&&(m.age>=MIT.tombe||mitHate(s)))mitDecoud(s,a,m)
mitVa(s,a,m,v)},// De loin, un crachat long à venir : on la voit viser, c'est à nous d'aller la chercher.
S(s,a,m,v){const C=MIT.crache,p=m.use<C.fois&&!mitHate(s)?mitNoeud(s,v,m):-1
const l=p<0?9999:Math.min(reste(s,m)+mitLoin(s,v,[p])[boutDe(s,m.f,m.sens)],long(s,m.f)-reste(s,m)+mitLoin(s,v,[p])[departDe(s,m.f,m.sens)])
if(l>C.loin){m.cible='';m.vise=-1;mitVa(s,a,m,v);return}m.vise=p
m.etat='vise'
if(!mitGeste(m,'n'+p,Math.max(C.vise,signe(a,C.vise)),C.repos))return
m.use++
blesse(s,'n'+p,C.n,MITE,'mite')
fx(s,'crachat',...resPt(s,p),-1)},// Elle ne pond qu'à un nœud de bois ou au Bouton : tenir les nœuds l'empêche de s'installer.
O(s,a,m,v){const p=boutDe(s,m.f,m.sens),P=MIT.pond
if(m.etat==='couve'){if(s.mi.some((o)=>o.g==='K'&&o.par===m.n)&&!mitHate(s))return
m.etat='pond';m.t=Math.max(P.vise,signe(a,P.vise))}if(m.etat==='pond'){if(m.use>=P.fois||mitHate(s)||s.pts[p].de!==PERSONNE){m.vise=p;mitTourne(s,v,m,p,s.av.pelotes);m.etat='marche';return}if(--m.t>0||s.mi.length>=AV.ecran)return
m.use++
m.etat='couve'
mitNe(s,a,'K',m.porte,{f:m.f,sens:m.sens,u:mitR(borne(m.u-m.sens*0.9,0,long(s,m.f)))}).par=m.n
return}if(m.use<P.fois&&!mitHate(s)&&s.res.pts[p][2]!==0&&s.pts[p].de===PERSONNE&&reste(s,m)<=mitPas1(s,m)){m.etat='pond';m.t=signe(a,P.vise);return}mitVa(s,a,m,v)},// Elle poudre sans s'arrêter longtemps, chaque nœud une fois ; un Skin qui s'y pose l'essuie aussitôt.
D(s,a,m,v){const e=s.res.e,p=[boutDe(s,m.f,m.sens),departDe(s,m.f,m.sens)].find((n)=>s.pts[n].de>=0&&s.res.pts[n][2]===1&&n!==m.vise&&mitVers(s,m,n)<=e)
if(p===undefined||mitHate(s)){m.t=0;mitVa(s,a,m,v);return}if(m.etat!=='poudre'){m.etat='poudre';m.t=signe(a,MIT.poudre.vise)}if(--m.t>0)return
m.vise=p
m.etat='marche'
s.pts[p].poudre=MIT.poudre.dure
fx(s,'poudre',...resPt(s,p),-1)},// Deux secondes à trembler au milieu d'un fil, le temps qu'une Souris arrive ; puis il cède derrière elle.
X(s,a,m,v){const C=MIT.coupe,l=long(s,m.f),r=reste(s,m)
if(m.etat==='coupe'){if(--m.t>0)return
m.use++
m.vise=m.f
m.u=mitR(m.sens>0?l*PONT.a+0.1:l*PONT.de-0.1)
m.etat='marche'
mitCoupe(s,a,m.f)
return}if(m.use<C.fois&&!mitHate(s)&&m.f!==m.vise&&r<=l/2&&r>l/2-2*mitPas1(s,m)&&mitCoupable(s,m.f)){m.etat='coupe';m.t=Math.max(C.signe,signe(a,C.signe))
son(s,a,'menace')
return}mitVa(s,a,m,v)},// Un cocon n'est pas une menace, c'est une horloge : il attend, puis s'ouvre s'il reste de la place à l'écran.
K(s,a,m){m.etat='cocon'
if(m.age<MIT.pond.eclot&&!mitHate(s))return
if(s.mi.length+MIT.pond.petites>AV.ecran+1)return
m.parti=true
for(const d of[0,1])mitNe(s,a,'G',m.porte,{f:m.f,sens:m.sens,u:mitR(borne(m.u-m.sens*d*MIT.file,0,long(s,m.f)))})
fx(s,'eclot',...resXY(s,m.f,m.u),-1)},}// ----- La poudre, les fils coupés -----
// Chaque pas repousse le tir d'une cadence de visée : poudré, un nœud ne tire pas, et repart sans retard dès qu'on l'essuie.
function mitPoudres(s,a){s.pts.forEach((p,n)=>{if(!p.poudre)return
p.poudre--
p.t=Math.max(p.t,signe(a,NOEUD.vise))
p.vise=''
if(p.de>=0&&!s.pl.some((q)=>q&&q.f<0&&q.n===n&&!(q.assis>0)))return
p.poudre=0
fx(s,'essuie',...resPt(s,n),p.de)})}
/*
	* Jamais le dernier chemin : ce fil et ce qui est déjà coupé ôtés, chaque accroc doit encore rejoindre une pelote. Un pont fermé compte
	* pour un chemin : il se recoud seul. Un fil qui ne sert ni à nous ni à un nœud tenu ne vaut pas qu'on s'y assoie.
	*/
function mitCoupable(s,f){const F=s.res.fils,q=F[f]
if(q[3]||q[2]<6||!(s.pts[q[0]].de>=0||s.pts[q[1]].de>=0||s.tr.some((t)=>t.f===f)))return false
const coupe=F.map((x,k)=>{const p=pontDe(s,k);return!!p&&p.etat===2}),vu=s.res.pts.map((p,n)=>s.av.pelotes.includes(n))
for(let i=0,bouge=true;bouge&&i<vu.length;i++){bouge=false
F.forEach((x,k)=>{if(k!==f&&!coupe[k]&&vu[x[0]]!==vu[x[1]]){vu[x[0]]=vu[x[1]]=true;bouge=true}})}return s.av.accrocs.every((c)=>vu[c.n])}// Le fil devient un pont ouvert, que tout le monde sait déjà lire ; recousu, il redevient un fil ordinaire (mitRecoud).
function mitCoupe(s,a,f){const l=long(s,f)
s.res.fils[f][3]=1
s.ponts.push({f,etat:2,t:MIT.coupe.dure,par:MITE,mite:1})
trpTombe(s,a,f,l*PONT.de,l*PONT.a,MITE)
for(const p of a.players)if(s.pl[p.id].f===f&&surPont(s,f,s.pl[p.id].u))regEtourdi(s,a,p.id,MITE)
fx(s,'coupe',...resXY(s,f,l/2),MITE)
son(s,a,'coupe')}function mitRecoud(s){for(const p of s.ponts)if(p.mite&&p.etat!==2)s.res.fils[p.f][3]=0
s.ponts=s.ponts.filter((p)=>!p.mite||p.etat===2)}// ----- Un pas de toutes -----
function mitPas(s,a){const v={}
mitMorts(s,a)
mitRecoud(s)
mitPoudres(s,a)
mitCotes(s,a)
for(const m of s.mi.slice()){if(mitGros(m)||mitVie(m)<=0)continue
if(m.repos>0)m.repos--
if(m.eveil>0){m.eveil--;continue}m.age++
if(m.tombe>0){m.tombe--;m.etat='tombe';m.cible='';m.leve=0;if(!m.tombe)m.etat='marche';continue}if(m.etat==='mange'||m.etat==='repue'){mitMange(s,a,m);continue}if(m.g!=='K'&&mitBat(s,a,m))continue
if(m.cible[0]==='t'){m.cible='';m.leve=0}if(MIT_FAIT[m.g])MIT_FAIT[m.g](s,a,m,v);else mitVa(s,a,m,v)}mitBoss(s,a)
s.mi=s.mi.filter((m)=>!m.parti)}// ----- Les quatre boss -----
/*
	* Un boss ne se bloque pas : il s'arrête le temps d'une annonce, puis marche entre deux coups, à travers ce qui l'entoure. Un pont
	* coupé ne l'arrête pas non plus. Champs lus par le dessin (86) : bagues (PV d'un anneau de la Goulue), rang (fils parcourus de son
	* tour), face (fil que la Bobineuse regarde), couches (PV des trois couches du Cocon), tic (pas avant le prochain coup), avant (vie de la
	* Reine quand elle s'est posée).
	*/
const MIT_TOUR='00-20-40-60-80-82-84-64-44-24-04-02-22-42'.split('-'),MIT_BORDS=['80','04','84','00','60','24','64','20']
const MITB={// À huit, on tient deux fois plus de nœuds sur son tour : un anneau entier par nœud la rendait imbattable.
regagne:[0,1,1,0.7,0.5,0.4,0.3,0.25,0.2],bagues:5,corps:1.5,                                             // Goulue : anneaux ; mailles de l'un à l'autre
demi:0.5,vif:1.3,bande:0.5,                                   // de sa vie : la bande sort et il presse le pas ; part d'une vague
assise:1080,tire:432,tremble:54,ramene:6,coup:2,          // Bobineuse : pas au centre, entre deux tirages ; mailles, PV
ouvre:1080,couche:14,plane:180,                                           // Grand Cocon : pas avant de s'ouvrir ; en l'air, puis à terre
montre:288,pose:216,vole:144,lache:10,descend:40,         // Reine : pas ; PV qui lui font lâcher un nœud ; PV où elle vient
mord:36,}
const mitBossF=(m)=>m.max/MITES[m.g].pv
function mitBossOu(s,g,porte){return g==='bobineuse'||g==='cocon'?nivPoint(s,'42'):g==='reine'?nivPoint(s,MIT_BORDS[0]):s.av.accrocs[porte].n}function mitBossNe(s,a,m,f){Object.assign(m,{tic:0,rang:0,face:-1})
if(m.g==='goulue'){m.f=nivFil(s,MIT_TOUR[0],MIT_TOUR[1]);m.sens=s.res.fils[m.f][0]===m.porte+s.av.pelotes.length?1:-1;m.u=m.sens>0?0:long(s,m.f);m.bagues=m.max/MITB.bagues;m.coupes=[]}if(m.g==='bobineuse')m.tic=MITB.tire
if(m.g==='cocon')m.couches=[0,1,2].map(()=>Math.round(MITB.couche*f))
if(m.g==='reine')m.avant=0
a.shake(0.4)
son(s,a,'folie')}function mitBossMeurt(s,a,m){a.shake(0.6)
son(s,a,'deroule')
s.av.lent=sec(a,AVE_RALENTI)
if(m.g==='reine')nivRecoud(s,a)}// ----- D'où vient le coup -----
// Le fil d'où une troupe de `par` vient de frapper m : celle qui sort tout juste de son geste. -1 : un tir de nœud, sans côté.
function mitCote(s,m,par){let bon=-1,frais=-1
for(const t of s.tr){if(t.de!==par||t.cible!=='m'+m.n)continue
const v=t.repos/TROUPE[t.g].repos
if(v>frais){frais=v;bon=t.f}}return bon}// Les trois fils du haut mènent aux trois couches, dans l'ordre du réseau : l'aile, la mâchoire, la poudre.
const mitCouches=(s,m)=>{const p=departDe(s,m.f,m.sens)
return s.res.fils.map((q,f)=>f).filter((f)=>s.res.fils[f][0]===p||s.res.fils[f][1]===p)}
/*
	* Avant applique, qui ne sait plus d'où vient un coup. De face, la Bobineuse n'en sent que la moitié ; sur le Cocon, un coup défait la
	* couche de son côté et rien d'autre, un tir de nœud la première qui tienne.
	*/
function mitCotes(s,a){for(const c of s.coups){if(c.ref[0]!=='m')continue
const m=s.mi.find((q)=>'m'+q.n===c.ref)
if(!m||(m.etat!=='assise'&&m.etat!=='tire'&&m.etat!=='dort'))continue
const f=c.cause==='tir'?-1:mitCote(s,m,c.par)
if(m.g==='bobineuse'){if(f>=0&&f===m.face){c.n/=2;mitProtege(s,a,m,c.par)}continue}const l=mitCouches(s,m),i=f>=0&&l.includes(f)?l.indexOf(f):m.couches.findIndex((v)=>v>0)
c.n=i<0?0:Math.min(c.n,m.couches[i])
if(i<0||!c.n)continue
m.couches[i]=r2(m.couches[i]-c.n)
if(m.couches[i]<=0){fx(s,'couche',...resXY(s,m.f,m.u),c.par);son(s,a,'sauf')}}}// De face, le coup se voit amorti, et qui insiste apprend quoi faire : au deuxième coup de face, puis pas avant dix secondes.
function mitProtege(s,a,m,par){fx(s,'etui',...resXY(s,m.f,m.u),-1)
if(!(par>=0))return
m.faces=m.faces||a.players.map(()=>0)
if(m.faces[par]<0){if(m.age<-m.faces[par])return;m.faces[par]=1}if(++m.faces[par]<2)return
m.faces[par]=-(m.age+10*PAS_S)
a.tell(a.players[par],'Prends un autre fil',{art:MITES.bobineuse.art})}// ----- Ce que fait un boss -----
// Mailles d'une troupe à m, par le plus court des deux côtés, un point franchi au plus.
function mitEcart(s,m,t){if(t.f===m.f)return Math.abs(t.u-m.u)
const F=s.res.fils[t.f],p=boutDe(s,m.f,m.sens),q=departDe(s,m.f,m.sens),r=reste(s,m),l=long(s,m.f)-r
const vers=(n)=>(F[0]===n?t.u:F[1]===n?F[2]-t.u:9999)
return Math.min(r+vers(p),l+vers(q))}// Il lève la tête une seconde, puis frappe tout ce qui le touche. Vrai tant qu'il se lève : il ne marche pas.
function mitFrappe(s,a,m){const l=s.tr.filter((t)=>!(t.tombe>0)&&mitEcart(s,m,t)<=s.res.e+0.001)
if(!l.length&&!m.leve){m.cible='';return false}if(!m.leve){if(m.repos>0)return false
m.cible='t'+l[0].n;m.leve=mitUne(a)
return true}if(--m.leve>0)return true
for(const t of l)blesse(s,'t'+t.n,MITES[m.g].coup,MITE,'mite')
m.repos=MITES[m.g].repos;m.cible=''
if(l.length)fx(s,'choc',...resXY(s,m.f,m.u),-1)
return false}// À la pelote, il mord sans s'endormir : la seule fin est de le battre. Chaque bouchée s'annonce.
function mitBouchee(s,a,m){if(m.repos>0||--m.t>0)return
const p=boutDe(s,m.f,m.sens)
blesse(s,'n'+p,m.mange*AV.laine,MITE,'mite')
aveMord(s,m,m.mange*AV.laine)
fx(s,'mord',...resPt(s,p),-1)
son(s,a,'file')
m.t=mitUne(a);m.repos=MITB.mord}// Vers la pelote par le chemin rouge. passe(p) : ce qu'il fait au point p, vrai s'il s'y arrête encore.
function mitRouge(s,a,m,v,passe){const p=boutDe(s,m.f,m.sens)
if(reste(s,m)<=s.res.e&&passe&&passe(p))return
if(!mitAvance(s,m,mitPas1(s,m)))return
if(s.av.pelotes.includes(p)){m.etat='mange';m.leve=0;m.cible='';m.t=mitUne(a);return}mitTourne(s,v,m,p,s.av.pelotes)}// Un nœud tenu devant lui : la gueule s'ouvre une seconde, puis le nœud redevient de bois. Vrai tant que cela dure.
function mitGobe(s,a,m,p){if(s.res.pts[p][2]!==1||s.pts[p].de<0){m.t=0;return false}m.etat='gobe'
if(!m.t){m.t=mitUne(a);m.cible='n'+p;son(s,a,'menace');return true}if(--m.t>0)return true
regPrend(s,a,p,PERSONNE)
fx(s,'mord',...resPt(s,p),-1)
m.cible=''
return false}// Le corps de la Goulue, anneau après anneau, sur les fils qu'elle a déjà parcourus : le dessin et la coupe lisent les mêmes places.
function mitCorps(s,m){const n=Math.max(1,Math.ceil(m.pv[0]/m.bagues-0.01)),out=[]
let f=m.f,sens=m.sens,u=m.u,rang=m.rang
for(let i=0;i<n;i++){out.push({f,u:r2(u),sens})
const fait=sens>0?u:long(s,f)-u
if(fait>=MITB.corps||rang===0){u=borne(u-sens*MITB.corps,0,long(s,f));continue}const p=departDe(s,f,sens),manque=MITB.corps-fait
rang--
f=nivFil(s,MIT_TOUR[rang],MIT_TOUR[rang+1])
sens=boutDe(s,f,1)===p?1:-1
u=sens>0?long(s,f)-manque:manque}return out}const MITB_FAIT={goulue(s,a,m){// Un pont qui cède sous un de ses anneaux lui en décroche un, un seul par coupe.
const ouverts=s.ponts.filter((p)=>p.etat===2)
for(const p of ouverts){if(m.coupes.includes(p.f)||!mitCorps(s,m).some((q)=>q.f===p.f&&surPont(s,p.f,q.u)))continue
blesse(s,'m'+m.n,m.bagues,p.par,'anneau')
fx(s,'bague',...resXY(s,p.f,long(s,p.f)/2),p.par)}m.coupes=ouverts.map((p)=>p.f)
if(m.etat==='mange'){mitBouchee(s,a,m);return}m.etat='marche'
const p=boutDe(s,m.f,m.sens),tenu=s.res.pts[p][2]===1&&s.pts[p].de>=0
if(reste(s,m)<=s.res.e&&(tenu||m.cible==='n'+p)){if(mitGobe(s,a,m,p))return
if(!m.cible)m.pv[0]=r2(Math.min(m.max,m.pv[0]+m.bagues*MITB.regagne[nivGens(s,a)]))
m.cible=''}if(mitFrappe(s,a,m))return
if(!mitAvance(s,m,mitPas1(s,m)))return
m.rang++
if(m.rang+1>=MIT_TOUR.length){m.rang--;m.etat='mange';m.leve=0;m.cible='';m.t=mitUne(a);return}m.f=nivFil(s,MIT_TOUR[m.rang],MIT_TOUR[m.rang+1])
m.sens=departDe(s,m.f,1)===p?1:-1
m.u=m.sens>0?0:long(s,m.f)},// Elle regarde le fil où nous sommes le plus : une seule bande de Souris d'un côté suffit à la tourner.
bobineuse(s,a,m,v){if(m.etat==='mange'){mitBouchee(s,a,m);return}if(m.age>=MITB.assise||m.demi||mitHate(s)){m.etat='marche';if(!mitFrappe(s,a,m))mitRouge(s,a,m,v);return}if(m.etat==='tire'){if(--m.t>0)return
mitTire(s,a,m)
m.tic=MITB.tire;m.etat='assise'
return}m.etat='assise'
if(m.age%PAS_S===1){const l=mitCouches(s,m),n=l.map((f)=>s.tr.filter((t)=>t.f===f).length),max=Math.max(...n)
if(max>0&&n[l.indexOf(m.face)]!==max)m.face=l[n.indexOf(max)]}if(m.tic>0)m.tic--
if(!m.tic&&!m.leve&&s.tr.some((t)=>t.f===m.face)){m.etat='tire';m.t=Math.max(MITB.tremble,sec(a,1.5));m.cible='';son(s,a,'menace');return}mitFrappe(s,a,m)},// Fermé, il compte ; ouvert, il vient avec les pouvoirs qu'on lui a laissés. En l'air trois secondes, à terre trois : jamais intouchable.
cocon(s,a,m,v){if(m.etat==='mange'){mitBouchee(s,a,m);return}if(m.age<MITB.ouvre&&!m.demi&&!mitHate(s)){m.etat='dort';return}if(!m.ouvert){m.ouvert=1
fx(s,'eclot',...resXY(s,m.f,m.u),-1);son(s,a,'folie')}const[aile,machoire,poudre]=m.couches
m.etat=aile>0&&!mitHate(s)&&!m.leve&&!m.t&&m.age%(2*MITB.plane)<MITB.plane?'vol':'marche'
if(m.etat==='marche'&&!m.t&&mitFrappe(s,a,m))return
mitRouge(s,a,m,v,(p)=>{if(poudre>0&&s.pts[p].de>=0&&s.res.pts[p][2]===1&&!s.pts[p].poudre){s.pts[p].poudre=MIT.poudre.dure;fx(s,'poudre',...resPt(s,p),-1)}return machoire>0&&mitGobe(s,a,m,p)})},// Huit secondes pour voir où elle va, six où elle mange et craint deux fois plus. Assez blessée là, elle lâche le nœud intact.
reine(s,a,m,v){if(m.etat==='mange'){mitBouchee(s,a,m);return}const f=mitBossF(m),vie=m.pv[0]
if(m.rang<0||vie<=MITB.descend*f||m.rang>=MIT_BORDS.length||mitHate(s)){if(m.rang>=0){m.rang=-1;m.t=0;son(s,a,'folie')}m.etat='marche'
if(!mitFrappe(s,a,m))mitRouge(s,a,m,v)
return}if(!m.t){m.etat='vol';m.t=MITB.montre;m.vise=nivPoint(s,MIT_BORDS[m.rang]);m.cible='n'+m.vise;mitPlace(s,a,m,v,m.vise);return}if(--m.t>0){if(m.etat==='pose'&&m.avant-vie>=MITB.lache*f)mitEnvole(s,m,true);return}if(m.etat==='vol'&&m.cible){m.etat='pose';m.t=MITB.pose;m.avant=vie;son(s,a,'menace');return}if(m.etat!=='pose')return
for(const p of a.players){const q=s.pl[p.id];if(q.f<0?q.n===m.vise:s.res.fils[q.f][0]===m.vise||s.res.fils[q.f][1]===m.vise)regEtourdi(s,a,p.id,MITE)}nivDefait(s,a,m.vise)
fx(s,'mord',...resPt(s,m.vise),-1)
son(s,a,'deroule')
mitEnvole(s,m,false)},}// Tout ce qui est sur le fil tendu glisse vers elle, et reçoit un coup.
function mitTire(s,a,m){const p=departDe(s,m.f,m.sens)
for(const t of s.tr){if(t.f!==m.face||t.tombe>0)continue
const vers=s.res.fils[t.f][0]===p?-1:1
t.u=r2(borne(t.u+vers*MITB.ramene,0.5,long(s,t.f)-0.5))
blesse(s,'t'+t.n,MITB.coup,MITE,'mite')}fx(s,'choc',...resXY(s,m.f,m.u),-1)
a.shake(0.3)}// Au-dessus du point p, tournée vers la pelote : c'est de là qu'elle repart.
function mitPlace(s,a,m,v,p){const q=mitSortie(s,mitLoin(s,v,s.av.pelotes),p,0)
if(q){m.f=q.f;m.sens=q.sens;m.u=q.sens>0?0:long(s,q.f)}}function mitEnvole(s,m,lache){if(lache)fx(s,'essuie',...resPt(s,m.vise),-1)
m.etat='vol';m.cible='';m.rang++;m.t=MITB.vole}// À la moitié de sa vie, le combat change : une demi-vague sort des accrocs, et il ne reste plus assis.
// NOTE 2026-12-28 : assis derrière une barre rouge, il encaissait une minute sans rien menacer ; personne n'avait à choisir.
function mitDemie(s,a,m){if(m.demi||mitVie(m)>m.max*MITB.demi)return
m.demi=1
aveBande(s,a,MITB.bande)// Au téléphone et non à l'écran : une annonce ici ferait perdre celle de la fin, trop proche (G8).
for(const p of a.players)a.tell(p,"D'autres parasites",{art:'item:grignote'})
fx(s,'choc',...resXY(s,m.f,m.u),-1)
a.shake(0.4)
son(s,a,'phase')}function mitBoss(s,a){const v={}
for(const m of s.mi){if(!mitGros(m)||mitVie(m)<=0)continue
m.tombe=0
if(m.eveil>0){m.eveil--;continue}if(m.repos>0)m.repos--
m.age++
mitDemie(s,a,m)
MITB_FAIT[m.g](s,a,m,v)}}// La fin (CONTRAT §2.10, §8.2 à §8.4, SPEC §57) : sorties, places, titres, bilan, or, règlement. Les places viennent des sorties et de
// rien d'autre ; a.standings les dit une fois, a.settle règle seul.
const FIN_EGAL=0.25,FIN_SCENE=1.5                                // secondes vraies : sortis ensemble ; scène du gagnant (V31)
const FIN_NOMS={ourson:'BLINDÉ',herisson:'CANON',souris:'ÉCLAIREURS',belier:'FOREUR',ver:'SOUDEUR'}
const FIN_TOUR_S=5                                                  // un tour vaut quatre battements de 1,2 s de battle
const FIN_NOM=14                                                    // signes d'un pseudo au bilan : au-delà, la ligne déborderait (24)
/*
	* Les comptes de s.faits[id]. Les quatorze premiers sont ceux des titres (§8.4), écrits par `fait` depuis les règles. Le reste sert au
	* bilan et ne s'écrit qu'ici : par (-2 debout, -1 défait par le temps, sinon qui l'a défait), aPerdu (heure de la pelote perdue, 0
	* jamais), vide (1 si aucune troupe à soi ne la gardait), entiere (1 si elle était intacte au début de la fin).
	*/
const finFaits=()=>({noeuds:0,proies:0,chutes:0,escorte:0,pousse:0,garde:0,retour:0,perdu:0,boites:0,sans:0,recoud:0,premier:0,tombees:0,etourdi:0,repousse:-9999,justesse:0,par:-2,aPerdu:0,vide:0,entiere:0,or:0,})
const fait=(s,id,cle,n)=>{const f=s.faits[id]
if(!f)return
f[cle]=r2((f[cle]||0)+n)
finTech(s,id,cle,n)}
/*
	* Les techniques (D-159, T25) : le beau geste se nomme au-dessus de qui le fait, avec le mot du titre qui le définit au bilan (G13). Elles se
	* lisent dans les comptes, au pas même où ils bougent : aucune règle n'en dépend, aucune ne rapporte rien.
	* chute : têtes d'un seul pont coupé ; abri : tirs d'affilée derrière un Ourson ; vide : laine sous laquelle une pelote est sauvée de justesse ;
	* suite : pas où l'on rend le coup qu'on vient d'arrêter ; dure : pas où le nom reste ; calme : pas avant que la même place en relise un.
	*/
const TECH={chute:2,abri:5,vide:8,suite:360,rend:6,dure:62,calme:180}
const TECH_DIT={pont:['Coupe-pont','item:ciseaux'],bon:['Contre','item:triangle'],abri:['À couvert','item:herisson'],rend:['Riposte','signe:attaque'],juste:['De justesse','item:pelote']}
function finTech(s,id,cle,n){const f=s.faits[id],q=s.pl[id],p=q&&q.chez>=0?s.pts[q.chez]:null
if(cle==='chutes'){f.pont=f.pontA===s.pas?f.pont+n:n;f.pontA=s.pas;if(f.pont>=TECH.chute)finNomme(s,id,'pont')}if(cle==='proies')f.proieA=s.pas
if(cle==='escorte'&&f.escorte%TECH.abri===0)finNomme(s,id,'abri')// Une attaque arrêtée devant chez soi : avec la troupe qui la bat, ou quand il ne restait presque plus de laine.
if(cle==='garde'){f.rendu=0
if(p&&p.de===id&&!p.petit&&p.laine>0&&p.laine<=TECH.vide){f.justesse=(f.justesse||0)+1;finNomme(s,id,'juste')}else if(f.proieA===s.pas)finNomme(s,id,'bon')}// NOTE 2026-12-29 : le titre RIPOSTE lisait un compte que rien n'écrivait ; personne ne pouvait le recevoir.
if(cle==='pousse'&&s.pas-f.repousse<=TECH.suite){f.retour=r2(f.retour+n)
const avant=f.rendu||0
f.rendu=r2(avant+n)
if(avant<TECH.rend&&f.rendu>=TECH.rend)finNomme(s,id,'rend')}}function finNomme(s,id,g){if(s.scene>0||s.tech.some((t)=>t.id===id&&s.pas-t.t<TECH.calme))return
s.tech=s.tech.filter((t)=>s.pas-t.t<TECH.calme)
s.tech.push({id,g,t:s.pas})}// L'heure qu'un joueur lirait : des pas en direct, le tour de table au tour par tour.
const finHeure=(s)=>(s.tours?Math.max(1,s.pt.tour):Math.max(1,s.pas))
const finLaine=(a,id)=>PELOTE.laine[a.statOpt(a.players[id]).pelote]// À qui revient la pièce : au maître du point où elle tombe, sinon à qui a le plus frappé la boîte, sinon au Skin le plus près.
// Aussi près l'un que l'autre : celui qui a le moins reçu, puis une main qui tourne avec l'heure. Jamais la place assise.
function finPourQui(s,a,n){if(n>=0&&s.pts[n].de>=0)return s.pts[n].de
const b=s.boites.find((x)=>x.n===n),l=b?b.coups.slice().sort((u,v)=>v[1]-u[1]):[]
if(l.length&&l[0][0]>=0)return l[0][0]
const[x,y]=resPt(s,Math.max(0,n)),loin=(p)=>{const[u,v]=resLieu(s,s.pl[p.id]);return(u-x)*(u-x)+(v-y)*(v-y)}
const main=(p)=>(p.id+s.pas)%a.players.length
return a.players.filter((p)=>!s.pl[p.id].sorti).sort((p,q)=>loin(p)-loin(q)||s.faits[p.id].or-s.faits[q.id].or||main(p)-main(q)).map((p)=>p.id)[0]}// Rien ne se ramasse sur les fils : la pièce est au compte dès qu'elle tombe, son envol vers la pelote n'est qu'une image. `id`, quand
// l'appelant connaît le gagnant (une Mite battue loin de tout point), passe avant le point.
function orDe(s,a,source,n,id){if(!a.goldDrop(source))return false
const q=id>=0?id:finPourQui(s,a,n)
if(!(q>=0))return true// En aventure, la pièce d'une IA alliée va à une personne, chacune son tour (le noyau choisit, J24) : elle s'envole vers sa pelote.
const[x,y]=resPt(s,Math.max(0,n)),qui=a.coinFor(a.players[q]).id
a.coin(a.players[q])
fait(s,qui,'or',1)
fx(s,'piece',x,y,qui)
son(s,a,'coin',{seat:qui})
return true}
/*
	* Sortie pour de bon. En direct, l'heure est celle du premier sorti du groupe : à moins d'un quart de seconde, même place, sans que
	* l'ordre des places ni la cause n'y changent rien. Aux tours, l'heure est le tour : battus dans la même révélation, même place.
	* NOTE 2026-12-28 : la laine volée départageait en secret deux pelotes finies au même instant, et le battement deux battus d'un même
	* tour : une partie sur deux à huit joueurs, parfois pour la première place. Rien de ce qui départage ne se cache (SPEC §57.1).
	*/
function finSort(s,a,id,par,cause){const q=s.pl[id],p=a.players[id],temps=cause==='fonte'||!(par>=0),auteur=temps?null:a.players[par]
if(q.sorti)return
if(s.tours)s.last=s.pt.tour
else if(s.pas-s.last>=a.realSeconds(FIN_EGAL))s.last=s.pas
q.fell=s.last
q.sorti=true;q.enJeu=false;q.assis=0;q.attend=0;q.voulu=0;q.obj=''
s.faits[id].par=temps?-1:par// Ses ciseaux ouverts ne doivent pas faire tomber un pont après son départ.
if(q.coupe>=0&&s.ponts[q.coupe]&&s.ponts[q.coupe].etat===1){s.ponts[q.coupe].etat=0;s.ponts[q.coupe].t=0}q.coupe=-1
s.tr=s.tr.filter((t)=>{if(t.de!==id)return true
const[x,y]=resXY(s,t.f,t.u)
fx(s,'defait',x,y,id)
return false})
s.double=s.double.filter((t)=>t.de!==id)
s.fan=s.fan.map((v)=>(v===id?-1:v))
const[x,y]=resLieu(s,q)
fx(s,'sorti',x,y,id)
son(s,a,'sorti',{seat:id})
a.cause(p,temps?'À plat':'Plus un seul nœud',auteur)
a.took(auteur,p,'out')
a.eliminate(p)
a.highlight({who:id,by:temps?null:par,label:'Dernière pile'})
a.tell(p,'TU ES ÉLIMINÉ')}// Le fanion n'a aucun effet : il passe d'un joueur encore là au suivant, une poussée à la fois (jeuRegarde, 90).
function finFanion(s,a,id,dx,dy){const sens=Math.abs(dx)>=Math.abs(dy)?Math.sign(dx):Math.sign(dy)
const la=a.players.map((p)=>p.id).filter((i)=>!s.pl[i].sorti)
if(!sens||!la.length)return
const i=la.indexOf(s.fan[id])
s.fan[id]=la[i<0?0:(i+sens+la.length)%la.length]}// Une fois par pas en direct, une fois par compte aux tours : ce que le bilan racontera, vu au moment où cela arrive.
function finGuette(s,a){const h=finHeure(s),debutFin=s.phase>1
for(const p of a.players){const q=s.pl[p.id],f=s.faits[p.id]
if(!f.premier&&s.pts.some((t,n)=>t.de===p.id&&!t.petit&&s.res.pts[n][2]===1))f.premier=h
if(q.perdue&&!f.aPerdu){f.aPerdu=h
f.vide=s.tr.some((t)=>t.de===p.id&&(boutDe(s,t.f,1)===q.chez||boutDe(s,t.f,-1)===q.chez))?0:1}if(!debutFin&&!s.ensemble)f.entiere=!q.perdue&&q.chez>=0&&s.pts[q.chez].laine>=finLaine(a,p.id)?1:0}}// La sortie d'un camp est celle de son dernier membre en laine : une même valeur, donc une même place, pour tous les siens. Une place vide ne tient
// rien : elle passe derrière.
const finVaut=(s,a,id)=>Math.max(...a.players.filter((o)=>amis(a,id,o.id)).map((o)=>(s.pl[o.id].sorti?s.pl[o.id].fell:regLa(s,a,o.id)?Infinity:-1)))
const finPlaces=(s,a)=>{const v=a.players.map((p)=>finVaut(s,a,p.id))
return v.map((x)=>1+v.filter((o)=>o>x).length)}
const FIN_TITRES=[['MAÎTRE DU RÉSEAU','noeuds',6],['CONTRE','proies',5],['COUPE-PONT','chutes',3],['À COUVERT','escorte',8],['VIDEUR','pousse',15],['VERROU','garde',5],['RIPOSTE','retour',8],['PREMIER SERVI','boites',2],['SANS PILE','sans',20],['DE JUSTESSE','justesse',1],['RÉPARATEUR','recoud',10],]// Un titre dit « le plus » : seul qui a le plus grand compte y a droit, et chacun reçoit celui où il s'écarte le plus des autres.
function giveTitles(s,a){const n=a.players.length,offres=[]
const offre=(titre,vals,bon)=>{const moy=vals.reduce((m,v)=>m+v,0)/n
vals.forEach((v,id)=>{if(bon(v))offres.push({titre,id,e:Math.abs(v-moy)/Math.max(1,moy)})})}
s.faits.forEach((f,id)=>{if(!f.aPerdu)return
const fin=s.pl[id].sorti?s.pl[id].fell:finHeure(s)
f.sans=Math.max(0,Math.floor((fin-f.aPerdu)*(s.tours?FIN_TOUR_S:1/PAS_S)))})
for(const[titre,cle,seuil]of FIN_TITRES){const vals=s.faits.map((f)=>f[cle]),max=Math.max(...vals)
offre(titre,vals,(v)=>v>=seuil&&v===max)}const perdus=s.faits.map((f)=>f.perdu),peu=Math.min(...perdus)
if(Math.max(...perdus)>peu)offre('SANS PERTE',perdus,(v)=>v<=4&&v===peu)// À écart égal, le mieux placé, puis une main qui tourne avec l'heure : jamais la place assise.
const rang=s.ensemble?null:finPlaces(s,a),tour=(id)=>(id+s.pas)%n
offres.sort((u,v)=>v.e-u.e||(rang?rang[u.id]-rang[v.id]:0)||tour(u.id)-tour(v.id))
const donne=Array(n).fill('RIEN À SIGNALER')
for(const o of offres)if(!donne.includes(o.titre)&&donne[o.id]==='RIEN À SIGNALER')donne[o.id]=o.titre
for(const p of a.players)a.award(p,donne[p.id])}// Un départ réglé à part se lit jusqu'au bilan (V23) : sans lui, on cherche dans le jeu un écart que l'hôte avait posé. Plusieurs écarts ne
// tiennent pas en 24 signes : on dit alors qu'il y en a.
const FIN_DEPART=[['pelote','PILE'],['energie','ÉNERGIE'],['vitesse','VITESSE'],['mouvements','MOUVEMENTS']]
const finDepart=(s,a,p)=>{if(s.ensemble||!a.statsApart(p))return''
const o=a.statOpt(p),l=FIN_DEPART.filter(([cle])=>cle!==(s.tours?'vitesse':'mouvements')&&o[cle]!==a.opt[cle])
if(l.length!==1)return l.length?'DÉPART RÉGLÉ À PART':''
const[cle,nom]=l[0]
return'DÉPART : '+nom+' '+(cle==='pelote'?PELOTE.laine[o.pelote]:cle==='energie'?ENERGIE.depart[o.energie]:o[cle])}// Ce que le perdant dira, et ce qu'il changera à la revanche. Deux notes au plus, jamais une moquerie.
function finNotes(s,a,id){const f=s.faits[id],q=s.pl[id],notes=[],part=finDepart(s,a,a.players[id])
if(!s.ensemble){// Un pseudo ne se coupe pas : trop long pour la phrase entière, c'est la phrase qui cède.
if(f.par>=0){const nom=a.players[f.par].name;notes.push((nom.length>5?'BATTU PAR ':'PILE VIDÉE PAR ')+nom.slice(0,FIN_NOM))}else if(f.par===-1)notes.push('PILE USÉE PAR LE TEMPS')
else if(f.entiere&&!q.perdue)notes.push("PERSONNE NE L'A TOUCHÉE")}else if(f.noeuds>0)notes.push(f.noeuds>1?Math.min(99,f.noeuds)+' NŒUDS PRIS':'UN NŒUD PRIS')
if(part)notes.push(part)
else if(f.perdu>=4)notes.push(Math.min(99,Math.floor(f.perdu))+" D'ÉNERGIE PERDUE")
else if(f.vide)notes.push('PILE SANS DÉFENSE')
else if(f.tombees>1)notes.push(Math.min(9,f.tombees)+" TOMBÉES D'UN PONT")
else if(f.etourdi>2)notes.push('TOUCHÉ '+Math.min(99,f.etourdi)+' FOIS')
else if(q.prefere)notes.push('TROUPE FORTE, '+FIN_NOMS[q.prefere])
return notes}function finBilan(s,a){for(const p of a.players)a.bilan(p,{notes:finNotes(s,a,p.id)})
const l=s.faits.map((f)=>f.premier).filter((v)=>v>0)
if(!l.length)return
const m=Math.min(...l),dit=Math.max(1,Math.round(m*100/a.realSeconds(100)))
a.bilan(null,{line:s.tours?'PREMIER NŒUD AU TOUR '+m:'PREMIER NŒUD EN '+dit+' S'})}// Aucune partie ne finit avant 5 secondes réelles (D3) : les pas qui manquent encore, avec une petite marge.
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
a.end()}// NOTE 2026-12-28 : un record par difficulté ET par effectif : finir à huit n'efface ni ne bat ce qu'on a fait seul. Les anciennes clés, la
// difficulté seule, restent au compte et comptent toujours pour son meilleur niveau.
const finCle=(a)=>a.opt.difficulte+':'+a.players.length
const finLoin=(a,p)=>{const l=(a.save(p)||{}).loin||{},v=l[finCle(a)]
return Number.isInteger(v)&&v>0?v:0}// Le SDK compte 25 quand les 24 sont tenus (a.stageRecord) ; la page du compte, elle, montre un vrai niveau.
const finRecord=(a,p)=>Math.min(24,Math.max(0,...Object.values((a.save(p)||{}).loin||{}).filter((v)=>Number.isInteger(v))))// Sous « Normale », on a plus de temps pour tout : le record ne bouge pas (SPEC §9), et le bilan le dit, comme pour un départ plus loin.
const finLent=(a)=>(a.opt.rapidite||3)<3// En aventure, tous ensemble : ni place ni pari. Un départ tardif ne bat pas de record (Z3). Trop tôt (D3), elle attend qu'on la rappelle.
function closeGroup(s,a,won){if(s.done||early(a)>0)return
s.done=true
giveTitles(s,a)
for(const p of a.players)a.bilan(p,{notes:finNotes(s,a,p.id)})// Perdu en partant de plus loin, on croirait son record oublié : le bilan dit pourquoi il ne bouge pas.
a.bilan(null,{line:won?'LES 24 NIVEAUX TENUS':finLent(a)?'PAS DE RECORD : VITESSE LENTE':a.from>1?'PAS DE RECORD : DÉPART PLUS LOIN':'NIVEAU '+a.stage+' SUR 24'})
const at=a.stage+(won?1:0)
a.settle(null,(p)=>{const vu=a.from===1&&!finLent(a)?Math.max(finLoin(a,p),at):finLoin(a,p)
const loin=Object.assign({},(a.save(p)||{}).loin,vu>0?{[finCle(a)]:vu}:{})
return{loin,record:Math.min(24,Math.max(finRecord(a,p),vu))}})
if(won)a.win()
else a.lose()}// 70-ia.js : les IA de la battle (CONTRAT §7).
// Une IA passe par la même porte que nous : une direction, A et B. Elle marche jusqu'au point avant d'y lâcher, et `ici` lui
// dit, comme à l'image sur la tête, ce que ferait A. Tout ce qu'elle sait d'un rival vient d'iaVoit. Rien ne lit p.bot : une
// IA qui tient la place d'un absent a p.level > 0 et p.bot faux.
// Techniques, jamais prêtées au niveau d'en dessous : iaNoeud (2), iaRiposte (3), iaEchange (4), iaPrevoit (5).
// pense : pas entre deux décisions ; agir : pas avant d'exécuter ; debut : pas de la première ; doute : erreur sur une armée ;
// erreur : la part des fois où elle ne voit pas ce qui crève les yeux ; de 0 à 1, c'est ce qui sépare le mieux deux niveaux.
// aveugle : la part des troupes adverses que le 4 ne voit jamais, tirée une fois par troupe. NOTE 2026-12-28 : son erreur se retirait à chaque
// décision, toutes les secondes : il ne se trompait pas, il répondait une seconde plus tard.
// reserve : énergie gardée pour répondre ; tours : pas sur lesquels elle étale une réflexion (IA_PAS.echanges affaires jouées par pas).
const IA_NIV=[null,{pense:[90,140],agir:[36,60],debut:[62,90],doute:0.5,reserve:0},{pense:[66,102],agir:[26,44],debut:[62,90],doute:0.35,reserve:0},{pense:[70,104],agir:[24,42],debut:[62,84],doute:0.25,erreur:0.5,reserve:3},{pense:[22,36],agir:[9,15],debut:[62,80],doute:0.4,aveugle:0.2,erreur:0,reserve:3,tours:1},{pense:[10,16],agir:[4,7],debut:[62,80],doute:0.05,erreur:0,reserve:3,tours:4}]// Une décision par pas, toutes IA ensemble, et dix échanges en pensée : au-delà, une IA attend son tour, ou finit au pas suivant.
// NOTE 2026-12 : avec un seul pas de huit, le 5 ne jouait que le quart de ses affaires et perdait à quatre contre le 3.
const IA_PAS={desseins:1,echanges:10}// Le niveau 3 à plus de deux. NOTE 2026-12-28 : à huit, il perdait contre le 2 (44 %) : trop de réponses oubliées, et il traversait la table pour
// viser le plus riche. Il répond, et ce détour compte moins quand la table grandit (`viser`, rivaux au-delà desquels il fond).
const IA_FOULE={erreur:0.35,assaut:7,viser:3}
const IA_LOIN=9999
const IA_PATIENCE=5 // secondes d'attente au plus pour payer une affaire
// Pas pendant lesquels aucune IA ne vise la pelote de qui n'a encore rien lâché : tout le monde voit qu'il cherche ses boutons.
// NOTE 2026-12-28 : à huit, qui regardait sans jouer était frappé à 12 s et n'avait plus de pelote à 54.
const IA_DEBUTANT=1080
const IA_APPUI=2,IA_RELACHE=6 // pas d'un appui, et pas entre deux appuis : le geste d'un humain
const IA_FIGE=180 // pas sans rien faire avant d'accepter une affaire moins bonne
// La troupe que le niveau 3 préfère envoyer à l'assaut, tirée à sa naissance : toujours le Bélier, il était la préférée de neuf gagnants sur dix.
const IA_BELLES=['belier','ourson','souris']
const IA_TACHE=170 // pas au bout desquels une tâche pas finie se rend
const IA_MEUTE=2 // camps au plus sur la même pelote avant la phase 2
// Ce que vaut chaque chose, en énergie : une seule monnaie pour comparer un nœud, une troupe et de la laine.
// Un nœud vaut l'énergie qu'il rendra tant qu'on le tient (tient : secondes), plus ce qu'il gêne et couvre (poste) : le dixième pris à
// 1:50 ne rapporte plus rien. meneur : ce qu'ajoute à un coup l'avance de celui qui le reçoit.
const IA_VAUT={tient:45,poste:3,noeudFin:0.5,laine:0.5,finLaine:0.8,chez:0.75,place:4,boite:1.4,meneur:0.8,vise:2,viseMax:25,rancune:20,foule:0.75,table:1,lasse:0.7,prive:0.6,suite:1,sur:2.5,couple:1}// Ce qui bat chaque troupe, le meilleur d'abord.
const IA_CONTRE={ourson:['herisson','souris'],herisson:['souris','belier'],souris:['ourson','souris'],belier:['herisson','souris','ourson'],ver:['souris','herisson']}
const IA_COUPLES=[['ourson','ver'],['belier','ver'],['ourson','herisson'],['ourson','belier'],['souris','belier'],['belier','herisson'],['herisson','souris'],['souris','souris']]
const IA_DIRS=autour(16).map((i)=>[Math.cos(i*Math.PI/8),Math.sin(i*Math.PI/8)])// La mémoire d'une IA, créée pleine : rien ne s'y ajoute en route (I14). `plan` : ce qu'elle a décidé, que le dessin peut
// montrer ; `but` : le point où aller, ou le pont si `plan` vaut 'couper' ; `suite` : la seconde troupe du couple. `m`, `main` : à 72, qui tient les deux autres modes.
function iaFiche(id){return{actif:0,plan:'',dessein:0,tache:0,but:-1,fil:-1,sens:1,troupe:'',suite:'',attente:0,tenu:0,bouton:'',repos:0,jx:0,jy:0,coupe:-1,cote:1,calme:0,etape:0,note:0,tour:0,mieux:-99,mn:-1,mf:-1,ms:1,mg:'',mh:'',mp:'',cible:-1,banni:-1,banniT:0,retenue:0,prete:0,oeil:0,laine:0,m:null,main:null,graine:id+1,belle:''}}// Son hasard à elle, semé une fois par a.rand : ce qu'elle décide ne dépend pas des tirages des autres.
function iaDe(q){q.graine=(Math.imul(q.graine,1103515245)+12345)>>>0
return(q.graine>>>8)/16777216}const iaEntre=(q,f)=>Math.round(f[0]+iaDe(q)*(f[1]-f[0]))
const iaVie=(t)=>t.pv.reduce((u,v)=>u+v,0)// Une personne, jamais une IA : toutes au départ sans rien avoir lâché, elles s'attendraient l'une l'autre trente secondes.
const iaDebutant=(s,n)=>s.pas<IA_DEBUTANT&&n>=0&&s.res.pts[n][2]===0&&s.pts[n].de>=0&&!(s.ia[s.pts[n].de]&&s.ia[s.pts[n].de].actif)&&!iaLaches(s.pl[s.pts[n].de])// Toujours la même réponse pour la même troupe, sans rien retenir : un mélange de son numéro et de l'œil de cette IA.
const iaRemarque=(q,n)=>(Math.imul((n*7919+q.oeil)>>>0,2654435761)>>>0)/4294967296>=IA_NIV[q.actif].aveugle// Une IA qui tient la place d'un absent ne ferme pas à sa place le choix de la troupe forte : jamais un troisième lâcher de la même.
// Toutes à deux lâchers, elle joue quand même : une place prêtée qui ne fait plus rien coûterait plus cher.
const iaPermises=(q,f,l)=>{if(!q.prete||f.prefere)return l
const m=l.filter((g)=>f.laches[g]<PREFERE-1)
return m.length?m:l}// ----- Ce qu'elle voit -----
// Ce que verrait le joueur assis à cette place. Ni l'appui gardé d'un rival, ni son objet d'avance, ni le fil qu'il vise, ni
// ce que pense une autre IA, ni qui est humain. L'énergie est dessinée autour de chaque bulle : elle se lit.
function iaVoit(s,a,id){const f=s.pl[id],v={id,s,a,f,q:s.ia[id],niv:s.ia[id].actif||3,energie:f.energie,miens:[],tenus:0,tr:[],rivaux:[],laine:0}
s.pts.forEach((p,n)=>{if(p.de===PERSONNE||!amis(a,id,p.de))return
v.miens.push(n)
if(p.de===id){v.laine+=p.laine;if(s.res.pts[n][2]===1)v.tenus++}})
for(const t of s.tr){if(t.tombe>0||t.f<0)continue// Une troupe qui s'est retournée pour se défendre reprendra sa route : c'est elle qui compte.
v.tr.push({n:t.n,de:t.de,g:t.g,f:t.f,u:t.u,sens:t.dos?-t.sens:t.sens,pv:iaVie(t),max:t.max,tetes:t.pv.length,cape:t.cape,ami:amis(a,id,t.de)})}for(let j=0;j<s.pl.length;j++){const r=s.pl[j]
if(r.sorti||amis(a,id,j))continue
v.rivaux.push({id:j,energie:r.energie,prefere:r.prefere,chez:r.chez,perdue:r.perdue})}return v}// Une troupe passe-t-elle ce point sans s'y arrêter ? Le Bouton, ce qui n'a plus de laine, un point de son camp.
const iaFranchit=(s,a,n,de)=>s.res.pts[n][2]===2||s.pts[n].laine<=0||(s.pts[n].de!==PERSONNE&&amis(a,s.pts[n].de,de))// Le chemin que suivrait une troupe de `de` partie en { f, u, sens } : ses morceaux, jusqu'au premier point à prendre.
// depuis : mailles déjà faites au début du morceau. Trois points franchis au plus : au-delà, trop de choses auront changé.
function iaTrace(s,a,de,f,u,sens){const pas=[]
let L=0,fil=f,v=sens,ou=u,n=-1
for(let i=0;i<4;i++){pas.push({f:fil,sens:v,u0:ou,depuis:L})
L+=v>0?long(s,fil)-ou:ou
n=boutDe(s,fil,v)
if(!iaFranchit(s,a,n,de))return{pas,L,but:n,stop:true}
const x=resSuite(s,fil,v)
if(!x||x.f<0||!resPasse(s,x.f,x.sens))break
fil=x.f
v=x.sens
ou=v>0?0:long(s,fil)}return{pas,L,but:n,stop:false}}// Un point pris, la troupe continue : la pelote rivale qu'elle trouverait ensuite, ou -1. C'est par les nœuds qu'on assiège.
function iaApres(s,a,de,w){const p=w.pas[w.pas.length-1],x=w.stop?resSuite(s,p.f,p.sens):null
if(!x||x.f<0||!resPasse(s,x.f,x.sens))return-1
const o=iaTrace(s,a,de,x.f,x.sens>0?0:long(s,x.f),x.sens)
return o.stop&&s.res.pts[o.but][2]===0&&s.pts[o.but].de!==PERSONNE?o.but:-1}// ----- Aller quelque part -----
// Mailles de marche de tout point jusqu'au point `n`. Un pont ouvert ne se passe pas, un pont annoncé non plus : se tenir sur
// un fil qui tremble est interdit à toutes. Une troupe rivale sur un fil : le détour vaut six mailles, pas une chute de 0,8 s.
function iaChamp(s,a,id,n){const d=s.res.pts.map(()=>IA_LOIN),prix=s.res.fils.map((q)=>q[2])
for(const p of s.ponts)if(p.etat===2||(p.etat===1&&p.par!==id))prix[p.f]+=60
if(s.pl[id].repit<=0)for(const t of s.tr)if(t.f>=0&&!amis(a,id,t.de))prix[t.f]+=4
for(const m of s.mi)if(m.f>=0)prix[m.f]+=4
d[n]=0
for(let i=0,bouge=true;bouge&&i<d.length;i++){bouge=false
s.res.fils.forEach((q,f)=>{if(d[q[1]]+prix[f]<d[q[0]]){d[q[0]]=d[q[1]]+prix[f];bouge=true}if(d[q[0]]+prix[f]<d[q[1]]){d[q[1]]=d[q[0]]+prix[f];bouge=true}})}return{d,prix}}// La direction qui, à un point, vise ce fil : son départ, puis sa corde, puis un tour d'horizon. Un fil tout proche d'un autre
// ne s'attrape pas toujours par sa tangente (gestes.md §4, 60 degrés et 7 de marge).
function iaPousse(s,n,f,sens){const l=long(s,f),avant=-1,essais=[resDir(s,f,sens>0?0:l,sens),resDir(s,f,l/2,sens)]
for(const[x,y]of essais)if(resVise(s,n,x,y,avant)===f)return[x,y]
for(const[x,y]of IA_DIRS)if(resVise(s,n,x,y,avant)===f)return[x,y]
return essais[0]}// Un pouce qui ne bouge pas ne repart pas : arrivée à un point, la même poussée n'y fait plus rien. Elle relâche donc un pas,
// comme nous, avant de pousser encore du même côté ou de faire demi-tour.
const iaNeuf=(m,d)=>{const c=m.cap
return(c[0]||c[1])&&c[0]*d[0]+c[1]*d[1]>0.6*Math.sqrt((c[0]*c[0]+c[1]*c[1])*(d[0]*d[0]+d[1]*d[1]))?[0,0]:d}
const iaSens=(s,m,sens)=>(m.sens!==sens&&(m.cap[0]||m.cap[1])?[0,0]:resDir(s,m.f,m.u,sens))// Direction à pousser vers le point n (contrat §4.8) ; [0, 0] quand elle y est, ou assez près pour s'y laisser glisser.
function iaVa(s,a,id,n){const m=s.pl[id]
if(n<0||(m.f<0&&m.n===n))return[0,0]
const c=iaChamp(s,a,id,n)
if(m.f>=0){const q=s.res.fils[m.f],av=c.d[q[1]]+q[2]-m.u,ar=c.d[q[0]]+m.u
const sens=av<=ar?1:-1
return boutDe(s,m.f,sens)===n&&(sens>0?q[2]-m.u:m.u)<0.9?[0,0]:iaSens(s,m,sens)}let bon=null,min=IA_LOIN*2
for(const o of resSorties(s,m.n)){const t=c.d[boutDe(s,o.f,o.sens)]+c.prix[o.f]
if(t<min){min=t;bon=o}}return bon?iaNeuf(m,iaPousse(s,m.n,bon.f,bon.sens)):[0,0]}function iaVaSur(s,a,id,f,u){const m=s.pl[id]
if(m.f===f)return Math.abs(m.u-u)<0.25?[0,0]:iaSens(s,m,u>m.u?1:-1)
const l=long(s,f),n=u<l/2?departDe(s,f,1):departDe(s,f,-1)
if(m.f<0&&m.n===n)return iaNeuf(m,iaPousse(s,n,f,u<l/2?1:-1))
return iaVa(s,a,id,n)}function iaMarche(s,a,id){const m=s.pl[id]
if(m.f<0)return iaChamp(s,a,id,m.n).d
const q=s.res.fils[m.f],u=iaChamp(s,a,id,q[0]).d,v=iaChamp(s,a,id,q[1]).d
return u.map((x,n)=>Math.min(x+m.u,v[n]+q[2]-m.u))}// ----- Ses voies : d'où elle peut lâcher, vers quoi, et qui s'y trouve -----
// Une voie : le point de départ `n`, le fil, le sens, `L` mailles jusqu'au point `but`, `foes` et `amis` : les troupes déjà
// dessus, `x` leur distance au départ, `vers` 1 si elles s'éloignent de moi. `marche` : mailles de mon Skin jusqu'à `n`.
function iaVoies(v){const{s,a,id}=v,marche=iaMarche(s,a,id),voies=[]
for(const n of v.miens){if(marche[n]>60)continue
for(const o of resSorties(s,n)){if(!resPasse(s,o.f,o.sens))continue
const pont=pontDe(s,o.f)
if(pont&&(pont.etat===1||pont.etat===2))continue // jamais une troupe vers un fil coupé
const t=iaTrace(s,a,id,o.f,o.sens>0?0:long(s,o.f),o.sens),but=s.pts[t.but]
const w={n,f:o.f,sens:o.sens,L:t.L,but:t.but,stop:t.stop,de:but.de,sorte:s.res.pts[t.but][2],laine:but.laine,abri:but.abri,marche:marche[n],pas:t.pas,foes:[],amis:[],boite:false,apres:-1}
if(w.stop&&w.sorte===1)w.apres=iaApres(s,a,id,t)
w.boite=t.pas.some((p,i)=>i>0&&s.boites.some((b)=>b.t<=0&&b.n===departDe(s,p.f,p.sens)))||s.boites.some((b)=>b.t<=60&&b.n===t.but)
for(const u of v.tr)for(const p of t.pas){if(p.f!==u.f)continue
const x=p.depuis+(p.sens>0?u.u-p.u0:p.u0-u.u)
;(u.ami?w.amis:w.foes).push({t:u,x:Math.max(0,x),vers:u.sens===p.sens?1:-1})
break}voies.push(w)}}return voies}// Ce qui marche sur un point de mon camp : où, dans combien de mailles, et sa force. Les plus pressées d'abord.
function iaMenaces(v){const{s,a,id}=v,liste=[]
for(const t of v.tr){if(t.ami)continue
const w=iaTrace(s,a,t.de,t.f,t.u,t.sens)
if(!w.stop||s.pts[w.but].de===PERSONNE||!amis(a,id,s.pts[w.but].de))continue
const moi=s.pts[w.but].de===id,pelote=s.res.pts[w.but][2]===0
if(!moi&&w.L>8)continue // un allié s'occupe d'abord de chez lui
liste.push({t,n:w.but,d:w.L,quand:w.L/TROUPE[t.g].vit,vaut:prixDe(t.g)*Math.min(1,t.pv/(t.max*t.tetes))*(pelote?1.5:1)*(moi?1:0.6)})}return liste.sort((x,y)=>x.quand-y.quand)}// Un rival déjà visé par assez d'autres : on ne s'y met pas à trois avant la fin.
function iaMeute(v,but){if(v.s.phase>1)return false
const camps=[]
for(const t of v.tr){if(t.ami||camps.includes(t.de)||t.de===v.s.pts[but].de)continue
const w=iaTrace(v.s,v.a,t.de,t.f,t.u,t.sens)
if(w.stop&&w.but===but)camps.push(t.de)}return camps.length>=IA_MEUTE}// ----- L'échange en pensée -----
const iaCorps=(g,cote,x,pv,tetes,attend)=>({g,T:TROUPE[g],cote,x,pv,pv0:pv,tete:Math.max(1,pv/tetes),prix:prixDe(g),attend,repos:0,contact:false})
const iaNeuve=(v,g,cote,x,attend)=>{const T=TROUPE[g],p=cote>0&&(v.f.prefere===g||v.f.laches[g]>=PREFERE-1&&!v.f.prefere)?T.prefere:{},n=T.tetes+(p.tetes||0)
return iaCorps(g,cote,x,(T.pv+(p.pv||0))*n,n,attend)}// Joue le combat d'une voie, demi-seconde par demi-seconde, 24 s au plus et 12 troupes : les miennes partent de 0, les leurs
// du bout. plan : { voie, envoi: [clés], riposte: [clés], doute }. Rend ce qui a changé des deux côtés, en énergie et en laine.
function iaEchange(vue,plan){const{s}=vue,w=plan.voie,e=s.res.e,L=w.L,gens=[],but={laine:w.laine,ote:0},moi=s.pts[w.n],chez={ote:0}// Une troupe rivale qui s'éloigne de moi va se battre plus loin : on la trouvera là où elle est, sans qu'elle revienne.
for(const o of w.amis)if(gens.length<12&&o.vers>0)gens.push(iaCorps(o.t.g,1,o.x,o.t.pv,o.t.tetes,0))
for(const o of w.foes)if(gens.length<12){const c=iaCorps(o.t.g,-1,o.x,o.t.pv*(plan.doute||1),o.t.tetes,0);c.fixe=o.vers>0;gens.push(c)}plan.envoi.forEach((g,i)=>{if(gens.length<12)gens.push(iaNeuve(vue,g,1,0,Math.round(Math.max(w.marche/4,(plan.delai||0)*2))+i))})
;(plan.riposte||[]).forEach((g,i)=>{if(gens.length<12)gens.push(iaNeuve(vue,g,-1,L,2+Math.round(w.marche/4)+i))})
const tireBut=w.stop&&w.de!==PERSONNE,tireMoi=moi.de!==PERSONNE
let tirBut=0,tirMoi=0,pris=0,t=0
for(;t<48;t++){let front=-1,foe=L+99,vifs=0
for(const c of gens)if(c.pv>0&&c.attend<=t){if(c.cote>0){vifs|=1;if(c.x>front)front=c.x}else{vifs|=2;if(c.x<foe)foe=c.x}}else if(c.pv>0)vifs|=4
if(!vifs||(vifs===1&&(pris||!w.stop)))break
for(const c of gens){if(c.pv<=0||c.attend>t)continue
let cible=null,d=99
for(const o of gens){if(o.cote===c.cote||o.pv<=0||o.attend>t)continue
let k=(o.x-c.x)*c.cote
if(k<-e)continue
k=Math.max(0,k)
if(c.g==='souris'&&o.g==='herisson')k=Math.max(0,k-FILE.souris)
if(c.g==='belier'&&k>e)continue
if(k<d){d=k;cible=o}}if(c.g==='ver'&&!(t&1)){const o=gens.find((x)=>x!==c&&x.cote===c.cote&&x.g!=='ver'&&x.pv>0&&x.pv<x.pv0&&Math.abs(x.x-c.x)<=FILE.ver*e+0.1)
if(o)o.pv=Math.min(o.pv0,o.pv+SOIN.pv)}const loin=e+c.T.loin,mur=c.cote>0?L-c.x:c.x,touche=cible&&d<=loin
c.contact=!!touche||(mur<=loin&&(c.cote>0?w.stop&&!pris:true))
if(!c.contact){if(c.fixe)continue
let pasMax=c.T.vit/2
if(c.g!=='souris')for(const o of gens)if(o!==c&&o.cote===c.cote&&o.pv>0&&o.attend<=t&&o.g!=='souris'){const k=(o.x-c.x)*c.cote
if(k>0||(k===0&&o.attend<c.attend))pasMax=Math.min(pasMax,Math.max(0,k-e))}c.x+=c.cote*Math.min(pasMax,Math.max(0,mur-e))
c.repos=Math.min(c.repos,1)
continue}if(--c.repos>0)continue
c.repos=c.T.repos/18
const tetes=Math.ceil(c.pv/c.tete-0.01)
if(touche){const n=c.T.coup*(c.T.proie===cible.g?3:1)
for(let i=0;i<tetes*(cible.g==='souris'&&c.T.fauche||1)&&cible.pv>0;i++)cible.pv-=Math.min(n,cible.pv-cible.tete*(Math.ceil(cible.pv/cible.tete-0.01)-1))}else{const n=Math.min(c.T.bande||99,c.T.laine*tetes)
if(c.cote>0){const k=Math.min(n,but.laine);but.laine-=k;but.ote+=k;if(but.laine<=0&&!pris)pris=t+1}else chez.ote+=n}}// Le Ver recoud ce qui marche juste devant lui, un point par seconde.
if(t%2)for(const c of gens)if(c.g==='ver'&&c.pv>0&&c.attend<=t){const o=gens.find((x)=>x!==c&&x.cote===c.cote&&x.g!=='ver'&&x.pv>0&&x.pv<x.pv0&&Math.abs(x.x-c.x)<=FILE.ver*e)
if(o)o.pv=Math.min(o.pv0,o.pv+SOIN.pv)}if(tireBut&&!pris&&front>=0&&++tirBut>=(w.sorte?3:2)&&L-front<=e+(w.sorte?NOEUD.portee:PELOTE.portee)){tirBut=0
const c=gens.find((o)=>o.cote>0&&o.pv>0&&o.x===front)
if(c)c.pv--}if(tireMoi&&foe<L+9&&++tirMoi>=(s.res.pts[w.n][2]?3:2)&&foe<=e+(s.res.pts[w.n][2]?NOEUD.portee:PELOTE.portee)){tirMoi=0
const c=gens.find((o)=>o.cote<0&&o.pv>0&&o.x===foe)
if(c)c.pv--}}let perdu=0,gagne=0,reste=0
for(const c of gens){const k=c.prix*(1-Math.max(0,c.pv)/c.pv0)
if(c.cote>0){perdu+=k;reste+=c.prix-k}else gagne+=k}return{perdu,gagne,reste,laine:but.ote,chez:Math.min(chez.ote,moi.laine),pris:!!pris,temps:t/2}}// ----- Ce que vaut une affaire -----
// À deux, tout ce que l'autre perd est pour moi. À plusieurs, je n'en ai que ma part : défaire une troupe qui passait pour un autre
// coûte à celui qui s'en charge et profite à toute la table.
const iaPart=(v)=>1/Math.max(1,Math.sqrt(v.rivaux.filter((r)=>!r.perdue).length*IA_VAUT.table))// Une pelote plus maigre que la mienne ne me rend rien (regNourrit) : la frapper ne sert qu'à la table.
const iaVol=(v,n)=>iaPart(v)+(regNourrit(v.s,v.id,v.s.pts[n].laine)?volDe(v.a,v.f.voleur===v.s.pts[n].de):0)
function iaNoeudVaut(v){const{s}=v,n=Math.min(4,v.tenus)
if(s.phase>1)return s.rythme>1?0:IA_VAUT.poste
const plus=n<4?ENERGIE.bonus[n+1]-ENERGIE.bonus[n]:0,reste=(s.fin0-s.pas)/PAS_S
return plus*PAS_S/ENERGIE.periode*Math.min(IA_VAUT.tient,reste)+IA_VAUT.poste+(reste<20?NOEUD.finMax*IA_VAUT.noeudFin:0)}// Frapper celui qui mène vaut plus, celui qui coule vaut moins, et moins encore si d'autres sont déjà chez lui : personne ne se
// fait achever par toute la table, et le premier n'est jamais tranquille.
function iaVise(v,but){const de=v.s.pts[but].de,l=(id)=>v.s.pts[v.s.pl[id].chez].laine
if(de<0||v.rivaux.length<2)return 1
const moy=v.rivaux.reduce((n,r)=>n+(r.perdue?0:l(r.id)),l(v.id))/(v.rivaux.length+1),autres=v.tr.some((t)=>!t.ami&&t.de!==de&&t.f>=0&&boutDe(v.s,t.f,t.sens)===but)
return borne(1+IA_VAUT.meneur*(v.s.pts[but].laine-moy)/Math.max(8,moy),0.6,1.6)*(autres?IA_VAUT.foule:1)}// La note d'un échange, en énergie. Un nœud pris vaut moins quand on en tient déjà ; la laine d'un rival vaut double à qui la
// vole ; en phase 0, sa pelote ne descend pas sous le garde-fou, et frapper plus longtemps n'y rapporte rien.
function iaNote(v,w,r){const{s,a}=v,fin=s.phase>1,l=fin?IA_VAUT.finLaine:IA_VAUT.laine
let n=r.gagne*iaPart(v)-r.perdu
if(w.stop&&w.sorte===0&&w.de!==PERSONNE){const garde=s.phase===0?Math.max(0,w.laine-Math.ceil((s.pts[w.but].max-PELOTE.plus)*PELOTE.garde)):w.laine
n+=Math.min(garde,r.laine)*l*iaVol(v,w.but)/1.5*iaVise(v,w.but)
if(r.pris&&garde===w.laine)n+=IA_VAUT.place}else if(w.stop&&r.pris)n+=iaNoeudVaut(v)*(w.de===PERSONNE?1:1+IA_VAUT.prive*iaPart(v))
if(r.pris&&w.apres>=0&&!iaDebutant(s,w.apres))n+=l*r.reste*IA_VAUT.suite*(s.phase?1.1:0.5)*iaVise(v,w.apres)
if(w.boite&&r.reste>0)n+=IA_VAUT.boite
if(r.chez)n-=s.pts[w.n].de===PERSONNE?0:s.res.pts[w.n][2]===0?r.chez*IA_VAUT.chez*(fin?1.2:1):iaNoeudVaut(v)*Math.min(1,r.chez/Math.max(1,s.pts[w.n].laine))*1.3
return n}// L'énergie est ce qui manque toujours : une affaire se juge par point dépensé, sinon la moins chère passe à chaque fois et rien
// de grand ne se prépare.
const iaRend=(c)=>26/(26+Math.max(c.w.marche/SKIN.vit[3],c.delai)+c.temps*0.5)*6/(2+iaPrix(c.envoi))// Secondes avant de pouvoir payer. Attendre deux secondes la bonne troupe vaut mieux que lâcher tout de suite la mauvaise.
const iaDelai=(v,prix)=>Math.max(0,prix-v.energie)*v.gain
const iaPlace=(s,a,id)=>trpDe(s,id).length<PLAFOND.troupes[a.players.length]
const iaEntrer=(v,w,g)=>trpEntre(v.s,v.a,{n:0,de:v.id,g},w.f,w.sens)
const iaTrajet=(w,g)=>w.marche/SKIN.vit[3]+w.L/TROUPE[g].vit
const iaDefait=(g,laine)=>{const T=TROUPE[g];return Math.ceil(laine/Math.min(T.bande||99,T.laine*T.tetes))*T.repos/PAS_S}// La troupe qu'elle veut pour préférée : au troisième lâcher le choix se ferme, et les Souris, bonnes à tout au début, le
// fermeraient toujours. 2 : le Bélier, sans y penser. 3 : ce qui bat ce que le voisin lâche le plus. 4 : son couple. 5 : ce qui
// bat la préférée du voisin, dès qu'il en a une.
function iaGout(v){const ok=(g)=>(v.ouvertes.includes(g)?g:'')
if(v.f.prefere||v.q.actif<2)return''
if(v.q.actif===2)return ok('belier')
if(v.q.actif===4)return ok(['ourson','herisson','belier'][v.id%3===0?0:v.id%3])
const pres=v.rivaux.filter((r)=>!r.perdue).sort((x,y)=>iaLointain(v,x)-iaLointain(v,y))[0]
let g=pres?pres.prefere:''
if(!g&&pres&&v.q.actif===3)g=RONDE.reduce((b,k)=>{const n=v.tr.filter((t)=>t.de===pres.id&&t.g===k).length;return n>b[1]?[k,n]:b},['',0])[0]
return g?ok(IA_CONTRE[g][0])||'attend':''}const iaLointain=(v,r)=>{const x=resPt(v.s,r.chez),y=resPt(v.s,v.f.chez);return Math.abs(x[0]-y[0])+Math.abs(x[1]-y[1])}// Un goût départage deux affaires voisines, il n'en fait pas prendre une mauvaise : un 4 forcé à sa troupe perdait 9 duels sur 10
// contre le 3. Une IA se lasse aussi de ce qu'elle lâche trop : une table qui ne voit passer qu'une troupe s'ennuie, et la sienne se
// contre d'avance.
function iaPenche(v,g,gout){// Le 3 garde le troisième lâcher pour sa belle : prendre des nœuds au Bélier donnait la même cape à toute la table.
if(v.q.actif===3&&!v.f.prefere&&g!==v.q.belle&&v.f.laches[g]===PREFERE-1&&v.ouvertes.includes(v.q.belle))return 0.35
const n=iaLaches(v.f),trop=n>5&&v.q.actif>2?Math.max(0,v.f.laches[g]/n-0.3):0
return(g===gout?(v.q.actif===2?1.25:1.15):gout==='attend'&&v.f.laches[g]===PREFERE-1?0.7:1)*(1-trop*IA_VAUT.lasse)}// iaNoeud, la technique du 2 : le nœud qui rapporte le plus par seconde, et la troupe qui le prend au meilleur prix.
function iaNoeud(v,voies,budget){const gout=iaGout(v)
let bon=null
for(const w of voies){if(!w.stop||w.sorte!==1||w.abri>0||w.but===v.q.banni)continue
if(w.amis.some((o)=>o.vers>0))continue // déjà en route
if(w.foes.some((o)=>o.vers>0)&&iaDe(v.q)>0.25)continue
const face=w.foes.filter((o)=>o.vers<0).sort((x,y)=>x.x-y.x)[0]
for(const g of v.ouvertes){if(g==='ver'||prixDe(g)>budget||!iaEntrer(v,w,g))continue
const note=iaNoeudVaut(v)*(w.de===PERSONNE?1:1.2)/(iaTrajet(w,g)+iaDefait(g,w.laine)+prixDe(g)*0.8)*iaPenche(v,g,gout)*(!face?1:IA_CONTRE[face.t.g][0]===g?1.5:g==='belier'?0.5:1)
if(!bon||note>bon.note)bon={w,g,note}}}return bon}// iaRiposte, la technique du 3 : la troupe qui bat ce qui arrive, lâchée du point menacé, sur le fil par où elle vient.
function iaRiposte(v,voies,loin,dabord){const liste=iaMenaces(v),chez=(m)=>(v.s.res.pts[m.n][2]===0?0:1)
for(const m of dabord?liste.filter((x)=>x.quand<=loin).sort((x,y)=>chez(x)-chez(y)||x.quand-y.quand):liste){if(m.quand>loin)break// À la fin un nœud ne vaut plus une troupe : seule la pelote se défend.
const pelote=v.s.res.pts[m.n][2]===0
if(!pelote&&v.s.phase>1)continue
let bon=null
for(const w of voies){const o=w.foes.find((x)=>x.t.n===m.t.n)
if(!o||o.vers>0)continue
const contre=IA_CONTRE[m.t.g]// Une réponse déjà partie suffit : la même menace ne se paie pas deux fois.
if(w.amis.some((x)=>contre.includes(x.t.g)&&x.x<o.x+4)){bon=null;break}const retard=w.marche/SKIN.vit[3]-m.quand
contre.forEach((g,i)=>{if(!v.ouvertes.includes(g)||!iaEntrer(v,w,g))return
const tard=Math.max(retard,iaDelai(v,prixDe(g))-m.quand)
if(tard>(pelote?3:0.5))return// Pour un nœud, l'Ourson arrive trop tard et coûte trop : des Souris contre des Souris, le nœud qui tire fait la différence
// (mesuré : 0 partie sur 24 contre le 2 sans elles).
const note=m.vaut-(g===m.t.g&&!pelote?-1:i*1.5)-Math.max(0,tard)*0.8-w.marche*0.05-(w.n===m.n?0:0.5)
if(!bon||note>bon.note)bon={w,g,note}})}if(bon)return bon}return null}// Ce que la pelote au point n a de plus que celles des autres rivaux. NOTE 2026-12-28 : sans elle, le niveau 3 frappait au plus près sans regarder
// qui mène ; celui qu'un complice épargnait finissait devant tous 14 fois sur 14, et celui qu'on visait coulait seul (test-noeuds-saboteurs).
function iaDepasse(v,n){const l=(r)=>v.s.pts[v.s.pl[r.id].chez].laine,m=v.rivaux.filter((r)=>!r.perdue&&r.id!==v.s.pts[n].de)
return m.length?v.s.pts[n].laine-m.reduce((t,r)=>t+l(r),0)/m.length:0}// Qui me frappe, ou marche sur moi, a dépensé chez moi : le 3 lui rend ses coups, sinon celui qu'on harcèle ne fait que se défendre et finit dernier.
// Pas à plus pauvre que lui : il n'y volerait rien, et qui se sacrifie pour un ami occupait ainsi toute la table loin de lui.
function iaRancune(v){const chez=v.f.chez,l=v.s.pts[chez].ote.map((o)=>o[0]).concat(v.f.voleur>=0&&!v.s.pl[v.f.voleur].sorti?v.f.voleur:[])
return l.concat(iaMenaces(v).filter((m)=>m.n===chez).map((m)=>m.t.de)).filter((i)=>i>=0&&regNourrit(v.s,v.id,v.s.pts[v.s.pl[i].chez].laine))}function iaAssaut(v,voies,g){const rancune=v.q.actif>2?iaRancune(v):[],loin=IA_VAUT.viseMax*Math.min(1,IA_FOULE.viser/Math.max(1,v.rivaux.length))
let bon=null
for(const w of voies){if(!w.stop||(w.sorte!==0&&w.apres<0)||w.abri>0||iaDebutant(v.s,w.apres<0?w.but:w.apres)||iaMeute(v,w.apres<0?w.but:w.apres)||!iaEntrer(v,w,g))continue
const note=(w.apres<0?0:-8-w.laine)-w.L-w.marche*0.4-w.foes.length*3+(v.q.actif>2?borne(IA_VAUT.vise*iaDepasse(v,w.apres<0?w.but:w.apres),-loin,loin):0)+(rancune.includes(v.s.pts[w.apres<0?w.but:w.apres].de)?IA_VAUT.rancune:0)
if(!bon||note>bon.note)bon={w,g,note}}return bon}// ----- Couper un pont -----
// Le meilleur pont à couper : { f, cote, note }. On attend du côté où l'armée n'est pas encore : une bête qui me touche annule
// tout. devine : pas d'avance avec lesquels elle calcule ; à 0 (niveau 3), elle ne part que quand l'armée est déjà dessus.
function iaPont(v,marche,devine){const{s,a,id}=v
let bon=null
if(v.f.ciseaux>0||v.energie<PONT.prix||v.f.assis>0)return null
for(const p of s.ponts){if(p.etat!==0)continue
const l=long(s,p.f),bout=[marche[departDe(s,p.f,1)],marche[departDe(s,p.f,-1)]]
for(const cote of[1,-1]){ // cote : le sens où marche l'armée
const va=bout[cote>0?1:0]+l*PONT.de,quand=va/SKIN.vit[3]+(devine?signe(a,PONT.annonce)/PAS_S:0)
let note=0
for(const t of v.tr){if(t.f!==p.f&&!devine)continue
const w=t.f===p.f?{pas:[{f:t.f,sens:t.sens,u0:t.u,depuis:0}],but:boutDe(s,t.f,t.sens)}:iaTrace(s,a,t.de,t.f,t.u,t.sens)
const k=w.pas.find((x)=>x.f===p.f)
if(!k)continue
const u=k.sens>0?k.u0:l-k.u0,vit=TROUPE[t.g].vit,entre=(k.depuis+l*PONT.de-u)/vit,sort=(k.depuis+l*PONT.a-u)/vit
const dessus=devine?sort-(s.res.e*SKIN.touche+1)/vit>quand+0.3&&entre<quand+2:u>l*PONT.de&&u<l*PONT.a
if(!dessus)continue
if(t.ami){note-=9;continue}if(k.sens!==cote){note-=1;continue}const chute=Math.min(1,t.max*t.tetes*0.5/Math.max(1,t.pv)),chezMoi=s.pts[w.but].de!==PERSONNE&&amis(a,id,s.pts[w.but].de)
note+=prixDe(t.g)*(chute+0.4)*(chezMoi?1:0.4)}note-=PONT.prix*0.8+va*0.06
if(note>0.5&&(!bon||note>bon.note))bon={f:p.f,cote,note}}}return bon}// Est-ce le moment d'appuyer ? Au pas où le fil cédera, l'armée doit être dessus sans m'avoir touché.
function iaCede(v,f,devine){const{s,a}=v,l=long(s,f),n=devine?signe(a,PONT.annonce)/PAS_S:0,moi=v.f.u
let sur=0,pres=99
for(const t of v.tr){if(t.f!==f)continue
const u=t.u+(t.plante?0:t.sens*TROUPE[t.g].vit*n)
if(u<l*PONT.de+0.2||u>l*PONT.a-0.2){if(!t.ami)pres=Math.min(pres,Math.abs(t.u-moi));continue}if(t.ami)return{sur:-9,pres}
sur+=prixDe(t.g)
pres=Math.min(pres,Math.abs(t.u-moi),(t.u-moi)*(u-moi)<0?0:Math.abs(u-moi))}return{sur,pres}}// ----- Prendre une décision -----
function iaPrend(q,plan,w,g,suite){q.plan=plan
q.but=w.n
q.fil=w.f
q.sens=w.sens
q.cible=w.but
q.troupe=g
q.suite=suite||''
q.attente=iaEntre(q,IA_NIV[q.actif].agir)
q.tache=0
q.etape=0}function iaCoupe(q,c){q.plan='couper'
q.fil=c.f
q.cote=c.cote
q.troupe=''
q.suite=''
q.but=-1
q.tache=0
q.attente=0
q.etape=0}// Rien à faire de mieux : se poster au point de son camp d'où elle peut répondre ou frapper le plus vite.
function iaPoste(v,voies){const q=v.q,s=v.s,fort=voies.filter((w)=>w.stop&&w.sorte<2)
if(!fort.length)return
const f=s.pl[v.id],ici=f.f<0?f.n:-1
let bon=null,min=IA_LOIN
for(const w of fort){// Plantée là trois secondes, elle va voir ailleurs : un Skin immobile a l'air en panne.
if(w.n===ici&&q.calme>90)continue
const k=w.L+w.marche*0.3+(w.sorte===0?0:3)+(w.foes.length?-6:0)+iaDe(q)*2
if(k<min){min=k;bon=w}}if(!bon&&ici>=0){ // un seul point à soi : elle fait les cent pas à son bord, prête à y revenir
const w=fort[Math.floor(iaDe(q)*fort.length)]
q.plan='attirer'
q.etape=q.tache=0
q.but=ici
q.fil=w.f
q.sens=w.sens
q.troupe=q.suite=''}if(!bon||bon.n===ici)return
q.plan='attirer'
q.etape=0
q.but=bon.n
q.fil=-1
q.troupe=''
q.suite=''
q.tache=0}// 1, la flâneuse : elle lâche dès qu'elle peut payer, n'importe quoi, sur un fil pris au hasard près d'elle.
function iaFlane(v,voies){const q=v.q,pres=voies.filter((w)=>w.marche<14||w.n===v.f.n),g=v.ouvertes[Math.floor(iaDe(q)*v.ouvertes.length)]
if(!pres.length)return
const w=pres[Math.floor(iaDe(q)*pres.length)]
if((iaLaches(v.f)&&iaDe(q)<0.45)||prixDe(g)>v.energie||!iaEntrer(v,w,g)){ // elle se promène, sans rien préparer
const loin=pres.filter((o)=>o.n!==v.f.n)
iaPoste(v,loin.length?[loin[Math.floor(iaDe(q)*loin.length)]]:pres)
return}iaPrend(q,'prendre',w,g)}// 2, la tricoteuse : des nœuds, encore des nœuds, et rien en défense. Elle n'attaque une pelote qu'à la fin, ou quand ses mains
// débordent d'énergie : assise sur dix points, elle passait une demi-minute sans rien lâcher.
function iaTricote(v,voies){const n=iaNoeud(v,voies,v.energie)
if(n&&(v.s.phase<2||iaDe(v.q)<0.35))return iaPrend(v.q,'prendre',n.w,n.g)
if(v.s.phase>1||v.energie>=9.5){const g=v.ouvertes.includes('belier')&&iaDe(v.q)<0.6?'belier':v.ouvertes[Math.floor(iaDe(v.q)*v.ouvertes.length)],w=v.energie>=prixDe(g)&&iaAssaut(v,voies,g)
if(w)return iaPrend(v.q,v.s.phase>1?'finir':'attaquer',w.w,g)}iaPoste(v,voies)}// 3, la riposteuse : d'abord répondre à ce qui vient, puis un nœud en gardant de quoi répondre, puis l'assaut quand elle est pleine.
function iaReplique(v,voies){const q=v.q,fin=v.s.phase>1,foule=v.rivaux.filter((x)=>!x.perdue).length>1,r=iaDe(q)<(foule?IA_FOULE.erreur:IA_NIV[3].erreur)?null:iaRiposte(v,voies,fin?3:4.5,foule)
if(r)return iaPrend(q,'riposter',r.w,r.g)
const pont=iaPont(v,iaMarche(v.s,v.a,v.id),iaDe(q)<0.33)     // une fois sur trois elle part avant l'armée : sans cela elle arrivait toujours trop tard
if(pont&&pont.note>2.5)return iaCoupe(q,pont)
const n=iaNoeud(v,voies,v.energie)
if(n&&!fin)return iaPrend(q,'prendre',n.w,n.g)
if(v.energie>=(fin?4:foule?IA_FOULE.assaut:7)){const g=v.ouvertes.includes(q.belle)&&iaDe(q)<0.65?q.belle:v.ouvertes.includes('belier')&&iaDe(q)<0.5?'belier':v.ouvertes.includes('ourson')?'ourson':v.ouvertes[0],w=iaAssaut(v,voies,g)
if(w)return iaPrend(q,fin?'finir':'attaquer',w.w,g,v.energie>=prixDe(g)+3.5&&v.ouvertes.includes('herisson')?'herisson':'')}iaPoste(v,voies)}// ----- Compter l'échange (4), prévoir la réponse (5) -----
const iaPrix=(l)=>l.reduce((u,g)=>u+prixDe(g),0)// Ce qui se lâche avec bon sens sur cette voie, et une première note grossière : elle choisit les échanges à jouer en pensée.
function iaEnvois(v,w){const liste=[],rival=w.de!==PERSONNE,face=w.foes.filter((o)=>o.vers<0).sort((x,y)=>x.x-y.x)[0],pousse=w.amis.some((o)=>o.vers>0)
const met=(envoi,note)=>{if(envoi.some((g)=>!v.ouvertes.includes(g))||iaDelai(v,iaPrix(envoi))>IA_PATIENCE||!iaEntrer(v,w,envoi[0]))return
liste.push({w,envoi,delai:iaDelai(v,iaPrix(envoi)),note:note-iaDelai(v,iaPrix(envoi))*0.2-iaPrix(envoi)*0.25-w.marche*0.06-w.L*0.05})}
if(face){const vaut=prixDe(face.t.g)+(iaChaud(v,w)?3:1)+(w.foes.length-1)
IA_CONTRE[face.t.g].forEach((g,i)=>met([g],vaut-i*1.2))
if(w.foes.length>1)met(['ourson','herisson'],vaut+0.5)}if(w.stop&&w.sorte===1){const n=iaNoeudVaut(v)*(rival?1.3:1)-(pousse?2:0)-w.foes.length// Toutes les troupes prennent un nœud : laquelle y va dépend de ce qui le garde, et c'est l'échange qui le dit.
met(['souris'],n+0.4)
met(['herisson'],n+0.6)
met(['belier'],n+(rival?0.8:0))
if(rival)met(['ourson'],n)}if(w.stop&&w.sorte===0&&rival&&!iaMeute(v,w.but)){const n=4.5+(v.s.phase>1?2:v.s.phase)-w.foes.length+(w.laine<14?3:0)+(pousse?1.5:0)
met(['belier'],n)
met(['herisson'],n-0.8+(pousse?1.5:0))
met(['ourson'],n-0.4)
for(const c of IA_COUPLES)met(c,n+1.4)}// Un Ver suit un gros déjà entamé, tout proche. Lâché derrière chacun, il coûtait au 5 un duel sur sept.
if(pousse&&w.amis.some((o)=>o.vers>0&&(o.t.g==='ourson'||o.t.g==='belier')&&o.x<5&&o.t.pv<o.t.max))met(['ver'],2)
return liste}// Le Ver vers un point à nous entamé : la laine qu'il y rend, sans combat à jouer. Rien dès la phase 2, il ne recoud plus les points.
function iaRecoud(v,w){const n=boutDe(v.s,w.f,w.sens),p=v.s.pts[n]
if(v.s.phase>1||!v.ouvertes.includes('ver')||p.laine<=0||!amis(v.a,v.id,p.de)||v.energie<prixDe('ver')||w.foes.length||w.amis.some((o)=>o.t.g==='ver'))return null
const rend=Math.min(p.max-p.laine,SOIN.laine+(v.f.prefere==='ver'?TROUPE.ver.prefere.rend:0))
if(rend<3||!iaEntrer(v,w,'ver'))return null
const vaut=(rend*(v.s.res.pts[n][2]===0?IA_VAUT.chez:0.35)-prixDe('ver'))*iaPenche(v,'ver','')-w.marche*0.05
return{w,envoi:['ver'],delai:0,note:vaut+3,vaut}}function iaChaud(v,w){return v.s.pts[w.n].de!==PERSONNE&&w.foes.some((o)=>o.vers<0)}function iaSeuil(v){const e=v.energie,q=v.q
if(q.calme>IA_FIGE||e>=ENERGIE.max-0.3)return-1.2
return e>=8?0:v.s.phase>1?0.3:e>=5?0.7:1.1}// L'énergie qu'elle garde, sauf pour se défendre : de quoi battre ce que le voisin peut encore payer.
function iaReserve(v){const q=v.q
if(v.s.phase>1)return 0
if(q.actif<5)return IA_NIV[q.actif].reserve
let peut=0
for(const r of v.rivaux)if(!r.perdue)peut=Math.max(peut,r.energie)
return peut<4?0:IA_NIV[5].reserve}// iaPrevoit, la technique du 5 : la même affaire si le rival répond par ce que son énergie, qu'on lit, lui permet encore.
function iaPrevoit(v,c,base){const{w}=c,tete=w.foes.length?w.foes[0].t.de:w.de,r=v.rivaux.find((x)=>x.id===tete)
if(!r)return c.note
const essais=[]
for(const g of[IA_CONTRE[c.envoi[0]][0],c.envoi[1]?IA_CONTRE[c.envoi[1]][0]:'souris','herisson'])if(prixDe(g)<=r.energie+0.6&&!essais.includes(g))essais.push(g)
let pire=c.note
for(const g of essais)pire=Math.min(pire,(iaNote(v,w,iaEchange(v,{voie:w,envoi:c.envoi,riposte:[g],delai:c.delai}))-base)*iaRend(c))
return c.note*0.8+pire*0.2+(r.energie<2.5?2:pire>0?1:0)}// Le 4 et le 5. Une affaire vaut ce qu'elle change : l'échange joué avec l'envoi, moins le même sans lui. Renforcer une
// attaque qui gagne, laisser une perdue, ne pas payer pour ce qu'un nœud règle seul, tout sort de cette différence.
function iaCompte(v,voies,T){const{s,q}=v,cinq=q.actif===5,liste=[],reserve=iaReserve(v)
for(const w of voies)for(const c of iaEnvois(v,w))if(iaPrix(c.envoi)+reserve<=Math.max(v.energie,9)+0.4||iaChaud(v,w))liste.push(c)
for(const w of voies){const c=iaRecoud(v,w);if(c)liste.push(c)}// Ce qu'auraient fait le 3 et le 2 est toujours pesé, avec l'avantage de l'habitude : l'échange joué en pensée ne voit ni la suite ni
// les autres fronts, et sans ce garde-fou le 4 oubliait les nœuds libres et répondait trop tard.
const juge=iaDe(q)>=IA_NIV[q.actif].erreur
if(juge)for(const b of[iaRiposte(v,voies,s.phase>1?3:6),iaNoeud(v,voies,v.energie)])if(b){const c=liste.find((o)=>o.w===b.w&&o.envoi.length===1&&o.envoi[0]===b.g)
if(c){c.sur=IA_VAUT.sur;c.note+=9}else liste.push({w:b.w,envoi:[b.g],delai:iaDelai(v,prixDe(b.g)),note:9,sur:IA_VAUT.sur})}liste.sort((x,y)=>y.note-x.note||x.w.but-y.w.but||x.w.n-y.w.n)
const vus=[],gout=iaGout(v),doute=1+(iaDe(q)*2-1)*IA_NIV[q.actif].doute
for(const c of liste.slice(q.tour*7)){if(T.echanges<2)break
if(c.vaut){c.note=c.vaut;vus.push(c);continue}const b=vus.find((o)=>o.w===c.w)
let base=b?b.base:0
if(!b&&(c.w.foes.length||c.w.amis.length)){base=iaNote(v,c.w,iaEchange(v,{voie:c.w,envoi:[],doute}));T.echanges--}const r=iaEchange(v,{voie:c.w,envoi:c.envoi,delai:c.delai,doute})
T.echanges--
c.base=base
c.temps=r.temps
c.note=(iaNote(v,c.w,r)-base)*iaRend(c)*iaPenche(v,c.envoi[0],gout)*(c.w.n===q.but&&c.w.f===q.fil&&c.envoi[0]===q.troupe?1.25:1)*(c.envoi.length>1?IA_VAUT.couple:c.envoi[0]==='ver'?0.7:1)+(c.sur||0)
vus.push(c)}vus.sort((x,y)=>y.note-x.note)
if(cinq&&vus.length){for(const c of vus.slice(0,2))c.note=iaPrevoit(v,c,c.base)
vus.sort((x,y)=>y.note-x.note)}if(vus.length&&vus[0].note>q.mieux){const b=vus[0]
q.mieux=r2(b.note)
q.mn=b.w.n
q.mf=b.w.f
q.ms=b.w.sens
q.mg=b.envoi[0]
q.mh=b.envoi[1]||''
q.mp=iaChaud(v,b.w)?'riposter':b.vaut?'recoudre':b.w.sorte===0?(v.s.phase>1?'finir':'attaquer'):b.w.amis.length?'escorter':'prendre'}// Tout n'est pas encore pesé : elle garde le meilleur et reprend au pas suivant.
if(++q.tour<IA_NIV[q.actif].tours&&liste.length>q.tour*7){q.dessein=s.pas+1;return false}const w=voies.find((o)=>o.n===q.mn&&o.f===q.mf&&o.sens===q.ms),note=q.mieux,pont=iaPont(v,iaMarche(s,v.a,v.id),true)
q.tour=0
q.mieux=-99
if(pont&&pont.note*3>note){iaCoupe(q,pont);return true}q.plan=q.troupe=q.suite=''
if(w&&note>iaSeuil(v)){q.note=note;iaPrend(q,q.mp,w,q.mg,q.mh)}else iaPoste(v,voies)
return true}function iaDessein(s,a,id,T){const q=s.ia[id],v=iaVoit(s,a,id)
if(IA_NIV[q.actif].aveugle)v.tr=v.tr.filter((t)=>t.ami||iaRemarque(q,t.n))
v.ouvertes=iaPermises(q,s.pl[id],gesRonde(s,a))
v.gain=ENERGIE.periode/PAS_S/(1+ENERGIE.bonus[Math.min(4,v.tenus)])/(s.phase>1?ENERGIE.fois:1)
q.dessein=s.pas+iaEntre(q,IA_NIV[q.actif].pense)
if(q.actif<4||q.retenue>0)q.plan=q.troupe=q.suite=''
q.etape=0
if(q.banniT<=0)q.banni=-1
if(!iaPlace(s,a,id)||!v.miens.length){q.plan=q.troupe=q.suite='';if(v.miens.length)iaPoste(v,iaVoies(v));return}// Un nœud pris juste devant sa pelote y mène aussi : la troupe continue. NOTE 2026-12-28 : il était mordu en passant, à 11 s à huit.
// En duel, tout y mène : on prend quand même le nœud, plutôt que de rester les bras croisés.
const permises=iaVoies(v).filter((w)=>!(w.sorte===0&&iaDebutant(s,w.but))),ailleurs=permises.filter((w)=>w.foes.length||!iaDebutant(s,w.apres))
const voies=ailleurs.length?ailleurs:permises
if(!voies.length){q.plan='';return}// Prêtée à un absent, elle ne fait d'abord que répondre.
if(q.retenue>0){const r=iaRiposte(v,voies,5);if(r)iaPrend(q,'riposter',r.w,r.g);return}if(q.actif===1)iaFlane(v,voies)
else if(q.actif===2)iaTricote(v,voies)
else if(q.actif===3)iaReplique(v,voies)
else iaCompte(v,voies,T)}// ----- Exécuter : chaque pas, dans update -----
const iaAppuie=(q,b)=>{if(q.repos<=0){q.bouton=b;q.tenu=IA_APPUI;q.repos=IA_RELACHE+IA_APPUI}}
const iaLaches=(f)=>RONDE.reduce((n,g)=>n+f.laches[g],0)// Sortir au plus vite d'un pont qui tremble, sauf si ce sont mes ciseaux.
function iaTremble(s,f){if(f.f<0)return null
const p=pontDe(s,f.f),l=long(s,f.f)
return p&&p.etat===1&&f.coupe<0&&surPont(s,f.f,f.u)?resDir(s,f.f,f.u,f.u<l/2?-1:1):null}function iaSuitPont(s,a,id,q,f){const l=long(s,q.fil),p=pontDe(s,q.fil),devine=q.actif>3,v={s,a,id,f,tr:s.tr.filter((t)=>t.tombe<=0).map((t)=>({f:t.f,u:t.u,sens:t.sens,g:t.g,plante:t.leve>0||t.fixe>2,ami:amis(a,id,t.de)}))}// Au bord du pont, tournée vers l'ennemi, A lâche encore depuis chez soi (gesElan) : il faut être entrée plus loin pour que A coupe.
const pied=Math.min(gesElan(s,a,id,l)+0.35,l*0.23),lieu=q.cote>0?l*PONT.a-pied:l*PONT.de+pied// L'armée attendue s'est arrêtée en route, ou s'est défaite : on ne garde pas un pont où personne ne vient.
if(q.tache>40&&!v.tr.some((t)=>!t.ami&&(t.f===q.fil||(t.f>=0&&[boutDe(s,q.fil,1),boutDe(s,q.fil,-1)].includes(boutDe(s,t.f,t.sens))))))return true
if(!p||p.etat!==0||q.tache>IA_TACHE/2||f.ciseaux>0)return true
const d=iaVaSur(s,a,id,q.fil,lieu)
q.jx=d[0]
q.jy=d[1]
if(f.f!==q.fil||!surPont(s,f.f,f.u))return false
const c=iaCede(v,q.fil,devine),garde=s.res.e*SKIN.touche+0.35
if(c.pres<garde){ // elle arrive sur moi : rentrer de son côté, sans appuyer
const r=resDir(s,q.fil,f.u,q.cote)
q.jx=r[0]
q.jy=r[1]
return Math.abs(f.u-lieu)>pied+0.3}if(c.sur>=3){const w=ici(s,a.players[id],a)
if(w.fait==='couper'){iaAppuie(q,'a');q.jx=q.jy=0}else if(w.non!=='MANQUE')return true}return false}function iaSuitPlan(s,a,id,q,f){const p=a.players[id]
if(q.but<0||s.pts[q.but].de===PERSONNE||!amis(a,id,s.pts[q.but].de))return true
const la=f.f<0&&f.n===q.but
if(!q.troupe&&q.fil>=0&&q.tache<24){const l=long(s,q.fil),u=Math.min(2.5,l/4),d=iaVaSur(s,a,id,q.fil,q.sens>0?u:l-u)
q.jx=d[0]
q.jy=d[1]
return false}if(!q.troupe){if(la)return true;const d=iaVa(s,a,id,q.but);q.jx=d[0];q.jy=d[1];return false}if(q.laine!==iaLaches(f)){ // c'est parti
q.laine=iaLaches(f)
q.calme=0
if(!q.suite)return true
q.troupe=q.suite
q.suite=''
q.etape=1
q.tache=0}const change=f.porte!==q.troupe
if(change)iaAppuie(q,'b')
const pret=f.f<0?la&&f.fil===q.fil&&f.vers===q.sens:f.f===q.fil&&f.sens===q.sens&&regTeint(s,a,id,f)
if(!pret){const d=la?iaNeuf(f,iaPousse(s,q.but,q.fil,q.sens)):iaVa(s,a,id,q.but)
q.jx=d[0]
q.jy=d[1]
return false}// Un couple part ensemble : la seconde qui se fait attendre laisse la première mourir seule.
if(change||q.attente>0||f.entre>0||(q.suite&&f.energie<prixDe(q.troupe)+prixDe(q.suite)-0.6))return false
const w=ici(s,p,a)
if(w.fait==='lacher')iaAppuie(q,'a')
else if(w.non==='MANQUE')return false
else if(q.tache>60||q.actif>2){q.banni=q.cible;q.banniT=90;return true}return false}function iaSuit(s,a,id){const q=s.ia[id],f=s.pl[id]
q.jx=q.jy=0
q.tache++
q.calme++
for(const k of['tenu','repos','attente','retenue','banniT'])if(q[k]>0)q[k]--
if(q.tenu<=0)q.bouton=''
if(f.assis>0||f.attend>0){q.plan='';q.dessein=Math.max(q.dessein,s.pas+4);return}if(f.coupe>=0)return
const fuite=iaTremble(s,f)
if(fuite){q.jx=fuite[0];q.jy=fuite[1];return}// La flâneuse joue des ciseaux en passant, une fois sur cinq, sans regarder qui est dessus.
if(q.actif===1){const sur=surPont(s,f.f,f.u)
if(!sur)q.coupe=-1
else if(q.coupe<0){q.coupe=f.f;if(iaDe(q)<0.2)iaAppuie(q,'a')}}if(!q.plan)return
const fini=q.plan==='couper'?iaSuitPont(s,a,id,q,f):iaSuitPlan(s,a,id,q,f)
if(fini||q.tache>IA_TACHE){q.plan='';q.troupe='';q.dessein=Math.min(q.dessein,s.pas+iaEntre(q,IA_NIV[q.actif].agir))}}function iaNait(s,a,id,niveau){const q=iaFiche(id)
q.actif=niveau
q.graine=Math.floor(a.rand()*4294967295)
q.oeil=q.graine
q.belle=IA_BELLES[Math.floor(iaDe(q)*IA_BELLES.length)]
q.dessein=Math.max(s.pas,iaEntre(q,IA_NIV[niveau].debut)-10)
q.prete=s.pas>3?1:0
q.retenue=q.prete?sec(a,10):0
q.laine=s.pl[id]?iaLaches(s.pl[id]):0
s.ia[id]=q}// Ce qui est commencé se finit : à changer d'avis en chemin, une IA fait l'aller-retour entre deux nœuds sans rien lâcher. Le 3
// ne se détourne que tard, le 4 et le 5 à tout instant, mais leur affaire en cours garde un avantage (iaCompte).
const iaTient=(q)=>q.plan&&(q.etape||q.plan==='couper'||(q.troupe&&(q.actif<3||(q.actif===3&&(q.plan==='riposter'||q.tache<90)))))
function iaPense(s,a){const n=s.pl.length,dus=[],T={desseins:IA_PAS.desseins,echanges:IA_PAS.echanges}
for(let i=0;i<n;i++){const p=a.players[i],f=s.pl[i]
if(!p.level){if(s.ia[i].actif)s.ia[i]=iaFiche(i);continue} // la personne a repris la main
if(s.ia[i].actif!==p.level)iaNait(s,a,i,p.level)
if(s.tours){iamPrepare(s,a,p);continue}if(s.ensemble){iamAventure(s,a,p);continue}if(!f||f.sorti)continue
const q=s.ia[i]
if(q.retenue>0&&s.phase>1)q.retenue=0
iaSuit(s,a,i)
if(q.dessein<=s.pas&&f.assis<=0&&f.attend<=0&&f.coupe<0&&q.tenu<=0&&!iaTient(q))dus.push([q.dessein,(i+s.pas)%n,i])}// L'échéance la plus ancienne d'abord, puis un tour par pas : aucune place n'est toujours servie la première.
dus.sort((x,y)=>x[0]-y[0]||x[1]-y[1])
for(const[,,i]of dus.slice(0,T.desseins))iaDessein(s,a,i,T)}// Ce que rendrait la manette. Elle lit, elle n'écrit rien (A7).
function iaMain(s,p){const q=s.ia[p.id],rien={x:0,y:0,a:false,b:false}
if(!q||!q.actif)return rien
if(s.tours||s.ensemble)return q.main||rien
return{x:q.jx,y:q.jy,a:q.tenu>0&&q.bouton==='a',b:q.tenu>0&&q.bouton==='b'}}// Sac de Nœuds : les IA de « Point par point » et de l'aventure (CONTRAT §7). iaPense les appelle dans update ; elles n'écrivent
// que dans leur fiche s.ia[id], et iaMain rend `main` : une direction, A et B, la même porte qu'une personne.
// Une technique de plus par niveau, jamais prêtée en dessous. Tours : 1 au hasard, 2 prend des nœuds, 3 répond à ce qui est sur les
// fils, 4 joue le tour dans sa tête, 5 le joue contre ce que les rivaux feront sans doute. Aventure : 3 lâche la bonne troupe, 4 va
// où la vague est annoncée et coupe, 5 marche avec les autres et garde de l'énergie pour la dernière vague.
const IAM_LOIN=1e9
const IAM_OUBLI=[0,0.55,0.3,0.12,0,0]                         // part des coups oubliés à chaque tour
const IAM_DEBUT=[40,100],IAM_SUITE=[8,20]                     // images : avant le premier geste d'un tour, entre deux ordres
const IAM_VIDE=1                                                   // tours de suite sans rien poser, au plus
const IAM_LASSE=50                                                 // images passées sur un geste qui ne prend pas, avant d'y renoncer
// ==================== Ce que les deux modes partagent ====================
// Tout ce que retiennent les modes tient dans `m` ; les autres champs de la fiche servent à la battle.
function iamFiche(s,id,niv){const q=s.ia[id]
if(!q.m)q.m={tour:-1,attente:0,part:0,plan:[],rang:0,geste:0,vus:0,vides:0,but:-1,tache:'',fil:-1,sens:1,g:'',dessein:0,agir:0,depuis:0,banni:-1,banniT:0,ouT:0,ou:'',cible:'',note:0}
q.actif=niv
q.main={x:0,y:0,a:false,b:false}
return q}const iamProie=(g)=>RONDE.find((r)=>TROUPE[r].proie===g)||'souris'     // la troupe qui bat g
const iamPart=(t)=>iaVie(t)/Math.max(1,t.max*TROUPE[t.g].tetes)
const iamSolide=(s,f)=>{const p=pontDe(s,f);return!p||p.etat===0||p.etat===3}// ==================== « Point par point » ====================
// ----- Le tour joué dans sa tête (4 et 5) : le même calcul que la révélation, sans son, sans tirage, sur une copie -----
function iamUnite(s,a,t){const T=TROUPE[t.g],tete=t.max||T.pv
return{c:equipe(a,t.de),g:t.g,f:t.f,u:t.u,sens:t.sens,pv:iaVie(t),tete,plein:tete*Math.max(1,t.pv.length),loin:s.res.e+(t.g==='herisson'?PT.loin:0),mal:0,tombe:t.tombe>0?1:0}}function iamNee(s,c,o){const T=TROUPE[o.g],pv=T.pv*T.tetes
return{c,g:o.g,f:o.f,u:o.sens>0?0:long(s,o.f),sens:o.sens,pv,tete:T.pv,plein:pv,loin:s.res.e+(o.g==='herisson'?PT.loin:0),mal:0,tombe:0}}// Mailles entre deux unités, un point franchi au plus.
function iamEcart(s,v,w){if(v.f===w.f)return Math.abs(v.u-w.u)
const n=boutDe(s,v.f,v.sens),q=s.res.fils[w.f]
return(v.sens>0?long(s,v.f)-v.u:v.u)+(q[0]===n?w.u:q[1]===n?q[2]-w.u:IAM_LOIN)}function iamAvance(s,M,v){const e=s.res.e,l=long(s,v.f),q=s.res.fils[v.f],r=v.sens>0?l-v.u:v.u
let d=PT.marche[v.g]
for(const w of M.tr){if(w===v||w.pv<=0)continue
const x=iamEcart(s,v,w)
if(x>=IAM_LOIN||(w.f===v.f&&(w.u-v.u)*v.sens<0))continue
if(w.c!==v.c)d=Math.min(d,Math.max(0,w.f===v.f&&w.sens!==v.sens&&w.loin<=e&&v.loin<=e?(x-e)/2+0.5:x-v.loin))
else if(w.f===v.f&&w.sens===v.sens&&v.g!=='souris')d=Math.min(d,Math.max(0,x-e))}if(q[3]&&M.ouvert[v.f]){const bord=v.sens>0?l*PONT.de-v.u:v.u-l*PONT.a
if(bord>=0)d=Math.min(d,bord)}const n=boutDe(s,v.f,v.sens),hostile=s.res.pts[n][2]<2&&M.pts[n].c!==v.c&&M.pts[n].c!==IAM_LOIN
if(hostile)d=Math.min(d,Math.max(0,r-v.loin))
if(d<r){v.u+=d*v.sens;return}const suite=resSuite(s,v.f,v.sens)
if(!suite||suite.f<0){v.u=v.sens>0?l:0;return}v.f=suite.f
v.sens=suite.sens
v.u=v.sens>0?Math.min(d-r,long(s,v.f)):Math.max(0,long(s,v.f)-d+r)}function iamFrappe(s,M,v){const T=TROUPE[v.g],tetes=Math.ceil(v.pv/v.tete),e=s.res.e,n=boutDe(s,v.f,v.sens),r=v.sens>0?long(s,v.f)-v.u:v.u,p=M.pts[n]
let bon=null,mieux=IAM_LOIN
for(const w of M.tr){if(w.pv<=0||w.c===v.c)continue
const x=iamEcart(s,v,w)
if(x<=v.loin&&x<mieux){mieux=x;bon=w}}const mur=s.res.pts[n][2]<2&&p.c!==v.c&&p.c!==IAM_LOIN&&r<=v.loin
if(bon&&!(v.g==='belier'&&mur&&mieux>e)){// Un coup ne défait qu'une tête : c'est ce qui fait tenir la bande.
const fort=T.coup*(T.proie===bon.g?3:1)
bon.mal+=v.g==='souris'?tetes*Math.min(fort,bon.tete):Math.min(fort,bon.tete)*(bon.g==='souris'?T.fauche||1:1)}else if(mur){const o=v.g==='souris'?Math.min(T.bande,tetes):T.laine
p.ote.push(v.c,o)}else if(v.g==='ver'){const w=M.tr.find((x)=>x.c===v.c&&x!==v&&x.pv>0&&x.g!=='ver'&&x.pv<x.plein&&x.f===v.f&&iamEcart(s,v,x)<=e*2)
if(w)w.mal-=PT.ver/2}}// Les tirs des points au battement k, puis les prises au dernier battement du tour.
function iamTire(s,M,k){M.pts.forEach((p,n)=>{const pelote=s.res.pts[n][2]===0&&!p.petit
if(p.c===IAM_LOIN||p.de===PERSONNE||(!pelote&&k%2===0))return
const l=s.res.e+(pelote?PELOTE.portee:NOEUD.portee)
let bon=null,mieux=l+0.01
for(const w of M.tr){const q=s.res.fils[w.f],x=q[0]===n?w.u:q[1]===n?q[2]-w.u:IAM_LOIN
if(w.pv>0&&w.c!==p.c&&x<mieux){mieux=x;bon=w}}if(bon)bon.mal++})}function iamPrises(s,a,M,moi){M.pts.forEach((p,n)=>{if(!p.ote.length)return
const pelote=s.res.pts[n][2]===0&&!p.petit,par={}
let tot=0,chef=PERSONNE,plus=0
for(let i=0;i<p.ote.length;i+=2){const c=p.ote[i]
tot+=p.ote[i+1]
par[c]=(par[c]||0)+p.ote[i+1]
if(par[c]>plus){plus=par[c];chef=c}}p.ote=[]
const bas=pelote&&!s.phase?Math.min(p.laine,p.max0):0,ote=Math.min(tot,Math.max(0,p.laine-bas))
p.laine-=ote
if(pelote)for(const c in par){const v=ote*par[c]/tot;if(+c===moi)M.vole+=v}if(p.laine>0)return
p.c=chef
p.de=chef
p.petit=1
p.laine=s.phase>1?NOEUD.finPris:NOEUD.pris
if(pelote)M.chutes.push(n)})}// `ordres` : [{ c, fait, f, sens, g }] de tous les camps ; rend le terrain après `tours` tours.
function iamJoue(s,a,base,moi,ordres,tours){const M={tr:base.tr.map((t)=>Object.assign({},t)),pts:base.pts.map((p)=>Object.assign({},p,{ote:[]})),ouvert:Object.assign({},base.ouvert),vole:0,chutes:[],}
for(const o of ordres)if(o.fait==='lacher')M.tr.push(iamNee(s,o.c,o))
for(let b=0;b<tours*PT.battements;b++){if(b===1)for(const o of ordres)if(o.fait==='couper')iamCoupe(s,M,o)
if(b===PT.battements*2)M.ouvert={}// Qui est devant avance d'abord : la file garde son ordre.
M.tr.sort((v,w)=>(v.sens>0?long(s,v.f)-v.u:v.u)-(w.sens>0?long(s,w.f)-w.u:w.u))
for(const v of M.tr)if(v.tombe)v.tombe=0;else iamAvance(s,M,v)
iamTire(s,M,b%PT.battements)// Les tirs d'abord, puis les coups de ceux qui restent.
for(const loin of[true,false]){for(const v of M.tr)if(v.loin>s.res.e===loin)iamFrappe(s,M,v)
for(const v of M.tr){v.pv=Math.min(v.plein,v.pv-v.mal);v.mal=0}M.tr=M.tr.filter((v)=>v.pv>0)}if(b%PT.battements===PT.battements-1)iamPrises(s,a,M,moi)}return M}function iamCoupe(s,M,o){M.ouvert[o.f]=1
for(const v of M.tr){if(v.f!==o.f||!surPont(s,v.f,v.u))continue
v.pv-=v.plein/2
v.u=v.sens>0?0:long(s,v.f)
v.tombe=1}M.tr=M.tr.filter((v)=>v.pv>0)}function iamBase(s,a){const ouvert={}
for(const p of s.ponts)if(p.etat===1||p.etat===2)ouvert[p.f]=1
return{ouvert,tr:s.tr.filter((t)=>iaVie(t)>0).map((t)=>iamUnite(s,a,t)),// IAM_LOIN pour camp : le Bouton, qui n'est à personne et n'arrête personne. max0 : ce que le garde-fou des premiers tours protège.
pts:s.pts.map((p,n)=>({c:s.res.pts[n][2]===2?IAM_LOIN:equipe(a,p.de),de:p.de,laine:p.laine,petit:p.petit,max0:Math.ceil((p.max-PELOTE.plus)*PELOTE.garde)})),}}// Ce que vaut un terrain pour le camp c, en énergie : ses troupes, ses nœuds, sa laine, contre ceux des autres.
function iamVaut(s,a,M,c){const fin=s.pt.tour+1>=s.fin0,camps={},laine=fin?0.5:0.3,noeud=fin?1.2:2.6
let n=0
const plus=(k,v)=>{if(camps[k]===undefined){camps[k]=0;n++}camps[k]+=v}
for(const v of M.tr)plus(v.c,TROUPE[v.g].prix*(0.25+0.6*v.pv/v.plein))
M.pts.forEach((p,i)=>{if(p.c===IAM_LOIN||p.de===PERSONNE)return
const pelote=s.res.pts[i][2]===0&&!p.petit
plus(p.c,pelote?6+p.laine*laine:p.laine*laine*0.4+noeud)})
const moi=camps[c]||0
let autres=0
for(const k in camps)if(+k!==c)autres+=camps[k]
return moi*1.15+M.vole*volDe(a,false)*laine-autres/Math.max(1,n-1)*(n>2?1.6:1)}// ----- Ce qu'on peut faire -----
// Les arrêts à portée du fantôme : [{ n, f, pas }], n un point ou -1 au milieu du pont f. Un pont compte pour un arrêt.
function iamArrets(s,P,reste){const l=[{n:P.f>=0&&surPont(s,P.f,P.u)?-1:P.n,f:P.n>=0&&P.f<0?-1:P.f,pas:0,de:-1}]
for(let i=0;i<l.length;i++){const o=l[i]
if(o.pas>=reste)continue
const met=(n,f)=>{if(!l.some((x)=>x.n===n&&(n>=0||x.f===f)))l.push({n,f,pas:o.pas+1,de:i})}
if(o.n<0){if(o.f>=0&&iamSolide(s,o.f)){met(s.res.fils[o.f][0],-1);met(s.res.fils[o.f][1],-1)}}else for(const x of resSorties(s,o.n))if(s.res.fils[x.f][3]){if(iamSolide(s,x.f))met(-1,x.f)}else met(boutDe(s,x.f,x.sens),-1)}return l}
/*
	* Une note de premier regard pour un lâcher : ce qu'elle rencontre d'abord, puis le point au bout. En énergie, prix déjà ôté. Le 3 s'y
	* fie ; le 4 et le 5 n'y prennent que leurs douze essais. `vue` 2 : le nœud du bout seulement, ce que sait le niveau 2.
	*/
function iamNote(s,a,id,o,vue){const c=equipe(a,id),T=TROUPE[o.g],w=iaTrace(s,a,id,o.f,o.sens>0?0:long(s,o.f),o.sens),p=s.pts[w.but],prix=T.prix
let note=0,foe=null,x=IAM_LOIN,suivent=0
for(const t of s.tr)for(const k of w.pas){if(t.f!==k.f||iaVie(t)<=0)continue
const d=k.depuis+(k.sens>0?t.u-k.u0:k.u0-t.u)
if(equipe(a,t.de)===c){if(t.sens===k.sens)suivent++}else if(d<x){x=d;foe=t}break}if(foe&&vue>2){const vaut=TROUPE[foe.g].prix*iamPart(foe),vient=w.pas.some((k)=>k.f===foe.f&&k.sens!==foe.sens)// Sur sa proie elle prend tout ; face à qui la bat, elle est perdue.
note+=T.proie===foe.g?vaut*1.5+1:TROUPE[foe.g].proie===o.g?-prix*0.8:Math.min(vaut,prix)*(prix>vaut?0.6:0.3)
if(vient)note+=2.5/(1+x/12)}if(w.stop){const pelote=s.res.pts[w.but][2]===0&&!p.petit,fin=s.pt.tour>=s.fin0,casse=T.laine*Math.min(T.tetes,T.bande||T.tetes)*(o.g==='souris'?2:1)
let v
if(pelote)v=s.phase?(vue<3&&!fin?0:{belier:5.2,ourson:5,souris:4,herisson:3.4,ver:0}[o.g]*(fin?1.4:1)):0.6
else v=(p.de===PERSONNE?4.4:3.6-p.laine*0.15)*(fin?0.6:1)*(o.g==='ver'?0.5:1)+casse*0.35
if(suivent)v*=pelote?1.1:0.35
note+=v*(foe&&T.proie!==foe.g?0.4:1)-w.L/PT.marche[o.g]*0.18}else if(o.g==='ver'&&!s.phase)note-=1
return note-prix*0.62}// Ce que ferait une coupe : la moitié de ce qui sera sur le pont au deuxième battement.
function iamNoteCoupe(s,a,id,f){const c=equipe(a,id),l=long(s,f)
let note=0
for(const t of s.tr){if(t.f!==f||iaVie(t)<=0)continue
const u=borne(t.u+PT.marche[t.g]*t.sens,0,l),la=surPont(s,f,u)
if(!la)continue
if(equipe(a,t.de)===c)return-9
const reste=iaVie(t)-t.max*TROUPE[t.g].tetes/2
note+=TROUPE[t.g].prix*(reste<=0?iamPart(t):0.5)+0.6}return note-PONT.prix*0.6}// Tous les ordres possibles depuis le fantôme P, `reste` arrêts et `e` d'énergie.
function iamOffres(s,a,id,P,reste,e,plan,vue){const l=[],arrets=iamArrets(s,P,reste),plein=trpDe(s,id).length+plan.filter((o)=>o.fait==='lacher').length>=PLAFOND.troupes[a.players.length],coupe=plan.some((o)=>o.fait==='couper')// Les lâchers déjà au plan comptent : trois du même coup fermeraient le choix aussi bien que trois tours de suite.
const f=s.pl[id],ouvertes=iaPermises(s.ia[id],{prefere:f.prefere,laches:RONDE.reduce((o,g)=>{o[g]=f.laches[g]+plan.filter((x)=>x.fait==='lacher'&&x.g===g).length;return o},{})},gesRonde(s,a))
for(const r of arrets){if(r.n<0){if(r.f<0||coupe||e<PONT.prix||pontDe(s,r.f).etat)continue
l.push({fait:'couper',n:-1,f:r.f,sens:1,g:'',prix:PONT.prix,pas:r.pas,note:vue>3?iamNoteCoupe(s,a,id,r.f):vue>1?-9:0.1})
continue}if(plein||!amis(a,id,s.pts[r.n].de))continue
for(const x of resSorties(s,r.n)){if(!resPasse(s,x.f,x.sens)||!iamSolide(s,x.f)||plan.some((o)=>o.fait==='couper'&&o.f===x.f))continue
const deja=plan.filter((o)=>o.f===x.f&&o.sens===x.sens).length
if(deja>1||s.tr.filter((t)=>t.de===id&&t.f===x.f&&t.sens===x.sens).length+deja>=parFil(a,id))continue
if(!trpEntre(s,a,{n:0,de:id,g:'ourson'},x.f,x.sens))continue
for(const g of ouvertes){// Le même ordre au même endroit reprendrait le premier.
if(TROUPE[g].prix>e||plan.some((y)=>y.n===r.n&&y.f===x.f&&y.g===g))continue
const o={fait:'lacher',n:r.n,f:x.f,sens:x.sens,g,prix:TROUPE[g].prix,pas:r.pas,note:0}
o.note=iamNote(s,a,id,o,vue)-r.pas*0.05
l.push(o)}}}return l.sort((u,v)=>v.note-u.note)}// Ce que le rival ferait sans doute : son meilleur lâcher de premier regard, d'où il se tient, avec l'énergie qu'on lui voit.
function iamDevine(s,a,id){const f=s.pl[id],P={n:f.f<0?f.n:boutDe(s,f.f,f.sens),f:-1,u:0},l=[]
let e=f.energie
for(let i=0;i<2;i++){const o=iamOffres(s,a,id,P,2,e,l,3)[0]
if(!o||o.note<=0)break
l.push(Object.assign({c:equipe(a,id)},o))
e-=o.prix}return l}function iamVoisins(s,a,id){const d=iaChamp(s,a,id,s.pl[id].chez).d
return s.pl.map((f,j)=>j).filter((j)=>s.pl[j].enJeu&&!amis(a,id,j)).sort((i,j)=>d[s.pl[i].chez]-d[s.pl[j].chez]||i-j)}// Son goût du jour : la troupe dont elle veut faire sa préférée. Sans lui, toutes prenaient les Souriceaux, les moins chers à lâcher trois
// fois, et toutes les parties se ressemblaient. Une fois la préférée faite, elle s'en sert un peu plus volontiers, rien d'autre.
const IAM_GOUT=[0,0,0.6,1.1,0.9,0.7]
function iamGout(s,id,q,g){if(!q.m.gout)q.m.gout=['ourson','herisson','souris','belier'][Math.floor(iaDe(q)*4)]
const p=s.pl[id].prefere
return p?(g===p?0.3:0):g===q.m.gout?IAM_GOUT[q.actif]:0}const IAM_VUE=2                                                    // tours joués en pensée : à trois, ce qu'on ignore du rival fausse tout
const IAM_DOUTE=[0,0,0,0,0.8,0.3]                             // énergie : jugement à peu près, et de quoi ne pas se laisser lire
const IAM_ESSAIS=12,IAM_TRANCHE=4                               // ordres essayés par rang, et combien par image
const IAM_PARTS=PT.ordres*IAM_ESSAIS/IAM_TRANCHE
/*
	* Une tranche du plan. L'état ne bouge pas pendant qu'on prépare : chaque tranche refait la même liste et ne garde que le meilleur ordre
	* vu (m.ordre, m.note), ajouté au plan en fin de rang s'il vaut son prix.
	*/
function iamTranche(s,a,id,q){const m=q.m,niv=q.actif,P=s.pt.f[id],part=m.part%(IAM_ESSAIS/IAM_TRANCHE),c=equipe(a,id)
let ou={n:P.n,f:P.f,u:P.u},reste=a.statOpt(a.players[id]).mouvements-P.arrets.length,e=s.pl[id].energie
for(const o of m.plan){ou=o.n<0?{n:-1,f:o.f,u:long(s,o.f)/2}:{n:o.n,f:-1,u:0};reste-=o.pas;e-=o.prix}const base=iamBase(s,a),scenes=[[]]
if(niv>4)for(const j of iamVoisins(s,a,id).slice(0,2)){const l=iamDevine(s,a,j);if(l.length)scenes.push(l)}const juge=(plan)=>{const l=plan.map((o)=>Object.assign({c},o)),notes=scenes.map((x)=>iamVaut(s,a,iamJoue(s,a,base,c,l.concat(x),IAM_VUE),c))
const libre=Math.max(0,s.pl[id].energie+PT.energie*(s.pt.tour+1>=s.fin0?2:1)-ENERGIE.max),cout=plan.reduce((t,o)=>t+o.prix,0)
return notes.reduce((t,v)=>t+v,0)/notes.length-Math.max(0,cout-libre)*0.55}
if(!part){m.note=juge(m.plan)+0.25;m.ordre=null}for(const o of iamOffres(s,a,id,ou,reste,e,m.plan,niv).slice(part*IAM_TRANCHE,(part+1)*IAM_TRANCHE)){const v=juge(m.plan.concat([o]))+iamGout(s,id,q,o.g)+(iaDe(q)-0.5)*IAM_DOUTE[niv]
if(v>m.note){m.note=r2(v);m.ordre=o}}m.part++
if(m.part%(IAM_ESSAIS/IAM_TRANCHE))return// Rangé au plan, il quitte la fiche : deux noms pour le même objet, et l'état se relirait en deux ordres (A7).
if(m.ordre){m.plan.push(m.ordre);m.ordre=null}else m.part=IAM_PARTS
if(m.part>=IAM_PARTS)iamRemplit(s,a,id,q)}// Le 1 tire au hasard parmi les coups permis ; le 2 et le 3 prennent la meilleure note du moment. Chacun oublie une part de ses ordres.
function iamVite(s,a,id,q){const m=q.m,niv=q.actif,P=s.pt.f[id]
let ou=P,reste=a.statOpt(a.players[id]).mouvements-P.arrets.length,e=s.pl[id].energie
for(let i=0;i<PT.ordres;i++){const l=iamOffres(s,a,id,ou,reste,e,m.plan,niv).map((o)=>Object.assign(o,{note:o.note+iamGout(s,id,q,o.g)})).sort((u,v)=>v.note-u.note).filter((o)=>niv<2||o.note>(niv<3?0.4:0.2))
if(!l.length)break
const o=niv>1?l[0]:l[Math.floor(iaDe(q)*l.length)]
if(iaDe(q)<IAM_OUBLI[niv]){if(niv>2)break;continue}// Le 3 garde trois points pour répondre au tour suivant, sauf s'il répond déjà ou si la fin est là.
if(niv===3&&s.pt.tour<s.fin0&&e-o.prix<0)break
m.plan.push(o)
ou=o.n<0?{n:-1,f:o.f,u:long(s,o.f)/2}:{n:o.n,f:-1,u:0}
reste-=o.pas
e-=o.prix}m.part=IAM_PARTS
iamRemplit(s,a,id,q)}// Un tour vide passe pour une panne, et deux de suite en sont une (IN-25) : pleine d'énergie, ou restée les mains vides au tour d'avant,
// elle pose au moins son meilleur lâcher ; le 1, qui ne compare rien, le prend au hasard et n'a jamais de tour vide.
function iamRemplit(s,a,id,q){const m=q.m,P=s.pt.f[id]
if(!m.plan.length&&(q.actif<2||m.vides>=IAM_VIDE||s.pl[id].energie>=ENERGIE.max-1)){const l=iamOffres(s,a,id,P,a.statOpt(a.players[id]).mouvements-P.arrets.length,s.pl[id].energie,[],q.actif).filter((x)=>x.fait==='lacher'),o=q.actif<2?l[Math.floor(iaDe(q)*l.length)]:l[0]
if(o)m.plan.push(o)}m.vides=m.plan.length?0:m.vides+1}
/*
	* Préparer son tour : penser une tranche par image pendant l'attente du premier geste, puis poser les ordres un à un, comme une main.
	* Elle ne lit ni les paniers ni les fantômes des autres : ce qu'elle en sait, chacun le voyait avant que le tour commence.
	*/
function iamPrepare(s,a,p){const q=iamFiche(s,p.id,p.level),m=q.m,P=s.pt.f[p.id]
if(!a.turn.together||s.pl[p.id].sorti||!P)return q.main
if(m.tour!==s.pt.tour){m.tour=s.pt.tour
m.plan=[]
m.rang=m.part=m.geste=m.vus=0
m.attente=iaEntre(q,IAM_DEBUT)}if(m.attente>0)m.attente--
m.vus++
if(m.part<IAM_PARTS){// Une IA à la fois : huit plans dans la même image feraient sauter le chrono de tous.
if(m.vus%a.players.length===p.id){if(q.actif<4)iamVite(s,a,p.id,q);else iamTranche(s,a,p.id,q)}return q.main}if(m.attente>0)return q.main
const o=m.plan[m.rang]
if(o)iamGeste(s,a,p.id,q,P,o)
return q.main}function iamPasse(q){q.m.rang++
q.m.geste=0
q.m.attente=iaEntre(q,IAM_SUITE)}// Mener le fantôme à l'arrêt voulu, viser le fil, changer de troupe, appuyer. `geste` compte les images depuis le dernier progrès ;
// `ouT` les ordres posés avant l'appui, pour voir qu'il a pris.
function iamGeste(s,a,id,q,P,o){const m=q.m,w=q.main,t=m.geste++
if(t>IAM_LASSE){iamPasse(q);return}const la=o.n>=0?P.f<0&&P.n===o.n:P.f===o.f
if(!la){const l=iamArrets(s,P,9),k=l.findIndex((x)=>x.n===o.n&&(o.n>=0||x.f===o.f))
if(k<0){iamPasse(q);return}let x=l[k]
for(let i=0;i<9&&x.de>0;i++)x=l[x.de]// Un nouvel arrêt, un nouveau compte : la route peut en demander trois.
const ou=P.n+':'+P.f
if(m.ou!==ou){m.ou=ou;m.geste=0}const f=P.f>=0?P.f:x.n<0?x.f:resSorties(s,P.n).filter((y)=>boutDe(s,y.f,y.sens)===x.n&&!s.res.fils[y.f][3]).map((y)=>y.f)[0]
if(f===undefined){iamPasse(q);return}const sens=P.f>=0?(s.res.fils[f][1]===x.n?1:-1):s.res.fils[f][0]===P.n?1:-1,d=P.f>=0?resDir(s,f,long(s,f)/2,sens):iaPousse(s,P.n,f,sens)
w.x=d[0]
w.y=d[1]
return}if(o.fait==='lacher'&&(P.fil!==o.f||P.sens!==o.sens)){// Une poussée courte tourne sur place : tenue, elle ferait partir le fantôme.
if(t%10<3)[w.x,w.y]=iaPousse(s,P.n,o.f,o.sens)
return}if(o.fait==='lacher'&&s.pl[id].porte!==o.g){w.b=t%6===2;return}if(m.cible!=='A'+m.rang){m.cible='A'+m.rang;m.ouT=P.ordres.length;m.geste=0;return}if(P.ordres.length>m.ouT){m.cible='';iamPasse(q);return}w.a=t===2
if(t>14){m.cible='';iamPasse(q)}}// ==================== L'aventure ====================
const IAM_TACHE=300                                                // pas au bout desquels une tâche qui n'aboutit pas se rend
const IAM_MONDE={fil:2,boss:3}                                // IA au plus à la même sortie
const IAM_BONUS=3.2                                                // ce que vaut un nœud de plus, en énergie, tant que le bonus commun monte
// Le point où un boss s'est posé, -1 s'il marche : tous les fils qui y mènent le touchent.
function iamPose(s,m){const r=reste(s,m),l=long(s,m.f)
return r<0.6?boutDe(s,m.f,m.sens):l-r<0.6?departDe(s,m.f,m.sens):-1}function iamTour(s,m,t,r){t.voie.length=1
for(let i=m.rang+1;i<MIT_TOUR.length-1;i++){const f=nivFil(s,MIT_TOUR[i],MIT_TOUR[i+1]),sens=departDe(s,f,1)===nivPoint(s,MIT_TOUR[i])?1:-1
t.voie.push({f,sens,de:r})
r+=long(s,f)}t.d=r}// Ce que vaut un coup de g contre cette Mite, 1 pour un coup simple : le même calcul que le jeu (MIT.faux, trpVisable).
const iamJuste=(g,t)=>(MITES[t.g].proie===g?1.8:t.vole&&g!=='herisson'?0.1:g==='ver'?0.1:t.boss||t.g==='G'?0.8:0.4)// Ce qui arrive : [{ m, g, vaut, d, boss, voie: [{ f, sens, de }] }], `d` mailles avant la pelote. À partir du 4, la vague dessinée sur
// chaque accroc compte aussi, avant même de sortir.
function iamMenaces(s,a,niv,v){const d=mitLoin(s,v,s.av.pelotes),l=[],suit=(p,cote,voie,de)=>{for(let i=0;i<8&&d[p]>0;i++){const x=mitSortie(s,d,p,cote)
if(!x)break
voie.push({f:x.f,sens:x.sens,de})
de+=long(s,x.f)
p=boutDe(s,x.f,x.sens)}return voie}
for(const m of s.mi){const M=MITES[m.g],pv=mitVie(m)
if(pv<=0||m.f<0)continue
const p=boutDe(s,m.f,m.sens),r=reste(s,m)
l.push({n:m.n,g:m.g,couvert:0,f:m.f,u:m.u,vaut:Math.max(0.5,M.menace)*pv/Math.max(1,m.max*(M.tetes||1)),d:r+d[p],boss:!!M.boss,la:M.boss?iamPose(s,m):-1,face:m.face,vole:mitVole(m),voie:suit(p,m.cote||0,[{f:m.f,sens:m.sens,de:-(long(s,m.f)-r)}],r)})// La Goulue prend le grand tour, celui qui est cousu au tissu, et non le plus court.
if(m.g==='goulue')iamTour(s,m,l[l.length-1],r)}if(niv>3&&s.av.etat!=='gagne')for(const x of s.av.file){const c=s.av.accrocs[x.porte]
if(!c||!MITES[x.g])continue
const voie=suit(c.n,0,[],0)
if(voie.length)l.push({n:-1,g:x.g,couvert:0,la:-1,face:-1,f:-1,u:0,vaut:MITES[x.g].menace*0.35,d:d[c.n]+MITES[x.g].vit*6,boss:!!MITES[x.g].boss,vole:x.g==='N',voie})}// Ce que nos troupes en route rencontreront sans qu'on y touche. Chacune n'arrête que ce qu'elle peut, la plus proche d'abord.
// NOTE 2026-12-28 : comptée entière contre chaque Mite, une seule troupe rassurait toute l'équipe, qui regardait passer la vague.
if(niv>2)for(const x of s.tr){const w=iaTrace(s,a,x.de,x.f,x.u,x.sens)
let p=TROUPE[x.g].prix*iamPart(x)*1.2
for(const{y}of l.map((y)=>({y,d:iamCourt(s,w,y)})).filter((z)=>z.d<40).sort((y,z)=>y.d-z.d)){const f=iamJuste(x.g,y),pris=Math.min(Math.max(0,y.vaut-y.couvert),p*f)
y.couvert+=pris
p-=pris/f
if(p<0.2)break}}return l}// Mailles avant de rencontrer cette menace en suivant la route w ; IAM_LOIN si elles ne se croisent pas.
function iamCourt(s,w,t){let court=IAM_LOIN
for(const k of w.pas){if(t.f===k.f){if((t.u-k.u0)*k.sens>=0)court=Math.min(court,k.depuis+Math.abs(t.u-k.u0))}else if(t.la>=0&&boutDe(s,k.f,k.sens)===t.la)court=Math.min(court,k.depuis+long(s,k.f))
else if(t.voie.some((y)=>y.f===k.f&&y.sens!==k.sens))court=Math.min(court,k.depuis+long(s,k.f)+4)}return court}// Les autres déjà à cette sortie : une IA par sa tâche, une personne qui s'y tient en regardant ce fil.
function iamDeja(s,a,id,n,f){let k=0
for(const p of a.players){const o=s.pl[p.id],m=s.ia[p.id].m
if(p.id===id||!o.enJeu)continue
if(p.level>0?m&&m.tache==='lacher'&&m.but===n&&m.fil===f:o.f<0&&o.n===n&&o.fil===f)k++}return k}// Toutes les affaires du moment, notées en énergie.
function iamAffaires(s,a,id,q){const niv=q.actif,f=s.pl[id],marche=iaMarche(s,a,id),l=[],v={},menaces=iamMenaces(s,a,niv,v),calme=s.av.etat!=='vague'
const tenus=s.pts.filter((p,n)=>s.res.pts[n][2]===1&&p.de>=0).length,ouvertes=iaPermises(q,f,gesRonde(s,a)),libres=gesMax(s,a)-trpDe(s,id).length,garde=niv<3||gesMax(s,a)<4||f.energie>ENERGIE.max-1?0:1
const derniere=!s.av.file.length&&s.av.vague>1// Le 1 ne prend un nœud, et n'en remet une contre une Mite déjà attendue, qu'une fois son énergie à moitié pleine. NOTE 2026-12-28 :
// jamais, il restait les bras croisés toute la préparation (IN-25).
const flane=niv>1||f.energie>=ENERGIE.max/2
const offre=(o)=>{if(o.note>0&&!(q.m.banni===o.n*100+o.f&&s.pas<q.m.banniT))l.push(o)}
for(let n=0;n<s.pts.length&&libres>0;n++){if(!amis(a,id,s.pts[n].de)||marche[n]>90||(niv<2&&marche[n]>12))continue
for(const x of resSorties(s,n)){if(!resPasse(s,x.f,x.sens)||!iamSolide(s,x.f)||!trpEntre(s,a,{n:0,de:id,g:'souris'},x.f,x.sens))continue
const w=iaTrace(s,a,id,x.f,x.sens>0?0:long(s,x.f),x.sens),foes=[]
let nous=0,devant=0
for(const t of s.tr)for(const k of w.pas)if(t.f===k.f){nous+=TROUPE[t.g].prix*iamPart(t);if(t.sens===k.sens)devant++;break}// Une menace se prend de face : la voie de la Mite et la mienne passent par le même fil, en sens contraire.
for(const t of menaces){const court=iamCourt(s,w,t)
if(court<IAM_LOIN)foes.push({t,x:court})}foes.sort((y,z)=>y.x-z.x)
const deja=iamDeja(s,a,id,n,x.f),boss=foes.some((y)=>y.t.boss&&y.t.n>=0),but=s.pts[w.but]
if(deja>=(boss?IAM_MONDE.boss:IAM_MONDE.fil))continue
const manque=foes.reduce((t,y)=>t+Math.max(0,y.t.vaut*1.1-(niv>2?y.t.couvert:nous*0.9)),0)
for(const g of ouvertes){const T=TROUPE[g]// Pleine, l'énergie ne coûte plus rien ; à cinq et plus, c'est la place qui manque : une troupe qui dure y vaut mieux.
let note=-T.prix*(niv>2&&f.energie>=ENERGIE.max-0.5?0.06:0.3)+(niv>2&&gesMax(s,a)<4?T.pv*T.tetes*0.04:0)-marche[n]/SKIN.vit[3]*(niv>2?0.5:0.8)// Une place se garde pour ce qui vient, quand on en a quatre ou plus : une troupe sans personne à battre la tient le temps d'un trajet.
if(libres<=garde&&!boss&&!foes.some((y)=>y.t.n>=0&&y.t.d<16))continue
if(foes.length&&(manque>0||boss)){const y=foes[0].t,presse=1+4/(1+y.d/14)// Dès le 3, la troupe qui la bat ; avant, celle qui est déjà sur la tête.
const juste=niv<3?1:foes.slice(0,4).reduce((t,z)=>t+iamJuste(g,z.t),0)/Math.min(4,foes.length)
note+=Math.min(T.prix*1.4,boss?8:manque)*juste*presse*0.7// De face, elle n'en sent que la moitié : le 4 et le 5 prennent un autre fil.
if(boss&&niv>3&&foes[0].t.face>=0&&w.pas.some((k)=>k.f===foes[0].t.face))note*=0.5}if(w.stop&&s.res.pts[w.but][2]===1&&but.de===PERSONNE&&g!=='ver'&&flane)note+=IAM_BONUS*(tenus<5?1:0.5)*(calme?1.5:1)*(devant&&niv>1?0.15:1)*(g==='souris'||g==='belier'?1.15:1)-w.L/T.vit*0.08// Pleine, elle renforce qui tient déjà : dix d'énergie qui dorment devant une Mite ne servent à personne.
if(niv>1&&!calme&&foes.length&&manque<=0&&f.energie>=ENERGIE.max-0.5)note+=iamJuste(g,foes[0].t)
if(niv<2&&(calme?foes.length>0&&flane:f.energie>=ENERGIE.max*(foes.length?0.5:0.9)))note+=2// La boîte du premier calme attend qu'on la frappe : une troupe par boîte suffit.
if(niv>1&&g!=='ver'&&!devant&&trpBoite(s,boutDe(s,x.f,x.sens))>=0)note+=3.4
if(g==='ver'&&niv>2){const p=s.pts[boutDe(s,x.f,x.sens)],blesse=s.tr.some((t)=>t.f===x.f&&t.sens===x.sens&&t.g!=='ver'&&iamPart(t)<0.7)
if(amis(a,id,p.de)&&p.max-p.laine>3&&!devant)note+=s.av.pelotes.includes(boutDe(s,x.f,x.sens))?(p.laine*2<p.max?4:calme?3:1):1
if(blesse)note+=2}// Le 5 fait la paire : derrière la troupe d'un autre, les deux vont à l'allure de la plus rapide.
if(niv>4&&g!=='souris'&&s.tr.some((t)=>t.f===x.f&&t.sens===x.sens&&t.de!==id&&t.g!==g&&Math.abs(t.u-(x.sens>0?0:long(s,x.f)))<s.res.e*3))note+=0.8
if(niv>4&&!derniere&&calme&&f.energie-T.prix<3)note-=0.6
if(g!==f.porte)note-=niv<3?3:0.2
if(g==='herisson'&&!nous&&foes.length&&!foes[0].t.vole)note-=0.8
offre({tache:'lacher',n,f:x.f,sens:x.sens,g,note:note*(deja?0.5:1)})}}}if(niv>2)for(let n=0;n<s.pts.length;n++)if(s.pts[n].poudre>40&&amis(a,id,s.pts[n].de)&&marche[n]/SKIN.vit[3]*PAS_S<s.pts[n].poudre)offre({tache:'garde',n,f:-1,sens:1,g:'',note:3.5-marche[n]*0.06})
if(niv>3&&f.ciseaux<=0)for(const p of s.ponts)iamPont(s,a,id,p,marche,menaces,offre)
return l.sort((x,y)=>y.note-x.note)}// Couper sous la vague : ce qui sera sur le pont quand il cédera, si j'y arrive avant.
function iamPont(s,a,id,p,marche,menaces,offre){if(p.etat!==0)return
const l=long(s,p.f),F=s.res.fils[p.f],va=Math.min(marche[F[0]]+l*PONT.de,marche[F[1]]+l*PONT.de)/SKIN.vit[3],quand=va+signe(a,PONT.annonce)/PAS_S
if(s.tr.some((t)=>t.f===p.f&&surPont(s,p.f,borne(t.u+TROUPE[t.g].vit*quand*t.sens,0,l))))return
let note=0,cote=1// Une coupe à la fois sur le même pont : les autres ciseaux attendent.
if(a.players.some((o)=>o.id!==id&&s.ia[o.id].m&&s.ia[o.id].m.tache==='couper'&&s.ia[o.id].m.fil===p.f))return
for(const t of menaces){const k=t.n<0||t.vole?null:t.voie.find((x)=>x.f===p.f)
if(!k)continue// Elle vient par ici : on l'attend au bord où elle n'est pas encore, six secondes au plus.
const entre=(k.de+l*PONT.de)/MITES[t.g].vit,sort=(k.de+l*PONT.a)/MITES[t.g].vit
if(sort>quand&&entre<quand+(t.boss?6:2)){note+=t.boss?9:t.vaut*0.9;cote=k.sens}}offre({tache:'couper',n:-1,f:p.f,sens:cote,g:'',note:note*1.3-PONT.prix*0.5-va*0.3})}// Rien à faire : au calme comme dans la vague, attendre là où l'on servira. Le 4 et le 5 vont au point à nous le plus avancé sur la
// route annoncée que personne ne tient, les autres restent près de la pelote.
function iamPoste(s,a,id,niv){const marche=iaMarche(s,a,id),d=mitLoin(s,{},s.av.pelotes)
let bon=s.av.pelotes[id%s.av.pelotes.length],mieux=-IAM_LOIN
if(niv<3)return bon
const route=iamMenaces(s,a,niv,{}).reduce((l,t)=>{for(const k of t.voie)l.push(boutDe(s,k.f,k.sens));return l},[])
for(let n=0;n<s.pts.length;n++){if(!amis(a,id,s.pts[n].de)||marche[n]>90)continue
const gens=a.players.filter((p)=>p.id!==id&&(p.level>0?s.ia[p.id].m&&s.ia[p.id].m.but===n:s.pl[p.id].n===n)).length
const note=(route.includes(n)?6:0)+(niv>3?d[n]*0.12:-d[n]*0.1)-marche[n]*0.1-gens*4
if(note>mieux){mieux=note;bon=n}}return bon}function iamChoisit(s,a,id,q){const m=q.m,niv=q.actif,l=iamAffaires(s,a,id,q),N=IA_NIV[niv]
m.dessein=s.pas+iaEntre(q,N.pense)// Le 1 ne compare rien, le 2 se trompe une fois sur quatre : un coup permis parmi ceux qui servent un peu.
const o=niv<2?l[Math.floor(iaDe(q)*l.length)]:niv<3&&l.length>1&&iaDe(q)<0.25?l[1]:l[0]
if(m.tache==='lacher'&&o&&o.tache==='lacher'&&o.n===m.but&&o.f===m.fil&&o.sens===m.sens&&o.g===m.g)return
m.depuis=s.pas
m.geste=0
m.agir=s.pas+iaEntre(q,N.agir)
if(!o){m.tache='garde';m.but=iamPoste(s,a,id,niv);m.fil=-1;m.g='';return}m.tache=o.tache
m.but=o.n
m.fil=o.f
m.sens=o.sens
m.g=o.g}function iamRend(s,q,banni){const m=q.m
if(banni){m.banni=m.but*100+m.fil;m.banniT=s.pas+150}m.tache=''
m.dessein=Math.min(m.dessein,s.pas+iaEntre(q,IA_NIV[q.actif].agir))}
/*
	* Un pas d'une IA de l'équipe : choisir à son rythme, aller au point, viser le fil, porter la bonne troupe, appuyer. `ici` a le dernier
	* mot, comme sur la tête d'une personne : elle n'appuie que si le geste partirait.
	*/
function iamAventure(s,a,p){const id=p.id,q=iamFiche(s,id,p.level),m=q.m,w=q.main,f=s.pl[id],niv=p.level
if(!s.av||!f.enJeu||f.assis>0||f.coupe>=0||s.av.etat==='gagne'||s.av.etat==='perdu')return w// Un niveau neuf : ce qu'on voulait faire sur l'autre tissu n'a plus de sens.
if(m.tour!==s.av.niveau){m.tour=s.av.niveau;m.tache='';m.banni=-1;m.dessein=s.pas+iaEntre(q,IA_NIV[niv].agir)}if(m.tache==='lacher'||m.tache==='couper'){if(s.pas-m.depuis>IAM_TACHE)iamRend(s,q,true)}// Une décision par pas pour toute l'équipe, chacune à son tour.
if(s.pas>=m.dessein&&s.pas%a.players.length===id)iamChoisit(s,a,id,q)
if(s.pas<m.agir||!m.tache)return w
if(m.tache==='couper'){iamVaCouper(s,a,p,q);return w}if(f.f>=0||f.n!==m.but){[w.x,w.y]=iaVa(s,a,id,m.but);return w}if(m.tache==='garde')return w
if(f.fil!==m.fil||f.vers!==m.sens){if(s.pas%8<3)[w.x,w.y]=iaPousse(s,m.but,m.fil,m.sens);return w}if(f.porte!==m.g){w.b=niv<2?false:s.pas%6===0;if(niv<2)m.g=f.porte;return w}const r=ici(s,p,a)
if(r.fait==='lacher'){if(m.geste++%6===0){w.a=true;m.ouT=f.laches[m.g]}else if(f.laches[m.g]>m.ouT)iamRend(s,q,false)
else if(m.geste>24)iamRend(s,q,true)}else if(f.laches[m.g]>m.ouT&&m.geste)iamRend(s,q,false)
else if(r.non!=='MANQUE'&&s.pas-m.depuis>90)iamRend(s,q,true)
return w}function iamVaCouper(s,a,p,q){const f=s.pl[p.id],m=q.m,w=q.main,l=long(s,m.fil),pont=pontDe(s,m.fil)
if(!pont||pont.etat!==0){iamRend(s,q,false);return}// Du côté où la file n'est pas encore : une bête qui me touche annule tout.
const tete=s.mi.find((x)=>x.f===m.fil&&mitVie(x)>0),vers=tete?tete.sens:m.sens,lieu=l*(vers>0?PONT.a-0.04:PONT.de+0.04)
if(f.f!==m.fil||Math.abs(f.u-lieu)>0.5){[w.x,w.y]=iaVaSur(s,a,p.id,m.fil,lieu);return}const r=ici(s,p,a),quand=signe(a,PONT.annonce)/PAS_S// Sur le pont, elle attend que la file soit dessous ; personne n'arrive, elle s'en va.
const pris=s.mi.filter((x)=>x.f===m.fil&&mitVie(x)>0&&!mitVole(x)&&surPont(s,m.fil,x.u+MITES[x.g].vit*quand*x.sens)).length
if(r.fait==='couper'&&pris){w.a=m.geste++%6===0;return}if(s.pas-m.depuis>9*PAS_S||r.non==='TES TROUPES')iamRend(s,q,true)}// Sac de Nœuds : ce que l'écran et le téléphone disent à chacun (SPEC §83). La fiche, le moment, le conseil, les repères, les boutons.
//
// Tout ici lit l'état et n'écrit rien. Une phrase n'est dite que si elle est vraie à l'instant où elle paraît : chacune interroge la règle
// elle-même (ici, gesChemin, iaTrace), jamais une copie. Les noms montrés et leurs clés : 00, en tête.
// NOTE 2026-12-28 (2.15.1) : demande du propriétaire, « on ne sait pas qui on est, ce qu'on a ni quoi faire ».
const LEC_NOMS={ourson:'Blindé',herisson:'Canon',souris:'Éclaireurs',belier:'Foreur',ver:'Soudeur'}
const LEC_UN={ourson:'un Blindé',herisson:'un Canon',souris:'des Éclaireurs',belier:'un Foreur',ver:'un Soudeur'}
const LEC_LE={ourson:'le Blindé',herisson:'le Canon',souris:'les Éclaireurs',belier:'le Foreur',ver:'le Soudeur'}// Toujours un verbe : « Casse-nœuds » et « Soigneur », seuls sur leur ligne, se lisaient comme un état ou une carte de plus.
// « Bat » va toujours avec l'image de la proie, et « Bat Éclaireurs » passerait les douze signes d'une fiche : ici, « Sa proie ».
const LEC_BAT={ourson:['Sa proie','item:souriceau'],herisson:['Bat Blindé','item:ourson'],souris:['Bat Canon','item:herisson'],belier:['Bat nœuds','item:noeud'],ver:['Répare','item:ver']}
const LEC_OBJETS={manteau:'Plus de vie',grelot:'Plus vite',de:'Pare-tirs',epingle:'Court-jus',elastique:'Anti-chute',double:'En double'}// À deux joueurs ou moins, la grande fiche n'a que dix signes à côté de son image : un nom coupé se lit moins bien
// que « Sa proie » à côté du dessin. Jamais « Bat » seul : devant l'image d'un Canon, on lisait que c'est lui qui bat.
const lecBref=(dit)=>(dit.length>10?'Sa proie':dit)// Qui attaque se dit toujours par son pseudo (D-585) : sans lui, on répond à une troupe sans savoir à qui l'on a affaire.
const lecDe=(nom)=>('AEIOUYÉÈÊÀÂÎÔÛŒ'.includes(nom.charAt(0).toUpperCase())?"d'":'de ')+nom
const lecQui=(a,t)=>a.players[t.de].name// Par lettre d'espèce : le nom, l'image, et pourquoi la bonne troupe est la bonne.
const LEC_MITES={G:['Rongeuse','item:grignote','Il écrase la Rongeuse'],N:['Volantes','item:nuee','Il touche les Volantes en plein vol'],C:['Broyeuse','signe:croque','Il bat la Broyeuse'],F:['Carapace','item:fourreau','Il casse la Carapace'],S:['Cracheuse','item:cracheuse','Ils battent la Cracheuse'],O:['Porteuse','signe:pondeuse','Il bat la Porteuse'],D:['Brouilleuse','item:poudreuse',"Ils battent la Brouilleuse"],X:['Coupe-fil','signe:coupefil','Ils battent le Coupe-fil'],K:['Capsule','signe:oeuf',"Il casse la Capsule encore fermée"],goulue:['La Rame','item:goulue',''],bobineuse:['La Bobineuse','signe:bobineuse',''],cocon:['Le Caisson','signe:cocon',''],reine:['La Matrice','signe:reine',''],}// Le refus d'un bouton, en mots de la fiche : la clé reste celle de ici() (30), que l'IA lit aussi.
const LEC_NON={COMPLET:'Fil plein','FIL COUPÉ':'Pont coupé','TES TROUPES':'Troupes amies',SOLIDE:'Trop solide','DÉJÀ COUPÉ':'Une seule coupe','PAS À TOI':'Fil pas à toi','UNE SEULE':'Une seule troupe',}// repere : secondes où les repères d'un moment restent ; presse : secondes de marche sous lesquelles une troupe est une menace ;
// garde : secondes où l'on dit que les nœuds fondent d'abord ; coupe : secondes avant la fin où l'on dit à quoi chaque pelote sera ramenée ;
// tours : la même chose en tours ; pont : mailles d'où l'on va couper ; su : fois après lesquelles on n'explique plus ;
// echec : fois où la même chose rate avant qu'on dise quoi faire.
const LEC={repere:12,presse:7,tours:2,pont:6,su:2,echec:3,pousse:4,finale:4,garde:6,coupe:10,rond:15}
const lecS=(a,pas)=>Math.max(0,pas)/a.realSeconds(100)*100                                  // des pas de jeu aux secondes de la salle
const lecForte=(g)=>'signe:forte-'+gesImage(g).slice(5)
const lecPlein=(v)=>Math.floor(v+0.005)
const lecLa=(s,id)=>{const q=s.pl[id];return q.enJeu&&!q.sorti&&q.attend<=0&&q.assis<=0&&q.coupe<0}// ----- La fiche -----
// Aux tours, un ordre posé a déjà pris son énergie à l'œil. Ceux des dernières secondes restent cachés jusqu'à la cloche : la fiche est
// sur l'écran de tous, elle ne les trahit pas.
const lecVus=(s,a,id)=>(gesPrepare(s,a)?s.pt.f[id].ordres.filter((o)=>!o.tard):[])
const lecEnergie=(s,a,id)=>lecPlein(s.pl[id].energie-lecVus(s,a,id).reduce((t,o)=>t+o.prix,0))// La vitesse de l'énergie, tue quand elle est pleine : le revenu du tour qui vient, ou ce que les nœuds ajoutent, face à zéro nœud (la table part déjà d'un bonus).
// NOTE 2026-12-28 : écrit sur la ligne de l'énergie. À côté des nœuds, « +17 % » ne disait pas de quoi.
const lecTable=(s)=>(s.ensemble?AV.bonus:ENERGIE.bonus)
const lecCran=(l,n)=>l[Math.min(l.length-1,n)]
const lecTourGain=(s,a,id)=>PT.energie*(s.pt.tour+1>=s.fin0?ENERGIE.fois:1)+lecCran(PT.bonus,regTenus(s,a,id))
function lecBonus(s,a,id){if(s.tours)return lecEnergie(s,a,id)<ENERGIE.max?'+'+lecTourGain(s,a,id):''// La dernière phase double l'énergie de tous : c'est ce nombre-là qu'il faut lire alors, pas la part des nœuds.
if(s.phase>1)return s.pl[id].energie<ENERGIE.max?'×'+ENERGIE.fois:''
const l=lecTable(s),v=Math.round(((1+lecCran(l,regTenus(s,a,id)))/(1+l[0])-1)*100)
return v>0&&s.pl[id].energie<ENERGIE.max?'+'+v+'%':''}// Les secondes à attendre pour que l'énergie atteigne `prix` : ce qui manque est du temps, pas un nombre à calculer.
const lecDans=(s,a,id,prix)=>Math.max(1,Math.ceil(lecS(a,(prix-gesLibre(s,a,id))*ENERGIE.periode/(1+lecCran(lecTable(s),regTenus(s,a,id)))/(s.phase>1?ENERGIE.fois:1))))
function lecVie(s,a,id){const q=s.pl[id]
if(s.ensemble)return{id:'life',art:'item:pelote',kind:'bar',label:'Pile',n:Math.ceil(s.av.laine),max:s.pts[s.av.pelotes[0]].max}
const p=s.pts[q.chez],la=p&&p.de===id&&p.laine>0,siege=la&&(!q.perdue||p.petit)// Plus de pelote ni de mini-pelote : ce qui le garde en jeu est la laine de tous ses nœuds. Le plein reste celui d'une mini-pelote : 7 sur
// les 8 de son dernier nœud remplissait la barre de vert.
if(!siege){const l=s.pts.filter((v)=>v.de===id&&v.laine>0)
return{id:'life',art:'item:pelote',kind:'bar',label:'Charge',n:Math.ceil(l.reduce((t,v)=>t+v.laine,0)),max:Math.max(PELOTE.petit,l.reduce((t,v)=>t+v.max,0))}}return{id:'life',art:q.perdue?'item:mini':'item:pelote',kind:'bar',label:q.perdue?'Mini-pile':'Pile',n:Math.ceil(p.laine),max:p.max}}// La troupe que je tiens est la dernière ligne, et « Bat … » la suit aussitôt : son image, son nom, son prix et sa proie se lisent d'un
// trait. Au-delà de quatre joueurs la fiche ne garde que ses premiers nombres : la troupe y passe avant les nœuds. Son prix est de la
// couleur de l'énergie quand elle suffit. L'énergie se tait (quiet) : elle bouge une fois par seconde et couvrirait ce qui compte.
// NOTE 2026-12-28 : à trois et quatre, un conseil affiché cache les dernières lignes ; la troupe partait, et « Bat Canon » restait seul sous
// les nœuds. Le temps du conseil, il tient trois lignes en bataille, elle passe donc devant les nœuds ;
// quatre quand il y a des ordres ou des essais, qui cèdent alors leur place : sa proie la suit dans les deux cas.
function lecRangs(s,a,p){const id=p.id
const n=a.players.length,conseil=n>2&&n<5&&!p.bot&&!!lecConseil(s,p,a)
const q=s.pl[id],e=lecEnergie(s,a,id),prix=prixDe(q.porte),cache=lecCache(s,a)
const energie={id:'energie',art:'item:energie',label:'Énergie',n:e,max:ENERGIE.max,note:lecBonus(s,a,id),quiet:true}
const noeuds={id:'noeuds',art:'item:noeud',label:'Nœuds',n:regTenus(s,a,id)},suite=[]
const troupe=cache?[]:[{id:'prete',art:gesImage(q.porte),label:LEC_NOMS[q.porte],n:prix,note:'énerg.',tone:e>=prix?'soleil':'brume',quiet:true}]
if(gesPrepare(s,a))suite.push({id:'ordres',art:'signe:choisis',label:'Ordres',n:lecVus(s,a,id).length,max:PT.ordres})// Une allure réglée à part pour cette place se lit toute la partie (V23) ; Pelote et Énergie ont déjà leur ligne.
const allure=s.tours?'mouvements':'vitesse'
if(!s.ensemble&&a.statsApart(p)&&a.statOpt(p)[allure]!==a.opt[allure])suite.push({id:'allure',art:'speed',label:s.tours?'Mouvements':'Vitesse',n:a.statOpt(p)[allure],max:5,quiet:true})
if(s.ensemble)suite.push({id:'essais',art:'signe:essai',label:'Essais',n:s.av.reprises,max:AV.reprises})
return n>4||(conseil&&!suite.length)?[energie,...troupe,noeuds,...suite]:conseil?[energie,noeuds,...troupe,...suite]:[energie,noeuds,...suite,...troupe]}const lecCache=(s,a)=>gesPrepare(s,a)&&touCache(s)// Face aux Mites, ce que bat la troupe est une espèce de ce niveau : celle qu'on découvre, sinon la dernière de la liste, la plus dure.
// « Sa proie » se lit à côté de l'image quand le nom ne tient pas.
function lecBatMite(s,g){if(g==='ver')return LEC_BAT.ver
const l=NIVEAUX[s.av.niveau].vagues.reduce((t,v)=>t.concat(v),[]).filter((e)=>MITES[e.e].proie===g),e=(l.find((x)=>x.neuf)||l[l.length-1]||(MITES.G.proie===g?{e:'G'}:null))
if(!e)return null
const[nom,art]=LEC_MITES[e.e]
return[nom.length>8?'Sa proie':'Bat '+nom,art]}function lecEffets(s,a,id){const q=s.pl[id],p=s.ensemble?null:s.pts[q.chez],l=[]
if(p&&p.de===id&&p.abri>0&&p.petit)l.push(s.tours?{id:'abri',art:'shield',label:'Protégée'}:{id:'abri',art:'shield',label:'Protégée',left:lecS(a,p.abri),of:lecS(a,PELOTE.abri)})
const objet=q.obj?[{id:'objet',art:'item:'+q.obj,label:LEC_OBJETS[q.obj]}]:[],serre=a.players.length>4// À cinq et plus la fiche n'a que des images : celle d'une proie, sans son « Bat », passerait pour une seconde troupe.
const bat=serre||lecCache(s,a)?null:s.ensemble?lecBatMite(s,q.porte):LEC_BAT[q.porte]
if(bat)l.unshift({id:'bat',art:bat[1],label:a.players.length<=2?lecBref(bat[0]):bat[0]})
l.splice(bat?1:0,0,...objet)// La troupe forte se fixe pour toute la partie au troisième lâcher : on prévient avant le dernier. En mots seulement (wide) :
// à cinq et plus, l'animal couronné sans « Encore un » passait pour une troupe forte déjà gagnée, à la place des nœuds.
const presque=!q.prefere&&RONDE.find((g)=>q.laches[g]===PREFERE-1)
if(presque)l.push({id:'forte',art:lecForte(presque),label:'Encore un',wide:true})
if(q.ciseaux>0&&!s.tours)l.push({id:'ciseaux',art:'item:ciseaux',label:'Pinces',left:lecS(a,q.ciseaux),of:lecS(a,PONT.ciseaux)})
return l.slice(0,3)}function lecEtat(s,a,id){const q=s.pl[id]
if(q.sorti)return null                                 // le noyau écrit « Éliminé » lui-même
if(q.attend>0)return s.tours?{text:'Pause '+q.attend+(q.attend>1?' tours':' tour')}:{text:'Revient',left:lecS(a,q.attend)}
if(q.assis>0)return{text:'Touché'}                // sans compte : huit dixièmes de seconde ne valent pas d'effacer toute la fiche
return null}function lecFiche(s,p,a){const q=s.pl[p.id]
if(!s.res||!q)return{life:null,rows:[],has:[],role:null,status:null}
if(q.sorti)return{life:{...lecVie(s,a,p.id),n:0},rows:[],has:[],role:null,status:null}
return{life:lecVie(s,a,p.id),rows:lecRangs(s,a,p),has:lecEffets(s,a,p.id),status:lecEtat(s,a,p.id),role:q.prefere?{art:lecForte(q.prefere),label:LEC_NOMS[q.prefere]+' +'}:null,}}// ----- Le moment : où en est la partie, et ce qui vient -----
const LEC_LIBRES={art:'signe:libre',label:'Nœuds libres'},LEC_ATTAQUE={art:'signe:attaque',label:'Attaque'},LEC_FOND={art:'item:fond1',label:'Surcharge'}
const LEC_AVANCE={art:'signe:attaque',label:'Fin avancée'}
function lecMoment(s,a){if(!s.res)return null
if(s.scene>0||s.done)return{now:{art:'item:pelote',label:'Fin'},next:null,hot:false}
return s.ensemble?lecMomentAve(s,a):s.tours?lecMomentTours(s,a):lecMomentBat(s,a)}function lecMomentBat(s,a){const vers=(chose,cible,depuis)=>({...chose,left:lecS(a,cible-s.pas),of:Math.max(1,lecS(a,cible-depuis))}),F=s.fin0
if(s.phase===0)return{now:LEC_LIBRES,next:vers(LEC_ATTAQUE,T_AFFRONTER,0),hot:false}// Plus qu'une pelote debout : la règle avance la fin (balSaut). Sans un mot, l'horloge semblait sauter toute seule.
// Perdue tôt, elle laisse encore une minute (PLANCHER_FIN) : la barre avance alors comme avant, et le rouge attend les dix dernières secondes.
if(s.phase===1)return F<T_FIN[a.opt.fin]?{now:LEC_AVANCE,next:vers(LEC_FOND,F,T_AFFRONTER),hot:F-s.pas<=SAUT}:{now:LEC_ATTAQUE,next:vers(LEC_FOND,F,T_AFFRONTER),hot:false}
if(s.rythme===0)return{now:LEC_FOND,next:vers({art:'signe:fond2',label:'Plus vite'},F+FONTE.a[1],F),hot:true}
if(s.rythme===1)return{now:{art:'signe:fond2',label:'Surcharge'},next:vers({art:'signe:fond3',label:'Extinction'},F+FONTE.a[2],F+FONTE.a[1]),hot:true}
return{now:{art:'signe:fond3',label:'Extinction'},next:vers({art:'item:pelote',label:'Fin'},Math.min(F+FONTE.fin,s.pas+lecTient(s,a)),F+FONTE.a[2]),hot:true}}// Au dernier cran, un point par joueur tous les `pas` : la partie finit quand l'avant-dernier camp n'a plus rien. Le duel à la vraie
// heure, et non l'heure limite, qui affichait quarante secondes quand il en restait quatre.
function lecTient(s,a){const camps=[]
for(const p of a.players){const c=equipe(a,p.id),v=camps.find((x)=>x.c===c),l=Math.ceil(regLaine(s,a,p.id))*FONTE.pas[2]
if(v)v.l=Math.max(v.l,l);else camps.push({c,l})}return camps.map((x)=>x.l).sort((x,y)=>y-x)[1]||0}// Le chrono du tour a déjà sa barre et son compte : à droite va ce qu'aucun des deux ne dit, dans combien de tours la partie change.
function lecMomentTours(s,a){const t=s.pt.tour,vers=(chose,tour,depuis)=>({...chose,left:Math.max(0,tour-t),of:Math.max(1,tour-depuis),unit:'tours'})// Ce que la fonte ôtera à la fin de CE tour : le nombre décide du dernier ordre, il passe devant l'heure de la fin.
const perte=lecPerte(s)
if(perte>0)return{now:lecTemps(s,a),next:{art:'item:fond1',label:perte>99?'Tout part':'-'+perte+' charge'},hot:true}
const suite=t<PT.affronter?vers(LEC_ATTAQUE,PT.affronter,1):vers(LEC_FOND,s.fin0,PT.affronter)
return{now:lecTemps(s,a),next:suite,hot:false}}// La révélation se joue en quatre temps, et chacun y a un ordre à la fois. NOTE 2026-12-28 : quatre ronds numérotés le disaient au bas de l'écran,
// trop près du bord pour se lire (Y2) et sur une pelote à huit ; le bandeau le dit, là où l'on regarde déjà.
const lecTemps=(s,a)=>(a.turn.together?{art:'signe:choisis',label:'Choisis'}:{art:'item:souriceau',label:'Étape '+borne(Math.floor(s.pt.horloge/PT.pas)+1,1,PT.battements)+'/'+PT.battements})// La laine que la fonte prend à une pelote à la fin du tour en cours : le calcul de touFonte (45), 0 tant qu'elle n'a pas commencé.
function lecPerte(s){const rang=s.pt.tour-s.fin0
return rang<0?0:rang>=PT.fonte.length?TOU_TOUT:PT.fonte[s.rythme>1?PT.fonte.length-1:rang]}const lecBoss=(s)=>(aveBoss(s.av)?NIVEAUX[s.av.niveau].boss:'')
const lecVague=(s,n)=>(n<2?{art:'signe:mite',label:'Vague '+(n+1)}:lecBoss(s)?{art:LEC_MITES[lecBoss(s)][1],label:LEC_MITES[lecBoss(s)][0]}:{art:'signe:mite',label:'Dernière'})
function lecMomentAve(s,a){const v=s.av,reste=v.file.length+s.mi.filter((m)=>m.g!=='K').length,faible=v.laine*3<=s.pts[v.pelotes[0]].max
if(v.etat==='gagne')return{now:{art:'signe:sauvee',label:'Niveau gagné'},next:null,hot:false}
if(v.etat==='perdu')return{now:{art:v.reprises>1?'signe:essai':'item:pelote',label:v.reprises>1?'Nouvel essai':'Fin'},next:null,hot:true}
if(v.etat!=='vague')return{now:{art:'item:noeud',label:'Prépare-toi'},next:{...lecVague(s,v.vague),left:lecS(a,v.t),of:Math.max(1,lecS(a,aveDure(v)))},hot:false}
const now=v.vague<2?{art:'signe:mite',label:'Vague '+(v.vague+1)+'/3'}:lecVague(s,2),rage=aveRage(v)// Une vague qui traîne s'emballe (aveTraine, 50) : la barre d'abord, puis le mot, rouge tant que cela dure.
if(v.hate)return{now:{...now,label:'Emballement'},next:{art:'item:grignote',label:reste+' à battre'},hot:true}
if(rage<=AVE_RAGE.avant)return{now,next:{art:'signe:mite',label:'Emballement',left:lecS(a,rage),of:lecS(a,AVE_RAGE.avant)},hot:true}
return{now,next:{art:'item:grignote',label:reste+' à battre'},hot:faible||!!lecBoss(s)}}// ----- Le conseil : une seule chose à faire, la plus utile, et seulement à qui ne l'a pas encore faite deux fois -----
// « Effleure » : pouce tenu, on part marcher sur le fil, là où l'on ne lâche plus ou sous les pattes de l'ennemi.
const LEC_PUIS='Effleure, puis lâche '
const lecDit=(art,text,why,at)=>({art,text,why,at:at||null})// Mailles de marche du joueur à chaque point, d'où qu'il soit sur son fil.
function lecLoin(s,o){if(o.f<0)return regDepuis(s,o.n)
const q=s.res.fils[o.f],d=regDepuis(s,q[0]),b=regDepuis(s,q[1])
return d.map((v,n)=>Math.min(o.u+v,q[2]-o.u+b[n]))}// Les points déjà visés par une troupe de mon camp, ou par un ordre posé : on n'y envoie pas une seconde fois.
function lecVises(s,a,id){const l=s.tr.filter((t)=>amis(a,t.de,id)&&!trpHors(t)).map((t)=>iaTrace(s,a,t.de,t.f,t.u,trpSens(t)))
for(const o of lecVus(s,a,id))if(o.fait==='lacher')l.push(iaTrace(s,a,id,o.f,o.u,o.sens))
return l.filter((w)=>w.stop).map((w)=>w.but)}
/*
	* Ce qui empêche de lâcher la troupe g ici et maintenant, dit comme un geste à faire ; null quand rien n'empêche. Un fil déjà plein
	* rend '' : il n'y a alors rien à conseiller, attendre est la bonne réponse.
	*/
function lecAvant(s,p,a,g){const id=p.id,q=s.pl[id],o=gesOu(s,a,id),manque=prixDe(g)-lecEnergie(s,a,id)
if(!regTeint(s,a,id,o)){const d=lecLoin(s,o)
let bon=-1
s.pts.forEach((v,n)=>{if(v.laine>0&&amis(a,id,v.de)&&(bon<0||d[n]<d[bon]))bon=n})
return bon<0?'':lecDit('item:noeud','Reviens sur ton fil','On lâche là où le fil est à ta couleur',resPt(s,bon))}if(q.porte!==g)return lecDit(gesImage(g),'Change pour '+LEC_LE[g],q.porte==='ver'?'Le Soudeur ôte très peu de charge':LEC_NOMS[g]+' : '+prixDe(g)+" d'énergie",null)
if(manque>0){if(!s.tours)return lecDit('item:energie',"Attends l'énergie","Il t'en faut "+prixDe(g)+' pour '+LEC_UN[g],null)
return lecDit('item:energie','Garde ton énergie','Elle remonte de '+lecTourGain(s,a,id)+' au tour suivant',null)}// Aux tours, A reprendrait l'ordre qu'on vient de poser ici : le conseil suivi à la lettre l'annulait, puis le reposait, sans fin.
if(gesPrepare(s,a)&&touOrdre(s,id)>=0)return''
const w=ici(s,p,a)
return w.fait==='lacher'?null:''}// Un pont ouvert sur la route : rien n'y passe, on n'y envoie personne.
const lecCoupe=(s,w)=>w.pas.some((z)=>{const p=pontDe(s,z.f);return!!p&&p.etat===2})// Une troupe d'en face arrive chez moi : laquelle, et dans combien de temps. Déjà attaquée par ce qui la bat, elle n'est plus une urgence.
function lecMenace(s,a,id){const chez=s.pl[id].chez
let bon=null
if(s.pts[chez].de!==id||s.pts[chez].laine<=0)return null
for(const t of s.tr){if(amis(a,t.de,id)||trpHors(t))continue
const w=iaTrace(s,a,t.de,t.f,t.u,trpSens(t)),quand=s.tours?w.L/(PT.marche[t.g]*PT.battements):w.L/TROUPE[t.g].vit
if(!w.stop||w.but!==chez||quand>(s.tours?LEC.tours:LEC.presse)||(bon&&bon.quand<=quand))continue
if(s.tr.some((m)=>amis(a,m.de,id)&&m.cible==='t'+t.n&&TROUPE[m.g].proie===t.g))continue
bon={t,quand}}return bon}// Sur la pelote, ou pelote au tiers : c'est cela que le conseil dit d'abord, même à qui sait déjà répondre ; à celui-là, le fait et le nom de
// l'attaquant, plus la troupe à lâcher. NOTE 2026-12-29 (D-619) : lire qui bat qui, c'est le jeu ; l'écran le lisait à sa place toute la partie.
const lecPresse=(s,id,m)=>{const p=s.pts[s.pl[id].chez];return m.quand*TROUPE[m.t.g].vit<=s.res.e*2||p.laine*3<=p.max}// Le fil par où elle arrivera chez moi, et le point à regarder pour lui faire face : elle-même si elle y est déjà, sinon l'autre bout.
function lecFace(s,a,t){const l=iaTrace(s,a,t.de,t.f,t.u,trpSens(t)).pas,z=l[l.length-1]
return{f:z.f,sens:-z.sens,at:z.f===t.f?resXY(s,t.f,t.u):resPt(s,departDe(s,z.f,z.sens))}}// Aux tours, le fantôme n'a que tant de cases : on ne l'envoie pas là où il ne peut pas arriver ce tour-ci. Revenir sur ses pas les rend ; un pont
// en compte deux, ouvert il ne se passe pas (touSuivant, 45).
function lecPeut(s,a,id,n){if(!gesPrepare(s,a))return true
const F=s.pt.f[id],l=F.arrets
if(F.n===n||s.pl[id].n===n||l.some((v)=>v.n===n))return true
const vus=F.f>=0?s.res.fils[F.f].slice(0,2).map((v)=>[v,1]):[[F.n,0]]
const max=a.statOpt(a.players[id]).mouvements-l.length
for(let i=0;i<vus.length;i++){const[v,d]=vus[i]
if(d<=max&&v===n)return true
if(d<max)for(const x of resSorties(s,v)){const w=pontDe(s,x.f),b=boutDe(s,x.f,x.sens)
if(!(w&&w.etat===2)&&!vus.some((z)=>z[0]===b&&z[1]<=d+(w?2:1)))vus.push([b,d+(w?2:1)])}}return false}function lecRiposte(s,p,a){const id=p.id,m=lecMenace(s,a,id),t=m&&m.t
if(!t)return null
const presse=lecPresse(s,id,m)// Jamais aux tours : rien ne bouge pendant qu'on choisit, le fait restait affiché vingt secondes et cachait « Dis que tu as fini ».
if(s.faits[id].proies>=LEC.su||s.faits[id].garde>=LEC.su*2)return presse&&!s.tours?lecDit('item:pelote','Ta pile est attaquée',lecQui(a,t)+" t'envoie "+LEC_UN[t.g],resPt(s,s.pl[id].chez)):null
const ronde=gesRonde(s,a),g=ronde.find((x)=>TROUPE[x].proie===t.g)||IA_CONTRE[t.g].find((x)=>ronde.includes(x)),chez=resPt(s,s.pl[id].chez)// La réponse est déjà parmi mes ordres : la redire faisait poser et reprendre le même.
if(!g||(gesPrepare(s,a)&&s.pt.f[id].ordres.some((o)=>o.fait==='lacher'&&o.g===g)))return null
const avant=lecAvant(s,p,a,g),la=resXY(s,t.f,t.u),envoi=lecQui(a,t)+" t'envoie "+LEC_UN[t.g]
const pourquoi=TROUPE[g].proie===t.g?(g==='souris'?'Ils battent ':'Il bat ')+LEC_LE[t.g]+' '+lecDe(lecQui(a,t)):envoi
const o=gesOu(s,a,id),F=lecFace(s,a,t),pres=o.n===s.pl[id].chez||(o.f===F.f&&o.sens===F.sens),rentre=lecPeut(s,a,id,s.pl[id].chez)
if(avant&&avant.text==='Reviens sur ton fil')return rentre?lecDit('item:pelote','Retourne à ta pile',envoi,chez):null// D'un autre nœud, aucun fil ne la regarde : « Tourne-toi » n'y menait nulle part. On n'y rappelle que si elle presse.
if(!pres)return rentre&&(presse||o.f===F.f)?lecDit('item:pelote','Retourne à ta pile',envoi,chez):null
if(avant==='')return presse&&!s.tours&&o.fil===F.f&&ici(s,p,a).non==='COMPLET'&&s.tr.some((x)=>x.f===F.f&&amis(a,x.de,id))?lecDit('item:pelote','Ta pile est attaquée','Fil plein : tes troupes la défendent',chez):null
if(avant)return s.pl[id].porte!==g?{...avant,why:pourquoi,at:la}:avant
if(gesChemin(s,a,id).ref!=='t'+t.n&&!(o.fil===F.f&&o.sens===F.sens))return lecDit(gesImage(g),"Tourne-toi vers l'ennemi",LEC_PUIS+LEC_UN[g],F.at)
return lecDit(gesImage(g),'Lâche '+LEC_UN[g],pourquoi,la)}
/*
	* Envoyer la troupe portée vers une cible : `touche(w)` dit si un trajet l'atteint, `pret` si celui d'ici le fait déjà. On dit le geste
	* suivant et lui seul : lâcher, se tourner, ou rejoindre le point d'où un trajet y mène. M : les mots, selon ce qu'on vise. Sans aucun
	* trajet, rien n'est dit : un conseil qu'on ne peut pas suivre est pire que son absence.
	*/
function lecEnvoi(s,p,a,touche,pret,M){const id=p.id,o=gesOu(s,a,id),g=M.g||s.pl[id].porte,d=lecLoin(s,o)
let bon=null// Une troupe d'en face sur la route n'en change pas le bout : sans cela on lisait « Tourne-toi » en regardant déjà le bon fil, on
// partait donc en marchant, et le conseil rappelait en arrière, sans fin.
if(!pret&&regTeint(s,a,id,o)&&resPasse(s,o.fil,o.sens)){const w=iaTrace(s,a,id,o.fil,o.f<0?gesDebut(s,o.fil,o.sens):o.u,o.sens)
if(!lecCoupe(s,w)&&touche(w)){pret=true;M={...M,at:M.at||resPt(s,w.but)}}}if(!pret)s.pts.forEach((v,n)=>{if(v.laine<=0||!amis(a,id,v.de)||s.res.pts[n][2]===2||!lecPeut(s,a,id,n))return
for(const x of resSorties(s,n)){if(!resPasse(s,x.f,x.sens))continue
const w=iaTrace(s,a,id,x.f,gesDebut(s,x.f,x.sens),x.sens)
if(!lecCoupe(s,w)&&touche(w)&&(!bon||d[n]+w.L<bon.d))bon={d:d[n]+w.L,de:n,f:x.f,vers:boutDe(s,x.f,x.sens),but:w.but}}})
if(!pret&&!bon)return null
const avant=lecAvant(s,p,a,g)// Pas encore sur son fil : c'est le point de départ qu'il faut montrer, pas le fil le plus proche.
if(avant==='')return null
if(avant&&avant.text!=='Reviens sur ton fil')return M.change&&avant.text.startsWith('Change')?{...avant,why:M.change}:avant
if(pret)return avant||lecDit(gesImage(g),'Lâche '+LEC_UN[g],M.why,M.at)// Déjà sur le fil mais tourné vers chez soi : on finit d'y rentrer, un coup de pouce de là-bas suffit. Se retourner en route faisait
// sortir de son fil, puis revenir, sans fin.
if(!avant&&o.n===bon.de)return lecDit(M.art,!M.but||bon.vers===M.but||bon.vers===bon.but?M.vers:'Tourne-toi par ici',LEC_PUIS+LEC_UN[g],resPt(s,bon.vers))
return lecDit(M.art,s.res.pts[bon.de][2]===0?'Retourne à ta pile':'Va à ce nœud',M.de,resPt(s,bon.de))}// Un nœud à prendre : d'abord un libre, sinon celui d'un rival.
function lecNoeuds(s,p,a){const id=p.id
if(s.faits[id].noeuds>=LEC.su||s.rythme>1)return null
const vises=lecVises(s,a,id),ref=gesChemin(s,a,id).ref,devant=ref[0]==='n'?+ref.slice(1):-1
const prenable=(n,libre)=>s.res.pts[n][2]===1&&s.pts[n].laine>0&&!vises.includes(n)&&(libre?s.pts[n].de===PERSONNE:!amis(a,id,s.pts[n].de)&&s.pts[n].de>=0)
for(const libre of[true,false]){const pret=devant>=0&&prenable(devant,libre)
const v=lecEnvoi(s,p,a,(w)=>w.stop&&prenable(w.but,libre),pret,{art:'item:noeud',vers:'Tourne-toi vers ce nœud',de:'De là, un nœud est à prendre',at:pret?resPt(s,devant):null,g:lecFrappe(s,a,id),why:s.ensemble?'Ce nœud tirera sur les parasites':'Pour prendre ce nœud : +'+ENERGIE.prise+" d'énergie",})
if(v)return v}return null}// Un Ver défait la laine quatre fois moins vite qu'un Bélier : on ne conseille pas d'attaquer avec lui.
const lecFrappe=(s,a,id)=>(s.pl[id].porte==='ver'?gesRonde(s,a)[0]:s.pl[id].porte)// Ce qu'il reste à frapper : « 3 coups » restait écrit après le deuxième.
const lecCoups=(b)=>{const n=BOITE.coups-b.coups.reduce((t,c)=>t+c[1],0);return'Encore '+n+(n>1?' coups : ':' coup : ')}
function lecBoite(s,p,a){const id=p.id,b=s.boites.find((x)=>x.t<=0),f=s.faits[id],q=s.pl[id]// L'objet part avec la première troupe du tour : un ordre posé, c'est fait.
if(q.obj&&f.boites<=LEC.su&&!(gesPrepare(s,a)&&s.pt.f[id].ordres.some((o)=>o.fait==='lacher'))){const avant=lecAvant(s,p,a,q.porte)
return avant===null?lecDit('item:'+q.obj,'Lâche '+LEC_UN[q.porte],'Avec ton objet : '+LEC_OBJETS[q.obj],null):null}if(!b||f.boites>=LEC.su||s.tr.some((t)=>t.de===id&&t.cible[0]==='b'))return null
const passe=(w)=>w.pas.some((z)=>boutDe(s,z.f,z.sens)===b.n),ref=gesChemin(s,a,id).ref// Déjà une troupe en route vers elle : la suivante attend de voir.
if(s.tr.some((t)=>t.de===id&&!trpHors(t)&&passe(iaTrace(s,a,id,t.f,t.u,trpSens(t)))))return null
return lecEnvoi(s,p,a,passe,ref[0]==='b'&&s.boites[+ref.slice(1)]===b,{art:'item:boite',vers:'Tourne-toi vers la boîte',de:"De là, tes troupes vont à la boîte",at:resPt(s,b.n),but:b.n,g:lecFrappe(s,a,id),why:lecCoups(b)+LEC_OBJETS[b.obj],})}
/*
	* Le pont : la seule chose qui se fait sur place et au bon moment. On n'y envoie quelqu'un que si une troupe d'en face va y passer, qu'il
	* a de quoi payer, et qu'aucune des siennes n'est dessus.
	*/
function lecPont(s,p,a){const id=p.id,q=s.pl[id],o=gesOu(s,a,id)
if(s.tours||s.faits[id].chutes>=LEC.su||q.ciseaux>0||q.energie<PONT.prix)return null
for(const t of s.tr.concat(s.mi)){if(amis(a,t.de,id)||trpHors(t)||(t.de===MITE&&(mitVole(t)||t.etat==='repue')))continue
const w=pontDe(s,t.f),l=long(s,t.f),sens=t.de===MITE?t.sens:trpSens(t),entre=sens>0?l*PONT.de-t.u:t.u-l*PONT.a
if(!w||w.etat!==0||entre>LEC.pont||entre<-l*0.4||trpSur(s,t.f).some((x)=>amis(a,x.de,id)&&surPont(s,t.f,x.u)))continue
const milieu=resXY(s,t.f,l/2),dessus=entre<=0
if(o.f===t.f&&surPont(s,o.f,o.u)){if(dessus&&ici(s,p,a).fait==='couper')return lecDit('item:ciseaux','Coupe le pont','Ce qui est dessus tombe et se blesse',milieu)
return dessus?null:lecDit('item:ciseaux','Attends, puis coupe','Coupe quand elle sera sur le pont',milieu)}// Encore loin du pont, elle laisse le temps d'y aller ; déjà dessus, il est trop tard pour partir.
if(dessus||Math.min(...[0,1].map((k)=>lecLoin(s,o)[s.res.fils[t.f][k]]))>LEC.pont)continue
return lecDit('item:ciseaux','Va couper ce pont','Une troupe va passer : elle tombera',milieu)}return null}
/*
	* À partir de l'attaque : la plus grosse pelote que ses troupes peuvent atteindre, la seule qui lui rende sûrement de la laine (regNourrit) ; si un nœud d'en face barre toutes les routes,
	* c'est lui qu'il faut prendre. Avant, une pelote ne descend pas sous les quatre cinquièmes de sa laine.
	*/
function lecAttaque(s,p,a){const id=p.id,q=s.pl[id],F=s.faits[id],vises=lecVises(s,a,id),ref=gesChemin(s,a,id).ref,vol=VOL[a.opt.vol]
if(s.phase<1||F.pousse>=(s.phase>1?LEC.finale:LEC.pousse))return null
const l=a.players.filter((r)=>!amis(a,r.id,id)&&!s.pl[r.id].sorti&&s.pl[r.id].attend<=0).map((r)=>({n:s.pl[r.id].chez,de:r.id})).filter((z)=>s.pts[z.n].de===z.de&&s.pts[z.n].laine>0&&!(s.pts[z.n].abri>0)).sort((x,y)=>s.pts[y.n].laine-s.pts[x.n].laine)// Celui qui m'a vidé d'abord, s'il a plus que moi : à lui seul je reprends le double (volDe).
const lui=l.findIndex((z)=>z.de===q.voleur&&vol>0&&regNourrit(s,id,s.pts[z.n].laine)),rend=lui>=0?l[lui]:null
if(lui>0)l.unshift(...l.splice(lui,1))
if(l.some((z)=>vises.includes(z.n)))return null
const belier=gesRonde(s,a).includes('belier')&&q.laches.belier<LEC.su,g=belier?'belier':lecFrappe(s,a,id)
const M={art:'item:pelote',g,vers:'Vise cette pile',de:'De là, tes troupes vont à une pile',change:g==='belier'?'Il ôte '+TROUPE.belier.laine+' de charge à chaque coup':''}
for(const z of l){const laine=Math.ceil(s.pts[z.n].laine)
const why=z===rend?(volDe(a,true)>=1?"Il t'a vidé : tu reprends tout":"Il t'a vidé : tu lui voles le double"):s.phase>1?'Surcharge : le dernier chargé gagne':(l.length>1&&!rend&&z===l[0]?'La plus grosse : ':'Il lui reste ')+laine+' de charge'
const v=lecEnvoi(s,p,a,(w)=>w.stop&&w.but===z.n,ref==='n'+z.n,{...M,at:resPt(s,z.n),but:z.n,why})
if(v)return v}const barre=(n)=>n>=0&&s.res.pts[n][2]===1&&s.pts[n].laine>0&&!amis(a,id,s.pts[n].de)&&!vises.includes(n),devant=ref[0]==='n'?+ref.slice(1):-1
return l.length?lecEnvoi(s,p,a,(w)=>w.stop&&barre(w.but),barre(devant),{...M,art:'item:noeud',vers:'Tourne-toi vers ce nœud',de:'De là, un nœud est à prendre',at:barre(devant)?resPt(s,devant):null,why:'Il barre la route des piles'}):null}
/*
	* T26 : la même mésaventure trois fois, et ce qu'il fallait faire. Tu depuis la troisième jusqu'à la cinquième, au moment où elle va
	* recommencer : une astuce après coup ne se relie à rien.
	*/
function lecEchec(s,p,a){const id=p.id,F=s.faits[id],o=gesOu(s,a,id),raté=(n)=>n>=LEC.echec&&n<LEC.echec+LEC.su
if(s.tours)return null
if(raté(F.etourdi)&&o.f>=0){const t=s.tr.find((x)=>!amis(a,x.de,id)&&!trpHors(x)&&x.f===o.f&&(o.u-x.u)*trpSens(x)>0&&Math.abs(o.u-x.u)<LEC.pont)
if(t)return lecDit(gesImage(t.g),'Écarte-toi de cette troupe','Touché sur un fil, tu perds '+SKIN.perd+" d'énergie",resPt(s,boutDe(s,o.f,trpSens(t))))   // vers l'abri : la flèche menait sur la troupe
}if(!raté(F.tombees)||!regTeint(s,a,id,o)||!resPasse(s,o.fil,o.sens))return null
for(const z of iaTrace(s,a,id,o.fil,o.f<0?gesDebut(s,o.fil,o.sens):o.u,o.sens).pas){const w=pontDe(s,z.f),r=w&&w.etat===0&&a.players.find((x)=>{const v=s.pl[x.id],l=gesOu(s,a,x.id);return!amis(a,x.id,id)&&lecLa(s,x.id)&&v.energie>=PONT.prix&&v.ciseaux<=0&&surPont(s,l.f,l.u)&&l.f===z.f})
if(r)return lecDit('item:pont','Attends pour lâcher',r.name+' est sur ce pont : il va le couper',resXY(s,z.f,long(s,z.f)/2))}return null}// Aux deux premiers tours, qui a posé ce qu'il pouvait apprend à le dire : sans cela, on attend le chrono sans savoir pourquoi (M22).
function lecAttend(s,a,id){const F=s.pt.f[id]
if(s.pt.tour>LEC.su||F.fini||!F.ordres.length||(F.ordres.length<PT.ordres&&lecEnergie(s,a,id)>=PONT.prix))return null
return lecDit('clock',"Dis que tu as fini",'Tiens le bouton « J\'ai fini »',null)}// Sa laine ne passe pas la fonte de ce tour : c'est son dernier coup à jouer. La fonte part brin par
// brin et s'arrête quand il ne reste qu'un camp (touFonte) : on ne l'annonce donc jamais comme une sortie, on dit les deux nombres.
function lecDernier(s,a,id,v){const perte=s.tours?lecPerte(s):0,l=Math.ceil(s.pts[s.pl[id].chez].laine),mien=s.pts[s.pl[id].chez].de===id
if(!perte||!mien||l<=0||l>perte)return v
const why=perte>99?'Toute la charge part à la fin du tour':'Fin du tour : -'+perte+' de charge, tu as '+l
return v?{...v,why}:lecDit('item:fond1','Ta charge ne suffit plus',why,null)}// Au début de la fin, ce que personne ne devine : tant qu'il reste un nœud, la pelote ne fond pas.
function lecFondD(s,a,id){if(s.tours||s.phase<2||s.pas>s.fin0+sec(a,LEC.garde)||!regTenus(s,a,id))return null
const n=balProchain(s,id)
return n<0||n===s.pl[id].chez?null:lecDit('item:noeud','Garde tes nœuds','Ils se vident avant ta pile',resPt(s,n))}function lecConseil(s,p,a){if(!s.res||s.scene>0||s.done)return null// Sorti, on tient encore un drapeau : personne ne le devine (jeuRegarde, 90).
if(s.pl[p.id].sorti)return s.fan[p.id]<0?lecDit('signe:choisis','Désigne le gagnant','Le joystick pose ton drapeau sur lui',null):null
if(s.pl[p.id].attend>0)return lecRetour(s,p.id)
if(!lecLa(s,p.id))return null
if(s.tours)return lecGuideTours(s,p,a)
const v=s.ensemble?lecGuideAve(s,p,a):lecGuideBat(s,p,a)// Rien ne part avant T_ACTIF : on dit ce qui vient, pas un ordre que le bouton refuse.
return v&&s.pas<T_ACTIF&&v.text.startsWith('Lâche')?{...v,text:'Prépare-toi',why:'Dans un instant, lâche'+v.text.slice(5)}:v}// Hors du terrain : où l'on reprend, et avec quoi (regRefait). Le temps restant est déjà sur la fiche.
const lecRetour=(s,id)=>(s.pl[id].ou>=0?lecDit('item:mini','Tu reviens ici',"Avec une mini-pile et de l'énergie",resPt(s,s.pl[id].ou)):lecDit('item:mini','Tu vas revenir','Mini-pile et '+PELOTE.reserve+" d'énergie au moins"))
function lecGuideTours(s,p,a){const id=p.id,F=s.pt.f[id]// Une fois « J'ai fini » tenu, le moindre geste le reprend : plus rien à conseiller.
if(!gesPrepare(s,a)||!touJoue(s,id)||F.fini)return null// B tenu change de troupe le temps d'être compris : le conseil ne suit pas ce détour.
const dis=lecDit('clock','Dis que tu as fini','Tiens le bouton « J\'ai fini »')
if(F.b>0&&F.ordres.length)return dis
const fini=lecAttend(s,a,id)
if(fini)return fini
const riposte=lecRiposte(s,p,a)
const v=s.phase>1?lecDernier(s,a,id,riposte||lecAttaque(s,p,a)||lecBoite(s,p,a)||lecNoeuds(s,p,a)):riposte||lecBoite(s,p,a)||lecNoeuds(s,p,a)||lecAttaque(s,p,a)// Des ordres posés, et plus rien à faire de l'énergie qui reste : on attendait la fin du chrono devant « Garde ton énergie ».
return F.ordres.length&&(!v||v.text==='Garde ton énergie'||v.text==='Ta charge ne suffit plus'||F.ordres.length>=PT.ordres)?dis:v}function lecGuideBat(s,p,a){return lecRiposte(s,p,a)||lecEchec(s,p,a)||lecFondD(s,a,p.id)||lecPont(s,p,a)||lecBoite(s,p,a)||lecNoeuds(s,p,a)||lecAttaque(s,p,a)}// ----- Le conseil en aventure -----
// Une espèce s'explique au niveau où elle paraît, et toutes au niveau d'où l'on est parti : ailleurs, on la connaît.
const lecNeuve=(s,a,g)=>s.av.niveau===a.from||NIVEAUX[s.av.niveau].vagues.some((v)=>v.some((e)=>e.neuf&&e.e===g))
function lecBossDit(s,p,a,m){const la=resXY(s,m.f,m.u),art=LEC_MITES[m.g][1]
if(m.g==='goulue'){const pont=s.ponts.find((w)=>w.etat===0&&mitCorps(s,m).some((c)=>c.f===w.f))
if(pont&&s.pl[p.id].energie>=PONT.prix)return lecDit('item:ciseaux','Coupe ce pont','Coupé sous elle, il lui ôte un wagon',resXY(s,pont.f,long(s,pont.f)/2))
return lecDit(art,'Défends tes nœuds','Chaque nœud vidé lui rend de la vie',la)}if(m.g==='bobineuse'&&(m.etat==='assise'||m.etat==='tire'))return lecDit(art,'Frappe-la de dos','De face, tes coups comptent moitié',la)
if(m.g==='cocon'&&m.etat==='dort')return lecDit(art,'Ôte ses plaques','Une plaque ôtée, un pouvoir en moins',la)
if(m.g==='reine'&&m.etat==='pose')return lecDit(art,'Frappe-la maintenant','Posée, elle perd deux fois plus de vie',la)
if(m.g==='reine'&&m.etat==='vol'&&m.vise>=0)return lecDit(art,'Attends-la à ce nœud','Posée, elle perd deux fois plus de vie',resPt(s,m.vise))
return lecDit(art,'Arrête-la avant la pile','Elle la ronge jusqu\'au bout',la)}function lecMite(s,p,a){const q=s.pl[p.id],ronde=gesRonde(s,a),d=mitLoin(s,{},s.av.pelotes),gros=s.mi.find((m)=>mitGros(m)&&mitVie(m)>0&&m.etat!=='sort')
if(gros)return lecBossDit(s,p,a,gros)
const basse=s.av.laine*3<=s.pts[s.av.pelotes[0]].max
let bon=null
for(const m of s.mi){if(trpHors(m)||m.etat==='repue'||m.etat==='sort'||!MITES[m.g].proie)continue
const g=ronde.includes(MITES[m.g].proie)?MITES[m.g].proie:'',vit=MITES[m.g].vit||1,quand=(reste(s,m)+d[boutDe(s,m.f,m.sens)])/vit// Elle mord la pelote, ou il n'en reste qu'un tiers : on le dit même à qui connaît la bête. L'équipe perdait sans lire un mot.
if((!(basse||quand<1)&&(!lecNeuve(s,a,m.g==='K'?'O':m.g)||q.laches[g||q.porte]>=LEC.su))||s.tr.some((t)=>t.g===g&&t.cible==='m'+m.n))continue
if(!bon||quand<bon.quand)bon={m,g,quand}}if(!bon)return null
const g=bon.g||q.porte,la=resXY(s,bon.m.f,bon.m.u),pourquoi=bon.g?LEC_MITES[bon.m.g][2]:'Pour arrêter ce parasite sur le fil',avant=lecAvant(s,p,a,g)
if(avant==='')return null
if(avant)return avant.text.startsWith('Change')?{...avant,why:pourquoi,at:la}:avant
const ref=gesChemin(s,a,p.id).ref// Rien encore sur ce fil : la troupe ira quand même à sa rencontre si la Mite vient par là ; sinon, il faut se tourner.
if(ref!=='m'+bon.m.n&&!lecVient(s,bon.m,gesOu(s,a,p.id)))return lecDit(gesImage(g),'Fais face au parasite',LEC_PUIS+LEC_UN[g],la)
return lecDit(gesImage(g),'Lâche '+LEC_UN[g],pourquoi,la)}// Le fil que je regarde est sur la route de cette Mite, et elle le prendra à ma rencontre.
function lecVient(s,m,o){if(o.fil===m.f)return o.sens!==m.sens
return mitRoute(s,boutDe(s,m.f,m.sens),m.n).some((z)=>z.f===o.fil&&z.sens!==o.sens)}function lecGuideAve(s,p,a){const v=s.av,q=s.pl[p.id],o=gesOu(s,a,p.id)
if(v.etat==='gagne'||v.etat==='perdu')return null// Un nœud endormi ne tire plus : y passer suffit, et personne ne le devine.
if(lecNeuve(s,a,'D')&&s.pts.some((t)=>t.poudre>0&&t.de>=0)){const d=lecLoin(s,o),n=s.pts.reduce((m,t,i)=>(t.poudre>0&&t.de>=0&&(m<0||d[i]<d[m])?i:m),-1)
if(d[n]<=LEC.repere&&!a.players.some((r)=>r.id<p.id&&lecLa(s,r.id)&&lecLoin(s,gesOu(s,a,r.id))[n]<=d[n]))return lecDit('signe:endormi','Va sur ce nœud','Brouillé : ton passage le rallume',resPt(s,n))}const mite=v.etat==='vague'?lecMite(s,p,a):null
if(mite)return mite
if(v.etat==='vague'&&v.laine*2<=s.pts[v.pelotes[0]].max&&q.laches.ver<LEC.su&&gesRonde(s,a).includes('ver'))return lecDit('item:ver','Envoie un Soudeur ici','Arrivé à la pile, il la recharge',resPt(s,v.pelotes[0]))
const suite=lecPont(s,p,a)||lecBoite(s,p,a)||lecNoeuds(s,p,a)
if(suite)return suite
const trous=v.accrocs.filter((c)=>!c.bouche)
if(NIVEAUX[v.niveau].meca!=='accrocs'||trous.length<2||!lecNeuve(s,a,''))return null
return lecVises(s,a,p.id).includes(trous[0].n)?null:lecDit('item:trou','Bouche ce trou',"Bouché, plus un parasite n'en sort",resPt(s,trous[0].n))}// ----- Les repères : ce qu'est chaque chose du terrain, au moment où elle commence à compter -----
// r écarte l'étiquette de la chose : une pelote porte son nombre de laine sous elle, rien ne doit s'y poser.
const lecRepere=(s,n,text,art,plus)=>{const[x,y]=resPt(s,n);return{x,y,text,art,r:s.res.pts[n][2]===0?LEC.rond:10,...plus}}// Les premières secondes de la surcharge : l'instant le plus dangereux de la partie, et le plus chargé de l'écran.
const lecBascule=(s,a)=>!s.av&&!s.tours&&s.phase===2&&s.pas<s.fin0+sec(a,LEC.repere)// Le nom d'une technique (60), au-dessus du pseudo de qui vient de la réussir. Aux tours, pendant que tout bouge seulement.
// Le milieu du corps tel qu'il se dessine (84) : autour du point lui-même, le mot se posait sur le Skin qu'il félicite.
const lecCorps=(s,a,id)=>{const m=dgeGens(desContexte(null,s,a),s,a).find((q)=>q.p.id===id);return m?[m.X,m.Y-7]:resLieu(s,s.pl[id])}// Une seule à la fois dès trois joueurs, la dernière ; et aucune à l'entrée de la surcharge, où l'on n'a d'yeux que pour les charges.
const lecTech=(s,a)=>(gesPrepare(s,a)||lecBascule(s,a)?[]:s.tech.filter((t)=>s.pas-t.t<TECH.dure&&s.pl[t.id].enJeu&&!s.pl[t.id].sorti)).slice(a.players.length>2?-1:0).map((t)=>{const[x,y]=lecCorps(s,a,t.id);return{x,y,text:TECH_DIT[t.g][0],art:TECH_DIT[t.g][1],p:a.players[t.id],r:13}})// Une boîte se lit toujours : d'abord qu'elle arrive, puis ce qu'elle donne et combien de coups l'ont déjà frappée.
const lecBoites=(s,a)=>s.boites.map((b)=>(b.t>0?lecRepere(s,b.n,'Boîte','item:boite',s.tours?{}:{gain:Math.max(1,Math.ceil(lecS(a,b.t)))+'s'}):lecRepere(s,b.n,LEC_OBJETS[b.obj],'item:'+b.obj,{gain:b.coups.reduce((t,c)=>t+c[1],0)+'/'+BOITE.coups})))
const lecLibres=(s,gain,pres)=>{const l=s.pts.map((v,n)=>n).filter((n)=>s.res.pts[n][2]===1&&s.pts[n].laine>0&&s.pts[n].de===PERSONNE)
if(pres>=0){const d=regDepuis(s,pres);l.sort((x,y)=>d[x]-d[y]||resPt(s,y)[1]-resPt(s,x)[1])}// Au-delà de quatre, un nœud sur deux suffit à dire ce qu'est un nœud libre : seize étiquettes cachaient les joueurs.
return l.filter((n,i)=>pres>=0||s.pl.length<=4||i%2===0).map((n)=>lecRepere(s,n,'À prendre','signe:libre',gain?{gain:'+'+ENERGIE.prise}:{}))}// Sans boîte seulement : au bout de huit ponts, l'étiquette n'avait plus de place que sur elle.
const lecPonts=(s)=>(s.boites.length?[]:s.ponts).filter((w)=>w.etat===0).map((w)=>{const[x,y]=resXY(s,w.f,long(s,w.f)/2);return{x,y,text:'À couper',art:'item:ciseaux'}})// « À attaquer » : à deux seulement, sur la pelote d'en face, à la couleur de la personne qui doit l'attaquer. NOTE 2026-12-28 : elle se posait
// aussi sur la sienne, et à quatre, faute de place, sur un nœud voisin ou sous le compte de la boîte ; le bandeau et la flèche du conseil suffisent.
const lecPelotes=(s,a)=>a.players.filter((p)=>!s.pl[p.id].sorti&&s.pts[s.pl[p.id].chez].de===p.id&&s.pts[s.pl[p.id].chez].laine>0)
const lecCibles=(s,a)=>(a.players.length>2?[]:lecPelotes(s,a)).filter((p)=>!a.players[1-p.id].bot).map((p)=>lecRepere(s,s.pl[p.id].chez,'À attaquer','signe:attaque',{p:a.players[1-p.id]}))// Ce qui se vide. NOTE 2026-12-29 : un cartouche par joueur, à cinq, couvrait les charges au pire moment ; dès trois, le chenillard rouge (82) et un petit
// « -1 » à côté du point (desPertes, 80) le disent seuls.
const lecFonte=(s,a)=>(a.players.length>2?[]:a.players).filter((p)=>!s.pl[p.id].sorti).map((p)=>({p,n:balProchain(s,p.id)})).filter((q)=>q.n>=0).map((q)=>lecRepere(s,q.n,'Se vide','item:fond1',{gain:'-1',p:q.p}))// À l'entrée de la fin, la règle ramène les grosses piles à un plafond et remonte les plus basses (regFin) : on le lit avant, sur chacune.
function lecPlafond(s,a){const haut=PELOTE.folie[a.players.length],bas=PELOTE.elan[a.players.length],l=[]
for(const p of a.players){const q=s.pl[p.id],v=s.pts[q.chez],ira=v.laine>haut?haut:v.laine<bas&&q.enJeu?bas:0
if(!q.sorti&&v.de===p.id&&v.laine>0&&ira)l.push(lecRepere(s,q.chez,'Passe à '+ira,'item:pelote',{p,r:LEC.rond}))}return l}function lecReperesBat(s,a){const T=sec(a,LEC.repere)
if(s.phase===0)return s.pas<T?lecLibres(s,true):s.pas<2*T?lecPonts(s):[]
if(s.phase===1&&lecS(a,s.fin0-s.pas)<=LEC.coupe)return lecPlafond(s,a)
if(s.phase===1)return s.pas<T_AFFRONTER+T?lecCibles(s,a):[]
return s.pas<s.fin0+T?lecFonte(s,a):[]}// Aux tours, un sujet par tour, pendant qu'on choisit : la révélation a déjà ses flèches.
function lecReperesTours(s,a){const t=s.pt.tour
if(!gesPrepare(s,a))return[]
if(t===s.fin0)return(a.players.length>2?[]:lecPelotes(s,a)).map((p)=>lecRepere(s,s.pl[p.id].chez,'Se vide','item:fond1',{gain:'-'+PT.fonte[0]}))
return t<=2?lecLibres(s,true):t===3?lecPonts(s):t===PT.affronter?lecCibles(s,a):[]}function lecReperesAve(s,a){const v=s.av,T=sec(a,LEC.repere),premier=lecNeuve(s,a,''),l=[]
if(v.etat==='gagne'||v.etat==='perdu')return[]
if(v.etat!=='vague'){// Ce qui sort de chaque trou est déjà en images et en nombres sur son panneau (dmiVague, 86) ; le nom vient avec la première bête. Une
// étiquette de plus cachait le panneau.
if(v.depuis>T*1.5)return[]
if(premier&&v.etat==='prepare'){for(const n of v.pelotes)l.push(lecRepere(s,n,'À garder','item:pelote'));l.push(...lecLibres(s,false,v.pelotes[0]).slice(0,2))}return l}// Un seul nom à la fois, celui de l'espèce arrivée la dernière : deux cartouches côte à côte cachaient le trou, le panneau et la bête.
let dite=null
for(const m of s.mi){const gros=mitGros(m),neuve=gros?m.age<T:lecNeuve(s,a,m.g==='K'?'O':m.g)
if(!neuve||!LEC_MITES[m.g]||trpHors(m)||mitVie(m)<=0)continue// La doyenne de son espèce : l'étiquette la suit au lieu de sauter sur chaque nouvelle venue
const d=s.mi.reduce((w,q)=>(q.g===m.g&&q.age>w.age&&!trpHors(q)&&mitVie(q)>0?q:w),m)
if(!dite||d.age<dite.age)dite=d}if(dite){const m=dite,gros=mitGros(m),[x,y]=resXY(s,m.f,m.u)// Le nom se tient au bord de la machine, jamais dessus : on nommait ce qu'on ne voyait plus. Pour un boss, sa jauge garde sa place à elle.
if(gros){const c=desContexte(null,s,a);dgeBord(c,a);const p=bosPlace(c,m.g,m.etat,x,y);l.push({x:p.x,y:p.Y-p.haut/2,text:LEC_MITES[m.g][0],art:LEC_MITES[m.g][1],r:Math.min(40,p.haut/2+6)},...[-14,0,14].map((v)=>({x:p.x+v,y:p.vie,r:6})))}else l.push({x,y:y-6,text:LEC_MITES[m.g][0],art:LEC_MITES[m.g][1],r:12})}if(lecNeuve(s,a,'D'))s.pts.forEach((t,n)=>{if(t.poudre>0&&t.de>=0)l.push(lecRepere(s,n,'Brouillé','signe:endormi'))})
if(NIVEAUX[v.niveau].meca==='accrocs')for(const c of v.accrocs)if(!c.bouche)l.push(lecRepere(s,c.n,'À boucher','item:trou'))
return l}// Une zone sans mot réserve la place d'une pelote : aucun repère ne se pose sur sa laine.
// Une boîte aussi : aux tours, « À prendre » d'un nœud voisin cachait l'objet qu'elle montre.
const lecGarde=(s,a)=>s.boites.map((b)=>{const[x,y]=resPt(s,b.n);return{x,y,r:13}}).concat(a.players.filter((p)=>s.pl[p.id].chez>=0).map((p)=>{const[x,y]=resPt(s,s.pl[p.id].chez);return{x,y:y+4,r:13}}))// Et son nombre, au pied de son socle (desCote, 80) : à huit, « À prendre +2 » s'écrivait par-dessus « 46 ».
const lecChiffres=(s,a)=>desEtiquettes(desContexte(null,s,a),s).map((q)=>({x:q[0],y:q[1],r:9}))// Les trous d'où sortent les Mites : ce qui en sort se voit avant de se lire.
const lecTrous=(s)=>(s.av?s.av.accrocs:[]).map((w)=>{const[x,y]=resPt(s,w.n);return{x,y,r:10}})// Le compte à rebours d'un pont coupé, au milieu du vide.
const lecCoupes=(s)=>s.ponts.filter((w)=>w.etat===2).map((w)=>{const[x,y]=resXY(s,w.f,s.res.fils[w.f][2]/2);return{x,y,r:6}})// Les panneaux des Mites (86) : des ronds côte à côte, de la hauteur du panneau.
const lecPanneaux=(s,a)=>(!s.av||s.av.etat==='vague'?[]:dmiPanneaux(desContexte(null,s,a),s,a).flatMap((q)=>autour(Math.ceil(q.total/q.h)).map((i,j,l)=>({x:q.cx-q.total/2+(i+0.5)*q.total/l.length,y:q.cy,r:q.h/2}))))// Pendant la vague, la tuile de la troupe qui bat l'espèce neuve (86) : deux ronds pour sa largeur.
const lecParades=(s,a)=>(!s.av||s.av.etat!=='vague'?[]:dmiParadesOu(desContexte(null,s,a),s,a).flatMap((q)=>[-4,4].map((d)=>({x:q[0]+d,y:q[1],r:7.5}))))// La plaque d'un refus (84), de même : l'étiquette du noyau se pose après elle et s'écrivait dessus.
const lecPlaques=(s,a)=>{const c=desContexte(null,s,a);return a.players.map((p)=>dgeRefusMots(c,s,a,p)).filter(Boolean).flatMap((r)=>autour(Math.ceil(r.w/r.h)).map((i,j,l)=>({x:r.x+(i+0.5)*r.w/l.length,y:r.y+r.h/2,r:r.h/2})))}
function lecReperes(s,a){if(!s.res||s.scene>0||s.done)return[]
return lecTech(s,a).concat(lecBoites(s,a),s.ensemble?lecReperesAve(s,a):s.tours?lecReperesTours(s,a):lecReperesBat(s,a)).slice(0,10).concat(lecGarde(s,a),lecChiffres(s,a),lecCoupes(s),lecTrous(s),lecPanneaux(s,a),lecParades(s,a),lecPlaques(s,a))}// ----- Les deux boutons du téléphone : ce qu'ils font ici, ce que ça coûte, ou pourquoi ils refusent -----
function lecRefus(s,a,id,w){if(w.non==='MANQUE'){if(s.tours)return'Il manque '+w.n
const t=lecDans(s,a,id,gesAppui(s,a,id)==='coupe'?PONT.prix:prixDe(s.pl[id].porte))
return(t<10?'Énergie dans ':'Dans ')+t+' s'}if(w.non==='DANS')return(w.n<10?'Pinces dans ':'Dans ')+w.n+' s'
return LEC_NON[w.non]||(w.non.includes(' SUR ')?'Trop de troupes':'Pas ici')}function lecA(s,p,a){const id=p.id,q=s.pl[id],ou=gesAppui(s,a,id),coupe=ou==='coupe'||ou==='pend'
const faire={text:coupe?'Couper le pont':'Lâcher '+LEC_UN[q.porte],art:coupe?'item:ciseaux':gesImage(q.porte),cost:{art:'item:energie',n:coupe?PONT.prix:prixDe(q.porte)}},non=(no)=>({...faire,ok:false,no})
if(q.attend>0)return non(s.tours?(q.attend>1?'Encore '+q.attend+' tours':'Attends un tour'):'Dans '+Math.max(1,Math.ceil(lecS(a,q.attend)))+' s')
if(q.assis>0)return non(s.tours?'Tu es touché':'Tu rentres')
if(q.coupe>=0)return non('Ça coupe')
if(s.tours&&!gesPrepare(s,a))return{text:'Tout bouge',art:'item:souriceau',ok:false,no:'Attends'}
if(!s.tours&&s.pas<T_ACTIF)return non('Prépare-toi')
if(s.tours&&touOrdre(s,id)>=0)return{text:'Annuler cet ordre',art:faire.art,ok:true}
if(s.tours&&s.pt.f[id].ordres.length>=PT.ordres)return non(PT.ordres+' ordres au plus')
const w=ici(s,p,a)
return w.fait?{...faire,cost:{art:'item:energie',n:w.prix},ok:true}:non(lecRefus(s,a,id,w))}function lecGestes(s,p,a){const q=s.pl[p.id]// Un sorti garde un geste, désigner qui gagnera : le joystick paraissait mort (B18, T11).
if(s.res&&q&&q.sorti&&!(s.scene>0||s.done))return{a:{text:'Joystick : ton pronostic',ok:false,no:'Éliminé'},b:{text:'Changer de troupe',ok:false,no:'Éliminé'}}
if(!s.res||!q||q.sorti||!q.enJeu||s.scene>0||s.done)return{}
const ronde=gesRonde(s,a),suite=ronde[(ronde.indexOf(q.porte)+1)%ronde.length],loin=q.assis>0||(s.tours&&q.attend>0)// Aux tours, B tenu clôt mon tour (45) : dès le premier ordre posé, le bouton le dit ; une fois dit, le moindre geste le reprend.
if(gesPrepare(s,a)&&!loin&&s.pt.f[p.id].fini)return{a:lecA(s,p,a),b:{text:'Reprendre mon tour',art:'clock',ok:true}}
if(gesPrepare(s,a)&&!loin&&s.pt.f[p.id].ordres.length)return{a:lecA(s,p,a),b:{text:"Tenir : j'ai fini",art:gesImage(suite),ok:true}}
const no=s.tours&&!gesPrepare(s,a)?'Attends':loin?'Tu rentres':ronde.length<2?'Une seule troupe':''
return{a:lecA(s,p,a),b:{text:'Changer de troupe',art:gesImage(suite),ok:!no,no}}}// ---------- 79 : la matière et la lumière, communes à tous les dessins (préfixe lum) ----------
// Un poste électrique, la nuit, après la pluie. Hors tension, tout est gris ; ce qui a un maître s'allume à sa couleur. On lit la partie à la
// lumière. Une seule source : un projecteur froid, en haut à gauche ; les ombres filent en bas à droite. Le reste éclaire parce qu'il est
// sous tension. Jamais de contour : une forme se détache par sa face claire, sa face sombre et UN liseré du côté du projecteur.
//
// Tout ici prend `c` (le contexte de 80 : { g, k, … }) et se pose autour d'un pied (x, y). Ce qui bouge se dessine autour de l'origine, après
// g.translate : le moteur garde alors le dégradé au lieu de le refaire à chaque image. Mode d'emploi : graphismes-2.16.0/notes/SOCLE-noeuds.md.
// La palette unique : une teinte qui n'est pas ici, ou dans la table d'un module de dessin, n'a rien à faire sur la dalle.
// NOTE 2026-12-29 (D-615) : le thème était la couture ; les clés d'avant (jean, corde, laiton…) restent, à leur équivalent d'aujourd'hui.
const D={// L'habillage, mêmes valeurs que la palette de 90 : nuit, tôle, texte, horloge, texte sourd, cuivre, réparation, alarme
encre:'#0a0e14',jean:'#18212b',ecru:'#e8eff5',piqure:'#ffb02e',brume:'#93a3b3',brique:'#ff9a5c',sauge:'#5ef0a0',rouge:'#ff6a4a',// Le décor : jamais une couleur vive
nuit:'#070a10',vide:'#0b1017',beton:'#2a333d',beton2:'#141a22',joint:'#0c1117',acier:'#5f6e7d',acierHi:'#a9b8c6',acierLo:'#1d252e',lisere:'#d3e4f2',gaine:'#0b0f14',gaine2:'#36414c',gaine3:'#8596a6',cuivre:'#c9773f',cuivreHi:'#f4b57e',cuivreLo:'#4a2413',ceram:'#d9ddd8',ceramLo:'#5d676d',// Ce qui parle : l'horloge et la dernière phase ; la coupure et la base presque vide ; les objets ; l'arc
ambre:'#ffb02e',ambreLo:'#5a3a0c',danger:'#ff4a2e',or:'#ffcf4a',violet:'#a07bff',violetHi:'#efe9ff',violetLo:'#2b2150',arc:'#dff4ff',// Clés d'avant, encore lues ailleurs
ombre:'#000000',corde:'#36414c',corde2:'#8596a6',bois:'#5f6e7d',aiguille:'#a9b8c6',laiton:'#c9773f',laiton2:'#4a2413',perle:'#dff4ff',nacre:'#d9ddd8',nacre2:'#5d676d',commun:'#ffb02e',mite:'#7d4530',mite2:'#b98261',mite3:'#3a1c12',camps:['#ffd166','#8fe3ff'],                                      // les deux équipes : theme.sides de 90 porte les mêmes
}
const LUM_TAU=Math.PI*2// Où part l'ombre, par pixel de haut : toutes les ombres portées en viennent.
const LUM_SX=0.55,LUM_SY=0.3// Au-delà, chaque tache mobile se pose à plat : c'est la surface éclairée qui coûte à la carte graphique, et la mêlée tombe au pire moment.
const LUM_MAX=60
const desMix=(a,b,k)=>{let out='#'
for(let i=1;i<7;i+=2){const v=Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k)
out+=(v<16?'0':'')+v.toString(16)}return out}// Une irrégularité tirée d'une graine fixe, jamais du hasard du jeu : la même chose se dessine toujours pareil.
const lumHasard=(i)=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
const lumClarte=(h)=>0.3*parseInt(h.slice(1,3),16)+0.59*parseInt(h.slice(3,5),16)+0.11*parseInt(h.slice(5,7),16)// ---------- Les tons d'une chose ----------
// q : un maître (desQui) ou une couleur. Une carrosserie a trois tons (c, mi, lo) et une lumière.
//   hi reflet · cl dessus · c la couleur · mi flanc · lo côté sombre · no creux · lu sa lumière · coeur son point le plus clair, jamais blanc · b seconde couleur d'un Skin à dégradé
// Une couleur sombre (azur, cerise) a une lumière éclaircie : sinon son cœur s'éteint sur le béton et l'on perd son camp à trois mètres.
// NOTE 2026-12-29 : une couleur pâle (lagune, lilas, dragée) éclairée virait au blanc, et Sam passait pour un neutre. Sa lumière, son flanc et son
// fond se prennent donc dans la même teinte, plus franche. Le blanc pur reste au courant et à l'impact : le cœur garde six dixièmes de sa couleur.
// Un bleu pâle va plus loin qu'un rose ou un lilas : poussés autant, la dragée devenait l'aurore, et le lilas l'azur.
function lumFranche(h){const v=[1,3,5].map((i)=>parseInt(h.slice(i,i+2),16)),M=Math.max(...v),sat=(M-Math.min(...v))/Math.max(1,M),vise=v[1]>v[0]?0.62:v[2]>v[0]?0.52:0.43
if(lumClarte(h)<150||sat<0.2||sat>=vise)return h
return'#'+v.map((n)=>Math.round(M-(M-n)*vise/sat).toString(16).padStart(2,'0')).join('')}function lumTeinte(c,q){const h=typeof q==='string'?q:q.color,b=typeof q==='string'?'':q.colorB||'',cle=h+b
if(!c.teintes)c.teintes={}
if(!c.teintes[cle]){const f=lumFranche(h),pale=f!==h,corps=pale?desMix(h,f,0.45):h
c.teintes[cle]={c:corps,hi:desMix(corps,'#ffffff',pale?0.3:0.42),cl:desMix(corps,'#ffffff',pale?0.1:0.2),mi:desMix(f,D.nuit,0.32),lo:desMix(f,D.nuit,0.68),no:desMix(f,D.nuit,0.84),lu:lumClarte(h)<130?desMix(h,'#ffffff',0.22):f,coeur:desMix(f,'#ffffff',0.4),b:b||desMix(h,'#ffffff',0.42)}}return c.teintes[cle]}// Les matières sans maître, écrites comme une teinte : elles vont partout où va un T.
const LUM_ACIER={c:'#6c7c8b',hi:'#a9b8c6',cl:'#8fa0b0',mi:'#55636f',lo:'#222b34',no:'#11171e',lu:'#9fb4c6',coeur:'#e8eff5',b:'#a9b8c6'}
const LUM_CUIVRE={c:'#c9773f',hi:'#f4b57e',cl:'#e0965c',mi:'#96532b',lo:'#4a2413',no:'#24110a',lu:'#ffb070',coeur:'#ffe6d0',b:'#f4b57e'}
const LUM_ROUILLE={c:'#7d4530',hi:'#b98261',cl:'#9a6247',mi:'#54301f',lo:'#1c0f0a',no:'#0c0604',lu:'#ff4a2e',coeur:'#fff2d8',b:'#d6c4b6'}
const LUM_VIOLET={c:'#5d5690',hi:'#8d87b8',cl:'#746dab',mi:'#4a4477',lo:'#1d1936',no:'#100e20',lu:'#a07bff',coeur:'#efe9ff',b:'#a07bff'}// ---------- Taches de lumière et ombres ----------
// c.fixe : on est dans un calque ou une image fixe, rien n'est compté.
function lumTache(c,sombre,x,y,r,col,k){if(!c.fixe){c.taches=(c.taches||0)+1
if(c.taches>LUM_MAX){c.g.alpha(borne(k*0.3,0,1));c.g.circle(x,y,r*0.5,col);c.g.alpha(1);return}}if(sombre)c.g.shade(x,y,r,col,k);else c.g.light(x,y,r,col,k)}const lumLueur=(c,x,y,r,col,k=0.6)=>lumTache(c,false,x,y,r,col,k)// Une chose de demi-largeur r et de hauteur h, posée en (x, y). À dessiner AVANT elle. À sept et huit, celle d'un corps mobile se pose à plat.
function lumOmbre(c,x,y,r,h=0,k=0.85){const g=c.g,l=r+h*LUM_SX*0.5,X=x+h*LUM_SX*0.5,Y=y+h*LUM_SY*0.4
if(c.leger&&!c.fixe){g.alpha(k*0.45);g.ellipse(X,Y,l*0.95,l*0.4,D.nuit);g.alpha(1);return}g.push();g.translate(X,Y);g.scale(1,0.46);lumTache(c,true,0,0,l*1.25,'#000000',k);g.pop()}// Sa couleur sur la dalle, vue de biais : noir sur noir, une machine flotte. À dessiner avant elle.
function lumFlaque(c,x,y,r,col,k=0.45){const g=c.g;g.push();g.translate(x,y);g.scale(1,0.56);lumTache(c,false,0,0,r*0.84,col,k);g.pop()}// Le sol est mouillé : une lumière haute s'y étire vers nous, étroite, avec un cœur plus vif : un reflet, pas un nuage. Calques seulement.
// Il s'arrête au bord de la dalle : au-delà, il n'y a plus de sol mouillé pour le renvoyer.
function lumReflet(c,x,y,r0,col,k=0.3){const g=c.g,r=c.F?Math.min(r0,(c.F.y+c.F.h-9-y)/1.45):r0;if(r<3)return;g.push();g.translate(x,y+r*0.45);g.scale(0.4,1);lumTache(c,false,0,0,r,col,k);g.scale(0.34,0.9);lumTache(c,false,0,0,r*0.8,col,k*0.7);g.pop()}// Un faisceau qui part de (x, y) vers l'angle w, long de l.
function lumFaisceau(c,x,y,w,l,col,k=0.5,ouvre=0.24){const g=c.g;g.push();g.translate(x,y);g.rotate(w);g.scale(1,ouvre);lumTache(c,false,l*0.55,0,l*0.55,col,k);g.pop()}// ---------- Volumes ----------
// Une masse d'un seul tenant : claire du côté du projecteur, sombre à l'opposé. w : l'angle du dégradé (1,2 = de haut en bas, un peu vers la droite).
const lumMasse=(c,pts,T,w=1.2)=>c.g.fade(pts,T.c,T.lo,w)// Son dessus, à peine plus clair que son flanc : au-delà de 20 %, la machine devient un jouet.
const lumDessus=(c,pts,T)=>c.g.fade(pts,T.cl,T.c,0.2)// Une pièce d'acier nu : lame, étrave, mâchoire.
const lumFer=(c,pts,w=1.2)=>c.g.fade(pts,'#c4d1dc','#2a343e',w)// Le liseré : UN par objet, sur l'arête qui regarde le projecteur.
const lumLisere=(c,pts,l=0.35,col=D.lisere)=>c.g.path(pts,col,l)// Boîte vue de trois quarts. (x, y) : le milieu du pied de sa face ; w, h : la face ; d : sa profondeur.
function lumBoite(c,x,y,w,h,d,T,plat){const g=c.g,a=x-w/2,b=x+w/2,dx=d*0.45,dy=d*0.5
g.poly([[b,y],[b+dx,y-dy],[b+dx,y-h-dy],[b,y-h]],T.no)
g.fade([[a,y],[b,y],[b,y-h],[a,y-h]],T.mi,T.lo,1.25)
g.fade([[a,y-h],[b,y-h],[b+dx,y-h-dy],[a+dx,y-h-dy]],plat?T.c:T.hi,plat?T.mi:T.c,0.2)}const lumOct=(x,y,rx,ry)=>[0,1,2,3,4,5,6,7].map((i)=>{const a=(i+0.5)/8*LUM_TAU;return[x+Math.cos(a)*rx,y+Math.sin(a)*ry]})// Socle à huit pans, d'épaisseur e. col : un filet à la couleur de son maître, '' sinon.
function lumSocle(c,x,y,rx,ry,e,col='',haut='#566472',bas='#1a222b'){const g=c.g,p=lumOct(x,y,rx,ry),v=(q)=>[q[0],q[1]+e]
g.fade([p[7],p[0],p[1],p[2],p[3],p[4],v(p[4]),v(p[3]),v(p[2]),v(p[1]),v(p[0]),v(p[7])],'#46535f','#161d25',0.1)
g.fade(p,haut,bas,1.1)
if(!c.leger)g.path([p[3],p[4],p[5],p[6]],D.lisere,0.3)       // à sept et huit, cinquante de ces filets d'un tiers de point (TOUT, test-noeuds-clarte)
if(col)g.path(lumOct(x,y,rx*0.87,ry*0.85),col,0.75,true)}// Plusieurs petits socles pareils, d'un seul geste : leurs flancs, puis leurs dessus.
function lumSocles(c,l,rx,ry,e,haut){const P=l.map((q)=>lumOct(q[0],q[1],rx,ry)),v=(q)=>[q[0],q[1]+e]
c.g.fade(dchUn(P.map((p)=>[p[7],p[0],p[1],p[2],p[3],p[4],v(p[4]),v(p[3]),v(p[2]),v(p[1]),v(p[0]),v(p[7])])),'#46535f','#161d25',0.1);c.g.fade(dchUn(P),haut,'#1a222b',1.1)}// Isolateur de céramique, nervuré, d'un seul tracé. n : ses nervures. T : teinté par son maître, ou rien.
function lumIsolateur(c,x,y,h,r,n=3,T=null){lumIsolants(c,[lumNervures(x,y,h,r,n)],T)}// Plusieurs d'un seul geste : à huit, les bornes des nœuds et des ponts coûtaient à elles seules quatre-vingts formes.
function lumIsolants(c,l,T=null){c.g.fade(l.length>1?dchUn(l):l[0],T?desMix(D.ceram,T.c,0.12):D.ceram,T?desMix(D.ceramLo,T.lo,0.35):D.ceramLo,0.05)}function lumNervures(x,y,h,r,n){const a=[],b=[]
for(let i=0;i<=n;i++){const v=y-h*i/n,k=r*(1-0.35*i/n)
a.push([x-k,v]);b.push([x+k,v])
if(i<n){a.push([x-k*0.5,v-h/n*0.62]);b.push([x+k*0.5,v-h/n*0.62])}}return a.concat(b.reverse())}// Un voile à la couleur de ce qu'il dit, et un filet sur l'un de ses bords ('haut', 'bas', 'gauche', 'droite', ou ''). Étiquettes, cases, cartes.
// NOTE 2026-12-29 (D-616) : c'était une tôle noire opaque sur son ombre noire, un trou dans l'image. On devine la dalle dessous, et la teinte dit déjà à qui.
function lumPlaque(c,x,y,w,h,col='',bord='haut'){const g=c.g,v=bord==='gauche'||bord==='droite'
g.alpha(0.62);g.fadeRect(x,y,w,h,desMix('#1b2732',col||D.acier,0.3),desMix('#121b24',col||D.acier,0.16),1.5,1.4);g.alpha(1)
if(col&&bord)g.rect(bord==='droite'?x+w-1:x+(v?0:1),bord==='bas'?y+h-0.6:y+(v?0.8:0),v?1:w-2,v?h-1.6:0.6,col)}// Voyant : un petit rectangle allumé ou éteint. Les coups, les charges, ce qu'il reste.
const lumVoyant=(c,x,y,w,h,col)=>c.g.rect(x-w/2,y-h/2,w,h,col||'#0a0d13',0.2)// ---------- Courant, chocs, fumée ----------
// Ligne brisée d'une graine : change `graine` (Math.floor(c.t * 8)) pour qu'elle vive.
function lumEclair(x1,y1,x2,y2,amp,graine,n=7){const d=Math.sqrt((x2-x1)*(x2-x1)+(y2-y1)*(y2-y1))||1,nx=-(y2-y1)/d,ny=(x2-x1)/d
return autour(n+1).map((i)=>{const u=i/n,e=i&&i<n?(lumHasard(graine*13+i)-0.5)*2*amp:0;return[x1+(x2-x1)*u+nx*e,y1+(y2-y1)*u+ny*e]})}function lumArc(c,x1,y1,x2,y2,col,graine,k=1,amp=2){const p=lumEclair(x1,y1,x2,y2,amp*k,graine)
c.g.alpha(0.45);c.g.path(p,col,1.5*k);c.g.alpha(1);c.g.path(p,D.arc,0.45*k)}// Éclats effilés, très inégaux et plus longs vers le haut : à longueurs égales, ils faisaient une étoile de dessin animé. f : 1 au contact, 0 à la fin.
function lumEtincelles(c,x,y,r,f,col,graine,n=9){for(let i=0;i<n;i++){const a=i/n*LUM_TAU+lumHasard(graine+i)*0.9,q=lumHasard(graine+i+9),l=r*(0.45+q*q*1.5)*(Math.sin(a)<0.2?1.15:0.6)*(1.35-0.35*f),b=l*(0.12+0.6*(1-f))
c.g.blade(x+Math.cos(a)*b,y+Math.sin(a)*b,x+Math.cos(a)*l,y+Math.sin(a)*l*0.85,i%4?'#fff2d8':col,r*0.11*(0.35+0.65*f),0)}}// Fumée : deux ou trois taches qui montent et s'étalent. f : 0 elle naît, 1 elle a disparu.
function lumFumee(c,x,y,r,f,graine=1,k=0.6){for(let i=0;i<(c.leger?1:2);i++){const q=lumHasard(graine+i);lumTache(c,true,x+(q-0.35)*r*(0.5+f),y-r*(0.35+i*0.7+f*1.1),r*(0.6+0.5*f+i*0.15),'#000000',borne(k*(1-f)*(1-i*0.3),0,1))}}// Un choc : deux lumières l'une dans l'autre (la petite, chaude, fait le cœur), des éclats, une fumée. r : 6 un coup, 9 le bon coup.
function lumChoc(c,x,y,r,f,col,graine){if(!c.leger)lumFumee(c,x+1,y,r*0.8,1-f,graine,0.45)
lumLueur(c,x,y,r*2.1,col,0.75*f);lumLueur(c,x,y,r*0.85,'#fff2d8',f)
lumEtincelles(c,x,y,r,f,col,graine,c.leger?6:9)}// ---------- À qui, sans la couleur ----------
// Huit marques, une par place : la même sur l'écran d'un nœud, la plaque d'une base et la nacelle de son maître. Tracées dans un rayon de 1.
const LUM_MARQUES=[[[0,-1],[0.95,0.7],[-0.95,0.7]],[[-0.8,-0.8],[0.8,-0.8],[0.8,0.8],[-0.8,0.8]],[[0,-1.1],[1,0],[0,1.1],[-1,0]],[[-0.95,-0.7],[0.95,-0.7],[0,1]],[[-0.35,-1],[0.35,-1],[0.35,-0.35],[1,-0.35],[1,0.35],[0.35,0.35],[0.35,1],[-0.35,1],[-0.35,0.35],[-1,0.35],[-1,-0.35],[-0.35,-0.35]],[[-1,-0.9],[0,-0.1],[1,-0.9],[1,0],[0,0.85],[-1,0]],[[-0.5,-0.95],[0.5,-0.95],[1,0],[0.5,0.95],[-0.5,0.95],[-1,0]],[[-1,-0.3],[-0.2,-1],[-0.2,-0.3],[1,0.3],[0.2,1],[0.2,0.3]],]// place : l'identifiant du maître. À toute l'équipe (EQUIPE), un anneau plein ; aux ennemis et à personne, rien.
function lumMarque(c,place,x,y,r,col){if(place>=0)c.g.poly(LUM_MARQUES[place%8].map((q)=>[x+q[0]*r,y+q[1]*r]),col)
else if(place===EQUIPE){c.g.ring(x,y,r*0.72,col,r*0.34);c.g.circle(x,y,r*0.28,col)}}// ---------- 80 : la scène (préfixe des) ----------
// Une dalle de poste électrique, la nuit, après la pluie. Les chemins sont de vrais câbles : gris hors tension, allumés à la couleur de qui les
// tient. Deux largeurs, deux sens : LARGE, on peut y lâcher ; ÉTROIT, une troupe est passée par là.
// Un dessin ne change jamais l'état. Ses irrégularités viennent de la place, du câble ou d'une graine fixe, jamais d'un tirage.
//
// Ce que les autres modules lisent ici : desContexte, desQui ; desLien(s, f) = F { A, B, C, l, m } (l en pixels, m en mailles),
// desSur(F, v) = [x, y, dx, dy] pour v de 0 à 1 ; desTige, desCourbe, desUn, desBoite, desTete ; desCible(s, ref) = [x, y] ou null.
// Palette, matière et lumière : 79.
// Trois éclairages, un par phase : le projecteur, le projecteur qui baisse, puis le seul secours, rouge orangé, coins noirs. Seul le décor
// s'assombrit : ce qui est sous tension n'en ressort que mieux à la fin.
// fond, vide : hors de la dalle ; haut, bas : le béton ; spot, sk : le projecteur et sa force ; bord : les coins ; voyant : la rampe ; eau : les flaques ; sx, sy : où part l'ombre.
const DES_LUM=[{fond:'#090d13',vide:'#030507',haut:'#212a34',bas:'#0b1016',spot:'#8fb8e0',sk:0.25,bord:0.6,voyant:'#ffb02e',eau:0.6,sx:1.4,sy:1.6},{fond:'#080c11',vide:'#030406',haut:'#1b232c',bas:'#080c11',spot:'#7fa4d0',sk:0.18,bord:0.7,voyant:'#ffb02e',eau:0.44,sx:1.6,sy:1.8},{fond:'#07080c',vide:'#020304',haut:'#1a1a20',bas:'#07080b',spot:'#ff8a3a',sk:0.12,bord:0.82,voyant:'#ff5a2e',eau:0.3,sx:1.6,sy:1.8},]// L'aventure descend dans le poste : la cour, la galerie des câbles, la salle des armoires, la fosse. Quatre bétons sombres et sourds, un motif
// chacun. jean : le ton moyen du sol, celui de l'aperçu du terrain (52).
const DES_CHAP=[{jean:'#18212a',fond:'#080d12',vide:'#030506',haut:'#1f2933',bas:'#0a0f14',trait:'#35424c',spot:'#92bce0',sk:0.24,bord:0.6,voyant:'#ffb02e',eau:0.6,sx:1.4,sy:1.6},{jean:'#14201e',fond:'#070d0c',vide:'#030505',haut:'#1a2826',bas:'#080e0d',trait:'#2f423c',spot:'#8fc9b6',sk:0.18,bord:0.68,voyant:'#ffb02e',eau:0.34,sx:1.4,sy:1.6},{jean:'#1e1b1a',fond:'#0c0a09',vide:'#050404',haut:'#262220',bas:'#0c0b0a',trait:'#40382f',spot:'#f0c493',sk:0.17,bord:0.68,voyant:'#ffb02e',eau:0.14,sx:1.6,sy:1.8},{jean:'#15161c',fond:'#07070a',vide:'#030304',haut:'#1b1c23',bas:'#08080c',trait:'#33333d',spot:'#ff7f5e',sk:0.14,bord:0.8,voyant:'#ff5a2e',eau:0.2,sx:1.6,sy:1.8},]// L'heure qu'il fait, de 0 à 2 ; un sixième de cran à la fois, pour que le calque de la dalle se garde entre deux.
const desChapitre=(s)=>Math.min(3,Math.floor((s.av.niveau-1)/6))
function desHeure(s,a){if(s.av)return[0,1,2,1][desChapitre(s)]
if(s.tours){const t=s.pt?s.pt.tour:1;return t>=s.fin0?2:t>=PT.affronter?1:0}if(s.phase===0)return 0
const depuis=s.pas-(s.phase===1?T_AFFRONTER:s.fin0),k=a.motion===0?1:borne(depuis/72,0,1)
return s.phase-1+Math.round(k*6)/6}function desLumiere(h){const i=Math.min(1,Math.floor(h)),k=h-i,A=DES_LUM[i],B=DES_LUM[i+1],L={}
for(const n of Object.keys(A))L[n]=typeof A[n]==='number'?A[n]*(1-k)+B[n]*k:k===0?A[n]:desMix(A[n],B[n],k)
return L}// k : l'échelle du réseau ; u : la taille d'un Skin. Peu de joueurs, donc de la place : tout se voit de plus près.
const DES_K=[1,1.5,1.5,1.3,1.3,1.1,1.1,1,1],DES_U=[18,25,25,22,22,19,19,18,18]// NOTE 2026-12-28 (2.15.1) : entre les fiches, la dalle perd le tiers de sa largeur ; les choses maigrissent moins que lui, pour rester lisibles.
const DES_KF=[1,1.25,1.2,1.1,1.1,0.94,0.94,0.86,0.86],DES_UF=[18,22,21,20,20,18,18,17,17]// Le terrain libre : a.field quand le jeu a ses fiches, tout l'écran sinon (SDK d'avant, illustrations, bancs). serre : il est entre les fiches.
const desTerrain=(a)=>{const F=a.field;return F&&F.w<=300?{x:F.x,y:F.y,w:F.w,h:F.h,cx:F.cx,cy:F.cy,serre:true}:{x:1.4,y:23.4,w:317.2,h:155.2,cx:160,cy:101,serre:false}}// leger : dès sept joueurs, les détails qu'on ne voit plus à cette taille ne se dessinent pas. Jamais une vie, un nom ni une couleur.
function desContexte(g,s,a){// Un grand réseau a deux tranches par joueur (resParts) : tout s'y dessine à la taille d'un réseau de deux fois plus de monde
const n=Math.min(8,Math.max(a.players.length,s.av||!s.res?0:s.res.parts||0)),F=desTerrain(a),K=F.serre?DES_KF:DES_K,U=F.serre?DES_UF:DES_U
return{g,F,leger:n>=7,L:s.av?DES_CHAP[desChapitre(s)]:desLumiere(desHeure(s,a)),t:a.motion===0?1.3:a.t,k:s.av?Math.min(F.serre?0.92:1.1,F.serre?K[n]:9):K[n],u:s.av?Math.min(20,U[n]):U[n]}}const desQui=(a,id)=>{const p=id>=0?a.players[id]:null
if(p)return{id,color:p.color,colorB:p.colorB||'',skin:p.skin,p}
return{id,color:id===EQUIPE?D.commun:id===MITE?D.mite:D.bois,colorB:'',skin:null,p:null}}// ---------- À qui est cette chose ----------
// La tête du Skin de son maître, là où une chose attend quelqu'un (arrivée prévue aux tours). r : le rayon où elle tient.
// NOTE 2026-12-29 (D-615) : sur les nœuds et les bases, la couleur, la marque de la place (lumMarque) et les bagues du câble la remplacent.
// L'heure est figée : une tête posée ne bouge pas, on ne la prend jamais pour le joueur, et son calque se garde.
function desTete(c,x,y,r,q){const g=c.g,u=r*1.72,o={dir:2,seed:0,t:0.4,robot:false}
if(q.p&&q.p.c===undefined)return g.skin(q.p,x,y+u*0.1,u,o)
if(q.skin)return g.skinAt(q.skin,q.p?q.p.c:q.color,x,y+u*0.1,u,o)
if(q.id===EQUIPE)lumMarque(c,EQUIPE,x,y,r*0.7,q.color)
else if(q.id===MITE){g.circle(x,y,r*0.5,D.encre);lumLueur(c,x,y,r*0.8,D.danger,1)}}// ---------- Géométrie d'un fil : la courbe de res.fils, et rien d'autre ----------
const desLienDe=(A,B,C,m)=>{const x=B[0]-A[0],y=B[1]-A[1];return{A,B,C,m,l:Math.sqrt(x*x+y*y)||1}}
const desLien=(s,f)=>{const q=s.res.fils[f],P=s.res.pts;return desLienDe([P[q[0]][0],P[q[0]][1]],[P[q[1]][0],P[q[1]][1]],[q[5],q[6]],q[2])}
function desSur(F,v){const w=1-v,dx=w*(F.C[0]-F.A[0])+v*(F.B[0]-F.C[0]),dy=w*(F.C[1]-F.A[1])+v*(F.B[1]-F.C[1]),d=Math.sqrt(dx*dx+dy*dy)||1
return[w*w*F.A[0]+2*w*v*F.C[0]+v*v*F.B[0],w*w*F.A[1]+2*w*v*F.C[1]+v*v*F.B[1],dx/d,dy/d]}// Le trait de v0 à v1, décalé de e sur le côté.
const desTige=(F,v0,v1,n,e=0)=>autour(n+1).map((i)=>{const q=desSur(F,v0+(v1-v0)*i/n);return[q[0]-q[3]*e,q[1]+q[2]*e]})
const desCourbe=(s,f,u0,u1)=>{const F=desLien(s,f);return desTige(F,u0/F.m,u1/F.m,6)}
function desCible(s,ref){const q=ref?lisCible(s,ref):null;return q?[q.x,q.y]:null}// ---------- Câbles : une gaine éteinte tant que personne n'y passe, un câble sous tension ensuite ----------
// Un bout droit n'a pas besoin de pas : seul ce qui tourne en prend, un par dixième de radian, huit au plus.
const desPas=(z)=>{const A=desSur(z[0],z[1]),M=desSur(z[0],(z[1]+z[2])/2),B=desSur(z[0],z[2]),t=(p,q)=>Math.abs(Math.atan2(p[2]*q[3]-p[3]*q[2],p[2]*q[2]+p[3]*q[3]));return borne(Math.ceil((t(A,M)+t(M,B))*10),1,8)}// Le même trait pour tous, celui où l'on marche. e : la demi-largeur ; huit pas, sinon une courbe serrée montre ses facettes.
const desBande=(z,e,dx=0,dy=0)=>{const n=desPas(z),h=desTige(z[0],z[1],z[2],n,e),b=desTige(z[0],z[2],z[1],n,-e);return[...h,...b].map((p)=>[p[0]+dx,p[1]+dy])}// Autant par tracé qu'il en tient (64 points au plus, retour au premier compris) : à huit, un tracé par câble et par couche coûtait deux cents formes de plus.
// e, et le décalage par pixel de câble : selon la largeur du bout quand s la donne.
const desBandes=(g,l,e,col,dx=0,dy=0,s=()=>1)=>{let lot=[],n=0
const pose=()=>{if(lot.length)g.poly(desUn(lot),col);lot=[];n=0}
for(const z of l){const b=desBande(z,e(z),dx*s(z),dy*s(z));if(n+b.length+2>60)pose();lot.push(b);n+=b.length+2}pose()}// Un anneau en travers du câble, de demi-largeur e et d'épaisseur h, à la part v.
const desAnneau=(F,v,e,h)=>{const q=desSur(F,v),P=(a,b)=>[q[0]+q[2]*a-q[3]*b,q[1]+q[3]*a+q[2]*b];return[P(-h,-e),P(h,-e),P(h,e),P(-h,e)]}
const desAnneaux=(g,l,col)=>{for(let i=0;i<l.length;i+=10)g.poly(desUn(l.slice(i,i+10)),col)}// Des bouts de câble hors tension [F, v0, v1] : son ombre, la gaine, un filet de lumière, des colliers d'acier.
function desNus(c,l){const g=c.g,k=c.k
if(!l.length)return
g.alpha(0.5);desBandes(g,l,()=>2*k,'#000000',1,1.6);g.alpha(1)
desBandes(g,l,()=>1.9*k,D.gaine2);desBandes(g,l,()=>1.15*k,desMix(D.gaine2,D.gaine3,0.3),-0.2*k,-0.45*k);desBandes(g,l,()=>0.25,D.gaine3,-0.3*k,-0.9*k)
const longs=l.filter((z)=>z[0].l*Math.abs(z[2]-z[1])>16*k),en=longs.flatMap((z)=>(c.leger?[0.5]:[0.28,0.72]).map((u)=>[z[0],z[1]+(z[2]-z[1])*u]))
desAnneaux(g,en.map((z)=>desAnneau(z[0],z[1],2.5*k,0.9*k)),desMix(D.acier,D.gaine2,0.35));desAnneaux(g,en.map((z)=>desAnneau(z[0],z[1]-0.3*k/z[0].l,2.5*k,0.4*k)),D.acierHi)}// La cadence de bagues de chacun : huit, une par place. Deux couleurs voisines (rose et lilas, les deux bleus) ne se confondent plus. Positions des
// bagues, sur un pas de 9 ; comptées depuis le bout du câble, elles ne glissent pas sous la troupe qui avance.
const DES_CADENCE=[[0],[0,1.6],[0,1.6,3.2],[0,4.5],[0,1.6,4.8],[0,3,6],[0,0.9,1.8,2.7],[0,1.6,4.5,6.1]]
function desBagues(c,F,v0,v1,id,w){const lo=Math.min(v0,v1)*F.l+2.4,hi=Math.max(v0,v1)*F.l-2.4,pas=9*c.k,out=[]
if(id<0)return out
for(let d=Math.ceil(lo/pas)*pas-pas;d<hi&&out.length<60;d+=pas)for(const e of DES_CADENCE[id%8]){const x=d+e*c.k;if(x>lo&&x<hi)out.push(desAnneau(F,x/F.l,2.5*w*c.k,0.36*c.k))}return out}// Des bouts tenus [F, v0, v1, id, largeur], tous au même maître. Large (1) : on peut y lâcher ; étroit (0,62) : un passage.
function desTenus(c,l,q){const g=c.g,K=c.k,w=(z)=>z[4],larges=l.filter((z)=>z[4]===1),T=lumTeinte(c,q)// La lumière du câble bave sur le béton mouillé : une tache étirée par bout, serrée contre lui, et un filet qui s'y reflète plus bas
for(const z of larges){const m=desSur(z[0],(z[1]+z[2])/2),L=z[0].l*Math.abs(z[2]-z[1])
if(L<6)continue
g.push();g.translate(m[0],m[1]+0.8);g.rotate(Math.atan2(m[3],m[2]));g.scale(1,borne(6.8*c.k/(L*0.6),0.08,1));lumLueur(c,0,0,L*0.6,T.lu,0.55);g.pop()}g.alpha(0.5);desBandes(g,l,(z)=>2.6*K*z[4],'#000000',1,1.6)
if(larges.length&&!c.leger){g.alpha(0.22);desBandes(g,larges,()=>0.7*K,T.lu,0.4,5.4*K)}g.alpha(1)// Un tube : son flanc du côté de l'ombre, sa face vers le projecteur. Jamais un trait sombre des deux côtés (D-616)
// Blanc, le seul filet du courant : un cœur blanc plus large, et les câbles des teintes pâles passaient pour neutres
desBandes(g,l,(z)=>2.5*K*z[4],T.mi);desBandes(g,l,(z)=>2.1*K*z[4],T.c,-0.15*K,-0.3*K,w);desBandes(g,l,(z)=>1.05*K*z[4],T.coeur,-0.2*K,-0.45*K,w)
desAnneaux(g,l.flatMap((z)=>desBagues(c,z[0],z[1],z[2],q.id,z[4])),T.lo)
desBandes(g,l,(z)=>0.45*K*z[4],q.colorB?desMix(q.colorB,'#ffffff',0.5):'#ffffff',-0.2*K,-0.5*K,w)}// Sens unique : deux flèches peintes sur la gaine, là où personne ne tient encore le câble.
function desChevrons(c,L){const k=c.k,l=L.flatMap((F)=>[0.4,0.6].map((v)=>{const q=desSur(F,v),P=(a,b)=>[q[0]+q[2]*a*k-q[3]*b*k,q[1]+q[3]*a*k+q[2]*b*k]
return[P(-1.6,-2.4),P(0.2,-2.4),P(2.8,0),P(0.2,2.4),P(-1.6,2.4),P(0.9,0)]}))
for(let i=0;i<l.length;i+=8)c.g.poly(desUn(l.slice(i,i+8)),D.ecru)}// Ce qui est sous tension sur un câble : [départ, fin, maître, largeur], en part du fil. Les passages d'abord, le teint par-dessus.
function desMailles(s,a,f){const q=s.res.fils[f],m=q[2],A=s.pts[q[0]].de,B=s.pts[q[1]].de,pont=pontDe(s,f),out=[],bout=Math.min(SKIN.teint,m/4)/m
const coupe=pont&&pont.etat===2,tient=A!==PERSONNE&&A!==MITE,tientB=B!==PERSONNE&&B!==MITE,ici=s.tr.filter((t)=>t.f===f&&!(t.tombe>0))
if(ici.length)for(const id of autour(a.players.length))for(const sens of[1,-1]){const l=ici.filter((t)=>t.de===id&&t.sens===sens)
if(!l.length)continue// La tête va par quarts de maille : le câble ne se redessine pas à chaque image, et la troupe couvre la marche
const us=l.map((t)=>t.u),tete=Math.round((sens>0?Math.max(...us):Math.min(...us))*4)/4,dep=sens>0?A:B
const de=dep!==PERSONNE&&amis(a,dep,id)?(sens>0?0:m):Math.round((sens>0?Math.min(...us)-1.5:Math.max(...us)+1.5)*4)/4
out.push([borne(de/m,0,1),borne(tete/m,0,1),id,0.62])}out.sort((x,y)=>Math.abs(y[1]-y[0])-Math.abs(x[1]-x[0]))
if(tient&&tientB&&amis(a,A,B)&&!q[3]){if(A===B)return[[0,1,A,1]];out.push([0,0.5,A,1],[1,0.5,B,1])}else{if(tient)out.push([0,bout,A,1])
if(tientB)out.push([1,1-bout,B,1])}// Un pont ouvert ne porte plus rien : chaque morceau s'arrête à sa borne
return out.flatMap((z)=>{if(!coupe)return[z]
const lo=Math.min(z[0],z[1]),hi=Math.max(z[0],z[1]),l=[]
if(lo<PONT.de)l.push([lo,Math.min(hi,PONT.de),z[2],z[3]])
if(hi>PONT.a)l.push([hi,Math.max(lo,PONT.a),z[2],z[3]])
return l})}// Sous un câble tenu, pas de gaine nue : elle ne se verrait pas.
function desReste(s,f,F,l){const pont=pontDe(s,f)
if(pont&&pont.etat===2)return[[F,0,PONT.de],[F,PONT.a,1]]
if(l.some((z)=>Math.abs(z[1]-z[0])===1))return[]
const g0=l.filter((z)=>z[0]===0).reduce((v,z)=>Math.max(v,z[1]),0),g1=l.filter((z)=>z[0]===1).reduce((v,z)=>Math.min(v,z[1]),1)
return g0<g1?[[F,Math.max(0,g0-0.03),Math.min(1,g1+0.03)]]:[]}// Par maître et par largeur : les passages d'abord, le teint par-dessus. Fondus en un seul geste (essayé le 30/12), le teint perdait son ombre sur le passage.
function desTenusDe(c,a,L){const l=L.flatMap(([F,m])=>m.filter((z)=>F.l*Math.abs(z[1]-z[0])>=1).map((z)=>[F,z[0],z[1],z[2],z[3]]))
for(const w of[0.62,1])for(const id of autour(a.players.length).concat(EQUIPE)){const m=l.filter((z)=>z[3]===id&&z[4]===w);if(m.length)desTenus(c,m,desQui(a,id))}}function desFil(c,s,a,f){const F=desLien(s,f),l=desMailles(s,a,f);desNus(c,desReste(s,f,F,l));if(s.res.fils[f][4])desChevrons(c,[F]);desTenusDe(c,a,[[F,l]])}// Des câbles [F, mailles, f] : ce qui est éteint d'abord, ce qui est allumé ensuite. Une couleur ne passe jamais sous une gaine nue. À sept et huit,
// par maître plutôt que par câble : il y en a deux fois plus.
function desEteints(c,s,L){desNus(c,L.flatMap((z)=>desReste(s,z[2],z[0],z[1])));desChevrons(c,L.filter((z)=>s.res.fils[z[2]][4]).map((z)=>z[0]))}function desFils(c,s,a,L){desEteints(c,s,L)
if(!c.leger)L.forEach((z)=>{if(z[1].length)desTenusDe(c,a,[z])});else desTenusDe(c,a,L)}
/*
	* NOTE 2026-12-30 (2.17.0, coût par image) : les câbles et les points avaient chacun leur calque, posé sur celui de la dalle ; un calque sur un autre ne se
	* recopie pas, il se retrace en entier (PROTOCOL §48.7), et ces deux-là coûtaient treize cents appels à chaque image. Un câble où personne ne passe et
	* dont le pont tient se garde donc avec la dalle, six sur dix à huit ; les autres se tracent par-dessus, sans calque.
	* En aventure, le lieu se dessine entre la dalle et les câbles : tous restent par-dessus.
	*/
const desCalme=(s,f)=>{const w=pontDe(s,f);return!s.av&&!(w&&(w.etat===1||w.etat===2))&&!s.tr.some((t)=>t.f===f&&!(t.tombe>0))}// Ce qui est éteint par quartier de la dalle, ce qui est allumé par maître, donc autour de chez lui : un câble qui change ne refait que son coin.
function desFilsCalmes(c,s,a,L,P){const g=c.g,coin=(f)=>{const m=desSur(desLien(s,f),0.5);return(m[0]<c.F.cx?0:1)+(m[1]<c.F.cy?0:2)}
for(const n of autour(4)){g.part();desEteints(c,s,L.filter((z)=>coin(z[2])===n))}for(const id of autour(a.players.length).concat(EQUIPE)){g.part();desTenusDe(c,a,L.map((z)=>[z[0],z[1].filter((m)=>m[2]===id)]))}for(const n of autour(4)){g.part();desPonts(c,s,a,P.filter((w)=>coin(w.f)===n))}}function desPonts(c,s,a,l){for(const w of l){const q=s.res.fils[w.f],tient=(n)=>(s.pts[n].de===PERSONNE?null:desQui(a,s.pts[n].de)),duree=w.etat===1?signe(a,PONT.annonce):s.tours?Math.max(1,w.t):w.etat===2?PONT.ouvert:PONT.solide   // aux tours, t compte des tours
// Une machine passe sur la lame : la plaque s'efface, on ne lit que la machine
const passe=s.tr.some((t)=>t.f===w.f&&!(t.tombe>0)&&Math.abs(t.u/q[2]-0.5)<0.2)
dchPont(c,desLien(s,w.f),{etat:w.etat,passe,t:borne(w.t/duree,0,1),reste:w.etat!==2||!dgeLibre(c,s,a,desSur(desLien(s,w.f),0.5)[0],desSur(desLien(s,w.f),0.5)[1],4,3)?0:s.tours?w.t:Math.max(1,Math.ceil(w.t/a.realSeconds(1))),clignote:!s.tours&&w.etat===2&&w.t<PAS_S,a:tient(q[0]),b:tient(q[1])})}}// ---------- La dalle : tout ce qui ne bouge pas, dans un seul calque ----------
// Plusieurs morceaux en un seul tracé, reliés par des ponts sans épaisseur : le budget compte les appels, pas les points.
function desUn(parts){const pts=[]
for(const p of parts)pts.push(...p,p[0])
for(let i=parts.length-2;i>0;i--)pts.push(parts[i][0])
return pts}const desBoite=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]
const DES_TAU=Math.PI*2// Le contour, rentré de r : des pans coupés, larges en bataille, courts en aventure, dont les points vont jusqu'aux coins de la grille.
function desDalle(F,r,cadre){const a=F.x+0.8+r,b=F.x+F.w-0.8-r,h=F.y+1+r,d=F.y+F.h-3.6-r,c=(cadre?12:27)-r*0.42,e=(cadre?10:23)-r*0.42
return[[a+c,h],[b-c,h],[b,h+e],[b,d-e],[b-c,d],[a+c,d],[a,d-e],[a,h+e]]}// La rampe : quarante voyants au bord, comptés depuis le milieu du haut dans le sens du cadran. Pendant la dernière phase ils s'éteignent un à
// un ; quand il n'en reste rien, plus rien ne tient (§2.9). C'est l'horloge du jeu, posée sur le terrain.
function desRampe(c,F,part){const g=c.g,p=desDalle(F,1.35,c.cadre),n=40,eteints=n-Math.round(n*part),L=[0],on=[],off=[],lueurs=[]
p.forEach((q,i)=>{const z=p[(i+1)%8];L.push(L[i]+Math.sqrt((z[0]-q[0])*(z[0]-q[0])+(z[1]-q[1])*(z[1]-q[1])))})
for(let i=0;i<n;i++){const d=(L[1]/2+(i+0.5)/n*L[8])%L[8],j=Math.max(0,L.findIndex((v)=>v>d)-1),u=(d-L[j])/(L[j+1]-L[j]),A=p[j],B=p[(j+1)%8],l=L[j+1]-L[j],dx=(B[0]-A[0])/l,dy=(B[1]-A[1])/l,x=A[0]+(B[0]-A[0])*u,y=A[1]+(B[1]-A[1])*u
;(i<eteints?off:on).push([[x-dx*1.6+dy*0.42,y-dy*1.6-dx*0.42],[x+dx*1.6+dy*0.42,y+dy*1.6-dx*0.42],[x+dx*1.6-dy*0.42,y+dy*1.6+dx*0.42],[x-dx*1.6-dy*0.42,y-dy*1.6+dx*0.42]])
if(i>=eteints&&i%2)lueurs.push([x,y])}desAnneaux(g,off,'#10151b');desAnneaux(g,on,c.L.voyant)// Une goutte de lumière par voyant, pas un nuage : large, elle flottait hors de la dalle comme une tache
for(const q of lueurs)lumLueur(c,q[0],q[1],3.6,c.L.voyant,0.34)}// Le projecteur : une nappe froide venue d'en haut à gauche, et tout un bord qu'elle n'atteint pas : la dalle finit dans la nuit.
// NOTE 2026-12-29 : deux nappes sur un béton clair faisaient une brume, et toute lumière de couleur y virait au pastel. C'est le sol sombre qui la fait claquer.
function desVoile(c){const g=c.g,L=c.L,F=c.F||desTerrain({}),z=F.w/202,h=F.h/155
g.push();g.translate(F.x+F.w*0.3,F.y+F.h*0.2);g.scale(z,h);g.rotate(0.42);g.scale(1,0.62);g.light(14,8,104,L.spot,L.sk);g.pop()
g.push();g.translate(F.x,F.y);g.scale(z,h);g.shade(190,150,80,'#000000',L.bord);g.shade(8,150,60,'#000000',L.bord*0.85);g.shade(198,8,54,'#000000',L.bord*0.8)
for(const[x,y,sx,sy]of[[101,156,3.2,1],[101,0,3.2,0.7],[0,80,0.7,2.2],[203,80,1,2.4]]){g.push();g.translate(x,y);g.scale(sx,sy);g.shade(0,0,36,'#000000',L.bord*0.75);g.pop()}g.pop()}// Une flaque d'eau : plus lisse que le béton, elle rend le projecteur en long. Bord doux à trois lobes, sans trait : cerné, il
// se lisait comme une bulle.
function desFlaque(c,x,y,rx,ry,graine){const g=c.g,h=(i)=>lumHasard(graine+i),p=autour(40).map((i)=>{const t=i/40*DES_TAU,r=0.8+0.13*Math.sin(2*t+h(1)*6)+0.09*Math.sin(3*t+h(2)*6)+0.05*Math.sin(5*t+h(3)*6);return[x+Math.cos(t)*rx*r,y+Math.sin(t)*ry*r]})
g.alpha(0.5);g.fade(p,desMix(c.L.bas,'#000000',0.4),desMix(c.L.haut,c.L.spot,0.2),1.9);g.alpha(1)// Le projecteur s'y couche en long ; un seul filet, près du bord qui le regarde. Deux barres et deux rides faisaient un dièse
g.push();g.translate(x-rx*0.22,y-ry*0.05);g.scale(1,0.3);g.light(0,0,rx*0.72,c.L.spot,0.42*c.L.eau);g.pop()
g.push();g.translate(x-rx*0.3,y-ry*0.36);g.rotate(-0.06);g.scale(1,0.05);g.light(0,0,rx*0.5,'#ffffff',0.6*c.L.eau);g.pop()}// Ce que la dalle porte, ton sur ton : on doit pouvoir l'oublier. Bataille : un marquage au sol usé autour du milieu.
function desMarquage(c,F){const g=c.g,col=desMix(c.L.haut,D.ceram,0.2),arcs=autour(16).map((i)=>{const a=(i+0.14)/16*DES_TAU,b=(i+0.86)/16*DES_TAU,P=(t,k)=>[F.cx+Math.cos(t)*F.w*0.2*k,F.cy+Math.sin(t)*F.h*0.2*k]
return i%4===3?null:[P(a,1),P((a+b)/2,1),P(b,1),P(b,0.955),P((a+b)/2,0.955),P(a,0.955)]}).filter((p)=>p)
g.alpha(0.5);for(let i=0;i<arcs.length;i+=6)g.poly(desUn(arcs.slice(i,i+6)),col);g.alpha(1)}// Aventure : la cour et ses rails, la galerie et ses caniveaux, la salle des armoires, la fosse et ses gradins.
function desLieu(c,F,n){const g=c.g,col=c.L.trait,noir=desMix(c.L.bas,'#000000',0.45),X=(u)=>F.x+F.w*u,Y=(v)=>F.y+F.h*v,W=F.w,H=F.h
if(n===0)for(const v of[0.3,0.73]){g.alpha(0.5);desAnneaux(g,autour(20).map((i)=>desBoite(X(0.03+i*0.047),Y(v)-6,W*0.017,12)),noir)
g.alpha(0.8);for(const d of[-3.6,3]){g.rect(X(0.02),Y(v)+d,W*0.96,1.1,noir);g.rect(X(0.02),Y(v)+d-0.3,W*0.96,0.5,col)}}if(n===1)for(const v of[0.2,0.5,0.8]){g.alpha(0.55);g.rect(X(0.02),Y(v)-7,W*0.96,14,noir);g.alpha(0.7)
desAnneaux(g,autour(12).map((i)=>desBoite(X(0.025+i*0.079),Y(v)-6,W*0.075,12)),desMix(col,c.L.bas,0.55))
g.alpha(0.5);desAnneaux(g,autour(12).map((i)=>desBoite(X(0.052+i*0.079),Y(v)-0.5,W*0.02,1)),noir);g.rect(X(0.02),Y(v)-7,W*0.96,0.35,col)}if(n===2){for(const[v,s]of[[0.13,1],[0.87,-1]]){g.alpha(0.75);desAnneaux(g,autour(14).filter((i)=>i%7!==3).map((i)=>desBoite(X(0.075+i*0.061),Y(v)-6,W*0.056,12)),desMix(c.L.bas,col,0.35))
desAnneaux(g,autour(14).filter((i)=>i%7!==3).map((i)=>desBoite(X(0.075+i*0.061),Y(v)-6,W*0.056,0.5)),col)
g.alpha(0.6);desAnneaux(g,autour(14).filter((i)=>i%7!==3).map((i)=>desBoite(X(0.088+i*0.061),Y(v)+s*2.4,W*0.006,1.2)),s>0?D.ambreLo:D.gaine2)}g.alpha(0.35);for(let r=0;r<5;r++)desAnneaux(g,autour(10).map((i)=>{const x=X(0.1+i*0.09+(r%2)*0.045),y=Y(0.3+r*0.1);return[[x-5,y],[x,y-1],[x+5,y],[x,y+1]]}),col)}if(n===3){for(const[k,e]of[[0.86,0.5],[0.64,0.6],[0.42,0.75]]){const p=lumOct(F.cx,F.cy,W*0.5*k,H*0.52*k);g.alpha(e);g.fade(p,noir,desMix(c.L.haut,noir,0.4),1.3);g.path([p[2],p[1],p[0],p[7]],col,0.5)}g.alpha(1);g.push();g.translate(F.cx,F.cy);g.scale(1,0.7);g.light(0,0,W*0.3,D.danger,0.2);g.pop()}g.alpha(1)}// Ce qui se tient là : une grille d'aération, posée où rien ne passe.
function desGrille(c,x,y){const g=c.g
g.fadeRect(x-9,y-5,18,10,'#05070a','#10161d',1.5,0.6);desAnneaux(g,autour(7).map((i)=>desBoite(x-7.6+i*2.3,y-4.2,0.9,8.4)),desMix(c.L.haut,D.acier,0.3))
g.rect(x-9,y-5,18,0.35,D.acier);g.rect(x-9,y+4.9,18,0.5,'#05070a')}// La matière du béton : un grain, des coups de talocheuse, deux fissures dont une lèvre prend le projecteur. Peu, et seulement dans le calque.
// NOTE 2026-12-29 : un simple dégradé se lisait comme un fond de fenêtre ; sans grain, rien ne dit que les machines pèsent sur un sol.
function desGrain(c,F){const g=c.g,X=(u)=>F.x+F.w*u,Y=(v)=>F.y+F.h*v,h=lumHasard,clair=desMix(c.L.haut,c.L.spot,0.45)
for(let j=0;j<14;j++){const de=j*40,l=j%7<3?0.9:0.28
g.alpha(j%2?0.16:0.34)
desAnneaux(g,autour(10).map((i)=>{const x=X(0.05+0.9*h(de+i)),y=Y(0.06+0.86*h(de+i+11)),w=(0.4+1.6*h(de+i+21))*l;return[[x-w,y],[x,y-0.35*l],[x+w,y],[x,y+0.35*l]]}),j%2?clair:'#000000')}// Talocheuse : de longs arcs à peine plus clairs, là où la machine a tourné
for(let j=0;j<7;j++){const x=X(0.12+0.76*h(j+300)),y=Y(0.14+0.7*h(j+310)),r=10+12*h(j+320),w=h(j+330)*6;g.alpha(0.07);g.path(autour(9).map((i)=>[x+Math.cos(w+i*0.2)*r,y+Math.sin(w+i*0.2)*r*0.62]),clair,1.6)}for(const[u,v,U,V,q]of[[0.08,0.36,0.23,0.47,3],[0.93,0.6,0.8,0.52,8]]){const p=lumEclair(X(u),Y(v),X(U),Y(V),2.6,q,9)
g.alpha(0.75);g.path(p,'#020304',0.4);g.alpha(0.3);g.path(p.map((z)=>[z[0]+0.25,z[1]+0.4]),clair,0.25)}g.alpha(1)}// L'aire d'une base : un pan peint, usé, sous elle. Au milieu, la zone que personne ne tient : une bande de danger. 82 pose ses choses dessus.
function desAires(c,L){const g=c.g,k=c.k,A=L.filter((q)=>!q[2])
for(const[x,y]of L.filter((q)=>q[2])){const P=(w,q)=>[x+Math.cos(w)*q,y+1+Math.sin(w)*q*0.62],l=autour(20).map((i)=>{const a=i/20*DES_TAU,b=a+DES_TAU/40;return[P(a,16.5*k),P(b,16.5*k),P(b+0.1,14*k),P(a+0.1,14*k)]})
g.alpha(0.8);desAnneaux(g,l,'#7d5a1e');g.alpha(1)}// Loin l'une de l'autre, elles ne se recouvrent jamais : un tracé pour six pans.
g.alpha(0.5);for(let i=0;i<A.length;i+=6)g.poly(desUn(A.slice(i,i+6).map(([x,y])=>lumOct(x,y+2.5*k,21*k,12.6*k))),desMix(c.L.bas,'#000000',0.4))
g.alpha(0.55);for(const[x,y]of A)g.path(lumOct(x,y+2.5*k,20*k,11.8*k),desMix(c.L.haut,D.ceram,0.28),0.7,true)
g.alpha(1)}// c.points : ce qui reste de la rampe, de 0 à 1 ; c.cadre : l'aventure, c.lieu son chapitre ; c.F : le terrain libre, entre les fiches ;
// c.poses : ce qui s'y pose et n'en bouge pas, les câbles calmes ; c.vides : où rien ne passe ; c.aires : [x, y, milieu] sous les bases.
function desTambour(c){const g=c.g,L=c.L,F=c.F||desTerrain({}),T=desDalle(F,0,c.cadre),B=desDalle(F,2.7,c.cadre),v=(p)=>[p[0],p[1]+3.4],X=(u)=>F.x+F.w*u,Y=(u)=>F.y+F.h*u
g.clear(L.fond)                                                      // hors du calque, qui le refuse (F16)
g.layer('dalle',()=>{const fixe=c.fixe;c.fixe=true
g.fadeRect(0,0,320,180,L.fond,L.vide,1.4)// Un caillebotis autour de la dalle, à peine lisible : il dit seulement qu'il y a un vide
desAnneaux(g,autour(16).map((i)=>desBoite(0,28+i*10,320,0.3)),desMix(L.fond,D.acier,0.1))
g.poly([T[7],T[0],T[1],T[2],T[3],v(T[3]),v(T[4]),v(T[5]),v(T[6]),T[6]],L.vide)
g.fade(T,desMix(L.haut,D.acierHi,0.24),desMix(L.bas,D.acier,0.14),1.2);g.path([T[6],T[7],T[0],T[1]],D.gaine3,0.35)
g.fade(B,L.haut,L.bas,1.15)// Quatre coulées de béton par côté, de valeurs voisines, et leurs joints : la matière, sans jamais faire un motif
for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(!((i===0||i===3)&&(j===0||j===3))){const q=lumHasard(i*5+j*3+2);g.alpha(0.03+0.09*Math.abs(q-0.5));g.rect(X(i/4)+(i?0:3.6),Y(j/4)+(j?0:3.8),F.w/4-(i%3?0:3.6),F.h/4-(j===3?6.4:j?0:3.8),q>0.5?'#c4d6e6':'#000000')}g.alpha(1)
for(const u of[0.25,0.5,0.75]){g.rect(X(u),F.y+3.8,0.45,F.h-10.2,D.joint);g.rect(X(u)+0.45,F.y+3.8,0.2,F.h-10.2,desMix(L.haut,D.acierHi,0.14));g.rect(F.x+3.6,Y(u),F.w-7.2,0.45,D.joint)}for(let i=0;i<9;i++)g.shade(X(0.1+0.8*lumHasard(i)),Y(0.12+0.74*lumHasard(i+30)),F.h*(0.06+0.1*lumHasard(i+60)),'#000000',0.3)
desGrain(c,F)
if(c.cadre)desLieu(c,F,c.lieu||0);else desMarquage(c,F)
;[[0.3,0.27,17,6],[0.71,0.72,20,7.5],[0.25,0.75,12,4.6],[0.77,0.3,11,4]].forEach((q,i)=>{if(L.eau>0.2||i<2)desFlaque(c,X(q[0]),Y(q[1]),q[2],q[3],i*17+3)})
for(const q of c.vides||[])desGrille(c,q[0],q[1])
desAires(c,c.aires||[])
desVoile(c)
g.part();desRampe(c,F,c.points===undefined?1:c.points)
if(c.poses)c.poses()
c.fixe=fixe})}const DES_COINS=[[52,62,1],[268,62,-1],[52,144,1],[268,144,-1],[160,62,1],[160,144,-1]]// Les vides d'une carte : assez loin de tout point et de tout câble. Quatre au plus, pris en croix.
function desVides(s){const l=s.res.pts.map((p)=>[p[0],p[1]])
s.res.fils.forEach((q,f)=>{const F=desLien(s,f);for(const v of[0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9])l.push(desSur(F,v))})
return[0,3,1,2,4,5].map((i)=>(s.res.cadre?[resVersX(s.res.cadre,DES_COINS[i][0]),resVersY(s.res.cadre,DES_COINS[i][1])]:DES_COINS[i])).filter((z)=>l.every((p)=>Math.abs(p[0]-z[0])>22||Math.abs(p[1]-z[1])>15)).slice(0,4)}// ---------- Les points du réseau : l'état devient ce que dchNoeud et dchPelote savent montrer ----------
// Le prochain point à fondre de chacun (§2.9), tel que la règle le choisit. NOTE 2026-12-28 : ce dessin refaisait le choix de son côté, sans les
// mini-pelotes ni la pelote ; il montrait le mauvais point une fois sur trois à deux, une fois sur deux à quatre, et se taisait quand on allait sortir.
// Aux tours, tout ce qu'on tient fond ensemble : rien à désigner.
const desFond=(s,a)=>(s.av||s.tours||s.phase<2?[]:a.players.filter((p)=>!s.pl[p.id].sorti).map((p)=>balProchain(s,p.id)).filter((n)=>n>=0))// L'étiquette d'une pile est toujours au pied de son socle, jamais sur sa tour : au milieu (0), entre les deux câbles qui en partent, elle ne cache
// aucun passage ; son maître se tient à côté (84). En aventure il se tient sous son câble : elle se met à sa gauche (-1), sauf sur la dernière rangée.
// Elle ne lit que la carte : les corps s'écartent d'elle, jamais l'inverse, et elle ne change pas de place en jeu.
function desCote(c,s,n){const[,cy,,rh]=dgeOvale(c,s)
return s.av&&(s.res.pts[n][1]-cy)/rh<0.7?-1:0}const desAngle=(s,n,ref)=>{const z=desCible(s,ref);return z?Math.atan2(z[1]-s.res.pts[n][1],z[0]-s.res.pts[n][0]):undefined}
function desPoint(c,s,a,n,fond){const p=s.pts[n],r=s.res.pts[n],x=r[0],y=r[1],sorte=r[2],libre=p.de===PERSONNE,camp=!s.av&&a.side&&p.de>=0?a.side(p.de):-1
if(sorte===2)return dchNoeud(c,x,y,desQui(a,PERSONNE),{gros:true})
const maison=sorte===0&&(p.de===EQUIPE||(p.de===r[3]&&!p.petit)),plein=libre?NOEUDS[a.opt.noeuds]||NOEUD.pris:Math.max(1,p.max)// Qui lui en a ôté le plus : c'est sa couleur qui entre dans le trou
const ote=p.ote.filter((q)=>s.pas-q[2]<NOEUD.memoire&&!(q[0]>=0&&amis(a,q[0],p.de))),gros=ote.length?ote.reduce((v,q)=>(q[1]>v[1]?q:v)):null
const o={vite:1+s.rythme,part:borne(p.laine/plein,0,1),prise:gros?desQui(a,gros[0]):null,frappe:!!gros&&s.pas-gros[2]<PAS_S*1.5,paquet:!!p.paquet&&libre,tir:p.vise&&!libre?borne(1-p.t/signe(a,NOEUD.vise),0,1):0,max:p.max,pointille:fond.includes(n)?(maison||p.petit?2:1):0,abri:p.abri>0?p.abri/PELOTE.abri:0,camp:camp>=0?D.camps[camp]:'',losange:camp===1}// Avant l'attaque, une pelote ne descend pas sous son sol (regOte) : arrivée là, la bulle dit que les coups ne lui font plus rien.
if(maison&&!s.av&&s.phase===0&&!(p.abri>0)&&p.laine<=Math.ceil((p.max-PELOTE.plus)*PELOTE.garde))o.abri=s.tours?1:borne(1-s.pas/T_AFFRONTER,0,1)
if(o.tir>0){o.vise=desAngle(s,n,p.vise);o.vise2=desAngle(s,n,p.vise2);if(o.vise===undefined)o.tir=0}if(sorte===0&&libre&&!(p.laine>0))return dchReste(c,x,y,desQui(a,r[3]))// Une pelote ne change pas de maître peu à peu comme un nœud : la couleur de l'assaillant y monte de ce qu'il a ôté, jamais de toute la laine qui
// manque. Après le plafond de la fin, elle la recouvrait presque et l'on croyait la pelote déjà prise.
if(gros&&(maison||p.petit))o.entame=borne(p.laine/Math.max(0.1,gros[1]+p.laine),0.45,1)
if(maison||p.petit)return dchPelote(c,x,y,desQui(a,p.de),Object.assign(o,{petit:!!p.petit}))
dchNoeud(c,x,y,desQui(a,p.de),o)
if(p.paquet&&libre)dchPaquet(c,x,y)}// Ce qu'il reste à chaque pelote : un nombre et une barre, au-dessus des troupes, toujours au pied de son socle. NOTE 2026-12-28 : le nombre ne venait
// qu'une fois frappée, et cherchait chaque fois une place libre autour d'elle ; on ne savait ni où le lire, ni que c'était sa vie.
const desChez=(s,n)=>{const p=s.pts[n],r=s.res.pts[n];return p.de!==PERSONNE&&p.laine>0&&(!!p.petit||(r[2]===0&&(p.de===EQUIPE||p.de===r[3])))}// Où elles sont, [x, y, demi-largeur, demi-hauteur] : les pseudos s'en écartent (84). Gardé dans c, une fois par image.
const desEtiquettes=(c,s)=>{if(!c.laines)c.laines=autour(s.pts.length).filter((n)=>desChez(s,n)).map((n)=>{const[x,y,l,h]=dchBord(c,s.res.pts[n][0],s.res.pts[n][1],!!s.pts[n].petit,desCote(c,s,n));return[x+l/2,y+h/2,l/2+1,h/2+1,n]})
return c.laines}
function desNombres(c,s,a){// Celui qu'on renverse se voit de toute la salle dès l'affrontement (PA6, D-619) : sa pile est cerclée d'or. À égalité, personne.
// DEPRECATED 2026-12 : le cercle attendait la dernière phase ; on ne savait qui viser qu'une fois qu'il était trop tard.
const E=desEtiquettes(c,s),l=s.phase<1||s.av?[]:E.map((e)=>s.pts[e[4]].laine).sort((v,w)=>w-v),tete=l.length>1&&l[0]>l[1]?l[0]:Infinity// Dix secondes avant que tout fonde, ce qui dépasse la laine que la fin laissera (regFin) bat en rouge sur la barre ; le repère de 78 dit le nombre.
const vient=!s.av&&!s.tours&&s.phase===1&&s.fin0-s.pas<a.realSeconds(10),folie=PELOTE.folie[a.players.length]// Aux tours, une pelote que la fonte de ce tour emportera bat en rouge pendant le choix : c'est son dernier ordre (le bandeau dit le nombre).
const perd=s.tours?lecPerte(s):0
dchEtiquettes(c,E.map((e)=>{const n=e[4],p=s.pts[n];return{cote:desCote(c,s,n),plafond:vient?folie:0,x:s.res.pts[n][0],y:s.res.pts[n][1],q:desQui(a,p.de),laine:Math.ceil(p.laine),max:p.max,petit:!!p.petit,court:p.laine<=Math.max(4,p.max/6,perd),or:p.laine>=tete}}))}// Ce que la surcharge ôte, dit une fois au moment où elle commence : un « -1 » contre le point qui se vide. Là où rien n'est posé, ou nulle part.
function desPertes(c,s,a,fond){if(a.players.length<3||!(s.tours?gesPrepare(s,a)&&s.pt.tour===s.fin0:s.phase===2&&s.pas-s.fin0<a.realSeconds(8)))return
const g=c.g,k=c.k,dit='-'+(s.tours?PT.fonte[0]:1)
for(const n of s.tours?desEtiquettes(c,s).map((e)=>e[4]):fond){const[x,y]=s.res.pts[n],l=5.4,h=4.4,q=[[14,-9],[-14,-9],[15,2],[-15,2],[0,-24],[21,-14],[-21,-14]].map((z)=>[x+z[0]*k+Math.sign(z[0])*l*0.6,y+z[1]*k]).find((z)=>dgeVide(c,s,a,z[0],z[1],l,h+2))
if(!q)continue
dgeTole(c,q[0],q[1],l,h,D.danger,'bas');g.text(dit,q[0],q[1]-2.9,D.rouge,{size:0.74,align:'center'})}}// Chez lui, un Skin a la couleur de sa base et s'y fondait : une ombre serrée derrière lui, et on le voit d'abord.
function desNiches(c,s,a){for(const m of dgeGens(c,s,a)){const n=m.f.n,q=n>=0?s.res.pts[n]:null
if(!s.av||!q||!m.f.enJeu||s.pts[n].de!==m.p.id||(q[2]!==0&&!s.pts[n].petit))continue
lumTache(c,true,m.X,m.Y-0.36*dgeU(c),dgeU(c)*1.2,D.nuit,0.85)}}// Le courant : une impulsion claire par câble dont les deux bouts sont au même maître. Dernière phase : l'énergie va deux fois plus vite, et on
// la voit courir deux fois plus vite, deux par câble. En un tracé pour douze : une par une, elles coûtaient trente formes au pire moment.
function desCourant(c,s,a){const l=[],vite=s.phase===2&&!s.av,tetes=[]
s.res.fils.forEach((q,f)=>{const id=s.pts[q[0]].de,pont=pontDe(s,f)
if(id===PERSONNE||id===MITE||id!==s.pts[q[1]].de||(pont&&pont.etat===2))return
const F=desLien(s,f)
for(const d of vite?[0,0.5]:[0]){const v=(c.t*(vite?0.7:0.35)+f*0.37+d)%1,A=desSur(F,v),B=desSur(F,Math.max(0,v-9*c.k/F.l)),e=0.75*c.k
l.push([[A[0]-A[3]*e,A[1]+A[2]*e],[B[0],B[1]],[A[0]+A[3]*e,A[1]-A[2]*e]]);tetes.push([A[0],A[1],id])}})
for(let i=0;i<l.length;i+=12)c.g.poly(desUn(l.slice(i,i+12)),'#ffffff')
if(!c.leger)for(const q of tetes.slice(0,8))lumLueur(c,q[0],q[1],6.5*c.k,lumTeinte(c,desQui(a,q[2])).lu,0.8)}// Les trois objets que les caisses donneront, sur le bord de la dalle, jusqu'à la première. NOTE 2026-12-28 : c'était un grand panneau au milieu dès
// la première image ; l'annonce « AUX NŒUDS » s'écrivait dessus et il cachait les nœuds à prendre. Même ruban, même place que les vagues de l'aventure.
// Où il se pose, [gauche, milieu en hauteur, milieu en largeur, demi-largeur], ou null : un câble qui passe dessous ne se garde pas avec la dalle.
function desJourOu(c,s,a){if(s.av||s.phase||s.boites.length||s.pas>=BOITE.premiere||!s.jour.length||a.opt.objets==='aucune')return null
const n=s.jour.length,x0=c.F.cx-(n*13.4+14)/2,y=c.F.y+c.F.h-6.8// À huit, une base est posée juste là : c'est ce qu'il lui reste qui compte, et chaque caisse montrera son objet en arrivant.
if(desEtiquettes(c,s).some((q)=>Math.abs(q[0]-c.F.cx)<n*6.7+12+q[2]&&q[1]+q[3]>y-8))return null
return[x0,y,c.F.cx,n*6.7+20]}function desJour(c,s,ou){if(!ou)return
const g=c.g,n=s.jour.length,x0=ou[0],y=ou[1]
lumPlaque(c,x0-5,y-6.8,n*13.4+24,13.6,D.violet,'haut');picForme(g,'boite',x0+4,y,5.4)
s.jour.forEach((cle,i)=>{const x=x0+20+i*13.4;dchVoile(c,x,y,5.8);dchObjet({g},x,y,5.2,cle)})}// ---------- L'ordre des couches (§10) ----------
function desTout(g,s,a){const c=desContexte(g,s,a),fond=desFond(s,a),P=s.res.pts// La rampe s'éteint pendant la dernière phase : quand il n'en reste rien, plus rien ne tient (§2.9)
c.points=s.av||s.phase<2?1:borne(1-(s.tours?(s.pt.tour-s.fin0)/PT.fonte.length:(s.pas-s.fin0)/FONTE.fin),0,1)
c.cadre=!!s.av;c.lieu=s.av?desChapitre(s):0;c.vides=desVides(s)
c.aires=P.filter((p)=>p[2]!==1).map((p)=>[p[0],p[1],p[2]===2])
const tous=s.res.fils.map((q,f)=>[desLien(s,f),desMailles(s,a,f),f]),jour=desJourOu(c,s,a),calme=tous.map((z)=>desCalme(s,z[2])&&!(jour&&desTige(z[0],0,1,12).some((p)=>Math.abs(p[0]-jour[2])<jour[3]&&p[1]>jour[1]-12)))
c.poses=()=>desFilsCalmes(c,s,a,tous.filter((z)=>calme[z[2]]),s.ponts.filter((w)=>calme[w.f]))
desTambour(c)
desJour(c,s,jour)
if(s.av)dmiLieu(c,s,a,false)// Ce qui ne bouge guère compte comme fixe : ses lumières ne prennent rien aux soixante de la mêlée (79)
c.fixe=true;desFils(c,s,a,tous.filter((z)=>!calme[z[2]]));desPonts(c,s,a,s.ponts.filter((w)=>!calme[w.f]));c.fixe=false
desCourant(c,s,a)
c.fixe=true
for(const maison of[false,true])autour(P.length).filter((n)=>(P[n][2]===0)===maison&&!(s.av&&s.av.accrocs.some((w)=>w.n===n))).sort((n,m)=>P[n][1]-P[m][1]).forEach((n)=>desPoint(c,s,a,n,fond))
for(const b of s.boites)dchBoite(c,P[b.n][0],P[b.n][1],{obj:b.obj,coups:b.coups.reduce((v,q)=>v+q[1],0),par:b.coups.flatMap((q)=>autour(q[1]).map(()=>desQui(a,q[0]).color)),attend:b.t>0?borne(b.t/BOITE.annonce,0,1):0})
c.fixe=false
if(s.av)for(const w of s.av.accrocs)dmiAccroc(c,P[w.n][0],P[w.n][1],{bouche:w.bouche,pv:w.pv,attend:s.av.file.length})
for(const p of a.players)if(s.pl[p.id].enJeu)dgeBati(c,s,a,p)
if(s.av){for(const m of s.mi.slice().sort((v,w)=>resXY(s,v.f,v.u)[1]-resXY(s,w.f,w.u)[1])){const[x,y]=resLieu(s,m);(MITES[m.g]&&MITES[m.g].boss?dmiBoss:dmiMite)(c,x,y,m.g,{sens:m.sens,part:m.pv[0]/m.max,leve:m.leve,etat:m.etat,t:m.t})}dmiVague(c,s,a)}dgeRang(c,s,a)
if(s.av)dmiDevant(c)// La pince descend sur le milieu du pont : c'est là que tout va céder
for(const w of s.ponts)if(w.etat===1){const m=desSur(desLien(s,w.f),0.5),v=borne(w.t/signe(a,PONT.annonce),0,1),z=Math.atan2(m[3],m[2])+Math.PI/2,bas=Math.sin(z)<0?z+Math.PI:z
dchCiseaux(c,m[0]-Math.cos(bas)*(9+5*v)*c.k,m[1]-Math.sin(bas)*(9+5*v)*c.k,bas,0.12+0.42*v)}dgeTirs(c,s,a)// Aux tours, tout ce qui se pose pendant le choix passe SOUS les corps : cartes et patrons les cachaient des secondes entières. Et sous les
// nombres : la flèche d'une carte partie de sa pelote en cachait la laine.
if(s.tours)dtoTout(c,s,a)// Ce qui vole en morceaux passe derrière les nombres et les corps : les plaques d'une machine cachaient la charge de la pile qu'elle défendait.
const debris=(e)=>!!DGE_DEBRIS[DGE_FX_DIT[e.g]||e.g]
for(const e of s.fx)if(debris(e))dgeEffet(c,s,a,e)
if(!s.av)desNombres(c,s,a)
desNiches(c,s,a)
for(const p of a.players)dgeFanion(c,s,a,p)
a.players.filter((p)=>!s.pl[p.id].sorti).map((p)=>[resLieu(s,s.pl[p.id])[1],p]).sort((v,w)=>v[0]-w[0]).forEach((v)=>dgePerso(c,s,a,v[1]))
if(!s.av)desPertes(c,s,a,fond)
for(const e of s.fx)if(!debris(e))dgeEffet(c,s,a,e)
if(s.av)dmiLieu(c,s,a,true)
dgeDessus(c,s,a)// En aventure, toute l'équipe se serre autour de la même pile, et sa charge est ce qui fait perdre : elle passe devant tout le monde, et devant le
// trait qui relie un pseudo à son corps.
if(s.av)desNombres(c,s,a)
if(s.av&&!(s.scene>0))dmiSuite(c,s,a)
desGagne(c,s,a)}// La partie jouée (V31) : le poste s'éteint, il ne reste que le gagnant sur un socle à huit pans, dans son faisceau, un arc à sa couleur tendu
// entre deux isolateurs au-dessus de sa tête. Le noyau écrit le titre en haut et la cause en bas : la scène tient entre les deux.
function desGagne(c,s,a){const g=c.g,l=a.winners(),n=l.length
if(!(s.scene>0)||!n)return// Le noir d'abord, plein en 0,15 s, le socle ensuite : ensemble, le gagnant se voyait deux fois, sur son câble et sur son socle.
const t=a.motion===0?9:1.3-s.scene/a.realSeconds(1),nuit=borne(t/0.15,0,1),v=borne((t-0.12)/0.3,0,1),rangs=n>4?2:1,par=Math.ceil(n/rangs),u=Math.min(rangs>1?29:[0,47,45,41,34][n],(c.F.w-12)/par/1.8)*(0.6+0.4*v),pas=Math.min(u*(rangs>1?2.3:1.9),(c.F.w-12)/par)
c.fixe=true                                                        // tout le reste est sous le voile : ses lumières ne se comptent plus
g.alpha(0.95*nuit);g.rect(0,0,320,180,D.nuit);g.alpha(1)
if(v<=0)return
l.forEach((p,i)=>{// NOTE 2026-12-28 : à cinq gagnants et plus (toute l'équipe en aventure), une seule rangée faisait se couvrir les socles.
const r=Math.floor(i/par),la=r?n-par:par,x=c.F.cx+(i-r*par-(la-1)/2)*pas,y=c.F.cy-1+(rangs>1?(r?27:-31):0),T=lumTeinte(c,{color:p.color,colorB:p.colorB}),e=u/30,sol=u*0.52,haut=c.F.y-1,w=u*0.76
g.push();g.translate(x,y)// Le faisceau tombe du haut du terrain, il s'ouvre jusqu'au socle ; la dalle mouillée le renvoie
if(rangs<2)for(const[z,k]of[[1.5,0.16],[1,0.22]]){g.alpha(k*v);g.fade([[-u*0.22*z,haut-y],[u*0.22*z,haut-y],...autour(9).map((j)=>{const b=j/8*Math.PI;return[Math.cos(b)*w*z,sol+2*e+Math.sin(b)*w*z*0.36]})],T.lu,T.lo,1.57);g.alpha(1)}// Seul en piste, deux de ses machines montent la garde, dans l'ombre, de part et d'autre
if(n===1)for(const d of[-1,1]){g.push();g.translate(d*w*1.75,sol+9*e);lumFlaque(c,0,0,u*0.75,T.c,0.5*v);dgeTroupe({...c,k:1,fixe:true,leger:false},0,0,desQui(a,p.id),d<0?'ourson':'herisson',{sens:d,k:2.2*(0.8+0.2*v),marche:false});g.pop();g.shade(d*w*1.95,sol,u*0.7,D.nuit,0.5*v)}lumLueur(c,0,-u*0.1,u*0.95,T.c,0.42*v);lumFlaque(c,0,sol+2*e,u*1.1,T.c,0.75*v)
lumSocle(c,0,sol+1.5*e,w,w*0.4,5*e);lumSocle(c,0,sol-1.5*e,w*0.86,w*0.33,3*e,T.c)
for(const d of[-1,1]){const X=d*w*0.84
g.fadeRect(X-u*0.085,sol-u*0.2,u*0.17,u*0.22,D.acierHi,D.acierLo,0.2,0.6);lumIsolateur(c,X,sol-u*0.18,u*0.66,u*0.08,9,T);g.fadeRect(X-u*0.05,sol-u*0.94,u*0.1,u*0.11,D.cuivreHi,D.cuivreLo,0.2,0.4);g.circle(X,sol-u*0.96,u*0.05,T.coeur)}lumOmbre(c,0,sol-1.5*e,u*0.3,u*0.3,0.9)
g.pop()
g.skin(p,x,y,u,{pose:'joie',seed:p.id*1.7,robot:false})// La même lumière que sur la dalle : le côté droit dans l'ombre, l'épaule gauche prise par le faisceau
lumTache(c,true,x+u*0.42,y+u*0.22,u*0.5,D.nuit,0.5*v);lumLueur(c,x-u*0.3,y-u*0.35,u*0.45,'#ffffff',0.2*v)// L'arc passe au-dessus des oreilles, jamais devant le visage : il monte au milieu
const cime=y+sol-u*0.96,z=Math.floor(c.t*8)+i*5,m=[x,cime-u*0.24]
lumArc(c,x-w*0.84,cime,m[0],m[1],T.lu,z,0.9*e,3);lumArc(c,m[0],m[1],x+w*0.84,cime,T.lu,z+2,0.9*e,3)
lumLueur(c,m[0],m[1]+u*0.05,u*0.5,T.lu,0.55*v)
lumPlaque(c,x-u*0.45,y+u*0.8,u*0.9,11,T.c,'haut');g.tag(p,x,y+u*0.8+5.5)})}// ---------- 82 : les choses posées sur la dalle (préfixe dch) ----------
// Un poste électrique : des piles, des transformateurs, des sectionneurs, une caisse blindée. Éteint, tout est gris ; ce qui a un maître s'allume
// à sa couleur. On lit d'abord la lumière, la forme ensuite, le nombre enfin. Matière, ombre et lumière : 79, qui tient aussi la palette.
//
// Rien ici ne lit `s`. Tout se pose autour d'un pied (x, y), à l'échelle c.k. Ce que lit chaque dessin dans `o` (tout est facultatif) :
//   dchNoeud  : part  charge restante, 0 à 1 ; prise couleur (un `q`) de qui lui en a ôté le plus, ou null : elle monte du bas de l'écran.
//               frappe : on vient de le toucher. paquet : un colis y est posé, dchPaquet le dessine par-dessus.
//               vise  angle de son tir, en radians ; tir : 0 à 1, la décharge s'étire à mesure.
//               pointille : 1 le prochain à se vider, 2 c'est la pile elle-même. gros, ou bouton : le point central, à personne et imprenable. abri : 0 à 1, protégé.
//               vite : 1, puis 2 et 3 quand la surcharge accélère, son cerne tourne d'autant.
//               camp  couleur de l'équipe, '' sinon ; losange : c'est la seconde, dont le signe est un losange (P12).
//   dchPelote : les mêmes, et vise2 ; max : charge au plus ; entame : ce que l'assaillant lui a laissé, 0 à 1 ; petit : la mini-pile d'une pile perdue ; cote : de quel côté du pied va son étiquette (dchBord) ; nombre : la pose aussi.
//   dchEtiquette : laine (sa charge), max, petit, cote, court (elle bat), or (la plus riche), plafond (ce qui dépasse va partir).
//   dchPont   : etat 0 fermé, 1 annoncé, 2 ouvert, 3 solide ; passe : une machine est dessus, la plaque s'efface ; t : part du temps qui reste, 1 à 0 ; clignote : dernière seconde ; reste : secondes (ou tours) écrites ;
//               a, b : le `q` qui tient le câble du côté A et du côté B, ou null. F = { A, B, C }, C tirant la courbe (comme `res.fils`).
//               Ouvert, il peint seul la moitié centrale : 80 n'y pose plus rien.
//   dchBoite  : obj clé d'objet ; coups : 0 à 3 reçus, par : la couleur de qui a donné chacun ; attend : 1 à 0 avant qu'elle soit posée ; ouvre : 0 à 1.
const DCH_TOUR=Math.PI*2// Ce que le module 87 prend ici pour ses images. Ce qui se gagne n'est jamais rouge (SPEC F31, D-177) : violet, la caisse ; or, le colis.
const DCH={coffre:LUM_VIOLET.c,coffre2:LUM_VIOLET.lo,ruban:D.or}
const DCH_CORAIL={c:'#ff5a3a',hi:'#ff9a7a',mi:'#a8331c'}// Plusieurs morceaux en un seul tracé : on va de l'un à l'autre et l'on revient par le même chemin, ce pont ne couvre rien. 64 points au plus.
function dchUn(parts){const pts=[]
for(const p of parts){for(const z of p)pts.push(z);pts.push(p[0])}for(let i=parts.length-2;i>0;i--)pts.push(parts[i][0])
return pts}const dchRond=(x,y,r,n=12)=>Array.from({length:n},(z,i)=>[x+Math.cos(i/n*DCH_TOUR)*r,y+Math.sin(i/n*DCH_TOUR)*r])
const dchBande=(a,b,e)=>{const x=b[0]-a[0],y=b[1]-a[1],d=Math.sqrt(x*x+y*y)||1,nx=-y/d*e,ny=x/d*e
return[[a[0]+nx,a[1]+ny],[b[0]+nx,b[1]+ny],[b[0]-nx,b[1]-ny],[a[0]-nx,a[1]-ny]]}// Un tube debout, de hy (son bord du haut) à by : ses deux bords sont des demi-ellipses, il a donc un volume sans autre trait.
const dchTube=(x,hy,by,rx,ry)=>{const l=(y,de,a)=>autour(9).map((i)=>{const t=de+(a-de)*i/8;return[x+Math.cos(t)*rx,y+Math.sin(t)*ry]})
return[...l(hy,Math.PI,DCH_TOUR),...l(by,0,Math.PI)]}// Dix tirets peints au sol, vus de biais comme tout ce qui y est posé.
const dchTirets=(x,y,r,e,tourne=0)=>dchUn(autour(10).map((i)=>{const a=(i+tourne)/10*DCH_TOUR,b=a+0.058*DCH_TOUR,P=(t,q)=>[x+Math.cos(t)*q,y+Math.sin(t)*q*0.62]
return[P(a,r+e),P(b,r+e),P(b,r-e),P(a,r-e)]}))// NOTE 2026-12-29 (D-618) : piles et nœuds (dchK) aux trois quarts de leur taille, pour que la dalle se voie entre eux ; ce qui tient au câble ou
// au point central (dchKo : pont, plaque, pince, caisse) n'a perdu que 15 %, son câble n'ayant pas maigri. Une illustration (sans terrain, c.F) garde
// la taille qu'elle demande.
const dchK=(c)=>c.k*(c.F?0.75:1),dchKo=(c)=>c.k*(c.F?0.85:1)// ---------- Ce qui se peint autour d'une chose ----------
// Au sol, avant elle. r : sa demi-largeur. Équipe : un anneau ou un losange, jamais la seule couleur. Prochain à se vider : un chenillard ambre ;
// c'est la pile elle-même, et après elle on sort : rouge, plus épais, dans sa lumière.
function dchSol(c,x,y,r,o){const g=c.g,k=dchK(c)
if(o.camp){const R=Math.min(r+2.4*k,22),P=o.losange?[[x,y-R*0.84],[x+R*1.22,y],[x,y+R*0.84],[x-R*1.22,y]]:dchRond(0,0,1,28).map((q)=>[x+q[0]*R,y+q[1]*R*0.64])
g.path(P,o.camp,1.2*k,true)}if(!o.pointille)return
const fort=o.pointille===2,R=r+(o.camp?5.4:2.6)*k,pas=Math.floor(c.t*(fort?7:5)*(o.vite||1))/9
if(fort)lumFlaque(c,x,y,R*1.5,D.danger,0.8)
g.poly(dchTirets(x,y,R,(fort?1.25:0.8)*k,pas),fort?D.danger:D.ambre)}// L'abri : un champ de force posé au sol, clair du côté du projecteur. Le trait vif, à son pied, dit le temps qu'il lui reste.
// h : sa hauteur, en part de r ; au-dessus d'une pile il monte plus haut, sans jamais passer sous le bandeau.
function dchAbri(c,x,y,r,part,T,h=1.16){const g=c.g,k=dchK(c),H=c.F?borne((y-c.F.y-1)/r,0.8,h):h,haut=(q)=>autour(17).map((i)=>{const t=Math.PI+i/16*Math.PI;return[x+Math.cos(t)*r*q,y+Math.sin(t)*r*H*q]}),pied=(de,a)=>autour(17).map((i)=>{const t=de+(a-de)*i/16;return[x+Math.cos(t)*r,y+Math.sin(t)*r*0.62]})
g.alpha(0.2);g.fade([...haut(1),...pied(0,Math.PI)],T.coeur,T.c,1.1);g.alpha(0.7);g.path(haut(1),T.lu,0.5*k);g.alpha(0.75);g.path(haut(0.9).slice(3,8),T.coeur,0.9*k)
g.alpha(0.4);g.path(pied(0,DCH_TOUR),T.lu,0.5*k);g.alpha(1);g.path(pied(Math.PI/2,Math.PI/2+DCH_TOUR*borne(part,0.03,1)),'#ffffff',1.1*k)}// Il va tirer : la charge monte à ses bornes, puis s'étire vers sa proie jusqu'au coup. (x, y) : d'où elle part.
function dchDecharge(c,x,y,angle,tir,T){const g=c.g,k=dchK(c),l=(7+13*tir)*k,X=x+Math.cos(angle)*l,Y=y+Math.sin(angle)*l
lumLueur(c,x,y,(5+6*tir)*k,T.lu,0.9);lumFaisceau(c,x,y,angle,l*1.3,T.lu,0.8,0.3)
g.blade(x,y,X,Y,T.lu,1.9*k,0.5*k);g.blade(x,y,X,Y,'#ffffff',0.9*k,0.3*k)
lumLueur(c,X,Y,3.4*k*(0.5+tir),T.coeur,1)}// ---------- Nœuds : un transformateur sur son socle, trois isolateurs ----------
// NOTE 2026-12-29 (D-615) : c'était un nœud de laine, la tête de son maître dedans. Libre : éteint, un plus gris à l'écran. Pris : l'écran, le
// filet du socle et les bornes s'allument à sa couleur, avec la marque de sa place. Attaqué : l'écran se remplit par le bas à la couleur de
// l'assaillant ; plein, il change de maître.
const DCH_BORNES=[-3.6,0.4,4.4]
function dchNoeud(c,x,y,q,o={}){const g=c.g,k=dchK(c)
if(o.gros||o.bouton)return dchCentre(c,x,y)
const libre=q.id===PERSONNE,T=lumTeinte(c,libre?D.acier:q),part=borne(o.part===undefined?1:o.part,0,1),P=o.prise&&part<1?lumTeinte(c,o.prise):null
lumOmbre(c,x,y+1*k,8.4*k,10*k)
if(!libre){lumFlaque(c,x,y+1*k,20*k,T.lu,0.62);if(!c.leger)lumReflet(c,x,y+5*k,13*k,T.lu)}dchSol(c,x,y+0.8*k,9.6*k,o)
g.push();g.translate(x,y);g.scale(k)
lumSocle(c,0,0.5,9.6,5.8,2.2,'',libre?'#566472':desMix('#3f4b57',T.lu,0.34))
if(!libre)g.path(lumOct(0,0.5,8.3,4.9),T.lu,1.15,true)// Des radiateurs de côté : ils cassent la boîte et lui donnent la largeur d'un transformateur
for(const s of c.leger?[-1]:[-1,1])g.fade(dchUn([0,1].map((i)=>desBoite(s*(6.7+i*1.5)-0.55,-5.4+i*0.7,1.1,6.2-i*1.4))),D.acierHi,D.acierLo,1.4)
lumBoite(c,-0.6,2,11,8.2,4,LUM_ACIER)
if(!c.leger)lumLisere(c,[[-6.1,1.6],[-6.1,-6.2],[4.9,-6.2]])// L'écran : à qui, et où en est l'assaut
g.fadeRect(-5.2,-5.4,9.2,6.4,libre?'#3d4955':T.lo,libre?'#232c36':T.no,1.5,0.4)
if(P){const h=6.4*Math.max(0.14,1-part);g.fadeRect(-5.2,1-h,9.2,h,P.c,P.mi,1.5,0.4);g.rect(-5.2,1-h,9.2,0.55,P.coeur)}if(libre){if(!o.paquet)g.poly([[-0.95,-4.3],[-0.25,-4.3],[-0.25,-2.55],[1.5,-2.55],[1.5,-1.85],[-0.25,-1.85],[-0.25,-0.1],[-0.95,-0.1],[-0.95,-1.85],[-2.7,-1.85],[-2.7,-2.55],[-0.95,-2.55]],P?'#ffffff':'#b6c5d2')}else lumMarque(c,q.id,-0.6,-2.2,2.15,P?T.coeur:T.lu)
const bornes=DCH_BORNES.map((v,i)=>lumNervures(v,-7.4-(i===1?0.4:0),5.4,1.5,3))
if(c.leger)lumIsolants(c,bornes,libre?LUM_ACIER:T);else for(const v of bornes)lumIsolants(c,[v],libre?LUM_ACIER:T)
g.poly(dchUn(DCH_BORNES.map((v,i)=>dchRond(v,-13.2-(i===1?0.4:0),0.95,9))),libre?D.cuivre:T.coeur)
if(!libre){lumLueur(c,0.4,-13,9.5,T.lu,0.85);lumArc(c,DCH_BORNES[0],-13.4,DCH_BORNES[1],-13.8,T.lu,Math.max(0,q.id)+3,0.7,1.5)}if(o.frappe&&P){const z=Math.floor(c.t*8);lumLueur(c,-0.6,-2,13,P.lu,0.75);lumArc(c,-8,1,5,-8,P.lu,z,0.9,3);lumArc(c,7.4,1.5,-2,-9,P.lu,z+5,0.9,3)}g.pop()
if(!libre&&o.vise!==undefined&&o.tir>0)dchDecharge(c,x+0.4*k,y-13.4*k,o.vise,o.tir,T)
if(o.abri>0)dchAbri(c,x,y+1*k,13*k,o.abri,T)}// Le point central : une plateforme nue. Ni écran, ni borne, ni plus : rien à y prendre ; c'est là que la caisse se pose.
function dchCentre(c,x,y){const g=c.g,k=dchKo(c)
lumOmbre(c,x,y+1*k,10*k,4*k)
g.push();g.translate(x,y);g.scale(k)
lumSocle(c,0,0.2,11,6.6,2.6,'','#5a6875','#222b35')
g.path(lumOct(0,0.2,9,5.2),D.ambre,0.6,true)
g.fade(lumOct(0,0.2,7,4),'#1a222b','#3a4653',1.1);g.poly(dchUn([-3.4,-1.7,0,1.7,3.4].map((v)=>desBoite(v-0.35,-1.6,0.7,3.6))),'#10161d')
g.pop()}// ---------- Piles : la maison de chacun ; sa lumière est sa vie ----------
// Une cuve à deux gradins, une couronne de bobines, et la tour : un tube de lumière sous verre, étroit, que quatre mâchoires serrent jusqu'à une
// culasse à trois bornes. Elle se vide : la colonne descend, les bobines s'éteignent une à une, la lumière au sol se retire.
// NOTE 2026-12-29 : trapue, avec son étiquette posée sur la tête, ce n'était plus qu'un pot derrière un panneau. C'est la plus haute chose de la
// dalle : rien ne se pose sur sa tour. Celles du haut se plantent un peu plus bas que leur point, pour ne pas passer sous le bandeau.
const DCH_CIME=27.4// Huit bobines de cuivre. sens 1 : celles de derrière, -1 : celles de devant. Allumées : ce qu'il reste, compté de gauche à droite.
function dchBobines(c,sens,part,T){const g=c.g,n=c.leger?3:sens>0?4:5
for(let i=0;i<n;i++){const a=Math.PI*(sens>0?1.12+0.76*i/(n-1):0.08+0.84*(1-i/(n-1))),x=Math.cos(a)*9.6,y=-0.2+Math.sin(a)*5.2,vive=(i+0.4)/n<part
g.fadeRect(x-1.45,y-4.2,2.9,4.7,vive?D.cuivreHi:'#5d4334',vive?'#6a3318':'#1d1410',1.2,0.8)
if(vive&&!c.leger)g.rect(x-1.45,y-2.9,2.9,0.6,T.lu)}}// La colonne de charge entre les cotes ho et by, de demi-largeur r. pris : la couleur de qui l'a entamée, au-dessus de ce qui reste.
function dchColonne(c,ho,by,r,part,T,pris,entame){const g=c.g,H=by-ho,h=H*part,n=by-h
g.fade(dchTube(0,ho,by,r,r*0.34),'#4a5a69','#1a232d',0.2)
if(pris&&entame<1){const p=Math.min(H,h+Math.max(H*0.1,h*(1-entame)/entame));g.alpha(0.8);g.fade(dchTube(0,by-p,by,r*0.86,r*0.29),pris.lu,pris.mi,1.57);g.alpha(1);g.ellipse(0,by-p,r*0.86,r*0.29,pris.hi)}if(part>0){g.fade(dchTube(0,n,by,r*0.86,r*0.29),T.lu,T.mi,1.57)
g.fade(dchTube(-r*0.06,n,by-0.6,r*0.36,r*0.13),desMix(T.coeur,'#ffffff',0.7),T.coeur,1.57)
g.ellipse(0,n,r*0.86,r*0.29,T.coeur)}// Trois graduations : de loin, on compte des quarts avant de lire le nombre
if(!c.leger){g.alpha(0.45);g.path([[-r,by-H*0.25],[-r*0.45,by-H*0.25+r*0.2]],D.nuit,0.5);g.path([[-r,by-H*0.5],[-r*0.45,by-H*0.5+r*0.2]],D.nuit,0.5);g.path([[-r,by-H*0.75],[-r*0.45,by-H*0.75+r*0.2]],D.nuit,0.5);g.alpha(1)}g.alpha(0.6);g.blade(-r*0.74,ho+H*0.06,-r*0.74,by-H*0.1,'#ffffff',0.7,0.2);g.alpha(1)}// Où elle se pose : sur son point, plus bas quand sa cime passerait sous le bandeau. Jamais au point de quitter ses câbles.
function dchAssise(c,y,petit){return c.F?borne(c.F.y+1.6+(petit?17:DCH_CIME)*dchK(c),y+0.6*dchK(c),y+9*dchK(c)):y+0.6*dchK(c)}function dchPelote(c,x,y,q,o={}){const g=c.g,k=dchK(c),part=borne(o.part===undefined?1:o.part,0,1),T=lumTeinte(c,q),P=o.prise?lumTeinte(c,o.prise):null,entame=o.entame===undefined?1:borne(o.entame,0.1,1)
const z=o.petit?1:0.88+0.12*part,Y=dchAssise(c,y,o.petit),r=(o.petit?10:15)*k*z
lumOmbre(c,x,Y+2*k,13*k*z,(o.petit?12:22)*k,0.95)
lumFlaque(c,x,Y+3*k,(o.petit?18:23+15*part)*k,T.lu,0.4+0.35*part)
if(!c.leger)lumReflet(c,x,Y+9*k,(12+10*part)*k,T.lu,0.4)
dchSol(c,x,Y+3*k,r,o)
g.push();g.translate(x,Y);g.scale(k*z)
if(o.petit)dchSecours(c,T,part,P,entame);else dchCuve(c,T,part,P,entame)// Presque vide : la coque se fend, une fumée monte. On le voit sans lire le nombre
if(part<0.3){lumFumee(c,3,o.petit?-12:-19,7,0.25,40,0.6);g.path(o.petit?lumEclair(-5,-4,2,1.6,1.2,5,5):lumEclair(-4,-17,4.6,-2,1.9,5,6),D.ambre,0.45);lumLueur(c,-1,o.petit?-1:-9,6,D.ambre,0.45)}if(o.frappe&&P){const v=Math.floor(c.t*8);lumLueur(c,0,o.petit?-5:-9,o.petit?13:17,P.lu,0.5);lumArc(c,-10,2,5,o.petit?-13:-19,P.lu,v,1.1,4);lumArc(c,11,3,-4,o.petit?-9:-13,P.lu,v+5,1.1,4)}g.pop()
if(o.tir>0)for(const v of[o.vise,o.vise2])if(v!==undefined)dchDecharge(c,x,Y-(o.petit?12:14)*k,v,o.tir,T)
if(o.abri>0)dchAbri(c,x,Y+3*k,(o.petit?13.5:18.4)*k,o.abri,T,o.petit?1.3:1.72)
if(o.nombre)dchEtiquette(c,x,y,q,{laine:Math.ceil(part*(o.max||50)),max:o.max||50,petit:o.petit,cote:o.cote})}function dchCuve(c,T,part,P,entame){const g=c.g,bornes=[-2.7,0,2.7]
lumSocle(c,0,3,15,8.8,3.6,'','#566472')
g.path(lumOct(0,3,13.4,7.7),T.lu,1.2,true)
lumSocle(c,0,0.2,11.4,6.6,2.6,'',desMix('#5b6874',T.lu,0.24),'#1f2831')
dchBobines(c,1,part,T)// Les mâchoires de derrière montent jusqu'à la culasse : la tour s'affine du pied à la tête
g.fade(dchUn([-1,1].map((s)=>[[s*5.6,-3],[s*7.6,-4],[s*6.8,-13],[s*4.6,-21],[s*3.4,-20.4],[s*5,-12.6]])),'#93a4b4','#28323c',0.4)
dchColonne(c,-20.2,-1.6,3.9,part,T,P,entame)
if(part>0)lumLueur(c,0,-1.6-18.6*part*0.55,10+9*part,T.lu,0.45+0.35*part)// La culasse : une bande au maître, trois bornes qui s'éteignent avec elle
lumSocle(c,0,-21.2,5.6,2.3,1.9,'','#9fb0bf','#3a4652')
g.path([[-5,-19.3],[-2.2,-18.1],[2.2,-18.1],[5,-19.3]],T.lu,0.8)
for(const v of bornes)lumIsolateur(c,v,-21.2+(v?0:0.6),4.4,1.15,2,T)
g.poly(dchUn(bornes.map((v)=>dchRond(v,-26.2+(v?0:0.6),0.95,8))),part>0?T.coeur:D.cuivre)
dchBobines(c,-1,part,T)
g.fade([[-9.4,2],[-11.8,0.8],[-10.8,-8],[-6.6,-18.4],[-4.8,-17.6],[-8.4,-7.6]],'#c4d1dc','#36424e',0.6)
g.fade([[9.4,2],[11.8,0.8],[10.8,-8],[6.6,-18.4],[4.8,-17.6],[8.4,-7.6]],'#8495a4','#222b35',0.6)
if(!c.leger)lumLisere(c,[[-11.8,0.8],[-10.8,-8],[-6.6,-18.4]])}// La mini-pile : un groupe de secours. Un seul gradin, une boîte d'acier, la même colonne en petit : on voit que la grande n'est plus là.
function dchSecours(c,T,part,P,entame){const g=c.g
lumSocle(c,0,1.4,10,5.9,2.2,'','#4d5a67')
g.path(lumOct(0,1.4,8.7,5),T.lu,1.1,true)
lumBoite(c,-1,2,12.4,6,4.6,LUM_ACIER)
for(let i=0;i<3;i++)g.rect(-6+i*3.6,-2.7,2.6,3,'#2b3640',0.3)
dchColonne(c,-13,-5.2,3.4,part,T,P,entame)
if(part>0)lumLueur(c,0,-6.5-5*part,8+4*part,T.lu,0.75)
lumSocle(c,0,-13.6,4.4,1.8,1.2,'','#8b9cab','#2b3642')}// Une pile perdue : la cuve ouverte, froide, une dernière braise. Le filet éteint dit encore qui habitait là.
function dchReste(c,x,y,q){const g=c.g,k=dchK(c),T=lumTeinte(c,q)
lumOmbre(c,x,y+2*k,13*k,5*k)
g.push();g.translate(x,y);g.scale(k*0.88)
lumSocle(c,0,3,15,8.8,3.4,'','#38434e','#12181f');g.path(lumOct(0,3,13.4,7.7),desMix(T.c,D.nuit,0.55),0.9,true)
g.fade([[-9.4,2],[-10.6,-4.6],[-7,-2.6],[-4.6,-7.4],[-1.6,-2],[2.6,-3],[5.4,-8],[7,-2.4],[10.4,-4],[9.4,2],[4,5.4],[-4,5.4]],'#53606d','#0c1116',1.2)
g.ellipse(0,1.2,6.2,2.7,'#050709');lumLueur(c,0,1,9,D.ambre,0.45)
g.blade(-7.4,-2,-11.4,-10,'#8a99a7',1.6,0.3);g.blade(6.4,-2,12,-7,'#56636f',1.5,0.3)
g.pop()
if(!c.leger)lumFumee(c,x+1*k,y-4*k,9*k,0.15,9,0.5)}// ---------- L'étiquette d'une pile : le nombre, et la barre dessous ----------
// Au pied du socle, à la même hauteur quelle que soit sa charge : l'œil sait où la chercher, et la tour reste entière au-dessus. cote : 0, au
// milieu ; -1 ou 1, sur le pan de gauche ou de droite, quand son maître se tient juste devant. court : il en reste peu, elle rougit et bat.
// or : la plus riche de la dernière phase, celle qui tiendra le plus longtemps.
const dchBord=(c,x,y,petit,cote)=>{const w=petit?16:20,X=x-w/2+(cote||0)*(petit?11:13.4)*dchK(c),Y=dchAssise(c,y,petit)+(petit?4:cote?4.4:6)*dchK(c)
return[c.F?borne(X,c.F.x+3,c.F.x+c.F.w-3-w):X,Y,w,11.6]}// Un voile à la couleur du maître, sans bord : le nombre s'y lit, et la chose dessous se devine encore. Toutes d'un coup : les creux des barres ne
// font qu'un tracé, sinon huit étiquettes coûtent cinquante formes à chaque image.
function dchEtiquettes(c,L){const g=c.g,bat=(o)=>o.court&&Math.sin(c.t*9)>0,B=L.map((o)=>({...o,b:dchBord(c,o.x,o.y,o.petit,o.cote),T:lumTeinte(c,o.q)}))// Un voile à la couleur de sa place, jamais une plaque pleine : posée devant la pile, elle faisait un cadre noir de plus (D-616).
g.alpha(0.54);for(const o of B)g.rect(o.b[0],o.b[1],o.b[2],o.b[3],bat(o)?'#8a2618':desMix('#0e151d',o.T.lu,0.2),1.2);g.alpha(0.5)
for(let i=0;i<B.length;i+=8)g.poly(dchUn(B.slice(i,i+8).map(({b})=>desBoite(b[0]+1.6,b[1]+b[3]-3.3,b[2]-3.2,1.9))),D.nuit)
g.alpha(1)
for(const o of B){const[x,y,w,h]=o.b,T=o.T,v=borne(o.laine/Math.max(1,o.max),0,1),vif=o.court?D.danger:T.lu
g.rect(x+0.6,y,w-1.2,o.or?1.2:0.8,o.or?D.or:vif)// La marque de sa place, à gauche du nombre : à qui, sans la seule couleur. Trois chiffres prennent toute la largeur
const m=o.laine<100?1.9:0
if(m)lumMarque(c,o.q.id,x+(o.petit?2.7:3.2),y+4.9,o.petit?1.2:1.45,T.lu)
g.text(String(o.laine),x+w/2+m,y+1.5,bat(o)?'#ffffff':o.court?'#ff9a7a':o.or?D.or:D.ecru,{align:'center'})
if(v>0)g.rect(x+1.6,y+h-3.3,Math.max(1,(w-3.2)*v),1.9,vif)// Ce qui dépasse du plafond de la dernière phase bat en rouge avant de partir
if(o.plafond&&o.laine>o.plafond&&c.t*2%1<0.6){const de=o.plafond/Math.max(1,o.max);g.rect(x+1.6+(w-3.2)*de,y+h-3.3,(w-3.2)*(v-de),1.9,D.danger)}}}const dchEtiquette=(c,x,y,q,o)=>dchEtiquettes(c,[{x,y,q,...o}])// ---------- Ponts : un sectionneur, sa lame de cuivre entre deux isolateurs ----------
// Cuivre et posée, une pince sur sa plaque : il porte, et l'on peut le couper. Rouge qui crépite : il va s'ouvrir. Levée au-dessus d'une tranchée :
// ouvert ; elle redescend à mesure qu'il se referme. Acier sous deux brides, un cadenas : verrouillé, rien à couper.
// NOTE 2026-12-29 : la couleur seule disait « à couper », et ce cuivre est aussi celui des bobines et des Canons ; de loin, plus personne ne le lisait.
// La plaque pendue au milieu d'une lame, droite quel que soit le pont : on la lit de la même façon partout. pince, ou cadenas.
function dchPlaque(c,x,y,pince){const g=c.g
g.push();g.translate(x,y);g.scale(dchKo(c))
if(!c.leger){g.alpha(0.4);g.rect(-3.8,-3.3,9,8.8,'#000000',1.4);g.alpha(1)}g.fadeRect(-4.5,-4.3,9,8.6,pince?'#4a5866':'#6a7a88',pince?'#26313b':'#3c4853',1.3,1.4);if(!c.leger)g.rect(-3.4,-4.3,6.8,0.35,D.lisere)
if(pince){// Deux mors qui se referment en haut, deux bras écartés dessous : la même pince que celle qui descend sur la lame
g.path([[-2.7,3.4],[-1.9,1.5],[0.5,-0.3]],D.brique,1.35);g.path([[2.7,3.4],[1.9,1.5],[-0.5,-0.3]],D.brique,1.35)
g.poly(dchUn([-1,1].map((s)=>[[s*-0.5,0.5],[s*1,0.3],[s*2.7,-1],[s*2.5,-2.7],[s*0.5,-3.8],[s*1.15,-2.3],[s*0.9,-1.1],[s*-0.4,-0.5]])),'#f4f8fb')
if(!c.leger)g.circle(0,0,0.55,'#4a5866')}else{g.path([[-1.5,-0.4],[-1.5,-1.9],[-0.75,-2.9],[0.75,-2.9],[1.5,-1.9],[1.5,-0.4]],'#e8eff5',0.9);g.rect(-2.4,-0.6,4.8,3.8,'#e8eff5',0.5);g.rect(-0.35,0.5,0.7,1.6,'#4a5866',0.3)}g.pop()}function dchPont(c,F,o){const g=c.g,k=dchKo(c),M=desSur(F,0.5),A0=desSur(F,PONT.de),B0=desSur(F,PONT.a),w0=Math.atan2(M[3],M[2]),w=Math.cos(w0)<-0.01?w0+Math.PI:w0,ca=Math.cos(w),sa=Math.sin(w)
const L=Math.sqrt((B0[0]-A0[0])*(B0[0]-A0[0])+(B0[1]-A0[1])*(B0[1]-A0[1])),d=Math.min(7.2*k,Math.max(3.6*k,L/2-1.6*k)),a=[M[0]-ca*d,M[1]-sa*d],b=[M[0]+ca*d,M[1]+sa*d]
const ouvert=o.etat===2,annonce=o.etat===1,H=6.2*k,vif=o.clignote&&c.t*5%1<0.5
if(ouvert){// Le vide : une tranchée dans la dalle, dont on voit la paroi du fond, et les deux bouts du câble tranché, encore sous tension du côté de qui les tient
const l=desTige(F,PONT.de,PONT.a,7,3*k),n=desTige(F,PONT.a,PONT.de,7,-3*k)
const bas=n[4][1]>l[3][1]
g.fade([...l,...n],'#020304','#0c1218',1.57);g.path((bas?l:n).map((p)=>[p[0],p[1]+0.7*k]),'#3b4854',1.4*k);g.path(bas?n:l,D.gaine3,0.35)
for(const[z,q]of[[A0,o.a],[B0,o.b]]){const T=q?lumTeinte(c,q):LUM_ACIER;g.circle(z[0],z[1],2.5*k,T.lo);g.circle(z[0],z[1],1.6*k,q?T.coeur:D.gaine3);if(q)lumLueur(c,z[0],z[1],6*k,T.lu,0.9)}}for(const q of[a,b]){lumOmbre(c,q[0],q[1],2.6*k,6*k,0.8)
if(!c.leger){g.push();g.translate(q[0],q[1]);g.scale(k);lumSocle(c,0,0.6,3.5,2.2,1,'','#5d6b78');lumIsolateur(c,0,0.6,6,2,3);g.pop()}}// À sept et huit, seize ponts : les deux pieds d'un seul geste.
if(c.leger)lumSocles(c,[a,b].map((q)=>[q[0],q[1]+0.6*k]),3.5*k,2.2*k,k,'#5d6b78')
if(c.leger)lumIsolants(c,[a,b].map((q)=>lumNervures(q[0],q[1]+0.6*k,6*k,2*k,3)))
const A=[a[0],a[1]-H],B=[b[0],b[1]-H],lame=(P,Q,T,e)=>{g.path([[P[0],P[1]+0.8*k],[Q[0],Q[1]+0.8*k]],T.mi,e*k);g.path([P,Q],T.c,e*0.72*k);if(!c.leger)g.path([[P[0],P[1]-e*0.18*k],[Q[0],Q[1]-e*0.18*k]],T.hi,e*0.2*k)}
if(ouvert){// Par septièmes : la lame ne se redessine pas à chaque image, et l'on compte ses crans
const cran=borne(Math.round((1-o.t)*7),0,7),v=w-1.4+1.12*cran/7,P=[A[0]+Math.cos(v)*d*1.75,A[1]+Math.sin(v)*d*1.75]
lame(A,P,LUM_CUIVRE,3.1);lumLueur(c,B[0],B[1],(vif?12:8)*k,'#9fd0ff',vif?1:0.6)
if(vif||cran<2||cran>5)lumArc(c,P[0],P[1],B[0],B[1],'#9fd0ff',cran+7,k,3)}else if(annonce){const z=Math.floor(c.t*9),s=(lumHasard(z)-0.5)*1.2*k
lumLueur(c,M[0],M[1]-5*k,16*k,D.danger,0.85);lame([A[0],A[1]+s],[B[0],B[1]-s],DCH_CORAIL,3.9);lumArc(c,A[0],A[1],B[0],B[1],'#ffb08a',z,1.2*k,4)}else lame(A,B,o.etat===3?LUM_ACIER:LUM_CUIVRE,3.9)
g.poly(dchUn([dchRond(A[0],A[1],2*k,10),dchRond(B[0],B[1],2*k,10)]),D.acierHi)
if(o.etat===3)for(const u of[0.15,0.85]){const X=A[0]+(B[0]-A[0])*u,Y=A[1]+(B[1]-A[1])*u;g.push();g.translate(X,Y);g.rotate(w);g.scale(k);g.fadeRect(-1.6,-3.6,3.2,7.6,'#d3dee8','#56636f',1.4,0.6);g.pop()}if(!ouvert&&!annonce&&!o.passe)dchPlaque(c,M[0],M[1]-H,o.etat!==3)
if(ouvert&&o.reste){const l=o.reste>9?14:10;g.alpha(0.8);g.rect(M[0]-l/2,M[1]-4.6,l,9.6,vif?'#5c4212':'#25394b',1.2);g.alpha(1);g.text(String(o.reste),M[0],M[1]-2.9,vif?D.ambre:D.ecru,{align:'center'})}}// Une pince coupante : deux mâchoires d'acier, deux bras gainés. Pointes vers +x avant rotation ; ouvre : demi-angle entre les mâchoires, en radians.
function dchCiseaux(c,x,y,angle,ouvre){const g=c.g
g.push();g.translate(x,y);g.rotate(angle);g.scale(dchKo(c))
for(const s of[-1,1]){g.push();g.scale(1,s);g.rotate(ouvre)
g.path([[-0.4,0.4],[-4.6,3.4],[-13,3.8]],DCH_CORAIL.mi,2.4);g.path([[-0.4,0],[-4.6,2.8],[-13,3.2]],DCH_CORAIL.c,2);g.path([[-6,2.5],[-12.4,2.8]],DCH_CORAIL.hi,0.4)
g.fade([[-1.6,-0.8],[2,-0.3],[12.6,0],[13.4,1.2],[9.4,4.8],[3,4.4],[-1.4,2]],s<0?'#ffffff':'#c4d1dc',s<0?'#7f90a0':'#3d4954',1.3)
g.path([[2,-0.1],[12.6,0.2]],'#ffffff',0.4)
g.pop()}g.circle(0,0,1.9,D.acierLo);g.circle(-0.2,-0.2,1.1,D.acierHi)
g.pop()}// ---------- Colis et caisse d'objet ----------
// Un colis posé devant un nœud libre : une mallette d'acier sanglée d'or, et la pièce qui en sort (« parfois de l'or »).
function dchPaquet(c,x,y){const g=c.g,k=dchKo(c)
lumLueur(c,x,y-3*k,11*k,D.or,0.7)
g.push();g.translate(x,y);g.scale(k)
lumBoite(c,-1,4.6,10.4,5.4,3.6,{...LUM_ACIER,c:'#8494a2',mi:'#6a7a88'})
g.rect(-6.2,1,10.4,0.5,D.acierLo);g.fade(dchUn([desBoite(-4.6,-0.8,1.5,5.4),desBoite(1.1,-0.8,1.5,5.4)]),D.or,'#8a6414',1.3)
g.pop()
g.picto('gold',x,y-5.2*k,4*k)                               // la pièce commune à tous les jeux (D-298)
}// La caisse blindée, au violet des objets. Son objet flotte au-dessus, en grand (D-329) ; en façade, trois voyants : chaque coup y laisse la couleur de qui
// l'a donné, puisqu'elle va à qui en a donné le plus.
function dchBoite(c,x,y,o){const g=c.g,k=dchKo(c),n=borne(o.coups||0,0,BOITE.coups),V=LUM_VIOLET,ouvre=o.ouvre||0
if(o.attend>0){// Annoncée : sa place peinte au sol et l'objet à venir ; les secondes sont sur son étiquette (78). Rien ne s'y frappe encore.
lumFlaque(c,x,y+1*k,20*k,D.violet,0.55);g.poly(dchTirets(x,y+1*k,14*k,0.8*k,Math.floor(c.t*4)/8),D.violet)
lumLueur(c,x,y-5*k,13*k,D.violet,0.5);dchObjet(c,x,y-5*k,6.6*k,o.obj)
return}lumOmbre(c,x,y+3*k,9*k,9*k);lumFlaque(c,x,y+3*k,21*k,D.violet,0.5)
g.push();g.translate(x+(n&&!ouvre?(n%2?0.4:-0.4)*k:0),y+3.6*k);g.scale(k)
lumBoite(c,-1.4,0,16,8.6,6,V)// Deux bandes de violet vif, quatre cornières
g.poly(dchUn([desBoite(-9.4,-8.2,16,0.8),desBoite(-9.4,-1.2,16,0.8)]),D.violet)
g.fade(dchUn([desBoite(-9.7,-8.9,1.5,9.1),desBoite(5.3,-8.9,1.5,9.1)]),D.acierHi,D.acierLo,1.4)
g.fadeRect(-7.9,-6.6,13,4.6,V.lo,V.no,1.4,0.4)
for(let i=0;i<BOITE.coups;i++){const col=i<n?o.par&&o.par[i]||D.brume:'';g.rect(-7.4+i*4.15,-6.1,3.6,3.6,col||'#3a3466',0.3);if(col)g.rect(-7.4+i*4.15,-6.1,3.6,0.7,desMix(col,'#ffffff',0.55))}// Le couvercle se fend d'une lumière ; ouvert, elle en jaillit
g.fade([[-6.6,-9.6],[6.4,-9.6],[7.4,-10.8],[-5.6,-10.8]],D.violetHi,D.violet,0.1)
lumLueur(c,0.3,-11,7+12*ouvre,D.violet,0.9)
lumFaisceau(c,0.4,-8,-Math.PI/2,17,D.violet,0.75,0.7)
if(ouvre)g.fade([[-9.4,-8.6-ouvre*7],[6.6,-8.6-ouvre*10],[9.4,-11.6-ouvre*11],[-6.6,-11.6-ouvre*8]],V.hi,V.mi,0.2)
g.pop()
dchObjet(c,x+0.3*k,y-(14+6*ouvre)*k,6.8*k,o.obj)}// ---------- Les six objets ----------
// Leur dessin est au module 87, le même ici, dans la fiche, au téléphone et dans les règles. r : le rayon de l'objet entier.
// La lueur violette derrière un objet, partout la même : on voit l'objet, puis qu'il est un objet (SPEC Y32).
function dchVoile(c,x,y,r){lumLueur(c,x,y,r*1.7,D.violet,0.6)}function dchObjet(c,x,y,r,cle){picForme(c.g,cle,x,y,r)}// Sac de Nœuds : tout ce qui vit sur les fils (CONTRAT §10, couches 5 à 10). Préfixe dge.
// Ce que desTout appelle, dans l'ordre des couches, après les piles :
//   dgeBati de chaque joueur ; dgeRang(c, s, a) : troupes du fond vers nous ; dgeTirs(c, s, a) ; dgePerso de chaque joueur ;
//   dgeEffet de chaque s.fx ; dgeFanion, avant les corps ; dgeDessus(c, s, a) : vies, pseudos, refus, une seule fois et en dernier.
// dgeTroupe, dgeBulle, dgeChoc ne lisent jamais s : les illustrations les rappellent telles quelles.
const DGE_HAUT=25                        // première ligne libre sous le bandeau
const DGE_TAU=Math.PI*2,DGE_BLANC='#ffffff'// Plusieurs morceaux en un seul tracé, reliés par des ponts sans épaisseur : le budget compte les appels, pas les points.
const dgeUn=(parts)=>{const pts=[]
for(const p of parts)pts.push(...p,p[0])
for(let i=parts.length-2;i>0;i--)pts.push(parts[i][0])
return pts}
const dgeRond=(x,y,r,n=9,ry=r)=>autour(n).map((i)=>[x+Math.cos(i/n*DGE_TAU)*r,y+Math.sin(i/n*DGE_TAU)*ry])// Le plus de la charge gagnée : un seul polygone.
const dgePlus=(x,y,r,e)=>[[-e,-r],[e,-r],[e,-e],[r,-e],[r,e],[e,e],[e,r],[-e,r],[-e,e],[-r,e],[-r,-e],[-e,-e]].map((p)=>[x+p[0],y+p[1]])// ---------- Les cinq machines. Repère local : contact du câble en (0, 0), regard vers +x. ----------
// NOTE 2026-12-29 (D-615) : c'étaient cinq bêtes de laine, « beaucoup trop enfantines ». Une machine se reconnaît à son outil, qui dépasse toujours la
// coque : un mur d'acier (Blindé), une longue diagonale (Canon), trois petits blocs séparés (Éclaireurs), un trépan (Foreur), un bras et son arc vert
// (Soudeur). La carrosserie est à la couleur du maître, l'outil en acier : c'est la couleur qui dit à qui, la silhouette qui dit quoi.
// T : les tons du maître (79). m : { p, avance de 0 à 1 (chenille, trépan, arc) ; v, l'effort avant le coup, de 0 à 1 ; peu : ni galet ni détail ; sobre : ni ombre douce ni seconde lumière ; bord, le liseré }.
const dgeRang4=(n,f)=>dgeUn(autour(n).map(f))// Une seule chenille crantée d'un tracé, qui défile ; ses galets ; la jupe de blindage qui en cache le haut : des roues entières faisaient petit train.
const dgeChenille=(c,x,l,h,T,m)=>{const g=c.g,a=x+1.7,b=x+l-1.9,n=Math.round(l/2.7),e=(b-a)/n,P=[[x-0.7,-h*0.55],[x+1.4,-h],[x+l-1.4,-h],[x+l+0.9,-h*0.6],[b+0.2,0]]
for(let i=0;i<n;i++){const d=b-(i+m.p)*e,w=Math.min(b,d+e*0.5);P.push([w,0],[w,0.8],[d,0.8],[d,0])}P.push([a-0.2,0]);g.fade(P,'#6a7885','#090c11',1.5)
if(!m.peu){const N=l>18?4:3,q=(r)=>dgeRang4(N,(i)=>dgeRond(x+l*(i+0.72)/(N+0.44),-h*0.33,r,8))
g.poly(q(h*0.24),'#8b9aa8');g.poly(q(h*0.1),'#1b242d')}g.fade([[x+0.2,-h-0.5],[x+l-0.4,-h-0.5],[x+l-2,-h*0.5],[x+l*0.7,-h*0.4],[x+l*0.665,-h*0.62],[x+l*0.63,-h*0.4],[x+l*0.37,-h*0.4],[x+l*0.335,-h*0.62],[x+l*0.3,-h*0.4],[x+1.8,-h*0.5]],T.mi,T.no,1.4)}
const DGE_MACHINES={// Le Blindé : tout son poids est devant, dans une plaque plus haute que lui. On lit « il encaisse » avant de voir sa coque.
ourson(c,T,m){const g=c.g,z=m.v*1.6
dgeChenille(c,-12.4,22,6.2,T,m)
g.fade([[-13,-5.6],[-13.8,-9],[-11,-11.6],[6.4,-11.6],[10.2,-8.6],[9.8,-5.4]],T.c,T.lo,1.35)
g.fade([[-13.8,-9],[-11,-11.6],[6.4,-11.6],[8.6,-9.9],[-9.9,-9.9]],T.cl,T.c,0.25)
g.fade([[-10.4,-11.4],[-8.8,-15.4],[-0.4,-16.6],[5.4,-11.4]],T.c,T.lo,0.95)
if(!m.peu)g.fade([[-8.8,-15.4],[-0.4,-16.6],[1.4,-14.9],[-7.4,-13.8]],T.cl,T.c,0.2)
if(!m.peu){g.poly(dgeRang4(4,(i)=>[[-11.6+i*1.9,-9],[-10.5+i*1.9,-9],[-11+i*1.9,-6.9],[-12.1+i*1.9,-6.9]]),T.no)
g.blade(-8.2,-15.2,-11.6,-22.4,'#8fa0b0',0.5,0.2)
g.poly([[-0.8,-13.6],[2.4,-12.9],[2.6,-12],[-0.9,-12.6]],'#080b10')}// Les vérins poussent la plaque en avant quand il va frapper.
g.poly([[5,-10.4],[11+z,-11.4],[11+z,-9.8],[5,-8.6],[5,-5.6],[11+z,-5],[11+z,-3.4],[5,-4]],'#1a222b')
g.push();g.translate(z,0)
g.poly([[7,-21.4],[9.8,-10.4],[9.8,0.2],[8.6,-0.2],[8,-10],[5.6,-20.4]],'#1a222b')
g.fade([[7,-21.4],[13.4,-19.4],[17.4,-11.2],[17,-1.4],[15,0.4],[9.8,0.2],[9.8,-10.4]],'#dbe5ed','#222b34',1.05)
g.fade([[8.4,-16],[15.2,-15.2],[17.3,-11.2],[17.2,-8.2],[9.8,-7.6],[9.8,-10.4]],T.c,T.mi,0.9)
if(!m.peu)g.path([[9.8,-10.4],[17.4,-11.2]],T.no,0.35)
g.path([[7,-21.4],[13.4,-19.4],[17.4,-11.2]],m.bord,0.5);g.pop()},// Le Canon : deux rails et l'arc entre eux, sur un affût bas calé par sa bêche. La diagonale se lit avant tout le reste.
herisson(c,T,m){const g=c.g
g.blade(-8,-4.6,-16,-0.2,'#8696a4',2,0.9)
dgeChenille(c,-10.6,17.4,5,T,m)
g.fade([[-11.2,-4.8],[-11.8,-7.4],[-8.6,-9.4],[3,-9.4],[7.4,-6.6],[6.8,-4.8]],T.c,T.lo,1.35)
g.fade([[-11.8,-7.4],[-8.6,-9.4],[3,-9.4],[5,-8.1],[-7.4,-8]],T.cl,T.c,0.25)
g.push();g.translate(-2.6,-10.2);g.rotate(-0.36);g.translate(-3*m.v,0)
g.line(3,0,19.4,0,T.lu,1.5+m.v*0.8);if(!m.peu)g.line(3,0,19.4,0,T.coeur,0.55+m.v*0.6)
g.fade([[2,-2.7],[18.6,-2.3],[21,-1.1],[19.6,-0.7],[2,-0.7]],'#cbd7e1','#4b5864',1.57);g.fade([[2,0.7],[19.6,0.7],[21,1.1],[18.6,2.3],[2,2.7]],'#67757f','#131a21',1.57)// Les bobines sont celles du câble et des piles : même cuivre partout où passe le courant.
g.fade(dgeRang4(m.peu?2:3,(i)=>{const u=(m.peu?8:6.6)+i*(m.peu?6:4.2);return[[u,-3.2],[u+1.7,-3.2],[u+1.7,3.2],[u,3.2]]}),D.cuivreHi,D.cuivreLo,1.57)
g.fade([[-8.4,-1.6],[-6.4,-3.9],[2.2,-3.7],[3.6,-2.2],[3.6,2.2],[2,3.5],[-6.6,3.3],[-8.4,1.6]],T.c,T.no,1.4)
if(!m.peu){g.fade([[-6.4,-3.9],[2.2,-3.7],[3,-2.8],[-7.2,-2.9]],T.cl,T.c,0.1);g.poly(dgeRang4(3,(i)=>[[-5.6+i*2.4,-1.4],[-4.3+i*2.4,-1.4],[-4.3+i*2.4,1.6],[-5.6+i*2.4,1.6]]),T.no)}g.path([[2,-2.7],[18.6,-2.3],[21,-1.1]],m.bord,0.4)
if(!m.sobre||m.v)lumLueur(c,20.4,0,5+m.v*6,T.lu,0.95)
const e=1+m.v;g.poly([[17.6,0],[19.8,-0.75*e],[20.8+1.4*e,0],[19.8,0.75*e]],T.coeur)
g.pop()},// Le Foreur : bas, long, tout converge vers la pointe, qui tourne. Les bandes usées sont la seule trace d'ambre sur une machine de joueur.
belier(c,T,m){const g=c.g,X=8.2,L=13.6,h=(u)=>6.3*(1-(u-X)/L),tour=(m.p*(m.v?3:1))%1
dgeChenille(c,-14,20,5.2,T,m)
g.fade([[-14.2,-5],[-14.8,-8.4],[-12.2,-10.8],[-4,-10.8],[0.4,-13],[5.4,-10.8],[6.4,-5]],T.c,T.lo,1.35)
g.fade([[-14.8,-8.4],[-12.2,-10.8],[-4,-10.8],[0.4,-13],[3.2,-11.8],[-2,-9.3],[-11.2,-9.1]],T.cl,T.c,0.25)
if(!m.peu){g.fade([[-13,-10.4],[-11.4,-13.4],[-6,-13.4],[-4.4,-10.6]],'#5d6b77','#161d24',1.2);g.poly(dgeRang4(3,(i)=>[[-11.2+i*2,-12.7],[-10+i*2,-12.7],[-10.4+i*2,-11.2],[-11.6+i*2,-11.2]]),'#0a0e13')
g.poly(dgeRang4(4,(i)=>[[-10.6+i*2.4,-8.2],[-9.3+i*2.4,-8.2],[-10.6+i*2.4,-5.8],[-11.9+i*2.4,-5.8]]),'#b98128')}g.poly([[0.2,-11.3],[4,-10.3],[4.4,-8.5],[-0.8,-8.8]],'#080b10');g.line(0.6,-9.6,3.8,-9.2,T.coeur,0.6)
g.push();g.translate(m.v*1.6,0)
g.fade([[5.2,-12.4],[8.2,-13],[8.2,0],[5.2,-0.6]],'#7f8f9d','#10161c',1.45)
g.fade([[X,-6.5-h(X)],[X+L,-6.5],[X,-6.5+h(X)]],'#f0f5f9','#1b242d',1.45)
const vis=(e,w)=>dgeRang4(4,(i)=>{const u=X+(i+tour)*3.1,b=Math.min(X+L,u+w),d=Math.min(X+L,u+2+w),a=Math.min(X+L,u+2);return[[u,-6.5-h(u)-e],[b,-6.5-h(b)-e],[d,-6.5+h(d)+e],[a,-6.5+h(a)+e]]})
g.poly(vis(0.5,1.2),'#18212a')
g.path([[5.2,-12.4],[8.2,-13],[X+L,-6.5]],m.bord,0.4);g.pop()},// Le Soudeur : deux bouteilles, un bras plus haut que lui et, au bout, l'arc vert. Le seul vert du terrain qui répare.
ver(c,T,m){const g=c.g,d=m.v*2.6,A=[11.6,-7.4+d*0.8],gr=Math.floor(c.t*9)// Deux bouteilles couchées contre un arceau : debout et carrées, elles faisaient les créneaux d'un château.
g.fade(dgeRang4(2,(i)=>[[-10.4+i*4,-8.6],[-10.4+i*4,-14.6],[-9.9+i*4,-15.9],[-9+i*4,-16.5],[-8.2+i*4,-16.5],[-7.3+i*4,-15.9],[-6.8+i*4,-14.6],[-6.8+i*4,-8.6]]),'#b4c3cf','#1b232b',0.3)
g.poly(dgeRang4(2,(i)=>[[-10.4+i*4,-13.6],[-6.8+i*4,-13.6],[-6.8+i*4,-12.2],[-10.4+i*4,-12.2]]),D.sauge)
dgeChenille(c,-11.4,17.6,5,T,m)
g.fade([[-11.8,-4.8],[-12.2,-7.6],[-9.8,-9.6],[3.6,-9.6],[7,-6.8],[6.4,-4.8]],T.c,T.lo,1.35)
g.fade([[-12.2,-7.6],[-9.8,-9.6],[3.6,-9.6],[5.4,-8.2],[-8.4,-8.1]],T.cl,T.c,0.25)
if(!m.peu){g.path([[-5.2,-8],[-4.6,-5],[1.4,-5],[2,-8]],T.no,0.35);g.line(-1.6,-9,4.4,-16+d*0.5,'#8696a4',0.7)}// Le bras : une flèche à la couleur du maître, un avant-bras d'acier, une buse. Tout en couleur, c'était une pelleteuse de bac à sable.
g.fade([[-0.6,-9],[1.2,-16.6],[2.4,-18.6],[4.4,-18.2],[4.6,-16.2],[3,-9]],T.cl,T.mi,0.9)
g.fade([[3,-18.8],[11.8,-15.6+d],[13,-14+d],[12.6,-10.4+d],[11.7,-8.8+d],[10.9,-10.2+d],[10.6,-13.2+d],[3.4,-16.2]],'#c4d1dc','#2a343e',1.1)
if(!m.peu){g.circle(3.2,-17.2,1.5,'#1a222b');g.circle(3.2,-17.2,0.6,'#a9b8c6')}g.path([[0.4,-13.2],[1.2,-16.6],[2.4,-18.6],[11.8,-15.6+d]],m.bord,0.4)
if(!m.sobre)lumLueur(c,A[0],A[1],8+m.v*3,D.sauge,0.95)
g.poly(autour(16).map((i)=>{const w=i/16*DGE_TAU,z=lumHasard(gr*7+i),r=i%2?0.75:1.1+z*z*4.6;return[A[0]+Math.cos(w)*r,A[1]+Math.sin(w)*r]}),m.peu?'#a8ffd2':'#e6fff2')},// La file : elle s'étire le long du câble, si bien qu'on en compte trois aussi sur un câble qui monte. La première part la première au contact.
souris(c,T,m){const n=m.n,e=n>3?7.4:9.4,d=m.dir||[1,0]
autour(n).map((i)=>{const u=((n-1)/2-i)*e;return[u*d[0]*(d[0]<0?-1:1)+(i?0:m.v*3),u*d[1]+(Math.abs(d[1])<0.3?(i%2?1.2:-0.4):0),i]}).sort((v,w)=>v[1]-w[1]).forEach((q)=>dgeEclaireur(c,q[0],q[1],T,m,q[2]))},}// Un Éclaireur : un coin bas sur sa bande crantée, un mât couché par la vitesse. NOTE 2026-12-29 : fondus en une ligne brisée, ou en motos, ils ne se
// comptaient plus à trois mètres. Un bloc par engin, un vide entre deux, un mât chacun.
const dgeEclaireur=(c,x,y,T,m,i)=>{const g=c.g,b=(m.p+i*0.37)%1
g.push();g.translate(x,y-(b<0.5?b:1-b)*0.8)
g.fade([[-4.4,-1.8],[-3.2,-3.4],[3.2,-3.4],[4.4,-1.8],[3.2,0],[2,0],[2,0.6],[0.8,0.6],[0.8,0],[-0.6,0],[-0.6,0.6],[-1.8,0.6],[-1.8,0],[-3.4,0]],'#7a8995','#090c11',1.5)
g.fade([[-4.4,-2.6],[-5,-5.6],[-3.6,-6.9],[0.6,-6.5],[5.8,-2.9],[4.6,-2]],m.peu?T.cl:T.c,T.lo,1.3)
if(!m.peu)g.fade([[-5,-5.6],[-3.6,-6.9],[0.6,-6.5],[5.8,-2.9],[1.2,-4.6],[-3,-5.3]],T.cl,T.c,0.4)
if(!m.peu){g.blade(-2.8,-6.4,-5,-11.2,'#a9b8c6',0.7,0.4);g.line(1.7,-4.9,4,-3.5,T.coeur,0.6);g.path([[-5,-5.6],[-3.6,-6.9],[0.6,-6.5]],m.bord,0.35)}if(m.bord===D.or)g.fade([[-4.9,-5.4],[2.2,-4.9],[5.2,-2.9],[4.6,-2],[-4.5,-3]],'#ffe08a','#b87a14',0.5)
g.poly(m.peu?[[-2.9,-6.4],[-5,-10.8],[-6.4,-11.8],[-4.6,-12.2],[-3.2,-11.2],[-4.4,-10.6],[-2.3,-6.4]]:[[-6.4,-11.8],[-4.6,-12.2],[-3.2,-11.2],[-4.8,-10.5]],T.coeur)
g.pop()}// Taille sur le câble, hauteur où poser la vie, demi-ombre, puis largeur de part et d'autre du centre : ce qu'il faut pour tenir dans une case.
// NOTE 2026-12-29 (D-618) : les personnages et les machines étaient bien trop gros pour la dalle. Un pilote et son engin tiennent sur la place d'un nœud,
// une machine est plus petite que lui, et le terrain se voit autour. DGE_ECH : les machines d'une partie ; une illustration garde la taille qu'elle demande.
// dgeU : la place d'un corps, pour tout ce qui l'écarte des autres, de son câble et de son nom ; DGE_SKIN : l'engin et son pilote dans cette place ;
// DGE_PILOTE : le Skin dans son engin, à mi-largeur ; DGE_SORT : de combien il en sort. À 0.3, un Skin aux yeux bas (Cèpe) les avait sous le capot ; à 0.35, sa coque lui cachait encore les deux tiers du corps (test-noeuds-clarte).
// NOTE 2026-12-29 (D-618, seconde passe) : à quatre et en aventure, ils grandissaient avec le terrain, et un joueur y était aussi large qu'une pile.
// Entre les fiches, un pilote garde partout la taille qu'il a à huit (dgeC), et une machine ne passe plus celle de cinq joueurs (dgeEch).
const DGE_ECH=0.525,DGE_SKIN=0.92,DGE_PILOTE=0.74,DGE_SORT=0.42
const dgeC=(c)=>(c.F?Math.min(c.u,17):c.u),dgeU=(c)=>dgeC(c)*0.56,dgeEch=(c)=>DGE_ECH*Math.min(1,0.94/c.k)
const DGE_TAILLE={ourson:[0.86,20.6,11,-13.8,16.4],souris:[1,12,13,-14.6,15.4],herisson:[0.92,18.6,11,-16,17.4],belier:[0.88,15.6,13,-14.8,21.8],ver:[0.92,19,10.6,-12.2,14.6]}// La troupe forte : une bande d'or peinte d'un bout à l'autre de sa coque, et l'arête du dessus en or. Aucun joueur n'est de cette couleur, elle se lit donc
// sur les dix. NOTE 2026-12-29 : c'étaient deux chevrons au-dessus d'elle ; huit à l'écran face à l'Araignée, on ne voyait plus que des panneaux.
// Pour chacune : gauche, droite, haut et bas de la bande, puis l'arête. L'Éclaireur porte la sienne (dgeEclaireur), un engin à la fois.
const DGE_OR={ourson:[-13.5,5.2,-9.5,-6.6,[[-13.8,-9],[-11,-11.6],[5.6,-11.6]]],herisson:[-11.7,6.7,-7.7,-5.2,[[-11.8,-7.4],[-8.6,-9.4],[3,-9.4],[7.4,-6.6]]],belier:[-14.6,5,-8.8,-6,[[-14.8,-8.4],[-12.2,-10.8],[-4,-10.8],[0.4,-13],[5,-11]]],ver:[-12.1,6.4,-7.9,-5.2,[[-12.2,-7.6],[-9.8,-9.6],[3.6,-9.6],[7,-6.8]]],}
function dgeOr(g,cle){const B=DGE_OR[cle]
if(!B)return
g.fade([[B[0],B[2]],[B[1],B[2]],[B[1]+0.4,B[3]],[B[0]+0.3,B[3]]],'#ffe08a','#b87a14',0.35);g.path(B[4],'#ffd968',0.8)}
/*
	* o : { sens, dir, tetes, cape, leve, obj, k, plein, simple, teinte, marche, nait, tombe, plafond, recul, blanc, use }. leve, nait et tombe vont de 0 (rien, ou fini) à 1.
	* dir : la direction du câble, dans le sens de la marche : la machine se cabre dans une montée et pique dans une descente.
	* plein : la même machine centrée sur (x, y), sans sol, pour une case ; teinte y remplace la couleur du joueur.
	* serre : une autre machine du même maître la touche ; leurs deux halos ne feraient qu'une tache.
	* sobre : beaucoup de machines à l'écran ; ses lumières de détail s'éteignent, pour que celles des coups et des effets restent (60 au plus par image).
	* recul : de combien un coup la repousse, en pixels à l'échelle 1 ; blanc : elle vient d'être touchée (sa teinte reste : dans une mêlée blanche, on ne savait plus à qui) ; use : sous un tiers de sa vie.
	*/
function dgeTroupe(c,x,y,q,g,o={}){const w=c.g,B=DGE_TAILLE[g],k0=c.k*(o.k||1),sens=o.sens<0?-1:1,peu=!!(o.simple||c.leger&&!c.fixe),T=lumTeinte(c,o.blanc?desMix(o.teinte||q.color,DGE_BLANC,0.74):o.teinte||q)
const m={p:0,v:0,n:borne(o.tetes||3,1,4),peu,sobre:peu||!!o.sobre,bord:o.cape?D.or:D.lisere,dir:o.dir}
if(o.plein){const e=k0*Math.min(15/B[1],21/(B[4]-B[3]))
w.push();w.translate(x-sens*(B[3]+B[4])/2*e,y+B[1]*0.5*e);w.scale(sens*e,e)
DGE_MACHINES[g](c,T,m)
if(o.cape)dgeOr(w,g)
w.pop()
return}const k=k0*B[0]*(o.nait?1-0.55*o.nait:1)
if(o.marche!==false&&!o.leve&&!o.tombe)m.p=(c.t*2.6+x*0.05)%1
if(o.tombe){// Le pont s'est ouvert sous elle : elle pend à son filin, de travers, sous le câble. Personne ne la croit en marche.
const Y=y+13*k0*o.tombe,f=[[x,y-2*k0],[x+1.4*k0,(y+Y)/2],[x,Y-6*k0]]
w.path(f,'#0a0e14',1.8*k0);w.path(f,D.acierHi,0.8*k0)
w.push();w.translate(x,Y+4*k0);w.rotate(sens*(0.42+Math.sin(c.t*6)*0.14));w.scale(sens*k*0.8,k*0.8)}else{// L'effort : elle recule d'abord un peu sur ses chenilles, puis se jette vers sa cible. L'outil, lui, se tend (m.v).
const v=o.leve?1-o.leve:0,a=!o.leve?0:v<0.35?-0.3*v:-0.105+(v-0.35)*0.4,pente=o.dir?o.dir[1]*(g==='souris'?0.2:0.36):0,X=x+sens*((o.leve?(v-0.35)*5:0)-(o.recul||0))*k0
m.v=o.leve?Math.max(0.05,v):0;m.p=o.leve?c.t*2.6%1:m.p
if(!m.sobre)lumOmbre(c,X+1*k,y+0.6*k,B[2]*k*0.9,B[1]*0.45*k,0.8)
else{w.alpha(0.4);w.ellipse(X+2.4*k,y+1.6*k,B[2]*k,3.4*k,D.nuit);w.alpha(1)}lumFlaque(c,X+sens*1.5*k,y+1.4*k,14*k,T.c,o.serre?0.2:0.42)
if(o.obj)picPorte(c,x,y,B[1]*k,B[2]*k,sens,o.obj,true)
w.push();w.translate(X,y);w.rotate(sens*(a+pente));w.scale(sens*k,k*(o.nait?1+0.3*o.nait:1))}// NOTE 2026-12-30 (2.17.0, coût par image) : douze poses par maille de chenille, trente-six quand le trépan force ; un dixième de pixel de l'une à l'autre.
// L'œil n'en sait rien, et le moteur retrouve ses tracés (PROTOCOL §48.7) au lieu d'en refaire trente points par machine et par image. Une
// illustration garde sa pose exacte.
if(!c.fixe){const n=m.v?36:12;m.p=Math.round(m.p*n)%n/n}DGE_MACHINES[g](c,T,m)
if(o.use)dgeUse(c,B,peu)
if(o.cape)dgeOr(w,g)
w.pop()// Ce que l'objet change se voit sur elle (87) ; sa petite image au-dessus le nomme.
if(o.obj&&!o.tombe)picPorte(c,x,y,B[1]*k,B[2]*k,sens,o.obj,false)
if(o.obj)dgeObjet(c,x-sens*B[2]*0.75*k,Math.max(o.plafond||-99,y-B[1]*k*(g==='souris'?1.2:0.98)),4.6*k0,o.obj)}// Sous un tiers de sa vie, une machine brûle : la tôle noircit, une fissure rougeoie, la fumée part vers l'arrière. On voit qui va céder sans mesurer sa jauge.
const dgeUse=(c,B,simple)=>{const g=c.g,h=B[1],P=lumEclair(-9,-h*0.62,3,-h*0.3,2.4,5,5),v=c.t*0.9%1
g.alpha(0.55);g.poly([[-11,-h*0.5],[-7,-h*0.72],[-1,-h*0.66],[2.6,-h*0.42],[-1,-h*0.26],[-8,-h*0.3]],'#07090d');g.alpha(1)
g.path(P,D.danger,1.5);g.path(P,'#ffd98a',0.6)
if(simple){g.alpha(0.6*(1-v));g.circle(-8-v*5,-h*0.75-v*9,2.6+v*2.4,'#05070a');g.alpha(1);return}lumLueur(c,-4,-h*0.45,6.5,D.danger,0.75);lumFumee(c,-8-v*3,-h*0.7,6.4,v,3,0.9)}// L'objet d'abord, en grand, sur le voile violet qui dit « objet » (82). NOTE 2026-12-29 (D-329, Y32) : le disque plein et son cerne, qu'on voyait
// avant ce qu'ils portaient, sont DEPRECATED 2026-12.
const dgeObjet=(c,x,y,r,obj)=>{dchVoile(c,x,y,r+1*c.k);dchObjet(c,x,y,r*0.94,obj)}// ---------- Les troupes d'une partie ----------
/*
	* Où l'on a le droit de dessiner. Un jeu à fiches (SPEC §83) n'a plus tout l'écran : le noyau dit son terrain dans a.field, et tout ce
	* qui se cale à un bord se cale à celui-là. Lu une fois par image, gardé dans c.
	*/
const dgeBord=(c,a)=>{if(!c.bord){const F=a.field||{x:0,y:23,w:320,h:157};c.bord={x0:F.x,x1:F.x+F.w,y0:Math.max(DGE_HAUT,F.y),y1:Math.min(178,F.y+F.h)};c.amis=(v,w)=>amis(a,v,w)}return c.bord}
const dgeTetesDe=(t)=>t.pv.reduce((n,v)=>n+(v>0?1:0),0)
const dgeVers=(s,t)=>{const v=t.sens*(t.dos?-1:1),d=resDir(s,t.f,t.u,v);return Math.abs(d[0])>0.08?(d[0]<0?-1:1):v}// Les Éclaireurs doublent les leurs : ils filent sur le bord du câble, devant, et ne se cachent jamais derrière un Blindé.
/*
	* Où elle pose ses chenilles, dans le dessin seulement : aucune règle ne lit ces places.
	* NOTE 2026-12-29 (D-615, D-618) : posée sur le point lui-même, une machine cachait la cuve ou l'écran, et l'on ne comptait plus les piles. Elle contourne
	* un nœud par le côté où aucun câble n'arrive, et s'arrête au pied d'une pile, sur son câble. Deux machines l'une sur l'autre s'écartent, d'autant
	* plus qu'elles se touchent : rien ne saute. Calculé une fois par image, gardé dans c.
	*/
// Les directions des câbles d'un point.
const dgeSorties=(s,n)=>{const l=[];s.res.fils.forEach((q,f)=>{if(q[0]===n||q[1]===n){const d=resDir(s,f,q[0]===n?0:q[2],q[0]===n?1:-1);l.push(Math.atan2(d[1],d[0]))}});return l}// Le côté libre d'un point, en pixels depuis lui : ni sur un câble, ni sur son étiquette, ni hors de la dalle. Une machine passe du côté du bord, son
// pilote (corps) se tient du côté du milieu : les deux ne se cachent jamais chez eux. Il ne change pas de la partie.
const dgeCote=(c,s,n,corps)=>{const cle=n+(corps?'j':'')
if(!c.cotes)c.cotes={}
if(!c.cotes[cle]){const k=c.k,P=s.res.pts[n],pile=P[2]===0||!!s.pts[n].petit,B=c.bord||{x0:c.F.x,x1:c.F.x+c.F.w,y0:DGE_HAUT,y1:178},[cx,cy]=dgeOvale(c,s),l=dgeSorties(s,n),E=desEtiquettes(c,s)
const rx=(corps?18:pile?16:11)*k,h=corps?dgeU(c)+5*k:11*k,bas=corps?6*k:0,w=corps?dgeU(c)*0.5:9*k,vers=Math.atan2(P[1]-cy,P[0]-cx)
let moins=Infinity
for(let i=0;i<16;i++){const v=(i+0.5)/16*DGE_TAU,x=Math.cos(v)*rx,y=Math.sin(v)*(Math.sin(v)>0?(pile?12:9.5):12)*k,X=P[0]+x,Y=P[1]+y+bas
let prix=0
for(const q of l){const d=Math.abs(Math.atan2(Math.sin(v-q),Math.cos(v-q)));prix+=1.4*borne(1-d/0.8,0,1)}for(const q of E)prix+=4*borne((q[2]+w-Math.abs(q[0]-X))/5,0,1)*borne((q[3]+h/2-Math.abs(q[1]-Y+h/2))/5,0,1)
if(X-w<B.x0+4||X+w>B.x1-4||Y-h<B.y0||Y>B.y1-6)prix+=3
if(pile)prix+=1.6*borne((15*k-Math.abs(x))/(8*k),0,1)
prix+=pile?(corps?0.7:-0.7)*Math.cos(v-vers):-0.5*Math.sin(v)
if(prix<moins-0.001){moins=prix;c.cotes[cle]=[x,y]}}}return c.cotes[cle]}
const dgePieds=(c,s)=>{const k=c.k,y0=c.bord?c.bord.y0:DGE_HAUT,L=s.tr.map((t)=>{const q=s.res.fils[t.f],[x,y]=resXY(s,t.f,t.u)
let X=x,Y=y+(t.g==='souris'?2.6:1.4)*k
if(!(t.tombe>0))for(const n of[q[0],q[1]]){const P=s.res.pts[n],d=Math.hypot(x-P[0],y-P[1]),pile=P[2]===0||!!s.pts[n].petit// Chez l'ennemi, le long de son câble, contre le socle ; ailleurs, en contournant le point : elle peut le traverser.
if(s.pts[n].de!==PERSONNE&&!(c.amis?c.amis(s.pts[n].de,t.de):s.pts[n].de===t.de)){const e=resDir(s,t.f,n===q[0]?0.2:q[2]-0.2,n===q[0]?1:-1),R=(pile?Math.hypot(e[0]*17,e[1]*(e[1]>0?13:15)):9)*k,v=Math.max(0,R-d/3)
X+=e[0]*v;Y+=e[1]*v}else{const R=(pile?20:15)*k,v=borne(1-d/R,0,1),w=v*v*(3-2*v),O=dgeCote(c,s,n)
X+=O[0]*w;Y+=O[1]*w}}return[X,Y,t]})
const D=L.map(([x,y,t],i)=>{let dx=0,dy=0
L.forEach(([X,Y,o],j)=>{if(i===j||t.tombe>0||o.tombe>0)return
const vx=(x-X)/(15*k),vy=(y-Y)/(8.4*k),d=Math.hypot(vx,vy),w=borne(1-d,0,1)
if(!w)return
const z=d>0.02?[vx/d,vy/d]:[0,t.n<o.n?-1:1]
dx+=z[0]*w*5*k;dy+=z[1]*w*5*k})
return[borne(dx,-7*k,7*k),borne(dy,-6*k,6*k)]})
const pieds={}
L.forEach(([x,y,t],i)=>{pieds[t.n]=[x+D[i][0],Math.max(y+D[i][1],y0+dgeHaut(c,t.g)*0.9)]})
return pieds}
const dgeHaut=(c,g)=>DGE_TAILLE[g][0]*DGE_TAILLE[g][1]*dgeEch(c)*c.k
const dgePied=(c,s,t)=>{if(!c.pieds||!c.pieds[t.n])c.pieds=dgePieds(c,s);return c.pieds[t.n]||resXY(s,t.f,t.u)}// NOTE 2026-12-28 : deux troupes se battaient sans que rien ne bouge sur celle qui prenait le coup, on ne savait pas qui gagnait. `t.choc` (25) dit
// le coup reçu : elle blanchit et recule, deux fois plus loin si le coup était le bon.
const DGE_CHOC=6
const dgeUneTroupe=(c,s,a,t)=>{const[x,y]=dgePied(c,s,t),z=t.choc&&t.choc.t>0?t.choc:null,v=t.pv.reduce((n,w)=>n+Math.max(0,w),0)/Math.max(1,t.max*t.pv.length)
dgeTroupe(c,x,y,desQui(a,t.de),t.g,{sens:dgeVers(s,t),dir:resDir(s,t.f,t.u,t.sens*(t.dos?-1:1)),tetes:dgeTetesDe(t),cape:t.cape,obj:t.obj,k:dgeEch(c),serre:s.tr.some((q)=>q!==t&&q.de===t.de&&!(q.tombe>0)&&Math.hypot(dgePied(c,s,q)[0]-x,(dgePied(c,s,q)[1]-y)*1.6)<20*c.k),simple:a.players.length>6,sobre:s.tr.length>8,use:t.g!=='souris'&&v<0.34,blanc:z&&z.t>DGE_CHOC-3,recul:z&&a.motion!==0?(z.fort?4.4:2.2)*z.t/DGE_CHOC:0,leve:t.leve>0?Math.min(1,t.leve/signe(a,LEVE)):0,marche:!t.fixe,plafond:dgeBord(c,a).y0+5.6*c.k,nait:t.eveil>0&&!s.tours?Math.min(1,t.eveil/EVEIL):0,tombe:t.tombe>0?Math.min(1,t.tombe/PONT.chute):0,})}// Deux alliés qui se suivent vont à l'allure du plus rapide : le câble de remorque, sous tension, qui les relie dit pourquoi.
const dgeRubans=(c,s,a)=>{s.res.fils.forEach((z,f)=>{const L=s.tr.filter((t)=>t.f===f&&!t.tombe).sort((v,w)=>v.u-w.u)
for(let i=1;i<L.length;i++){const v=L[i-1],w=L[i]
if(v.sens!==w.sens||w.u-v.u>FILE.paire*s.res.e||w.u-v.u<0.5||!amis(a,v.de,w.de)||(v.de===w.de&&!(s.ensemble&&a.players.length===1)))continue
const P=autour(5).map((j)=>{const p=resXY(s,f,v.u+(w.u-v.u)*j/4);return[p[0],p[1]+(2.4+Math.sin(j/4*Math.PI)*2)*c.k]})
c.g.path(P,D.arc,0.9*c.k)}})}
/*
	* Où va chacune : un gros chevron clair au ras du fil, juste devant elle, qui avance dans le sens de sa marche. Celle qui se bat n'en a pas,
	* celle qui suit une autre de près non plus : la file entière va là où va sa tête.
	*/
const dgeRoutes=(c,s,a)=>{const l=[],k=c.k
for(const t of s.tr){if(t.tombe>0||t.leve>0||t.cible||t.eveil>0)continue
const m=t.sens*(t.dos?-1:1),L=long(s,t.f),dev=s.tr.some((o)=>o!==t&&o.f===t.f&&!o.tombe&&(o.u-t.u)*m>0&&(o.u-t.u)*m<s.res.e*1.7)
if(dev)continue
const d=resDir(s,t.f,t.u,m),[X,Y]=dgePied(c,s,t),e=((d[0]<0?-1:1)*d[0]*(d[0]*(d[0]<0?-1:1)>0.3?11:6.4)+3+(a.motion===0?1:(c.t*1.6+t.n*0.3)%1*3))*k
if((t.sens>0?L-t.u:t.u)<1)continue// Jamais sur un nœud ni une pile : le chevron barrait le visage de celui qui les tient.
const cx=X+d[0]*e,cy=Y-1.4*k+d[1]*e
if(s.res.pts.some((p)=>Math.abs(p[0]-cx)<12*k&&Math.abs(p[1]-cy)<11*k))continue
l.push([cx,cy,d])}const V=(e)=>l.map(([x,y,d])=>[[-2.4,-3.4],[0.9,0],[-2.4,3.4],[-0.4,3.4],[3.2,0],[-0.4,-3.4]].map((p)=>[x+(p[0]*d[0]-p[1]*d[1]+e)*k,y+(p[0]*d[1]+p[1]*d[0]+e)*k]))
for(const[e,col,v]of[[0.8,'#000000',0.45],[0,D.ecru,1]]){const P=V(e);c.g.alpha(v);for(let i=0;i<P.length;i+=8)c.g.poly(dgeUn(P.slice(i,i+8)),col)}c.g.alpha(1)}
function dgeRang(c,s,a){dgeBord(c,a)
dgeRoutes(c,s,a)
dgeRubans(c,s,a)
s.tr.map((t)=>[dgePied(c,s,t)[1],t]).sort((v,w)=>v[0]-w[0]||v[1].n-w[1].n).forEach((v)=>dgeUneTroupe(c,s,a,v[1]))// Avant les corps : posée par-dessus, la jauge d'un Blindé barrait le visage de son maître.
dgeCamps(c,s,a)
dgeVies(c,s,a)}// ---------- Tirs et chocs ----------
const DGE_VOL=9                            // pas de vol d'un tir : il arrive avec le coup
// Une décharge : traînée effilée à la couleur de qui tire, tête blanche. Elle pointe vers sa cible, on lit donc aussi sur qui.
const dgeDecharge=(c,x0,y0,x1,y1,q,v)=>{const g=c.g,k=c.k,T=lumTeinte(c,q),h=Math.max(1,Math.hypot(x1-x0,y1-y0)),ca=(x1-x0)/h,sa=(y1-y0)/h,d=Math.max(2*k,(h-3*k)*v),r=Math.min(d,17*k),x=x0+ca*d,y=y0+sa*d
g.blade(x,y,x-ca*r,y-sa*r,T.c,3.2*k,0);g.blade(x+ca*1.4*k,y+sa*1.4*k,x-ca*r*0.6,y-sa*r*0.6,'#ffffff',1.5*k,0)
lumLueur(c,x,y,7*k,T.lu,0.9)}// Des éclats effilés, tous d'un seul tracé, de longueurs très inégales : égales, elles font une étoile de dessin animé.
const dgeEclats=(x,y,r,n,graine,e=0.2)=>dgeUn(autour(n).map((i)=>{const w=(i+lumHasard(graine+i)*0.75)/n*DGE_TAU,z=lumHasard(graine+i*3+9),l=r*(0.42+0.58*z*z),P=(a,d)=>[x+Math.cos(a)*d,y+Math.sin(a)*d*0.88]
return[P(w-e,r*0.16),P(w,l),P(w+e,r*0.16)]}))// Deux files se heurtent : des étincelles aux deux couleurs et un cœur blanc.
function dgeChoc(c,x,y,q1,q2){const g=c.g,k=c.k
lumLueur(c,x,y,15*k,'#ffd9a0',0.8)
g.poly(dgeEclats(x,y,12*k,9,3),lumTeinte(c,q1).lu);g.poly(dgeEclats(x,y,12*k,9,41),lumTeinte(c,q2).lu);g.poly(dgeEclats(x,y,7.5*k,9,17,0.34),'#fff6e2')}const dgeVise=(c,s,ref)=>{const o=ref?lisCible(s,ref):null,t=o&&ref[0]==='t'?s.tr.find((q)=>q.n===+ref.slice(1)):null;if(t)[o.x,o.y]=dgePied(c,s,t);return o}
function dgeTirs(c,s,a){s.pts.forEach((p,n)=>{if(p.de===PERSONNE||p.t<=0||p.t>DGE_VOL)return
for(const ref of[p.vise,p.vise2]){const o=dgeVise(c,s,ref)
if(o){const[x,y]=resPt(s,n);dgeDecharge(c,x,y-9*c.k,o.x,o.y-6*c.k,desQui(a,p.de),1-p.t/DGE_VOL)}}})
for(const t of s.tr){if(t.g!=='herisson'||!t.cible||t.tombe||t.leve<=0||t.leve>DGE_VOL)continue
const o=dgeVise(c,s,t.cible),[x,y]=dgePied(c,s,t)
if(o&&Math.hypot(o.x-x,o.y-y)>18*c.k)dgeDecharge(c,x+dgeVers(s,t)*9.4*c.k,y-10.6*c.k,o.x,o.y-6*c.k,desQui(a,t.de),1-t.leve/DGE_VOL)}}// ---------- Effets : l'acier cède, le courant part, la fumée reste. Ni sang ni flamme. ----------
// Des plaques arrachées : elles partent en éventail vers le haut, tournent, retombent. Deux tracés en tout, une moitié prise par le projecteur,
// l'autre dans l'ombre : d'une seule teinte, on voyait des confettis.
const dgePlaques=(c,x,y,r,v,T,graine,n=6)=>{const l=[[],[]],w=1-(1-v)*(1-v)
for(let i=0;i<n;i++){const h=lumHasard(graine+i),a=-0.2-(i+0.5)/n*2.7,d=r*(0.3+1.1*h)*w,e=r*(0.13+0.15*lumHasard(graine+i+20))*(1-0.45*v),t=a+v*(3+4*h)*(i%2?1:-1),ca=Math.cos(t)*e,sa=Math.sin(t)*e,X=x+Math.cos(a)*d*1.2,Y=y+Math.sin(a)*d+r*0.9*v*v
l[i%2].push([[-1.5,-0.5],[0.5,-0.8],[1.4,0.2],[-0.4,0.7]].map((p)=>[X+p[0]*ca-p[1]*sa,Y+p[0]*sa+p[1]*ca]))}c.g.alpha(1-v*v*v);c.g.poly(dgeUn(l[1]),T.lo);c.g.poly(dgeUn(l[0]),T.cl);c.g.alpha(1)}// Une onde au ras de la dalle, à huit pans comme les socles.
const dgeOnde=(c,x,y,r,e,col,k)=>{if(k<=0.02)return;c.g.alpha(borne(k,0,1));c.g.path(lumOct(x,y,r,r*0.6),col,e,true);c.g.alpha(1)}// Des tirets couchés sur un ovale, d'épaisseur 2 e ; plein : la part allumée ; ky l'aplatit au sol.
const dgeCerne=(x,y,r,n,e,plein,a0,ky=1)=>dgeUn(autour(n).map((i)=>{const t0=a0+(i+0.5-plein/2)/n*DGE_TAU,t1=a0+(i+0.5+plein/2)/n*DGE_TAU,P=(t,d)=>[x+Math.cos(t)*d,y+Math.sin(t)*d*ky]
return[P(t0,r-e),P(t1,r-e),P(t1,r+e),P(t0,r+e)]}))// Durée de chaque effet, en part de la vie d'un effet. Un nom inconnu se montre en gerbe d'étincelles : un module qui en ajoute un ne casse rien.
const DGE_FX={defait:1,chute:1,creve:0.8,coupe:0.7,pris:1,deroule:1,souffle:0.8,revient:0.9,recoud:0.9,laine:1,gagne:0.9,or:1,boite:1,objet:0.8,prefere:1,etourdi:0.6,choc:0.36,pique:0.36,crachat:0.7,fend:0.7,mord:0.6,etui:0.7,envol:0.9,poussiere:0.7,autre:0.5}// Ceux qui se dessinent sous les nombres et les corps (80).
const DGE_DEBRIS={defait:1,chute:1,creve:1,deroule:1,etui:1,fend:1,poussiere:1}// Le nom qu'un autre module donne à la même image.
const DGE_FX_DIT={cape:'prefere',piece:'or',sorti:'deroule',noue:'pris',gris:'creve',maille:'chute',vole:'gagne',sauvee:'prefere',couche:'fend',bague:'fend',poudre:'poussiere',eclot:'creve',essuie:'recoud',perdue:'deroule'}// La charge qui voyage : un éclat de plasma à la couleur de sa pile, son cœur blanc.
const dgeCharge=(c,x,y,r,q)=>{const T=lumTeinte(c,q);lumLueur(c,x,y,r*2.8,T.lu,0.9);c.g.circle(x,y,r,q.color);c.g.circle(x-r*0.15,y-r*0.15,r*0.5,T.coeur)}
const DGE_FX_FAIT={// Une machine cède : l'éclair, sa carrosserie en morceaux à sa couleur, la fumée qui reste.
defait:(c,x,y,q,v,i)=>{const k=c.k,T=lumTeinte(c,q),f=1-v,Y=y-5*k
lumFumee(c,x,Y,7*k,v,i+3,0.6);lumLueur(c,x,Y,15*k,T.lu,0.8*f)
dgePlaques(c,x,Y,13*k,v,T,i*7+2)
if(v<0.5){lumLueur(c,x,Y,7*k,'#fff2d8',1-2*v);lumEtincelles(c,x,Y,9*k,1-2*v,T.lu,i*5+1,c.leger?2:3)}},// Tombée du pont : les mêmes morceaux, plus bas à chaque image, et un arc qui la suit.
chute:(c,x,y,q,v,i)=>{const k=c.k,T=lumTeinte(c,q),Y=y+13*v*v*k;lumLueur(c,x,Y,11*k,T.lu,0.7*(1-v));dgePlaques(c,x,Y,10*k,v,T,i*5+4,5);lumArc(c,x-5*k,Y,x+5*k,Y-3*k,T.lu,Math.floor(c.t*9)+i,0.8*k*(1-0.5*v),3)},creve:(c,x,y,q,v)=>{const k=c.k,Y=y-4*k;lumLueur(c,x,Y,11*k,D.danger,0.9*(1-v));dgePlaques(c,x,Y,10*k,v,LUM_ROUILLE,11,5);if(v<0.6)lumEtincelles(c,x,Y,8*k,1-v/0.6,D.danger,6,4)},// Le câble claque : un trait de lumière en travers, puis la gerbe des deux bouts.
coupe:(c,x,y,q,v)=>{const g=c.g,k=c.k,l=17*k,f=1-v
lumLueur(c,x,y,17*k,D.arc,0.9*f)
if(v<0.4){const w=2.6*k*(1-v*2);g.blade(x,y,x+l,y-l*0.8,'#ffffff',w,0);g.blade(x,y,x-l,y+l*0.8,'#ffffff',w,0)}lumEtincelles(c,x,y,(8+6*v)*k,f,D.ambre,4,6)},// Un nœud change de maître : sa couleur part de lui et court sur la dalle, deux ondes l'une après l'autre.
pris:(c,x,y,q,v)=>{const k=c.k,T=lumTeinte(c,q);lumFlaque(c,x,y,24*k,T.c,0.8*(1-v));for(const d of[0,0.22]){const w=borne((v-d)/0.78,0,1);if(w>0||!d)dgeOnde(c,x,y+1.5*k,(10+13*w)*k,(2-1.4*w)*k,d?T.coeur:T.lu,1.15*(1-w))}},// Une pile vidée : la plus grosse perte du jeu, la seule qui souffle tout autour d'elle.
deroule:(c,x,y,q,v,i)=>{const k=c.k,T=lumTeinte(c,q),f=1-v,Y=y-5*k
dgeOnde(c,x,y,(10+26*v)*k,(3.4-2.8*v)*k,T.lu,f);lumFumee(c,x,Y,14*k,v,i+9,0.8);lumLueur(c,x,Y,32*k,T.lu,0.85*f)
dgePlaques(c,x,Y,24*k,v,T,i*9+5,9)
if(v<0.55){const w=1-v/0.55;lumLueur(c,x,Y,14*k,'#fff2d8',w);lumEtincelles(c,x,Y,19*k,w,T.lu,i+2,5)}},souffle:(c,x,y,q,v)=>{const k=c.k;lumFlaque(c,x,y,30*k,D.arc,0.5*(1-v));dgeOnde(c,x,y,(8+25*v)*k,(3.4-2.8*v)*k,D.arc,1.1*(1-v));dgeOnde(c,x,y,(4+18*v)*k,0.7*k,D.lisere,0.7*(1-v))},// Il revient : une colonne de lumière à sa couleur se resserre sur l'endroit où il se pose.
revient:(c,x,y,q,v)=>{const g=c.g,k=c.k,T=lumTeinte(c,q),w=(13-9*v)*k,f=Math.sin(Math.PI*(0.25+0.75*v))
g.alpha(borne(0.55*f,0,1));g.fade([[x-w*0.6,y-34*k],[x+w*0.6,y-34*k],[x+w,y],[x-w,y]],D.nuit,T.lu,DGE_TAU/4);g.alpha(1)
lumFlaque(c,x,y,22*k,T.lu,0.9*f);dgeOnde(c,x,y,(25-15*v)*k,1.6*k,T.lu,1)},recoud:(c,x,y,q,v)=>{const k=c.k,f=1-v;lumLueur(c,x,y-7*k,11*k,D.sauge,0.7*f);c.g.alpha(borne(1.6*f,0,1));lumArc(c,x-5*k,y-4*k,x+5*k,y-9*k,D.sauge,Math.floor(c.t*9),k,2.6);lumEtincelles(c,x,y-7*k,6*k,f,D.sauge,Math.floor(x+y),5);c.g.alpha(1)},or:(c,x,y)=>{lumLueur(c,x,y-4*c.k,11*c.k,D.or,0.5);c.g.picto('gold',x,y-4*c.k,5*c.k)},       // la même pièce dans tous les jeux (D-298)
laine:(c,x,y,q)=>dgeCharge(c,x,y-3*c.k,2.8*c.k,q),// La charge volée arrive : elle monte à côté de ma pile avec son plus, jamais sur le visage de qui s'y tient.
gagne:(c,x,y,q,v)=>{const k=c.k,X=x-16*k,Y=y-(3+12*v)*k,T=lumTeinte(c,q)
lumFaisceau(c,X,Y+1*k,DGE_TAU/4,13*k,T.lu,0.5*(1-v));dgeCharge(c,X,Y,3.7*k,q);c.g.poly(dgePlus(X-9*k,Y,3.7*k,1.05*k),T.coeur)},// La caisse blindée s'ouvre : ses tôles violettes sautent, la lumière en sort.
boite:(c,x,y,q,v)=>{const k=c.k,f=1-v,Y=y-6*k;lumLueur(c,x,Y,21*k,D.violet,0.9*f);dgePlaques(c,x,Y,16*k,v,LUM_VIOLET,3,8);lumEtincelles(c,x,Y,12*k,f,D.violet,8,5)},objet:(c,x,y,q,v)=>{const k=c.k;lumLueur(c,x,y-4*k,13*k,D.violet,1-v);dgeOnde(c,x,y,(6+11*v)*k,(1.8-1.2*v)*k,D.violetHi,1.1*(1-v));lumEtincelles(c,x,y-4*k,8*k,1-v,D.violet,5,4)},// Elle est renforcée : les deux chevrons d'or de sa coque montent d'elle.
prefere:(c,x,y,q,v)=>{const k=c.k,f=1-v;lumLueur(c,x,y-8*k,15*k,D.or,0.7*f);c.g.alpha(borne(1.8*f,0,1));for(const j of[0,1]){const Y=y-(5+13*v+j*5)*k,w=6*k,h=3.6*k,e=2.2*k;c.g.poly([[x-w,Y+h],[x,Y],[x+w,Y+h],[x+w,Y+h+e],[x,Y+e],[x-w,Y+h+e]],j?D.or:'#c98f1c')}c.g.alpha(1)},etourdi:(c,x,y,q,v)=>{const k=c.k,z=Math.floor(c.t*10),Y=y-6*k;lumLueur(c,x,Y,14*k,D.arc,0.8*(1-v));for(const d of[-1,1])lumArc(c,x+d*9*k,Y+5*k,x-d*2*k,Y-8*k,D.ambre,z+d,0.9*k*(1-0.5*v),3)},choc:(c,x,y,q)=>dgeChoc(c,x,y-7*c.k,q,{color:D.ecru}),pique:(c,x,y,q,v)=>{const T=lumTeinte(c,q),k=c.k;lumLueur(c,x,y-7*k,11*k,T.lu,0.9*(1-v));lumLueur(c,x,y-7*k,4.5*k,'#ffffff',1-v);lumEtincelles(c,x,y-7*k,7*k,1-v,T.lu,7,5)},crachat:(c,x,y,q,v)=>{const k=c.k;lumLueur(c,x,y-3*k,10*k,D.ambre,0.9*(1-v));lumEtincelles(c,x,y-3*k,(6+4*v)*k,1-v,D.danger,2,6)},fend:(c,x,y,q,v)=>{const k=c.k,Y=y-7*k;dgePlaques(c,x,Y,14*k,v,LUM_ACIER,17,4);lumEtincelles(c,x,Y,8*k,1-v,D.ambre,9,4)},mord:(c,x,y,q,v)=>{const k=c.k;lumLueur(c,x,y,14*k,D.danger,0.8*(1-v));lumEtincelles(c,x,y,(10+4*v)*k,1-v,D.danger,12,6)},etui:(c,x,y,q,v)=>dgePlaques(c,x,y-6*c.k,11*c.k,v,LUM_ACIER,23,2),// Un nuage gris, éclairé : une fumée noire sur la dalle noire ne se voyait pas.
poussiere:(c,x,y,q,v)=>{for(const d of[-1,0,1])lumLueur(c,x+d*(3+7*v)*c.k,y-(d?2+3*v:4+8*v)*c.k,(7+4*v)*c.k,'#8596a6',0.5*(1-v))},envol:(c,x,y,q,v)=>DGE_FX_FAIT.poussiere(c,x,y-14*v*c.k,q,v),autre:(c,x,y,q,v)=>{const col=q.id>=0?lumTeinte(c,q).lu:D.arc,k=c.k;lumLueur(c,x,y-3*k,8*k,col,0.7*(1-v));lumEtincelles(c,x,y-3*k,(5+3*v)*k,1-v,col,3,5)},}
function dgeEffet(c,s,a,e){const nom=DGE_FX_FAIT[e.g]?e.g:DGE_FX_DIT[e.g]||'autre',q=desQui(a,e.id)
const v=a.motion===0?0.5:(1-e.t/FX_T)/DGE_FX[nom]
if(v<0||v>1)return
let x=e.x,y=e.y// Ce qui revient à quelqu'un y va : l'énergie volée et la pièce filent à sa pile, en cloche.
if((nom==='or'||nom==='laine')&&e.id>=0&&s.pl[e.id]){const[X,Y]=resPt(s,s.pl[e.id].chez),w=v*v*(3-2*v)
x+=(X-x)*w;y+=(Y-y)*w-Math.sin(Math.PI*w)*12*c.k}// Sur une pile, les points de reprise montent à côté : dessus, ils barraient son nombre.
if(nom==='recoud'&&s.res.pts.some((p)=>p[2]===0&&Math.abs(p[0]-x)<10&&Math.abs(p[1]-y)<10))x+=(x>dgeOvale(c,s)[0]?-17:17)*c.k
if(nom==='boite'&&dgeObjetGagne(c,s,a,e,v))return
DGE_FX_FAIT[nom](c,x,y,q,v,e.id<0?0:e.id)
if(e.g==='noue'&&!s.ensemble&&s.rythme<2&&e.id>=0&&s.pl[e.id])dgeGain(c,s,a,e,v)}// Ce qu'on gagne part de l'endroit où on l'a gagné et file vers soi : la chose elle-même et son nombre (D-495). Il s'arrête au
// tiers du chemin, jamais sur un visage ni sur un pseudo. Un nœud pris rend de l'énergie, et rien ne le disait ; la boîte ouverte lançait des perles, pas l'objet gagné.
const dgeVersMoi=(c,s,a,e,v)=>{const m=dgeGens(c,s,a).find((z)=>z.p.id===e.id),w=borne((v-0.4)/0.6,0,1),d=w*w*(3-2*w)*0.32,y0=e.y-(12+6*Math.min(1,v*3))*c.k
return m?[e.x+(m.X-e.x)*d,y0+(m.Y-dgeU(c)*0.7-y0)*d]:[e.x,y0]}
function dgeGain(c,s,a,e,v){const g=c.g,[x,y]=dgeVersMoi(c,s,a,e,v),B=dgeBord(c,a),cale=(l)=>[borne(l[0],B.x0+13,B.x1-13),borne(l[1],B.y0+7,B.y1-7)]// Le nombre d'une pile et un pseudo passent avant : il s'écarte, et se tait s'il n'a nulle part où se lire. La fiche bat aussi.
// NOTE 2026-12-29 : il couvrait le nœud qu'on venait de prendre, la troupe qui l'avait pris et, à huit, un joueur entier.
const lieu=[[0,0],[0,-9],[-20,-5],[20,-5],[0,-18],[-26,6],[26,6],[0,24],[-32,-12],[32,-12]].map((d)=>cale([x+d[0],y+d[1]])).find((l)=>dgeVide(c,s,a,l[0],l[1],9.4,4.6))
if(!lieu)return
const[X,Y]=lieu
dgeTole(c,X,Y,9.6,4.8,desQui(a,e.id).color,'bas');g.text('+'+ENERGIE.prise,X-7.8,Y-2.9,D.ecru,{size:0.74});g.poly(dgeEclair(X+5,Y-0.3,3.7),D.ambre)}function dgeObjetGagne(c,s,a,e,v){const f=e.id>=0?s.pl[e.id]:null
if(!f||!f.obj)return false
const[x,y]=dgeVersMoi(c,s,a,e,v)
dgeObjet(c,x,y,(8.4-2*v)*Math.max(1,c.k),f.obj)
return true}// Une plaque de tôle centrée sur (x, y), de demi-largeur w et de demi-hauteur h : tout ce qui se lit à côté d'un joueur est posé dessus. Dessinée
// autour de l'origine : elle suit quelqu'un, et son dégradé se garde.
const dgeTole=(c,x,y,w,h,col,bord)=>{c.g.push();c.g.translate(x,y);lumPlaque(c,-w,-h,2*w,2*h,col,bord);c.g.pop()}// ---------- Les personnages ----------
const dgeLa=(f)=>f&&!f.sorti// On marche À CÔTÉ de son fil, du côté du milieu : sur le fil, un corps cachait la pile, le nœud et l'armée qui passait, et à huit on
// ne voyait plus que huit bonshommes. L'écart suit l'ovale du réseau, sans jamais sauter ; un brin à sa couleur dit où l'on tient.
// Le petit pas de côté laisse libre le fil qui part de la pile vers le milieu. En aventure, la carte est carrée : on se tient
// sous son fil, et au-dessus sur la dernière rangée, où le bois est trop près.
// L'ovale se mesure sur les points eux-mêmes : la carte se resserre dans le terrain que laissent les fiches.
const dgeOvale=(c,s)=>{if(!c.ovale){const X=s.res.pts.map((p)=>p[0]),Y=s.res.pts.map((p)=>p[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y);c.ovale=[(x0+x1)/2,(y0+y1)/2,Math.max(20,(x1-x0)/2),Math.max(20,(y1-y0)/2)]}return c.ovale}
const dgeEcart=(c,s,x,y,haut)=>{const u=dgeU(c),[cx,cy,rw,rh]=dgeOvale(c,s)// Dès cinq dans l'aventure, une place sur deux se tient au-dessus : en file du même côté, huit corps cachaient le fil et tout ce qui y passe.
if(s.av&&haut&&y-cy>-rh*0.7)return[u*-0.25,u*-0.8]
if(s.av)return[u*0.25,u*(0.95-1.75*borne((y-cy-rh*0.6)/(rh*0.4),0,1))]
const px=(x-cx)/rw,py=(y-cy)/rh,ax=Math.abs(px),ay=Math.abs(py),loin=Math.pow(ax*ax*ax+ay*ay*ay,1/3)
const w=borne((loin-0.55)/0.35,0,1),nx=-Math.sign(px)*ax*ax/rw,ny=-Math.sign(py)*ay*ay/rh,n=Math.hypot(nx,ny)||1,X=nx/n,Y=ny/n
return[(X*0.95-Y*0.5)*u*w,(Y*(Y>0?1.12:0.86)+X*0.3)*u*w]}
/*
	* La place des pseudos, choisie pour tous ensemble. Dans l'ordre : jamais sur un autre pseudo, ni sur le nombre d'une pile, ni sur la vie d'un boss ;
	* ensuite, le moins possible sur un engin, puis au plus près de son corps. S'il n'y a vraiment aucune place, il s'efface un instant : la couleur, le
	* signe et la fiche disent encore qui c'est, un nom posé sur un autre n'en dit aucun des deux.
	* NOTE 2026-12-29 (D-552) : choisie à neuf à chaque image, elle changeait de côté d'un coup, 14 à 22 fois par minute et par joueur, pendant que le
	* corps ne bougeait pas. Le dessin ne retient rien : la place vit dans la partie, s.noms[id] = [x, y où il est écrit, x, y de la place choisie,
	* son rang (-1 : aucune), force de 0 à 1, attente, côté par où il contourne, x, y du joueur sur son câble quand elle l'a été], avancée à chaque pas (dgeNomsPas). Aucune règle ne la lit, et la hauteur du Skin
	* n'y entre jamais (U12) : elle s'ajoute au dessin.
	* NOTE 2026-12-29 : chacun choisissait à son tour, tout n'était qu'un prix, et en glissant ils se traversaient : « MAX » couvrait « ANNA », la vie de
	* l'Araignée et, à huit, un nom long mordait sur le nombre d'une pile. Et il était tenu à son corps, qui le traînait par-dessus tout : il a sa propre place
	* sur la dalle, et suit.
	*/
const DGE_NOM={glisse:2.4,tous:4,garde:2,tete:0.62,fondu:0.17,attend:30}// Ce que couvre un pilote dans son engin, échappements et étrave compris : la boîte du Skin seul laissait un nom se poser sur sa coque ou sur celle du voisin.
const dgeCorps=(m,u,k)=>[m.X,m.Y+2*k-0.12*u,u*0.64,u*0.62]// La taille où le noyau écrit un pseudo dans un jeu à fiches sans contour (tagSize, D-616) : crue plus grande, le signe de sa place flottait loin de lui.
const dgeNomTaille=(a)=>(a.players.length>4?0.72:0.82)// Ce qu'il prend à gauche de son milieu, signes compris, et à droite.
const dgeNomMesure=(m,a)=>{const t=dgeNomTaille(a),l=Math.min(8,m.p.name.length)*3*t;m.nomT=t;m.nomD=l+2.5;m.nomG=l+(a.side(m.p.id)>=0?14:7);return m}// La boîte d'un nom écrit en (x, y), sa pastille, le signe de sa place et celui du camp compris : [milieu x, y, demi-largeur, demi-hauteur].
const dgeNomBoite=(m,x,y)=>[x+(m.nomD-m.nomG)/2,y+0.5*m.nomT,(m.nomG+m.nomD)/2,3.5*m.nomT+1.5]// Le plus bas où un nom s'écrit : le noyau garde neuf points sous lui (g.tag). Crue plus basse, sa place était remontée au dessin, sur le nombre d'à côté.
const dgeNomBas=(B)=>Math.min(B.y1-6,167.6)
const dgeTouche=(A,B,e)=>Math.abs(A[0]-B[0])<A[2]+B[2]+e&&Math.abs(A[1]-B[1])<A[3]+B[3]+e// Ce qu'un nom ne couvre jamais : le nombre d'une pile, la vie d'un boss, le ruban du bas, qui se dessine après les noms et en cachait un (Y41).
const dgeNomsDurs=(c,s,a)=>{const l=desEtiquettes(c,s).map((q)=>q.slice(0,4)),ruban=s.av?(a.players.length>4?AV.reprises*7+3:0):s.phase===0&&s.jour.length?s.jour.length*6.7+12:0
if(s.av)for(const m of s.mi)if(mitGros(m)){const[x,y]=resLieu(s,m),p=bosPlace(c,m.g,m.etat,x,y);l.push([p.x,p.vie,24*c.k,4.4*c.k])}if(ruban)l.push([c.F.cx,c.F.y+c.F.h-6.8,ruban,6.8])
return l}// Le chemin droit d'une boîte jusqu'en (x, y) heurte-t-il q ? Une place dont le chemin est barré vaut moins : le nom devrait s'éteindre pour y aller.
const dgeBarre=(b,x,y,q)=>{let v=0,w=1
for(const[p,d,r]of[[b[0]-q[0],x-b[0],b[2]+q[2]],[b[1]-q[1],y-b[1],b[3]+q[3]]]){if(Math.abs(d)<0.01){if(Math.abs(p)>=r)return false;continue}const A=(-r-p)/d,C=(r-p)/d
v=Math.max(v,Math.min(A,C));w=Math.min(w,Math.max(A,C))}return v<w}
const dgeNomsPlace=(c,s,a,L,vues)=>{const u=dgeU(c)
for(const m of L){const tenu=s.noms&&s.noms[m.p.id]
dgeNomMesure(m,a);m.nomL=m.nomG;m.nomV=tenu?tenu[5]:1
if(!tenu||c.choisit)continue
m.nomX=tenu[0];m.nomY=tenu[1]}if(c.choisit||!s.noms||L.some((m)=>!s.noms[m.p.id]))dgeNomsChoix(c,s,a,L,vues)// Un petit Skin ne laisse pas son nom flotter : au-dessus de lui, il descend de ce qui lui manque, tant que rien n'est dessous.
else{const durs=dgeNomsDurs(c,s,a),ou=L.map((m)=>dgeNomBoite(m,m.nomX,m.nomY))
L.map((m,i)=>i).sort((i,j)=>ou[j][1]-ou[i][1]).forEach((i)=>{const m=L[i],b=ou[i]
let bas=borne(((m.Y-m.nomY)/u-0.7)/0.3,0,1)*(DGE_NOM.tete-borne(Math.abs(m.p.haut||0.5),0.42,0.62))*u
if(bas<0.1)return
for(const q of durs.concat(ou))if(q!==b&&q[1]>b[1]&&Math.abs(q[0]-b[0])<q[2]+b[2])bas=Math.min(bas,Math.max(0,q[1]-q[3]-b[1]-b[3]))
m.nomY+=bas;b[1]+=bas})}for(const m of L)m.sous=m.nomY>m.Y-u*0.2}// Les places d'un nom autour de son corps : contre lui d'abord, puis de plus en plus loin sur la dalle, où un trait le relie à lui.
const DGE_NOM_COTES=[0,0.6,-0.6,1,-1,1.4,-1.4]
function dgeNomsChoix(c,s,a,L,vues){const u=dgeU(c),k=c.k,B=dgeBord(c,a),durs=dgeNomsDurs(c,s,a),mous=vues.map((q)=>[q[0],q[1],q[2]*0.7,q[2]*0.7,1.6])// La tête du maître, au milieu d'un nœud ou d'une pile, dit à qui il est ; l'objet d'une boîte, ce qu'on y gagne.
s.res.pts.forEach((q,n)=>{if(q[2]===0)mous.push([q[0],q[1]-9*k,9*k,13*k,3.5]);else if(q[2]===2)mous.push([q[0],q[1],9*k,9*k,1.4]);else if(s.pts[n].de!==PERSONNE)mous.push([q[0],q[1],5*k,5*k,0.7])})
for(const q of s.tr)if(!(q.tombe>0)){const[x,y]=dgePied(c,s,q);mous.push([x,y-4.4*k,5*k,3.5*k,0.9])}// Ni sur le compte à rebours d'un pont coupé : aux tours, personne ne bouge et il y restait caché.
for(const w of s.ponts)if(w.etat===2){const z=desSur(desLien(s,w.f),0.5);mous.push([z[0],z[1],6,5,1.6])}// Pour chacun, les places qui ne couvrent rien d'interdit, la meilleure en tête.
const P=L.map((m)=>{const tenu=s.noms&&s.noms[m.p.id],w=m.nomG,haut=m.tete-7,bas=m.sol+0.5*u+5,l=[],corps=L.map((n)=>[...dgeCorps(n,u,k),n===m?4:5]),ici=tenu&&tenu[5]>0&&dgeNomBoite(m,tenu[0],tenu[1])
const murs=ici?durs.concat(L.filter((n)=>n!==m&&s.noms[n.p.id]&&s.noms[n.p.id][5]>0).map((n)=>dgeNomBoite(n,s.noms[n.p.id][0],s.noms[n.p.id][1]))):[]
;[bas,haut,m.Y-u*0.35,bas+9,haut-9,bas+18,haut-18,bas+27].forEach((y,i)=>DGE_NOM_COTES.forEach((d,z)=>{if(y<B.y0+6||y>dgeNomBas(B)||(i===2&&z<5))return
const j=i*7+z,x=borne(m.X+(i===2?Math.sign(d)*(w+u*0.5):d*w),B.x0+m.nomG+2,B.x1-2-m.nomD),b=dgeNomBoite(m,x,y)
if(durs.some((q)=>dgeTouche(b,q,1)))return
let prix=0.035*Math.hypot((x-m.X)*0.7,y-m.Y+u*0.3)+(y<m.Y?0.4:0)-(tenu&&tenu[4]===j?DGE_NOM.garde:0)
for(const liste of[corps,mous])for(const q of liste){const X=q[2]+b[2]-Math.abs(q[0]-b[0]),Y=q[3]+b[3]-Math.abs(q[1]-b[1]);if(X>0&&Y>0)prix+=q[4]*Math.min(1,X/8)*Math.min(1,Y/5)}if(murs.some((q)=>dgeBarre(ici,b[0],b[1],q)))prix+=1.2// Son trait non plus ne barre pas le nombre d'une pile ni la vie d'un boss : on y lisait un chiffre rayé.
if(durs.some((q)=>dgeBarre([m.X,m.Y-0.3*u,0,0],x,y,q)))prix+=1
l.push([prix,x,y,j,b])}))
return l.sort((v,z)=>v[0]-z[0]||v[3]-z[3])})// Chacun part de la place qu'il tient ; puis, tour à tour, il prend la meilleure que les autres laissent, jusqu'à ce que plus rien ne bouge.
const pris=P.map((l,i)=>{const v=s.noms&&s.noms[L[i].p.id];return(v&&v[5]>0&&l.find((q)=>q[3]===v[4]))||l[0]||null})
const gene=(q,i,sauf)=>pris.findIndex((r,z)=>z!==i&&z!==sauf&&r&&dgeTouche(q[4],r[4],1))
for(let tour=0,bouge=true;tour<5&&bouge;tour++){bouge=false
P.forEach((l,i)=>{const q=l.find((r)=>gene(r,i)<0);if(q&&q!==pris[i]&&(!pris[i]||gene(pris[i],i)>=0||q[0]<pris[i][0]-0.001)){pris[i]=q;bouge=true}})}// Plus de place pour lui : un voisin, et un seul, se pousse. Sinon il s'efface.
P.forEach((l,i)=>{if(pris[i]&&gene(pris[i],i)<0)return
let moins=Infinity,deux=null
for(const q of l){const z=gene(q,i),r=z>=0&&gene(q,i,z)<0&&P[z].find((v)=>!dgeTouche(v[4],q[4],1)&&gene(v,z,i)<0)
if(r&&q[0]+r[0]<moins){moins=q[0]+r[0];deux=[z,q,r]}}pris[i]=deux&&deux[1]
if(deux)pris[deux[0]]=deux[2]})
L.forEach((m,i)=>{const q=pris[i];m.nomJ=q?q[3]:-1;m.nomX=q?q[1]:borne(m.X,B.x0+m.nomG+2,B.x1-2-m.nomD);m.nomY=q?q[2]:borne(m.sol+0.5*u+5,B.y0+6,dgeNomBas(B));if(!q&&!(s.noms&&s.noms[m.p.id]))m.nomV=0})}// Un pas de la partie : tous les quatre pas les places se rechoisissent, celle qu'on tient gardant l'avantage ; à chaque pas un nom glisse vers la sienne,
// en contournant les autres et les nombres. S'il n'y arrive pas, il s'éteint là où il est et se rallume là où il va : jamais par-dessus quoi que ce soit.
function dgeNomsPas(s,a){if(!s.res||s.scene>0)return
if(!s.noms){s.noms=s.pl.map(()=>null);s.nomsPas=0}const choisit=s.nomsPas%DGE_NOM.tous===0||a.players.some((p)=>dgeLa(s.pl[p.id])&&!s.noms[p.id])
s.nomsPas=(s.nomsPas+1)%DGE_NOM.tous
const c=desContexte(null,s,a),rond=(v)=>Math.round(v*100)/100
c.choisit=choisit// Entre deux choix, la place suit le joueur sur son câble : replacer les huit corps à chaque pas coûtait plus que tout le reste.
const L=choisit?dgeGens(c,s,a):a.players.filter((p)=>dgeLa(s.pl[p.id])).map((p)=>dgeNomMesure({p},a))
if(choisit){s.pl.forEach((f,id)=>{if(!L.some((m)=>m.p.id===id))s.noms[id]=null})
for(const m of L){const id=m.p.id,x=rond(m.nomX),y=rond(m.nomY),v=s.noms[id]||(s.noms[id]=[x,y,x,y,0,m.nomJ<0?0:1,0,0,0,0]),q=resLieu(s,m.f);v[4]=m.nomJ;if(m.nomJ>=0){v[2]=x;v[3]=y;v[8]=rond(q[0]);v[9]=rond(q[1])}}}const durs=dgeNomsDurs(c,s,a),ou=L.map((m)=>{const v=s.noms[m.p.id];return dgeNomBoite(m,v[0],v[1])}),B=dgeBord(c,a)
L.forEach((m,i)=>{// Ce qu'il couvrirait d'interdit, en profondeur ; heurt garde la première chose touchée.
let heurt=null
const v=s.noms[m.p.id],pese=(x,y)=>{const b=dgeNomBoite(m,x,y)
let n=0
heurt=null
const voit=(q)=>{const p=Math.min(q[2]+b[2]-Math.abs(q[0]-b[0]),q[3]+b[3]-Math.abs(q[1]-b[1]));if(p>0.05){n+=p;heurt=heurt||q}}
durs.forEach(voit);ou.forEach((q,z)=>{if(z!==i&&s.noms[L[z].p.id][5]>0)voit(q)})
return n}
const va=(x,y)=>{v[0]=rond(x);v[1]=rond(y);ou[i]=dgeNomBoite(m,v[0],v[1])},lieu=resLieu(s,s.pl[m.p.id]),X=borne(v[2]+lieu[0]-v[8],B.x0+m.nomG+2,B.x1-2-m.nomD),Y=borne(v[3]+lieu[1]-v[9],B.y0+6,dgeNomBas(B))// Il ne s'éteint que s'il couvre quelque chose sans avoir où aller, ou pour se rallumer à une place déjà libre ; sinon il reste lisible où il est.
const seul=v[4]<0,couvre=pese(v[0],v[1])>1
if(seul?couvre:v[6]>DGE_NOM.attend&&(couvre||pese(X,Y)===0)){v[5]=Math.max(0,rond(v[5]-DGE_NOM.fondu))
if(v[5]>0||seul)return
v[6]=0}if(v[5]===0){if(!seul&&pese(X,Y)===0)va(X,Y);else if(couvre)return}v[5]=Math.min(1,rond(v[5]+DGE_NOM.fondu))
if(seul)return
const dx=X-v[0],dy=Y-v[1],d=Math.hypot(dx,dy),la=pese(v[0],v[1]),n=Math.min(DGE_NOM.glisse,d)
if(d<0.02){v[6]=la>1?v[6]+6:0;v[7]=0;return}// Un pas ne couvre rien de plus ; quelque chose est venu sur lui : il en sort.
// Ni hors de la dalle : en contournant une pile par le bas il en sortait, le noyau le ramenait à l'écran et l'écrivait sur le nombre.
const dans=(x,y)=>x>=B.x0+m.nomG+1.9&&x<=B.x1-1.9-m.nomD&&y>=B.y0+5.9&&y<=dgeNomBas(B)+0.1
const passe=(x,y)=>{if(!dans(x,y)&&dans(v[0],v[1]))return false;const p=pese(x,y);return p===0||p<la-0.01}
if(passe(v[0]+dx/d*n,v[1]+dy/d*n)){v[6]=Math.max(0,v[6]+(la>1?6:d>45?2:-1));va(v[0]+dx/d*n,v[1]+dy/d*n);return}v[6]+=la>1?6:1// Du côté le plus court de ce qui barre, et toujours le même jusqu'au bout : sinon il hésitait devant un coin.
if(!v[7])v[7]=dx*(heurt[1]-ou[i][1])-dy*(heurt[0]-ou[i][0])>0?-1:1
for(const z of[0.5,1,1.57,2.1]){const q=Math.atan2(dy,dx)+z*v[7],x=v[0]+Math.cos(q)*n,y=v[1]+Math.sin(q)*n;if(passe(x,y)){va(x,y);return}}v[6]++;v[7]=-v[7]})}// Où chacun se dessine, et de quel côté va son jeton. Deux corps à la même place s'écartent à mesure qu'ils se rapprochent, toujours du
// même côté l'un de l'autre (l'ordre des places) : rien ne saute quand ils se croisent. Calculé une fois par image, gardé dans c.
// En aventure, tout le monde se bat autour de la même pile : sa colonne, le nombre du mode, disparaissait sous deux corps. Celui qui passe devant s'écarte,
// du plus court ; juste au milieu, toujours du même côté, pour ne pas sauter. Pas en battle : à huit, il irait cacher son voisin (mesuré, test-noeuds-clarte).
const dgeLaisse=(m,q,u)=>{const dx=m.X-q[0],dy=m.Y-0.18*u-q[1],ox=q[2]+u*0.8-Math.abs(dx),oy=q[3]+u*0.62-Math.abs(dy)
if(ox<=0||oy<=0)return
if(ox<oy*1.6||Math.abs(dy)<2)m.X+=(Math.abs(dx)<3?(m.p.id%2?1:-1):Math.sign(dx))*ox*Math.min(1,oy/6)
else m.Y+=Math.sign(dy)*oy*Math.min(1,ox/6)}
const dgeGens=(c,s,a)=>{if(c.gens)return c.gens
const B=dgeBord(c,a),mx=(B.x0+B.x1)/2,u=dgeU(c),k=c.k,L=a.players.filter((p)=>dgeLa(s.pl[p.id])).map((p)=>{const f=s.pl[p.id],[x0,y0]=resLieu(s,f),tire=!s.tours&&f.assis>0&&f.chez>=0?borne(1-f.assis/sec(a,SKIN.rentre),0,1):0,but=tire?resPt(s,f.chez):[x0,y0]// Étourdi, son fil le ramène d'un trait : il glisse jusqu'à sa pile au lieu d'y apparaître.
const x=x0+(but[0]-x0)*tire,y=y0+(but[1]-y0)*tire
const e=dgeEcart(c,s,x,y,a.players.length>4&&p.id%2===1)// Contre une pile, il se tient à côté d'elle : devant, il cachait la colonne qui dit combien il lui reste. En aventure elle est à toute
// l'équipe : un sur deux de chaque côté, sauf contre le bord de la dalle, qui le ramenait sur elle.
s.res.pts.forEach((q,n)=>{if(q[2]!==0)return;const v=borne(1-Math.hypot(q[0]-x,q[1]-y)/(26*k),0,1),w=v*v*(3-2*v);if(w){const d=p.id%2?20:-20,bord=q[0]+d*k<B.x0+12||q[0]+d*k>B.x1-12,O=s.av?[(bord?-d:d)*k,2*k]:dgeCote(c,s,n,true);e[0]+=(O[0]-e[0])*w;e[1]+=(O[1]-e[1])*w}})
return{p,f,but:tire?but:null,x:x+e[0],y:y+e[1],fx:x,fy:y,bas:e[1]>u*0.45,X:0,Y:0,w:0,cote:1}})
for(const m of L){let dx=0,dy=0
for(const n of L){const vx=m.x-n.x,vy=m.y-n.y,d=Math.hypot(vx,vy),w=n===m?0:borne((u*1.05-d)/(u*0.55),0,1)
if(!w)continue
const ex=Math.abs(vy)+Math.max(0,10-d)*0.7,ey=Math.abs(vx),h=Math.hypot(ex,ey)||1,v=m.p.id<n.p.id?-w:w
dx+=v*ex/h;dy+=v*ey/h;m.w+=w}const serre=m.w>3?3/m.w:1,damier=borne(m.w-2,0,1)*(m.p.id%2?0.42:-0.42)
m.X=m.x+dx*serre*u*0.6;m.Y=m.y+(dy*serre*0.5+damier)*u}// À trois et plus au même point, le pas de côté ne suffit pas : on se repousse encore, en éventail, sans jamais partir loin de son fil.
const cale=(m)=>{m.X=borne(borne(m.X,m.x-u*1.8,m.x+u*1.8),B.x0+12,B.x1-12);m.Y=borne(borne(m.Y,m.y-u*1.35,m.y+u*1.35),B.y0+1.04*u-2*k,B.y1-5)}
L.forEach(cale)
for(let i=0;i<18;i++){for(const m of L){m.px=0;m.py=0}for(const m of L)for(const n of L){if(n.p.id<=m.p.id)continue
const vx=(n.X-m.X)/(u*1.15),vy=(n.Y-m.Y)/(u*1.12),d=Math.hypot(vx,vy)
if(d>=1||d<0.001)continue
const v=(1-d)/d*0.36
m.px-=vx*v;m.py-=vy*v;n.px+=vx*v;n.py+=vy*v}for(const m of L){m.X+=m.px*u;m.Y+=m.py*u*1.12;cale(m)}if(s.av)for(const m of L){for(const q of desEtiquettes(c,s))dgeLaisse(m,q,u);cale(m)}}for(const m of L){const cout=(v)=>{const bx=m.X+v*u*0.72,by=m.Y-u*0.4
let t=(bx<mx)===(v>0)?0:0.4
if(bx<B.x0+11||bx>B.x1-11)t+=20
for(const n of L)if(n!==m)t+=3*borne(1.3-Math.hypot(n.X-bx,n.Y-u*0.4-by)/u,0,1)
s.res.pts.forEach((q,i)=>{if(q[2]<2)t+=(s.pts[i].de===m.p.id?1.2:2.4)*borne(1.25-Math.hypot(q[0]-bx,q[1]-by)/(14*k),0,1)})
return t}
m.cote=cout(1)<=cout(-1)?1:-1}// En foule, un seul côté à droite ou à gauche ne suffit plus : le jeton monte ou descend là où ni un corps ni un autre jeton ne le
// cache. Sans lui, on ne sait plus ce que A va lâcher. Seul, il reste à sa place.
const vues=[]
for(const m of L){const kb=dgeCase(dgeC(c),a.players.length),gros=dgeGrande(m.f),rj=dgeRayon(c),r=gros?11.6*kb:rj+1,bx=gros?u*0.5+9.4*kb:u*0.46+rj*0.92,by=gros?2*k-0.42*u-4*kb:-0.12*u,haut=gros?0.62:0.4
let moins=Infinity
for(const[i,d]of[[0,m.cote],[0,-m.cote],[1,m.cote],[1,-m.cote],[2,m.cote],[2,-m.cote]]){const X=m.X+d*bx*[1,0.86,0.92][i],Y=m.Y+by+[0,-haut,haut][i]*u
let prix=(d===m.cote?0:0.6)+[0,0.7,0.8][i]+(X<B.x0+r+1||X>B.x1-r-1||Y<B.y0+r+1||Y>B.y1-r-1?9:0)
for(const n of L)if(n!==m)prix+=2.6*borne(1.25-Math.hypot(n.X-X,n.Y-u*0.36-Y)/(r+u*0.42),0,1)
for(const q of vues)prix+=3*borne(1.15-Math.hypot(q[0]-X,q[1]-Y)/(r*2),0,1)
for(const q of desEtiquettes(c,s))prix+=2.4*borne((q[2]+r-Math.abs(q[0]-X))/6,0,1)*borne((q[3]+r-Math.abs(q[1]-Y))/6,0,1)   // jamais sur l'étiquette d'une pile
// Ni sur un nœud à prendre : à deux, le jeton cachait celui d'à côté, le premier qu'on vise.
s.res.pts.forEach((q)=>{if(q[2]===1)prix+=1.8*borne(1.2-Math.hypot(q[0]-X,q[1]-Y)/(r+7*k),0,1)})
if(prix<moins-0.001){moins=prix;m.bx=X;m.by=Y;m.bc=d}}if(!gros||m.w>0||L.length>4)m.cote=m.bc;else{m.bx=m.X+m.cote*bx;m.by=Math.max(B.y0+r+1,m.Y+by)}if(dgeAUneCase(a,m.p,m.f)&&!s.tours)vues.push([m.bx,m.by,r])}// De quel côté du corps le pseudo part, au-dessus ou sous l'engin, décidé ici :
// le panneau des Mites, les pastilles des tours et les nombres s'écartent de lui.
for(const m of L){const sol=m.Y+2*k,tete=sol-(0.42+(s.noms?DGE_NOM.tete:borne(Math.abs(m.p.haut||0.5),0.42,0.62)))*u,rang=L.filter((n)=>n!==m&&n.p.id<m.p.id&&Math.hypot(n.x-m.x,n.y-m.y)<u*1.5).length// Au-dessus d'un corps qui pend sous son fil, il couvrirait l'armée et le chiffre de la pile.
m.sous=m.bas?(tete-12<B.y0+2||rang%2===0)&&sol+12*k<B.y1:tete-12<B.y0+2||rang%2===1
m.sol=sol;m.tete=tete}dgeNomsPlace(c,s,a,L,vues)
c.gens=L
return L}
const dgeDir=(s,f,marche)=>{const fil=f.f>=0?f.f:f.fil
if(fil<0)return 2
const q=s.res.fils[fil],v=f.f>=0?f.sens:q[0]===f.n?1:-1,d=resDir(s,fil,f.f>=0?f.u:v>0?0.1:q[2]-0.1,v)// En montant il se tourne de trois quarts, jamais de dos : sans visage, un Skin n'est plus qu'une tache de couleur parmi huit.
return Math.abs(d[0])>0.45?(d[0]>0?0:1):d[1]<0&&marche?(d[0]<0?1:0):2}// La pince, en petit : deux mâchoires d'acier croisées, deux poignées isolées à la couleur de la coupure. Ouverte vers la droite.
const dgeCiseauxPleins=(g,x,y,k)=>{for(const d of[-1,1]){const P=(l)=>l.map((p)=>[x+p[0]*k,y+p[1]*d*k])
g.path(P([[-6,3.2],[-2.6,2.4],[0.2,0.2]]),D.danger,1.9*k)
g.poly(P([[-0.9,1],[0.9,-1.1],[3.4,-3.9],[6.6,-2.7],[4.4,-1.4],[1.4,1.1]]),d<0?'#c4d1dc':D.gaine3)}g.circle(x+0.2*k,y,0.95*k,D.acierLo)}// L'éclair : la seule image de l'énergie, au terrain comme dans la fiche.
const dgeEclair=(x,y,r)=>[[0.25,-1],[-0.62,0.16],[-0.08,0.16],[-0.28,1],[0.62,-0.22],[0.06,-0.22]].map((p)=>[x+p[0]*r,y+p[1]*r])// Une machine qu'on n'a pas les moyens de lâcher : hors tension, il ne lui reste qu'un soupçon de sa couleur.
const dgeEteinte=(q)=>desMix(q.color,'#46525f',0.78)
/*
	* Ce que A va lâcher, en petit, à l'épaule du joueur : la machine sur sa plaque, hors tension quand l'énergie manque, une pince sur un pont.
	* NOTE 2026-12-28 (D-597) : la grande case couvrait un nœud, une pile ou un voisin, et huit cases faisaient un mur. Le prix et ce que bat
	* la troupe sont dans la fiche et au téléphone ; la grande ne revient qu'une seconde et demie, quand on change de troupe ou qu'on est refusé.
	*/
function dgeJeton(c,x,y,r,q,o){const T=lumTeinte(c,q)
dgeTole(c,x,y,r*1.12,r*0.94,o.riche?T.lu:D.gaine2,'bas')
if(o.coupe)dgeCiseauxPleins(c.g,x,y-r*0.06,r/7.6)
else dgeTroupe({...c,k:1},x,y-r*0.08,q,o.g,{plein:true,simple:true,sens:o.sens,k:r*0.088,teinte:o.riche?'':dgeEteinte(q)})}
/*
	* La case de ce que A va lâcher : la troupe en couleur et, dessous, son prix en éclairs. Allumé : je l'ai ; creux : il me manque.
	* NOTE 2026-12-28 (D-597) : c'était une silhouette noire dans un anneau doré à dix crans ; personne n'y lisait ni une troupe, ni un prix,
	* ni combien il manquait. o : { g, sens, cape, obj, k, coupe, prix, energie, part, non, vers }. part (de 0 à 1) tient lieu d'énergie dans une
	* illustration ; non : ici, on ne peut pas ; vers : [x, y] de qui la porte, pour la pointe.
	*/
function dgeBulle(c,x,y,q,o){const g=c.g,k=c.k*(o.k||1),w=10.6*k,h=11.4*k,g0=o.g||o.porte,prix=o.prix||(o.coupe?PONT.prix:prixDe(g0)),e=o.energie===undefined?Math.round((o.part||0)*ENERGIE.max):o.energie,riche=e>=prix&&!o.non,T=lumTeinte(c,q)
if(o.vers){const dx=o.vers[0]-x,dy=o.vers[1]-y,d=Math.hypot(dx,dy)||1;g.poly([[x-dy/d*4*k,y+dx/d*4*k],[x+dx/d*(h+4*k),y+dy/d*(h+4*k)],[x+dy/d*4*k,y-dx/d*4*k]],riche?T.mi:D.gaine2)}dgeTole(c,x,y,w,h,o.non?D.danger:riche?T.lu:D.gaine3,'haut')
g.rect(x-w,y+h-6.4*k,2*w,6.4*k,D.nuit,1)
if(o.coupe)dgeCiseauxPleins(g,x,y-3*k,k*1.25)
else{const f={...c,k};dgeTroupe(f,x,y-2.8*k,q,g0,{plein:true,sens:o.sens,k:0.93,cape:o.cape,teinte:riche?'':dgeEteinte(q)});c.taches=f.taches}   // la copie compte ses lumières avec celles de l'image
const la=[],pas=[],n=Math.min(prix,5),l=4.4*k
for(let i=0;i<n;i++)(i<e?la:pas).push(dgeEclair(x+(i-(n-1)/2)*l,y+h-3.1*k,2.7*k))
if(pas.length)g.poly(dgeUn(pas),'#46525f')
if(la.length)g.poly(dgeUn(la),riche?D.ambre:'#a87420')
if(o.non){g.blade(x-w*0.86,y+h*0.36,x+w*0.86,y-h*0.8,D.nuit,3.6*k,3.6*k);g.blade(x-w*0.86,y+h*0.36,x+w*0.86,y-h*0.8,D.danger,1.7*k,1.7*k)}if(o.obj&&!o.coupe)dgeObjet(c,x+w*(o.sens<0?-1:1),y-h*0.86,4.4*k,o.obj)}// Tous les jetons avant tous les corps : dans une mêlée, celui d'un voisin cachait un visage. Aux tours, le montrer dirait à tous ce qu'on prépare.
// Une IA n'en a pas, à aucun effectif : personne ne se demande ce que son bouton va faire, et sa fiche le dit.
const dgeCase=(u,n)=>(1+(u/18-1)*0.45)*(n>4?0.8:0.86),dgeRayon=(c)=>dgeC(c)*0.29
const dgeGrande=(f)=>f.vu>0||f.nonT>0
const dgeAUneCase=(a,p,f)=>f.assis<=0&&f.enJeu&&!(p.level>0)
const dgeBulles=(c,s,a)=>{if(c.bulles||s.tours)return
c.bulles=true
for(const m of dgeGens(c,s,a)){const f=m.f,p=m.p,k=dgeCase(dgeC(c),a.players.length)
if(!dgeAUneCase(a,p,f))continue
const coupe=f.coupe>=0||surPont(s,f.f,f.u),non=f.nonT>0?Math.sin(f.nonT*0.9)*1.6*k:0
const ici=coupe||regTeint(s,a,p.id,f)
if(!dgeGrande(f)){dgeJeton(c,m.bx,m.by,dgeRayon(c),desQui(a,p.id),{g:f.porte,sens:m.cote,coupe,riche:ici&&f.energie>=(coupe?PONT.prix:prixDe(f.porte))});continue}dgeBulle(c,m.bx+non,m.by,desQui(a,p.id),{g:f.porte,sens:m.cote,energie:f.energie,k:k/c.k,coupe,obj:f.obj,cape:f.prefere===f.porte,vers:[m.X,m.Y-dgeU(c)*0.3],non:!ici})}}
const dgeMien=(c,s,a,p)=>dgeGens(c,s,a).find((m)=>m.p.id===p.id)// Le trait qui relie chacun à son vrai point, fini par un losange posé à terre : tous avant tous les corps, sinon celui du suivant barrait un visage.
const dgeLiens=(c,s,a)=>{if(c.liens)return
c.liens=true
for(const m of dgeGens(c,s,a)){const g=c.g,k=c.k,x=m.X,Y=m.Y+2*k,T=lumTeinte(c,desQui(a,m.p.id)),[X,Z]=m.but||[m.fx,m.fy]// Étourdi, il est tiré jusqu'à sa pile : le câble est tendu, et il brille.
if(!m.but&&Math.hypot(x-X,Y-Z)<6*k)continue
g.line(x,Y,X,Z,T.lu,(m.but?1.3:0.65)*k)
g.poly([[X-2.5*k,Z],[X,Z-1.6*k],[X+2.5*k,Z],[X,Z+1.6*k]],T.coeur)}}
/*
	* L'engin de commande : un char court vu de face, à la couleur de son pilote, dont le Skin ne montre que la tête et les épaules.
	* NOTE 2026-12-29 (D-619) : le Skin en pied sur un socle nu était la vedette du terrain, et une grenouille au milieu d'un poste électrique donnait le
	* ton. On lit d'abord une machine ; de face, alors que les troupes vont de profil, on ne la prend jamais pour l'une d'elles.
	* Repère local : le sol en (0, 3), demi-largeur 11. rebord : l'anneau au sol (son équipe, clair pour une personne, éteint pour une IA).
	*/
function dgeEngin(c,T,rebord,vif){const g=c.g,d=(l)=>l.map((q)=>[-q[0],q[1]]),P=[[-6.4,-2.2],[-9.4,-2.2],[-11,0.2],[-10.8,5.4],[-9.6,6.6],[-6.6,6.6],[-5.8,5]]
g.path(lumOct(0,3,13.4,6.6),rebord,1.15,true)// Deux échappements derrière lui : la silhouette d'une machine, même quand le pilote est tout petit.
if(!c.leger)g.fade(dgeUn([-1,1].map((z)=>[[z*6.6,-2],[z*6.9,-9],[z*7.7,-10.6],[z*8.7,-10],[z*8.4,-2]])),'#a9b8c6','#1b242d',1.3)
g.fade(dgeUn([P,d(P)]),vif?'#6a7885':'#39434d','#090c11',1.5)
if(!c.leger)g.poly(dgeUn([0,1,2].flatMap((i)=>[-1,1].map((z)=>desBoite(z*8.9-1.5,0.4+i*2,3,0.7)))),'#0b0f14')// Le poste, sombre : son pilote est de la même couleur que la coque, c'est ce creux qui le détache.
g.fade([[-6.2,-2.6],[-5.6,-8.6],[-3.4,-10.4],[3.4,-10.4],[5.6,-8.6],[6.2,-2.6]],vif?T.lo:'#222b34',vif?T.no:'#0e1318',1.4)}
/*
	* Ce qui passe devant lui : un capot taillé en deux pans, une lame d'acier droite, deux barres de couleur d'un seul côté.
	* NOTE 2026-12-29 (D-620) : une fente courbe d'un bord à l'autre au-dessus d'une étrave arrondie dessinait un sourire sous chaque Skin. Rien ici
	* n'est symétrique ni courbe : c'est ce qui empêche d'y voir un visage.
	*/
function dgeEnginDevant(c,T,vif){const g=c.g
g.fade([[-9.6,-1.4],[9.6,-1.4],[9,3.6],[7.4,5.4],[-7.4,5.4],[-9,3.6]],vif?T.c:D.gaine2,vif?T.lo:D.nuit,1.35)
g.poly([[2.6,-1.4],[9.6,-1.4],[9,3.6],[7.4,5.4],[4.4,5.4]],vif?T.lo:D.nuit)
g.fade([[-9.6,-1.4],[-7.2,-3.8],[7.2,-3.8],[9.6,-1.4]],vif?T.cl:D.gaine3,vif?T.mi:D.gaine2,0.25)
g.fade([[-10.4,3.7],[10.4,3.7],[9.6,7.4],[-9.6,7.4]],'#c4d1dc','#28323c',1.35)
g.poly(dgeUn([[[-7.9,0],[-6,0],[-5.1,2.8],[-7,2.8]],[[-4.6,0],[-2.7,0],[-1.8,2.8],[-3.7,2.8]]]),vif?T.coeur:'#0b0f14')
if(!c.leger)g.path([[-9.6,-1.4],[-7.2,-3.8],[5,-3.8]],vif?T.hi:D.gaine3,0.4)}function dgePerso(c,s,a,p){const m=dgeMien(c,s,a,p)
if(!m)return
dgeBulles(c,s,a)
dgeLiens(c,s,a)
const g=c.g,f=m.f,q=desQui(a,p.id),T=lumTeinte(c,q),moi=!(p.level>0),debut=moi&&!s.tours&&s.pas<240?1-s.pas/240:0,u=dgeU(c)*DGE_SKIN*(1+0.28*Math.min(1,debut*3)),k=u/16.5,x=m.X,Y=m.Y+2*c.k,v=u*DGE_PILOTE,y=Y-DGE_SORT*u
const e=a.input(p),marche=!s.tours&&f.assis<=0&&f.enJeu&&f.coupe<0&&Math.abs(e.x)+Math.abs(e.y)>0.2,camp=a.side(p.id),la=f.enJeu// Au milieu de ses propres machines, il s'y fondait : un creux d'ombre derrière lui, et c'est lui qu'on voit d'abord.
// Décalé en bas à droite, il est aussi son ombre portée. Au-delà des soixante lumières de l'image, une tache se pose à plat, en disque net : sur un
// corps, mieux vaut alors rien.
const reste=()=>!!c.fixe||(c.taches||0)<LUM_MAX
if(reste())lumTache(c,true,x+2.4*k,y+2.6*k,u*1.02,D.nuit,0.85)
if(la)lumFlaque(c,x,Y+4*k,21*k,T.c,f.assis>0?0.35:0.75)
g.push();g.translate(x,Y);g.scale(k);dgeEngin(c,T,camp>=0?D.camps[camp%2]:moi&&la?'#ffffff':D.gaine3,la);g.pop()
const assis=f.assis>0||!la,protege=f.repit>0&&(f.repit>36||f.repit%12<7)
if(protege)g.poly(dgeCerne(x,Y+2.6*k,14*k,9,0.8*k,0.56,c.t*0.9,0.56),D.arc)// Répit : un dôme de protection, et des tirets qui tournent à ses pieds ; il bat quand il va finir. Rien ne le touche tant qu'il est là. Son verre
// passe derrière le pilote, son arête devant : un voile posé sur lui ternissait sa couleur, qui dit qui il est.
const dome=protege?[...autour(13).map((i)=>{const t=Math.PI+i/12*Math.PI;return[x+Math.cos(t)*12.6*k,Y+Math.sin(t)*19*k]}),...autour(9).map((i)=>{const t=i/8*Math.PI;return[x+Math.cos(t)*12.6*k,Y+1*k+Math.sin(t)*6*k]})]:null
if(dome){g.alpha(0.17);g.poly(dome,D.arc);g.alpha(1)}// Qui attend son retour est ailleurs : il s'efface, et l'horloge à ses pieds dit combien.
if(!la)g.alpha(0.42)// Touché, l'éclat de l'arc passe derrière lui : posé dessus, il le blanchissait, et l'on ne savait plus qui venait d'être arrêté.
// Ses deux arcs aussi : devant, ils lui barraient le visage. Celui de la coque, plus bas, court devant.
const z=Math.floor(c.t*9)+p.id,Z=y-0.5*u
if(f.assis>0){lumLueur(c,x,y-0.1*u,u*0.8,D.ambre,0.4);lumArc(c,x-9*k,Y,x-2*k,Z,D.ambre,z,k,4);lumArc(c,x+1*k,Z-1*k,x+9.4*k,Y-1*k,D.ambre,z+3,k,4)}g.skin(p,x,y,v,{dir:dgeDir(s,f,marche),walk:marche?c.t*13+p.id:0,pose:assis?'triste':undefined,robot:false})
if(!la)g.alpha(1)// Le projecteur est en haut à gauche : son côté droit entre dans l'ombre. Son dessin ne change pas.
if(la&&!c.leger&&reste())lumTache(c,true,x+v*0.34,y+v*0.1,v*0.5,D.nuit,0.45)
g.push();g.translate(x,Y);g.scale(k);dgeEnginDevant(c,T,la);g.pop()
if(dome){g.alpha(0.85);g.path(dome.slice(0,13),D.arc,0.7*k);g.alpha(1)}// Les premières secondes, une flèche désigne chaque humain au milieu des IA : la première question est « où suis-je ? ».
if(debut>0&&la&&a.players.some((o)=>o.level>0)){const h=y-(0.62*u+(m.sous?5:16)+(a.motion===0?0:Math.abs(Math.sin(c.t*5))*4))
if(h>dgeBord(c,a).y0+10){lumLueur(c,x,h-4,13,T.lu,0.8);g.push();g.translate(x,h);g.fade([[-6.4,-9],[0,-5.4],[6.4,-9],[6.4,-6],[0,1],[-6.4,-6]],'#ffffff',T.c,DGE_TAU/4);g.pop()}}if(f.assis>0){// Touché : sa commande est court-circuitée, deux arcs passent derrière lui et un troisième court sur l'engin.
lumArc(c,x-8*k,Y+4*k,x+8*k,Y+4*k,D.ambre,z+5,0.9*k,3)
return}if(!la){// Il attend de retrouver un point : son engin se recharge, et quand l'anneau est fermé il repart.
const v=borne(1-f.attend/Math.max(1,retourDe(s,a,f.retours>0)),0.04,1),B=autour(25).map((i)=>{const t=-DGE_TAU/4+i/24*DGE_TAU*v;return[x+Math.cos(t)*13*k,Y+2*k+Math.sin(t)*7.4*k]})
g.path(lumOct(x,Y+2*k,14*k,8*k),D.gaine2,0.8*k,true);g.path(B,T.lu,1.5*k)// Le nombre se compte en secondes à la montre, en tours dans le tour par tour.
// À cinq et plus il tombait sur le pseudo d'un voisin, des tours entiers : sa fiche l'écrit déjà en gros.
if(a.players.length>4)return
const n=String(s.tours?f.attend:Math.ceil(f.attend/Math.max(1,a.realSeconds(1)))),w=n.length*6+6
dgeTole(c,x,y,w/2+1,6.2,T.lu,'bas');g.text(n,x,y-4.1,D.ecru,{align:'center',size:1.1})}}// ---------- Avant l'appui : le trajet annoncé ----------
// Des flèches d'un seul tracé, neuf au plus, couchées sur le câble et tournées vers où ira la machine.
const dgeTirets=(s,pas,k,large)=>{const l=pas.reduce((n,z)=>n+Math.abs(z.u1-z.u0),0),n=borne(Math.round(l*0.9),2,9),parts=[]
let fait=0
for(const z of pas){const d=Math.abs(z.u1-z.u0),sens=z.u1<z.u0?-1:1
for(let i=0;i<n;i++){const v0=(i+0.2)/n*l-fait,v1=(i+0.72)/n*l-fait
if(v0<0||v1>d)continue
const A=resXY(s,z.f,z.u0+sens*v0),B=resXY(s,z.f,z.u0+sens*v1),H=Math.hypot(B[0]-A[0],B[1]-A[1])||1,ca=(B[0]-A[0])/H,sa=(B[1]-A[1])/H,w=large*k,h=Math.min(H,6.4*k),p=Math.min(h*0.45,2.2*w)
B[0]=A[0]+ca*h;B[1]=A[1]+sa*h
parts.push([[A[0]-sa*w,A[1]+ca*w],[B[0]-ca*p-sa*w,B[1]-sa*p+ca*w],B,[B[0]-ca*p+sa*w,B[1]-sa*p-ca*w],[A[0]+sa*w,A[1]-ca*w]])}fait+=d}return parts.length?dgeUn(parts):null}// Un viseur : quatre équerres autour de la cible, d'un seul tracé. Plein écran ou à trois mètres, rien d'autre sur la dalle n'a cette forme.
const dgeViseur=(x,y,r,e)=>dgeUn([[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{const X=x+a*r,Y=y+b*r*0.86,l=r*0.55
return[[X,Y],[X-a*l,Y],[X-a*l,Y-b*e],[X-a*e,Y-b*e],[X-a*e,Y-b*l],[X,Y-b*l]]}))
function dgeBati(c,s,a,p){const f=s.pl[p.id]
if(p.level>0||s.tours||!dgeLa(f)||!f.enJeu||f.assis>0||f.coupe>=0)return
const e=a.input(p)
if(Math.abs(e.x)+Math.abs(e.y)>0.2||surPont(s,f.f,f.u))return
const ch=gesChemin(s,a,p.id),T=lumTeinte(c,desQui(a,p.id)),g=c.g,k=c.k,riche=f.energie>=prixDe(f.porte)
if(!ch.pas.length)return// Dès cinq joueurs il s'arrête au premier point, et sans assez d'énergie il reste court et creux : il annonce, il ne promet pas.
const pas=!riche||a.players.length>4?ch.pas.slice(0,1):ch.pas,sur=riche?pas:[{f:pas[0].f,u0:pas[0].u0,u1:pas[0].u0+(pas[0].u1-pas[0].u0)*0.4}]
const vif=dgeTirets(s,sur,k,riche?1.4:0.8)
if(!vif)return// Leur ombre portée : sur son propre câble allumé, sa couleur ne se détacherait pas.
g.alpha(0.6);g.poly(vif.map((q)=>[q[0]+0.8*k,q[1]+1.1*k]),'#000000');g.alpha(1);g.poly(vif,riche?T.coeur:D.gaine3)
const o=riche&&ch.ref&&pas.length===ch.pas.length?lisCible(s,ch.ref):null
if(!o)return
const r=(ch.ref[0]==='n'?14:10)*k+Math.sin(c.t*5)*0.8*k,y=ch.ref[0]==='n'?o.y-3*k:o.y-5*k
lumLueur(c,o.x,y,r*1.5,T.lu,0.35);g.poly(dgeViseur(o.x,y,r,1.3*k),T.coeur)}// ---------- Par-dessus tout : vies, fanions, pseudos, refus ----------
// Entamée seulement : à huit, vingt-quatre jauges pleines ne diraient rien. Un Éclaireur perdu se voit déjà à la place vide.
// NOTE 2026-12-28 (D-286) : une jauge garde sa couleur à toutes ses valeurs, et c'est celle du maître ; la longueur seule dit ce qui reste.
const dgeVies=(c,s,a)=>{const vif=[],y0=c.bord?c.bord.y0:DGE_HAUT,E=desEtiquettes(c,s),gens=dgeGens(c,s,a)
for(const t of s.tr){if(t.tombe>0||t.eveil>0)continue
const plein=t.max*(t.g==='souris'?TROUPE.souris.tetes+(t.cape?1:0):1),n=t.pv.reduce((v,w)=>v+Math.max(0,w),0),part=n/plein
if(n>=plein||n<=0)continue
const[x,y]=dgePied(c,s,t),w=(t.g==='ourson'?14:12)*c.k,h=2.2*c.k,dessus=Math.max(y0+1,y-dgeHaut(c,t.g)-(t.cape?7.4:2.6)*c.k)// Contre une pile, elle se glissait sous son étiquette et l'on n'en voyait qu'un bout : elle passe alors sous les pieds.
// NOTE 2026-12-29 : collée à l'étiquette d'une autre, à demi cachée par un joueur ou contre une autre jauge, elle passait pour la leur.
const heurte=(v)=>(E.some((q)=>Math.abs(q[0]-x)<q[2]+w/2+3&&Math.abs(q[1]-v-h/2)<q[3]+h/2+1)?4:0)+(gens.some((m)=>Math.abs(m.X-x)<dgeU(c)*0.45+w/2&&Math.abs(m.Y-dgeU(c)*0.36-v)<dgeU(c)*0.5+h/2)?2:0)+(vif.some((q)=>Math.abs(q[0]+q[2]/2-x)<w&&Math.abs(q[1]-v)<h+1.6)?1:0)// Là où il n'en resterait qu'un bout sous un joueur, rien : sa coque qui brûle dit déjà qu'elle faiblit.
const bas=y+2.4*c.k,Y=heurte(dessus)<=heurte(bas)?dessus:bas
if(heurte(Y)>1)continue
vif.push([x-w/2,Y,Math.max(1.6,w*part),h,desQui(a,t.de).color,w])}// Le vide garde la couleur du maître, éteinte : gris moyen, il valait le plein de trois joueurs sur huit. Un filet clair au-dessus dit la longueur
// entière. Toutes les jauges d'un joueur ensemble : à huit, vingt jauges coûtaient quarante formes.
for(const col of vif.map((q)=>q[4]).filter((q,i,L)=>L.indexOf(q)===i)){const l=vif.filter((q)=>q[4]===col),T=lumTeinte(c,col)// Seule de sa couleur, trois rectangles : le même dessin, sans tracé à refaire à chaque pas.
if(l.length===1){const[x,y,w,h,,W]=l[0];c.g.rect(x,y,W,h,T.lo);c.g.rect(x,y,w,h,T.lu);c.g.rect(x,y-0.45,W,0.45,T.coeur);continue}for(let i=0;i<l.length;i+=10)for(const[f,coul]of[[(q)=>desBoite(q[0],q[1],q[5],q[3]),T.lo],[(q)=>desBoite(q[0],q[1],q[2],q[3]),T.lu],[(q)=>desBoite(q[0],q[1]-0.45,q[5],0.45),T.coeur]])c.g.poly(desUn(l.slice(i,i+10).map(f)),coul)}}// En équipes, la couleur du maître ne dit pas de quel côté est une troupe : le rond ou le losange de son camp est peint à ses pieds.
const dgeCamps=(c,s,a)=>{if(s.av)return
for(const t of s.tr)if(t.de>=0&&!(t.tombe>0)&&a.side(t.de)>=0){const[x,y]=dgePied(c,s,t);c.g.camp(a.players[t.de],x,y+1.4*c.k,2.7*c.k)}}// Un coup vient de porter : une gerbe à la couleur de qui frappe, sur qui le reçoit ; presque deux fois plus grande quand c'était le bon coup.
// Troupe ou Mite, chacune porte le sien (25). Les points montrent leurs coups eux-mêmes (82) ; huit étoiles au plus, l'image est déjà pleine quand tout
// le monde se bat. Du côté que l'Araignée protège, le coup est gris et petit : passer par un autre fil se voit avant de se lire.
const dgeGarde=(s,m,de)=>m.g==='bobineuse'&&(m.etat==='assise'||m.etat==='tire')&&de>=0&&mitCote(s,m,de)===m.face
const dgeCoups=(c,s,a)=>{const l=s.tr.concat(s.mi||[]).filter((t)=>t.choc&&t.choc.t>0&&!(t.tombe>0)).map((t)=>{const garde=!!MITES[t.g]&&dgeGarde(s,t,t.choc.de),P=TROUPE[t.g]?dgePied(c,s,t):resLieu(s,t)
return[P,garde?-1:t.choc.de,DGE_CHOC-t.choc.t,!garde&&t.choc.fort,t.n]})
for(const[P,de,j,fort,n]of l.slice(0,8)){const r=(a.motion===0?7:5+j*0.7)*c.k*(fort?1.85:1),y=P[1]-6*c.k,T=de>=0?lumTeinte(c,desQui(a,de)):LUM_ACIER
lumLueur(c,P[0],y,r*1.25,T.lu,(de>=0?0.9:0.35)*(1-j/DGE_CHOC*0.5));c.g.poly(dgeEclats(P[0],y,r,9,n),T.lu);c.g.poly(dgeEclats(P[0],y,r*0.62,8,n+5,0.32),de>=0?'#fff6e2':D.acierHi)}}
/*
	* Ce qu'une IA s'apprête à faire, à côté d'elle, le temps de lever la main : une cible cernée de la couleur de sa victime, des ciseaux, ou un bouclier
	* quand elle se défend. Un ami, on le voit réfléchir ; d'une IA, on ne voyait rien avant la troupe. Prendre un nœud libre ne menace personne :
	* ne pas le dire garde l'image calme. Rien aux tours : le dire trahirait le choix.
	*/
const dgeIntention=(c,s,a)=>{if(s.tours||s.av||s.scene>0)return
for(const m of dgeGens(c,s,a)){const q=m.p.level>0&&s.ia&&s.ia[m.p.id],plan=q&&q.tache<DGE_VISE&&m.f.assis<=0&&m.f.enJeu?q.plan:''
const vise=plan==='attaquer'||plan==='finir',w=vise&&q.cible>=0?s.pts[q.cible]:null
if(vise?!w||w.de<0||amis(a,m.p.id,w.de):plan!=='couper'&&plan!=='riposter')continue
const r=dgeRayon(c)*0.8,x=m.bx,y=m.by,T=lumTeinte(c,desQui(a,vise?w.de:m.p.id))// Le signe seul : dans une plaque, il cachait la pile qu'il défend.
// La cible prend la couleur de sa victime : chacun voit de loin si c'est lui.
// Autour de l'origine : elle suit un corps qui bouge, et son tracé resservirait sinon à être refait à chaque image.
if(vise){c.g.push();c.g.translate(x,y);c.g.poly(dgeViseur(0,0,r*0.86,1.1*c.k),T.lu);c.g.poly(dgeOct(0,0,r*0.32),T.coeur);c.g.pop()}else if(plan==='couper')dgeCiseauxPleins(c.g,x,y,r/7.4)
else{const P=(e)=>[[-0.68,-0.6],[0,-0.84],[0.68,-0.6],[0.6,0.14],[0,0.84],[-0.6,0.14]].map((z)=>[x+z[0]*r*e,y+z[1]*r*e]);c.g.poly(P(1),T.lu);c.g.poly(P(0.62),T.lo)}}}
const dgeOct=(x,y,r)=>lumOct(x,y,r,r)
const DGE_VISE=40// Qui n'a plus de point sait où il va revenir trois secondes avant : le point bat à sa couleur (`q.ou`, 20). Les autres le voient aussi, et s'y préparent.
const dgeRetours=(c,s,a)=>{for(const p of a.players){const f=s.pl[p.id]
if(!f||f.sorti||f.enJeu||!(f.ou>=0)||!s.res.pts[f.ou])continue
const[x,y]=resPt(s,f.ou),v=a.motion===0?0.5:0.5+0.5*Math.sin(c.t*9),r=(13+4*v)*c.k,T=lumTeinte(c,desQui(a,p.id))
lumLueur(c,x,y-2*c.k,r*1.7,T.lu,0.35+0.3*v);c.g.path(lumOct(x,y,r,r*0.78),T.lu,1.6*c.k,true)}}
const dgeLibre=(c,s,a,x,y,l,h)=>!dgeGens(c,s,a).some((m)=>Math.abs(m.nomX-x)<m.nomL+l&&Math.abs(m.nomY-y)<5.5+h)&&!desEtiquettes(c,s).some((q)=>Math.abs(q[0]-x)<q[2]+l&&Math.abs(q[1]-y)<q[3]+h)// Plus sévère : ni un corps, ni un point du réseau, ni une boîte, ni une troupe non plus. Un signe de passage se pose là ou ne se pose pas.
const dgeVide=(c,s,a,x,y,l,h)=>{const B=dgeBord(c,a),k=c.k,u=dgeU(c)
return x-l>B.x0+1&&x+l<B.x1-1&&y-h>B.y0&&y+h<B.y1-1&&dgeLibre(c,s,a,x,y,l,h)&&!dgeGens(c,s,a).some((m)=>Math.abs(m.X-x)<u*0.42+l&&Math.abs(m.Y-0.38*u-y)<u*0.52+h)&&!s.res.pts.some((q,n)=>(q[2]!==2||s.boites.some((b)=>b.n===n))&&Math.abs(q[0]-x)<(q[2]===2?12:8)*k+l&&Math.abs(q[1]-y)<(q[2]===2?12:7)*k+h)&&!s.tr.some((t)=>{if(t.tombe>0)return false;const T=DGE_TAILLE[t.g],[X,Y]=dgePied(c,s,t),H=dgeHaut(c,t.g)/2;return Math.abs(X-x)<T[2]*dgeEch(c)*k+l&&Math.abs(Y-H-y)<H+h})}
/*
	* Face à face avec sa proie, une troupe frappe trois fois plus fort : « celle-ci bat celle-là », en deux images, chacune à la couleur de son
	* maître. Personne n'apprend « Ourson bat Souriceaux » dans une page de règles : on le voit arriver.
	* NOTE 2026-12-29 (D-597) : c'était un éclat d'or marqué « X3 », plus gros qu'un personnage, et rien ne disait trois fois quoi. DEPRECATED 2026-12.
	* Une même leçon ne se donne qu'une fois à l'écran, celle d'une personne d'abord, et jamais sur quoi que ce soit.
	*/
const dgeTriples=(c,s,a)=>{if(s.scene>0)return
const k=Math.max(1,c.k*0.9),l=11.4*k,h=5*k,vus=[],places=[],ia=(t)=>(t.de>=0&&!(a.players[t.de].level>0)?0:1)
for(const t of s.tr.filter((v)=>v.cible&&!(v.tombe>0)&&(v.cible[0]==='t'||v.cible[0]==='m')).sort((v,w)=>ia(v)-ia(w)||v.n-w.n)){if(vus.length>=(a.players.length<5?3:s.av?1:2))return
const e=(t.cible[0]==='t'?s.tr:s.mi).find((o)=>o.n===+t.cible.slice(1))
if(!e||(TROUPE[t.g].proie!==e.g&&!(MITES[e.g]&&MITES[e.g].proie===t.g))||vus.includes(t.g+e.g))continue
const z=lisCible(s,t.cible),[x0]=dgePied(c,s,t),X=(x0+z.x)/2,H=Math.max(DGE_TAILLE[e.g]?dgeHaut(c,e.g):16*c.k,dgeHaut(c,t.g))
const P=[[X,z.y-H-11*k],[X,z.y+9*k],[X-24*k,z.y-H],[X+24*k,z.y-H],[X-26*k,z.y],[X+26*k,z.y],[X,z.y-H-21*k],[X,z.y+19*k]].find(([x,y])=>dgeVide(c,s,a,x,y,l,h)&&!places.some((q)=>Math.abs(q[0]-x)<2*l+1&&Math.abs(q[1]-y)<2*h+1))
if(!P)continue
const[x,y]=P
vus.push(t.g+e.g);places.push(P)
dgeTole(c,x,y,l,h,D.or,'haut')// Les machines du terrain, pas les pictos de la fiche : moitié moins de formes, au moment où l'image en a le plus.
const bete=(g,X,q)=>dgeTroupe({...c,k},X,y,q,g,{plein:true,simple:true,k:0.5})
bete(t.g,x-6.4*k,desQui(a,t.de))
if(MITES[e.g])picForme(c.g,LEC_MITES[e.g][1].slice(5),x+6.4*k,y,4.2*k);else bete(e.g,x+6.4*k,desQui(a,e.de))
c.g.path([[x-1.2*k,y-2.4*k],[x+1.3*k,y],[x-1.2*k,y+2.4*k]],D.or,1.5*k)}}// Le fanion d'un sorti, planté derrière la pile de celui qu'il croit gagnant, à sa couleur à lui. NOTE 2026-12-29 : posé après les corps, il cachait
// deux secondes de suite celui du maître des lieux, rentré se défendre ; il se dessine avant eux (80).
function dgeFanion(c,s,a,p){const f=s.pl[p.id],v=s.fan[p.id]
if(!f||!f.sorti||v<0||!dgeLa(s.pl[v]))return
const rang=a.players.filter((o)=>o.id<p.id&&s.pl[o.id].sorti&&s.fan[o.id]===v).length,m=dgeMien(c,s,a,a.players[v]),chez=s.pl[v].chez,tient=chez>=0&&s.pts[chez].de===v
const[x0,y0]=tient?resPt(s,chez):[m.X,m.Y-8*c.k],k=c.k,d=(rang%2?1:-1)*(m.X<x0?-1:1),x=borne(x0+d*(13+(rang>>1)*6)*k,dgeBord(c,a).x0+8,dgeBord(c,a).x1-8),y=Math.max(dgeBord(c,a).y0+9,y0-(5+(rang>>1)*5)*k),b=Math.sin(c.t*5+p.id)*0.5*k,T=lumTeinte(c,desQui(a,p.id))// Une antenne et son pavillon lumineux, coupé en pointe, sa marque dessus.
c.g.blade(x,y+9*k,x,y-10.4*k,D.acierHi,1.6*k,0.8*k)
c.g.poly([[x+d*0.6*k,y-9.4*k],[x+d*11*k,y-9.4*k+b],[x+d*8.4*k,y-5.8*k+b],[x+d*11*k,y-2.2*k+b],[x+d*0.6*k,y-2.2*k]],T.c)
lumMarque(c,p.id,x+d*4.7*k,y-5.8*k+b*0.5,2.1*k,T.no)}// Pendant la scène du gagnant, les pseudos du terrain transparaissaient derrière les siens.
// Un nom écarté de son corps y reste relié d'un trait à sa couleur : à trois au même nœud, on ne savait plus lequel était à qui.
// Son trait s'interrompt sur le nombre d'une pile : posé en travers, il en rayait un chiffre et « 26 » ne se lisait plus de loin.
const dgeTraitNom=(c,s,x0,y0,x1,y1,css)=>{let de=1,a=0
for(const q of desEtiquettes(c,s)){let v=0,w=1
for(const[p,d,r]of[[x0-q[0],x1-x0,q[2]],[y0-q[1],y1-y0,q[3]]]){if(Math.abs(d)<0.01){if(Math.abs(p)>=r)w=-1;continue}v=Math.max(v,Math.min((-r-p)/d,(r-p)/d));w=Math.min(w,Math.max((-r-p)/d,(r-p)/d))}if(v<w){de=Math.min(de,v);a=Math.max(a,w)}}const h=Math.hypot(x1-x0,y1-y0),X=(t)=>x0+(x1-x0)*t,Y=(t)=>y0+(y1-y0)*t
if(de>=a){c.g.line(x0,y0,x1,y1,css,0.7);return}if(de*h>1.5)c.g.line(x0,y0,X(de),Y(de),css,0.7)
if((1-a)*h>1.5)c.g.line(X(a),Y(a),x1,y1,css,0.7)}
const dgeNoms=(c,s,a)=>{if(s.scene>0)return
const L=dgeGens(c,s,a).filter((m)=>m.nomV>0),g=c.g,u=dgeU(c),t=dgeNomTaille(a)
for(const m of L){g.alpha(m.nomV)
const Y=m.Y-0.3*u,dx=m.nomX-m.X,dy=m.nomY-Y,T=lumTeinte(c,desQui(a,m.p.id))
if(Math.abs(dx)<m.nomD*0.8+3&&Math.abs(dy)<u*0.66+11)continue
const x=m.nomX-borne(dx,3-m.nomD,m.nomD-3),y=m.nomY-Math.sign(dy)*(Math.abs(dy)>6?4.6:0),h=Math.hypot(x-m.X,y-Y)||1,d=u*(0.5+0.38*Math.max(0,(y-Y)/h))   // vers le bas, il part de sous l'étrave
if(h>d+2)dgeTraitNom(c,s,m.X+(x-m.X)/h*d,Y+(y-Y)/h*d,x,y,T.lu)}// Le noyau écarte d'un coup deux pseudos qui se touchent ; ici leur place est déjà choisie, et ils y glissent.
for(const m of L){g.alpha(m.nomV);if(s.noms)g.tag(m.p,m.nomX,m.nomY);else g.tag(m.p,m.nomX,m.nomY,{apart:true})}// La marque de sa place, la même que sur ses nœuds et sa pile, à gauche de son nom et nulle part ailleurs.
// NOTE 2026-12-29 : elle se lisait à trois endroits (nacelle, mât, pastille flottante) et semblait appartenir au voisin. Un « IA » gris
// la suivait à droite : il tombait sur les câbles et les engins. La fiche le dit, et l'anneau au sol d'une IA reste éteint.
for(const m of L){const l=Math.min(8,m.p.name.length)*3*t+2.5,q=desQui(a,m.p.id)
g.alpha(m.nomV)
lumMarque(c,m.p.id,m.nomX-l-2.6-(a.side(m.p.id)>=0?7:0),m.nomY+0.3,1.7*t+0.2,lumTeinte(c,q).lu)}g.alpha(1)}// Où cette plaque se pose : sous ses pieds, sinon autour de lui, jamais sur un pseudo, le nombre d'une pile ou la plaque d'un autre ; ensuite, le moins
// possible sur un engin. NOTE 2026-12-29 : posée sous les pieds sans regarder, elle couvrait les noms d'à côté ; aucune suite ne le voyait, une IA
// n'a jamais de plaque.
const dgeRefusLieu=(c,s,a,m,w,h)=>{const B=dgeBord(c,a),u=dgeU(c),k=c.k,plaques=c.refus||(c.refus=[]),gens=dgeGens(c,s,a),bas=m.Y+8.5*k,haut=m.Y-u*0.95-h,cote=m.Y-u*0.3-h/2
const durs=dgeNomsDurs(c,s,a).concat(gens.filter((n)=>n.nomV>0).map((n)=>dgeNomBoite(n,n.nomX,n.nomY)),plaques),corps=gens.map((n)=>dgeCorps(n,u,k))
let mieux=null,moins=Infinity
;[[0,bas],[0,bas+9],[0,haut],[0,haut-9],[1,cote],[-1,cote],[0.7,bas],[-0.7,bas],[0.7,haut],[-0.7,haut],[1,bas+9],[-1,bas+9],[1,haut-9],[-1,haut-9],[0,bas+20],[0,haut-20]].forEach(([d,Y],i)=>{const X=borne(m.X+d*(w/2+u*0.7),B.x0+3+w/2,B.x1-3-w/2),z=[X,borne(Y,B.y0+2,B.y1-2-h)+h/2,w/2,h/2]
const pese=(l,n,e)=>l.reduce((v,q)=>{const x=q[2]+z[2]+e-Math.abs(q[0]-z[0]),y=q[3]+z[3]+e-Math.abs(q[1]-z[1]);return x>0&&y>0?v+n*(0.3+Math.min(1,Math.min(x,y)/5)):v},0)
const prix=i*0.12+pese(durs,12,0.5)+Math.min(3,pese(corps,2,-1))
if(prix<moins){moins=prix;mieux=z}})// Aucune place : la plaque se tait, le téléphone de celui qui a appuyé dit la même chose en toutes lettres (lecture, 78).
if(moins>=12*0.3)return null
plaques.push(mieux)
return[Math.max(B.x0+3,mieux[0]-w/2),mieux[1]-h/2]}// Pourquoi rien n'est parti : le mot, et ce qui manque en image. Sous ses pieds, là où il regarde déjà. Dès cinq, une seule ligne :
// à huit, six plaques de deux lignes cachaient la moitié de la dalle.
// Son texte, son image, sa taille et sa place ; null s'il n'a rien à dire ou nulle part où le dire. Sans surface, le repère du noyau s'en écarte (78).
function dgeRefusMots(c,s,a,p){const f=s.pl[p.id]
if(!dgeLa(f)||f.nonT<=0||!f.non||p.level>0)return null
const dire=(x)=>(c.g?c.g.dit(x):x),t=0.76,n=f.nonN// Le mot du code, puis celui qu'on lit (NOMS.md §2.6) : celui-ci dit quoi faire, l'autre ne change pas pour les suites.
const dit={COMPLET:'FIL PLEIN',MANQUE:'IL MANQUE '+n,'IL MANQUE':'IL MANQUE '+n,'FIL COUPÉ':'PONT COUPÉ','TES TROUPES':'TES TROUPES ICI',SOLIDE:'TROP SOLIDE',DANS:'PINCES DANS '+n+' S','DÉJÀ COUPÉ':'UNE SEULE COUPE','PAS À TOI':'FIL PAS À TOI','UNE SEULE':'UNE SEULE TROUPE',PERDU:'ANNULÉ'}
const trop=f.non.includes(' SUR '),mot=trop?'TROP DE TROUPES':dit[f.non]||f.non,deux=a.players.length>4?'':dire(trop?f.non:(f.non==='COMPLET'||mot==='FIL PLEIN')&&n>0?n+' SUR '+n:'')// Aux tours, l'image de la troupe refusée dirait à tous ce qu'on voulait lâcher.
const secret=s.tours&&a.turn&&a.turn.together
const quoi=secret?'':deux||mot==='FIL PLEIN'||trop||mot==='UNE SEULE TROUPE'?'troupe':mot.startsWith('IL MANQUE')?'energie':mot.startsWith('PINCES')||mot==='UNE SEULE COUPE'?'ciseaux':''
const lu=dire(mot),l=Math.max(lu.length,deux.length)*6*t,w=l+7+(quoi?13:0),h=deux?17.6:11,lieu=dgeRefusLieu(c,s,a,dgeMien(c,s,a,p),w,h)
return lieu&&{lu,deux,quoi,w,h,t,x:lieu[0],y:lieu[1]}}function dgeRefus(c,s,a,p){const r=dgeRefusMots(c,s,a,p)
if(!r)return
const g=c.g,{lu,deux,quoi,w,h,t,x,y}=r
lumPlaque(c,x,y,w,h,D.danger,'gauche')
g.text(lu,x+4,y+(deux?2.2:(h-7*t)/2),D.ecru,{size:t})
if(deux)g.text(deux,x+4,y+9.4,D.ambre,{size:t})
if(!quoi)return
const X=x+w-8.2,Y=y+h/2
if(quoi==='troupe')dgeTroupe({...c,k:1},X,Y,desQui(a,p.id),s.pl[p.id].porte,{plein:true,k:0.62})
else if(quoi==='energie')g.poly(dgeEclair(X,Y,4.6),D.ambre)
else dgeCiseauxPleins(g,X,Y,0.78)}function dgeDessus(c,s,a){dgeRetours(c,s,a)
dgeCoups(c,s,a)
dgeIntention(c,s,a)
dgeTriples(c,s,a)
dgeNoms(c,s,a)
for(const p of a.players)dgeRefus(c,s,a,p)}// ---------- 85 : ce que « Point par point » ajoute à l'image (préfixe dto) ----------
// Pendant qu'on choisit : le chemin de chacun en tirets de lumière, un ordre scellé par action posée, et son hologramme au bout.
// NOTE 2026-12-28 (D-597) : un ordre se lit comme une carte retournée, « ? » au dos et une grosse flèche du côté où elle part : quelqu'un a joué
// là, vers là, et l'on saura quoi à la révélation. Depuis la D-615, c'est une cassette d'acier scellée, son hublot allumé.
// Ce que cache un ordre ne se dessine jamais (CONTRAT §5), sauf une coupe : posée au milieu d'un pont, elle ne peut être que cela.
// La troupe portée non plus : la montrer disait à tous ce qu'on allait lâcher. Elle se lit sur le téléphone de chacun, et l'énergie dans sa
// fiche ; la bulle « ? » de plus qui tournait à côté de chacun est partie.
// NOTE 2026-12 : à cinq joueurs et plus, tout se couvrait autour des pelotes ; il ne reste que le chemin, un ordre par départ avec son
// nombre, et la coche de qui a fini.
const DTO_FLECHE=[[-3,-3.8],[1,-3.8],[4.6,0],[1,3.8],[-3,3.8],[0.4,0]]
const DTO_SUR=[[-2.6,-5.2],[1.4,-5.2],[6.4,0],[1.4,5.2],[-2.6,5.2],[2,0]]
const DTO_QUI=[[-2.4,-2.5],[-2.4,-3.6],[-1.2,-4.8],[1.2,-4.8],[2.4,-3.6],[2.4,-2],[0,-0.1],[0,1.4]]
const DTO_COCHE=[[-3,0],[-0.8,2.4],[3.4,-2.6]]
const DTO_OUVRE=14                         // images où les ordres s'ouvrent, au début de la révélation
const dtoPose=(P,x,y,k,r=0)=>{const c=Math.cos(r)*k,d=Math.sin(r)*k;return P.map((p)=>[x+p[0]*c-p[1]*d,y+p[0]*d+p[1]*c])}// Deux chemins qui suivent le même fil ne se couvrent pas : chaque place a son petit écart, toujours le même.
const dtoEcart=(id)=>((id%4)-1.5)*1.5// Le chemin du corps à son hologramme, un seul trait : des tirets à la couleur de qui l'a tracé, sur une ombre qui les détache des câbles.
function dtoChemin(c,s,q,F,corps){const pts=[],e=dtoEcart(q.id)*c.k
F.arrets.forEach((v,i)=>{const w=i?F.arrets[i-1]:corps,l=long(s,v.par),u0=w.f>=0?w.u:v.vers>0?0:l,u1=v.f>=0?v.u:v.vers>0?l:0
desCourbe(s,v.par,u0,u1).forEach((p,j)=>{if(j||!i)pts.push([p[0]+e,p[1]+e])})})
if(pts.length<2)return
c.g.alpha(0.75);c.g.path(pts,D.nuit,3.4*c.k);c.g.alpha(1)
const tirets=[]
for(let i=1;i<pts.length;i++){const[x0,y0]=pts[i-1],[x1,y1]=pts[i]
tirets.push(dchBande([x0+(x1-x0)*0.14,y0+(y1-y0)*0.14],[x0+(x1-x0)*0.8,y0+(y1-y0)*0.8],1.3*c.k))}// Le noyau refuse un tracé de plus de 64 points : trois longs arrêts en feraient davantage.
const T=lumTeinte(c,q)
for(let i=0;i<tirets.length;i+=10)c.g.poly(dchUn(tirets.slice(i,i+10)),T.hi)}// La place d'une carte : sur le fil où elle partira, un peu après le point ; les suivants du même départ se rangent derrière.
function dtoLieu(s,o,rang,k){const l=long(s,o.f)
if(o.fait==='couper'){const[x,y]=resXY(s,o.f,l/2);return{x,y,r:null}}const de=departDe(s,o.f,o.sens),P=s.res.pts,bout=P[boutDe(s,o.f,o.sens)],loin=Math.sqrt((P[de][0]-bout[0])**2+(P[de][1]-bout[1])**2)||1
const part=borne((20+rang*15)*k/loin,0.12,0.8),u=o.sens>0?l*part:l*(1-part),[x,y]=resXY(s,o.f,u),d=resDir(s,o.f,u,o.sens)
return{x,y,r:Math.atan2(d[1],d[0])}}// Un ordre scellé, à la couleur de qui l'a posé. r : l'angle où il part, ou null pour une coupe ; ouvre, de 0 à 1 : ses deux volets s'écartent et
// la lumière en sort. Dessiné autour de l'origine, comme tout ce qui n'est pas dans un calque.
function dtoCarte(c,x,y,r,q,ouvre){const g=c.g,k=c.k*0.95,w=6.4,h=7.6,T=lumTeinte(c,q)
g.push();g.translate(x,y);g.scale(k)// Elle luit d'abord, encore close, puis ses volets partent : ouverte d'un coup, on ne voyait que deux pavés sans rapport avec elle.
if(ouvre)lumLueur(c,0,0,13+9*ouvre,T.lu,ouvre<0.4?0.4+1.5*ouvre:1.6*(1-ouvre))
if(ouvre>=0.4){const w0=(ouvre-0.4)/0.6,d=8*w0
g.alpha(1-w0*w0)
for(const j of[-1,1])g.fade([[-w,j*(h+d)],[w,j*(h+d)],[w,j*(1+d)],[w*0.4,j*(0.2+d)],[-w*0.4,j*(1.6+d)],[-w,j*(0.6+d)]],T.c,T.lo,1.2)
g.alpha(1);g.pop()
return}// La flèche sort de sous l'ordre, du côté où l'action part : la seule chose que les autres apprennent.
if(r!==null&&!ouvre){const X=Math.cos(r)*11,Y=Math.sin(r)*11
g.alpha(0.6);g.poly(dtoPose(DTO_SUR,X+0.5,Y+0.8,1.22,r),D.nuit);g.alpha(1);g.fade(dtoPose(DTO_SUR,X,Y,1,r),T.coeur,T.c,r)}// Coins coupés : une cassette, pas une carte à jouer. Son ombre portée, d'un seul côté, la détache d'un câble de sa propre couleur (D-616)
g.alpha(0.5);g.poly([[-w+1,-h+3.4],[w+1.2,-h+1.4],[w+1.2,h-0.6],[w-0.8,h+1.5],[-w+1,h+1.5]],'#000000');g.alpha(1)
g.fade([[-w,-h+2],[-w+2,-h],[w,-h],[w,h-2],[w-2,h],[-w,h]],T.cl,T.lo,1.1)
g.fadeRect(-w+1.3,-h+1.5,2*w-2.6,2*h-3,'#18212b',D.nuit,1.5,0.6)
if(r===null)dgeCiseauxPleins(g,-0.3,0,0.72)
else{g.path(DTO_QUI,T.coeur,1.5);g.rect(-0.8,3,1.6,1.6,T.coeur)}g.pop()}// NOTE 2026-12-28 : le nombre de cartes empilées va au-dessus, sinon dessous ou à côté : posé sous un pseudo, il ne se lisait plus.
const DTO_COINS=[[0,-9],[0,9],[-9,0],[9,0]]
function dtoNombre(c,s,a,m){const l=DTO_COINS.map((d)=>[m.x+d[0]*c.k,m.y+d[1]*c.k]),gens=dgeGens(c,s,a)
return l.find((q)=>dgeLibre(c,s,a,q[0],q[1],6.2,6.2))||l.find((q)=>!gens.some((n)=>Math.abs(n.nomX-q[0])<n.nomL+4&&Math.abs(n.nomY-q[1])<9))||l[0]}const dtoFoule=(a)=>a.players.length>4
function dtoCartes(c,s,a,q,F,ouvre){const vus={},cle=(o)=>o.f*2+(o.sens>0?1:0)+(o.fait==='couper'?0.5:0),l=F.ordres.filter((o)=>!o.tard),foule=dtoFoule(a)
for(const o of l){const n=cle(o),rang=vus[n]||0
vus[n]=rang+1
if(foule&&rang)continue
const m=dtoLieu(s,o,rang,c.k),nb=foule?l.filter((z)=>cle(z)===n).length:1
dtoCarte(c,m.x,m.y,m.r,q,ouvre)
if(nb>1&&!ouvre){const[X,Y]=dtoNombre(c,s,a,m);dgeTole(c,X,Y,5,5.2,lumTeinte(c,q).lu,'bas');c.g.text(String(nb),X,Y-3.6,D.ecru,{align:'center',size:0.86})}}}// Où il sera : sa place vide, projetée. Un contour de socle, un cône de lumière et sa tête, à demi transparents, rayés : jamais son Skin entier en
// double, sinon on ne saurait plus lequel est le vrai.
function dtoPatron(c,x,y,q){const g=c.g,u=dgeU(c)*1.15,k=u/18,T=lumTeinte(c,q)
lumFlaque(c,x,y,17*k,T.lu,0.55)
g.push();g.translate(x,y);g.scale(k)
g.alpha(0.34);g.fade([[-6.4,0.6],[6.4,0.6],[9,-15.6],[-9,-15.6]],D.nuit,T.lu,-DGE_TAU/4);g.alpha(1)
g.path(lumOct(0,0,9.6,4.6),D.nuit,2.2,true);g.path(lumOct(0,0,9.6,4.6),T.lu,1,true);lumMarque(c,q.id,0,0.1,1.9,T.coeur)
g.pop()
g.alpha(0.78);desTete(c,x,y-u*0.5,u*0.35,q);g.alpha(0.5)
g.poly(dgeUn([0,1,2,3].map((i)=>desBoite(x-u*0.36,y-u*(0.8-i*0.16),u*0.72,0.045*u))),D.nuit);g.alpha(1)}// Le fil visé, au départ de l'hologramme : c'est là que A lâchera, et que la prochaine poussée mènera.
function dtoVise(c,s,F,q,x,y){if(F.f>=0)return
const l=long(s,F.fil),d=resDir(s,F.fil,F.sens>0?l*0.12:l*0.88,F.sens),r=Math.atan2(d[1],d[0]),v=12*c.k+(c.t?Math.sin(c.t*5)*0.8*c.k:0),X=x+d[0]*v,Y=y+d[1]*v,T=lumTeinte(c,q)
lumLueur(c,X,Y,9*c.k,T.lu,0.6);c.g.alpha(0.6);c.g.poly(dtoPose(DTO_FLECHE,X+0.5*c.k,Y+0.8*c.k,c.k*1.4,r),D.nuit);c.g.alpha(1);c.g.fade(dtoPose(DTO_FLECHE,X,Y,c.k*1.2,r),T.coeur,T.c,r)}// Il a fini : une coche sous ses pieds, à tous les effectifs. On voit d'un coup d'œil qui l'on attend.
function dtoFini(c,x,y){const g=c.g,k=Math.max(0.8,c.k),Y=Math.min((c.bord?c.bord.y1:180)-9*k,y+7*k)
dgeTole(c,x,Y+2.1*k,7*k,5.4*k,D.sauge,'bas');g.path(dtoPose(DTO_COCHE,x,Y+1.8*k,k*1.15),D.sauge,1.7*k)}// Ce qui reste à faire, sous ses pieds : ses ordres encore en main, puis ses pas, une pastille verte chacun (D-183).
// Une place vide est une action jouée.
// Une IA n'en a pas besoin, et la page est déjà pleine à huit.
function dtoReste(c,s,a,p,q,F,x,y){const g=c.g,k=Math.max(0.9,c.k),max=a.statOpt(p).mouvements,B=dgeBord(c,a),w=(PT.ordres*7.4+max*5.2+7)*k,pris=c.restes=c.restes||[]// Deux patrons au même nœud ont chacun leur rangée : l'une sur l'autre, on lisait six actions pour un seul joueur.
let X=borne(x,B.x0+w/2+2,B.x1-w/2-2)
const libre=(v)=>v>B.y0+8*k&&v<B.y1-6*k&&!pris.some((z)=>Math.abs(z[0]-X)<(z[2]+w)/2+2&&Math.abs(z[1]-v)<14*k),bas=Math.min(B.y1-7*k,y+8*k)// D'abord une place où rien n'est caché : sous ses pieds, la rangée couvrait le nœud d'à côté, celui qu'on est peut-être en train de choisir.
const hauts=[bas,bas+7*k,y-dgeU(c)*1.3-8*k,y-dgeU(c)*1.3-22*k],cotes=[0,-0.35,0.35,-0.7,0.7]
const vide=hauts.flatMap((v)=>cotes.map((e)=>[borne(X+e*w,B.x0+w/2+2,B.x1-w/2-2),v])).find((q)=>libre(q[1])&&dgeVide(c,s,a,q[0],q[1],w/2,5.4*k))
if(vide)X=vide[0]
const Y=vide?vide[1]:hauts.filter((v,i)=>i!==1).find(libre)||bas,G=X-w/2+3*k
pris.push([X,Y,w])
const T=lumTeinte(c,q)
dgeTole(c,X,Y,w/2+1,6.2*k,T.lu,'bas')
for(let i=0;i<PT.ordres;i++){const la=i<PT.ordres-F.ordres.length,m=G+(i+0.5)*7.4*k// Une cassette encore en main est allumée ; un ordre donné laisse son logement noir.
g.rect(m-2.8*k,Y-4*k,5.6*k,7.4*k,la?T.c:D.nuit,0.7*k)
if(la)g.rect(m-1.6*k,Y-2.7*k,3.2*k,1.5*k,T.coeur,0.3*k)}const reste=Math.max(0,max-F.arrets.length)
if(max>0)g.pips(G+(PT.ordres*7.4+3.4)*k,Y,max,reste,2.1*k,D.sauge)}// Là où vont se poser les patrons : deux au même arrêt se décalent, comme deux Skins.
function dtoLa(c,s,a){const B=dgeBord(c,a),la=a.players.filter((p)=>s.pl[p.id].enJeu&&!s.pl[p.id].sorti&&s.pt.f[p.id]).map((p)=>{const F=s.pt.f[p.id],[x,y]=resLieu(s,F)
return{p,F,x,y:y+4*c.k,seul:!F.arrets.length}})
for(const m of la){if(m.seul){const g=dgeMien(c,s,a,m.p);if(g){m.x=g.X;m.y=g.Y;m.sous=g.sous}continue}const memes=la.filter((n)=>!n.seul&&Math.abs(n.F.u-m.F.u)<0.01&&n.F.n===m.F.n&&n.F.f===m.F.f),i=memes.indexOf(m)// Qui se tient déjà là garde sa place : le patron se pose à côté du corps, jamais dessus.
const corps=la.some((n)=>n.p.id!==m.p.id&&s.pl[n.p.id].f<0&&m.F.f<0&&s.pl[n.p.id].n===m.F.n)
m.dx=(i-(memes.length-1)/2)*dgeU(c)*1.15+(corps?dgeU(c)*(m.x>(B.x0+B.x1)/2?-1.3:1.3):0)}for(const m of la)m.x=borne(m.x+(m.dx||0),B.x0+10,B.x1-10)
return la.sort((m,n)=>m.y-n.y)}function dtoChoix(c,s,a){const la=dtoLa(c,s,a),foule=dtoFoule(a)
for(const m of la)dtoChemin(c,s,desQui(a,m.p.id),m.F,s.pl[m.p.id])
for(const m of la)dtoCartes(c,s,a,desQui(a,m.p.id),m.F,0)
for(const m of la){const q=desQui(a,m.p.id),moi=!(m.p.level>0),bas=m.y+(m.sous?10:m.seul?7:0)*c.k,[X,Y]=resLieu(s,m.F)
if(moi||!foule)dtoVise(c,s,m.F,q,X,Y)
if(!m.seul)dtoPatron(c,m.x,m.y,q)
if(m.F.pret&&moi)dtoFini(c,m.x,bas)
else if(moi&&!foule)dtoReste(c,s,a,m.p,q,m.F,m.x,bas)}}function dtoTout(c,s,a){if(!s.pt||s.scene>0)return
if(a.turn&&a.turn.together){dtoChoix(c,s,a);return}if(s.pt.horloge<DTO_OUVRE)for(const p of a.players)if(s.pl[p.id].enJeu)dtoCartes(c,s,a,desQui(a,p.id),s.pt.f[p.id],(s.pt.horloge+1)/DTO_OUVRE)}// ---------- 86 : les quatre boss de l'aventure (préfixe bos ; dmiBoss est appelé par 80 et 88) ----------
// De grandes machines rongées, sans œil ni visage : une masse, un cœur en surcharge, et ce qu'il faut frapper cadré de quatre crochets
// blancs (bosMire). Le même signe pour tous : on l'apprend sur le premier, on le cherche sur les suivants.
//
// Elles se posent sur des fils de toutes les directions : chaque pièce est donc un vrai volume (long, large, haut), tourné puis vu de trois
// quarts. bosMasse n'en dessine que les faces qu'on voit, chacune selon le projecteur : une rame qui monte montre son dos, pas son nez.
const BOS_PLAT=0.62                                                 // ce que la vue écrase du sol
// Huit tons, du reflet au creux : une face prend le sien selon ce qu'elle regarde.
const bosTons=(hi,c,lo)=>autour(8).map((i)=>(i<4?desMix(hi,c,i/3):desMix(c,lo,(i-3)/4)))
const BOS_ROUILLE=bosTons('#d8a27c','#8a4f36','#170b07'),BOS_FER=bosTons('#c4d1dc','#566573','#10161d'),BOS_NOIR=bosTons('#7d8792','#333b45','#090c11')// La carène de l'Araignée, plus sombre que toute dalle et très claire où le projecteur la prend ; l'acier du bouclier, le plus clair de la salle.
// Ses pattes sont d'un ton plus clair : elles se comptent devant la masse au lieu de s'y fondre.
const BOS_CARENE=bosTons('#e3a985','#552a1d','#0d0504'),BOS_PATTE=bosTons('#f0c3a2','#925840','#1c0d08'),BOS_CLAIR=bosTons('#f4f9fc','#93a6b6','#27323c')// Une direction de l'écran, ramenée au sol et arrondie à un trente-deuxième de tour : les dégradés d'une rame en ligne droite se gardent.
function bosVers(w){const q=Math.round(Math.atan2(Math.sin(w)/BOS_PLAT,Math.cos(w))/LUM_TAU*32)/32*LUM_TAU
return[Math.cos(q),Math.sin(q)]}// a : devant, l : à droite, z : en haut.
const bosPt=(V,a,l,z)=>[V[0]*a-V[1]*l,(V[1]*a+V[0]*l)*BOS_PLAT-z]
const bosPts=(V,l)=>l.map((q)=>bosPt(V,q[0],q[1],q[2]))// Un volume convexe entre un contour bas et un contour haut ([a, l, z], autant de points). Rend, côté par côté, ceux qu'on voit.
function bosMasse(c,V,bas,haut,tons){const M=(q)=>[V[0]*q[0]-V[1]*q[1],V[1]*q[0]+V[0]*q[1],q[2]],B=bas.map(M),H=haut.map(M),n=B.length,vus=[]
const milieu=(l)=>[0,1,2].map((i)=>l.reduce((v,q)=>v+q[i],0)/l.length),O=milieu(B.concat(H))
const face=(l)=>{const u=[0,1,2].map((i)=>l[2][i]-l[0][i]),w=[0,1,2].map((i)=>l[l.length-1][i]-l[1][i]),m=milieu(l)
let N=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]]
const d=Math.sqrt(N[0]*N[0]+N[1]*N[1]+N[2]*N[2])||1,s=N[0]*(m[0]-O[0])+N[1]*(m[1]-O[1])+N[2]*(m[2]-O[2])<0?-1/d:1/d
N=N.map((v)=>v*s)
if(N[1]+BOS_PLAT*N[2]<=0.03)return false
const i=borne(Math.round((0.66+0.32*N[0]-0.5*N[2]+0.04*N[1])*6),0,5)
c.g.fade(l.map((q)=>[q[0],q[1]*BOS_PLAT-q[2]]),tons[i],tons[i+2],1.25)
return true}
for(let i=0;i<n;i++){const j=(i+1)%n;vus.push(face([B[i],B[j],H[j],H[i]]))}face(H)
return vus}const bosAnneau=(r,z,n=8,w=0.5)=>autour(n).map((i)=>{const t=(i+w)/n*LUM_TAU;return[Math.cos(t)*r,Math.sin(t)*r,z]})// L'arête d'un tel anneau qui regarde le projecteur : son bord gauche, de notre côté.
const bosArete=(V,r,z)=>bosPts(V,bosAnneau(r,z)).map((q)=>[Math.atan2((q[1]+z)/BOS_PLAT,q[0]),q]).filter((q)=>q[0]>1.1).sort((p,q)=>p[0]-q[0]).map((q)=>q[1])
const bosDalle=(a0,a1,l0,l1,z)=>[[a0,l0,z],[a1,l0,z],[a1,l1,z],[a0,l1,z]]// Le cœur en surcharge, vu par un trou de la tôle. Passé la moitié de sa vie, il bat deux fois plus vite.
function bosCoeur(c,z,x,y,r,k=1){const v=1+0.1*Math.sin(c.t*(z.rage?9:4))
lumLueur(c,x,y,r*2.3*v,D.danger,borne(0.9*k,0,1));lumLueur(c,x,y,r*v,'#fff2d8',borne(k,0,1))}// Où frapper : quatre crochets blancs qui se resserrent. Jamais rouge, le rouge est ce qui nous menace.
function bosMire(c,x,y,r){const d=r*(1+0.09*Math.sin(c.t*5)),b=r*0.5,e=Math.max(0.55,r*0.09)
c.g.poly(dchUn([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[[i*d,j*d],[i*(d-b),j*d],[i*(d-b),j*(d-e)],[i*(d-e),j*(d-e)],[i*(d-e),j*(d-b)],[i*d,j*(d-b)]].map((q)=>[x+q[0],y+q[1]]))),D.ecru)}// Une patte de pylône : cuisse courte, tibia qui s'affine jusqu'au sol.
function bosPatte(c,h,g,p,e,tons){c.g.blade(h[0],h[1],g[0],g[1],tons[5],e*1.25,e)
const dx=p[0]-g[0],dy=p[1]-g[1],d=Math.sqrt(dx*dx+dy*dy)||1,nx=-dy/d*e*0.62,ny=dx/d*e*0.62
c.g.fade([[g[0]+nx,g[1]+ny],[g[0]-nx,g[1]-ny],[p[0]-nx*0.25,p[1]-ny*0.25],[p[0]+nx*0.25,p[1]+ny*0.25]],tons[1],tons[5],0.2)}// Des pattes de grue, d'un même côté de la masse : cuisse épaisse, genou boulonné, tibia qui s'affine jusqu'au sol. [[hanche, genou, pied]…].
// Toutes d'un tracé : une arête froide les détache de la dalle, qui est du même gris que leur ombre.
function bosPattes(c,l,tons,e){const g=c.g,os=(a,b,ea,eb)=>{const x=b[0]-a[0],y=b[1]-a[1],d=Math.sqrt(x*x+y*y)||1,u=-y/d,v=x/d;return[[a[0]+u*ea,a[1]+v*ea],[b[0]+u*eb,b[1]+v*eb],[b[0]-u*eb,b[1]-v*eb],[a[0]-u*ea,a[1]-v*ea]]}// Le bord d'un os qui regarde en haut à gauche
const bord=(q)=>{const s=q[0][0]+q[0][1]+q[1][0]+q[1][1]<q[2][0]+q[2][1]+q[3][0]+q[3][1]?[q[0],q[1]]:[q[3],q[2]],m=[0,1].map((i)=>q[0][i]+q[1][i]+q[2][i]+q[3][i]).map((v)=>v/4),r=(p)=>[p[0]+(m[0]-p[0])*0.12,p[1]+(m[1]-p[1])*0.12];return[s[0],s[1],r(s[1]),r(s[0])]}
const C=l.map((p)=>os(p[0],p[1],3.4*e,2.9*e)),T=l.map((p)=>os(p[1],p[2],3.5*e,0.8*e))
g.alpha(0.5);g.poly(dchUn(l.map((p)=>[[p[2][0]-2,p[2][1]-0.6],[p[2][0]+2,p[2][1]-1],[p[2][0]+9,p[2][1]+3.4],[p[2][0]+6,p[2][1]+4]])),D.nuit);g.alpha(1)
g.fade(dchUn(T),tons[1],tons[6],1.3);g.fade(dchUn(C),tons[1],tons[5],1.2)
g.poly(dchUn(C.concat(T).map(bord)),'#c9d6e0')
g.poly(dchUn(l.map((p)=>dchRond(p[1][0],p[1][1],3.3*e,8))),BOS_FER[3]);g.poly(dchUn(l.map((p)=>os([p[1][0]-1.5*e,p[1][1]+0.7*e],[p[1][0]+1.5*e,p[1][1]-0.7*e],0.45*e,0.45*e))),BOS_FER[6])}// Un rotor vu de biais : le disque dit qu'il tourne, deux pales disent où.
function bosRotor(c,x,y,r,sens,tourne){const g=c.g,t=tourne?c.t*21*sens:0.35*sens,dx=Math.cos(t)*r,dy=Math.sin(t)*r*0.3
if(tourne){g.alpha(0.2);g.ellipse(x,y,r,r*0.3,'#d8c8bc');g.alpha(1)}g.blade(x,y,x+dx,y+dy,'#e6d8cc',1.5,0.5);g.blade(x,y,x-dx,y-dy,'#cbb8aa',1.5,0.5)}const BOS_WAGON=[bosDalle(-4.7,4.7,-4.2,4.2,1.6),bosDalle(-4.3,4.3,-3.1,3.1,11.4)]
const BOS_MOTRICE=[[[-6,-5.2,1.6],[6.4,-5.2,1.6],[9,-3.6,1.6],[9,3.6,1.6],[6.4,5.2,1.6],[-6,5.2,1.6]],[[-5.6,-4,15.6],[2.6,-4,15.6],[4.4,-2.8,15.6],[4.4,2.8,15.6],[2.6,4,15.6],[-5.6,4,15.6]]]// Sa gueule : un sabot au ras du rail, une mâchoire montée sur la cabine. o : de combien elle est levée.
const BOS_SABOT=[[[5,-5.6,0.4],[16,-5.2,0.4],[16,5.2,0.4],[5,5.6,0.4]],[[5,-5,3.6],[14.4,-4.6,2.6],[14.4,4.6,2.6],[5,5,3.6]]]
const bosMors=(o)=>[[[5,-5.2,6.6+o*0.5],[15.4,-5,5.6+o*1.4],[15.4,5,5.6+o*1.4],[5,5.2,6.6+o*0.5]],[[5,-4.4,11.4+o*0.5],[12,-4,10.6+o*1.2],[12,4,10.6+o*1.2],[5,4.4,11.4+o*0.5]]]
const BOS_FAIT={// Une rame de métro échappée de son tunnel, une gueule de broyeur à la place des tampons. Un wagon perdu se voit de l'autre bout de la
// table ; celui qui passe sur un pont se cadre : c'est là qu'on le lui ôte.
goulue(c,z,x,y,k){const g=c.g,l=z.corps||[[0,0],[-10.6,-1.6],[-21,-3.4],[-31,-5.4]].map((q)=>[x+q[0]*z.sens*k,y+q[1]*k]),n=l.length
const sur=(i)=>bosVers(i?Math.atan2(l[i-1][1]-l[i][1],l[i-1][0]-l[i][0]):z.vers),V0=sur(0),monte=V0[1]<-0.2// Les attelages : le rouge qui court d'un wagon à l'autre est ce qui la tient ensemble.
if(n>1){const p=l.map((q)=>[q[0],q[1]-4*k]);g.path(p,D.nuit,3.6*k);g.path(p,D.danger,1.3*k)}const cote0=V0[0]<0?-1:1,mors=()=>{const o=0.6+4.6*z.ouvre,M=bosMors(o),S=BOS_SABOT,dents=(B,h,e)=>{// Des dents sur le flanc et sur le bord qu'on voit : c'est à elles qu'on reconnaît une gueule.
const A=B[cote0>0?3:0],C=B[cote0>0?2:1],D2=B[cote0>0?1:2],sur=(p,q,v)=>p.map((w,i)=>w+(q[i]-w)*v),l=[]
const pose=(p,q,n)=>{for(let i=0;i<n;i++){const B2=[0.3,0.7].map((v)=>{const m=sur(p,q,(i+v)/n);return[m[0],m[1],m[2]+h]});l.push([sur(p,q,(i+0.14)/n),B2[0],B2[1],sur(p,q,(i+0.86)/n)].map((w)=>bosPt(V0,...w)))}}
if(Math.abs(V0[0])>0.3)pose(A,C,3)
if(V0[1]>-0.1)pose(C,D2,3)
if(l.length)g.poly(dchUn(l),e)}
bosMasse(c,V0,S[0],S[1],BOS_FER)
bosCoeur(c,z,...bosPt(V0,9,0,5),4.4+3*z.ouvre,0.8+0.2*z.ouvre)
dents(S[1],2.2,BOS_FER[2])
bosMasse(c,V0,M[0],M[1],BOS_FER)
dents(M[0],-2.5,BOS_FER[0])}
l.map((q,i)=>[q[1],i]).sort((v,w)=>v[0]-w[0]).forEach(([,i])=>{const V=i?sur(i):V0,cote=V[0]<0?-1:1,e=i?1:1.12,h=Math.sin(c.t*13+i*1.9)*(z.marche?0.25:0),B=i?BOS_WAGON:BOS_MOTRICE
g.push();g.translate(l[i][0],l[i][1]);g.scale(k*e)
if(!c.leger){g.alpha(0.5);g.poly(bosPts(V,bosDalle(-6,6,-5.4,5.4,0)).map((q)=>[q[0]+3,q[1]+1.8]),D.nuit);g.alpha(1)}if(!i&&monte)mors()
g.translate(0,h)
const vus=bosMasse(c,V,B[0],B[1],i%2?BOS_NOIR:BOS_ROUILLE)// Sur le flanc qu'on voit, des fenêtres rouges ; celles du dernier wagon s'éteignent une à une avec ce qui lui reste.
const allume=i===n-1&&i?Math.ceil(z.bout*3):3,F=autour(3).map((j)=>{const a=-3.7+j*2.6;return[[a,3.95*cote,5],[a+2,3.95*cote,5],[a+2,3.55*cote,8.4],[a,3.55*cote,8.4]].map((q)=>bosPt(V,i?q[0]:q[0]-1.2,i?q[1]:q[1]*1.21,q[2]*(i?1:1.2)))})
if(Math.abs(V[0])>0.25){if(allume<3)g.poly(dchUn(F.slice(allume)),D.nuit);if(allume>0)g.poly(dchUn(F.slice(0,allume)),z.rage?'#ff8a5c':D.danger)}const zt=i?11.4:15.6,lt=i?3.1:4// Le toit : une grille d'aération par où l'on voit qu'elle chauffe, une arête prise par le projecteur.
g.poly(bosPts(V,bosDalle(-3,i?3:1.6,-lt*0.42,lt*0.42,zt)),BOS_NOIR[6])
g.poly(dchUn(autour(3).map((j)=>bosPts(V,bosDalle(-2.4+j*1.6,-1.8+j*1.6,-lt*0.34,lt*0.34,zt)))),i?'#8a3220':D.danger)
if(!c.leger||!i)g.path(bosPts(V,V[0]>=0?[[-4.2,-lt,zt],[i?4.2:2.6,-lt,zt]]:[[-4.2,lt,zt],[i?4.2:2.6,lt,zt]]),D.lisere,0.4)
if(!i){if(vus[2]){// Le pare-brise crevé : on ne voit que le feu qu'il y a derrière.
const P=(v,l)=>bosPt(V,9-4.6*v,l*(1-0.22*v),1.6+14*v)
g.poly([P(0.72,-3),P(0.72,3),P(0.95,3),P(0.95,-3)],D.nuit)
g.poly([P(0.78,-2.6),P(0.78,2.6),P(0.88,2.6),P(0.88,-2.6)],z.rage?'#ffb08a':D.danger)}// Deux tuyaux qui fument, plantés derrière la cabine.
for(const d of[-1,1]){const p=bosPt(V,-4,d*2.6,15.6);g.fade([[p[0]-1,p[1]],[p[0]-0.8,p[1]-6.4],[p[0]+0.8,p[1]-6.4],[p[0]+1,p[1]]],BOS_FER[1],BOS_FER[6],0.1)}}if(z.pont&&z.pont[i])bosMire(c,0,-5,9.6)
if(!i&&!monte)mors()
g.pop()})// Ses phares ouvrent la voie : on voit où elle va avant qu'elle y soit.
if(z.m)lumFaisceau(c,l[0][0]+V0[0]*18*k,l[0][1]+(V0[1]*11-3)*k,Math.atan2(V0[1]*BOS_PLAT,V0[0]),40*k,'#ffd9b0',0.34,0.3)},// Un transformateur monté sur six hautes pattes : sa masse est en l'air, nos machines se battent à ses pieds et ne la cachent plus. Assise, elle
// tourne son bouclier d'acier clair vers le fil le plus chargé ; son réacteur, sur le dos, est nu.
bobineuse(c,z,x,y,k){const g=c.g,assise=z.face!==undefined,V=bosVers(assise?z.face:z.sens>0?0:Math.PI),charge=z.tire,h=z.marche?Math.sin(c.t*9):0
const secoue=charge>0?Math.sin(c.t*40)*0.5*charge:0
const pattes=(l)=>l.map(([d,i])=>{const w=d/360*LUM_TAU,cx=Math.cos(w),cy=Math.sin(w)*BOS_PLAT,m=Math.max(0,i%2?h:-h)*3;return[[cx*10,cy*10-24],[cx*23,cy*23-34-m*0.7],[cx*30,cy*30-m]]})
const arriere=pattes([[-40,0],[220,1],[-3,1],[183,0]]),avant=pattes([[40,0],[140,1]])
const reacteur=()=>{const q=Math.max(0,V[1]),p=bosPt(V,-9.5,0,31+9*q),R=(r)=>dchRond(p[0],p[1],r,8)// Son siège : un tronc d'acier planté dans la carène. De face, il dépasse par-dessus ; de dos, il en tient le milieu.
const s=bosPt(V,-5,0,27);g.blade(s[0],s[1],p[0],p[1],BOS_NOIR[3],13,13)
g.fade(R(8.6),BOS_CLAIR[1],BOS_CLAIR[6],0.9);g.fade(R(6.6),'#1a0906','#5c1a0e',1.57)
bosCoeur(c,z,p[0],p[1],5.6)
const o=R(6.6);g.path([o[3],o[4],o[5],o[6]],'#ffb59a',0.45)}
const carene=()=>{bosMasse(c,V,bosAnneau(8.5,12),bosAnneau(15.5,20.5),BOS_NOIR)// La fente du ventre : la surcharge en fait le tour, on la voit de partout.
g.poly(bosAnneau(15.4,21.4).map((q)=>bosPt([1,0],...q)),z.rage?'#ff8a5c':D.danger)
bosMasse(c,V,bosAnneau(15.8,22.4),bosAnneau(12.4,32),BOS_CARENE)
bosMasse(c,V,bosAnneau(12.4,32),bosAnneau(8.4,35.6),BOS_CARENE)
g.path(bosArete(V,12.4,32),D.lisere,0.55)
const I=[-7,7].map((v)=>bosPt(V,3.5,v,34.5)).sort((p,q)=>p[1]-q[1])
for(const p of I)lumIsolateur(c,p[0],p[1],8.6,2.1,4)
lumArc(c,I[0][0],I[0][1]-9,I[1][0],I[1][1]-9,D.danger,Math.floor(c.t*(z.rage?14:7)),1,2.6)}
const plaques=(devant)=>autour(3).map((i)=>{const w=(i-1)*0.56,u=[Math.cos(w),Math.sin(w)],P=(r,t,v)=>[u[0]*r-u[1]*t,u[1]*r+u[0]*t,v]
return[bosPt(V,u[0]*18,u[1]*18,0)[1],()=>{const q=bosPt(V,u[0]*13,u[1]*13,18),r=bosPt(V,u[0]*20,u[1]*20,14)
g.line(q[0],q[1],r[0],r[1],BOS_NOIR[3],2.6)
const vus=bosMasse(c,V,[P(20.4,-6.4,3),P(24,-7,3),P(24,7,3),P(20.4,6.4,3)],[P(18.6,-5.8,25),P(21,-6.2,25),P(21,6.2,25),P(18.6,5.8,25)],BOS_CLAIR)
if(vus[1])g.poly([P(23.3,-4.8,9),P(23.3,4.8,9),P(22.9,4.8,11.6),P(22.9,-4.8,11.6)].map((v)=>bosPt(V,...v)),charge>0?'#ffb08a':D.danger)
g.path([P(21,6.2,25),P(21,-6.2,25),P(18.6,-5.8,25)].map((v)=>bosPt(V,...v)),'#ffffff',0.5)}]}).filter((q)=>q[0]>0===devant).sort((p,q)=>p[0]-q[0]).forEach((q)=>q[1]())// Le réacteur après les pattes de devant : c'est ce qu'on vise, rien ne le coupe.
const dessus=()=>{carene();bosPattes(c,avant,BOS_PATTE,1);reacteur()},pose=(fait)=>{g.push();g.translate(x+secoue*k,y);g.scale(k);fait();g.pop()}
pose(()=>{// Le secteur qu'elle garde, au sol : il se lit même quand la carcasse cache le bouclier.
if(assise)for(const[r,e]of[[29,1.9],[32.4,0.7]])g.path(autour(9).map((i)=>{const w=(i-4)*0.19;return bosPt(V,Math.cos(w)*r,Math.sin(w)*r,0)}),D.acierHi,e)
bosPattes(c,arriere,BOS_CARENE,0.85)
if(assise)plaques(false)
dessus()
if(assise)plaques(true)// Elle va tirer tout ce qui est sur ce fil : l'arc s'y tend et s'allonge jusqu'au coup.
if(charge>0){const p=bosPt(V,23,0,16),q=bosPt(V,25+32*charge,0,5)
lumArc(c,p[0],p[1],q[0],q[1],D.danger,Math.floor(c.t*18),1.7,3)
lumFaisceau(c,p[0],p[1],Math.atan2(q[1]-p[1],q[0]-p[0]),46*charge,D.danger,0.8,0.34)}})// Une machine qui arrive par-derrière passe derrière elle : sa carène et sa cible se reposent par-dessus, sauf quand le bouclier nous fait face.
const mire=()=>{const p=bosPt(V,-9.5,0,31+9*Math.max(0,V[1]));bosMire(c,p[0],p[1],10.4)}
if(z.m)c.dmi.devant=()=>pose(()=>{if(!assise||V[1]<0.2)dessus();mire()});else pose(mire)},// Un coffre de confinement scellé. Trois plaques de blindage, chacune devant le fil qui y mène, gravée du pouvoir qu'elle garde ; au sol,
// le cadran ambre du temps qui reste. Ouvert, il se lève et ne lui restent que les pouvoirs dont la plaque a tenu.
cocon(c,z,x,y,k){const g=c.g,P=z.couches||[[1,-1.57],[1,1.57],[1,0]],V=[Math.cos(0.39),Math.sin(0.39)]
if(z.ouvert){bosCaisson(c,z,x,y,k,P.map((q)=>q[0]>0));return}g.push();g.translate(x,y);g.scale(k)// Vingt-quatre cellules : la même horloge que la rampe de la dalle.
const cel=(de,a,col)=>{for(let i=de;i<a;i+=8)g.poly(dchUn(autour(Math.min(8,a-i)).map((j)=>{const t=(i+j)/24*LUM_TAU-Math.PI/2,u=t+0.19;return[[t,21],[u,21],[u,18.6],[t,18.6]].map((q)=>[Math.cos(q[0])*q[1],Math.sin(q[0])*q[1]*BOS_PLAT-1])})),col)}
const n=Math.ceil(z.heure*24)
g.ellipse(0,-1,23,23*BOS_PLAT,D.nuit);if(n>0)cel(0,n,D.ambre);if(n<24)cel(n,24,'#2a313a')
const plaque=([part,angle],i)=>{const cx=Math.cos(angle)*21,cy=Math.sin(angle)*19-8,o=LUM_TAU/16,H=(r,dx=0,dy=0)=>autour(6).map((j)=>[cx+dx+Math.cos(j/6*LUM_TAU)*r,cy+dy+Math.sin(j/6*LUM_TAU)*r*0.94])
g.blade(Math.cos(angle)*11,Math.sin(angle)*7.4-3,cx,cy,BOS_NOIR[3],4,3)
if(part<=0){// Arrachée : un moignon tordu, le pouvoir barré dans le noir.
g.fade(H(6),BOS_NOIR[3],BOS_NOIR[7],1.1);g.poly(H(4.8),D.nuit);bosPouvoir(c,i,cx,cy,0.62,'#4a5662')
g.line(cx-4,cy+4,cx+4,cy-4,D.brume,1);return}g.poly(H(8.6,0.9,1.5),BOS_FER[7]);g.fade(H(8.6),BOS_FER[0],BOS_FER[4],1.1);g.poly(H(6.9),'#120b0a')
const f=H(8.4);g.path([f[2],f[3],f[4],f[5]],D.lisere,0.4)
bosPouvoir(c,i,cx,cy-0.9,0.86,D.rouge)// Trois voyants : ce qui tient encore de cette plaque.
const v=Math.ceil(part*3)
const cases=(de,a)=>dchUn(autour(a-de).map((j)=>dchBande([cx-3.6+(de+j)*2.6,cy+4.6],[cx-1.6+(de+j)*2.6,cy+4.6],0.65)))
g.poly(cases(0,v),D.ecru);if(v<3)g.poly(cases(v,3),'#39434d')}
const corps=()=>{bosMasse(c,V,bosAnneau(13.4,0),bosAnneau(12.8,2.4),BOS_NOIR)
bosMasse(c,V,bosAnneau(11.6,2.4),bosAnneau(9.8,11.6),BOS_ROUILLE)// La porte ronde : scellée, on ne voit que la lueur qui filtre autour.
g.poly(dchRond(0.5,-2,5.6,14),D.nuit);lumLueur(c,0.5,-2,9,D.danger,0.75+0.2*Math.sin(c.t*2.4))
g.path(dchRond(0.5,-2,5.2,14),D.danger,0.7,true);g.fade(dchRond(0.5,-2,4.3,14),BOS_FER[1],BOS_FER[5],1.1)
g.path([[-1.9,-4],[2.9,0],[0.5,-2],[2.9,-4],[-1.9,0]],BOS_NOIR[6],1.1);g.circle(0.5,-2,1.3,BOS_FER[0])
bosMasse(c,V,bosAnneau(10.6,11.6),bosAnneau(7,14),BOS_NOIR)}
P.forEach((q,i)=>{if(Math.sin(q[1])<-0.2)plaque(q,i)})
corps()
P.forEach((q,i)=>{if(Math.sin(q[1])>=-0.2)plaque(q,i)})
g.pop()},// La plus grande : une plate-forme de levage à six lames d'acier, une couronne d'électrodes. En vol, ses volets sont fermés. Posée, elle plante
// ses lames au sol et ouvre le ventre pour vider le nœud : c'est là, et là seulement, qu'elle craint. NOTE 2026-12-29 : six pétales unis et une
// tête fendue faisaient un papillon à masque ; chaque lame a son bras, sa nervure, deux faces et un bord ébréché, et il n'y a plus de tête.
reine(c,z,x,y,k){const g=c.g,vol=z.etat==='vol',pose=z.etat==='pose'||z.etat==='mange',haut=vol?13+Math.sin(c.t*5)*1.5:0
const bat=pose?0.6:vol?Math.sin(c.t*6)*0.13-0.06:0.12+Math.sin(c.t*5)*0.04,ouvre=pose?1:0,b=z.ouvre
g.push();g.translate(x,y-haut*k);g.scale(k)
if(vol)lumFaisceau(c,0,-8,Math.PI/2,34,D.danger,0.55,0.42)
for(const d of[-1,1]){const L=[[33,-0.78,6],[36,-0.2,6.8],[29,0.4,5.6]].map(([r,w,e],i)=>{const t=w+bat*(1+i*0.12),u=[Math.cos(t),Math.sin(t)];return{r,e,t,P:(v,l)=>[d*(5+u[0]*v-u[1]*l),-24+u[1]*v+u[0]*l]}})// Les bras d'abord, sombres ; chaque lame s'y boulonne à la même distance du corps.
g.poly(dchUn(L.map(({P})=>[P(0,-1.8),P(12,-1.3),P(12,1.3),P(0,1.8)])),BOS_NOIR[2])
for(const{r,e,t,P}of L.slice().reverse()){const w=d>0?t:Math.PI-t
g.fade([P(9,0.3),P(r,0.4),P(r*0.84,e*0.36),P(r*0.82,e*0.12),P(r*0.66,e*0.62),P(r*0.63,e*0.3),P(r*0.44,e*0.76),P(13,e*0.4)],'#1d1410','#4a5763',w)
g.fade([P(9,0.3),P(12,-e*0.42),P(r*0.52,-e),P(r*0.86,-e*0.62),P(r,0.4)],d<0?'#7a5444':'#5e4137',d<0?'#eef4f8':'#b9c7d3',w)}// Les nervures, puis le fil de chaque lame : le projecteur les prend toutes du même côté.
g.poly(dchUn(L.flatMap(({r,e,P})=>[0.5,0.68].map((v)=>[P(r*v,-e*0.86),P(r*v+0.6,-e*0.86),P(r*v+2.2,0.2),P(r*v+1.6,0.2)]))),'#5d6b77')
g.poly(dchUn(L.map(({r,e,P})=>[P(12,-e*0.42),P(r*0.52,-e),P(r*0.86,-e*0.62),P(r,0.4),P(r*0.86,-e*0.62+0.4),P(r*0.52,-e+0.55)])),d<0?'#ffffff':D.lisere)
g.poly(dchUn(L.map(({P})=>dchRond(...P(10.4,0),2,8))),BOS_FER[3]);g.poly(dchUn(L.map(({P})=>[P(9,-0.45),P(11.8,-0.45),P(11.8,0.45),P(9,0.45)])),BOS_FER[6])}// Le ventre : une soute à deux battants, fermée de volets droits ; la cuve derrière.
g.poly([[-8,-22],[8,-22],[5,-2.6],[-5,-2.6]],'#1c0a07')
if(ouvre){bosCoeur(c,z,0,-11.4,6.6);g.path([[-3,-17],[2.6,-13.4],[-2.6,-10],[2.8,-6.4]],'#fff2d8',0.8)}for(const d of[-1,1]){const o=d*ouvre*6,Q=(v,l)=>[d*l+o,v]
g.fade([Q(-22.4,0.4),Q(-22.4,9.6),Q(-19,9.6),Q(-3,5.6),Q(0.6,5.6),Q(0.6,0.4)],BOS_FER[d<0?1:3],BOS_FER[d<0?5:7],1.2)
g.poly(dchUn([-17.6,-13.6,-9.6,-5.6].map((v,i)=>[Q(v,1.7),Q(v,7.4-i),Q(v+1.5,7-i),Q(v+1.5,1.7)])),ouvre?BOS_NOIR[6]:'#7a2415')}// Deux bras de presse de part et d'autre, coudés : ils se referment sur le nœud.
for(const d of[-1,1])g.fade([[d*10,-23],[d*13.6,-23],[d*(17+b*3),-13],[d*(15.4+b*3),-8],[d*(9+b*2),2.6],[d*(8+b*2),0],[d*(12+b*3),-8.6],[d*(13+b*3),-12.6]],BOS_FER[d<0?0:2],BOS_FER[6],1.1)
g.fade([[-14,-21.6],[-14,-27],[-10.4,-31.4],[10.4,-31.4],[14,-27],[14,-21.6],[10,-19.6],[-10,-19.6]],BOS_CARENE[0],BOS_CARENE[6],1.25)
g.path([[-14,-21.8],[-14,-27],[-10.4,-31.4],[9,-31.4]],D.lisere,0.5);g.path([[-13.6,-23.6],[13.6,-23.6]],BOS_NOIR[7],0.6)// La couronne : cinq électrodes sur un tambour, l'arc saute de l'une à l'autre.
const E=autour(5).map((i)=>{const w=-Math.PI/2+(i-2)*0.44;return[Math.cos(w)*13.4,-29+Math.sin(w)*(i===2?15:13)]})
E.forEach((q,i)=>g.blade((i-2)*2,-33,q[0],q[1],BOS_CLAIR[i<3?2:4],2.2,0.7))
g.fade([[-6.4,-29.4],[-5.6,-35],[-3,-36.4],[3,-36.4],[5.6,-35],[6.4,-29.4],[3.4,-27.6],[-3.4,-27.6]],BOS_FER[0],BOS_FER[6],0.5)
g.poly(dchUn([-34.4,-32.2,-30].map((v)=>[[-6,v],[6,v],[6.2,v+1],[-6.2,v+1]])),'#7a4a30')
const u=Math.floor(c.t*(z.rage?12:6)),j=u%4
lumArc(c,E[j][0],E[j][1],E[j+1][0],E[j+1][1],D.danger,u,0.9,1.6)
lumLueur(c,0,-31,9,D.danger,0.6)
g.pop()
const mire=()=>{g.push();g.translate(x,y-haut*k);g.scale(k);bosMire(c,0,-11.4,10);g.pop()}
if(pose&&z.m)c.dmi.devant=mire;else if(pose)mire()},}// Ce que garde une plaque du Caisson : le rotor (il vole), la mâchoire (il vide un nœud), l'onde (il brouille).
function bosPouvoir(c,i,x,y,e,col){const g=c.g
g.push();g.translate(x,y);g.scale(e)
if(!i){g.poly(dchUn([[[0,0.8],[-5.4,-0.4],[-5.4,-2.2],[0,-0.8]],[[0,0.8],[5.4,2.2],[5.4,0.4],[0,-0.8]]]),col);g.circle(0,0,1.5,col);g.line(0,0,0,3.8,col,1)}else if(i===1)for(const d of[-1,1])g.poly([[-5,d*1],[-4.2,d*4.4],[3,d*4.4],[5.4,d*2],[3.4,d*0.4],[2.4,d*2],[0.8,d*0.4],[-0.4,d*2],[-1.8,d*0.4],[-3,d*2]],col)
else{g.circle(-3.4,0,1.4,col);g.arc(-3.4,0,4,-0.8,0.8,col,1.1);g.arc(-3.4,0,6.6,-0.8,0.8,col,1.1)}g.pop()}// Le Caisson levé : le même coffre sur quatre pattes, la porte arrachée. Ce qu'on ne lui a pas ôté se voit : rotors, mâchoires, antenne.
function bosCaisson(c,z,x,y,k,[aile,machoire,poudre]){const g=c.g,vol=z.etat==='vol',haut=vol?13+Math.sin(c.t*5)*1.5:0,h=z.marche?Math.sin(c.t*10):0,V=[Math.cos(0.39),Math.sin(0.39)],b=z.ouvre
g.push();g.translate(x,y-haut*k);g.scale(k)
for(const[px,py,s]of[[-20,-4,1],[20,-4,-1],[-16,4,-1],[16,4,1]]){const m=Math.max(0,h*s)*2.4;bosPatte(c,[px*0.5,-11],[px,py-15-m],[px*(vol?0.72:1.16),py+(vol?-2:0)-m],3.4,py>0?BOS_FER:BOS_NOIR)}// Six pans, un socle, une ceinture d'acier, un couvercle entrouvert : des étages, pour qu'on y voie encore un coffre.
bosMasse(c,V,bosAnneau(10,4,6),bosAnneau(12.6,8,6),BOS_NOIR)
bosMasse(c,V,bosAnneau(11.8,8,6),bosAnneau(10.8,18,6),BOS_ROUILLE)
g.poly(bosPts(V,bosAnneau(10.4,18.6,6)),z.rage?'#ff8a5c':D.danger)
bosMasse(c,V,bosAnneau(12,20,6),bosAnneau(7.4,24.6,6),BOS_FER)
g.path(bosPts(V,bosAnneau(12,20,6)).slice(1,4),D.lisere,0.45)// La porte a cédé : une brèche en long, deux battants tordus, le feu derrière ses barreaux.
g.poly([[-3.4,-16.8],[0.6,-18],[4,-16.4],[4.8,-9],[2.6,-1.8],[-1.6,-1],[-4.4,-8]],D.nuit);bosCoeur(c,z,0.2,-9.4,5.2)
for(const v of[-1.6,1.8])g.path([[v,-17],[v*1.5,-9.4],[v*0.8,-1.6]],'#1a0d09',1)
for(const d of[-1,1])g.fade([[d*3.6,-17],[d*9.4,-15.2],[d*10.4,-8],[d*8.4,-0.6],[d*4.2,-3],[d*5.8,-9.4]],BOS_FER[d<0?0:2],BOS_FER[d<0?5:7],1.2)
bosMire(c,0.2,-9.4,9.4)
if(machoire)for(const d of[-1,1])g.fade([[d*9,-11],[d*(14+b*3),-8],[d*(14+b*3),-0.6],[d*(3+b*4),6],[d*(6.4+b*4),0.6],[d*(9.4+b*3),-4]],BOS_FER[d<0?0:2],BOS_FER[6],1.1)
if(aile)for(const d of[-1,1]){g.blade(d*7,-23,d*18,-28,BOS_NOIR[2],3,2);g.fadeRect(d*18-1.4,-30,2.8,4,BOS_FER[1],BOS_FER[6],0.1,0.4);bosRotor(c,d*18,-30.4,11,d,vol)}if(poudre){g.blade(0,-26,0,-34,BOS_FER[2],2.4,1);for(const r of[3,5.6]){const v=(c.t*1.6+r/5.6)%1;g.alpha(1-v*0.7);g.arc(0,-33,r+v*2,-0.75,0.75,D.rouge,0.9);g.arc(0,-33,r+v*2,Math.PI-0.75,Math.PI+0.75,D.rouge,0.9)}g.alpha(1)}g.pop()}
/*
	* Ce qu'il lui reste : dix cellules à pans droits, comme la rampe de la dalle, en deux moitiés ; la première éteinte, il enrage. La Rame les porte par
	* deux, une paire par wagon. Rien derrière qu'une ombre douce : les cellules vides suffisent à dire la longueur.
	*/
const bosTrou=(g,i)=>(g==='goulue'?Math.floor(i/2):Math.floor(i/5))*1.5
function bosJauge(c,x,y,k,g,part){const p=c.g,X=(i)=>i*3.7+bosTrou(g,i),l=X(9)+3.1,n=borne(part,0,1)*10,C=(i,w,h=3.8,y0=0)=>[[X(i)+1-y0*0.26,y0],[X(i)+1+w-y0*0.26,y0],[X(i)+w-(h+y0)*0.26+1,y0+h],[X(i)+1-(h+y0)*0.26,y0+h]]
p.push();p.translate(x,y);p.scale(k)
p.push();p.scale(1,0.3);lumTache(c,true,0,0,l*0.72,'#000000',0.8);p.pop()
p.translate(-l/2,-1.9)
const vif=autour(Math.ceil(n)).map((i)=>[i,Math.max(0.5,3.1*Math.min(1,n-i))])
if(n<10)p.poly(dchUn(autour(10-Math.floor(n)).map((j)=>C(Math.floor(n)+j,3.1))),'#5a3831')
if(vif.length){p.poly(dchUn(vif.map((v)=>C(v[0],v[1]))),D.danger);p.poly(dchUn(vif.map((v)=>C(v[0],v[1],0.8))),'#ffbda6')}p.pop()}// Le nœud que la Reine a choisi : des dents rouges se referment sur lui, et le cercle se remplit jusqu'à la bouchée.
function bosProie(c,s,m){const g=c.g,[x,y]=resPt(s,m.vise),k=c.k,pose=m.etat==='pose',part=borne(1-m.t/(pose?MITB.pose:MITB.montre),0,1),r=(pose?17:22-5*part)*k
g.push();g.translate(x,y);g.scale(1,BOS_PLAT)
g.alpha(0.28);g.circle(0,0,17*k,D.danger);g.alpha(1)
g.ring(0,0,17.6*k,desMix(D.danger,D.nuit,0.5),1.2*k)
if(part>0.01)g.arc(0,0,17.6*k,-Math.PI/2,-Math.PI/2+LUM_TAU*part,D.danger,2.2*k)
g.poly(dchUn(autour(8).map((i)=>{const w=(i+0.5)/8*LUM_TAU;return[[w-0.16,r+6*k],[w+0.16,r+6*k],[w,r+1*k]].map((q)=>[Math.cos(q[0])*q[1],Math.sin(q[0])*q[1]])})),D.danger)
g.pop()}const DMI_HAUT={goulue:25,bobineuse:45,cocon:33,reine:45}// Sur la dalle, face à des machines deux fois plus nombreuses que ses pattes : le boss est ce qu'on voit d'abord.
const BOS_GRAND={goulue:1.08,bobineuse:1.04,cocon:1.04,reine:1.02}
const BOS_LARGE={goulue:15,bobineuse:21,cocon:20,reine:20}// Ce que la machine montre d'elle. Hors d'une partie (une tuile, un portrait) : au repos, tournée vers nous.
function bosVoit(c,x,y,g,o){const s=c.dmi&&c.dmi.s,m=s&&s.mi.find((q)=>q.g===g&&Math.abs(resLieu(s,q)[0]-x)<0.02&&Math.abs(resLieu(s,q)[1]-y)<0.02),sens=o.sens<0?-1:1
const z={sens,etat:o.etat||'',ouvre:o.leve?0.9:0.3,vers:Math.atan2(0.34,sens),bout:1,rage:false,marche:false,tire:0,n:0}
if(!m)return g==='bobineuse'?{...z,face:sens>0?0.62:2.5}:z
const p=departDe(s,m.f,m.sens),O=resPt(s,p),vers=(f)=>{const F=s.res.fils[f],q=resPt(s,F[0]===p?F[1]:F[0]);return Math.atan2(q[1]-O[1],q[0]-O[0])},d=resDir(s,m.f,m.u,m.sens)
z.m=m;z.n=mitVie(m);z.rage=!!m.demi||z.n<=m.max*MITB.demi
z.sens=Math.abs(d[0])>0.08?(d[0]<0?-1:1):x>160?-1:1
z.vers=Math.atan2(d[1],d[0])
z.marche=z.etat==='marche'
z.ouvre=z.etat==='mange'||z.etat==='gobe'?0.55+0.45*Math.sin(c.t*14):m.leve>0?borne(1-m.leve/36,0.15,1):0
if(g==='goulue'){const l=mitCorps(s,m),v=m.pv[0]/m.bagues
z.corps=l.map((q)=>{const w=resXY(s,q.f,q.u);return[w[0],w[1]+3*c.k]})
z.pont=l.map((q)=>surPont(s,q.f,q.u)&&s.ponts.some((w)=>w.f===q.f&&w.etat<2))
z.bout=borne(v-Math.ceil(v-0.01)+1,0.05,1)}if(g==='bobineuse'&&(z.etat==='assise'||z.etat==='tire')&&m.face>=0){z.face=vers(m.face);z.tire=z.etat==='tire'?borne(1-m.t/MITB.tremble,0.15,1):0;z.fil=desLien(s,m.face)}if(g==='cocon'){const l=mitCouches(s,m),plein=m.max/4
z.ouvert=z.etat!=='dort'&&z.etat!=='sort'
z.heure=borne(1-m.age/MITB.ouvre,0,1)
z.couches=m.couches.map((v,i)=>[borne(v/plein,0,1),z.ouvert||l[i]===undefined?0:vers(l[i])])}return z}
/*
	* Où il se tient et où se pose sa jauge. À part du dessin : 78 garde cette place, sinon son nom s'écrivait dessus. Sur la première rangée, la tête et
	* les points de vie passaient sous le bandeau : tout le corps pend un peu sous son fil. Au bord du terrain, les lames de la Reine restent entières.
	*/
function bosPlace(c,g,etat,x,y){const k=c.k*BOS_GRAND[g],leve=etat==='vol'?13:0,haut=(DMI_HAUT[g]+leve)*k,plus=Math.max(0,dmiHaut(c)+10+haut-y-3*c.k),Y=y+3*c.k+plus
return{k,leve,haut,plus,Y,x:g==='reine'?borne(x,(c.bord?c.bord.x0:0)+38*k,(c.bord?c.bord.x1:320)-38*k):x,vie:Math.max(dmiHaut(c)+5,Y-haut-5)}}function dmiBoss(c,x,y,g,o={}){if(!BOS_FAIT[g])return
const p=c.g,z=bosVoit(c,x,y,g,o),m=z.m,L=m?bosPlace(c,g,z.etat,x,y):{k:c.k*0.72,leve:z.etat==='vol'?13:0,x,Y:y},{k,leve,Y}=L
x=L.x
if(z.heure===undefined)z.heure=1
if(z.corps)z.corps=z.corps.map((q)=>[q[0],q[1]+L.plus])// Une ombre douce même à huit : il est seul de sa taille, et la tache nette des petites machines ferait un trou sous lui.
const leger=c.leger
c.leger=false;lumOmbre(c,x,Y,BOS_LARGE[g]*k,leve*k+8*k,leve?0.6:0.9);c.leger=leger
if(!leve)lumFlaque(c,x,Y,BOS_LARGE[g]*1.5*k,D.danger,z.rage?0.55:0.4)// Le fil qu'elle va tirer rougit d'un bout à l'autre : tout ce qui s'y trouve prendra le coup.
if(z.tire>0){p.alpha(0.3+0.4*z.tire);p.line(...z.fil.A,...z.fil.B,D.danger,(3+3*z.tire)*c.k);p.alpha(1)}// Il va frapper tout ce qui le touche : le rouge gagne le sol depuis ses pieds, et le coup part quand il atteint le bord.
if(m&&m.leve>0){const r=27*k
p.push();p.translate(x,Y);p.scale(1,BOS_PLAT)
p.alpha(0.32);p.circle(0,0,r*z.ouvre,D.danger);p.alpha(1);p.ring(0,0,r,D.danger,1.3*k)
p.pop()}BOS_FAIT[g](c,z,x,Y,k)// Le projecteur de la salle le suit : sans lui, une masse sombre se perd sur la dalle sombre.
if(g!=='bobineuse')lumLueur(c,x-7*k,Y-(DMI_HAUT[g]*0.62+leve)*k,21*k,'#bcd8f5',0.18)
if(z.rage)lumFumee(c,x-5*k,Y-(DMI_HAUT[g]*0.66+leve)*k,9*k,(c.t*0.6)%1,7,0.75)// Les points de vie du boss passent par-dessus nos troupes : au cœur de la mêlée, c'est eux que tout le groupe regarde.
if(m)c.dmi.vie=[x,L.vie,c.k,g,z.n/m.max]}// Ce qu'un boss repasse devant nos machines une fois qu'elles sont dessinées : sa masse, et ce qu'il faut frapper.
const dmiDevant=(c)=>{if(c.dmi&&c.dmi.devant)c.dmi.devant()}// ---------- 86 : les Mites, les boss et les lieux de l'aventure (préfixe dmi) ----------
// Tout ce qui est contre nous est de la ferraille : des machines rouillées qui rongent les câbles, et le feu qui les fait marcher se voit par les
// trous de leur tôle. Jamais une couleur de joueur, jamais un œil : ce feu rouge dit seul « ennemi ». Chaque espèce se reconnaît à sa silhouette,
// parce qu'à trois mètres on ne lit pas un détail : deux mâchoires au ras du sol, trois drones en l'air, un broyeur debout, un dos de plaques, une
// longue flèche, un porteur et son fût, une parabole, deux lames.
//
// Repère d'une bête : pieds en (0, 0), avant vers +x. Seize formes au plus chacune : elles sont vingt-quatre. Une pièce qui bouge tourne autour de
// son axe (dmiAxe) au lieu de changer de points : le moteur garde alors son dégradé. Matière, lumière et ombre : 79.
const DMI={creux:'#0c0604',patte:'#3f2115',patte2:'#a06a49',use:'#d6c4b6',useLo:'#33211a',arete:'#e9f1f7',parasite:'#dbe6ee',vie:'#ff6a4a',vide:'#5a3831',// Leur chemin et leur feu tirent sur la braise : le rouge franc est la couleur d'un joueur, et l'on prenait ses câbles pour leur territoire
braise:'#ff7a24',braiseHi:'#ffe3bd',}
const DMI_TOUR=Math.PI*2// ----- La ferraille -----
// Une barre droite, de demi-largeur ea puis eb : quatre points, à réunir dans un même tracé (desUn).
function dmiBarre(x1,y1,x2,y2,ea,eb=ea){const d=Math.sqrt((x2-x1)*(x2-x1)+(y2-y1)*(y2-y1))||1,nx=-(y2-y1)/d,ny=(x2-x1)/d
return[[x1+nx*ea,y1+ny*ea],[x2+nx*eb,y2+ny*eb],[x2-nx*eb,y2-ny*eb],[x1-nx*ea,y1-ny*ea]]}// Une pièce sur son axe : elle se dessine autour de (0, 0), tournée de w.
function dmiAxe(g,x,y,w,pose){g.push();g.translate(x,y);g.rotate(w);pose();g.pop()}// Des pattes de cornière : une cuisse épaisse, un tibia en pointe. Une sur deux avance quand l'autre recule (q, de -1 à 1). [hanche, genou, pied] × 2.
function dmiPattes(g,l,q,e=1){const z=l.map((p,i)=>{const v=i%2?q:-q,h=Math.max(0,v);return[p[0],p[1],p[2]+v*0.5,p[3]-h*0.5,p[4]+v*1.3,p[5]-h]})
g.poly(desUn(z.map((p)=>dmiBarre(p[0],p[1],p[2],p[3],1.15*e,0.85*e))),DMI.patte)
g.poly(desUn(z.map((p)=>dmiBarre(p[2],p[3],p[4],p[5],0.85*e,0.12*e))),DMI.patte2)}// Le feu, au fond d'un trou : un filament brisé, chauffé à blanc, dans une lueur rouge serrée. NOTE 2026-12-29 : un point rond dans un rond rouge
// faisait un œil. o.feu : 1 allumé, 0 éteint ; o.sobre : la foule, sans lueur.
function dmiFeu(c,x,y,r,o){const g=c.g,f=[[-0.5,0.04],[-0.24,-0.1],[-0.1,0.17],[0.1,-0.2],[0.2,0.06],[0.5,-0.05]].map((p)=>[x+p[0]*r,y+p[1]*r])
if(o.feu<0.3){g.path(f,'#5a1c10',r*0.1);return}if(o.sobre){g.path(f,'#ff7a4a',r*0.17);return}lumLueur(c,x,y,r,D.danger,1)
g.path(f,'#ffe6c4',r*0.09)}// Un axe : un écrou à six pans et sa fente, jamais un rond dans un rond.
const dmiEcrou=(g,x,y,r)=>{g.poly(autour(6).map((i)=>[x+Math.cos(i*DMI_TOUR/6+0.3)*r,y+Math.sin(i*DMI_TOUR/6+0.3)*r]),'#9b8778');g.poly(dmiBarre(x-r*0.62,y+r*0.3,x+r*0.62,y-r*0.3,r*0.17),DMI.creux)}
const DMI_USE={c:DMI.use,lo:DMI.useLo}                          // l'acier nu de ce qui mord : clair, il se voit avant le reste
// À chacune son métal, tous passés et rongés : dans une file, deux bêtes qui se touchent ne font pas une seule masse brune.
const DMI_METAL={G:['#d9a07c','#8d523a','#1c0f0a'],N:['#b5ada7','#6d6460','#1a1615'],C:['#c4785d','#80402f','#190b07'],F:['#cbb09a','#745a49','#180f0a'],S:['#b0b5ba','#686d73','#15171a'],O:['#cdb07e','#856d47','#1c160c'],D:['#b2c1c0','#667675','#141a19'],X:['#d58862','#894c35','#1d0e09']}
const dmiTole=(g,q,pts,w=1.15)=>g.fade(pts,DMI_METAL[q][0],DMI_METAL[q][2],w)
const dmiPan=(g,q,pts)=>{g.fade(pts,desMix(DMI_METAL[q][0],'#ffffff',0.32),DMI_METAL[q][1],0.3);g.path(pts.slice(0,3),DMI.arete,0.35)}
const dmiDent=(g,pts,w=1.1)=>g.fade(pts,DMI_USE.c,DMI_USE.lo,w)
const dmiArete=(g,pts,l=0.4)=>g.path(pts,DMI.arete,l)// Un fût d'acier cerclé, debout sur (0, 0), haut de 15 : ce que la Porteuse pose, et ce qui s'ouvre en deux (o.ouvre).
function dmiFut(c,o){const g=c.g,d=o.ouvre*2.2
g.poly([[-4.6,-0.6],[-4.8,-12],[4.8,-12],[4.6,-0.6]],DMI.creux)
if(o.ouvre>0){if(!o.sobre)lumLueur(c,0,-7,8+3*o.ouvre,D.danger,0.5+0.5*o.ouvre);g.poly([[-0.5-d,-1],[-0.3-d,-12.6],[0.3+d,-12.6],[0.5+d,-1]],o.ouvre>0.6?'#ffd9b0':D.danger)}for(const s of[-1,1]){g.push();g.translate(s*d,0);g.rotate(s*o.ouvre*0.09)
g.fade(s<0?[[0,0],[-4.6,0],[-6,-2.6],[-6,-11],[-3.8,-14.6],[0,-15.2]]:[[0,0],[4.6,0],[6,-2.6],[6,-11],[3.8,-14.6],[0,-15.2]],s<0?'#d9cbbf':'#8d7768',s<0?'#6a5548':'#241812',0.15)
g.poly(desUn([[[0,-3],[s*6,-3],[s*6,-5],[0,-5]],[[0,-10],[s*6,-10],[s*5.8,-11.8],[0,-11.8]]]),s<0?'#9a6247':'#4a2618')
g.pop()}}const DMI_BETES={// La Rongeuse : une pince de démolition au ras du câble, montée sur un moteur. NOTE 2026-12-29 (AD4) : un losange à cœur rouge derrière une gueule,
// puis un seul boulon au coin des mâchoires, faisaient un œil. Deux mors jumeaux, chacun sur son axe, dans une chape : un outil, jamais une tête.
G(c,o,q){const g=c.g,mors=(s)=>[[-1.8,1.4],[1.6,3.6],[8.4,3],[13,-1.8],[11.2,-2.6],[10,-0.6],[8.4,-2.8],[7,-0.6],[5.4,-2.8],[4,-0.6],[1,-1.4]].map((p)=>[p[0],p[1]*s])
dmiPattes(g,[[-7,-5,-11.6,-9,-12,0],[-3,-5,-5.4,-7.6,-6,0],[1,-4.6,3.6,-6.8,2.6,0]],q)
dmiTole(g,'G',[[-11.4,-4.4],[-10.8,-8.6],[-7.8,-9.4],[-6.6,-12.4],[-1.2,-12.8],[2,-10.6],[2.4,-4],[-3,-2.8]])
dmiPan(g,'G',[[-6.6,-12.4],[-1.2,-12.8],[2,-10.6],[-2.6,-9.6]])
if(o.feu>0.3&&!o.sobre)lumLueur(c,5,-6.6,7.4,D.danger,1)
g.poly(desUn([dmiBarre(-8.9,-8,-7.7,-4.9,0.6),dmiBarre(-6,-8.4,-4.8,-4.7,0.6),dmiBarre(1,-6.8,8.6,-6.6,0.9,0.5)]),o.feu>0.3?'#ff8a4a':'#5a1c10')
dmiAxe(g,2,-4.6,0.1+o.ouvre*0.3,()=>dmiDent(g,mors(1)))
dmiAxe(g,2,-8.8,-0.1-o.ouvre*0.36,()=>{dmiDent(g,mors(-1));dmiArete(g,[[-1.8,-1.4],[1.6,-3.6],[8.4,-3],[13,1.8]],0.55)})
g.fade([[-0.8,-11.2],[2.4,-11.2],[3.8,-8.8],[3.4,-6.7],[3.8,-4.6],[2.4,-2.2],[-0.8,-2.2]],'#a89a90','#3a302b',1.1)
g.poly(desUn([-8.8,-4.6].map((y)=>dmiBarre(0.6,y,2.6,y,0.7))),DMI.creux)},// Les Volantes : trois drones, loin au-dessus de leur ombre ; on voit qu'ils passent par-dessus tout.
N(c,o,q){const g=c.g,l=[[-8.4,-12.4],[0.6,-19],[9.4,-12]].slice(0,o.tetes),v=0.35+0.65*Math.abs(q)
g.poly(desUn(l.flatMap(([x,y])=>[dmiBarre(x-5,y-2,x+5,y-2.4,0.5),dmiBarre(x-1.2,y+1,x-2.6,y+4.6,0.55,0.15),dmiBarre(x+1.6,y+1,x+2.8,y+4.6,0.55,0.15)])),DMI.patte2)
dmiTole(g,'N',desUn(l.map(([x,y])=>[[x-3,y+0.4],[x-1.8,y-2.8],[x+1.6,y-3.2],[x+3.6,y-0.6],[x+1.8,y+2],[x-1.6,y+2]])))
for(const[x,y]of l){if(!o.sobre)lumLueur(c,x+0.6,y-0.4,4.6,D.danger,1)}g.poly(desUn(l.map(([x,y])=>dmiBarre(x-1.2,y-0.2,x+2.4,y-0.7,o.sobre?1:0.55))),o.feu<0.3?DMI.creux:o.sobre?D.danger:'#ffc9a0')
g.alpha(0.3);g.poly(desUn(l.flatMap(([x,y])=>[-5,5].map((d)=>lumOct(x+d,y-3.4,4,1.1)))),DMI.use);g.alpha(1)
g.poly(desUn(l.flatMap(([x,y])=>[-5,5].map((d)=>dmiBarre(x+d-4*v,y-3.2,x+d+4*v,y-3.6,0.32)))),DMI.arete)},// La Broyeuse : debout sur deux jambes, une mâchoire à hauteur de nœud, deux cheminées. NOTE 2026-12-29 : basse, on la prenait pour une Rongeuse.
C(c,o,q){const g=c.g
dmiPattes(g,[[-5,-11,-9.4,-6.6,-7,0],[0.4,-10,-3.4,-5.4,2,0]],q,1.9)
g.poly(desUn([dmiBarre(-10,-0.3,-4.6,-0.3,0.7),dmiBarre(-0.6,-0.3,5,-0.3,0.7)]),DMI.patte2)
g.push();g.translate(0,-5)
g.poly(desUn([dmiBarre(-9,-10,-10.4,-20,1.1,0.9),dmiBarre(-6.2,-12,-7.2,-21.4,1.1,0.9)]),'#4a3a33')
dmiTole(g,'C',[[-9,-5.4],[-10,-11.6],[-6.4,-16],[-0.6,-17.2],[3.4,-14],[3.4,-6],[-2,-3.6]])
dmiPan(g,'C',[[-6.4,-16],[-0.6,-17.2],[3.4,-14],[-3,-12.6]])
g.poly([[0,-13],[12,-13.6],[12,-4.6],[0,-4.4]],DMI.creux)
dmiFeu(c,5,-8.8,8,o)
dmiAxe(g,0,-6,o.ouvre*0.16,()=>dmiDent(g,[[-2.6,1.4],[0,-0.6],[3,0],[4.8,-3],[6.8,0],[9,-2.8],[11,0],[13.4,-2.6],[13.2,2],[8.6,5],[0.4,4.8]]))
dmiAxe(g,0,-12,-o.ouvre*0.3,()=>{dmiDent(g,[[-2.6,-1.6],[2.6,-5.8],[9.6,-5.6],[15,-0.6],[14.4,4],[12.2,0.6],[10.2,4],[8,0.4],[6,3.6],[4,0.2],[0,1.2]]);dmiArete(g,[[2.6,-5.8],[9.6,-5.6],[15,-0.6]])})// Le vérin qui ferme la mâchoire : son fût, puis sa tige, d'autant plus longue qu'elle est ouverte
g.poly(dmiBarre(-7.4,-14.4,0,-17-o.ouvre,1.3),DMI.patte);g.poly(dmiBarre(0,-17-o.ouvre,5.4,-17.4-o.ouvre*2.8,0.55),DMI.use)
g.pop()},// La Carapace : trois plaques cintrées qui se recouvrent, le feu dans les joints. Chacune encaisse deux coups : la première la fend, le second
// l'arrache. Quand il n'en reste aucune, on voit ses arceaux et son foyer : elle est nue.
F(c,o){const g=c.g,P=[[[-14.4,-1],[-13.6,-7.4],[-11.6,-10],[-11.4,-13],[-7,-14.4],[-7.8,-8],[-7.8,-1]],[[-6.4,-1],[-6.2,-8.6],[-4.8,-12.6],[-4.4,-15.8],[1,-16.4],[0.2,-9],[0.2,-1]],[[1.6,-1],[2,-9],[3,-12.6],[3.6,-15.2],[8.8,-12.4],[8,-7],[8,-1]]]
g.poly([[-13,-1.4],[-12,-7],[-6,-11.6],[3,-12.4],[10,-9],[12,-1.4],[10,0.4],[-11,0.4]],DMI.creux)// Le foyer d'un bout à l'autre : il luit par les joints tant qu'elle est couverte, en plein quand elle est nue
if(o.feu>0.3){g.fade([[-11.6,-1.4],[-10.6,-8],[-6,-12.6],[3,-13.4],[8.8,-9.6],[9.4,-1.4]],'#4a100a','#f2552c',1.57);if(!o.sobre)lumLueur(c,-1.6,-6,13,D.danger,0.75)}if(o.etui<=4){g.path([[-10,-1.6],[-9.4,-8],[-6.6,-11.6],[-4,-8],[-3.6,-1.6],[-3,-8.4],[0,-12.8],[3,-8.4],[3.4,-1.6],[4,-7.6],[6.4,-11],[8.4,-7]],'#8a5a42',1.2);dmiFeu(c,-1,-4.6,5,{feu:o.feu,sobre:true})}P.forEach((p,n)=>{const r=o.etui-n*2;if(r>0){dmiTole(g,'F',p);g.path([p[1],p[2],p[3],p[4]],DMI.arete,0.4);if(r===1)g.path(lumEclair(p[4][0]-1,p[4][1]+0.4,p[0][0]+3,-2,1.8,n+3,5),'#ff7a50',0.9)}})
dmiDent(g,[[9,-1],[9,-7.4],[9.6,-11.8],[13.4,-8],[18,-3.4],[16.4,-1]])},// La Cracheuse : un châssis ventre à terre, et une flèche articulée. Quand elle vise, la flèche se tend et sa buse chauffe à blanc.
S(c,o){const g=c.g,e=o.ouvre
g.poly([[-9.4,0],[-11,-2],[-9.4,-4],[2,-4],[3.6,-2],[2,0]],'#160d09');g.poly(desUn([-8,-4.8,-1.6,1.4].map((x)=>lumOct(x,-2,1.2,1.2))),DMI.patte2)
dmiTole(g,'S',[[-10.4,-4],[-11,-7.6],[-9,-9.8],[-1.6,-9.8],[1.4,-7.4],[1.8,-4]])
dmiPan(g,'S',[[-9,-9.8],[-1.6,-9.8],[1.4,-7.4],[-8,-7.8]])
g.poly(desUn([-7.4,-4.8,-2.2].map((x)=>dmiBarre(x,-7,x+0.8,-4.8,0.55))),o.feu>0.3?D.danger:DMI.creux)
g.path([[-7.6,-9.4],[-7,-14],[-2,-17],[4,-19.4]],'#120a07',1.1)
dmiAxe(g,-1.4,-8,e*0.12,()=>{g.fade(dmiBarre(0,0,3,-8.6,2,1.4),'#b98261','#33180e',0.4)
dmiAxe(g,3,-8.6,-e*0.1,()=>{g.fade(dmiBarre(-1,0.4,7,-2.6,1.5,1.1),'#c08a68','#3a1c10',1.2);dmiEcrou(g,0,0,1.7)
dmiDent(g,[[4.4,-4.6],[8,-5.6],[12.4,-4.8],[14.6,-3.4],[14.6,-0.8],[12.4,0.4],[8,0.4],[4.8,-0.8]])
if(o.feu>0.3){if(!o.sobre)lumLueur(c,14.6,-2.1,3.6+4*e,D.danger,0.6+0.4*e);g.circle(14.6,-2.1,0.8+0.9*e,e>0.5?'#fff2d8':'#ff8a5c')}})})},// La Porteuse : un camion qui traîne un fût d'acier entre deux griffes ; ce qu'elle pose s'ouvrira.
O(c,o,q){const g=c.g,d=o.ouvre
g.poly([[-12.4,0],[-14,-2],[-12.4,-4],[11,-4],[12.6,-2],[11,0]],'#160d09');g.poly(desUn([-10.6,-6.8,-3,0.8,4.6,8.4].map((x)=>lumOct(x+q*0.6,-2,1.2,1.2))),DMI.patte2)
g.push();g.translate(-6.6-d*3.6,-3.4+d*1.6);g.rotate(-0.1-d*0.22);g.scale(0.94);dmiFut(c,{ouvre:0,sobre:o.sobre});g.pop()
dmiTole(g,'O',[[-14,-3.4],[-13.4,-5.6],[1.4,-5.6],[1.8,-11.4],[4.6,-14],[9,-13],[12.6,-8],[12.6,-3.4]])
dmiPan(g,'O',[[1.8,-11.4],[4.6,-14],[9,-13],[6.4,-10.8]])
g.poly(desUn([dmiBarre(-13.4,-5,-15-d*2,-9,0.7),dmiBarre(-15-d*2,-9,-12.4-d*3,-13.4,0.7,0.4),dmiBarre(1.6,-8,0.4+d*2,-11.4,0.7),dmiBarre(0.4+d*2,-11.4,-1.4+d*2.6,-12.6,0.7,0.4)]),DMI.use)
g.poly([[5.2,-9.6],[10.4,-9.6],[11.6,-5.4],[5.2,-5.4]],DMI.creux);dmiFeu(c,8,-7.4,4.6,o)
g.poly(desUn([6.6,8.4,10.2].map((x)=>dmiBarre(x-0.4,-9.8,x,-5.2,0.3))),LUM_ROUILLE.mi)},// La Brouilleuse : une parabole sur quatre longues pattes, des parasites entre ses antennes. Elle n'attaque pas, elle éteint.
D(c,o,q){const g=c.g,n=o.sobre?3:Math.floor(c.t*9)
dmiPattes(g,[[-4,-6,-10,-9,-13.4,0],[-2,-5,-6.4,-5.4,-7.6,0],[2,-5,6,-5.6,7,0],[4,-6,9.6,-9,12.6,0]],q*0.7)
dmiTole(g,'D',[[-6.6,-4],[-7.6,-8],[-4,-10.4],[3.4,-10.4],[6.6,-7.8],[5.6,-4],[0,-2.6]])
g.poly([[-3.4,-8.4],[2.2,-8.4],[3,-5.4],[-3,-5.2]],DMI.creux);dmiFeu(c,-0.4,-6.8,4.8,o)
g.poly(desUn([dmiBarre(-5,-9.6,-10.4,-18.6,0.7,0.25),dmiBarre(-2,-10,-4.4,-19.8,0.7,0.25),dmiBarre(1,-10,4,-13,1.2,0.9)]),DMI.use)
if(o.feu>0.3)g.path(lumEclair(-10.4,-18.6,-4.4,-19.8,1.6,n,5),DMI.parasite,0.5)
dmiAxe(g,5,-14,-0.5+q*0.05-o.ouvre*0.2,()=>{dmiDent(g,[[-2.4,-7.6],[1.4,-7],[3.4,-3.6],[4,0],[3.4,3.6],[1.4,7],[-2.4,7.6],[-3.8,3.4],[-3.8,-3.4]],0.9)
g.fade(lumOct(1.6,0,1.9,6.8),'#1c120e','#8d7768',1.4);g.poly(dmiBarre(1.4,0,6.4,0,0.5,0.3),DMI.use)
if(o.feu>0.3){g.circle(6.6,0,0.8+0.6*o.ouvre,'#ffffff');if(!o.sobre)lumLueur(c,6.6,0,3.4+4*o.ouvre,DMI.parasite,0.8)}})},// Le Coupe-fil : une cisaille d'atelier sur pattes ; on ne voit d'abord que ses lames.
X(c,o,q){const g=c.g
dmiPattes(g,[[-6,-5,-10,-9,-12,0],[-2,-5,-3,-8,-4.6,0],[0.6,-5,3.6,-6.4,3.4,0]],q)
dmiTole(g,'X',[[-10.6,-5],[-9.4,-10],[-5,-11],[-3.6,-13.4],[1.8,-11.6],[2.6,-5.6],[-3,-3.6]])
dmiPan(g,'X',[[-5,-11],[-3.6,-13.4],[1.8,-11.6],[-1,-9.8]])
g.poly([[-7.4,-8.6],[-3.4,-9.2],[-2.4,-6.4],[-6,-5.4]],DMI.creux);dmiFeu(c,-4.9,-7.2,5,o)
dmiAxe(g,2,-8,0.06+o.ouvre*0.16,()=>dmiDent(g,[[-3,1.4],[0,-1.6],[6,-1.4],[11,1.4],[16,5],[8.6,5],[2,3.4]],0.9))
dmiAxe(g,2,-8,0.16-o.ouvre*0.34,()=>{g.fade([[-2.6,-0.4],[0.4,-4.4],[6.4,-8.6],[15.4,-11],[10,-5.6],[3.6,0.8]],'#f6efe8','#6a5346',0.9);g.poly([[0.4,-4.4],[6.4,-8.6],[15.4,-11],[8.4,-7.2],[1.8,-2.6]],DMI.useLo)})
dmiEcrou(g,2,-8,1.9)},// La Capsule : posée, fermée ; elle s'ouvre par le milieu à mesure que l'heure approche.
K(c,o,q){c.g.poly(desUn([dmiBarre(-5,-1.4,-8,0.4,1,0.5),dmiBarre(5,-1.4,8,0.4,1,0.5)]),DMI.patte2)
if(o.ouvre>0.5)c.g.rotate(q*0.03)
dmiFut(c,o)
if(!o.ouvre)c.g.rect(-0.5,-8.6,1,2.2,D.danger,0.3)},}// Échelle ; h, où commence la jauge ; l, demi-largeur de l'ombre : ce qui met toutes les bêtes à la même force à l'œil.
const DMI_TAILLE={G:[1.02,15,9],N:[1,26,9],C:[0.86,27,8],F:[0.98,17,11],S:[0.98,22,8],O:[0.94,19,11],D:[0.96,23,10],X:[1,17,9],K:[1,17,6]}// Sur la dalle, face à des machines vives et plus nombreuses, elles se perdaient : un quart de plus que les nôtres (DGE_ECH, 84), sous la taille d'un joueur.
const DMI_JEU=DGE_ECH*1.25// Ce qu'il lui reste : des cases droites, comme les jauges de nos machines. Huit au plus ; au-delà, chacune en vaut plusieurs.
function dmiVie(c,x,y,k,n,max,col=DMI.vie){const N=Math.min(8,Math.max(2,Math.ceil(max))),vif=borne(Math.ceil(n/max*N),1,N),w=Math.min(3,17/N),l=(de,a)=>desUn(autour(a-de).map((i)=>desBoite(x+((de+i-N/2)*(w+0.6)+0.3)*k,y-1.2*k,w*k,2.4*k)))
if(vif<N)c.g.poly(l(vif,N),DMI.vide)
c.g.poly(l(0,vif),col)}// ----- Une bête, là où elle est -----
const dmiHaut=(c)=>(c.bord?c.bord.y0:25)                       // le haut du terrain libre, entre les fiches
/*
	* Ce que montre la bête en plus de ce qu'on nous en dit : 80 ne passe que l'essentiel, et une illustration n'en sait pas davantage.
	* dmiLieu, appelé d'abord, laisse l'état dans c.dmi : la même bête s'y retrouve à sa place. Sans lui, une allure de portrait.
	*/
function dmiVoit(c,x,y,g,o){const z={sens:o.sens<0?-1:1,etat:o.etat||'',ouvre:0.3,feu:1,sobre:!!o.sobre,tetes:3,etui:6,gros:false,part:1,n:0,max:0,sec:c.t}
if(!c.dmi){if(o.leve)z.ouvre=0.9;if(g==='K')z.ouvre=0;return z}const{s,gros}=c.dmi,m=s.mi.find((q)=>q.g===g&&Math.abs(resLieu(s,q)[0]-x)<0.02&&Math.abs(resLieu(s,q)[1]-y)<0.02)
if(!m)return z
const d=resDir(s,m.f,m.u,m.sens*(m.dos?-1:1)),attente=MITES[g].boss?36:LEVE
z.sens=Math.abs(d[0])>0.08?(d[0]<0?-1:1):x>160?-1:1
z.m=m
z.gros=gros
z.sobre=c.dmi.foule
z.feu=z.etat==='repue'?0:1
z.tetes=Math.max(1,m.pv.filter((v)=>v>0).length)
z.etui=Math.min(6,Math.ceil(m.use/(gros?2:1)))
z.n=mitVie(m)
z.max=m.max*(MITES[g].tetes||1)
const geste=m.leve>0?borne(1-m.leve/attente,0.15,1):0
z.ouvre=m.etat==='mange'||m.etat==='croque'||m.etat==='coupe'||m.etat==='gobe'?0.55+0.45*Math.sin(c.t*16):m.etat==='poudre'||m.etat==='pond'?0.9:geste
if(g==='K')z.ouvre=borne(m.age/MIT.pond.eclot*1.6-0.6,0,1)*(0.85+0.15*Math.sin(c.t*14))
return z}
/*
	* La marque qu'elle laisse sur le réseau pendant son geste : ce qui va arriver se voit sur le câble ou le nœud, pas seulement sur elle.
	* Elle vise : un trait rouge jusqu'à sa cible. Elle ronge : la limaille part de ses mâchoires. Elle va couper : le câble rougit entre deux mors.
	* Elle brouille : des ondes pâles quittent la parabole.
	*/
function dmiMarque(c,x,y,g,z){const p=c.g,k=c.k*DMI_JEU,m=z.m,n=Math.floor(c.t*10)
if(g==='S'&&z.etat==='vise'){const A=m.cible&&desCible(c.dmi.s,m.cible),X=x+z.sens*13*k,Y=y-17.6*k
if(!A)return
const l=Math.sqrt((A[0]-X)*(A[0]-X)+(A[1]-Y)*(A[1]-Y))||1,v=autour(Math.min(9,Math.max(2,Math.floor(l/(6*k))))),L=v.length
p.poly(desUn(v.map((i)=>dmiBarre(X+(A[0]-X)*(i+0.25)/L,Y+(A[1]-Y)*(i+0.25)/L,X+(A[0]-X)*(i+0.8)/L,Y+(A[1]-Y)*(i+0.8)/L,0.45*k))),D.danger)
p.ring(A[0],A[1],(9-4*z.ouvre)*k,D.danger,1*k)}if(z.etat==='mange'||z.etat==='croque')lumEtincelles(c,x+z.sens*(g==='C'?10:9)*k,y-(g==='C'?13:6)*k,5.4*k,0.4+0.5*z.ouvre,D.danger,n,c.dmi.foule?3:5)
if(g==='X'&&z.etat==='coupe'){const X=x+z.sens*9*k
if(!c.dmi.foule)lumLueur(c,X,y,9*k,D.danger,0.9)
p.poly(desUn([-1,1].flatMap((d)=>[desBoite(X+d*4.6*k-0.45*k,y-5*k,0.9*k,10*k),...[-5,4.1].map((v)=>desBoite(X+(d<0?-4.6:2.6)*k,y+v*k,2*k,0.9*k))])),D.danger)
p.path(lumEclair(X,y-4*k,X,y+4*k,1.6*k,5,5),'#ffe6c4',0.6*k)
lumEtincelles(c,X,y,5.4*k,0.8,D.danger,n,3)}if(g==='D'&&z.etat==='poudre')for(const d of[0,0.5]){const f=(c.t*1.2+d)%1;p.alpha(1-f);p.ring(x+z.sens*9*k,y-15*k,(4+13*f)*k,DMI.parasite,1*k);p.alpha(1)}}function dmiMite(c,x,y,g,o={}){if(!DMI_BETES[g])return
const p=c.g,z=dmiVoit(c,x,y,g,o),T=DMI_TAILLE[g],k=c.k*T[0]*(z.gros?1.12:1)*(z.m?DMI_JEU:1),dort=z.etat==='repue',tombe=z.etat==='tombe',vole=g==='N'
const q=z.m&&(z.etat==='marche'||z.etat==='vol')?Math.sin(c.t*(vole?15:9)+z.m.n*2.1):0,Y=z.m?Math.max(y+2.6*c.k,dmiHaut(c)+T[1]*k*0.86):y                   // jamais la tête sous le bandeau
if(!o.plat){if(z.sobre){p.alpha(vole?0.35:0.8);p.ellipse(x+1.4*k,Y+0.4*k,(T[2]+1)*k,2.8*k,dort||vole?D.nuit:'#a32c1a');p.alpha(1)}else{lumOmbre(c,x,Y,T[2]*k,vole?0:T[1]*0.6*k,vole?0.55:0.85)
if(!dort)lumFlaque(c,x,Y,(T[2]+5)*k,D.danger,vole?0.3:0.55)}}p.push()
p.translate(x,Y+(tombe?5*c.k:dort?1.4*k:0))
const e=z.etat==='sort'?0.62:1
p.scale(z.sens*k*e,k*e)// Rassasiée, elle s'affaisse sur l'avant, feu éteint : plus personne ne la craint.
if(tombe)p.rotate(0.5)
else if(dort)p.rotate(0.14)
else if(g!=='S'&&g!=='K')p.rotate(-0.12*z.ouvre)
DMI_BETES[g](c,z,q)
p.pop()
if(dort&&!z.sobre)lumFumee(c,x,Y-T[1]*0.6*k,5*k,(c.t*0.5+x*0.1)%1,3,0.7)
if(z.m)dmiMarque(c,x,Y,g,z)
if(z.n>0&&z.n<z.max&&!dort)dmiVie(c,x,Y-(T[1]+2)*k,c.k,z.n,z.max)}// ---------- Les accrocs, et ce qui va en sortir ----------
const DMI_FENTE=[[-12.4,1],[-8.6,-2.4],[-7.4,-6],[-3.8,-4.6],[-1.6,-8.6],[1.6,-5.4],[5.6,-7.6],[6.6,-3.2],[12.4,-1.8],[8.4,1.4],[8,5.4],[3.6,4.2],[1,8],[-2,4.8],[-6.4,6.4],[-7.4,2.6]]// La dalle soulevée autour : cinq éclats de béton, clairs du côté du projecteur.
const DMI_ECLATS=[[[-14.6,-1],[-9.4,-3.4],[-8,-7.6],[-13,-7]],[[-6.4,-7],[-2.4,-10.4],[1.4,-6.4],[-2.4,-5.4]],[[4.6,-9.6],[9.6,-7],[7.4,-3.4],[5,-6]],[[9.4,2.4],[14.4,1.4],[12.4,6.6],[8,6]],[[-4,6],[1,9],[-4.4,11],[-9,7.6]]]
const DMI_FERS=[[-7,-3.6,-8.4,-9.4,-12.6,-10.6],[-3.4,-5,-2.6,-11,-4.6,-12.4],[2.4,-5.6,5.4,-11.6,3.6,-13.6],[8,4,13.4,4.4,14.4,1.6]]// Un trou crevé dans la dalle, des fers tordus, et le feu de ce qui attend dessous ; bouché, une plaque soudée. o : { bouche, pv, attend }, pv : ce
// qu'il reste à souder ; attend : combien vont encore en sortir (0, il est froid).
function dmiAccroc(c,x,y,o={}){const g=c.g,k=c.k*1.08
g.push();g.translate(x,y);g.scale(k)
if(o.bouche){g.poly([[-10,-6.4],[9.6,-7.4],[11.4,8],[-8.4,9]],D.nuit)
g.fade([[-10,-7.6],[9,-8.6],[10,6.6],[-9,7.6]],'#8fa0b0','#2a343e',1)
g.path([[-10,-7.6],[9,-8.6],[10,6.6],[-9,7.6]],D.sauge,0.7,true)
g.poly(desUn([[-7.8,-5.6],[7,-6.4],[7.8,4.6],[-7,5.4]].map((p)=>lumOct(p[0],p[1],0.9,0.9))),D.encre)// Le temps qu'elle tient, en cinq voyants qui s'éteignent un à un ; soudée pour de bon, une barre pleine.
if(o.bouche>0){const n=Math.ceil(borne(o.bouche/NIV_ACCROC[8].dure,0,1)*5);g.poly(desUn(autour(5).map((i)=>desBoite(-6.8+i*2.8,-1.8,2,2.6))),D.encre);if(n)g.poly(desUn(autour(n).map((i)=>desBoite(-6.8+i*2.8,-1.8,2,2.6))),D.sauge)}else g.rect(-6.8,-1.6,13.4,2,D.sauge,0.3)
g.pop()
return}const feu=o.attend===0?0.25:0.8+0.2*Math.sin(c.t*3+x)// Le sol est hachuré d'ambre autour du trou : une zone de danger, jamais le nœud d'un joueur rouge.
g.poly(desUn(autour(10).map((i)=>{const a=i/10*DMI_TOUR,P=(w,r)=>[Math.cos(w)*r,1+Math.sin(w)*r*0.62];return[P(a,18),P(a+0.26,18),P(a+0.4,14.4),P(a+0.14,14.4)]})),o.attend===0?'#6e5320':D.ambre)
g.fade(desUn(DMI_ECLATS),'#93a4b3','#1a222b',1.1)
g.poly(DMI_FENTE,'#050305')
lumLueur(c,0,1,13,D.danger,feu);if(feu>0.3&&!(c.dmi&&c.dmi.foule))lumLueur(c,0,2,5.6,'#ffb27a',feu*0.8)
g.poly(desUn(DMI_FERS.flatMap((p)=>[dmiBarre(p[0],p[1],p[2],p[3],0.45),dmiBarre(p[2],p[3],p[4],p[5],0.45,0.35)])),LUM_ROUILLE.cl)
g.pop()
if(o.pv>0)dmiVie(c,x,Math.max(dmiHaut(c)+4,y-18*k),1.2*c.k,Math.ceil(o.pv),c.dmi?c.dmi.trou:Math.ceil(o.pv),D.sauge)}// Les espèces d'une vague par accroc, les plus nombreuses d'abord : [[g, n]…].
function dmiListe(file,porte){const l=[]
for(const q of file){if(q.porte!==porte)continue
const e=l.find((v)=>v[0]===q.g)
if(e)e[1]++;else l.push([q.g,1])}return l.sort((a,b)=>b[1]-a[1])}// La troupe qui bat cette espèce, si on l'a déjà à ce niveau : sinon elle ne servirait qu'à donner un regret.
const dmiParade=(s,g)=>{const p=MITES[g].proie;return p&&AV.ouvre[p]<=s.av.niveau?p:''}// Une troupe à nous, sur sa tuile : tôle sombre, liseré vert. Le même cadre sur le terrain et au bas des panneaux de vague.
function dmiReponse(c,x,y,w,h,a,p,k,sens=1){c.g.fadeRect(x-w/2,y-h/2,w,h,'#1f4236','#0b1713',1.5,1);c.g.rect(x-w/2,y+h/2-0.7,w,0.7,D.sauge)
dgeTroupe({...c,k:c.k},x,y,desQui(a,EQUIPE),p,{plein:true,k,sens})}
/*
	* Sur le terrain, la première de chaque espèce qu'on découvre porte au-dessus d'elle la troupe qui la bat, aux couleurs de l'équipe, et une
	* flèche vers elle. On répond en regardant, sans avoir lu une règle.
	*/
// Où elles se posent, à part du dessin : les repères (78) leur gardent la place, sinon le nom de la bête couvrait la troupe qui la bat.
function dmiParadesOu(c,s,a){const k=Math.max(0.9,c.k),dit=[],mis=[],B=dgeBord(c,a),gens=dgeGens(c,s,a)// Jamais sur l'un des nôtres ni sur son nom : elle y tenait des secondes entières. Sans place libre, la suivante de l'espèce la porte.
const libre=(x,y)=>dgeLibre(c,s,a,x,y,11*k,8*k)&&!gens.some((n)=>Math.abs(n.X-x)<11*k+dgeU(c)*0.62&&Math.abs(n.Y-dgeU(c)*0.1-y)<8*k+dgeU(c)*0.62)
for(const m of s.mi){const p=dmiParade(s,m.g)
if(!p||dit.length>(a.players.length>4?0:2)||dit.includes(m.g)||m.etat==='sort'||m.etat==='repue'||mitVie(m)<=0||!lecNeuve(s,a,m.g==='K'?'O':m.g))continue
const[x0,y0]=resLieu(s,m),x=borne(x0,B.x0+12,B.x1-12),place=[[y0+15.6*k,-1],[y0-28*k,1]].find((v)=>v[0]+8.4*k<B.y1&&v[0]-8.4*k>B.y0&&libre(x,v[0])&&s.res.pts.every((q)=>q[2]||Math.abs(q[0]-x)>20*k||Math.abs(q[1]-4*k-v[0])>17*k)&&mis.every((n)=>Math.abs(n[0]-x)>22*k||Math.abs(n[1]-v[0])>15*k))
if(!place)continue
const[y,d]=place
dit.push(m.g);mis.push([x,y,d,p,x0>B.x0+120?1:-1])}return mis}function dmiParades(c,s,a){const k=Math.max(0.9,c.k)
for(const[x,y,d,p,sens]of dmiParadesOu(c,s,a)){c.g.poly([[x-3.6*k,y+d*7.4*k],[x+3.6*k,y+d*7.4*k],[x,y+d*12.4*k]],D.sauge)
dmiReponse({...c,k},x,y,21*k,14*k,a,p,0.76,sens)}}
/*
	* Pendant qu'on se prépare, chaque trou montre ce qui va en sortir : les silhouettes et leur nombre et, juste dessous sur fond vert, la
	* troupe qui les bat. Tout se joue là : on choisit sa troupe d'après elle. Les parasites se posent ici aussi, au-dessus des nœuds et sous les nôtres.
	*/
// Où se posent ces panneaux. À part du dessin : les repères (78) leur gardent la place, sinon « À prendre » s'écrivait sur leurs nombres.
// NOTE 2026-12-29 : à sa taille d'avant, trois espèces faisaient un panneau du quart de la largeur : il couvrait un nœud et le haut du chemin
// qu'il annonçait. Aux trois quarts, il tient entre les fils, et ses nombres restent plus gros que ceux des fiches.
const DMI_PETIT=0.76
function dmiPanneaux(c,s,a){const v=s.av,k=c.k,out=[]
if(v.etat!=='prepare'&&v.etat!=='calme')return out
const B=dgeBord(c,a),milieux=[],gens=dgeGens(c,s,a),laines=desEtiquettes(c,s)
s.res.fils.forEach((z,f)=>{for(const u of[0.25,0.5,0.75])milieux.push(resXY(s,f,z[2]*u))})
v.accrocs.forEach((w,i)=>{const l=dmiListe(v.file,i).slice(0,B.x1-B.x0<240?3:5),[x,y]=resPt(s,w.n)
if(!l.length||w.bouche)return
const gros=l.length===1&&MITES[l[0][0]].boss,z=gros?1:DMI_PETIT,large=l.map((q)=>(gros?50:q[1]>1?(q[1]>9?31:26):18)),total=(large.reduce((u,v)=>u+v,0)+6)*z,bat=!gros&&l.some((q)=>dmiParade(s,q[0])),h=gros?32:(bat?33:19)*z// Un des nôtres campe dessus : l'étiquette s'écarte pour laisser lire son nom.
// Les nôtres n'attendent pas ailleurs : la place se cherche au-dessus, au-dessous et de côté, là où ni un corps, ni sa bulle, ni une
// pile, ni un autre panneau ne passe.
let cx=0,cy=0,moins=Infinity
for(const d of[y<80?1:-1,y<80?-1:1])for(const loin of[-h/2/k,0,11,23,34,48,60,74])for(const e of[0,-0.35,0.35,-0.55,0.55,-0.65,0.65,-0.75,0.75,-1.1,1.1,-1.5,1.5]){const X=borne(x+e*total,B.x0+total/2+3,B.x1-3-total/2),Y=y+d*(h/2+loin*k),pese=(px,py,l,t)=>Math.max(0,Math.min(1,(l+total/2-Math.abs(px-X))/8))*Math.max(0,Math.min(1,(t+h/2-Math.abs(py-Y))/6))
let prix=Math.max(0,loin-11)*0.03+Math.abs(e)*0.6+6*pese(x,y,12*k,12*k)+(Y-h/2<B.y0+3||Y+h/2>B.y1-4?99:0)// Une place déjà plus chère que la meilleure ne se pèse pas jusqu'au bout : à huit, la recherche prenait le sixième de l'image.
if(prix>=moins)continue
for(const m of gens)prix+=2*pese(m.X+m.cote*dgeU(c)*0.4,m.Y-dgeU(c)*0.15,dgeU(c),dgeU(c)*0.65)+14*pese(m.nomX,m.nomY,m.nomL,6)
s.res.pts.forEach((q,j)=>{if(j!==w.n)prix+=(q[2]===0?3:2.6)*pese(q[0],q[1],10*k,11*k)})
if(prix>=moins)continue// Le fil où marchent les nôtres : le panneau y cachait les troupes, et elles le cachaient.
for(const q of milieux)prix+=0.45*pese(q[0],q[1],7*k,7*k)
if(prix>=moins)continue// Au début, le noyau pose « À prendre » sur chaque nœud libre, au-dessus ou au-dessous selon la place : le panneau va plus loin,
// une flèche le relie à son trou.
s.res.pts.forEach((q,j)=>{if(s.pts[j].de===PERSONNE&&q[2]===1)prix+=2*pese(q[0],q[1]-16,27,6)+2*pese(q[0],q[1]+16,27,6)})
for(const q of laines)prix+=3*pese(q[0],q[1],q[2],q[3])
for(const q of out)prix+=20*pese(q.cx,q.cy,q.total/2,q.h/2)
if(prix<moins-0.001){moins=prix;cx=X;cy=Y}}out.push({x,y,cx,cy,total,h,l,large,gros,bat,z})})
return out}function dmiVague(c,s,a){const g=c.g,v=s.av,k=c.k
s.pts.forEach((p,n)=>{if(p.poudre)dmiBrouille(c,...resPt(s,n),p.poudre/MIT.poudre.dure,n)})
dmiSignes(c,s)
for(const p0 of dmiPanneaux(c,s,a)){const{x,y,l,large,gros,bat,z}=p0,bout=Math.abs(p0.cy-y)<8?0:p0.cy<y?-1:1,sx=bout?0:p0.cx<x?-1:1,X0=borne(x,p0.cx-p0.total/2+6,p0.cx+p0.total/2-6),Y0=p0.cy
g.poly([[X0-(bout?3:0),Y0-(bout?0:3)],[x+sx*10*k,y+bout*10*k],[X0+(bout?3:0),Y0+(bout?0:3)]],'#7a2f20')// Le contenu se pose à sa grandeur, autour de zéro, puis se réduit d'un bloc.
g.push();g.translate(p0.cx,p0.cy);g.scale(z,z)
const total=p0.total/z,h=p0.h/z,haut=-h/2
lumPlaque(c,-total/2,haut,total,h,D.danger,'haut')
let px=-total/2+3
l.forEach((q,j)=>{const f={...c,k:gros?DMI_VUE_BOSS[q[0]][0]:DMI_VUE[q[0]]||0.6,dmi:null}
if(gros)dmiBoss(f,DMI_VUE_BOSS[q[0]][1],DMI_VUE_BOSS[q[0]][2],q[0],{sens:1});else dmiMite(f,px+(q[1]>1?8.6:(large[j]-4)/2),haut+(q[0]==='N'?18.4:15.6),q[0],{sens:1,plat:true})
c.taches=f.taches                                              // la copie compte à part : ses lumières sont aussi celles de l'image
if(q[1]>1)g.text(String(q[1]),px+18.6,haut+(gros?h-11.6:6.4),D.ecru,{size:1})// Une espèce qu'on n'a jamais vue, ou celle que la vague vient d'échanger : un filet d'or sous elle.
if(v.file.some((e)=>e.g===q[0]&&e.neuf)||(v.lieu&&v.lieu.vers===q[0]))g.rect(px+1,haut+(gros?h-2.2:16.6),large[j]-5,1,D.or)
const p=gros?'':dmiParade(s,q[0]),X=px+(large[j]-4)/2
if(p){g.poly([[X-3,haut+21],[X+3,haut+21],[X,haut+18]],D.sauge);dmiReponse({...c,k:1},X,haut+26.2,large[j]-3,10.8,a,p,0.66)}px+=large[j]})
g.pop()}}
/*
	* Les essais qui restent à l'équipe, au bord bas de la dalle. NOTE 2026-12-28 : trois ronds à deux trous disaient les vagues, à côté des piles de
	* rechange ; personne n'y lisait rien, et le bandeau écrit déjà « Vague 2/3 ». Jusqu'à quatre joueurs, la fiche écrit aussi les essais : rien ici.
	*/
function dmiSuite(c,s,a){if(a.players.length<5)return
const g=c.g,n=Math.max(0,s.av.reprises),y=c.F.y+c.F.h-6.8,x0=c.F.cx-AV.reprises*7
lumPlaque(c,x0-3,y-6.8,AV.reprises*14+6,13.6,D.ambre,'haut')// Sans mot : si près du bord, il ne se lirait pas (Y2). Un essai perdu reste, éteint.
for(let i=0;i<AV.reprises;i++){g.alpha(i<n?1:0.25);picForme(g,'essai',x0+7+i*14,y+0.4,5)}g.alpha(1)}// Un boss remplit son panneau à lui seul : son échelle, puis où poser ses pieds pour qu'il soit au milieu
const DMI_VUE_BOSS={goulue:[1.04,7,7.8],bobineuse:[0.62,-0.4,8.6],cocon:[0.7,-1.9,4.4],reine:[0.76,0,12.4]}// Sur un panneau : ce qui fait tenir chacune dans la même case, dix-sept de large et quatorze de haut
const DMI_VUE={G:0.66,N:0.54,C:0.54,F:0.54,S:0.62,O:0.6,D:0.56,X:0.58,K:0.8}
/*
	* Un nœud brouillé : il s'éteint sous des parasites, et un cadran pâle dit le temps qu'il lui reste. Quelqu'un le rallume en passant. Le gris froid
	* n'appartient à personne : on lit « il ne répond plus », jamais « il est à elles ».
	*/
function dmiBrouille(c,x,y,part,n){const g=c.g,k=c.k,t=Math.floor(c.t*11)+n*7,Y=y-5*k
g.alpha(0.68);g.poly(lumOct(x,Y,10*k,11*k),'#05080c');g.alpha(1)
g.poly(desUn(autour(7).map((i)=>{const w=(3+7*lumHasard(t+i))*k,X=x+(lumHasard(t+i+20)-0.5)*6*k,v=Y+(i-3)*2.7*k;return desBoite(X-w,v,2*w,(0.25+0.6*lumHasard(t+i+40))*k)})),DMI.parasite)
g.path(lumEclair(x-7*k,Y+5*k,x+7*k,Y-6*k,4*k,t,7),'#ffffff',0.4*k)
g.ring(x,Y,13*k,'#46525e',1*k);g.arc(x,Y,13*k,-Math.PI/2,-Math.PI/2+DMI_TOUR*Math.max(0.02,Math.min(0.999,part)),DMI.parasite,1*k)}// ---------- Les lieux : le chemin qu'elles prendront, et ce que chaque salle change ----------
// Le chemin d'un accroc à la pile, un fil une seule fois : [{ f, sens }…]. Il se lit chez 55, là où elles marchent vraiment.
function dmiChemins(s){const l=[],v=s.av,pose=(q)=>{if(!l.some((o)=>o.f===q.f))l.push(q)}
if(v.file.length&&MITES[v.file[0].g].boss&&v.file[0].g==='goulue'){MIT_TOUR.slice(1).forEach((b,i)=>{const f=nivFil(s,MIT_TOUR[i],b);if(f>=0)pose({f,sens:s.res.fils[f][0]===nivPoint(s,MIT_TOUR[i])?1:-1})})
return l}for(const w of v.accrocs)if(!w.bouche)for(const cote of[0,1])mitRoute(s,w.n,cote).forEach(pose)
return l}// Le chemin des Mites : une seule impulsion rouge, effilée, qui court au ras du câble vers la pile, sur une rainure à peine tiède. Jamais sur le câble : la
// charge de chacun reste entière. Sa pointe dit le sens, même sur une image arrêtée. NOTE 2026-12-29 : c'étaient des chevrons tout le long de chaque
// câble ; à l'écran, on ne voyait plus qu'eux, et ils faisaient plan de métro.
function dmiTrace(c,F,sens,t){const g=c.g,k=c.k,e=6.4*k*(F.B[0]<F.A[0]?-1:1),a=Math.min(0.4,12/F.l),l=Math.min(17*k,F.l*0.3),tete=a+((t*30+l)/F.l%1)*(1-2*a)// Dans la foule, l'impulsion suffit : la rainure s'efface, les formes vont aux joueurs.
if(!c.dmi.foule){g.alpha(0.55);g.path(desTige(F,a,1-a,7,e),'#6b2a1c',0.45*k);g.alpha(1)}// De la queue, sans épaisseur, à la tête : cinq pas suivent la courbe
const p=autour(6).map((i)=>{const u=i/5,q=desSur(F,borne(sens>0?tete-(1-u)*l/F.l:1-tete+(1-u)*l/F.l,a,1-a));return[q[0]-q[3]*e,q[1]+q[2]*e,-q[3],q[2],u]})
const trait=(r,de)=>{const z=p.slice(de);return[...z.map((q)=>[q[0]+q[2]*r*q[4],q[1]+q[3]*r*q[4]]),...z.reverse().map((q)=>[q[0]-q[2]*r*q[4],q[1]-q[3]*r*q[4]])]}
g.poly(trait(1.5*k,0),DMI.braise);g.poly(trait(0.7*k,2),DMI.braiseHi)// La lueur ne vient qu'avec la vague, et jamais dans la foule : pendant l'annonce, la tête chauffée à blanc suffit.
if(c.dmi.s.av.etat==='vague'&&!c.dmi.foule)lumLueur(c,p[5][0],p[5][1],5*k,D.danger,0.8)}// Le sol penche : des flèches peintes sous le câble. On y glisse dans ce sens, on y peine dans l'autre. Plus étroites que le chemin rouge, qui court
// à côté : à la même largeur, les deux se mêlaient en arête de poisson.
function dmiPentes(c,s,v){c.g.alpha(0.7)
v.fils.forEach((f,i)=>{const F=desLien(s,f),q=v.bas[i],l=[],k=c.k
for(const u of[0.24,0.37,0.5,0.63,0.76]){const m=desSur(F,borne(u+(((c.t*0.5)%1)-0.5)*0.12*q,0,1)),dx=(F.B[0]-F.A[0])/F.l*q*k,dy=(F.B[1]-F.A[1])/F.l*q*k,P=(e,w)=>[m[0]+dx*e-dy*w,m[1]+dy*e+dx*w]
l.push([P(5,0),P(-1.6,-6.4),P(-4,-6.4),P(2,0),P(-4,6.4),P(-1.6,6.4)])}c.g.poly(desUn(l),D.ceram)})
c.g.alpha(1)}// La grille : un nœud oublié perd sa charge. Le cadran d'ambre se vide ; vide, le nœud lâche.
function dmiOubli(c,s,v){v.seul.forEach((w,n)=>{const part=w/NIV_LIEU.trame,[x,y]=resPt(s,n),r=13.5*c.k
if(part<0.4)return
const vif=part>0.75&&(c.t*4)%1<0.5
c.g.ring(x,y,r,'#5a4420',1.7*c.k)
c.g.arc(x,y,r,-Math.PI/2,-Math.PI/2+DMI_TOUR*Math.max(0.02,(1-part)*1.66),vif?D.danger:D.ambre,1.7*c.k)})}// La navette file d'un nœud à l'autre, pendue à son câble : la ligne se voit toujours, son départ se compte en cinq voyants d'ambre.
function dmiNavette(c,s,v,vol){const g=c.g,k=c.k,A=resPt(s,v.de),B=resPt(s,v.a),dx=B[0]-A[0],dy=B[1]-A[1],haut=(u)=>[A[0]+dx*u,A[1]+dy*u-15*k-Math.sin(u*Math.PI)*9*k]
if(!vol){const l=autour(13).map((i)=>haut(i/12))
g.alpha(0.4);g.path(l.map((p)=>[p[0]+3,p[1]+17*k]),'#000000',2*k);g.alpha(1)
g.path(l,D.gaine,2.2*k);g.path(l.map((p)=>[p[0],p[1]-0.5*k]),D.acierHi,0.6*k)
const reste=Math.ceil(v.t/NIV_LIEU.navette*5)
if(!v.vol){g.poly(desUn(autour(5).map((i)=>{const p=haut(0.32+i*0.09);return desBoite(p[0]-2.2*k,p[1]-2*k,4.4*k,4*k)})),D.encre);if(reste)g.poly(desUn(autour(reste).map((i)=>{const p=haut(0.32+i*0.09);return desBoite(p[0]-1.5*k,p[1]-1.3*k,3*k,2.6*k)})),D.ambre)}}if(vol!==v.vol>0)return
const part=v.vol>0?1-v.vol/NIV_LIEU.vol:0,p=haut(part),tremble=!v.vol&&v.t<NIV_LIEU.previens?Math.sin(c.t*40)*0.8:0,porte=!(v.vol>0&&v.g)?'':MITES[v.g]&&v.g.length===1?D.danger:D.sauge
g.push();g.translate(p[0]+tremble,p[1]+7*k);g.scale(k)// Ses deux galets restent sur la ligne ; la caisse pend dessous, vitre allumée à la couleur de ce qu'elle emporte
g.poly(desUn([dmiBarre(-4.4,-4,-4.4,-8,0.5),dmiBarre(4.4,-4,4.4,-8,0.5),lumOct(-4.4,-7.6,1.7,1.7),lumOct(4.4,-7.6,1.7,1.7)]),D.acierHi)
g.fade([[-12,-0.6],[-9,-4.6],[9,-4.6],[12,-0.6],[10.4,5],[-10.4,5]],'#93a4b3','#1d252e',1.3)
g.path([[-12,-0.6],[-9,-4.6],[9,-4.6]],D.lisere,0.4)
g.poly([[-8.6,-2.6],[8.6,-2.6],[9.4,1],[-9.4,1]],porte||D.encre)
if(porte)lumLueur(c,0,-0.6,11,porte,0.7)
g.poly(desUn([-4.4,0,4.4].map((x)=>dmiBarre(x,-2.8,x,1.2,0.45))),D.acierLo)
g.pop()}
/*
	* La fumée cache le milieu : on n'y suit que des lueurs qui avancent, à la couleur de qui les fait ; une Mite garde son rouge. Le nuage est posé dans
	* un calque : quarante bouffées à bord doux, refaites à chaque image, coûteraient le quart du dessin.
	*/
function dmiFumees(c,l){const g=c.g
g.layer('fumee',()=>{l.forEach(([x,y,r],n)=>{g.part()
const P=(w,d)=>[x+Math.cos(w)*r*d,y+Math.sin(w)*r*d*0.86],h=(i)=>lumHasard(n*60+i)
g.shade(x+4,y+6,r*1.5,'#000000',0.6)
for(let i=0;i<16;i++){const[X,Y]=P(i/16*DMI_TOUR,0.72+0.1*h(i));g.shade(X,Y,r*(0.44+0.1*h(i+20)),'#262d36',1)}g.poly(autour(24).map((i)=>P(i/24*DMI_TOUR,0.8)),'#262d36')// Le projecteur prend le dessus de chaque bouffée, en haut à gauche ; dessous, elle reste noire
for(let i=0;i<18;i++){const[X,Y]=P(h(i+40)*DMI_TOUR,0.95*Math.sqrt(h(i+80))),q=r*(0.2+0.16*h(i+120));g.shade(X+q*0.4,Y+q*0.5,q*1.3,'#0e1217',0.55);g.light(X-q*0.2,Y-q*0.3,q*1.2,'#7f93a6',0.34)}})})}function dmiFumee(c,s,a,[x,y,r]){const g=c.g,k=c.k// Deux bouffées qui dérivent : assez pour que le nuage vive
for(const d of[0,2.4]){const w=c.t*0.35+d;lumTache(c,false,x+Math.cos(w)*r*0.45,y+Math.sin(w*1.3)*r*0.3,r*0.5,'#7f93a6',0.16)}const dans=(p)=>{const u=p[0]-x,v=(p[1]-y)/0.86;return u*u+v*v<(r-5)*(r-5)}
s.res.pts.forEach((p,n)=>{if(dans(p)&&s.pts[n].de!==PERSONNE){const q=desQui(a,s.pts[n].de).color;lumLueur(c,p[0],p[1],11*k,q,0.35);g.ring(p[0],p[1],5*k,q,1.3*k)}})
for(const t of s.tr.concat(s.mi)){const p=resLieu(s,t)
if(!dans(p))continue
const m=t.de===MITE,w=(m&&MITES[t.g].boss?10:6)*k,q=m?D.danger:desQui(a,t.de).color// Une masse sombre sous sa lueur : on compte ce qui passe, on ne sait pas quoi
g.alpha(0.75);g.ellipse(p[0],p[1]-2*k,w,w*0.7,'#0a0d11');g.alpha(1)
lumLueur(c,p[0],p[1]-2*k,w*2,q,0.75)
g.path(autour(7).map((i)=>[p[0]+Math.cos(3.5+i*0.42)*w,p[1]-2*k+Math.sin(3.5+i*0.42)*w*0.8]),q,1.6*k)}for(const q of a.players){const e=s.pl[q.id],p=e.enJeu?resLieu(s,e):[-99,-99];if(dans(p)){g.ring(p[0],p[1]-3*k,8*k,q.color,2.2*k)}}}
/*
	* devant : false, sous les fils ; true, par-dessus tout. Le premier passage note où nous sommes pour dmiMite, qui ne reçoit d'une
	* bête que sa place.
	*/
function dmiLieu(c,s,a,devant){const v=s.av,l=v.lieu,N=NIVEAUX[v.niveau],calme=v.etat==='prepare'||v.etat==='calme'
if(devant){const w=c.dmi&&c.dmi.vie
if(w)bosJauge(c,...w)
if(v.etat==='vague')dmiParades(c,s,a)
if(l&&l.poches){dmiFumees(c,l.poches);l.poches.forEach((p)=>dmiFumee(c,s,a,p))}if(N.meca==='navette'&&l.vol>0)dmiNavette(c,s,l,true)
return}const fine=NIV_ACCROC[v.niveau]
dgeBord(c,a)
c.dmi={s,foule:a.players.length>6||s.mi.length>9,gros:AV.gros[a.players.length]>1,trou:fine?fine.pv:0}
c.g.alpha(calme?1:0.85)
dmiChemins(s).forEach((q)=>dmiTrace(c,desLien(s,q.f),q.sens,a.motion===0?1.4+q.f*0.7:c.t+q.f*0.37))
c.g.alpha(1)
if(N.meca==='pente')dmiPentes(c,s,l)// Le nœud que la Reine va vider : il a deux secondes pour qu'on s'en écarte. Quatre mors se referment sur lui.
for(const m of s.mi)if(m.g==='reine'&&m.etat==='vol'){const[x,y]=resPt(s,m.vise),r=(17+Math.sin(c.t*9)*2)*c.k,e=4.4*c.k
lumTache(c,true,x,y,r*1.5,'#000000',1);c.g.ring(x,y,r*0.86,D.danger,1*c.k)
c.g.poly(desUn([0,1,2,3].map((i)=>{const w=i*Math.PI/2+Math.PI/4,u=Math.cos(w),z=Math.sin(w);return[[x+u*(r-e),y+z*(r-e)],[x+u*(r+e)-z*e*0.8,y+z*(r+e)+u*e*0.8],[x+u*(r+e)+z*e*0.8,y+z*(r+e)-u*e*0.8]]})),D.danger)}}// Ce qui se lit sur les fils et les nœuds, sous les personnages : oubli, navette à quai, pont qui va changer.
function dmiSignes(c,s){const l=s.av.lieu,meca=NIVEAUX[s.av.niveau].meca
if(meca==='trame')dmiOubli(c,s,l)
if(meca==='navette')dmiNavette(c,s,l,false)
if(meca!=='dents')return
const F=desLien(s,l.fils[l.coupe]),m=desSur(F,0.5),n=Math.ceil(l.t/NIV_LIEU.dents*5),k=c.k
lumPlaque(c,m[0]-13*k,m[1]+8.4*k,26*k,6.4*k)
for(const[i0,i1,col]of[[0,n,D.ambre],[n,5,'#232c35']])if(i1>i0)c.g.poly(desUn(autour(i1-i0).map((i)=>desBoite(m[0]+((i0+i)*4.8-11.4)*k,m[1]+10*k,3.6*k,3.2*k))),col)}// ---------- 87 : les pictos (préfixe pic) ----------
// Une seule forme par chose, la même sur le terrain, dans la fiche, au téléphone, dans les règles et dans les options (D-600). Un picto dit
// l'effet en trois masses au plus, et se reconnaît à sa silhouette à dix pixels.
// NOTE 2026-12-29 (D-615) : plus de cerne d'encre. Une masse se détache par sa face claire (en haut à gauche) et sa face sombre, comme sur la dalle.
//
//   pic(g, cle, x, y, r, q)        l'image entière dans un carré de rayon r, sa lueur et ses chevrons compris
//   picForme(g, cle, x, y, r, q)   la forme seule, pour la poser sur une chose qui a déjà son fond
//   picPorte(c, x, y, h, l, sens, cle)   ce que l'objet change, dessiné SUR la troupe : pieds en (x, y), h de haut, l de demi-largeur
//   picTriangle(g, x, y, r, q)     qui bat qui : trois troupes, trois flèches
// q (facultatif) : { color, colorB } du propriétaire ; sans lui, de l'acier. Les clés sont celles de art.keys, sans « item: ».
//
// La matière range les images, sans fond ni cadre : acier clair, une troupe, d'or sous deux chevrons si elle est renforcée ; acier et une seule chose
// allumée en violet, un objet ; rouille et braise, une Mite. Chacune gagne ainsi toute la place.
// Sans propriétaire, l'engin est d'acier : une couleur le ferait croire à un joueur. La pile et le nœud prennent l'ambre commun, celui de l'équipe :
// gris, un nœud serait « à prendre ». Cet acier est plus clair que LUM_ACIER : la fiche montre l'engin sans maître à dix-huit pixels, sur de la tôle.
const PIC_ACIER={c:'#d3dfe9',hi:'#ffffff',cl:'#eef4fa',mi:'#a3b4c3',lo:'#667685',no:'#28323c',lu:'#cfe4f5',coeur:'#ffffff',b:'#a9b8c6'}
const PIC_COMMUN={color:'#ffb02e'}
const PIC_CLE=(cle)=>(cle==='souriceau'?'souris':cle)// Au-dessus de cette taille, on est dans une image fixe : les lueurs y sont gratuites. En dessous, le picto est posé sur la dalle, dont les
// lumières sont comptées (79, LUM_MAX), et il se lit sans elles.
const PIC_GRAND=14// Le crayon d'une image : repère de rayon 1, y vers le bas. lit : il a droit aux lueurs. Une matière se donne en teinte (lumTeinte), en couleur ou par son propriétaire.
function picCrayon(g,x,y,r,lit=r>=PIC_GRAND,c={g,k:1,t:0,fixe:true}){const A=(l)=>l.map((p)=>[x+p[0]*r,y+p[1]*r]),T=(m)=>(typeof m==='string'||m.color?lumTeinte(c,m):m)
const K={g,r,x,y,lit,c,T,plein:(l,col)=>g.poly(A(l),col),fade:(l,c1,c2,w=1.2)=>g.fade(A(l),c1,c2,w),masse:(l,m,w=1.2)=>{const t=T(m);g.fade(A(l),t.c,t.lo,w)},trait:(l,col,e)=>g.path(A(l),col,e*r),boucle:(l,col,e)=>g.path(A(l),col,e*r,true),lame:(a,b,col,e1,e2=0)=>g.blade(x+a[0]*r,y+a[1]*r,x+b[0]*r,y+b[1]*r,col,e1*r,e2*r),point:(u,v,R,col)=>g.circle(x+u*r,y+v*r,R*r,col),lueur:(u,v,R,col,k=0.7)=>{if(lit)g.light(x+u*r,y+v*r,R*r,col,k)},// Un sous-dessin : la même forme, plus petite, ailleurs.
dans:(u,v,k)=>picCrayon(g,x+u*r,y+v*r,r*k,lit,c),}
return K}const picRond=(u,v,R,Ry=R,n=16)=>autour(n).map((i)=>[u+Math.cos(i/n*LUM_TAU)*R,v+Math.sin(i/n*LUM_TAU)*Ry])
const picArc=(u,v,R,a,b,n=12)=>autour(n+1).map((i)=>[u+Math.cos(a+(b-a)*i/n)*R,v+Math.sin(a+(b-a)*i/n)*R])// La pièce : le dessin commun à tous les jeux (D-298), un disque et son anneau, à la lumière d'ici. Sa tranche est un croissant plus sourd, en bas à droite.
function picPiece(K,u,v,k){K.fade(picRond(u+0.05*k,v+0.08*k,0.76*k,0.76*k,28),'#c98a1e','#8a5a12',1);K.fade(picRond(u,v,0.74*k,0.74*k,28),'#ffe9a8','#e9a428',1)
K.boucle(picRond(u,v,0.47*k,0.47*k,24),'#a86f14',0.1*k);K.trait(picArc(u,v,0.67*k,3.4,4.9,8),'#fff8df',0.07*k)}const picBloc=(u,v,w,h)=>[[u,v],[u+w,v],[u+w,v+h],[u,v+h]]// ---------- Les petites formes qui reviennent ----------
const picCroix=(u,v,k,e)=>[[u-e,v-k],[u+e,v-k],[u+e,v-e],[u+k,v-e],[u+k,v+e],[u+e,v+e],[u+e,v+k],[u-e,v+k],[u-e,v+e],[u-k,v+e],[u-k,v-e],[u-e,v-e]]// Une flèche pleine, de a vers b.
function picFleche(K,a,b,col,e=0.22){const d=Math.atan2(b[1]-a[1],b[0]-a[0]),L=Math.hypot(b[0]-a[0],b[1]-a[1]),t=e*1.5,c=Math.cos(d),s=Math.sin(d)
const l=[[0,-e/2],[L-t*1.2,-e/2],[L-t*1.2,-t],[L,0],[L-t*1.2,t],[L-t*1.2,e/2],[0,e/2]].map((p)=>[a[0]+p[0]*c-p[1]*s,a[1]+p[0]*s+p[1]*c])
const m=K.T(col);K.fade(l,m.cl,m.mi,1.1)}// n chevrons vers la droite, ou vers le bas ; le premier est le plus clair, l'œil suit.
function picChevrons(K,u,v,n,pas,k,m,bas=false){const t=K.T(m),e=k*(bas?0.8:0.52)
for(let i=0;i<n;i++){const o=i*pas,l=[[-k*0.5-e/2,-k],[-k*0.5+e/2,-k],[k*0.5+e/2,0],[-k*0.5+e/2,k],[-k*0.5-e/2,k],[k*0.5-e/2,0]]
K.fade(l.map((p)=>(bas?[u+p[1],v+o+p[0]]:[u+o+p[0],v+p[1]])),bas?t.cl:t.hi,bas?t.c:t.mi,1.1)}}// Deux chevrons d'or : la troupe renforcée, comme au-dessus d'elle sur la dalle. 
function picGalons(K,u,v,k){for(const o of[0.32,-0.34])K.fade([[-1,0.3],[0,-0.42],[1,0.3],[1,0.72],[0,0.02],[-1,0.72]].map((p)=>[u+p[0]*k,v+(p[1]+o)*k]),'#ffe08a','#c98a1e',0.6)}// Quatre équerres : ce qui est visé, choisi, à prendre.
function picEquerres(K,u,v,a,b,col,e=0.13,l=0.3){for(const s of[-1,1])for(const t of[-1,1])K.trait([[u+s*a,v+t*(b-l)],[u+s*a,v+t*b],[u+s*(a-l),v+t*b]],col,e)}const picEclair=(u,v,k)=>[[0.24,-1],[-0.7,0.14],[-0.1,0.14],[-0.3,1],[0.7,-0.24],[0.1,-0.24]].map((p)=>[u+p[0]*k,v+p[1]*k])// ---------- Les cinq troupes ----------
// Les engins du terrain (84), réduits à ce qui les sépare : la pelle carrée du Blindé, la diagonale du Canon, trois mâts, le cône rayé du Foreur,
// le bras levé du Soudeur. NOTE 2026-12-29 : la fiche les montre à vingt-cinq pixels, sur de la tôle ; hublots, rivets et tôles y faisaient une tache
// grise. Masses pleines et claires, chenille d'un gris qui se voit encore, et la chose qui dépasse prend la moitié de l'image. Regard à droite.
// Une chenille : pied en v, haute de h, trois galets.
function picChenille(K,u,v,w,h,haut='#93a3b2',bas='#465361'){K.fade([[u,v-h*0.5],[u+h*0.4,v-h],[u+w-h*0.4,v-h],[u+w,v-h*0.5],[u+w-h*0.5,v],[u+h*0.5,v]],haut,bas,1.5)
for(const o of[0.22,0.5,0.78])K.point(u+w*o,v-h*0.46,h*0.2,desMix(bas,D.nuit,0.66))}const PIC_TROUPES={// Costaud : une pelle aussi haute que lui, tout le poids devant.
ourson(K,t){picChenille(K,-1,0.94,1.62,0.5)
K.masse([[-1,0.4],[-1,-0.02],[-0.8,-0.2],[0.34,-0.2],[0.52,0],[0.52,0.4]],t,1.3)
K.fade([[-0.8,-0.24],[-0.56,-0.86],[0.02,-0.86],[0.3,-0.24]],t.hi,t.mi,1.1);K.plein(picBloc(-0.34,-0.62,0.42,0.17),'#1b242e')
K.trait([[0.4,0.2],[0.78,0.2]],'#51606e',0.24)
K.fade([[0.42,-0.9],[0.7,-0.84],[0.98,-0.36],[1.02,0.94],[0.68,0.94],[0.7,-0.1],[0.62,-0.42]],t.hi,t.mi,0.9)},// Rapides : un devant, deux derrière dans l'ombre, un mât allumé chacun.
souris(K,t){for(const[u,v,k,f]of[[-0.52,-0.46,0.48,0.3],[0.52,-0.46,0.48,0.3],[-0.02,0.4,0.88,0]]){const M=K.dans(u,v,k),n=(h)=>(f?desMix(h,'#34414d',f):h)// Le mât de devant est plus court : sa lampe tient entre les deux autres, sans les toucher.
const m=f?-0.86:-0.5,e=f?0.26:0.17
M.trait([[-0.1,0],[-0.1,m]],n('#a9b8c6'),0.13);M.plein([[-0.1,m-e],[e-0.1,m],[-0.1,m+e],[-0.1-e,m]],t.coeur);M.lueur(-0.1,m,0.7,t.lu,0.5)
M.fade([[-0.86,0.34],[0.9,0.34],[0.98,0.5],[0.72,0.72],[-0.7,0.72],[-0.94,0.5]],n('#7d8c9a'),n('#3f4c59'),1.5)
M.fade([[-1,0.36],[-1,0],[-0.76,-0.2],[0.2,-0.2],[1.06,0.36]],n(t.hi),n(t.mi),1.2)}},// Tireur : deux longs rails en diagonale, deux bobines de cuivre, la charge au bout.
herisson(K,t){picChenille(K,-1,0.96,1.4,0.48)
K.masse([[-1,0.44],[-1,0.1],[-0.74,-0.1],[0.2,-0.1],[0.42,0.18],[0.42,0.44]],t,1.3)
const w=-0.66,c=Math.cos(w),s=Math.sin(w),R=(l)=>l.map((p)=>[-0.44+p[0]*c-p[1]*s,0.04+p[0]*s+p[1]*c])
K.fade(R([[-0.1,-0.24],[1.5,-0.24],[1.64,-0.05],[-0.1,-0.05]]),t.hi,t.c,1);K.fade(R([[-0.1,0.05],[1.64,0.05],[1.5,0.24],[-0.1,0.24]]),t.c,t.mi,1)
for(const v of[0.58,1.04])K.fade(R(picBloc(v,-0.32,0.22,0.64)),D.cuivreHi,D.cuivre,1)
K.fade(R([[-0.42,-0.2],[-0.24,-0.36],[0.3,-0.36],[0.42,-0.24],[0.42,0.24],[0.3,0.36],[-0.32,0.34],[-0.42,0.2]]),t.hi,t.mi,1)
const z=R([[1.6,0]])[0];K.lueur(z[0],z[1],0.5,t.lu,0.9)},// Casse-nœuds : un trépan qui fait la moitié de l'image.
belier(K,t){picChenille(K,-1,0.92,1.2,0.46)
K.fade([[-0.84,-0.2],[-0.84,-0.78],[-0.56,-0.78],[-0.52,-0.2]],'#b7c6d3','#6b7a88',0.4)
K.masse([[-1,0.42],[-1,-0.08],[-0.76,-0.3],[-0.4,-0.3],[-0.2,-0.52],[0.08,-0.52],[0.08,0.42]],t,1.3);K.plein([[-0.3,-0.2],[0,-0.2],[0,-0.02],[-0.42,-0.02]],'#1b242e')
K.fade([[0.12,-0.78],[0.3,-0.78],[0.3,0.76],[0.12,0.76]],'#8595a4','#3f4c59',1.4)
K.fade([[0.34,-0.72],[0.5,-0.68],[1.04,0],[0.5,0.66],[0.34,0.7]],t.hi,t.mi,1.3)
for(const[a,b,e]of[[0.44,0.58,0.15],[0.66,0.78,0.12]]){const h=(1.04-a)*1.18,l=(1.04-b)*1.18;K.plein([[a,-h],[a+e,-h+e],[b+e*0.8,l-e],[b,l]],'#34414d')}},// Réparateur : deux bouteilles, un bras levé, l'arc vert au bout. Le vert ne dit qu'une chose, réparer.
ver(K,t){picChenille(K,-1,0.96,1.4,0.46)
for(const u of[-0.92,-0.58])K.fade([[u,0.1],[u,-0.38],[u+0.08,-0.5],[u+0.2,-0.5],[u+0.28,-0.38],[u+0.28,0.1]],t.hi,t.mi,0.3)
K.trait([[-0.92,-0.16],[-0.3,-0.16]],D.sauge,0.13)
K.masse([[-1,0.46],[-1,0.14],[-0.8,0],[0.18,0],[0.42,0.22],[0.42,0.46]],t,1.3)
K.trait([[-0.04,0.1],[0.06,-0.78],[0.7,-0.66]],t.cl,0.24);K.point(0.06,-0.78,0.19,t.hi);K.point(0.06,-0.78,0.08,'#34414d')
K.fade([[0.58,-0.86],[0.86,-0.78],[0.86,-0.3],[0.68,-0.3],[0.54,-0.56]],t.hi,t.mi,1)
K.lueur(0.76,0.02,0.6,D.sauge,0.9);for(let i=0;i<8;i++){const a=i/8*LUM_TAU+0.2,d=i%2?0.24:0.38;K.lame([0.74,0.04],[0.74+Math.cos(a)*d*0.8,0.04+Math.sin(a)*d],D.sauge,0.14)}K.point(0.74,0.04,0.12,'#ffffff')},}// Une troupe forte est d'or, comme les deux chevrons qui la coiffent sur la dalle (84).
const PIC_DOR={c:'#ffcf4a',hi:'#fff0bd',cl:'#ffdc7a',mi:'#d9942a',lo:'#8f5a14',no:'#4a2e0a',lu:'#ffcf4a',coeur:'#fff6dc',b:'#fff0bd'}// ---------- La pile, le nœud, la caisse ----------
// La pile : un socle, une colonne de charge sous verre, un chapeau à trois bornes. part : la hauteur de la colonne, de 0 à 1.
function picPile(K,u,v,k,q,part=1){const t=K.T(q),bas=part<0.5,M=K.dans(u,v,k),h=1.06*part,l=bas?K.T(D.danger):t
M.fade([[-0.86,0.62],[-0.56,0.4],[0.56,0.4],[0.86,0.62],[0.86,0.8],[0.56,1],[-0.56,1],[-0.86,0.8]],'#8fa0b0','#161d25',1.3);M.trait([[-0.84,0.76],[-0.54,0.92],[0.54,0.92],[0.84,0.76]],l.lu,0.1)
M.fade(picBloc(-0.46,-0.62,0.92,1.18),'#223040','#080c12',1.4)
if(part>0){M.fade(picBloc(-0.36,0.5-h,0.72,h),l.lu,l.mi,1.57);M.fade(picBloc(-0.16,0.44-h,0.32,h-0.02),'#ffffff',l.lu,1.57);M.lueur(0,0.4-h*0.6,0.9,l.lu,0.6)}for(const s of[-1,1])M.fade([[s*0.48,0.46],[s*0.72,0.34],[s*0.72,-0.3],[s*0.54,-0.64],[s*0.42,-0.58]],'#c4d1dc','#2a343e',s>0?0.4:1.9)
M.fade([[-0.62,-0.56],[0.62,-0.56],[0.68,-0.68],[0.48,-0.84],[-0.48,-0.84],[-0.68,-0.68]],'#c4d1dc','#3a4652',0.8)
for(const s of[-0.34,0,0.34])M.lame([s,-0.8],[s,-1.02],'#d9ddd8',0.15,0.11)}// Le nœud : un transformateur, trois isolateurs, un écran. col '' : hors tension.
function picNoeud(K,u,v,k,col){const M=K.dans(u,v,k),t=col?K.T(col):null
M.fade([[-0.98,0.6],[-0.66,0.36],[0.66,0.36],[0.98,0.6],[0.98,0.76],[0.66,0.98],[-0.66,0.98],[-0.98,0.76]],'#8fa0b0','#161d25',1.3)
if(t)M.trait([[-0.96,0.72],[-0.64,0.92],[0.64,0.92],[0.96,0.72]],t.lu,0.11)
for(const s of[-1,1])M.fade(picBloc(s*0.76-0.1,-0.16,0.2,0.66),'#a9b8c6','#1d252e',1.4)
M.fade(picBloc(-0.64,-0.3,1.28,0.98),'#8fa0b0','#2a343e',1.2);M.plein([[-0.64,-0.3],[-0.52,-0.42],[0.72,-0.42],[0.64,-0.3]],'#c4d1dc')
M.plein(picBloc(-0.46,-0.16,0.92,0.66),D.nuit);if(t)M.fade(picBloc(-0.36,-0.06,0.72,0.46),t.lu,t.mi,1.3)
for(const s of[-0.42,0.04,0.5]){M.fade([[s-0.18,-0.38],[s-0.07,-0.52],[s-0.15,-0.6],[s-0.05,-0.84],[s+0.05,-0.84],[s+0.15,-0.6],[s+0.07,-0.52],[s+0.18,-0.38]],D.ceram,D.ceramLo,0.2);M.point(s,-0.92,0.115,t?t.coeur:D.cuivre)}if(t)M.lueur(0.04,-0.84,0.75,t.lu,0.7)}// ---------- Les six objets : ce qu'ils font à la prochaine troupe ----------
// De l'acier comme les machines, et une seule chose allumée en violet, la couleur de la caisse d'où l'objet sort : elle dit la famille, la silhouette dit
// l'effet. NOTE 2026-12-29 (F31) : aucun rouge, c'est la couleur de ce qui fait mal. NOTE 2026-12-29 (D-615) : lilas plein, ils faisaient autocollants.
const PIC_OBJ={c:'#8b9cab',hi:'#dbe6ef',cl:'#aebdca',mi:'#62717f',lo:'#3d4a57',no:'#232d37',lu:'#a07bff',coeur:'#ffffff',b:'#a07bff'}
const PIC_VIF=['#e4d9ff','#9a72ff']                                // ce qui brûle en violet, de haut en bas
const PIC_IMAGE={c:'#a98aff',hi:'#e4d9ff',cl:'#c6b2ff',mi:'#8462e0',lo:'#6b4fc4',no:'#3a2a78',lu:'#a07bff',coeur:'#ffffff',b:'#a07bff'}// Un char sans nom, vu de profil : « ta troupe », n'importe laquelle.
function picCorps(K,u,v,k,m,haut,bas){const M=K.dans(u,v,k)
picChenille(M,-0.96,0.86,1.92,0.5,haut,bas)
M.masse([[-0.94,0.34],[-0.94,-0.02],[-0.72,-0.18],[0.7,-0.18],[0.96,0.1],[0.94,0.34]],m,1.2)
M.fade([[-0.58,-0.22],[-0.42,-0.68],[0.18,-0.68],[0.36,-0.22]],m.hi,m.c,1);M.fade(picBloc(0.26,-0.56,0.78,0.17),m.hi,m.mi,1.5)}const PIC_OBJETS={// Plus de vie : une plaque de blindage de plus, boulonnée, marquée d'un plus.
manteau(K){K.fade([[-0.5,-0.78],[0.8,-0.78],[1,-0.56],[1,0.76],[0.78,0.98],[-0.5,0.98]],PIC_OBJ.mi,PIC_OBJ.no,1.2)
K.fade([[-0.74,-0.98],[0.56,-0.98],[0.78,-0.76],[0.78,0.56],[0.56,0.78],[-0.74,0.78],[-0.96,0.56],[-0.96,-0.76]],'#9fb0bf','#465361',1.1)
K.trait([[-0.92,0.5],[-0.92,-0.74],[-0.72,-0.94],[0.52,-0.94]],D.lisere,0.07)
for(const u of[-0.7,0.52])for(const v of[-0.7,0.5]){K.point(u+0.02,v+0.03,0.12,'#2a3540');K.point(u-0.01,v-0.01,0.09,'#dbe6ef')}K.fade(picCroix(-0.09,-0.1,0.56,0.17),PIC_VIF[0],PIC_VIF[1],1.2);K.lueur(-0.09,-0.1,0.8,D.violet,0.55)},// Plus vite : trois lames en chevron, l'allumée devant.
grelot(K){const l=(u)=>[[u-0.46,-0.8],[u-0.04,-0.8],[u+0.46,0],[u-0.04,0.8],[u-0.46,0.8],[u+0.04,0]]
K.fade(l(-0.52),PIC_OBJ.mi,PIC_OBJ.lo,1.2);K.fade(l(-0.02),PIC_OBJ.cl,PIC_OBJ.mi,1.2);K.fade(l(0.5),PIC_VIF[0],PIC_VIF[1],1.2);K.lueur(0.6,0,0.7,D.violet,0.6)},// Pare-tirs : un bouclier d'acier, le tir éclate dessus.
de(K){const P=(k,u=-0.24,v=-0.02)=>[[-0.72,-0.72],[0,-0.96],[0.72,-0.72],[0.68,0.22],[0,1],[-0.68,0.22]].map((p)=>[u+p[0]*k,v+p[1]*k])
K.fade(P(1),'#c4d1dc','#465361',0.8);K.boucle(P(0.74),D.violet,0.12);K.fade(P(0.5),'#8b9cab','#34414d',0.8)
K.lueur(0.6,-0.1,0.6,D.ambre,0.8);for(const[a,l]of[[-1.25,0.42],[-0.62,0.62],[0,0.44],[0.62,0.56],[1.25,0.36]])K.lame([0.5,-0.1],[0.5+Math.cos(a)*l,-0.1+Math.sin(a)*l],'#ffc45a',0.2,0.02)
K.point(0.52,-0.1,0.17,'#fff2d8')},// Court-jus : l'éclair fend la pile, son écran s'éteint des deux côtés.
epingle(K){K.fade([[-0.94,-0.7],[-0.72,-0.92],[-0.02,-0.92],[-0.66,0.24],[-0.24,0.24],[-0.4,0.92],[-0.94,0.92]],'#b4c3d0','#465361',1.1)
K.fade([[0.94,0.92],[0.02,0.92],[0.66,-0.24],[0.24,-0.24],[0.4,-0.92],[0.72,-0.92],[0.94,-0.7]],'#8b9cab','#34414d',1.1)
for(const s of[-1,1])K.fade([[s*0.8,-0.5],[s*0.68,-0.5],[s*0.68,0.5],[s*0.8,0.5]],PIC_VIF[0],PIC_VIF[1],1.57)
K.fade(picEclair(0,0,1),'#fff3c4',D.ambre,1.1);K.lueur(0,0,0.7,D.ambre,0.4)},// Anti-chute : le pont s'est ouvert sous elle, le grappin la retient au-dessus du vide.
elastique(K){K.fade(picBloc(-0.6,-1,1.2,0.2),'#c4d1dc','#51606e',1.4)
K.lueur(0,-0.4,0.8,D.violet,0.5);K.trait([[0,-0.8],[0,-0.4]],'#b79bff',0.18);K.trait([[-0.5,0.04],[0,-0.4],[0.5,0.04]],'#b79bff',0.17)
picCorps(K,0,0.3,0.66,PIC_OBJ)
for(const s of[-1,1])K.fade([[s*1.02,0.46],[s*0.82,0.46],[s*0.74,0.6],[s*0.84,0.72],[s*0.72,0.94],[s*1.02,0.94]],'#a9b8c6','#51606e',1.3)},// En double : la même machine deux fois, l'une encore en lumière.
double(K){K.lueur(-0.24,-0.4,0.95,D.violet,0.75);picCorps(K,-0.26,-0.42,0.74,PIC_IMAGE,'#b79bff','#6b4fc4')
picCorps(K,0.24,0.38,0.76,PIC_OBJ)},}// ---------- Les choses de la fiche et du terrain : pas de fond ----------
// La charge baisse et vire au rouge ; une, deux ou trois flèches disent à quelle allure.
function picFond(K,n){picPile(K,-0.36,0,0.92,D.danger,0.62-n*0.14)
picChevrons(K,0.62,0.02-(n-1)*0.28,n,0.56,0.38,D.danger,true)}// L'acier d'un pont, vu de profil : deux isolateurs, une lame de cuivre d'une borne à l'autre.
function picBorne(K,u){K.fade([[u-0.3,0.62],[u-0.12,0.34],[u-0.24,0.24],[u-0.1,-0.08],[u-0.18,-0.16],[u-0.08,-0.36],[u+0.08,-0.36],[u+0.18,-0.16],[u+0.1,-0.08],[u+0.24,0.24],[u+0.12,0.34],[u+0.3,0.62]],D.ceram,D.ceramLo,0.3)}const PIC_CHOSES={pelote(K,q){picPile(K,0,0,0.98,q)},// La mini-pile : un bloc de secours, la même colonne en tout petit.
mini(K,q){const t=K.T(q)
K.fade([[-0.9,0.58],[-0.6,0.44],[0.6,0.44],[0.9,0.58],[0.9,0.7],[0.6,0.88],[-0.6,0.88],[-0.9,0.7]],'#8fa0b0','#161d25',1.3);K.trait([[-0.88,0.68],[-0.58,0.82],[0.58,0.82],[0.88,0.68]],t.lu,0.1)
K.fade(picBloc(-0.72,0.02,1.44,0.62),'#8fa0b0','#2a343e',1.2);for(const u of[-0.5,-0.12,0.26])K.plein(picBloc(u,0.2,0.24,0.28),D.nuit)
K.fade(picBloc(-0.3,-0.62,0.6,0.66),'#223040','#080c12',1.4);K.fade(picBloc(-0.2,-0.46,0.4,0.48),t.lu,t.mi,1.57);K.plein(picBloc(-0.08,-0.4,0.16,0.38),t.coeur)
K.fade(picBloc(-0.4,-0.78,0.8,0.18),'#d6e1ea','#3a4652',1);K.lueur(0,-0.26,0.7,t.lu,0.6)},energie(K){K.lueur(0,0,1,D.ambre,0.35);K.fade(picEclair(0,0,1),'#ffe9a8','#f5a624',1.2);K.fade([[0.7,-0.24],[0.42,-0.24],[-0.22,0.72],[-0.3,1]],'#e08a12','#b96a08',1.4)},noeud(K,q){picNoeud(K,0,0,0.98,q)},// Un nœud à prendre : éteint, comme tout ce qui n'est à personne, et quatre équerres autour.
libre(K){picNoeud(K,0,0.04,0.7,'');picEquerres(K,0,0,0.92,0.92,D.ambre,0.15,0.4)},// Brouillé : l'écran ne montre plus personne, l'image se déchire en travers.
endormi(K){picNoeud(K,0,0,0.94,'')
for(const[v,a]of[[-0.02,0],[0.32,1]])K.trait([[-1,v],[-0.66,v],[-0.44,v-0.2],[-0.2,v+0.18],[0.06,v-0.22],[0.3,v+0.16],[0.52,v-0.12],[0.7,v],[1,v]],a?D.rouge:'#ffffff',0.13)},pont(K){for(const s of[-1,1]){K.fade(picBloc(s>0?0.36:-1,0.56,0.64,0.3),'#8fa0b0','#1d252e',1.3);picBorne(K,s*0.6)}K.fade(picBloc(-0.92,-0.6,1.84,0.34),D.cuivreHi,D.cuivre,1.57);for(const s of[-1,1]){K.point(s*0.6,-0.43,0.24,'#5d6b78');K.point(s*0.6,-0.43,0.12,'#d6e1ea')}},// Couper : une pince coupante, mâchoires ouvertes sur un câble déjà en deux.
ciseaux(K){for(const s of[-1,1]){K.trait([[s*1,-0.62],[s*0.6,-0.6]],'#8596a6',0.22);K.trait([[s*0.62,-0.6],[s*0.5,-0.58]],D.cuivreHi,0.18)}for(const s of[-1,1]){K.trait([[s*0.06,0.08],[s*0.39,0.42],[s*0.43,0.9]],'#b32a14',0.24);K.trait([[s*0.05-0.03,0.06],[s*0.38-0.04,0.4],[s*0.42-0.04,0.88]],D.rouge,0.13)}for(const s of[-1,1])K.fade([[s*-0.12,0.16],[s*0.06,-0.1],[s*0.1,-0.92],[s*0.4,-0.78],[s*0.52,-0.3],[s*0.26,0.12]],'#ffffff','#7d8c9a',s>0?0.5:1.6)
K.point(0,0.06,0.13,'#1d252e')},// La boîte : caisse blindée, deux bandes violettes, trois voyants, comme tout ce qui donne un objet.
boite(K){const t=LUM_VIOLET
K.masse([[-0.92,-0.34],[0.62,-0.34],[0.62,0.8],[-0.92,0.8]],t,1.1);K.fade([[-0.92,-0.34],[-0.6,-0.74],[0.94,-0.74],[0.62,-0.34]],t.hi,t.c,0.3);K.fade([[0.62,-0.34],[0.94,-0.74],[0.94,0.42],[0.62,0.8]],t.lo,t.no,1.2)
for(const v of[-0.14,0.44])K.plein(picBloc(-0.92,v,1.54,0.15),D.violet)
for(const u of[-0.98,0.5])K.fade(picBloc(u,-0.38,0.2,1.22),'#c4d1dc','#3a4652',1.4)
for(const u of[-0.5,-0.14,0.22])K.plein(picBloc(u,0.1,0.22,0.24),D.violetHi)
K.lueur(0,-0.5,0.9,D.violet,0.5)},// Le colis : une petite caisse de chantier sanglée, l'or qui en dépasse.
paquet(K){picPiece(K,0.34,-0.46,0.46)
K.fade([[-0.94,-0.16],[0.5,-0.16],[0.5,0.86],[-0.94,0.86]],'#8fa0b0','#3a4652',1.1);K.fade([[-0.94,-0.16],[-0.68,-0.44],[0.18,-0.44],[0.1,-0.16]],'#c4d1dc','#8fa0b0',0.3);K.plein([[0.5,-0.16],[0.8,-0.3],[0.8,0.6],[0.5,0.86]],'#1d252e')
for(const u of[-0.68,0.06])K.plein(picBloc(u,-0.16,0.2,1.02),D.or);K.plein(picBloc(-0.36,0.2,0.3,0.26),D.nuit)},// ----- Les moments de la partie -----
// Le viseur de la dalle (84), à la couleur du danger : quatre équerres, une croix fine.
attaque(K){K.lueur(0,0,0.8,D.danger,0.5);picEquerres(K,0,0,0.88,0.88,D.rouge,0.18,0.48)
for(let i=0;i<4;i++){const a=i/4*LUM_TAU,c=Math.cos(a),s=Math.sin(a);K.lame([c*0.84,s*0.84],[c*0.26,s*0.26],D.ecru,0.21,0.15)}K.plein([[0,-0.17],[0.17,0],[0,0.17],[-0.17,0]],D.rouge)},fond1(K){picFond(K,1)},fond2(K){picFond(K,2)},fond3(K){picFond(K,3)},// Choisis : trois ordres, l'un se lève et s'allume.
choisis(K,q){const t=K.T(q),v=(u,w,k)=>[[-0.5,-0.8],[0.02,-0.8],[0.5,0],[0.02,0.8],[-0.5,0.8],[-0.02,0]].map((p)=>[u+p[0]*k,w+p[1]*k])
for(const u of[-1,0.46]){K.fade(picBloc(u,-0.32,0.54,1.06),'#7c8b99','#34414d',1.3);K.plein(v(u+0.27,0.2,0.26),'#1b242e')}K.lueur(0,-0.1,1,t.lu,0.45);K.fade(picBloc(-0.38,-0.92,0.76,1.46),t.hi,t.mi,1.3);K.plein(v(0.01,-0.2,0.46),'#2a1a04')
K.trait([[-0.38,0.86],[0.38,0.86]],t.lu,0.13)},essai(K,q){K.trait(picArc(0,0,0.8,-0.62,4.2,22),D.ambre,0.22);picFleche(K,[-0.62,-0.72],[0.16,-0.86],D.ambre,0.32);picPile(K,0,0.04,0.46,q)},// Sauvée : la pile pleine sous un arceau vert, et une coche.
sauvee(K,q){K.lueur(-0.1,-0.4,0.8,D.sauge,0.35);K.trait([[-0.96,0.9],...picArc(-0.1,-0.08,0.86,Math.PI,LUM_TAU,14),[0.76,0.2]],D.sauge,0.13);picPile(K,-0.1,0.24,0.7,q);K.trait([[0.42,0.62],[0.64,0.86],[1,0.36]],D.sauge,0.17)},// ----- L'aventure -----
// Une brèche dans la dalle : le béton relevé tout autour, la braise au fond. Le même que sur le terrain (86).
trou(K){const L=autour(14).map((i)=>{const a=i/14*LUM_TAU+0.2,d=i%2?1:0.76;return[Math.cos(a)*d,0.08+Math.sin(a)*d*0.82]})
K.fade(L,'#8596a6','#2a333d',1.2);K.plein(L.map((p)=>[p[0]*0.74,0.12+p[1]*0.72]),'#050709')
K.plein(L.map((p)=>[p[0]*0.46,0.2+p[1]*0.4]),'#7d1c0e');K.plein(L.map((p)=>[p[0]*0.26,0.24+p[1]*0.2]),D.danger);K.lueur(0,0.2,0.8,D.danger,0.9)
for(const[a,b]of[[[-0.5,-0.5],[-0.3,-0.02]],[[0.56,-0.42],[0.3,0.02]]])K.lame(a,b,'#a9b8c6',0.3,0)},// La capsule : deux coques rivetées qui s'écartent sur la braise.
oeuf(K){K.plein(picBloc(-0.54,-0.44,1.08,0.9),D.danger);K.plein([[-0.54,0.1],[-0.1,-0.1],[0.54,-0.26],[0.54,-0.1],[0.1,0.14],[-0.54,0.26]],'#ffe0b8');K.lueur(0,0,0.9,D.danger,0.9)
K.masse([[-0.66,-0.08],[-0.66,-0.58],[-0.36,-0.98],[0.36,-0.98],[0.66,-0.58],[0.66,-0.42],[0.34,-0.36],[0.18,-0.18],[-0.14,-0.3],[-0.34,-0.04]],PIC_FER,0.9)
K.masse([[-0.66,0.42],[-0.34,0.42],[-0.14,0.18],[0.18,0.3],[0.34,0.08],[0.66,0.02],[0.66,0.58],[0.36,0.98],[-0.36,0.98],[-0.66,0.58]],PIC_FER,0.9)
for(const s of[-1,1])for(const v of[-0.68,0.68])K.point(s*0.36,v,0.09,PIC_FER.no)},// La famille des Mites : le bras et la lame qui viennent de trancher un câble.
mite(K){picGriffe(K)},}// ---------- Les Mites ----------
// De la ferraille rongée qu'un arc fait marcher : rouille, et le rouge de la surcharge qui se voit par les trous. Les engins de 86 en quelques
// masses : ceux-ci se posent en petit sur la dalle (84, qui bat qui), où l'engin entier ne serait qu'une tache et coûterait trois fois plus.
const PIC_FER={c:'#a9694a',hi:'#edc7ab',cl:'#c98f6c',mi:'#7d4530',lo:'#3a1c12',no:'#1c0f0a',lu:'#ff4a2e',coeur:'#fff2d8',b:'#d6c4b6'}// La tôle déchirée sur la surcharge. NOTE 2026-12-29 (AD4) : un rond cerclé, au cœur clair, faisait un œil ; une déchirure en biais, jamais.
function picBraise(K,u,v,R){const P=[[-1.5,0.3],[-0.7,-1],[0.5,-0.6],[1.5,-1.1],[0.9,0.5],[0.1,0.4],[-0.6,1.1]].map((p)=>[u+p[0]*R*1.2,v+p[1]*R*1.2])
K.fade(P,'#ff8a5c',D.danger,1);K.lueur(u,v,R*3,D.danger,0.8)}// L'outil de toutes les Mites : un bras articulé, sa lame dentée qui vient de trancher un câble. NOTE 2026-12-29 (AD4) : deux mâchoires en miroir se
// lisaient « monstre » ou « hamburger » à vingt-cinq pixels, un disque de scie avec son moyeu faisait un œil. Ouvert et asymétrique, il n'a pas de visage.
// Le bras vient de droite et le câble pend de travers : à plat, devant « Vague », l'ensemble se lisait « 2 ».
function picGriffe(K){for(const[a,b,u,v]of[[-1,0.34,-0.26,0.5],[0.74,0.96,0.3,0.6]]){const L=Math.hypot(u-a,v-b),c=(u-a)/L,d=(v-b)/L,R=(l)=>l.map((p)=>[a+p[0]*c-p[1]*d,b+p[0]*d+p[1]*c]),e=u<0?0.18:-0.18
K.fade(R([[0,-e],[L,-e],[L,e],[0,e]]),'#b4c3d0','#51606e',1.57);K.fade(R([[L-0.02,-e*0.6],[L+0.16,-e*0.8],[L+0.08,0],[L+0.18,e*0.6],[L-0.02,e*0.6]]),D.cuivreHi,D.cuivre,1.5)}K.lueur(0,0.56,0.7,D.danger,0.9);K.fade([[-0.22,0.56],[-0.02,0.4],[0.2,0.58],[0.12,0.8],[-0.12,0.8]],'#ffb38a',D.danger,1.5)
K.fade([[1,-0.14],[0.86,-0.42],[-0.18,-1],[-0.5,-0.9],[-0.44,-0.56],[0.6,0.02],[0.84,0.06]],PIC_FER.cl,PIC_FER.mi,1.1)
K.fade([[-0.12,-0.94],[-0.6,-1],[-0.88,-0.7],[-0.82,-0.2],[-0.54,0.24],[-0.02,0.8],[-0.12,0.34],[0.08,0.32],[-0.18,0.08],[-0.03,0],[-0.3,-0.24],[-0.26,-0.5]],'#f0d6c4',PIC_FER.mi,1.1)
K.trait([[-0.6,-0.92],[-0.79,-0.66],[-0.73,-0.22],[-0.47,0.2]],'#fff2e6',0.07);K.fade(lumOct(-0.41,-0.73,0.18,0.18),'#eef4fa','#6b7a88',1)}// Une patte de cornière, pliée au genou.
const picPatte=(K,a,b,c,e=0.2)=>{K.lame(a,b,PIC_FER.mi,e*1.2,e);K.lame(b,c,PIC_FER.cl,e,0.03)}
const PIC_MITES={// Rongeuse : une pince de démolition, deux mors jumeaux dans une chape, devant deux ouïes. Aucun trou rond ni boulon seul : un œil (AD4).
grignote(K){for(const[a,b,c]of[[[-0.4,0.1],[-0.82,-0.12],[-0.92,0.86]],[[-0.1,0.2],[-0.24,0.1],[-0.44,0.88]],[[0.06,0.2],[0.24,0.3],[0.2,0.88]]])picPatte(K,a,b,c)
K.masse([[-0.94,0.2],[-0.9,-0.24],[-0.6,-0.6],[-0.3,-0.5],[-0.06,-0.7],[0.14,-0.4],[0.14,0.26],[-0.4,0.4]],PIC_FER,1.1)
for(const u of[-0.7,-0.42])K.trait([[u,-0.28],[u+0.13,0.1]],'#ff8a4a',0.11)
K.trait([[0.1,-0.08],[0.7,-0.08]],'#ff8a4a',0.13)
for(const s of[-1,1])K.fade([[-0.02,0.3],[0.2,0.62],[0.68,0.6],[1,0.18],[0.88,0.08],[0.78,0.26],[0.66,0.06],[0.56,0.28],[0.44,0.08],[0.34,0.3],[0.1,0.16]].map((p)=>[p[0],p[1]*s-0.08]),s<0?'#f0dccb':'#c9a78f',s<0?PIC_FER.mi:PIC_FER.lo,1.1)
K.fade([[-0.12,-0.56],[0.1,-0.56],[0.22,-0.34],[0.18,-0.08],[0.22,0.18],[0.1,0.4],[-0.12,0.4]],'#b3a69c','#3a302b',1.1)},// Volantes : trois en l'air, deux rotors chacune.
nuee(K){for(const[u,v]of[[0,-0.42],[-0.5,0.42],[0.5,0.42]]){const M=K.dans(u,v,0.5)
for(const s of[-1,1]){M.lame([0,0.06],[s*0.66,-0.4],PIC_FER.cl,0.3,0.22);M.trait([[s*0.66-0.4,-0.52],[s*0.66+0.4,-0.52]],'#e6d8cc',0.2);M.lame([s*0.16,0.36],[s*0.34,0.92],PIC_FER.hi,0.2,0.1)}M.masse([[-0.5,0.06],[-0.26,-0.34],[0.26,-0.34],[0.5,0.06],[0.24,0.48],[-0.24,0.48]],PIC_FER);picBraise(M,0,0.06,0.19)}},// Broyeuse : une presse, plus haute que longue ; la gueule prend tout le devant.
croque(K){picPatte(K,[-0.5,0.4],[-0.72,0.5],[-0.5,0.96]);picPatte(K,[0,0.6],[-0.04,0.66],[0.2,0.98])
K.masse([[-0.92,0.46],[-0.94,-0.36],[-0.66,-0.66],[-0.14,-0.86],[0.2,-0.4],[0.2,0.6],[-0.4,0.68]],PIC_FER,1.1);K.plein([[-0.24,-0.4],[0.86,-0.4],[0.78,0.34],[-0.24,0.4]],'#7d1c0e')
K.trait([[-0.16,0.06],[0.1,-0.16],[0.28,0.16],[0.5,-0.14],[0.78,0.02]],'#fff2d8',0.1)
K.fade([[-0.4,-0.5],[-0.1,-0.96],[0.62,-0.98],[1,-0.56],[0.96,-0.02],[0.78,-0.34],[0.6,-0.02],[0.4,-0.36],[0.2,-0.06],[0.02,-0.38],[-0.16,-0.1]],'#f0dccb',PIC_FER.mi,1.1)
K.fade([[-0.26,0.3],[-0.06,0.14],[0.12,0.36],[0.32,0.12],[0.5,0.34],[0.7,0.12],[0.92,0.3],[0.7,0.76],[0.1,0.86],[-0.28,0.66]],'#c9a78f',PIC_FER.lo,1.1)},// Carapace : des plaques qui se recouvrent, la braise dans les joints.
fourreau(K){K.plein([[-0.94,0.56],[-0.8,-0.2],[-0.2,-0.62],[0.44,-0.4],[0.7,0.56]],D.danger);K.lueur(-0.1,0.1,0.9,D.danger,0.6)
for(const[u,h]of[[-0.98,0.72],[-0.44,1.02],[0.1,0.96]])K.fade([[u,0.62],[u+0.06,0.62-h*0.8],[u+0.22,0.62-h*1.16],[u+0.46,0.62-h*1.3],[u+0.42,0.62-h*0.6],[u+0.44,0.62]],'#d6c4b6',PIC_FER.lo,1.1)
K.fade([[0.64,0.62],[0.66,-0.36],[1,0.62]],'#e4d9cf',PIC_FER.mi,1.1)},// Cracheuse : un bras à lance sur chenille, la goutte de feu au bout.
cracheuse(K){K.fade([[-0.9,0.6],[-0.74,0.4],[0.2,0.4],[0.36,0.6],[0.2,0.86],[-0.74,0.86]],'#8a6a56',PIC_FER.no,1.5);K.fade([[-0.8,0.44],[-0.72,0],[0.12,0],[0.24,0.44]],'#8fa0b0','#2a343e',1.1)
for(const u of[-0.56,-0.28,0])K.plein([[u,0.14],[u+0.14,0.14],[u+0.08,0.34],[u-0.06,0.34]],D.danger)
K.lame([-0.12,0.04],[0.16,-0.6],PIC_FER.cl,0.3,0.24);K.fade([[0.02,-0.7],[0.3,-0.86],[0.72,-0.8],[0.7,-0.56],[0.24,-0.5]],'#f0dccb',PIC_FER.mi,1.1);K.plein([[0.74,-0.8],[1,-0.68],[0.74,-0.54]],D.danger);K.lueur(0.86,-0.68,0.4,D.danger,1)},// Porteuse : un porteur bas, sa capsule arrimée sur le dos.
pondeuse(K){K.fade([[-0.98,0.56],[-0.84,0.36],[0.86,0.36],[1,0.56],[0.84,0.8],[-0.84,0.8]],'#8a6a56',PIC_FER.no,1.5);for(const u of[-0.62,-0.2,0.22,0.64])K.plein(picRond(u,0.58,0.12,0.12,8),'#6b4a38')
K.fade([[-0.92,0.36],[-0.96,-0.42],[-0.66,-0.78],[-0.08,-0.8],[0.2,-0.44],[0.16,0.36]],'#e4d9cf',PIC_FER.mi,1.1);K.trait([[-0.94,-0.16],[0.18,-0.16]],D.danger,0.13)
K.masse([[0.3,0.38],[0.3,-0.06],[0.52,-0.42],[0.86,-0.42],[1,-0.1],[0.98,0.38]],PIC_FER,1.1);K.plein([[0.5,-0.22],[0.84,-0.22],[0.86,0.12],[0.5,0.12]],D.danger)},// Brouilleuse : une parabole braquée, et l'onde brisée qu'elle envoie.
poudreuse(K){for(const[a,b,c]of[[[-0.5,0.4],[-0.76,0.3],[-0.92,0.94]],[[0.1,0.44],[0.4,0.3],[0.56,0.94]]])picPatte(K,a,b,c)
K.fade([[-0.66,0.5],[-0.6,0.1],[-0.2,-0.08],[0.2,0.08],[0.24,0.5],[-0.2,0.68]],'#8fa0b0','#2a343e',1.1);K.plein([[-0.42,0.18],[0.02,0.18],[0.02,0.46],[-0.42,0.46]],D.danger)
K.fade([[-0.42,-0.9],[0.02,-0.72],[0.24,-0.34],[0.2,0.06],[-0.14,0],[-0.44,-0.4]],'#f0dccb',PIC_FER.lo,0.6);K.lame([-0.06,-0.42],[0.36,-0.62],'#e8eff5',0.12,0.1)
K.trait([[0.44,-0.98],[0.62,-0.72],[0.48,-0.52],[0.72,-0.22]],'#ffffff',0.13);K.trait([[0.78,-0.94],[0.94,-0.68],[0.8,-0.48],[1,-0.18]],D.danger,0.13)},// Coupe-fil : une cisaille sur pattes, les lames d'abord.
coupefil(K){for(const[a,b,c]of[[[-0.56,0.2],[-0.9,0.2],[-0.96,0.88]],[[-0.3,0.26],[-0.26,0.44],[-0.36,0.88]]])picPatte(K,a,b,c)
K.masse([[-0.94,0.16],[-0.84,-0.3],[-0.42,-0.46],[-0.04,-0.2],[0,0.22],[-0.4,0.4]],PIC_FER);picBraise(K,-0.52,-0.04,0.16)
K.fade([[-0.12,0.1],[0,-0.32],[0.44,-0.82],[1,-0.94],[0.72,-0.44],[0.16,0.12]],'#ffffff','#6b5648',0.9);K.fade([[-0.12,-0.02],[0.2,-0.1],[0.7,0.2],[1,0.66],[0.48,0.64],[0.02,0.32]],'#e4d9cf','#4a372c',0.9);K.point(0.04,0.02,0.13,PIC_FER.no)},}// ---------- La porte d'entrée ----------
function picForme(g,cle,x,y,r,q){const n=PIC_CLE(cle),engin=PIC_TROUPES[n],o=q&&(q.color||q.c)?q:engin?PIC_ACIER:PIC_COMMUN// Autour de l'origine : un picto suit parfois une troupe, et ses dégradés se gardent d'une image à l'autre.
g.push();g.translate(x,y);g.scale(r)
const K=picCrayon(g,0,0,1,r>=PIC_GRAND,{g,k:1,t:0,fixe:true,taille:r})
if(engin)engin(K,K.T(o))
else if(PIC_OBJETS[n])PIC_OBJETS[n](K)
else if(PIC_CHOSES[n])PIC_CHOSES[n](K,o)
else if(PIC_MITES[n])PIC_MITES[n](K)
g.pop()}const picEst=(cle)=>{const n=PIC_CLE(cle).split('-').pop();return!!(PIC_TROUPES[PIC_CLE(n)]||PIC_OBJETS[n]||PIC_CHOSES[n])}
function pic(g,cle,x,y,r,q){const n=PIC_CLE(cle),forte=n.startsWith('forte-'),t=forte?PIC_CLE(n.slice(6)):n// Sans plaque derrière elle : à vingt-cinq pixels, elle mangeait la machine, et son filet passait pour un soulignement.
if(PIC_TROUPES[t]){picForme(g,t,x,y+(forte?r*0.26:0),r*(forte?0.74:0.98),forte?PIC_DOR:q);if(forte)picGalons(picCrayon(g,x,y,r),0,-0.72,0.44);return}// L'objet avant son fond (SPEC §48.1) : une lueur, jamais une pastille.
if(PIC_OBJETS[t]){if(r>=PIC_GRAND)g.light(x,y,r,D.violet,0.42);picForme(g,t,x,y,r*0.9,q);return}picForme(g,t,x,y,r*0.94,q)}// Qui bat qui : la flèche part de celle qui gagne et montre celle qu'elle bat. La proie se lit dans TROUPE, jamais recopiée ici.
function picTriangle(g,x,y,r,q){const K=picCrayon(g,x,y,r),C={ourson:[0,-0.6],souris:[0.58,0.58],herisson:[-0.58,0.58]}
for(const t in C)picForme(g,t,x+C[t][0]*r,y+C[t][1]*r,r*0.42,q)
for(const t in C){const a=C[t],b=C[TROUPE[t].proie],d=Math.hypot(b[0]-a[0],b[1]-a[1]),P=(u)=>[a[0]+(b[0]-a[0])*u/d,a[1]+(b[1]-a[1])*u/d]
picFleche(K,P(0.42),P(d-0.42),D.or,0.17)}}// Ce que l'objet change se voit sur la troupe, pas seulement dans une bulle. 84 pose à côté le picto de l'objet : ici, rien que
// l'effet, en trois formes au plus (dix-huit troupes peuvent en porter un).
// Pieds en (x, y), h de haut, l de demi-largeur, sens +1 ou -1 ; derriere : ce qui passe sous la troupe, à appeler avant elle.
function picPorte(c,x,y,h,l,sens,cle,derriere){// R suit la plus grande des deux mesures : réglé sur la seule hauteur, rien ne se voyait sur les Éclaireurs, trois fois plus larges que hauts.
const g=c.g,R=Math.max(h*0.5,l*0.72),L=l/R,B=h/2/R,s=sens<0?-1:1,bat=c.t*3%1
g.push();g.translate(x,y-h/2);g.scale(R)
const K=picCrayon(g,0,0,1,false)
if(derriere){// Sa jumelle est déjà là, en ombre violette, juste derrière.
if(cle==='double'){g.alpha(0.5);K.plein([[-L*0.9,B],[-L,0.2],[-L*0.5,-B*0.9],[L*0.5,-B*0.9],[L,0.2],[L*0.9,B]].map((p)=>[p[0]-s*L*0.55,p[1]-0.12]),D.violet);g.alpha(1)}// Le sillage : trois traits effilés vers l'arrière.
if(cle==='grelot')for(const v of[-0.5,0,0.5]){const u=-s*(L*0.8+(v?0:0.2));K.lame([u,v*B],[u-s*(0.9+bat*0.4),v*B],D.violet,0.2,0)}}else{// Une ceinture de plaques en plus.
if(cle==='manteau')for(const u of[-0.62,0,0.62])K.fade(picBloc(u*L-0.24*L,B*0.34,0.5*L,0.36),PIC_OBJ.cl,D.violet,1.2)// Les deux sangles qui le tiendront au pont.
if(cle==='elastique')for(const v of[-1,1]){K.trait([[v*L*0.75,-B-0.3],[v*L*0.5,B*0.1]],D.violet,0.17);K.plein(picBloc(v*L*0.75-0.2,-B-0.46,0.4,0.2),D.acierHi)}if(cle==='epingle')K.fade(picEclair(s*(L+0.1),0,0.62),'#fff3c4',D.ambre,1.1)// Le bouclier, devant.
if(cle==='de'){const u=s*(L+0.16);K.fade([[u-s*0.16,-B*0.9-0.2],[u+s*0.14,-B*0.6],[u+s*0.26,0.05],[u+s*0.14,B*0.7],[u-s*0.16,B],[u+s*0.02,0.05]],'#ffffff',D.violet,1.2)}}g.pop()}// ---------- 88 : les images de la préparation, de l'aide et des messages (CONTRAT §10, préfixe art) ----------
// Repère 320 × 180 pour mode: et tip:, 100 × 100 sinon ; la couverture est au module 89. Aucun mot : l'écran pose les libellés en vrai texte.
// Chaque image reprend les choses de la partie (82 à 87) : ce qu'on choisit est ce qu'on verra. Dessin pur, heure figée.
// SPEC §46.10 : un seul sujet par tuile, grand, sans fond, la tuile du SDK en est déjà un. Une dalle ne paraît que là où elle est le sujet : un
// tracé, un niveau. Une quantité répète sa chose ou se compte en cellules allumées. La clé sans valeur montre l'option, jamais une de ses valeurs.
// NOTE 2026-12-29 (D-615) : tissu, boutons, boules de laine et cernes noirs sont partis ; matière et lumière viennent de 79.
// Même rôle, même Skin, même couleur sur toutes les images, et dans tous les jeux (D-423, SPEC U13) : l'ordre et les couleurs sont ceux de la
// scène du SDK. « Toi » est Bobine, une IA serait Boulon. NOTE 2026-12-29 : Fusée tenait la place de Piaf, et Piaf la couleur d'une autre.
const ART_TOI=0,ART_RIVAL=1
const ART_GENS=[['bobine','#1dd7a8',0],['cepe','#e79fc7',1],['piaf','#007fff',2],['crapouille','#8ebc6c',9]].map((q,i)=>({id:i,skin:q[0],color:q[1],colorB:q[2]>5?'#0f7f86':null,c:q[2],name:'',level:0}))
const ART_T=1.3                            // l'instant figé
const ART_A={t:ART_T,motion:0,variant:'battle',opt:{},players:ART_GENS,w:320,h:180,side:()=>-1,realSeconds:(v)=>v*60}
const ART_TAU=Math.PI*2
const artQ=(id)=>desQui(ART_A,id)// k : échelle des choses ; u : taille d'un Skin ; l'éclairage vient de la phase, comme en partie. F : pas de terrain, sans quoi une pile descendait sous un bandeau absent. fixe : dans une image, une lumière ne coûte rien.
const artC=(g,k=1,u=17,phase=0)=>({...desContexte(g,artEtat([],[],{phase}),ART_A),k,u,t:ART_T,fixe:true,leger:false,F:null})// Dans une tuile, une lumière coupée net trahit le carré : chacune rapetisse juste assez pour mourir au bord. Il faut donc suivre où l'on dessine.
function artDoux(g){const pile=[],d={...g}
let m=[1,0,0,1,0,0]
const mul=(n)=>{const o=m;m=[o[0]*n[0]+o[2]*n[1],o[1]*n[0]+o[3]*n[1],o[0]*n[2]+o[2]*n[3],o[1]*n[2]+o[3]*n[3],o[0]*n[4]+o[2]*n[5]+o[4],o[1]*n[4]+o[3]*n[5]+o[5]]}
const tache=(nom)=>(x,y,r,col,k)=>{const X=m[0]*x+m[2]*y+m[4],Y=m[1]*x+m[3]*y+m[5],R=Math.min(r,(Math.min(X,100-X)+1)/Math.hypot(m[0],m[2]),(Math.min(Y,100-Y)+1)/Math.hypot(m[1],m[3]))
if(R>0)g[nom](x,y,R,col,k)}
d.push=()=>{pile.push(m);g.push()};d.pop=()=>{m=pile.pop();g.pop()}
d.translate=(x,y)=>{mul([1,0,0,1,x,y]);g.translate(x,y)};d.scale=(x,y=x)=>{mul([x,0,0,y,0,0]);g.scale(x,y)};d.rotate=(a)=>{mul([Math.cos(a),Math.sin(a),-Math.sin(a),Math.cos(a),0,0]);g.rotate(a)}
d.light=tache('light');d.shade=tache('shade')
return d}// Un état de partie juste assez rempli pour que les câbles se dessinent comme en jeu : pts [x, y, sorte, maître], fils [a, b, pont, cx, cy].
function artEtat(pts,fils,o={}){const l=(q)=>Math.max(1,Math.hypot(pts[q[0]][0]-pts[q[1]][0],pts[q[0]][1]-pts[q[1]][1])/8)
const F=fils.map((q)=>[q[0],q[1],l(q),q[2]?1:0,0,q[3]===undefined?(pts[q[0]][0]+pts[q[1]][0])/2:q[3],q[4]===undefined?(pts[q[0]][1]+pts[q[1]][1])/2:q[4]])
return{pas:1500,phase:0,fin0:4320,rythme:0,k:1,tours:false,ensemble:false,num:0,mi:[],coups:[],boites:[],fx:[],double:[],jour:[],pl:[],pt:null,av:null,res:{cle:'rosace',e:2,cap:2,pts:pts.map((p)=>[p[0],p[1],p[2],-1]),fils:F,suite:F.map((q,f)=>[f,-1,f,1]),fleche:pts.map(()=>[-1,-1,-1,-1])},pts:pts.map((p)=>({de:p[3],laine:p[2]?4:40,max:p[2]?8:50,petit:0,abri:0,calme:999,vise:'',vise2:'',t:0,ote:[],paquet:0})),ponts:F.map((q,f)=>({f,etat:0,t:0,par:-1})).filter((p)=>F[p.f][3]),tr:[],...o,}}function artFils(c,s){s.res.fils.forEach((q,f)=>desFil(c,s,ART_A,f))
for(const p of s.ponts){const q=s.res.fils[p.f];dchPont(c,{A:s.res.pts[q[0]],B:s.res.pts[q[1]],C:[q[5],q[6]]},{etat:p.etat,t:0.5})}}// ---------- Les pièces communes aux tuiles ----------
// Sur sa nacelle, comme dans la partie : c'est elle, à sa couleur, qui dit « un joueur ». (x, y) : le milieu du Skin. nuit : il reste dans l'ombre.
function artGens(g,id,x,y,u,o={}){const c=artC(g),q=ART_GENS[id],T=lumTeinte(c,q),w=u*0.52,b=y+u*0.42
lumOmbre(c,x,b+u*0.14,w,u*0.5,0.9);lumFlaque(c,x,b+u*0.14,u*0.85,T.c,0.55)
g.fade([[x-w,b],[x-w*0.62,b+u*0.17],[x+w*0.62,b+u*0.17],[x+w,b]],'#6a7986',D.nuit,1.4)
g.ellipse(x,b,w,w*0.38,T.c);g.ellipse(x,b-u*0.01,w*0.86,w*0.3,'#141c25')
g.skinAt(q.skin,q.c,x,y,u,{seed:1,t:ART_T,dir:0,...o})
g.shade(x+u*0.24,y+u*0.2,u*0.42,'#04070c',o.nuit||0.42)}// Une flèche pleine, claire en haut, dont l'ombre tombe du bon côté. La même dans toutes les images.
const ART_FLECHE=[[-1,-0.3],[0.08,-0.3],[0.08,-0.78],[1,0],[0.08,0.78],[0.08,0.3],[-1,0.3],[-0.72,0]]// l : la longueur du fût, en r.
function artFleche(g,x,y,ang,r,col,l=1){const P=(d)=>ART_FLECHE.map((p)=>[p[0]<0?p[0]*l:p[0],p[1]]).map((q)=>[x+d+(q[0]*Math.cos(ang)-q[1]*Math.sin(ang))*r,y+d*1.4+(q[0]*Math.sin(ang)+q[1]*Math.cos(ang))*r])
g.alpha(0.3);g.poly(P(r*0.16),'#000000');g.alpha(1);g.fade(P(0),desMix(col,'#ffffff',0.25),desMix(col,D.nuit,0.25),1.2)}// Une cellule de charge, vue de face. Pleine, elle éclaire ; vide, un logement noir. L'unité de tout ce qui se compte dans ces images.
function artCellule(c,x,y,w,h,col){const g=c.g,a=x-w/2,b=y-h/2,r=Math.min(w,h)*0.16
g.fadeRect(a-0.9,b-0.9,w+1.8,h+1.8,D.gaine3,D.gaine2,1.2,r+0.7)
if(!col){g.fadeRect(a,b,w,h,'#05070a','#141c25',1.4,r);return}const T=lumTeinte(c,col)
g.fadeRect(a,b,w,h,T.lu,T.mi,1.4,r);g.rect(a+w*0.12,b+h*0.12,w*0.76,Math.max(0.6,h*0.11),T.coeur,0.3)
lumLueur(c,x,y,Math.max(w,h)*0.85,T.lu,0.38)}// Un cadran de n cellules, dont les `lit` premières brûlent, dans le sens de l'horloge depuis le haut. r : le milieu de l'anneau ; e : son épaisseur.
function artCadran(c,x,y,r,e,n,lit,col,jour=0.05){const g=c.g,P=(a,d)=>[x+Math.cos(a)*d,y+Math.sin(a)*d],T=lumTeinte(c,col)
g.poly(autour(48).map((i)=>P(i/48*ART_TAU,r+e*0.5+2.2)),D.gaine2);g.poly(autour(48).map((i)=>P(i/48*ART_TAU,r+e*0.5+1.4)),D.gaine)
for(let i=0;i<n;i++){const a=-Math.PI/2+i/n*ART_TAU+jour,b=a+ART_TAU/n-jour*2,m=Math.max(2,Math.round(24/n))
const l=autour(m+1).map((j)=>P(a+(b-a)*j/m,r+e/2)).concat(autour(m+1).map((j)=>P(b-(b-a)*j/m,r-e/2)))
if(i<lit){g.fade(l,T.lu,T.c,1.2);const z=P((a+b)/2,r);lumLueur(c,z[0],z[1],e*1.05,T.lu,0.45)}else g.fade(l,'#2b3742','#1a232c',1.2)}}// n copies au plus large, rangées pour se compter d'un regard : f(x, y, rayon). Les places du picto commun (g.picto, count).
function artRepete(n,f){if(n===5){for(const[u,v]of[[18,18],[82,18],[50,50],[18,82],[82,82]])f(u,v,18);return}const R={1:[1],2:[2],3:[2,1],4:[2,2],6:[3,3],7:[3,1,3]}[n],p=49/R[0]
R.forEach((m,j)=>{for(let i=0;i<m;i++)f(50+(i-(m-1)/2)*2*p,50+(j-(R.length-1)/2)*2*p,p)})}// Ce qui n'est pas là : la chose reste montrée, éteinte par une ombre, et une barre la raye.
function artBarre(g,x,y,r){g.shade(x,y,r*1.1,D.nuit,0.75)
g.line(x-r,y+r*0.8,x+r,y-r*0.8,D.danger,7);g.line(x-r-0.6,y+r*0.8-1.8,x+r-0.6,y-r*0.8-1.8,'#ff9a80',1.6)}// Un pan de dalle à coins coupés : le lieu, quand c'est lui qu'on choisit. L : l'éclairage (DES_LUM, DES_CHAP). Rend son terrain.
function artDalle(g,L,x=2,y=2,w=96,h=94,coin=13){const P=(r)=>{const k=coin-r*0.42;return[[x+r+k,y+r],[x+w-r-k,y+r],[x+w-r,y+r+k],[x+w-r,y+h-r-k],[x+w-r-k,y+h-r],[x+r+k,y+h-r],[x+r,y+h-r-k],[x+r,y+r+k]]},B=P(0)
g.poly([B[7],B[2],...[B[2],B[3],B[4],B[5],B[6]].map((p)=>[p[0],p[1]+2.4])],D.vide)
g.fade(B,desMix(L.haut,D.acierHi,0.34),desMix(L.bas,D.acier,0.2),1.2);g.path([B[6],B[7],B[0],B[1]],D.gaine3,0.6)
g.fade(P(3),L.haut,L.bas,1.15)
return{x,y,w,h,cx:x+w/2,cy:y+h/2}}// Le projecteur d'en haut à gauche, et le coin qu'il n'atteint pas : à poser sur la dalle, avant les choses.
function artSpot(g,L,F){g.light(F.x+F.w*0.34,F.y+F.h*0.3,F.w*0.36,L.spot,L.sk*0.8);g.shade(F.x+F.w*0.74,F.y+F.h*0.76,F.w*0.26,'#000000',L.bord)}// ---------- Étape Terrain ----------
// Un bout de câble de plan, vu de haut : éteint, ou allumé à la couleur de T. w : sa largeur.
function artCable(c,p,w,T){const g=c.g// Son flanc sombre ne paraît que du côté opposé au projecteur : des deux côtés, il cernait le câble.
g.path(p.map((q)=>[q[0]+w*0.08,q[1]+w*0.2]),T?T.lo:'#222b34',w*0.9);g.path(p,T?T.c:'#5a6876',w*0.8);g.path(p.map((q)=>[q[0]-w*0.1,q[1]-w*0.2]),T?T.coeur:'#9aaab8',w*0.18)}// Une base vue de haut, réduite à sa lumière. libre : personne ne l'a encore.
function artBaseHaut(c,x,y,r,T){const g=c.g
g.shade(x+r*0.3,y+r*0.45,r*1.5,'#000000',0.7);if(T)lumLueur(c,x,y,r*2,T.lu,0.5)
g.fade(lumOct(x,y,r,r),'#8494a3','#1a222b',1.1);g.poly(lumOct(x,y,r*0.78,r*0.78),D.encre);g.path(lumOct(x,y,r*0.78,r*0.78),T?T.c:D.acier,r*0.17,true)
if(T){g.circle(x,y,r*0.46,T.c);g.circle(x,y,r*0.26,T.coeur)}else g.circle(x,y,r*0.24,D.acier)}// Le vrai tracé à quatre, par resTrace, serré pour tenir dans un carré : les bases, les câbles, les ponts, les sens uniques.
function artReseau(g,cle,n=4,libres=false,z=1){const r=resTrace(cle,n),X=(x)=>50+(x-160)*0.262*z,Y=(y)=>49+(y-98)*0.55*z,c=artC(g,1),k=Math.sqrt(z),L=DES_LUM[0],F0=artDalle(g,L)
artSpot(g,L,F0)
if(libres)r.pts.forEach((p,i)=>{if(i<n){p[2]=i%2;p[3]=i%2?-1:i/2}})
const P=r.pts.map((p)=>[X(p[0]),Y(p[1]),p[2],p[3]]),T=(i)=>lumTeinte(c,ART_GENS[P[i][3]%4])// Chaque base allume le câble qui part de chez elle : on voit d'où l'on vient avant de voir où l'on va.
const LI=r.fils.map((q)=>({F:desLienDe([P[q[0]][0],P[q[0]][1]],[P[q[1]][0],P[q[1]][1]],[X(q[5]),Y(q[6])],q[2]),q}))
for(const{F}of LI)artCable(c,desTige(F,0,1,10),5.6*k)
for(const{F,q}of LI)for(const[i,a,b]of[[q[0],0,0.3],[q[1],1,0.7]])if(!P[i][2])artCable(c,desTige(F,a,b,5),5.6*k,T(i))// Un pont : le câble s'interrompt, une lame de cuivre enjambe le vide.
for(const{F,q}of LI)if(q[3]){g.path(desTige(F,0.36,0.64,3),desMix(L.haut,L.bas,0.5),7*k);g.path(desTige(F,0.41,0.59,3),D.cuivre,5.4*k);g.path(desTige(F,0.41,0.59,3),D.cuivreHi,2.4*k)}for(const{F,q}of LI)if(q[4]){const m=desSur(F,0.5);artFleche(g,m[0],m[1],Math.atan2(m[3],m[2]),6.4,D.ambre)}for(const p of P){if(p[2]===2){g.shade(p[0]+2,p[1]+3,13*k,'#000000',0.7);g.fade(lumOct(p[0],p[1],9*k,9*k),'#8494a3','#1a222b',1.1);g.fade(lumOct(p[0],p[1],5.6*k,5.6*k),D.violet,D.violetLo,1.2);lumLueur(c,p[0],p[1],13*k,D.violet,0.5)}else if(p[2]){g.fade(lumOct(p[0],p[1],5.6*k,5.6*k),'#9fb0bf','#28323c',1.1);g.poly(lumOct(p[0],p[1],3.2*k,3.2*k),D.encre)}}P.forEach((p,i)=>{if(!p[2])artBaseHaut(c,p[0],p[1],9.6*k,p[3]<0?null:T(i))})// Le Manège a le contour de la Rosace : ce qui le distingue, c'est qu'il tourne, et la tuile le dit par deux flèches rondes.
if(cle==='manege')for(const d of[0,Math.PI]){const A=(w,l)=>[50+Math.cos(d+w)*l*1.1,49+Math.sin(d+w)*l],arc=autour(9).map((i)=>A(-1.2+i*0.21,20)),e=arc[8]
g.path(arc,D.ambre,3.8);artFleche(g,e[0],e[1],d+0.48+Math.PI/2,9.5,D.ambre)}}// L'option elle-même : un câble, d'une base à l'autre, et un nœud à prendre en chemin. Le même plan que ses valeurs, vu de tout près.
function artChemin(g){const c=artC(g),F=desLienDe([20,79],[50,50],[24,48],10),G=desLienDe([50,50],[80,21],[76,52],10)
artCable(c,desTige(F,0,1,8),11);artCable(c,desTige(G,0,1,8),11);artCable(c,desTige(F,0,0.62,6),11,lumTeinte(c,artQ(ART_TOI)));artCable(c,desTige(G,1,0.38,6),11,lumTeinte(c,artQ(ART_RIVAL)))
g.shade(53,54,18,'#000000',0.7);g.fade(lumOct(50,50,14,14),'#9fb0bf','#28323c',1.1);g.poly(lumOct(50,50,9.4,9.4),D.encre);g.path([[45,50],[55,50],[50,50],[50,45],[50,55]],D.acierHi,2.6)
artBaseHaut(c,20,79,18,lumTeinte(c,artQ(ART_TOI)));artBaseHaut(c,80,21,18,lumTeinte(c,artQ(ART_RIVAL)))}// L'option « Taille » elle-même : une dalle et quatre flèches qui en poussent les coins. Une de ses valeurs semblait déjà réglée (D-310).
function artEtend(g){const c=artC(g),F=artDalle(g,DES_LUM[0],25,26,50,46,11)
artSpot(g,DES_LUM[0],F);g.fade(lumOct(50,49,8,8),'#8494a3','#1a222b',1.1);g.poly(lumOct(50,49,4.6,4.6),D.ambre);lumLueur(c,50,49,15,D.ambre,0.5)
for(const u of[-1,1])for(const v of[-1,1])artFleche(g,50+u*34,49+v*34,Math.atan2(v,u),14.5,D.ambre)}// Un pont, d'un bord à l'autre du carré de demi-côté r. etat : ceux de dchPont.
function artPont(g,x,y,r,etat=0){const s=artEtat([[x-r,y+r*0.12,1,-1],[x+r,y+r*0.12,1,-1]],[[0,1,1]])
s.ponts[0].etat=etat;artFils({...artC(g),k:r/11.5},s)}// Combien de câbles se coupent : le pont barré, un pont, deux, quatre. L'option elle-même : la pince au-dessus d'un pont.
function artPonts(g,v){if(!v){artPont(g,50,82,42,1);dchCiseaux(artC(g,1.7),50,28,Math.PI/2,0.5);return}artRepete({aucun:1,milieu:1,ailleurs:2,partout:4}[v],(x,y,r)=>artPont(g,x,y+r*0.24,r*0.96))
if(v==='aucun')artBarre(g,50,52,40)}// Un nœud plus ou moins dur à prendre : autant de cellules que de coups à lui donner, de 2 à 8. L'option elle-même : le nœud seul.
function artNoeuds(g,v){const c=artC(g),n=v?NOEUDS[v]:0,deux=n>4,l=deux?n/2:n
dchNoeud({...c,k:!n?4.1:deux?2.8:3.3},50,!n?63:deux?43:51,artQ(PERSONNE))
for(let j=0;j<n;j++)artCellule(c,50+(j%l-(l-1)/2)*23,(deux?75:88)+Math.floor(j/l)*15,19,10.4,D.ecru)}// Un niveau : le sol de son chapitre (80), ce qui y rampe de neuf, et six voyants dont le sixième annonce le boss.
// Deux machines au plus, la nouvelle d'abord : à quatre, chacune n'était qu'une tache brune sur la petite tuile. Les voyants disent le reste.
const ART_NIVEAUX=['G','GG','GG','NG','CG','goulue','FG','FC','SG','SF','OG','bobineuse','OF','DG','DO','SF','XG','cocon','XS','OX','XD','FX','DO','reine']
const artMonstre=(e,o={})=>({sens:1,part:1,etat:'',leve:0,...o})// Encombrement de chaque machine à l'échelle 1 : largeur, hauteur, et où est son milieu par rapport à ses pieds. Mesuré sur 84 et 86 par
// outils/test-art.js, qui le redit si l'une change : une Volante vole haut, une Carapace s'étire, chacune doit pourtant remplir sa place.
const ART_BOITE={G:[28.1,16,1,-7.5],N:[30.7,15.8,-0.1,-15.3],C:[22.9,23.2,1,-11],F:[31.6,17.1,1.7,-7.8],S:[28,21.6,3.2,-10.8],O:[27.3,16.2,-1.9,-7.7],D:[25.2,20.5,-0.4,-9.7],X:[29.5,19.2,2.6,-9.1],goulue:[39.7,26.2,-6.8,-6.8],bobineuse:[45.6,52.2,0.8,-11.4],cocon:[38.5,38.5,2.7,-5.2],reine:[59,32.9,0,-15.5],ourson:[27,20,1.7,-9.3],herisson:[31.2,18.3,0.5,-8.4],souris:[31,14.5,-0.3,-5.7],belier:[32.4,12.5,3.2,-5.5],ver:[24.9,18,1.2,-8.3],}// Une machine au milieu de (x, y), aussi grande que w × h le permet.
function artBete(c,e,x,y,w,h,sens=1,q=artQ(ART_TOI)){const b=ART_BOITE[e],k=Math.min(w/b[0],h/b[1]),X=x-b[2]*k*sens,Y=y-b[3]*k,z={...c,k}
if(TROUPE[e])dgeTroupe(z,X,Y,q,e,{sens,tetes:TROUPE[e].tetes,part:1})
else if(MITES[e].boss)dmiBoss(z,X,Y,e,artMonstre(e,{sens}))
else dmiMite(z,X,Y,e,artMonstre(e,{sens}))}// Où elles se tiennent au-dessus des voyants : la nouvelle devant, en grand.
const ART_RANGS=[[],[[50,45,82,60]],[[59,54,66,46],[31,24,46,29]]]// L'option elle-même : le poste en coupe, ses quatre étages l'un sous l'autre, du projecteur de la cour au rouge de la fosse.
function artEtages(g){const c=artC(g)
g.light(50,84,15,D.danger,0.8)
for(let i=3;i>=0;i--){const L=DES_CHAP[i],y=15+i*22.6,p=lumOct(50,y,46,11)
g.shade(52,y+9,36,'#000000',0.7);lumSocle(c,50,y,46,11,6,'',desMix(L.haut,D.acierHi,0.5-i*0.1),desMix(L.bas,D.acier,0.2))
g.path([p[3],p[2],p[1],p[0]].map((q)=>[q[0],q[1]+3.6]),i===3?D.danger:D.ambre,1.3)}g.light(42,14,13,'#cfe4ff',0.6);artFleche(g,50,26,Math.PI/2,17,D.ambre)}function artNiveau(g,n){if(!n){artEtages(g);return}const ch=Math.floor((n-1)/6),i=(n-1)%6,q=ART_NIVEAUX[n-1],L=DES_CHAP[ch],c={...artC(g),L},F=artDalle(g,L)
desLieu(c,{...F,x:5,w:90,y:6,h:74,cx:50,cy:43},ch);artSpot(g,L,F)// La rouille se perdait sur la dalle : un projecteur froid derrière elles, et chaque silhouette se découpe dessus.
g.push();g.translate(50,44);g.scale(1,0.8);g.light(0,0,43,'#8fb0cf',0.75);g.light(4,4,28,'#c8dcf0',0.45);g.pop()
if(i===5){g.light(50,62,24,D.danger,0.4);artBete(c,q,50,44,90,70)}else q.split('').map((e,j)=>[e,ART_RANGS[q.length][j]]).reverse().forEach((z)=>artBete(c,z[0],...z[1]))// Le niveau choisi est le plus grand ; ceux d'avant restent allumés, ceux d'après sont éteints.
for(let k=0;k<6;k++)artCellule(c,17.5+k*13,87,k===i?11:8,k===i?8.4:4.4,k===i?(k===5?D.danger:D.ambre):k<i?'#a8772a':'')}// ---------- Étape Règles : la partie ----------
// Une pile entière, haute de h, au milieu de (x, y) : à l'échelle 1, elle va de 26,5 au-dessus de son point à 15,3 dessous (82).
function artPile(c,q,x,y,h,part=1){const k=h/41.8;dchPelote({...c,k},x,y+5.6*k,q,{part,max:50})}// Quand vient la surcharge : le cadran brûle d'un, deux ou trois quarts, et au milieu la pile qui se videra. L'option elle-même : la pile qui cède.
function artFin(g,v){const c=artC(g),q=artQ(ART_RIVAL)
if(!v){picForme(g,'fond1',51,51,43,q);return}artCadran(c,50,50,41,11,12,{tot:3,normale:6,tard:9}[v],D.ambre)
g.shade(50,52,33,'#000000',0.5);artPile(c,q,50,50,64,0.8)}// Des boîtes comptées, chacune avec l'objet qu'elle porte ; l'option elle-même : la boîte, sans rien dessus.
const ART_BOITES=['grelot','manteau','epingle','double','elastique','de']
function artBoites(g,v){if(!v){picForme(g,'boite',50,50,46);return}const n={aucune:1,rares:1,normal:3,foison:6}[v]
let i=0
artRepete(n,(x,y,r)=>dchBoite({...artC(g),k:r/12.4},x,y+r*0.62,{obj:ART_BOITES[i++],coups:0}))
if(v==='aucune')artBarre(g,50,52,40)}// Quels objets : l'option montre trois d'entre eux, chaque case le sien, celui qu'on verra sur la boîte et dans la fiche.
function artSortes(g,v){if(v){pic(g,v,50,50,47);return}const l=['manteau','grelot','epingle']
let i=0
artRepete(3,(x,y,r)=>pic(g,l[i++],x,y,r))}// Une case par troupe, la vraie machine aussi grande que possible ; l'option elle-même : trois d'entre elles, prêtes à partir.
function artTroupes(g,v){const c=artC(g)
if(v){artBete(c,v==='souriceau'?'souris':v,50,51,92,78);return}artBete(c,'herisson',33,22,60,36);artBete(c,'belier',66,52,62,34);artBete(c,'ourson',32,78,56,40)}// Quatre charges quittent la base du rival : celles qui me reviennent s'allument à ma couleur, les autres sont perdues pour tous.
function artVol(g,v){const c=artC(g),n=v?4*VOL[v]:0,R=lumTeinte(c,artQ(ART_RIVAL)),M=lumTeinte(c,artQ(ART_TOI))
if(!v){lumArc(c,66,30,32,68,M.lu,5,3.4,2.4)
artPile(c,artQ(ART_RIVAL),76,30,57,0.45);artPile(c,artQ(ART_TOI),24,68,62);artFleche(g,53,46,2.36,13,M.lu)
return}for(let i=0;i<4;i++){const x=14.5+i*23.7,on=i<n;g.blade(50+(i-1.5)*9,40,x,66,on?M.lu:R.lo,5,2.4);if(on)g.blade(50+(i-1.5)*9,42,x,66,M.coeur,1.6,0.6)}artPile(c,artQ(ART_RIVAL),50,32.5,63,0.5)
for(let i=0;i<4;i++)artCellule(c,14.5+i*23.7,81,18.4,27,i<n?ART_GENS[ART_TOI].color:'')}// Un chronomètre d'atelier : sept cellules au plus, chacune vaut quatre secondes. L'option elle-même tourne, sans rien d'allumé.
function artChrono(g,v){const c=artC(g),n=v?Math.round(v/4):0,a=-Math.PI/2+(n||0.9)/7*ART_TAU,x=50,y=56
g.fadeRect(43,1.5,14,8,D.acierHi,D.acierLo,1.2,1);g.fadeRect(46.5,9,7,6,'#7d8c9a','#1a222b',0.1)
g.push();g.translate(x,y);g.rotate(0.72);g.fadeRect(-5,-49.5,10,7,D.acierHi,D.acierLo,1.2,1);g.pop()
g.fade(lumOct(x,y,44.5,44.5),'#a3b3c1','#1d252e',1.1);g.path([4,5,6].map((i)=>lumOct(x,y,44.2,44.2)[i]),D.lisere,0.7)
artCadran(c,x,y,31,12,7,n,D.ambre,0.06)
g.fade(lumOct(x,y,22,22),'#22303c',D.encre,1.2)
g.blade(x-Math.cos(a)*6,y-Math.sin(a)*6,x+Math.cos(a)*21,y+Math.sin(a)*21,D.ecru,5,1.4);g.circle(x,y,4.4,D.acierHi);g.circle(x,y,1.8,D.encre)}// Les vraies Mites, de plus en plus nombreuses (D-485) : une, deux, quatre, puis la Reine. L'option elle-même : leur famille.
const ART_FOULE={tranquille:['G'],vive:['G','C'],rude:['G','C','N','O']}
function artDifficulte(g,v){if(!v){pic(g,'mite',50,50,47);return}if(v==='terrible'){artBete(artC(g),'reine',50,51,95,88);return}let i=0
artRepete(ART_FOULE[v].length,(x,y,r)=>artBete(artC(g),ART_FOULE[v][i++],x,y,r*1.86,r*1.7))}// ---------- Étape Règles : perdre ----------
// Ce que laisse une pile perdue : la mini-pile, et autant de charge que de cellules dessous, 4, 8 ou 16.
function artReste(g,v){const c=artC(g),q=artQ(ART_RIVAL)
if(!v){dchPelote({...c,k:3.8},50,60,q,{part:1,max:12,petit:1});return}const n=RESTE[v],l=Math.min(8,n),deux=n>8,w=n>4?9:16
dchPelote({...c,k:deux?2.6:3},50,deux?40:46,q,{part:1,max:12,petit:1})
for(let i=0;i<n;i++)artCellule(c,50+(i%8-(l-1)/2)*(w+3),(deux?76:88)+Math.floor(i/8)*15,w,11,q.color)}// Le retour : une nacelle vide, éteinte, et la colonne de lumière qui la ramène, pleine d'un, deux ou trois tiers, comme le cadran. Personne dessus :
// qui revient n'est pas encore là, et un Skin triste au milieu d'un cadran faisait image d'enfant. L'option elle-même : la nacelle attendue, sans heure.
function artRetour(g,v){const n={court:1,moyen:2,long:3}[v]||0,c=artC(g),T=lumTeinte(c,artQ(ART_TOI)),y0=64,y1=y0-n*14.6
artCadran(c,50,50,41,11,n?9:12,n*3,D.ambre,n?0.06:0.12)
lumSocle(c,50,66,24,9,4.8,n===3?T.lu:T.mi,'#7d8c9a','#28323c')// Le logement de la colonne : deux rails d'acier, trois crans ; elle monte entre eux.
if(n){g.fade([[37,y0],[63,y0],[63,20],[37,20]],'#0e151c','#1d2832',1.57)
g.fade([[38.6,y0],[61.4,y0],[61.4,y1],[38.6,y1]],T.c,T.mi,1.57);g.fade([[45.6,y0],[54.4,y0],[54.4,y1],[45.6,y1]],T.coeur,T.c,1.57)
lumLueur(c,50,(y0+y1)/2,14+n*6,T.lu,0.5);lumLueur(c,50,y1,13,T.coeur,0.6)
for(const x of[35,62])g.fadeRect(x,19,3,y0-17,'#c4d1dc','#51606e',1.5)
for(let i=1;i<3;i++)g.rect(38,y0-i*14.6-0.8,24,1.6,'#51606e')
return}lumLueur(c,50,44,26,T.lu,0.5);for(const y of[25,40])g.fade([[37,y-5],[50,y+4],[63,y-5],[63,y+4],[50,y+13],[37,y+4]],T.hi,T.mi,1.2)}// ---------- Étape Stats ----------
// La pile et l'énergie se répètent, une fois par cran ou par point ; seules, elles sont l'image de la statistique, sur les cartes et les fiches.
function artPelote(g,v){artRepete(v||1,(x,y,r)=>artPile(artC(g),v?artQ(ART_TOI):artQ(EQUIPE),x,y,r*1.96))}function artEnergie(g,v){artRepete(v?ENERGIE.depart[v]:1,(x,y,r)=>picForme(g,'energie',x,y,r*0.96))}// NOTE 2026-12-28 (S111, S112, SPEC §46.8) : Vitesse et Mouvements sont une seule statistique, donc une seule image. Cinq dalles sur le câble, une
// allumée par cran : toujours cinq, pour que deux tuiles se comparent d'un regard. NOTE 2026-12-29 (D-615) : pleines et vert vif, elles faisaient
// bonbons ; le vert n'est plus que ce qui brûle. L'option elle-même : une dalle qu'on franchit.
function artVitesse(g,v){const c=artC(g),V=desMix(D.sauge,D.acier,0.12)
g.fadeRect(0,44,100,12,'#7d8c9a','#1d252e',1.57);g.rect(0,45.4,100,1.2,'#b4c3d0')
const une=(x,w,h,on)=>{const a=x-w/2,b=50-h/2,k=w*0.2,e=Math.min(w*0.62,h*0.3),t=e*0.62,u=x-(e*0.5+t)/2
if(on)lumLueur(c,x,50,h*0.5,V,0.4)
g.fade([[a+k,b],[a+w-k,b],[a+w,b+k],[a+w,b+h-k],[a+w-k,b+h],[a+k,b+h],[a,b+h-k],[a,b+k]],'#6b7a88','#28323c',1.2);g.line(a+k,b+0.6,a+w-k,b+0.6,D.acierHi,1)
g.fade([[u,50-e],[u+t,50-e],[u+t+e*0.5,50],[u+t,50+e],[u,50+e],[u+e*0.5,50]],on?'#d2ffe6':'#1b232c',on?V:'#141b22',1.2)
g.rect(a+k,b+h-4.6,w-k*2,2.4,on?V:'#1b232c')}
if(!v){une(15,24,46,true);une(85,24,46,false);une(50,42,72,true);return}for(let i=0;i<5;i++)une(11+i*19.5,17.4,54,i<v)}// ---------- Objets, troupes, sources d'or ----------
const ART_NOM={grignote:'G',nuee:'N',croque:'C',fourreau:'F',cracheuse:'S',pondeuse:'O',poudreuse:'D',coupefil:'X',goulue:'goulue',bobineuse:'bobineuse',cocon:'cocon',reine:'reine'}// Troupes, objets et choses : les pictos du 87, seuls à les dessiner. Ici ne restent que les Mites, reprises telles qu'elles marchent (86).
// « souriceau » est le nom montré de la troupe `souris` : le contrôle du SDK (G9) lit « souris » comme une touche.
function artItem(g,id){if(id==='piece'){g.push();g.translate(50,50);g.scale(46);picPiece(picCrayon(g,0,0,1,true),-0.02,-0.03,1.1);g.pop();return}if(id==='triangle'){picTriangle(g,50,50,49);return}if(picEst(id)){pic(g,id,id==='sauvee'?46:50,id==='essai'?53:50,46);return}const e=ART_NOM[id]
if(e)artBete(artC(g),e,50,51,93,84)}// ---------- Les grandes images : 320 × 180 ----------
const artPas=(c,id,g,x,y,k,sens,o={})=>dgeTroupe({...c,k},x,y,artQ(id),g,{sens,tetes:TROUPE[g].tetes,part:1,...o})// La scène déborde du cadre : on y est, on ne regarde pas une carte posée sur une table.
function artScene(g,k){const c={...artC(g,k,30,1),F:{x:-34,y:-24,w:388,h:226,cx:160,cy:92}}
desTambour(c);return c}// Les coins retombent dans la nuit : l'œil reste au milieu.
const artNuit=(g)=>{for(const[x,y,r,k]of[[318,178,90,0.6],[2,178,74,0.5],[316,4,64,0.5]])g.shade(x,y,r,'#000000',k)}// Couverture et images des trois modes : module 89.
// Les deux astuces (S3 : deux au plus) : couper au bon moment ; répondre à qui arrive avec la troupe qui la bat.
function artAstuce(g,n){if(n===0){const c=artScene(g,3.4),s=artEtat([[-26,108,1,1],[346,108,1,0]],[[0,1,1,160,118]])
s.ponts[0].etat=2
artFils(c,s)
artPas(c,1,'herisson',42,108,3.2,1);artPas(c,1,'ourson',158,118,3,1,{tombe:0.4})
dchCiseaux({...c,k:2.8},214,56,2.75,0.42)// De dos : on voit ce qu'il voit, et l'image ne sourit pas.
artGens(g,0,268,80,34,{dir:3});artNuit(g)
return}// Le cercle des trois, en grand : c'est la règle qu'on cherche en pleine partie. Chaque flèche va de celle qui gagne à celle qu'elle bat.
const c=artScene(g,2),q=artQ(ART_TOI),C={ourson:[160,46],souris:[262,134],herisson:[58,134]}
for(const m in C){const a=C[m],b=C[TROUPE[m].proie],d=Math.hypot(b[0]-a[0],b[1]-a[1]),w=Math.atan2(b[1]-a[1],b[0]-a[0]),P=(u)=>[a[0]+(b[0]-a[0])*u/d,a[1]+(b[1]-a[1])*u/d],plat=Math.abs(b[1]-a[1])<9,l=plat?56:50,A=P(l),Z=P(d-l-12)
artFleche(g,Z[0],Z[1],w,15,D.ambre,Math.hypot(Z[0]-A[0],Z[1]-A[1])/15)}for(const m in C)artBete(c,m,C[m][0],C[m][1],88,60,1,q)}// ---------- La porte d'entrée : art.draw ----------
// Une option sans valeur se montre elle-même : v et n y sont vides. Une clé inconnue ne dessine rien : le contrôle du SDK la refuse (Q8), on le sait donc.
function artDessine(g,key,a){const p=key.split(':'),z=p[0]==='opt'||p[0]==='item'||p[0]==='signe'?artDoux(g):g,q=(p[1]||'').split('='),v=q[1],n=v===undefined?undefined:+v
if(p[0]==='opt'){const F={reseau:()=>(v?artReseau(z,v):artChemin(z)),taille:()=>(v?artReseau(z,'rosace',v==='grand'?4:2,v==='grand',v==='petit'?0.62:1):artEtend(z)),ponts:()=>artPonts(z,v),noeuds:()=>artNoeuds(z,v),niveau:()=>artNiveau(z,n),fin:()=>artFin(z,v),objets:()=>artBoites(z,v),troupes:()=>artTroupes(z,v),sortes:()=>artSortes(z,v),vol:()=>artVol(z,v),chrono:()=>artChrono(z,n),difficulte:()=>artDifficulte(z,v),reste:()=>artReste(z,v),attente:()=>artRetour(z,v),pelote:()=>artPelote(z,n),energie:()=>artEnergie(z,n),vitesse:()=>artVitesse(z,n),mouvements:()=>artVitesse(z,n)}
if(F[q[0]])F[q[0]]()}const M={battle:arcBattle,tours:arcTours,aventure:arcAventure}
if(p[0]==='mode'&&M[p[1]])M[p[1]](g)
if(p[0]==='cover')arcCouverture(g,a)
if(p[0]==='tip')artAstuce(g,+p[1])
if(p[0]==='item'||p[0]==='signe')artItem(z,q[0])}// ---------- 89 : la couverture et les trois modes (préfixe arc) ----------
// artDessine (88) appelle arcCouverture pour la clé 'cover', arcBattle, arcTours et arcAventure pour les modes. L'heure est figée et rien n'est tiré : la fabrique compare deux rendus (Q6).
//
// NOTE 2026-12-29 (D-615) : trois compositions essayées, regardées en 1280, 240 et 120 px de large. La coupe d'un câble en gros plan montrait
// une pince de caisse à outils ; le nœud de câbles, seul, ne disait pas qu'on joue. Gardée : un Foreur énorme de face, un petit Blindé
// devant, nos câbles entre les deux. Un rond clair sur fond noir se reconnaît encore grand comme un timbre, et l'image dit l'enjeu sans mot.
// Aucun Skin : ce qu'on vend ici est une salle de machines la nuit, pas une galerie de personnages (DECISIONS).
//
// Cadrage (D-402, Q10, §53.2) : à l'accueil du groupe, le tiers du haut passe derrière le bandeau, la gauche s'estompe et les coins du bas sont
// coupés. En haut, de la charpente et une rampe de phares ; titre à gauche dès 60, sujet à droite, notre machine au milieu.
const ARC_TAU=Math.PI*2
const ARC_FOYER=[241,143]                                          // où le trépan mord les câbles : toute la lumière chaude vient de là
const arcC=(g,k=1)=>({g,L:{sx:1.2,sy:1.6},t:1.3,k,u:17*k,fixe:true})// ---------- Les câbles, vus de près : un ruban de largeur variable, pour qu'ils viennent vers nous ----------
// Courbe qui passe par chaque point (Catmull-Rom), n pas par tronçon. Un point : x, y, largeur.
function arcCourbe(p,n=7){const o=[],P=(i)=>p[borne(i,0,p.length-1)]
for(let i=0;i<p.length-1;i++)for(let j=0;j<n;j++){const t=j/n,a=P(i-1),b=P(i),c=P(i+1),d=P(i+2)
o.push(b.map((z,m)=>0.5*(2*z+(c[m]-a[m])*t+(2*a[m]-5*z+4*c[m]-d[m])*t*t+(3*z-a[m]-3*c[m]+d[m])*t*t*t)))}o.push(p[p.length-1])
return o}// Une bande du ruban. e : sa demi-largeur, d : son décalage vers le projecteur, en parts de la demi-largeur du câble.
// Le décalage suit la normale autant qu'elle regarde le projecteur : dans une boucle, le reflet glisse d'un bord à l'autre sans jamais sauter.
function arcBande(p,e,d=0){const h=[],b=[]
p.forEach((q,i)=>{const a=p[Math.max(0,i-1)],c=p[Math.min(p.length-1,i+1)],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1
const x=(c[1]-a[1])/l,y=-(c[0]-a[0])/l,w=q[2]/2,v=d*(-0.35*x-0.94*y)
h.push([q[0]+x*w*(v+e),q[1]+y*w*(v+e)]);b.push([q[0]+x*w*(v-e),q[1]+y*w*(v-e)])})
return h.concat(b.reverse())}const arcPar=(p,f)=>{for(let i=0;i<p.length-1;i+=27)f(p.slice(i,i+29))}// Gaine d'acier sombre, une saignée où court la couleur de son maître, des colliers tous les `pas` diamètres.
function arcCable(g,p,T,pas=1.5,vif=1){const L=(e,d,col)=>arcPar(p,(q)=>g.poly(arcBande(q,e,d),col)),G=(k,a)=>desMix(a,T.c,k)
g.alpha(0.6);arcPar(p,(q)=>g.poly(arcBande(q.map((v)=>[v[0]+v[2]*0.14,v[1]+v[2]*0.22,v[2]]),1.1),'#000000'));g.alpha(1)
L(1,0,G(0.1,'#1a232c'));L(0.8,0.14,G(0.1,'#212c36'));L(0.5,0.36,G(0.14,'#2f3c47'));L(0.24,0.6,G(0.16,'#4c5a66'));L(0.05,0.76,'#a9bccb')
L(0.34,-0.2,desMix(T.lo,D.nuit,0.3));L(0.22,-0.2,T.c);L(0.08,-0.2,T.coeur)
let d=pas*0.5
for(let i=1;i<p.length-1;i++){d+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1])/p[i][2]
if(d<pas)continue
d=0
const a=p[i-1],c=p[i+1],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1,w=p[i][2],x=(c[0]-a[0])/l*w*0.1,y=(c[1]-a[1])/l*w*0.1,S=[[p[i][0]-x,p[i][1]-y,w*1.14],[p[i][0]+x,p[i][1]+y,w*1.14]]
g.poly(arcBande(S,1),'#222c36');g.poly(arcBande(S,0.74,0.2),'#34424e');g.poly(arcBande(S,0.26,0.56),'#71828f')}for(let i=3;i<p.length;i+=5)g.light(p[i][0],p[i][1]+p[i][2]*0.1,p[i][2]*1.25,T.lu,0.3*vif)}// ---------- Le titre : des lettres pleines, à pans coupés comme la dalle ----------
// Dessiné ici parce que la police du jeu, agrandie, se lit comme du pixel art (2.13.1, S1). Une case fait 14 de haut ; un trou est relié au bord par
// une fente sans épaisseur, si bien qu'une lettre reste UN polygone et garde un seul dégradé.
const ARC_LETTRES={S:[10,[[2.6,0],[7.4,0],[10,2.6],[10,4.6],[7,4.6],[7,3.8],[6.2,3],[3.8,3],[3,3.8],[3,4.8],[3.7,5.5],[7.6,5.5],[10,8],[10,11.4],[7.4,14],[2.6,14],[0,11.4],[0,9.4],[3,9.4],[3,10.2],[3.8,11],[6.2,11],[7,10.2],[7,9.2],[6.3,8.5],[2.4,8.5],[0,6],[0,2.6]]],A:[10,[[0,14],[0,2.8],[2.8,0],[7.2,0],[10,2.8],[10,14],[7,14],[7,10],[3,10],[3,7],[7,7],[7,3.9],[6.1,3],[3.9,3],[3,3.9],[3,14]]],C:[10,[[2.6,0],[7.4,0],[10,2.6],[10,4.8],[7,4.8],[7,3.8],[6.2,3],[3.8,3],[3,3.8],[3,10.2],[3.8,11],[6.2,11],[7,10.2],[7,9.2],[10,9.2],[10,11.4],[7.4,14],[2.6,14],[0,11.4],[0,2.6]]],D:[10,[[0,0],[7.2,0],[10,2.8],[10,11.2],[7.2,14],[0,14],[0,3],[3,3],[3,11],[6,11],[7,10],[7,4],[6,3],[0,3]]],E:[8.6,[[0,0],[8.6,0],[8.6,3],[3,3],[3,5.5],[7.8,5.5],[7.8,8.4],[3,8.4],[3,11],[8.6,11],[8.6,14],[0,14]]],N:[10.4,[[0,14],[0,0],[3.2,0],[7.4,8.4],[7.4,0],[10.4,0],[10.4,14],[7.2,14],[3,5.6],[3,14]]],U:[10,[[0,0],[3,0],[3,10.2],[3.8,11],[6.2,11],[7,10.2],[7,0],[10,0],[10,11.4],[7.4,14],[2.6,14],[0,11.4]]],OE:[16.4,[[2.6,0],[16.4,0],[16.4,3],[10.8,3],[10.8,5.5],[15.6,5.5],[15.6,8.4],[10.8,8.4],[10.8,11],[16.4,11],[16.4,14],[2.6,14],[0,11.4],[0,7],[3,7],[3,10.2],[3.8,11],[7.8,11],[7.8,3],[3.8,3],[3,3.8],[3,7],[0,7],[0,2.6]]],}// Rend les lettres d'un mot posées à k px par case, et le x où il finit ; '' : une espace.
function arcMot(mot,x,y,k){const l=[]
for(const m of mot){const L=ARC_LETTRES[m];if(L)l.push(L[1].map((q)=>[x+q[0]*k,y+q[1]*k]));x+=(L?L[0]+1.9:5)*k}return{l,x:x-1.9*k}}function arcTitre(g){const haut=arcMot(['S','A','C','','D','E'],32,60,1),bas=arcMot(['N','OE','U','D','S'],32,79,2.18)// Il se détache par sa lumière sur une zone assombrie, jamais par un double noir (D-616).
g.push();g.translate(102,86);g.scale(1,0.42);g.shade(0,0,104,'#02050a',0.8);g.pop()
for(const p of haut.l)g.fade(p,'#ffffff',D.acierHi,Math.PI/2)
g.rect(haut.x+5,66.4,bas.x-haut.x-5,1.1,D.ambre)
for(const p of bas.l)g.fade(p,'#ffefc0','#f07d0c',Math.PI/2)
g.push();g.translate(102,94);g.scale(1,0.34);g.light(0,0,92,'#ff9a3c',0.24);g.pop()}// ---------- Le lointain et le hall ----------
// Un pylône à haute tension, vu de loin.
function arcPylone(g,x,y,h,col){const w=h*0.2,P=(l)=>l.map((p)=>[x+p[0]*w,y-p[1]*h])
g.path(P([[-1,0],[-0.22,0.7],[0,1],[0.22,0.7],[1,0]]),col,h*0.024)
for(const[u,l]of[[0.58,1.5],[0.72,1.9],[0.86,1.2]])g.path(P([[-l,u],[0,u+0.05],[l,u],[-l,u]]),col,h*0.016)
for(const s of[-1,1])g.path(P([[-0.8*s,0.14],[0.42*s,0.4],[-0.34*s,0.56],[0.2*s,0.7]]),col,h*0.013)}// Le hall est ouvert à gauche : l'orage sur la ligne, si loin qu'il n'éclaire que le ciel.
function arcLointain(g){g.fadeRect(0,0,178,136,'#07101f','#27486c',1.57);g.push();g.translate(96,134);g.scale(1,0.4);g.light(0,0,130,'#5f8fc4',0.55);g.pop()
for(let i=0;i<5;i++)g.shade(6+i*38,22+lumHasard(i)*26,30+lumHasard(i+7)*22,'#03060c',0.75)
g.light(140,34,58,'#a8c8f0',0.5);g.light(146,122,30,'#a8c8f0',0.5)
const E=lumEclair(133,0,148,132,9,5,12);g.alpha(0.35);g.path(E,'#8fb8ff',2.6);g.alpha(1);g.path(E,'#eaf3ff',0.8);g.path(lumEclair(141,46,112,104,7,9,7),'#a9c8f5',0.45)
const L=[[-40,40],[20,56],[86,90],[126,107],[158,117]]
for(const v of[0,5,11])for(let i=0;i<4;i++){const[a,b]=L[i],[c,d]=L[i+1],k=1-i*0.2;g.path(arcCourbe([[a,b+v*k],[(a+c)/2,(b+d)/2+5*k+v*k*0.8],[c,d+v*k*0.8]],5),'#0a1220',0.55*k)}arcPylone(g,20,137,92,'#0a1220');arcPylone(g,86,137,54,'#10203a');arcPylone(g,126,137,34,'#1a3150')}// ---------- Le hall, derrière ----------
function arcHall(g,X,Y){const nuit='#070b12'
g.fadeRect(0,0,320,180,'#0a1220','#05070b',1.4);arcLointain(g)
g.light(X+6,Y-40,170,'#3b5f8c',0.9);g.light(X,Y+20,110,'#ff6a3c',0.3)// Deux poteaux et une poutre en treillis : le tiers du haut n'a que cela, il disparaît sans rien emporter.
for(const[x,k]of[[182,0.8],[312,1]]){for(const s of[-7,7])g.path([[x+s*k,0],[x+s*k,140]],nuit,2.2)
g.path(autour(12).map((i)=>[x+(i%2?7:-7)*k,i*13]),nuit,1.1)}g.path([[-10,14],[330,14]],nuit,3);g.path([[-10,32],[330,32]],nuit,2);g.path(autour(28).map((i)=>[-10+i*13,i%2?14:32]),nuit,1.1)
g.blade(330,12.6,150,12.6,'#5d80a8',0.6,0)// Une fumée basse, éclairée de derrière.
for(const[x,y,r,k]of[[204,62,40,0.16],[290,50,46,0.2],[160,118,46,0.12],[306,96,40,0.16]])g.light(x,y,r,'#8fb8e8',k)
g.fadeRect(0,136,320,44,'#1a2430','#05070b',1.57);g.rect(0,136,320,0.4,'#3a4a5a')
for(const x of[-190,-60,60,150,330,440])g.line(190+(x-190)*0.42,136,x,180,'#0a0e14',0.6)
g.push();g.translate(X-20,158);g.scale(1,0.24);g.light(0,0,150,'#ff9a3c',0.7);g.pop()}// ---------- Le Foreur, de face ----------
// Les bras du trépan : une spirale de lames, claires du côté du projecteur, cuivrées du côté du foyer. Trois passes, sinon chaque
// tronçon mord le voisin et la lame se lit comme un peigne.
function arcTrepan(g,X,Y,R){const N=6,M=12,rond=(r,n=48)=>autour(n).map((i)=>[X+Math.cos(i/n*ARC_TAU)*r,Y+Math.sin(i/n*ARC_TAU)*r])
const roue=autour(64).map((i)=>{const a=(Math.floor(i/4)+[0,0.18,0.62,0.8][i%4])/16*ARC_TAU,r=i%4===1||i%4===2?R+6:R+1;return[X+Math.cos(a)*r,Y+Math.sin(a)*r]})
g.shade(X+8,Y+10,R*1.55,'#000000',0.85)
g.fade(roue,'#c4d1dc','#10161d',0.9);g.fade(rond(R+0.6),'#0a0e13','#2a343e',0.9);g.fade(rond(R-1.8),'#1d2731','#05070a',0.9)
const w=(a,u)=>a/N*ARC_TAU+(1-u)*(1-u)*1.1+(1-u)*1.5,r=(u)=>5+u*(R-7)
const pt=(a,u,d)=>{const v=borne(u,0,1);return[X+Math.cos(w(a,v)+d)*r(v),Y+Math.sin(w(a,v)+d)*r(v)]}
const bande=(a,i,d0,d1)=>{const u=i/M,v=(i+1.12)/M,m=(u+v)/2;return[pt(a,u,d0),pt(a,m,d0),pt(a,v,d0),pt(a,v,d1),pt(a,m,d1),pt(a,u,d1)]}
for(let a=0;a<N;a++){for(let i=0;i<M;i++)g.poly(bande(a,i,0.56,0.9),'#05070a')
for(const passe of[0,1])for(let i=0;i<M;i++){const m=w(a,(i+0.5)/M)+0.35,l=Math.max(0,Math.cos(m+2.3)),b=Math.max(0,Math.cos(m-1.85)),col=desMix(desMix('#28323c','#eaf1f7',Math.pow(l,1.3)),'#ff9a3c',Math.pow(b,1.8)*0.7)
if(passe)g.poly(bande(a,i,0.53,0.64),desMix(col,'#ffffff',0.15+0.6*Math.max(l,b*0.6)));else g.poly(bande(a,i,0.08,0.56),col)}// Les pastilles de carbure au tranchant : sans elles, c'est une hélice de ventilateur.
for(let i=4;i<M;i+=2)g.poly([pt(a,(i+0.1)/M,0.62),pt(a,(i+1.1)/M,0.62),pt(a,(i+0.9)/M,0.62+3.2/r(i/M))],'#dfe8ef')}g.fade(lumOct(X,Y,9.4,9.4),'#c4d1dc','#1d252e',0.8);g.fade(lumOct(X,Y,5.8,5.8),'#36424e','#0a0e13',0.8);g.fade(lumOct(X,Y,2.4,2.4),'#dfe8ef','#5f6e7d',0.8)}function arcForeur(g,X,Y,R,T){const M=(p)=>[...p,...p.map((q)=>[-q[0],q[1]]).reverse()].map((q)=>[X+q[0],Y+q[1]])
for(const s of[-1,1]){g.fade([[40,10],[70,10],[78,18],[78,50],[72,56],[40,56]].map((q)=>[X+s*q[0],Y+q[1]]),'#2a343e','#05070a',1.5)
for(let i=0;i<6;i++)g.fadeRect(X+(s>0?44:-77),Y+14+i*6.8,33,4,'#4a5866','#0c1117',1.5,0.6)}g.fade(M([[0,-58],[34,-58],[50,-46],[64,-22],[67,14],[0,40]]),desMix(T.c,D.nuit,0.42),T.no,1.1)
g.fade(M([[0,-58],[34,-58],[50,-46],[44,-42],[0,-52]]),T.c,T.mi,0.2)// Tôles, grilles d'aération et boulons : l'échelle. Pas deux phares ronds, qui faisaient un visage.
for(const s of[-1,1]){g.path([[X+s*44,Y-42],[X+s*57,Y-20],[X+s*59,Y+12]],T.no,0.8)
for(let i=0;i<4;i++)g.poly([[X+s*(50+i*1.7),Y-32+i*4.4],[X+s*(55.4+i*2),Y-32+i*4.4],[X+s*(56.2+i*2),Y-29.8+i*4.4],[X+s*(50.6+i*1.7),Y-29.8+i*4.4]],T.no)}g.path([[X-64,Y-22],[X-50,Y-46.4],[X-34,Y-58.4],[X+34,Y-58.4]],'#ffd0c4',0.8)
g.fadeRect(X-30,Y-66,60,8,'#4a5866','#10161d',1.5,0.8)
for(const u of[-21,-7,7,21])g.fadeRect(X+u-5,Y-64.4,10,4.6,'#ffffff','#ffd9a0',1.5,0.6)
g.push();g.translate(X,Y-62);g.scale(1,0.42);g.light(0,0,66,'#ffe6c0',0.8);g.pop()
arcTrepan(g,X,Y,R)}// ---------- Notre Blindé, à contre-jour ----------
// Vu de tout près, il lui faut plus de tôle que sur la dalle (84) : jupe, trappes, patins. Son corps est dans l'ombre ; ce qu'on voit de lui est ce que
// les étincelles accrochent, l'étrave d'abord. (x, y) : le sol sous son milieu ; regard à droite.
function arcBlinde(g,x,y,k,T){const P=(l)=>l.map((p)=>[x+p[0]*k,y+p[1]*k]),F=(l,a,b,w=1.2)=>g.fade(P(l),a,b,w),R=(l,col,e)=>g.path(P(l),col,e*k),M=(q)=>desMix(T.c,D.nuit,q),CH='#ffc98a'
g.push();g.translate(x-8*k,y+1*k);g.scale(1,0.16);g.shade(0,0,66*k,'#000000',1);g.pop()// La chenille, ses patins et ses galets.
F([[-41,-9],[-35,-17],[27,-17],[36,-8],[28,0],[-34,0]],'#46535f','#0f151b',1.5)
for(let i=0;i<16;i++)F([[-33+i*3.9,-0.4],[-30.4+i*3.9,-0.4],[-30.8+i*3.9,1.9],[-32.6+i*3.9,1.9]],'#5a6876','#1a222a',1.57)
for(let i=0;i<5;i++){const u=x+(-29+i*13.4)*k,v=y-7.4*k;g.circle(u,v,5.8*k,'#161d25');g.fade(lumOct(u,v,4.5*k,4.5*k),'#4a5763','#222c36',1);g.circle(u,v,1.7*k,'#8fa0b0');R([[-29+i*13.4+3.6,-10.4],[-29+i*13.4+4.8,-7.4],[-29+i*13.4+3.8,-4.6]],desMix('#5a6876',CH,0.2+i*0.17),0.7)}// Le corps : la jupe, le pont, la tourelle.
F([[-45,-21],[35,-21],[32,-13.6],[-42,-13.6]],M(0.5),M(0.86));for(const u of[-26,-8,10])R([[u,-20.4],[u-0.8,-14]],M(0.86),0.7)
F([[-45,-21],[-41,-30],[15,-30],[36,-21]],M(0.28),M(0.62),1.3);F([[15,-30],[36,-21],[34,-16],[22,-22]],CH,M(0.35),2.4)
for(let i=0;i<4;i++)F([[-38+i*4.6,-27.6],[-35+i*4.6,-27.6],[-36.4+i*4.6,-23.4],[-39.4+i*4.6,-23.4]],M(0.8),M(0.9))
F([[-27,-30],[-21,-41.6],[1,-43],[13,-35.4],[15,-30]],M(0.18),M(0.66),1);F([[1,-43],[13,-35.4],[15,-30],[6,-33]],CH,M(0.2),2.3)
F([[-15,-43],[-14,-46],[-5,-46.4],[-3.6,-43.2]],M(0.3),M(0.7));R([[-21,-40],[-27,-60]],'#5f6e7d',0.6);R([[-6,-37.6],[3.6,-37.4]],M(0.9),3.2);R([[-4.6,-37.6],[3,-37.4]],T.coeur,1.5)
R([[-44,-21.4],[-40.6,-29.6],[-27.4,-29.8],[-21.2,-41.2],[-14.6,-42.6]],desMix(T.hi,'#a8c8f0',0.5),0.6)// Les bras de l'étrave, puis l'étrave, qui prend toute la lumière du foyer.
F([[24,-14],[44,-15.6],[44,-11],[24,-7.6]],'#8596a6','#222c36',1.5);g.circle(x+28*k,y-10.8*k,2.2*k,'#a9b8c6')
F([[37,-37],[43,-38],[48,-23],[48.6,2.4],[42,2.4],[42.4,-20]],'#36424e','#10161d',1.4)
F([[43,-38],[50.6,-34.6],[57.4,-19],[58.6,-4],[56,3.4],[48.6,2.4],[48,-23]],'#fff1d6','#8a4a1e',1.75)
for(const v of[-27,-16,-5])R([[47.6+(v+38)*0.06,v],[54.6+(v+27)*0.13,v+1.6]],'#b8743c',0.6)
F([[47.6,1],[56.6,1.6],[59,6],[48,5]],'#ffe3b0','#6b4a30',1.5);R([[43.4,-37.8],[50.6,-34.4],[57.2,-19],[58.4,-4]],'#fff8ea',0.8)}// ---------- La scène, 320 × 180 ----------
// Une gerbe de meuleuse, pas une étoile : les éclats partent tous du même côté, là où le trépan les jette.
function arcGerbe(g,x,y){for(let i=0;i<46;i++){const q=lumHasard(i+3),p=lumHasard(i+50),a=Math.PI+0.1+(q-0.35)*1.15,l=14+p*p*74,d=3+lumHasard(i+90)*l*0.55,chute=l*l*0.0022
g.blade(x+Math.cos(a)*d,y+Math.sin(a)*d,x+Math.cos(a)*l,y+Math.sin(a)*l+chute,i%3?'#ffe3b0':D.ambre,0.35+p*0.8,0)
if(i%4===0)g.circle(x+Math.cos(a)*l*1.12,y+Math.sin(a)*l*1.12+chute,0.55,'#ffd9a0')}for(let i=0;i<9;i++){const a=-1.5+lumHasard(i+20)*1.5,l=10+lumHasard(i+30)*22;g.blade(x+Math.cos(a)*3,y+Math.sin(a)*3,x+Math.cos(a)*l,y+Math.sin(a)*l,'#ffe3b0',0.7,0)}}function arcCouverture(g){const c=arcC(g),X=256,Y=103,[x,y]=ARC_FOYER,T=(q)=>lumTeinte(c,q)
arcHall(g,X,Y)
arcForeur(g,X,Y,45,T('#e63d33'))// Trois camps tirent sur le même nœud. Le bleu passe sous le nôtre, remonte, puis repasse dessus : le titre, en trois câbles.
arcCable(g,arcCourbe([[284,148,8],[300,156,11],[316,166,15],[356,182,22]]),T('#fff164'),1.7)
arcCable(g,arcCourbe([[316,208,26],[268,182,20],[222,172,16],[200,160,13],[190,146,12]]),T('#007fff'),1.7)
arcCable(g,arcCourbe([[x+2,y,8],[212,157,14],[140,170,20],[50,175,26],[-34,174,32]]),T('#1dd7a8'),1.4)
arcCable(g,arcCourbe([[194,151,12.4],[188,144,12],[177,142,12.4],[169,151,14],[169,168,17],[176,188,20],[182,212,24]]),T('#007fff'),1.7)
arcBlinde(g,78,170,1.12,T(artQ(0)))
g.shade(18,152,34,'#02040a',0.5);g.light(142,150,26,'#ff9a3c',0.6)
g.light(x,y,58,'#ff9a3c',1);g.light(x,y,20,'#fff2d8',1);g.light(x,y,8,'#ffffff',1)
arcGerbe(g,x,y)
g.shade(0,180,60,'#000000',0.45);g.shade(320,180,50,'#000000',0.55)
arcTitre(g)}// ---------- Les trois modes, 320 × 180 ----------
// Même hall, même lumière que la couverture ; chacun un seul geste, reconnaissable sans son titre : on se heurte, on a posé ses ordres, on tient
// ensemble. Aucun Skin : les couleurs sont celles des rôles de 88 (artQ : toi en menthe, le rival en dragée, les amis en azur et en feuille).
const arcPose=(c,id,g,x,y,k,sens,o={})=>dgeTroupe({...c,k},x,y,artQ(id),g,{sens,tetes:TROUPE[g].tetes,part:1,...o})// Le sol file vers le fond : horizon y, foyer de lumière (x, col).
function arcScene(g,y,x,col,k){g.fadeRect(0,0,320,y,'#070c14','#1a2a40',1.57);g.light(x,y-6,170,'#31507a',0.6)
for(const u of[40,118,202,280]){g.rect(u-2,0,4,y,'#070b12');g.rect(u-2,0,0.5,y,'#2c3f56')}g.rect(0,y*0.34,320,3.4,'#070b12');g.rect(0,y*0.34,320,0.4,'#35495f')
g.fadeRect(0,y,320,180-y,'#26313d','#07090d',1.57);g.rect(0,y,320,0.4,'#4a5a6a')
for(const u of[-420,-240,-90,40,160,280,410,560,740])g.line(160+(u-160)*0.3,y,u,180,'#0b1016',0.6)
for(const v of[0.14,0.4])g.line(0,y+(180-y)*v,320,y+(180-y)*v,'#0b1016',0.5)
g.push();g.translate(x,y+(180-y)*0.6);g.scale(1,0.34);g.light(0,0,170,col,k);g.pop()}// La battle : deux files se heurtent sur le même câble, nez contre nez ; derrière, les autres piles se livrent la même guerre.
function arcBattle(g){const c=arcC(g),A=artQ(0),B=artQ(1),T=(i)=>lumTeinte(c,artQ(i))
arcScene(g,70,160,'#ff9a3c',0.55)
arcCable(g,arcCourbe([[104,84,5],[136,90,6],[164,98,7]]),T(2),1.8);arcCable(g,arcCourbe([[218,84,5],[190,90,6],[164,98,7]]),T(3),1.8)
dchPelote({...c,k:1.45},98,78,artQ(2),{part:1,max:50});dchPelote({...c,k:1.45},224,78,artQ(3),{part:0.7,max:50})
arcPose(c,2,'souris',139,91,1.3,1);arcPose(c,3,'herisson',194,92,1.3,-1)
arcCable(g,arcCourbe([[20,146,18],[90,154,20],[160,152,21]]),T(0),1.4);arcCable(g,arcCourbe([[300,146,18],[230,154,20],[160,152,21]]),T(1),1.4)
dchPelote({...c,k:3.1},20,139,A,{part:1,max:50});dchPelote({...c,k:3.1},300,139,B,{part:0.7,max:50})
arcPose(c,0,'ourson',109,152,3,1);arcPose(c,1,'belier',222,152,2.9,-1)
arcImpact(g,161,134,27)}// Un impact vu de près : la lumière d'abord, puis des éclats très inégaux dans tous les sens.
function arcImpact(g,x,y,r){g.light(x,y,r*1.8,'#ff9a3c',0.95);g.light(x,y,r*0.7,'#fff2d8',1);g.light(x,y,r*0.28,'#ffffff',1)
for(let i=0;i<40;i++){const a=i/40*ARC_TAU+lumHasard(i+5)*0.4,p=lumHasard(i+60),l=r*(0.4+p*p*1.5)*(Math.sin(a)<0.3?1:0.55),d=l*0.25
g.blade(x+Math.cos(a)*d,y+Math.sin(a)*d,x+Math.cos(a)*l,y+Math.sin(a)*l,i%3?'#ffe3b0':D.ambre,0.4+p*0.9,0)}}// Une carte d'ordre : une tôle debout. montre : la machine qu'elle porte ; sinon son dos, à la marque de son maître. Le chevron dit vers où.
function arcCarte(g,c,x,y,w,id,montre,sens){const q=artQ(id),T=lumTeinte(c,q),h=w*1.3,a=x-w/2,b=y-h
g.push();g.translate(x+4,y+1);g.scale(1,0.2);g.shade(0,0,w*0.9,'#000000',0.9);g.pop()
lumFlaque(c,x,y+4,w*1.1,T.c,0.6)
g.fadeRect(a+1.6,b+1.2,w,h,T.no,'#05070a',1.5,2);g.fadeRect(a,b,w,h,desMix('#2c3843',T.c,0.24),'#0b1016',1.25,2)
g.path([[a+0.4,y-3],[a+0.4,b+2],[a+2,b+0.4],[a+w-3,b+0.4]],T.hi,0.6);g.rect(a+3,b+3,w-6,1.4,T.c)
const Y=b+h*0.44,V=b+h*0.83
if(montre){g.light(x,Y,w*0.6,T.lu,0.35);arcPose(c,id,montre,x-sens*w*0.05,Y+w*0.22,w/31,sens)}else{// Un volet d'acier fermé sur l'ordre : on sait qu'il est posé, jamais lequel. Un écran avec la marque au milieu faisait « stop » de magnétophone.
for(let i=0;i<6;i++)g.fadeRect(a+5,b+h*0.13+i*h*0.098,w-10,h*0.084,desMix('#5f6e7d',T.c,0.3),'#0f151b',1.5,0.5)
g.fadeRect(x-w*0.13,b+h*0.6,w*0.26,h*0.09,D.acierHi,D.acierLo,1.5,0.6)
g.light(a+w*0.3,b+h*0.24,w*0.6,T.lu,0.28)}for(let i=0;i<3;i++){const u=x+sens*(i-1)*w*0.17,e=w*0.075;g.path([[u-sens*e*0.6,V-e],[u+sens*e*0.6,V],[u-sens*e*0.6,V+e]],i===2?T.lu:T.mi,w*0.05)}}// Point par point : les ordres sont posés, les miens visibles, les siens de dos. Rien ne bouge ; au milieu, la pendule des quatre temps, arrêtée sur le premier.
function arcTours(g){const c=arcC(g),A=lumTeinte(c,artQ(0)),B=lumTeinte(c,artQ(1))
arcScene(g,78,160,'#5f8fc4',0.4)
arcCable(g,arcCourbe([[-20,158,18],[80,164,17],[160,162,17]]),A,1.4);arcCable(g,arcCourbe([[340,158,18],[240,164,17],[160,162,17]]),B,1.4)
arcCarte(g,c,35,146,55,0,'herisson',1);arcCarte(g,c,96,153,63,0,'ourson',1)
arcCarte(g,c,285,146,55,1,'',-1);arcCarte(g,c,224,153,63,1,'',-1)
const x=160,y=84,r=31
g.shade(x+5,y+7,r*1.5,'#000000',0.8);g.light(x,y,62,D.ambre,0.4)
g.fade(lumOct(x,y,r,r),'#8fa0b0','#1d252e',0.9);g.fade(lumOct(x,y,r-3,r-3),'#0f151c','#1d2731',0.9)// Quatre temps : le premier est allumé, les trois autres attendent.
for(let i=0;i<4;i++){const a=-Math.PI/2+i*Math.PI/2+0.12,b=a+Math.PI/2-0.24,p=autour(8).map((j)=>{const w=a+(b-a)*j/7;return[x+Math.cos(w)*23.5,y+Math.sin(w)*23.5]}),z=autour(8).map((j)=>{const w=b-(b-a)*j/7;return[x+Math.cos(w)*15,y+Math.sin(w)*15]})
g.fade([...p,...z],i?'#36424e':'#ffd27a',i?'#1a222b':'#ff8a1a',1.2)}g.light(x+13,y-13,20,D.ambre,0.8)
g.fade(lumOct(x,y,6.4,6.4),'#71828f','#141b22',0.9);g.blade(x,y,x,y-24,'#ffffff',2.6,0.8);g.fade(lumOct(x,y,2.4,2.4),'#ffffff',D.acier,0.9)}// L'aventure : une machine énorme, notre pile à tous, et deux des nôtres entre les deux. Rien d'autre : à cent pixels de large, on ne voyait qu'un tas.
function arcAventure(g){const c=arcC(g)
arcScene(g,74,250,'#5f8fc4',0.45)
g.light(92,70,150,'#ff3a1e',0.6);g.light(92,60,70,'#ff8a5c',0.35)
dmiBoss({...c,k:4.1},92,136,'reine',{sens:1,part:1,etat:'',leve:0})// Le haut et les bords retournent à la nuit : on devine qu'elle est plus grande que l'image.
g.shade(-4,96,62,'#02040a',0.7);g.shade(92,-10,74,'#02040a',0.5);g.shade(178,40,44,'#02040a',0.45)
arcCable(g,arcCourbe([[-20,168,22],[90,166,21],[190,162,19],[262,146,15]]),LUM_ACIER,1.4,0)
dchPelote({...c,k:3.4},272,126,artQ(EQUIPE),{part:1,max:50})
arcPose(c,3,'herisson',226,160,2.7,-1);arcPose(c,0,'ourson',166,164,3.2,-1)
arcImpact(g,121,146,20)}// ===== Contrat avec le SDK et aiguillage (CONTRAT §3, §4.9, §8, §9, §11) =====
// ----- Sons -----
// Trois variantes jouées tour à tour, le compte dans s.son : le même bruit répété fatigue en une minute (H13).
const SON_TIRS=['shoot','tir2','tir3'],SON_CHOCS=['choc1','choc2','choc3'],SON_DEFAITS=['defait1','defait2','defait3']// Millisecondes d'a.rumble à la victime : le son est dans la salle, la main dit « c'est toi ».
const SON_VIBRE={alarme:300,file:200,perdu:150,hit:200,deroule:400,sorti:400}// Un son tait ceux de sa liste s'ils disent le même fait au même pas : on n'entend que le plus grave.
const SON_TAIT={deroule:['file','alarme','perdu'],sorti:['deroule'],coupe:SON_DEFAITS}// Ceux qui prennent la voix d'une place. Les autres disent un fait de la partie : la hauteur d'un joueur y ferait chercher le sien.
const SON_PLACE=['alarme','file','sorti','coupe','noue','perdu','lourd','vif','fleche','belier','aide','parade','hit','power','refus','coin','trie']
const SON_SILENCE=36                       // pas de calme avant la fin et avant son dernier cran : on n'y entend que le compte
const SON_APRES=9,SON_NOUE=11,SON_CALME=216   // pas : mon nœud après celui qu'on me prend ; pièce tue par le nœud ; alarme rendormie
const jeuSons=(n)=>({t:0,tir:0,choc:0,defait:0,noue:-9999,alarme:new Array(n).fill(-9999),file:[],tard:[]})// Seule porte des sons du jeu, et des vibrations qui vont avec. Le tri au-delà de huit par seconde est au SDK (H2).
// Un son attend la fin du pas (jeuSonne) : le plus grave de deux faits simultanés n'est connu qu'à ce moment.
function son(s,a,nom,o){const S=s.son,seat=o&&o.seat>=0?o.seat:-1,murs=s.tours||s.ensemble?[]:[s.fin0-s.pas,s.fin0+FONTE.a[2]-s.pas]
const calme=murs.some((r)=>r>0&&r<=SON_SILENCE)
if(nom==='alarme'&&seat>=0){       // le premier coup après six secondes de calme ; les suivants, on les voit
const depuis=S.t-S.alarme[seat]
S.alarme[seat]=S.t
if(depuis<SON_CALME)return}if(seat>=0&&SON_VIBRE[nom])a.rumble(a.players[seat],SON_VIBRE[nom])
for(const[liste,cle,part]of[[SON_TIRS,'tir',3],[SON_CHOCS,'choc',3],[SON_DEFAITS,'defait',1]]){if(!liste.includes(nom))continue
if(calme||S[cle]++%part)return     // un tir et un choc sur trois : à huit, les files couvriraient tout le reste
nom=liste[Math.floor(S[cle]/part)%3]}S.file.push({nom,seat:SON_PLACE.includes(nom)?seat:-1,step:(o&&o.step)||0})}function jeuSonne(s,a){const S=s.son,noms=S.file.map((x)=>x.nom)
const joue=(x)=>{if(x.nom==='noue')S.noue=S.t
if(x.nom==='coin'&&S.t-S.noue<SON_NOUE)return
a.sfx(x.nom,x.seat<0?x.step:x.step?{seat:x.seat,step:x.step}:{seat:x.seat})}
S.t++
for(const x of S.tard)if(--x.t<=0)joue(x)
S.tard=S.tard.filter((x)=>x.t>0)
for(const x of S.file){if(noms.some((n)=>SON_TAIT[n]&&SON_TAIT[n].includes(x.nom)))continue// Un nœud qui change de main est un seul fait : la perte d'abord, chez qui la subit, puis la prise.
if(x.nom==='noue'&&noms.includes('perdu'))S.tard.push({...x,t:SON_APRES})
else joue(x)}S.file=[]}// ----- État -----
function jeuInit(a){const n=a.players.length,plein=(v)=>new Array(n).fill(v),ensemble=a.variant==='aventure',tours=a.variant==='tours'// `pl` d'abord : le validateur lit la première liste de n fiches qu'il trouve.
const s={pl:plein(null),tours,ensemble,pas:0,phase:ensemble?1:0,fin0:ensemble?0:tours?PT.fin[a.opt.fin]:T_FIN[a.opt.fin],rythme:0,scene:0,done:false,last:-9999,res:null,pts:[],ponts:[],tr:[],mi:[],coups:[],boites:[],jour:[],tournee:{i:0,t:0},double:[],k:1,tech:[],fan:plein(-1),faits:a.players.map(finFaits),ia:a.players.map((p)=>iaFiche(p.id)),pt:null,av:null,fx:[],son:jeuSons(n),num:0,}
if(ensemble){                            // le réseau, les fiches et les vagues viennent avec le niveau
aveOuvre(s,a)
return s}resPlace(s,a)
for(const p of a.players)regFiche(s,a,p.id)
if(a.preview)return s                    // l'aperçu ne lit que le réseau
gesJour(s,a)
if(tours)touInit(s,a)
return s}// ----- Un pas -----
// Un sorti montre celui qu'il croit gagnant : une poussée franche, un pas de désignation, jamais un défilement.
function jeuRegarde(s,a,p){const q=s.pl[p.id],e=a.input(p),x=Math.abs(e.x)>=0.5?Math.sign(e.x):0,y=x||Math.abs(e.y)<0.5?0:Math.sign(e.y)
if((x||y)&&(x!==q.cap[0]||y!==q.cap[1]))finFanion(s,a,p.id,x,y)
q.cap=[x,y]}function jeuHorloge(s){s.pas++
for(const e of s.fx)e.t--
s.fx=s.fx.filter((e)=>e.t>0)}// L'ordre du §4.9. Les places se lisent dans un sens un pas sur deux : ni la première ni la dernière n'agit toujours
// avant les autres (I15).
function jeuPas(s,a){const file=s.pas%2?a.players:a.players.slice().reverse()
iaPense(s,a)
for(const p of file){regCompteurs(s,a,p.id);regEnergie(s,a,p.id)}for(const p of file){if(s.pl[p.id].sorti){jeuRegarde(s,a,p);continue}const e=a.input(p)
regMarche(s,a,p.id,e.x,e.y)// A est gardé un instant quand l'énergie va arriver (`voulu`) : gesPonts et fais s'en chargent, un seul appui part d'ici.
if(a.pressed(p,'a'))fais(s,a,p.id)
if(a.pressed(p,'b'))change(s,a,p.id)
regTouche(s,a,p.id)}resTourne(s,a)
gesPonts(s,a)
if(!s.ensemble)gesBoites(s,a)
trpPas(s,a)
points(s,a)
if(s.ensemble){mitPas(s,a);nivPas(s,a);avePas(s,a)}else balPas(s,a)
applique(s,a)
if(!s.ensemble)balSaut(s,a)}// Les tours : on choisit tant que la phase commune est ouverte, puis le même temps se joue pour tous (CONTRAT §5, M13).
function jeuTours(s,a){for(const p of a.players)if(s.pl[p.id].sorti)jeuRegarde(s,a,p)
if(!a.turn.together){touImage(s,a);return}iaPense(s,a)
for(const p of a.players)if(!s.pl[p.id].sorti)touPrepare(s,a,p)
if(touPrets(s,a)||s.pt.presse===1||a.turn.timeLeft<0.05)a.endTurn(3)}// La musique tendue entre avec la dernière phase, un boss ou une pelote au quart, pas aux dix secondes que le SDK devinerait.
const jeuTendu=(s,a)=>s.phase>1||(s.ensemble&&!!s.av&&(!!s.av.boss||s.av.laine*4<=nivLaine(s.av.niveau,nivGens(s,a))))// Et elle ne tombe pas d'un bloc : sur les dix secondes d'avant chaque phase, la tension monte ; à 0,8 la piste tendue part, sur un temps.
const jeuMonte=(s,a)=>{if(s.av||s.tours)return 0.5
const d=(s.phase>0?s.fin0:T_AFFRONTER)-s.pas,v=borne(1-d/a.realSeconds(10),0,1)
return 0.5+(s.phase>0?0.32:0.2)*v}
function jeuUpdate(s,a){if(s.ensemble&&aveFige(s))return
jeuHorloge(s)
if(s.scene>0){if(s.tours)a.endTurn(3)
ending(s,a)
return}if(s.tours)jeuTours(s,a)
else jeuPas(s,a)
gesMontre(s,a)
if(s.res)finGuette(s,a)
a.intensity(jeuTendu(s,a)?0.85:jeuMonte(s,a))// Le temps écoulé n'est qu'un filet : la fonte finit toujours une partie avant `duration`, et l'aventure compte ses vagues.
if(s.ensemble){if(timeUp(a))closeGroup(s,a,false)}else if(over(s,a)||timeUp(a))finish(s,a)
jeuSonne(s,a)
dgeNomsPas(s,a)                                                     // la place des pseudos, qui glissent au lieu de sauter (84)
}// Le noyau donne la main à un joueur ; on ouvre aussitôt la phase commune, et on la lui reprend (M13).
function jeuTour(s,p,a){if(!s.tours||s.scene>0||s.done)return
a.together(Math.min(PT.plafond,a.turn.seconds+(s.pt.tour===1?PT.premier:0)))
a.endTurn()}function jeuRevele(s){if(s.tours){s.pt.bat=0;s.pt.horloge=0}}// L'image des Éclaireurs a sa clé à elle, « souriceau » : le contrôle du SDK (G9) lit aussi les clés de l'aide, et prendrait « souris » pour
// une touche. Seule l'image change de nom, la clé de la troupe reste.
const jeuArt=(g,cle,a)=>artDessine(g,cle==='item:souriceau'?'item:souris':cle,a)// L'or du compte, ouvert par la porte de la partie pour le contrôle du SDK (J21) : aucune Mite hors de l'aventure, aucun paquet dedans.
function jeuOr(s,a,source){if(!s.res||s.ensemble===(source==='paquet')||(!s.ensemble&&source!=='paquet'&&source!=='boite'))return null
return orDe(s,a,source,Math.max(0,s.res.pts.findIndex((p)=>p[2]===1)))}// Les mots viennent de outils/pieces/textes.js et les sons de outils/pieces/sons.js, recopiés en toutes lettres : outils/test-jeu.js
// dit lequel des deux a bougé sans l'autre.
Arcadian.game({
	title: 'Sac de Nœuds',
	tagline: "Vide les autres avant qu'ils ne te vident",
	genre: ['strategie', 'arene', 'cooperation'], tags: ['electricite', 'troupes', 'reseau', 'ponts', 'equipes'],
	render: 'flat', controls: 'stick+ab', cast: 'skins', save: true, grades: { max: 10 }, account: { record: 'Meilleur niveau' },
	players: { min: 2, max: 8, fair: [2, 4, 8] }, duration: 140, pace: true,
	// Médianes à la montre, à « Normale » (B17) : c'est ce que l'écran et la fiche annoncent. duration ne fait que fermer une partie oubliée.
	durations: { base: 150, battle: 150, tours: 240, aventure: 3600 },
	palette: { encre: '#0a0e14', jean: '#18212b', ecru: '#e8eff5', piqure: '#ffb02e', brume: '#93a3b3', brique: '#ff9a5c', sauge: '#5ef0a0', rouge: '#ff6a4a', soleil: '#ffd166', glace: '#8fe3ff' },
	theme: { font: { title: 'signal', text: 'systeme' }, radius: 2, border: 1, lettering: 'technical', trait: false, sides: ['soleil', 'glace'], colors: { bg: 'encre', panel: 'jean', ink: 'ecru', muted: 'brume', accent: 'piqure', accent2: 'brique', good: 'sauge', bad: 'rouge' } },
	art: {
		draw: jeuArt,
		keys: [
			'cover', 'mode:battle', 'mode:tours', 'mode:aventure', 'tip:0', 'tip:1', 'item:ourson', 'item:herisson', 'item:souriceau', 'item:belier', 'item:ver',
			'item:manteau', 'item:grelot', 'item:de', 'item:epingle', 'item:elastique', 'item:double', 'item:noeud', 'item:pelote', 'item:pont', 'item:ciseaux',
			'item:energie', 'item:mini', 'signe:libre', 'signe:endormi', 'signe:attaque', 'item:fond1', 'signe:fond2', 'signe:fond3',
			'signe:choisis', 'signe:essai', 'signe:sauvee', 'item:trou', 'signe:oeuf', 'item:triangle', 'item:forte-ourson', 'signe:forte-ourson',
			'signe:forte-herisson', 'signe:forte-souriceau', 'signe:forte-belier', 'signe:forte-ver', 'item:paquet', 'item:boite', 'item:piece', 'signe:mite',
			'item:grignote', 'item:nuee', 'signe:croque', 'item:fourreau', 'item:cracheuse', 'signe:pondeuse', 'item:poudreuse', 'signe:coupefil', 'item:goulue',
			'signe:bobineuse', 'signe:cocon', 'signe:reine', 'opt:reseau', 'opt:reseau=rosace', 'opt:reseau=collier', 'opt:reseau=manege', 'opt:reseau=rives',
			'opt:reseau=sens', 'opt:taille', 'opt:taille=petit', 'opt:taille=normal', 'opt:taille=grand', 'opt:ponts', 'opt:ponts=aucun', 'opt:ponts=milieu', 'opt:ponts=ailleurs', 'opt:ponts=partout', 'opt:noeuds', 'opt:noeuds=mous', 'opt:noeuds=souples', 'opt:noeuds=normaux', 'opt:noeuds=fermes',
			'opt:noeuds=serres', 'opt:niveau', 'opt:niveau=1', 'opt:niveau=2', 'opt:niveau=3', 'opt:niveau=4', 'opt:niveau=5', 'opt:niveau=6', 'opt:niveau=7',
			'opt:niveau=8', 'opt:niveau=9', 'opt:niveau=10', 'opt:niveau=11', 'opt:niveau=12', 'opt:niveau=13', 'opt:niveau=14', 'opt:niveau=15', 'opt:niveau=16',
			'opt:niveau=17', 'opt:niveau=18', 'opt:niveau=19', 'opt:niveau=20', 'opt:niveau=21', 'opt:niveau=22', 'opt:niveau=23', 'opt:niveau=24', 'opt:fin',
			'opt:fin=tot', 'opt:fin=normale', 'opt:fin=tard', 'opt:objets', 'opt:objets=aucune', 'opt:objets=rares', 'opt:objets=normal', 'opt:objets=foison',
			'opt:troupes', 'opt:troupes=ourson', 'opt:troupes=herisson', 'opt:troupes=souriceau', 'opt:troupes=belier', 'opt:troupes=ver', 'opt:sortes', 'opt:sortes=manteau',
			'opt:sortes=grelot', 'opt:sortes=de', 'opt:sortes=epingle', 'opt:sortes=elastique', 'opt:sortes=double', 'opt:vol', 'opt:vol=rien', 'opt:vol=quart', 'opt:vol=moitie',
			'opt:vol=troisquarts', 'opt:vol=tout', 'opt:chrono', 'opt:chrono=4', 'opt:chrono=8', 'opt:chrono=12', 'opt:chrono=16', 'opt:chrono=20', 'opt:chrono=24', 'opt:chrono=28', 'opt:difficulte',
			'opt:difficulte=tranquille', 'opt:difficulte=vive', 'opt:difficulte=rude', 'opt:difficulte=terrible', 'opt:reste', 'opt:reste=miette',
			'opt:reste=noeud', 'opt:reste=demi', 'opt:attente', 'opt:attente=court', 'opt:attente=moyen', 'opt:attente=long', 'opt:pelote', 'opt:pelote=1',
			'opt:pelote=2', 'opt:pelote=3', 'opt:pelote=4', 'opt:pelote=5', 'opt:energie', 'opt:energie=1', 'opt:energie=2', 'opt:energie=3', 'opt:energie=4',
			'opt:energie=5', 'opt:vitesse', 'opt:vitesse=1', 'opt:vitesse=2', 'opt:vitesse=3', 'opt:vitesse=4', 'opt:vitesse=5', 'opt:mouvements',
			'opt:mouvements=1', 'opt:mouvements=2', 'opt:mouvements=3', 'opt:mouvements=4', 'opt:mouvements=5',
		],
	},
	gold: {
		sources: [
			{ id: 'paquet', name: 'Colis', p: 0.1, art: 'item:paquet', group: 'Caisses' },
			{ id: 'boite', name: 'Boîte', p: 0.4, art: 'item:boite', group: 'Caisses' },
			// D-390 : plus une Mite est dure (sa menace, 55), plus la chance monte, 20 % pour un boss ; 40 % reste à ce qui s'ouvre en trois
			// coups. Mesure : mesures/or-mites.md.
			{ id: 'petite', name: 'Rongeuse', p: 0.1, art: 'item:grignote', group: 'Parasites' },
			{ id: 'volante', name: 'Volantes', p: 0.12, art: 'item:nuee', group: 'Parasites' },
			{ id: 'dure', name: 'Dures', p: 0.15, art: 'item:fourreau', group: 'Parasites' },
			{ id: 'forte', name: 'Fortes', p: 0.18, art: 'item:fourreau', group: 'Parasites' },
			{ id: 'boss', name: 'Boss', p: 0.2, art: 'item:goulue', group: 'Parasites' },
		],
		draw: jeuOr,
	},
	odds: { by: ['objets', 'sortes', 'difficulte'], of: gesOdds, draw: gesTire },
	stats: { laine: { label: 'Pile', picto: 'opt:pelote' }, energie: { label: 'Énergie', picto: 'opt:energie' } },
	pages: ['terrain', 'reglages', 'mort', 'depart'],
	variants: {
		battle: {
			label: 'Bataille', tagline: 'Tous en même temps. Le dernier chargé gagne',
			players: { min: 2, max: 8, fair: [2, 4, 8] }, sides: { sizes: [2, 4] }, bets: { min: 0, max: 100000, default: 10 },
			terrain: { layout: 'reseau', parts: ['taille', 'ponts', 'noeuds'], plan: resPlan, legend: {
				p: ['pelote', '#ffb02e', 'rond'], m: ['noeud-facile', '#f2f7fb', 'rond'], k: ['noeud-souple', '#dbe6ef', 'rond'], n: ['noeud', '#c2d0dc', 'rond'], h: ['noeud-ferme', '#e8b48a', 'bloc'], d: ['noeud-dur', '#5c2a12', 'bloc'], b: ['bouton', '#a07bff', 'rond'],
				f: ['fil', '#4a5865', 'sol'], l: ['fil-long', '#7d90a1', 'sol'], u: ['pont', '#b36a3a', 'sol'], s: ['sens-unique', '#3f78ab', 'sol'], e: ['sens-arrivee', '#d3e4f2', 'sol'], '.': ['sol', '#18212a'],
			} },
		},
		tours: {
			label: 'Tour par tour', tagline: 'Trois ordres. Les derniers posés se cachent',
			mode: 'mixed', turn: { seconds: 20, option: 'chrono' }, duration: 720,
			players: { min: 2, max: 8, fair: [2, 4, 8] }, sides: { sizes: [2, 4] }, bets: { min: 0, max: 100000, default: 10 },
			terrain: { layout: 'reseau', parts: ['taille', 'ponts', 'noeuds'], plan: resPlan, legend: {
				p: ['pelote', '#ffb02e', 'rond'], m: ['noeud-facile', '#f2f7fb', 'rond'], k: ['noeud-souple', '#dbe6ef', 'rond'], n: ['noeud', '#c2d0dc', 'rond'], h: ['noeud-ferme', '#e8b48a', 'bloc'], d: ['noeud-dur', '#5c2a12', 'bloc'], b: ['bouton', '#a07bff', 'rond'],
				f: ['fil', '#4a5865', 'sol'], l: ['fil-long', '#7d90a1', 'sol'], u: ['pont', '#b36a3a', 'sol'], s: ['sens-unique', '#3f78ab', 'sol'], e: ['sens-arrivee', '#d3e4f2', 'sol'], '.': ['sol', '#18212a'],
			} },
			howto: {
				aim: 'Vide les autres piles et reste le dernier',
				pad: { stick: 'Suivre les fils', a: 'Poser un ordre', b: 'Troupe ou fini' },
				tips: ["3 ordres au plus. Refais le même pour l'annuler", "Quand chacun a dit « J'ai fini », tout part"],
			},
		},
		aventure: {
			label: 'Aventure', tagline: 'Une seule pile pour tous, quatre essais',
			format: 'adventure', goal: 'coop', stages: 24, duration: 3600, players: { min: 1, max: 8 },
			terrain: { parts: ['niveau'], plan: nivPlan, legend: {
				p: ['pelote', '#ffb02e', 'rond'], n: ['noeud', '#c2d0dc', 'rond'], a: ['trou', '#ff4a2e', 'bloc'], f: ['fil', '#4a5865', 'sol'], u: ['pont', '#b36a3a', 'sol'], '.': ['sol', '#18212a'],
			} },
			howto: {
				aim: 'Gardez la pile, tous ensemble',
				tips: ['Lâchez de partout où le fil est à vous', 'Chaque parasite craint une troupe : regarde qui arrive'],
				items: [
					{ art: 'item:triangle', kind: 'role', name: 'Qui bat qui', says: '3 fois plus à sa proie. 3e lâchée : forte' },
					{ art: 'item:energie', kind: 'tresor', name: 'Énergie', says: 'Paie tes troupes. 10 au plus' },
					{ art: 'item:piece', kind: 'tresor', name: "Pièce d'or", says: 'Pour ton compte. Prise par une IA : à un joueur' },
					{ art: 'item:ourson', kind: 'role', group: 'Troupes', name: 'Blindé', says: '4 énergie. 14 de vie, il encaisse' },
					{ art: 'item:herisson', kind: 'role', name: 'Canon', says: '4 énergie. Tire de loin' },
					{ art: 'item:souriceau', kind: 'role', name: 'Éclaireurs', says: '4 énergie. Trois, très rapides' },
					{ art: 'item:belier', kind: 'role', name: 'Foreur', says: '4 énergie. Casse nœuds et coques' },
					{ art: 'item:ver', kind: 'role', name: 'Soudeur', says: '2 énergie. Répare troupes, nœuds et pile' },
					{ art: 'item:pelote', kind: 'sol', name: 'Pile', says: "À vous tous. Perdue 4 fois, c'est fini" },
					{ art: 'item:noeud', kind: 'sol', name: 'Nœud', says: 'Pris, il tire. Énergie plus rapide' },
					{ art: 'item:pont', kind: 'sol', name: 'Pont', says: 'Va dessus : 2 énergie pour le couper' },
					{ art: 'item:boite', kind: 'tresor', name: 'Boîte', says: '3 coups de troupe : un objet' },
					{ art: 'item:manteau', kind: 'bonus', name: 'Plus de vie', says: '3 de vie en plus' },
					{ art: 'item:grelot', kind: 'bonus', name: 'Plus vite', says: 'Un tiers plus vite' },
					{ art: 'item:epingle', kind: 'bonus', name: 'Court-jus', says: '1 de vie en moins aux parasites, par coup' },
					{ art: 'item:elastique', kind: 'bonus', name: 'Anti-chute', says: 'Ne tombe pas des ponts coupés' },
					{ art: 'item:double', kind: 'bonus', name: 'En double', says: 'Une autre à moitié prix' },
					{ art: 'item:trou', kind: 'sol', name: 'Trou', says: "Les parasites en sortent. Trop lents, ils s'emballent" },
					// NOTE 2026-12-29 (Y53) : les Mites qui craignent la même troupe tiennent en une ligne ; chacune dit encore quoi faire en arrivant (55).
					{ art: 'item:grignote', kind: 'sol', name: 'Rongeuse et Porteuse', says: 'Envoie un Blindé' },
					{ art: 'item:nuee', kind: 'sol', name: 'Volantes, Broyeuse', says: 'Envoie un Canon' },
					{ art: 'item:fourreau', kind: 'sol', name: 'Carapace', says: 'Sa coque : envoie un Foreur' },
					{ art: 'item:cracheuse', kind: 'sol', name: 'Cracheuse, Coupe-fil', says: 'Envoie des Éclaireurs' },
					{ art: 'item:poudreuse', kind: 'sol', name: 'Brouilleuse', says: 'Brouille un nœud. Passe dessus' },
					// Un boss dit sa parade en arrivant (55) : une ligne pour les quatre laisse la place aux objets, tirés ici aussi (J20).
					{ art: 'item:goulue', kind: 'sol', name: 'Les boss', says: 'Niveaux 6, 12, 18 et 24' },
				],
			},
		},
	},
	// Z67 : « quatre » (2.15.0) ôtait au hasard le Bélier ou le Ver ; on garde la plus proche, sans le dire deux fois.
	compat: {
		values: {
			troupes: {
				cinq: ['ourson', 'herisson', 'souriceau', 'belier', 'ver'],
				quatre: ['ourson', 'herisson', 'souriceau', 'ver'],
				sansbelier: ['ourson', 'herisson', 'souriceau', 'ver'],
				sansver: ['ourson', 'herisson', 'souriceau', 'belier'],
				trois: ['ourson', 'herisson', 'souriceau'],
			},
		},
	},
	options: {
		reseau: {
			type: 'choice',
			choices: ['rosace', 'collier', 'manege', 'rives', 'sens'],
			default: 'rosace',
			page: 'terrain',
			modes: ['battle', 'tours'],
			label: 'Terrain',
			hint: 'Le dessin des fils',
			labels: { rosace: 'Roue', collier: 'Anneau', manege: 'Rotor', rives: 'Deux bords', sens: 'Sens unique' },
			hints: {
				rosace: 'Tout passe par le centre',
				collier: 'Un grand tour, sans centre',
				manege: 'Le centre tourne, les chemins changent',
				rives: 'Deux bords et des ponts',
				sens: 'Les troupes vont dans un sens',
			},
		},
		// Z57 (D-216) : trois crans. « Petite » raccourcit tous les fils d'un cinquième, les mêmes pour chacun : l'égalité tient (resPlace, 10).
		taille: {
			type: 'choice',
			choices: ['petit', 'normal', 'grand'],
			default: 'normal',
			page: 'terrain',
			modes: ['battle', 'tours'],
			label: 'Taille',
			hint: 'La place entre les piles',
			labels: { petit: 'Petite', normal: 'Normale', grand: 'Grande' },
			hints: { petit: 'Fils courts, attaques rapides', normal: 'Le temps de répondre', grand: 'Plus de chemin à marcher' },
		},
		// Quatre crans : entre « Au milieu » et « Partout », seule la moitié opposée garde les mêmes ponts à chaque place.
		ponts: {
			type: 'choice',
			choices: ['aucun', 'milieu', 'ailleurs', 'partout'],
			default: 'milieu',
			page: 'terrain',
			modes: ['battle', 'tours'],
			label: 'Ponts',
			hint: 'Les fils que tu peux couper',
			labels: { aucun: 'Aucun pont', milieu: 'Au milieu', ailleurs: 'Ailleurs', partout: 'Partout' },
			hints: { aucun: 'Aucun fil ne se coupe', milieu: 'Entre les piles et le centre', ailleurs: 'Partout, sauf au milieu', partout: 'Tous, sauf un fil chacun' },
		},
		noeuds: {
			type: 'choice',
			choices: ['mous', 'souples', 'normaux', 'fermes', 'serres'],
			default: 'normaux',
			page: 'terrain',
			modes: ['battle', 'tours'],
			label: 'Nœuds',
			hint: 'Faciles ou durs à prendre',
			labels: { mous: 'Très faciles', souples: 'Faciles', normaux: 'Normaux', fermes: 'Durs', serres: 'Très durs' },
			hints: { mous: '2 de charge à enlever', souples: '3 de charge à enlever', normaux: '4 de charge à enlever', fermes: '6 de charge à enlever', serres: '8 de charge à enlever' },
		},
		niveau: {
			type: 'range',
			min: 1,
			max: 24,
			default: 1,
			stage: true,
			marks: { boss: [6, 12, 18, 24] },
			page: 'terrain',
			modes: ['aventure'],
			label: 'Niveau',
			hint: "Où commence l'aventure",
		},
		fin: {
			type: 'choice',
			choices: ['tot', 'normale', 'tard'],
			default: 'normale',
			page: 'reglages',
			modes: ['battle', 'tours'],
			label: 'Surcharge',
			// Le plafond de regFin (20, PELOTE.folie) se lit avant de jouer (J10, D-070) : 12 à deux, 30 à trois et quatre, aucun ensuite. Dix
			// secondes avant, chaque pelote qu'il touche dit le sien (lecPlafond, 78).
			hint: 'Piles ramenées à 12 ou 30',
			// NOTE 2026-12-28 (D-507) : aucune heure ici. Elle change avec la vitesse du jeu, et la fonte vient plus tôt quand il ne reste que deux camps.
			// D-185 : Courte, Normale, Longue, jamais Tôt ni Tard. Pas de « Jamais » (D-237) : ici, c'est la fonte qui finit la partie ; sans elle, deux
			// pelotes bien gardées ne se départagent pas, et une partie doit tenir en trois minutes (T38).
			labels: { tot: 'Partie courte', normale: 'Partie normale', tard: 'Partie longue' },
			hints: { tot: 'Il faut attaquer tout de suite', normale: 'Le temps de prendre des nœuds', tard: 'Pour une partie plus longue' },
			inTurns: {
				hint: 'Surcharge : tour 9, 12 ou 15',
			},
		},
		objets: {
			type: 'choice',
			choices: ['aucune', 'rares', 'normal', 'foison'],
			default: 'normal',
			page: 'reglages',
			modes: ['battle', 'tours'],
			label: 'Boîtes',
			hint: 'Combien de boîtes arrivent',
			labels: { aucune: 'Aucune', rares: 'Peu', normal: 'Normal', foison: 'Beaucoup' },
			hints: { aucune: 'Rien que des troupes', rares: 'Un objet se fait attendre', normal: 'Une boîte, plusieurs preneurs', foison: 'Une boîte presque sans arrêt' },
			inTurns: { hint: 'Combien de boîtes en une partie', labels: { aucune: 'aucune', rares: '2 fois', normal: '3 fois', foison: '5 fois' } },
		},
		// Combien de boîtes, c'est l'option d'avant ; ce qu'il y a dedans, celle-ci (F41) : un objet qui déplaît se retire seul.
		sortes: {
			type: 'set',
			choices: ['manteau', 'grelot', 'de', 'epingle', 'elastique', 'double'],
			default: ['manteau', 'grelot', 'de', 'epingle', 'elastique', 'double'],
			min: 1,
			page: 'reglages',
			modes: ['battle', 'tours'],
			when: { objets: ['rares', 'normal', 'foison'] },
			label: 'Objets',
			hint: 'La partie en tire trois',
			labels: { manteau: 'Plus de vie', grelot: 'Plus vite', de: 'Pare-tirs', epingle: 'Court-jus', elastique: 'Anti-chute', double: 'En double' },
			hints: {
				manteau: '+3 de vie',
				grelot: 'Un tiers plus vite',
				de: 'Arrête 6 tirs de nœuds',
				epingle: '+1 de charge par coup',
				elastique: 'Ne tombe pas des ponts coupés',
				double: 'Une autre, à moitié prix',
			},
		},
		// NOTE 2026-12-29 (D-182, D-224) : chaque troupe est une case ; « Toutes, Sans Foreur, Sans Soudeur, Trois » empêchait d'ôter le Canon. Trois au
		// moins : à deux, l'une battrait toujours l'autre. compat traduit les réglages gardés d'avant.
		troupes: {
			type: 'set',
			choices: ['ourson', 'herisson', 'souriceau', 'belier', 'ver'],
			default: ['ourson', 'herisson', 'souriceau', 'belier', 'ver'],
			min: 3,
			page: 'reglages',
			modes: ['battle', 'tours'],
			label: 'Troupes',
			hint: 'Trois au moins, pour tous',
			labels: { ourson: 'Blindé', herisson: 'Canon', souriceau: 'Éclaireurs', belier: 'Foreur', ver: 'Soudeur' },
			hints: { ourson: 'Encaisse. Bat les Éclaireurs', herisson: 'Tire de loin. Bat les Blindés', souriceau: 'Trois, rapides. Battent le Canon', belier: 'Vide vite nœuds et piles', ver: 'Répare troupes, nœuds et pile' },
		},
		vol: {
			type: 'choice',
			choices: ['rien', 'quart', 'moitie', 'troisquarts', 'tout'],
			default: 'moitie',
			page: 'reglages',
			modes: ['battle', 'tours'],
			label: 'Charge volée',
			hint: 'Prise à plus gros que toi',
			labels: { rien: 'Rien', quart: 'Quart', moitie: 'Moitié', troisquarts: 'Trois quarts', tout: 'Tout' },
			hints: {
				rien: 'On vide, on ne garde rien',
				quart: 'Un peu de charge en retour',
				moitie: 'Attaquer recharge ta pile',
				troisquarts: 'Attaquer rend presque tout',
				tout: 'Tout ce que tu vides',
			},
		},
		chrono: {
			type: 'range',
			min: 4,
			max: 28,
			step: 4,
			default: 20,
			page: 'reglages',
			modes: ['tours'],
			label: 'Chrono',
			hint: 'Pour choisir tes 3 ordres',
			labels: { 4: '4 secondes', 8: '8 secondes', 12: '12 secondes', 16: '16 secondes', 20: '20 secondes', 24: '24 secondes', 28: '28 secondes' },
		},
		difficulte: {
			type: 'choice',
			choices: ['tranquille', 'vive', 'rude', 'terrible'],
			default: 'vive',
			page: 'reglages',
			modes: ['aventure'],
			label: 'Difficulté',
			hint: 'Combien de parasites, et leur vie',
			labels: { tranquille: 'Facile', vive: 'Normale', rude: 'Dure', terrible: 'Très dure' },
			hints: {
				// Aucun pourcentage : la difficulté se partage entre le nombre et la vie des Mites (NIV_FOULE, 52), un seul chiffre mentirait.
				tranquille: 'Moins de parasites, moins solides',
				vive: 'Autant de parasites que prévu',
				rude: 'Plus de parasites, plus solides',
				terrible: 'Encore plus de parasites, très solides',
			},
		},
		reste: {
			type: 'choice',
			choices: ['miette', 'noeud', 'demi'],
			default: 'noeud',
			page: 'mort',
			modes: ['battle', 'tours'],
			label: 'Mini-pile',
			hint: 'Ce qui te reste, pile perdue',
			labels: { miette: '4 de charge', noeud: '8 de charge', demi: '16 de charge' },
			hints: { miette: 'À deux joueurs, 6 de charge', noeud: 'À deux joueurs, 12 de charge', demi: 'À deux joueurs, 24 de charge' },
		},
		// J14 : une attente se dit en secondes ; un mot ne dirait pas combien de temps on regarde.
		// F32 : ce n'est pas l'option « Réapparition » du SDK. Ici on ne disparaît que sans pelote ni nœud, et l'attente se divise par deux ensuite.
		attente: {
			type: 'choice',
			choices: ['court', 'moyen', 'long'],
			default: 'moyen',
			page: 'mort',
			modes: ['battle'],
			// NOTE 2026-12 (2.16.0, D-614) : « Retour » seul est déjà le bouton « revenir en arrière » de l'écran, et une phrase n'a qu'une traduction.
			label: 'Retour en jeu',
			hint: 'Ton attente sans aucun nœud',
			labels: { court: '4 secondes', moyen: '8 secondes', long: '14 secondes' },
			hints: { court: "2 les fois d'après", moyen: "4 les fois d'après", long: "7 les fois d'après" },
		},
		/*
			* D-206 : ni Pelote, ni Énergie, ni Vitesse à régler en aventure. Ses 24 niveaux sont chiffrés pour des joueurs égaux (NIV_TIENT, 52) et le
			* record compte les niveaux tenus : partir plus fort serait une seconde Difficulté cachée, et deux records ne se compareraient plus.
			*/
		pelote: {
			type: 'range',
			min: 1,
			max: 5,
			default: 3,
			stat: 'laine',
			page: 'depart',
			modes: ['battle', 'tours'],
			label: 'Pile',
			hint: 'Ta charge au départ',
			labels: { 1: '18 de charge', 2: '24 de charge', 3: '30 de charge', 4: '38 de charge', 5: '46 de charge' },
		},
		energie: {
			type: 'range',
			min: 1,
			max: 5,
			default: 3,
			stat: 'energie',
			page: 'depart',
			modes: ['battle', 'tours'],
			label: 'Énergie',
			hint: 'Pour tes premières troupes',
			labels: { 1: "3 d'énergie", 2: "4 d'énergie", 3: "5 d'énergie", 4: "6 d'énergie", 5: "7 d'énergie" },
		},
		vitesse: {
			type: 'range',
			min: 1,
			max: 5,
			default: 3,
			stat: 'speed',
			page: 'depart',
			modes: ['battle'],
			label: 'Vitesse',
			hint: 'Ta vitesse sur les fils',
			labels: { 1: 'Très lente', 2: 'Lente', 3: 'Normale', 4: 'Rapide', 5: 'Très rapide' },
		},
		mouvements: {
			type: 'range',
			min: 1,
			max: 5,
			default: 3,
			stat: 'moves',
			page: 'depart',
			modes: ['tours'],
			label: 'Mouvements',
			hint: 'Nœuds et ponts par tour',
			labels: { 1: '1 arrêt', 2: '2 arrêts', 3: '3 arrêts', 4: '4 arrêts', 5: '5 arrêts' },
		},
	},
	sound: {
		// NOTE 2026-12 (D-615, Q11) : la salle des machines, comme à l'image. Un seul alphabet : bruit bref = relais, contacteur ou arc ; deux
		// triangles à un demi-ton = courant qui ronfle ; ce qui monte prend du courant, ce qui descend en perd. Ni onde carrée ni dents de scie
		// (une vieille console), aucune note forte tenue au-dessus de 1 000 Hz, sauf le métal (or, parade) ; notes sur fa, sol, la, do, ré, comme la musique et les places.
		recipes: {
			alarme: [['tone', 'triangle', 440, 440, 0, 0.24, 0.8], ['tone', 'triangle', 466.16, 466.16, 0, 0.24, 0.7], ['tone', 'triangle', 440, 440, 0.28, 0.24, 0.8], ['tone', 'triangle', 466.16, 466.16, 0.28, 0.24, 0.7], ['tone', 'triangle', 440, 415.3, 0.56, 0.5, 0.85], ['tone', 'triangle', 466.16, 440, 0.56, 0.5, 0.75], ['noise', 2500, 700, 0, 0.05, 0.5], ['noise', 2500, 700, 0.56, 0.06, 0.5]],
			file: [['tone', 'triangle', 783.99, 174.61, 0, 0.55, 0.8], ['tone', 'triangle', 830.61, 185, 0, 0.55, 0.6], ['noise', 9000, 2500, 0, 0.06, 0.7], ['noise', 8000, 2200, 0.09, 0.05, 0.6], ['noise', 7000, 1800, 0.21, 0.06, 0.6], ['noise', 5000, 700, 0.38, 0.2, 0.6]],
			deroule: [['noise', 11000, 900, 0, 0.3, 0.9], ['tone', 'triangle', 1046.5, 87.31, 0, 1.3, 0.75], ['tone', 'triangle', 1108.73, 92.5, 0.04, 1.3, 0.55], ['noise', 3000, 180, 0.1, 1.1, 0.5], ['tone', 'triangle', 146.83, 55, 1.2, 0.65, 0.9], ['noise', 1200, 90, 1.2, 0.55, 0.9], ['tone', 'triangle', 174.61, 164.81, 1.25, 0.7, 0.5], ['noise', 9000, 4000, 1.42, 0.05, 0.4]],
			sorti: [['tone', 'triangle', 523.25, 523.25, 0, 0.3, 0.55], ['tone', 'triangle', 440, 440, 0.28, 0.3, 0.55], ['tone', 'triangle', 349.23, 349.23, 0.56, 0.3, 0.6], ['tone', 'triangle', 261.63, 130.81, 0.84, 1, 0.75], ['noise', 2600, 500, 0, 0.06, 0.6], ['noise', 2200, 420, 0.28, 0.06, 0.6], ['noise', 1800, 340, 0.56, 0.06, 0.6], ['noise', 1100, 110, 0.84, 0.45, 0.7]],
			compte: [['noise', 5000, 1200, 0, 0.035, 0.8], ['tone', 'triangle', 1567.98, 783.99, 0, 0.03, 0.5], ['tone', 'triangle', 523.25, 523.25, 0.02, 0.28, 0.7], ['tone', 'triangle', 261.63, 261.63, 0.02, 0.34, 0.7], ['tone', 'sine', 1046.5, 1046.5, 0.02, 0.14, 0.35]],
			phase: [['noise', 1400, 200, 0, 0.14, 0.8], ['tone', 'triangle', 174.61, 174.61, 0, 0.8, 0.7], ['noise', 1600, 220, 0.22, 0.14, 0.8], ['tone', 'triangle', 261.63, 261.63, 0.22, 0.9, 0.65], ['noise', 6000, 250, 0.44, 0.25, 0.8], ['tone', 'triangle', 349.23, 349.23, 0.44, 1.3, 0.7], ['tone', 'triangle', 353, 353, 0.44, 1.2, 0.5], ['tone', 'triangle', 698.46, 698.46, 0.44, 0.9, 0.35]],
			folie: [['noise', 8000, 3000, 0, 0.07, 0.7], ['noise', 8500, 3000, 0.2, 0.07, 0.7], ['noise', 9000, 3000, 0.36, 0.07, 0.75], ['noise', 9500, 3000, 0.48, 0.07, 0.75], ['tone', 'triangle', 174.61, 587.33, 0, 0.85, 0.75], ['tone', 'triangle', 185, 622.25, 0.3, 0.45, 0.6], ['noise', 7000, 900, 0.64, 0.65, 0.8], ['tone', 'triangle', 587.33, 554.37, 0.66, 0.75, 0.75]],
			menace: [['tone', 'sine', 587.33, 1760, 0, 0.55, 0.55], ['tone', 'sine', 622.25, 1864.66, 0, 0.55, 0.45], ['tone', 'triangle', 880, 1567.98, 0.2, 0.26, 0.4], ['noise', 2500, 9000, 0, 0.45, 0.35], ['tone', 'triangle', 1567.98, 1480, 0.46, 0.09, 0.7], ['noise', 6000, 2500, 0.46, 0.03, 0.6], ['tone', 'triangle', 1567.98, 1480, 0.62, 0.12, 0.75], ['noise', 6000, 2500, 0.62, 0.03, 0.6]],
			coupe: [['noise', 900, 3500, 0, 0.11, 0.6], ['noise', 12000, 3500, 0.1, 0.09, 1], ['tone', 'triangle', 3135.96, 293.66, 0.1, 0.1, 0.7], ['noise', 10000, 5000, 0.23, 0.03, 0.7], ['tone', 'triangle', 293.66, 73.42, 0.2, 0.34, 0.85], ['noise', 1400, 180, 0.2, 0.18, 0.7], ['noise', 9000, 5000, 0.35, 0.03, 0.5]],
			recoud: [['noise', 11000, 6000, 0, 0.05, 0.6], ['tone', 'triangle', 349.23, 349.23, 0.01, 0.1, 0.55], ['noise', 11000, 6000, 0.12, 0.05, 0.6], ['tone', 'triangle', 440, 440, 0.13, 0.1, 0.55], ['noise', 11000, 6000, 0.24, 0.06, 0.6], ['tone', 'triangle', 587.33, 587.33, 0.25, 0.2, 0.6], ['tone', 'triangle', 293.66, 293.66, 0.25, 0.2, 0.45]],
			noue: [['noise', 4500, 1500, 0, 0.02, 0.6], ['noise', 4500, 1500, 0.06, 0.02, 0.6], ['tone', 'triangle', 261.63, 261.63, 0.1, 0.16, 0.65], ['tone', 'triangle', 349.23, 349.23, 0.2, 0.16, 0.65], ['noise', 1800, 250, 0.3, 0.12, 0.75], ['tone', 'triangle', 523.25, 523.25, 0.3, 0.45, 0.7], ['tone', 'triangle', 174.61, 174.61, 0.3, 0.45, 0.6], ['tone', 'triangle', 527.5, 527.5, 0.3, 0.4, 0.4]],
			perdu: [['noise', 9000, 1500, 0, 0.07, 0.7], ['tone', 'triangle', 440, 415.3, 0, 0.14, 0.7], ['tone', 'triangle', 349.23, 329.63, 0.14, 0.14, 0.7], ['tone', 'triangle', 220, 146.83, 0.28, 0.4, 0.85], ['tone', 'triangle', 233.08, 155.56, 0.28, 0.36, 0.55], ['noise', 1600, 200, 0.28, 0.25, 0.65]],
			lourd: [['tone', 'triangle', 130.81, 65.41, 0, 0.3, 0.85], ['noise', 700, 130, 0, 0.18, 0.7], ['tone', 'triangle', 392, 370, 0.02, 0.06, 0.4], ['tone', 'triangle', 146.83, 73.42, 0.3, 0.4, 0.85], ['noise', 600, 110, 0.3, 0.24, 0.7], ['tone', 'triangle', 392, 349.23, 0.32, 0.08, 0.4]],
			vif: [['tone', 'triangle', 293.66, 587.33, 0, 0.08, 0.7], ['tone', 'triangle', 329.63, 659.26, 0.09, 0.08, 0.7], ['tone', 'triangle', 349.23, 783.99, 0.18, 0.15, 0.75], ['tone', 'triangle', 174.61, 220, 0, 0.3, 0.5], ['noise', 5000, 2500, 0, 0.03, 0.45], ['noise', 5000, 2500, 0.09, 0.03, 0.45], ['noise', 5000, 2500, 0.18, 0.05, 0.45]],
			fleche: [['tone', 'triangle', 174.61, 440, 0, 0.17, 0.7], ['tone', 'triangle', 185, 466.16, 0, 0.17, 0.5], ['tone', 'triangle', 1174.66, 220, 0.17, 0.16, 0.7], ['noise', 8000, 1200, 0.17, 0.13, 0.6], ['tone', 'triangle', 293.66, 293.66, 0.2, 0.17, 0.5]],
			belier: [['tone', 'triangle', 261.63, 311.13, 0, 0.55, 0.75], ['tone', 'triangle', 279, 332, 0, 0.55, 0.65], ['noise', 3000, 1100, 0, 0.1, 0.6], ['noise', 3000, 1100, 0.1, 0.1, 0.6], ['noise', 3000, 1100, 0.2, 0.1, 0.6], ['noise', 3000, 1100, 0.3, 0.1, 0.6], ['noise', 3300, 700, 0.4, 0.2, 0.6]],
			aide: [['noise', 8000, 6000, 0, 0.5, 0.3], ['tone', 'triangle', 349.23, 349.23, 0, 0.35, 0.5], ['tone', 'triangle', 523.25, 523.25, 0.12, 0.35, 0.5], ['tone', 'sine', 880, 880, 0.24, 0.4, 0.5], ['tone', 'sine', 884, 884, 0.24, 0.4, 0.35]],
			choc1: [['noise', 1800, 300, 0, 0.09, 0.6], ['tone', 'triangle', 233.08, 116.54, 0, 0.09, 0.55], ['tone', 'sine', 1244.5, 1180, 0, 0.05, 0.25]],
			choc2: [['noise', 1600, 260, 0, 0.1, 0.6], ['tone', 'triangle', 207.65, 103.83, 0, 0.1, 0.55], ['tone', 'sine', 1108.73, 1050, 0, 0.055, 0.25]],
			choc3: [['noise', 2100, 340, 0, 0.08, 0.6], ['tone', 'triangle', 261.63, 130.81, 0, 0.08, 0.55], ['tone', 'sine', 1396.91, 1320, 0, 0.045, 0.25]],
			defait1: [['noise', 7000, 700, 0, 0.2, 0.5], ['tone', 'triangle', 440, 98, 0, 0.2, 0.55], ['noise', 9000, 5000, 0.11, 0.03, 0.4]],
			defait2: [['noise', 6500, 600, 0, 0.22, 0.5], ['tone', 'triangle', 392, 87.31, 0, 0.22, 0.55], ['noise', 8500, 5000, 0.13, 0.03, 0.4]],
			defait3: [['noise', 7600, 800, 0, 0.18, 0.5], ['tone', 'triangle', 493.88, 110, 0, 0.18, 0.55], ['noise', 9500, 5000, 0.09, 0.03, 0.4]],
			parade: [['noise', 6000, 2500, 0, 0.03, 0.6], ['tone', 'triangle', 587.33, 587.33, 0, 0.1, 0.55], ['tone', 'sine', 880, 880, 0.06, 0.3, 0.6], ['tone', 'sine', 1401, 1396, 0.06, 0.2, 0.4], ['tone', 'sine', 2392, 2380, 0.06, 0.1, 0.25], ['tone', 'triangle', 440, 440, 0.06, 0.2, 0.4]],
			boite: [['tone', 'triangle', 220, 293.66, 0, 0.5, 0.6], ['tone', 'triangle', 226, 301, 0, 0.5, 0.45], ['noise', 3500, 1200, 0, 0.03, 0.6], ['noise', 3500, 1200, 0.22, 0.03, 0.6], ['noise', 2500, 300, 0.45, 0.14, 0.7], ['tone', 'triangle', 587.33, 587.33, 0.45, 0.7, 0.6], ['tone', 'sine', 880, 880, 0.45, 0.6, 0.45], ['tone', 'triangle', 293.66, 293.66, 0.45, 0.5, 0.5]],
			shoot: [['noise', 9000, 3500, 0, 0.03, 0.45], ['tone', 'triangle', 783.99, 261.63, 0.015, 0.08, 0.5], ['noise', 7000, 4000, 0.06, 0.03, 0.35]],
			tir2: [['noise', 8500, 3500, 0, 0.03, 0.45], ['tone', 'triangle', 698.46, 233.08, 0.015, 0.085, 0.5], ['noise', 7000, 4000, 0.065, 0.03, 0.35]],
			tir3: [['noise', 9500, 3500, 0, 0.03, 0.45], ['tone', 'triangle', 880, 293.66, 0.015, 0.07, 0.5], ['noise', 7000, 4000, 0.05, 0.03, 0.35]],
			hit: [['noise', 8000, 300, 0, 0.15, 0.85], ['tone', 'triangle', 311.13, 103.83, 0, 0.18, 0.85], ['tone', 'triangle', 329.63, 110, 0, 0.18, 0.6], ['tone', 'triangle', 207.65, 196, 0.2, 0.09, 0.7], ['tone', 'triangle', 220, 207.65, 0.2, 0.09, 0.6], ['tone', 'triangle', 207.65, 196, 0.31, 0.09, 0.65], ['tone', 'triangle', 207.65, 155.56, 0.42, 0.2, 0.65], ['tone', 'triangle', 220, 164.81, 0.42, 0.2, 0.55]],
			coin: [['noise', 6000, 3000, 0, 0.015, 0.4], ['tone', 'sine', 1567.98, 1567.98, 0, 0.06, 0.45], ['tone', 'sine', 2349.32, 2349.32, 0.05, 0.13, 0.45], ['tone', 'sine', 3729, 3720, 0.05, 0.06, 0.2]],
			power: [['tone', 'triangle', 174.61, 698.46, 0, 0.28, 0.7], ['noise', 1500, 8000, 0, 0.24, 0.4], ['noise', 4000, 900, 0.24, 0.05, 0.7], ['tone', 'triangle', 698.46, 698.46, 0.24, 0.5, 0.6], ['tone', 'triangle', 349.23, 349.23, 0.24, 0.4, 0.5], ['tone', 'sine', 1046.5, 1046.5, 0.24, 0.5, 0.45], ['tone', 'sine', 1052, 1052, 0.24, 0.45, 0.3]],
			refus: [['noise', 1100, 300, 0, 0.06, 0.7], ['tone', 'triangle', 220, 207.65, 0, 0.09, 0.8], ['tone', 'triangle', 233.08, 220, 0, 0.09, 0.6], ['noise', 1100, 300, 0.12, 0.06, 0.7], ['tone', 'triangle', 196, 174.61, 0.12, 0.15, 0.85], ['tone', 'triangle', 207.65, 185, 0.12, 0.15, 0.6]],
			trie: [['noise', 5000, 2000, 0, 0.02, 0.5], ['tone', 'triangle', 1046.5, 880, 0, 0.025, 0.4], ['noise', 4000, 1500, 0.045, 0.02, 0.5], ['tone', 'triangle', 783.99, 659.26, 0.045, 0.03, 0.45]],
			cloche: [['noise', 3000, 700, 0, 0.05, 0.6], ['tone', 'triangle', 523.25, 523.25, 0, 0.16, 0.6], ['noise', 3000, 700, 0.14, 0.05, 0.6], ['tone', 'triangle', 698.46, 698.46, 0.14, 0.7, 0.7], ['tone', 'triangle', 349.23, 349.23, 0.14, 0.5, 0.5], ['tone', 'sine', 1396.91, 1396.91, 0.14, 0.4, 0.3]],
			mite: [['tone', 'triangle', 116.54, 146.83, 0, 0.7, 0.85], ['tone', 'triangle', 124, 156, 0, 0.7, 0.75], ['noise', 2500, 900, 0, 0.2, 0.45], ['noise', 1200, 3500, 0.25, 0.4, 0.45], ['tone', 'triangle', 164.81, 110, 0.65, 0.8, 0.9], ['tone', 'triangle', 175, 117, 0.65, 0.8, 0.75], ['tone', 'triangle', 466.16, 311.13, 0.65, 0.6, 0.5], ['noise', 3500, 500, 0.65, 0.65, 0.5]],
			sauf: [['noise', 2500, 700, 0, 0.04, 0.5], ['tone', 'triangle', 261.63, 261.63, 0, 0.18, 0.55], ['tone', 'triangle', 349.23, 349.23, 0.18, 0.18, 0.55], ['tone', 'triangle', 440, 440, 0.36, 0.22, 0.55], ['noise', 2200, 250, 0.56, 0.12, 0.6], ['tone', 'triangle', 523.25, 523.25, 0.56, 0.8, 0.55], ['tone', 'triangle', 349.23, 349.23, 0.56, 0.8, 0.5], ['tone', 'triangle', 174.61, 174.61, 0.56, 0.7, 0.5]],
			clic: [['noise', 3500, 1200, 0, 0.02, 0.55], ['tone', 'triangle', 440, 329.63, 0, 0.04, 0.55]],
			page: [['noise', 600, 2600, 0, 0.12, 0.45], ['noise', 2600, 600, 0.1, 0.14, 0.45], ['tone', 'triangle', 174.61, 146.83, 0.2, 0.06, 0.45]],
			choix: [['noise', 4500, 1500, 0, 0.03, 0.55], ['tone', 'triangle', 349.23, 349.23, 0.01, 0.06, 0.5], ['noise', 4500, 1500, 0.09, 0.03, 0.55], ['tone', 'triangle', 523.25, 523.25, 0.1, 0.15, 0.5], ['tone', 'triangle', 528, 528, 0.1, 0.15, 0.35]],
			mise: [['tone', 'sine', 1174.66, 1160, 0, 0.05, 0.45], ['noise', 5000, 2000, 0, 0.02, 0.45], ['tone', 'sine', 1760, 1740, 0.06, 0.08, 0.45], ['noise', 5000, 2000, 0.06, 0.03, 0.45]],
			cagnotte: [['tone', 'sine', 1046.5, 1046.5, 0, 0.06, 0.45], ['tone', 'sine', 1174.66, 1174.66, 0.07, 0.06, 0.45], ['tone', 'sine', 1396.91, 1396.91, 0.14, 0.06, 0.45], ['tone', 'sine', 1760, 1760, 0.21, 0.06, 0.45], ['tone', 'triangle', 698.46, 698.46, 0.28, 0.4, 0.5], ['tone', 'sine', 1396.91, 1396.91, 0.28, 0.4, 0.4], ['noise', 5000, 2500, 0, 0.3, 0.3]],
			grade: [['tone', 'triangle', 261.63, 261.63, 0, 0.14, 0.5], ['tone', 'triangle', 349.23, 349.23, 0.12, 0.14, 0.5], ['tone', 'triangle', 440, 440, 0.24, 0.14, 0.5], ['noise', 2500, 400, 0.36, 0.08, 0.5], ['tone', 'triangle', 698.46, 698.46, 0.36, 0.7, 0.5], ['tone', 'triangle', 349.23, 349.23, 0.36, 0.7, 0.45], ['tone', 'triangle', 523.25, 523.25, 0.36, 0.6, 0.4]],
			blip: [['noise', 5000, 2500, 0, 0.015, 0.45], ['tone', 'triangle', 523.25, 523.25, 0, 0.09, 0.55], ['tone', 'triangle', 1046.5, 1046.5, 0, 0.04, 0.3]],
			win: [['noise', 1600, 200, 0, 0.14, 0.6], ['tone', 'triangle', 349.23, 349.23, 0, 0.32, 0.6], ['tone', 'triangle', 440, 440, 0.3, 0.32, 0.6], ['noise', 5000, 250, 0.6, 0.25, 0.7], ['tone', 'triangle', 698.46, 698.46, 0.6, 1.3, 0.6], ['tone', 'triangle', 523.25, 523.25, 0.6, 1.3, 0.55], ['tone', 'triangle', 174.61, 174.61, 0.6, 1.3, 0.65], ['tone', 'triangle', 702, 702, 0.6, 1, 0.35]],
			lose: [['tone', 'triangle', 440, 440, 0, 0.3, 0.55], ['noise', 1400, 250, 0, 0.08, 0.4], ['tone', 'triangle', 349.23, 349.23, 0.3, 0.3, 0.55], ['tone', 'triangle', 293.66, 146.83, 0.6, 0.95, 0.65], ['tone', 'triangle', 220, 110, 0.6, 0.95, 0.5], ['noise', 900, 120, 0.6, 0.6, 0.5]],
		},
		prio: { alarme: 5, file: 5, deroule: 5, compte: 5, phase: 5, folie: 5, menace: 5, cloche: 5, coupe: 4, noue: 4, perdu: 4, sorti: 4, mite: 4, hit: 3, lourd: 3, vif: 3, fleche: 3, belier: 3, aide: 3, parade: 3, power: 3, refus: 3, sauf: 3, boite: 3, recoud: 2, choc1: 1, choc2: 1, choc3: 1, defait1: 2, defait2: 2, defait3: 2, coin: 2, trie: 1, shoot: 1, tir2: 1, tir3: 1, clic: 1, page: 1, choix: 1, mise: 2, cagnotte: 2, grade: 2, blip: 2, win: 4, lose: 4 },
		gain: { alarme: 1, file: 1, deroule: 2, menace: 1, compte: 3, folie: 2, cloche: 2, boite: 2, noue: 2, perdu: 2, mite: 2, coupe: 1, hit: 1, choc1: 2, choc2: 2, choc3: 2, defait1: 2, defait2: 2, defait3: 2, shoot: 3, tir2: 3, tir3: 3, trie: 4, coin: -1, recoud: -2, clic: 5, page: 3, blip: 4, mise: 2, refus: 1 },
		music: { lobby: 'noeuds-lobby.mp3', menu: 'noeuds-menu.mp3', play: 'noeuds-play.mp3', tense: 'noeuds-tense.mp3', podium: 'noeuds-podium.mp3' },
		// Points de reprise : recopiés de la sortie de outils/musique.js, jamais tapés à la main.
		loops: { lobby: [0.3, 53.633], menu: [0.3, 34.586], play: [0.3, 138.222], tense: [0.3, 69.511] },
		credits: [
			{
				file: 'noeuds-lobby.mp3',
				title: 'Le poste de nuit',
				author: 'The Arcadian',
				source: 'https://thearcadians.io/jeux/sac-de-noeuds.html',
				license: 'CC0-1.0',
			},
			{
				file: 'noeuds-menu.mp3',
				title: 'Mise en service',
				author: 'The Arcadian',
				source: 'https://thearcadians.io/jeux/sac-de-noeuds.html',
				license: 'CC0-1.0',
			},
			{
				file: 'noeuds-play.mp3',
				title: 'Sous tension',
				author: 'The Arcadian',
				source: 'https://thearcadians.io/jeux/sac-de-noeuds.html',
				license: 'CC0-1.0',
			},
			{
				file: 'noeuds-tense.mp3',
				title: "La machine s'emballe",
				author: 'The Arcadian',
				source: 'https://thearcadians.io/jeux/sac-de-noeuds.html',
				license: 'CC0-1.0',
			},
			{
				file: 'noeuds-podium.mp3',
				title: 'Le dernier nœud',
				author: 'The Arcadian',
				source: 'https://thearcadians.io/jeux/sac-de-noeuds.html',
				license: 'CC0-1.0',
			},
		],
	},
	howto: {
		aim: 'Vide les autres piles et reste le dernier',
		pad: { stick: 'Suivre les fils', a: 'Lâcher ou couper', b: 'Changer de troupe' },
		tips: ["Va sur un pont, attends l'ennemi, puis coupe", "Attaque la pile d'un joueur à court d'énergie"],
		/*
			* NOTE 2026-12-28 (Y53, D-337) : une ligne par chose, 24 lignes et 200 mots par mode, le nombre avec l'image. Cette liste et ses trois
			* panneaux faisaient 46 lignes et 573 mots, 57 et 632 en aventure ; personne n'y trouvait rien. Le reste est dit par le guide (78) à
			* l'instant où il sert. Chaque image item: a sa ligne (Z15) ; un état (libre, endormi, dernière vague) est un signe:, sans ligne.
			* Les objets valent tous pour la prochaine troupe : la fiche le dit quand on en tient un, l'aide ne le répète pas six fois.
			*/
		items: [
			{ art: 'item:triangle', kind: 'role', name: 'Qui bat qui', says: 'Sa proie prend 3 fois plus' },
			{ art: 'item:ourson', kind: 'role', group: 'Troupes', name: 'Blindé', says: '4 énergie. 14 de vie, il encaisse' },
			{ art: 'item:herisson', kind: 'role', name: 'Canon', says: '4 énergie. Tire de loin, 5 de vie' },
			{ art: 'item:souriceau', kind: 'role', name: 'Éclaireurs', says: '4 énergie. Trois, 2 de vie chacun' },
			{ art: 'item:belier', kind: 'role', name: 'Foreur', says: '4 énergie. 4 de charge par coup' },
			{ art: 'item:ver', kind: 'role', name: 'Soudeur', says: '2 énergie. Répare troupes, nœuds et pile' },
			{ art: 'item:forte-ourson', kind: 'role', name: 'Troupe forte', says: 'La première lâchée 3 fois' },
			{ art: 'item:pelote', kind: 'sol', name: 'Pile', says: "Ta base : sans charge, elle s'éteint" },
			{ art: 'item:mini', kind: 'sol', name: 'Mini-pile', says: "Pile perdue. Reprends tout à qui t'a vidé" },
			{ art: 'item:noeud', kind: 'sol', name: 'Nœud', says: "Pris : +2 énergie, il tire. Ton équipe y lâche aussi" },
			{ art: 'item:pont', kind: 'sol', name: 'Pont', says: 'Va dessus : 2 énergie pour le couper' },
			{ art: 'item:ciseaux', kind: 'sol', name: 'Couper', says: 'Pas sous ton équipe. Tomber : -50 % de vie' },
			{ art: 'item:fond1', kind: 'sol', name: 'Surcharge', says: 'Toutes les piles se vident. Le dernier chargé gagne' },
			{ art: 'item:energie', kind: 'tresor', name: 'Énergie', says: 'Paie tes troupes. 10 au plus' },
			{ art: 'item:boite', kind: 'tresor', name: 'Boîte', says: '3 coups : à qui en donne le plus' },
			{ art: 'item:paquet', kind: 'tresor', name: 'Colis', says: 'Prends son nœud' },
			{ art: 'item:piece', kind: 'tresor', name: "Pièce d'or", says: 'Pour ton compte. Dans colis et boîtes' },
			{ art: 'item:manteau', kind: 'bonus', name: 'Plus de vie', says: '3 de vie en plus' },
			{ art: 'item:grelot', kind: 'bonus', name: 'Plus vite', says: 'Un tiers plus vite' },
			{ art: 'item:de', kind: 'bonus', name: 'Pare-tirs', says: 'Arrête 6 tirs de nœud ou pile' },
			{ art: 'item:epingle', kind: 'bonus', name: 'Court-jus', says: '1 de charge en plus par coup' },
			{ art: 'item:elastique', kind: 'bonus', name: 'Anti-chute', says: 'Ne tombe pas des ponts coupés' },
			{ art: 'item:double', kind: 'bonus', name: 'En double', says: 'Une autre à moitié prix' },
		],
		titles: {
			'MAÎTRE DU RÉSEAU': 'A pris le plus de nœuds',
			CONTRE: 'A le plus souvent envoyé la bonne troupe',
			'COUPE-PONT': "A fait tomber le plus de troupes d'un pont",
			'À COUVERT': "A le plus tiré à l'abri d'un Blindé",
			VIDEUR: 'A ôté le plus de charge aux piles',
			VERROU: 'A le mieux défendu sa pile',
			RIPOSTE: 'A le mieux frappé juste après une défense',
			'SANS PERTE': "A perdu le moins d'énergie",
			'PREMIER SERVI': 'A ouvert le plus de boîtes',
			'DE JUSTESSE': 'A sauvé sa pile presque vide',
			'SANS PILE': 'A tenu le plus longtemps sans sa pile',
			RÉPARATEUR: 'A rendu le plus de charge',
			'RIEN À SIGNALER': 'Aucun chiffre au-dessus des autres',
		},
		shared: 'RIEN À SIGNALER',
	},
	init: jeuInit,
	stage: aveStage,
	turnStart: jeuTour,
	togetherEnd: jeuRevele,
	update: jeuUpdate,
	draw(s, g, a) { if (s.res) desTout(g, s, a) },
	bot(s, p, a) { return iaMain(s, p, a) },
	// Ce qu'on lit sans rien savoir du jeu : module 78 (SPEC §83).
	panel: lecFiche,
	moment: lecMoment,
	guide: lecConseil,
	marks: lecReperes,
	acts: lecGestes,
})
