// Nettoyage du coffre : SUGGESTIONS seulement, le site ne démantèle jamais rien.
// Règles validées par Nate (2026-12-07) :
// 1. aucune action, juste une liste ; 2. jamais verrouillé, fabriqué, exotique, équipé (ni chef-d'œuvre, par prudence) ;
// 3. une arme n'est proposée que si tu en as plusieurs exemplaires, et jamais le dernier ;
// 4. toute arme qui a un god roll de la wishlist communautaire DIM, ou un perk amélioré, est protégée ;
// 5. une armure n'est proposée que si une autre pièce du même perso, du même emplacement et du même set la bat ou l'égale partout.
(()=>{
// Autonome : utilisé sur la page Builds (index.html), sans d2data.js.
const BKEY="1aeb5b6366b54ff88726be8ef35e3d98",BNET="https://www.bungie.net";
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function tok(){try{const t=JSON.parse(localStorage.getItem("btok")||sessionStorage.getItem("btok")||"null");return t&&t.exp>Date.now()?t:null}catch(e){return null}}
async function bget(path,auth){const r=await fetch(BNET+"/Platform"+path,{headers:Object.assign({"X-API-Key":BKEY},auth&&tok()?{Authorization:"Bearer "+tok().access}:{})});const j=await r.json();if(j.ErrorCode!==1)throw new Error(j.Message||"Erreur Bungie");return j.Response}
async function pool(list,n,fn){let i=0;await Promise.all([...Array(n)].map(async()=>{while(i<list.length){const x=list[i++];try{await fn(x)}catch(e){}}}))}
async function me(){const m=await bget("/User/GetMembershipsForCurrentUser/",true);const d=m.destinyMemberships.find(x=>x.membershipId===m.primaryMembershipId)||m.destinyMemberships[0];return {mt:d.membershipType,mid:d.membershipId}}
const WBUCKETS=new Set([1498876634,2465295065,953998645]);
const ABUCKETS={3448274439:"Casque",3551918588:"Gantelets",14239492:"Torse",20886954:"Jambes",1585787867:"Objet de classe"};
const STATS6=[[392767087,"Santé"],[4244567218,"Corps à corps"],[1735777505,"Grenade"],[144602215,"Super"],[1943323491,"Classe"],[2996146975,"Armes"]];
const CLSFR2=["Titan","Chasseur","Arcaniste"];
const DEF={};
const idef=h=>DEF[h>>>=0]=DEF[h]||bget(`/Destiny2/Manifest/DestinyInventoryItemDefinition/${h}/?lc=fr`);
let WL=null;
async function wishlist(){
  if(WL)return WL;
  const txt=await fetch("data/wishlist.txt").then(r=>{if(!r.ok)throw new Error("liste des god rolls introuvable");return r.text()});
  const lines=txt.split("\n").filter(l=>l&&l[0]!=="#");
  const perks=lines[0].split(",").map(Number);
  WL=new Map();
  for(const l of lines.slice(1)){const i=l.indexOf(":");WL.set(+l.slice(0,i),l.slice(i+1).split("|").map(r=>r.split(".").map(x=>perks[parseInt(x,16)])))}
  return WL;
}
// Une arme est un god roll si l'un des rolls de la wishlist (pour cette arme ou pour toutes, item -69420) est entièrement dans ses perks possibles.
function isGod(hash,avail){for(const k of [hash>>>0,-69420]){for(const r of (WL.get(k)||[]))if(r.every(p=>avail.has(p)))return true}return false}

async function analyzeVault(box){
  box.innerHTML=`<p class="load">Lecture de ton coffre et de tes personnages…</p>`;
  const [{mt,mid}]=await Promise.all([me(),wishlist()]);
  const prof=await bget(`/Destiny2/${mt}/Profile/${mid}/?components=102,200,201,205,300,304,305,310`,true);
  const chars=prof.characters.data;
  const all=[];
  for(const it of ((prof.profileInventory||{}).data||{}).items||[])if(it.itemInstanceId)all.push({it,loc:"Coffre",eq:false});
  for(const [cid,inv] of Object.entries((prof.characterInventories||{}).data||{}))for(const it of inv.items)if(it.itemInstanceId)all.push({it,loc:CLSFR2[chars[cid].classType]||"Perso",eq:false});
  for(const [cid,inv] of Object.entries((prof.characterEquipment||{}).data||{}))for(const it of inv.items)if(it.itemInstanceId)all.push({it,loc:CLSFR2[chars[cid].classType]||"Perso",eq:true});
  const ins=((prof.itemInstances||{}).data)||{},stats=(((prof.itemComponents||{}).stats||{}).data)||{},socks=(((prof.itemComponents||{}).sockets||{}).data)||{},reus=(((prof.itemComponents||{}).reusablePlugs||{}).data)||{};
  let n=0;
  await pool(all,8,async x=>{x.d=await idef(x.it.itemHash);if(++n%60===0)box.innerHTML=`<p class="load">Analyse des objets… ${n} / ${all.length}</p>`});
  const st=x=>x.it.state||0;
  const safeBase=x=>!(st(x)&1)&&!(st(x)&8)&&!(st(x)&4)&&!x.eq&&(x.d.inventory||{}).tierType!==6;
  // ---- Armes ----
  const weapons=all.filter(x=>x.d.itemType===3&&WBUCKETS.has((x.d.inventory||{}).bucketTypeHash>>>0));
  const byName={};for(const x of weapons)(byName[x.d.displayProperties.name]=byName[x.d.displayProperties.name]||[]).push(x);
  const wOut=[];
  for(const [name,list] of Object.entries(byName)){
    if(list.length<2)continue;
    const cands=[];
    for(const x of list){
      if(!safeBase(x))continue;
      const iid=x.it.itemInstanceId,avail=new Set();
      for(const s of (socks[iid]||{}).sockets||[])if(s.plugHash)avail.add(s.plugHash>>>0);
      for(const opts of Object.values((reus[iid]||{}).plugs||{}))for(const p of opts)avail.add(p.plugItemHash>>>0);
      if(isGod(x.it.itemHash,avail)){x.god=true;continue}
      // Perks améliorés : protégés (la wishlist ne connaît que les versions de base).
      const cur=((socks[iid]||{}).sockets||[]).map(s=>s.plugHash).filter(Boolean);
      const pd=await Promise.all(cur.map(h=>idef(h).catch(()=>null)));
      if(pd.some(p=>p&&/amélioré|enhanced/i.test(p.itemTypeDisplayName||"")))continue;
      x.perks=pd.filter(p=>p&&p.plug&&p.plug.plugCategoryIdentifier==="frames").map(p=>p.displayProperties.name).filter(Boolean);
      x.pw=((ins[iid]||{}).primaryStat||{}).value||0;
      cands.push(x);
    }
    if(!cands.length)continue;
    // Jamais le dernier : si tous les exemplaires sont proposables, on garde celui qui a la meilleure puissance.
    if(cands.length===list.length)cands.sort((p,q)=>q.pw-p.pw).shift();
    if(cands.length)wOut.push({name,total:list.length,cands,icon:list[0].d.displayProperties.icon,type:list[0].d.itemTypeDisplayName});
  }
  // ---- Armures ----
  const armor=all.filter(x=>x.d.itemType===2&&ABUCKETS[(x.d.inventory||{}).bucketTypeHash>>>0]&&(x.d.inventory||{}).tierType===5);
  for(const x of armor){const s=(stats[x.it.itemInstanceId]||{}).stats||{};x.s=STATS6.map(([h])=>(s[h]||{}).value||0);x.set=((x.d.equippingBlock||{}).equipableItemSetHash)||0}
  const aOut=[];
  for(const x of armor){
    if(!safeBase(x))continue;
    const key=y=>y!==x&&y.d.classType===x.d.classType&&y.d.inventory.bucketTypeHash===x.d.inventory.bucketTypeHash&&y.set===x.set;
    // Égalité parfaite : on ne propose qu'une des deux pièces (celle dont l'identifiant est le plus petit).
    const better=armor.find(y=>key(y)&&y.s.every((v,i)=>v>=x.s[i])&&(y.s.some((v,i)=>v>x.s[i])||y.it.itemInstanceId>x.it.itemInstanceId));
    if(better)aOut.push({x,better});
  }
  renderVault(box,wOut,aOut);
}
function vTile(x,sub){return `<div class="it"><img alt="" loading="lazy" src="${x.d.displayProperties.icon?BNET+esc(x.d.displayProperties.icon):""}"><div><b>${esc(x.d.displayProperties.name)}</b><small>${esc(sub)}</small></div></div>`}
function renderVault(box,wOut,aOut){
  const nW=wOut.reduce((s,g)=>s+g.cands.length,0);
  box.innerHTML=`<p class="sum">Suggestions seulement : le site ne démantèle rien. Vérifie chaque objet en jeu avant de le démanteler, et verrouille ce que tu veux garder pour qu'il n'apparaisse plus ici.</p>
  <div class="box"><h3>Armes en double <small>${nW} suggestion${nW>1?"s":""}</small></h3>
  ${wOut.length?wOut.sort((p,q)=>p.name.localeCompare(q.name)).map(g=>`<p class="vg">${esc(g.name)} <small>${esc(g.type||"")} · ${g.total} exemplaires, ${g.cands.length} proposé${g.cands.length>1?"s":""}</small></p><div class="its">${g.cands.map(x=>vTile(x,`${x.loc} · ${x.pw}${x.perks&&x.perks.length?" · "+x.perks.join(", "):""}`)).join("")}</div>`).join(""):`<p class="done">Rien à proposer : pas de doublon sans god roll.</p>`}</div>
  <div class="box"><h3>Armures battues <small>${aOut.length} suggestion${aOut.length>1?"s":""}</small></h3>
  ${aOut.length?`<div class="its">${aOut.map(({x,better})=>vTile(x,`${CLSFR2[x.d.classType]||""} · ${ABUCKETS[x.d.inventory.bucketTypeHash>>>0]} · ${x.loc} · stats ${x.s.join("/")} · battue par ${better.d.displayProperties.name} (${better.s.join("/")}, ${better.loc})`)).join("")}</div><p class="hint2">Stats dans l'ordre : ${STATS6.map(s=>s[1]).join(", ")}.</p>`:`<p class="done">Rien à proposer : aucune pièce n'est battue par une autre du même set.</p>`}</div>`;
}
$("vault-go").onclick=async e=>{
  const box=$("vault");e.target.disabled=true;
  try{if(!tok()){box.innerHTML=`<p class="hint">Connecte-toi d'abord avec Bungie (bouton en haut de la page).</p>`;return}await analyzeVault(box)}
  catch(err){box.innerHTML=`<p class="todo">Analyse impossible : ${esc(err instanceof TypeError?"Bungie ne répond pas. Réessaie dans un instant.":err.message)}</p>`}
  finally{e.target.disabled=false}
};
})();
