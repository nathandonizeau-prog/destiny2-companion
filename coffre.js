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
const V={mt:0,chars:[],items:new Map()};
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
  for(const it of ((prof.profileInventory||{}).data||{}).items||[])if(it.itemInstanceId)all.push({it,loc:"Coffre",eq:false,cid:null});
  for(const [cid,inv] of Object.entries((prof.characterInventories||{}).data||{}))for(const it of inv.items)if(it.itemInstanceId)all.push({it,loc:CLSFR2[chars[cid].classType]||"Perso",eq:false,cid});
  for(const [cid,inv] of Object.entries((prof.characterEquipment||{}).data||{}))for(const it of inv.items)if(it.itemInstanceId)all.push({it,loc:CLSFR2[chars[cid].classType]||"Perso",eq:true,cid});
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
  V.mt=mt;V.chars=Object.values(chars).sort((p,q)=>new Date(q.dateLastPlayed||0)-new Date(p.dateLastPlayed||0));V.items=new Map();
  for(const g of wOut)for(const x of g.cands)V.items.set(x.it.itemInstanceId,x);for(const {x} of aOut)V.items.set(x.it.itemInstanceId,x);
  V.w=wOut;V.a=aOut;renderVault(box,wOut,aOut);
}
function vTile(x,sub){return `<div class="it" data-iid="${esc(x.it.itemInstanceId)}"><img alt="" loading="lazy" src="${x.d.displayProperties.icon?BNET+esc(x.d.displayProperties.icon):""}"><div><b>${esc(x.d.displayProperties.name)}</b><small>${esc(sub)}</small><button class="sm ghost vlock" data-vlock="${esc(x.it.itemInstanceId)}">🔒 Garder (verrouiller)</button></div></div>`}
function renderVault(box,wOut,aOut){
  const nW=wOut.reduce((s,g)=>s+g.cands.length,0);
  box.innerHTML=`<p class="sum">Suggestions seulement : Bungie ne permet pas aux sites de démanteler. « Garder » verrouille l'objet en jeu (il n'apparaîtra plus ici). Pour trier vite en jeu, regroupe tout le reste sur un perso et démantèle à la suite.</p>
  ${V.items.size?`<div class="vgrp"><label for="vchar">Regrouper les objets proposés sur</label><select id="vchar">${V.chars.map(c=>`<option value="${esc(c.characterId)}">${esc(CLSFR2[c.classType]||"Perso")} (${c.light||""})</option>`).join("")}</select><button class="pri sm" id="vmove">Regrouper</button><span class="hint2">Les armures vont sur un perso de leur classe. 9 objets maximum par emplacement sur un perso.</span><ul id="vlog" class="eql"></ul></div>`:""}
  <div class="box"><h3>Armes en double <small>${nW} suggestion${nW>1?"s":""}</small></h3>
  ${wOut.length?wOut.sort((p,q)=>p.name.localeCompare(q.name)).map(g=>`<p class="vg">${esc(g.name)} <small>${esc(g.type||"")} · ${g.total} exemplaires, ${g.cands.length} proposé${g.cands.length>1?"s":""}</small></p><div class="its">${g.cands.map(x=>vTile(x,`${x.loc} · ${x.pw}${x.perks&&x.perks.length?" · "+x.perks.join(", "):""}`)).join("")}</div>`).join(""):`<p class="done">Rien à proposer : pas de doublon sans god roll.</p>`}</div>
  <div class="box"><h3>Armures battues <small>${aOut.length} suggestion${aOut.length>1?"s":""}</small></h3>
  ${aOut.length?`<div class="its">${aOut.map(({x,better})=>vTile(x,`${CLSFR2[x.d.classType]||""} · ${ABUCKETS[x.d.inventory.bucketTypeHash>>>0]} · ${x.loc} · stats ${x.s.join("/")} · battue par ${better.d.displayProperties.name} (${better.s.join("/")}, ${better.loc})`)).join("")}</div><p class="hint2">Stats dans l'ordre : ${STATS6.map(s=>s[1]).join(", ")}.</p>`:`<p class="done">Rien à proposer : aucune pièce n'est battue par une autre du même set.</p>`}</div>`;
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function bpost(path,body){
  for(let i=0;i<4;i++){
    const r=await fetch(BNET+"/Platform"+path,{method:"POST",headers:{"X-API-Key":BKEY,Authorization:"Bearer "+tok().access,"Content-Type":"application/json"},body:JSON.stringify(body)});
    const j=await r.json();if(j.ErrorCode===1)return j.Response;
    if(j.ThrottleSeconds>0||j.ErrorCode===36||j.ErrorCode===51){await sleep(1000*Math.max(1,j.ThrottleSeconds||1));continue}
    if(/scope/i.test(j.ErrorStatus||"")||j.ErrorCode===99||j.ErrorCode===2124)throw new Error("l'appli n'a pas le droit d'agir sur ton inventaire (coche « Move or equip Destiny gear » dans ton appli Bungie, puis reconnecte-toi)");
    throw new Error(/NoRoom/i.test(j.ErrorStatus||"")?"plus de place sur ce perso":(j.Message||j.ErrorStatus||"erreur Bungie"));
  }
  throw new Error("Bungie limite les actions, réessaie dans un instant");
}
async function lockItem(iid,btn){
  const x=V.items.get(iid);if(!x)return;btn.disabled=true;btn.textContent="Verrouillage…";
  try{await bpost("/Destiny2/Actions/Items/SetLockState/",{state:true,itemId:iid,characterId:x.cid||V.chars[0].characterId,membershipType:V.mt});
    V.items.delete(iid);const el=btn.closest(".it");el.style.opacity=".45";btn.textContent="🔒 Verrouillé : gardé";}
  catch(e){btn.disabled=false;btn.textContent="🔒 Garder (verrouiller)";alertLine(`${x.d.displayProperties.name} : ${e.message}`)}
}
function alertLine(t){const l=$("vlog");if(l)l.insertAdjacentHTML("beforeend",`<li class="todo">${esc(t)}</li>`)}
async function moveAll(target,btn){
  const log=$("vlog");log.innerHTML="";const say=(t,bad)=>log.insertAdjacentHTML("beforeend",`<li class="${bad?"todo":""}">${esc(t)}</li>`);
  btn.disabled=true;let ok=0,ko=0,skip=0;
  const tc=V.chars.find(c=>c.characterId===target);
  for(const x of V.items.values()){
    // Armure : sur un perso de sa classe (le choisi s'il convient, sinon le plus récent de cette classe).
    let dest=target;
    if(x.d.itemType===2&&x.d.classType!==3&&x.d.classType!==tc.classType){const c=V.chars.find(c=>c.classType===x.d.classType);if(!c){skip++;continue}dest=c.characterId}
    if(x.cid===dest){skip++;continue}
    try{
      if(x.cid){await bpost("/Destiny2/Actions/Items/TransferItem/",{itemReferenceHash:x.it.itemHash,stackSize:1,transferToVault:true,itemId:x.it.itemInstanceId,characterId:x.cid,membershipType:V.mt});x.cid=null;x.loc="Coffre";await sleep(200)}
      await bpost("/Destiny2/Actions/Items/TransferItem/",{itemReferenceHash:x.it.itemHash,stackSize:1,transferToVault:false,itemId:x.it.itemInstanceId,characterId:dest,membershipType:V.mt});
      x.cid=dest;x.loc=CLSFR2[V.chars.find(c=>c.characterId===dest).classType];ok++;await sleep(200);
    }catch(e){ko++;say(`${x.d.displayProperties.name} : ${e.message}`,true);if(/droit/.test(e.message))break}
  }
  say(`${ok} objet(s) déplacé(s)${skip?`, ${skip} déjà en place`:""}${ko?`, ${ko} non déplacé(s)`:""}. Tu peux les démanteler à la suite en jeu.`,ko>0);
  btn.disabled=false;
}
$("vault").addEventListener("click",e=>{
  const l=e.target.closest("[data-vlock]");if(l)return lockItem(l.dataset.vlock,l);
  if(e.target.id==="vmove")return moveAll($("vchar").value,e.target);
});
$("vault-go").onclick=async e=>{
  const box=$("vault");e.target.disabled=true;
  try{if(!tok()){box.innerHTML=`<p class="hint">Connecte-toi d'abord avec Bungie (bouton en haut de la page).</p>`;return}await analyzeVault(box)}
  catch(err){box.innerHTML=`<p class="todo">Analyse impossible : ${esc(err instanceof TypeError?"Bungie ne répond pas. Réessaie dans un instant.":err.message)}</p>`}
  finally{e.target.disabled=false}
};
})();
