// Données partagées par semaine.html et collections.html : raids et donjons, rotation hebdo, exotiques, accès Bungie.
const BKEY="1aeb5b6366b54ff88726be8ef35e3d98",BNET="https://www.bungie.net";
const ACTS=[
 ["desert-perpetual","r","The Desert Perpetual","Désert Perpétuel",4,"Koregos, The Worldline","https://destiny.wiki.gallery/images/e/e2/KoregosInfobox.jpg"],
 ["crotas-end","r","Crota's End","La Chute de Cropta",4,"Cropta","https://destiny.wiki.gallery/images/9/99/CrotaInfoboxD2.jpg"],
 ["deep-stone-crypt","r","Deep Stone Crypt","Crypte de la Pierre",6,"Taniks","https://destiny.wiki.gallery/images/7/7c/Taniks_the_Scarred.jpg"],
 ["vault-of-glass","r","Vault of Glass","Le Caveau de verre",7,"Athéon","https://destiny.wiki.gallery/images/a/aa/Destiny_2_Atheon.jpg"],
 ["kings-fall","r","King's Fall","La Chute du roi",8,"Oryx, le Roi des Corrompus","https://destiny.wiki.gallery/images/0/06/OryxKingsFall.jpg"],
 ["salvations-edge","r","Salvation's Edge","Orée du Salut",5,"Le Témoin","https://destiny.wiki.gallery/images/2/2a/WitnessInfobox.jpg"],
 ["root-of-nightmares","r","Root of Nightmares","Origine des Cauchemars",4,"Nezarec","https://destiny.wiki.gallery/images/b/bf/NezarecThumbnail.jpg"],
 ["vow-of-the-disciple","r","Vow of the Disciple","Serment du disciple",6,"Rhulk, disciple du Témoin","https://destiny.wiki.gallery/images/5/55/RhulkInfobox.jpg"],
 ["garden-of-salvation","r","Garden of Salvation","Jardin du Salut",4,"Esprit sacralisé","https://destiny.wiki.gallery/images/c/ce/Sanctified_Mind_Sol_Inherent.jpg"],
 ["last-wish","r","Last Wish","Dernier Vœu",6,"Le Cœur de Riven","https://destiny.wiki.gallery/images/3/33/Riven_face.jpg"],
 ["equilibrium","d","Equilibrium","Équilibre",3,"Dredgen Sere","https://destiny.wiki.gallery/images/7/75/DredgenSereInfo.jpg"],
 ["sundered-doctrine","d","Sundered Doctrine","Dogme fragmenté",3,"Kerrev","https://destiny.wiki.gallery/images/a/a5/Kerrev0.jpg"],
 ["spire-of-the-watcher","d","Spire of the Watcher","Flèche de la vigie",4,"Persys","https://destiny.wiki.gallery/images/9/93/PersysInfobox.jpg"],
 ["vespers-host","d","Vesper's Host","Hôte Vesper",4,"La Marionnettiste infectée","https://destiny.wiki.gallery/images/3/31/CorruptedPuppeteerInfo.jpg"],
 ["warlords-ruin","d","Warlord's Ruin","Ruine de la Guerrière",5,"Vengeance de Hefnd","https://destiny.wiki.gallery/images/9/9f/HefndVengeanceInfo.jpg"],
 ["ghosts-of-the-deep","d","Ghosts of the Deep","Fantômes des Profondeurs",4,"Šimmumah ur-Nokru","https://destiny.wiki.gallery/images/b/b2/Simmumah.jpg"],
 ["duality","d","Duality","Dualité",4,"Cauchemar de Caiatl","https://destiny.wiki.gallery/images/5/57/Nightmare_of_Caiatl.jpg"],
 ["grasp-of-avarice","d","Grasp of Avarice","Étreinte de l'avarice",6,"Capitaine Avarokk","https://destiny.wiki.gallery/images/d/dc/Avarokk_infobox.jpg"],
 ["prophecy","d","Prophecy","Prophétie",6,"Écho de Kall","https://destiny.wiki.gallery/images/2/2e/KellEcho.jpg"],
 ["pit-of-heresy","d","Pit of Heresy","Fosse de l'hérésie",5,"Zulmak","https://destiny.wiki.gallery/images/e/ee/Zulmak_Instrument_of_Torment.jpg"],
 ["shattered-throne","d","The Shattered Throne","Le Trône brisé",5,"Dûl Incaru, l'Éternel renouveau","https://destiny.wiki.gallery/images/7/74/Dul_Incaru_the_Eternal_Return.jpg"]

].map(([id,t,en,fr,n,boss,img])=>({id,t,en,fr,n,boss,img}));
const byId=Object.fromEntries(ACTS.map(a=>[a.id,a]));
// Rotation hebdo relevée sur kyberscorner.com (juillet à décembre 2026) : cycle de 9 semaines pour les raids,
// 10 semaines pour les donjons. Semaine 0 = reset du mardi 1er septembre 2026. Le jeu est figé depuis juin 2026.
const RAIDS=[["crotas-end","vault-of-glass"],["salvations-edge","vow-of-the-disciple"],["kings-fall","last-wish"],["root-of-nightmares","garden-of-salvation"],["crotas-end","deep-stone-crypt"],["salvations-edge","vault-of-glass"],["vow-of-the-disciple","last-wish"],["kings-fall","garden-of-salvation"],["root-of-nightmares","deep-stone-crypt"]];
const DUNGEONS=[["ghosts-of-the-deep","prophecy"],["warlords-ruin","grasp-of-avarice"],["vespers-host","duality"],["sundered-doctrine","spire-of-the-watcher"],["ghosts-of-the-deep","shattered-throne"],["warlords-ruin","pit-of-heresy"],["vespers-host","prophecy"],["sundered-doctrine","grasp-of-avarice"],["duality","shattered-throne"],["spire-of-the-watcher","pit-of-heresy"]];
const WEEK=6048e5,ANCHOR=Date.UTC(2026,8,1,9,0); // mardi 9 h, heure du Pacifique (18 h à Paris)
// Heure murale de Los Angeles d'un instant, exprimée comme un faux instant UTC.
function laWall(t){const p={};for(const x of new Intl.DateTimeFormat("en-US",{timeZone:"America/Los_Angeles",hourCycle:"h23",year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric"}).formatToParts(new Date(t)))p[x.type]=+x.value;return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute)}
function fromWall(w){let t=w+8*36e5;t+=w-laWall(t);return t} // heure murale LA -> instant réel
const curIdx=()=>Math.floor((laWall(Date.now())-ANCHOR)/WEEK);
const resetAt=i=>fromWall(ANCHOR+i*WEEK);
const EXO={"desert-perpetual":"Whirling Ovation","crotas-end":"Necrochasm","deep-stone-crypt":"Eyes of Tomorrow","vault-of-glass":"Vex Mythoclast","kings-fall":"Touch of Malice","salvations-edge":"Euphony","root-of-nightmares":"Conditional Finality","vow-of-the-disciple":"Collective Obligation","garden-of-salvation":"Divinity","last-wish":"One Thousand Voices","equilibrium":"Heirloom","sundered-doctrine":"Finality's Auger","spire-of-the-watcher":"Hierarchy of Needs","vespers-host":"Ice Breaker","warlords-ruin":"Buried Bloodline","ghosts-of-the-deep":"The Navigator","duality":"Heartshadow","grasp-of-avarice":"Gjallarhorn","pit-of-heresy":"Xenophage","shattered-throne":"Wish-Ender"};
const CLASSN=["titan","hunter","warlock"];
function tok(){try{const t=JSON.parse(localStorage.getItem("btok")||sessionStorage.getItem("btok")||"null");return t&&t.exp>Date.now()?t:null}catch(e){return null}}
async function bget(path,auth){const r=await fetch(BNET+"/Platform"+path,{headers:Object.assign({"X-API-Key":BKEY},auth&&tok()?{Authorization:"Bearer "+tok().access}:{})});const j=await r.json();if(j.ErrorCode!==1)throw new Error(j.Message||"Erreur Bungie");return j.Response}
async function pool(list,n,fn){let i=0;await Promise.all([...Array(n)].map(async()=>{while(i<list.length){const x=list[i++];try{await fn(x)}catch(e){}}}))}
// Compte Destiny principal du joueur connecté.
async function me(){const m=await bget("/User/GetMembershipsForCurrentUser/",true);const d=m.destinyMemberships.find(x=>x.membershipId===m.primaryMembershipId)||m.destinyMemberships[0];return {mt:d.membershipType,mid:d.membershipId}}
const norm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/^the /,"").replace(/[’']/g,"'");
// Raid ou donjon cité dans un texte anglais (nom d'activité, source d'un objet).
function actIn(text){const n=norm(text);if(!n)return null;for(const a of ACTS)if(n.includes(norm(a.en)))return a.id;return null}
// Déjà connecté une fois mais jeton expiré (il dure une heure) : on repasse par Bungie tout seul, puis retour sur cette page.
function autoLogin(page){try{if(!tok()&&localStorage.getItem("bwas")&&Date.now()-(+localStorage.getItem("btry")||0)>120000){location.replace("./?login="+page);return true}}catch(e){}return false}
