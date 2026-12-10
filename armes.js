// Armes : meilleurs perks JcE de toutes les armes (data/godrolls.json, tiré de la wishlist communautaire de DIM par tools/build-godrolls.py),
// stats à viser, et comparaison avec tes exemplaires (perk posé ou au choix). Noms, icônes et descriptions : manifeste Bungie, en français.
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const nk=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]/g,"");
const SUB={6:"Fusil automatique",7:"Fusil à pompe",8:"Mitrailleuse",9:"Canon à main",10:"Lance-roquettes",11:"Fusil à fusion",12:"Fusil de précision",13:"Fusil à impulsion",14:"Fusil d'éclaireur",17:"Pistolet",18:"Épée",22:"Fusil à fusion linéaire",23:"Lance-grenades",24:"Pistolet-mitrailleur",25:"Fusil à rayon",31:"Arc",33:"Glaive"};
// Conseil général par type (Claude) : stats que le canon, le chargeur et le chef-d'œuvre doivent pousser en JcE.
const ADV={"Canon à main":"Portée, Stabilité, Maniement","Fusil automatique":"Stabilité, Portée, Rechargement","Fusil à impulsion":"Portée, Stabilité, Maniement","Fusil d'éclaireur":"Portée, Maniement, Rechargement",
 "Pistolet-mitrailleur":"Stabilité, Portée, Maniement","Pistolet":"Portée, Maniement, Rechargement","Fusil à pompe":"Maniement, Rechargement, Portée","Fusil de précision":"Rechargement, Maniement, Assistance à la visée",
 "Fusil à fusion":"Rechargement, Portée, Stabilité","Fusil à fusion linéaire":"Rechargement, Maniement, Stabilité","Fusil à rayon":"Rechargement, Portée, Stabilité","Arc":"Rechargement, Maniement, Précision",
 "Glaive":"Rechargement, Maniement, Capacité de munitions","Épée":"Endurance de garde, Capacité de munitions, Vitesse d'attaque","Mitrailleuse":"Rechargement, Maniement, Capacité de munitions",
 "Lance-roquettes":"Vitesse du projectile, Rayon d'explosion, Maniement","Lance-grenades":"Vitesse du projectile, Rayon d'explosion, Rechargement"};
const PIN={"Rose":"Rose","Forbearance":"Forbearance","The Supremacy":"Supremacy","Apex Predator":"Apex Predator","CALUS Mini-Tool":"Calus Mini-Tool"};
const A={data:{},names:[],R:{},q:"",type:"",mine:false,pin:false,shown:40,busy:""};
let WD={},PD={},SRC={};try{WD=JSON.parse(localStorage.getItem("d2arm-w")||"{}");PD=JSON.parse(localStorage.getItem("d2arm-p")||"{}");SRC=JSON.parse(localStorage.getItem("d2arm-s")||"{}")}catch(e){}
let svT=null;const save=()=>{clearTimeout(svT);svT=setTimeout(()=>{try{localStorage.setItem("d2arm-w",JSON.stringify(WD));localStorage.setItem("d2arm-p",JSON.stringify(PD));localStorage.setItem("d2arm-s",JSON.stringify(SRC))}catch(e){}},400)};
async function wdef(h){if(!WD[h]){try{const d=await bget(`/Destiny2/Manifest/DestinyInventoryItemDefinition/${h}/?lc=fr`);WD[h]=[d.displayProperties.name||"",d.displayProperties.icon||"",SUB[d.itemSubType]||d.itemTypeDisplayName||"",(d.inventory||{}).tierType||0];save()}catch(e){return null}}return WD[h]}
async function pdef(h){if(!PD[h]){try{const d=await bget(`/Destiny2/Manifest/DestinyInventoryItemDefinition/${h}/?lc=fr`);PD[h]=[d.displayProperties.name||"",d.displayProperties.icon||"",d.itemTypeDisplayName||"",(d.displayProperties.description||"").slice(0,300)];save()}catch(e){return null}}return PD[h]}
// Où l'obtenir : texte « source » de l'objet de collection (manifeste, en français), essayé sur chaque version de l'arme.
async function srcOf(n){if(SRC[n]!=null)return;let out="";
  for(const h of A.data[n].h.slice(0,4)){try{const d=await bget(`/Destiny2/Manifest/DestinyInventoryItemDefinition/${h}/?lc=fr`);if(!d.collectibleHash)continue;
    const c=await bget(`/Destiny2/Manifest/DestinyCollectibleDefinition/${d.collectibleHash>>>0}/?lc=fr`);const t=String(c.sourceString||"").replace(/^\s*source\s*:\s*/i,"").trim();if(t){out=t;break}}catch(e){return}}
  SRC[n]=out;save()}
const typeOf=n=>{const w=A.data[n],d=WD[w.h[0]];return (d&&d[2])||w.t||""};
const frOf=n=>{const d=WD[A.data[n].h[0]];return (d&&d[0])||n};
function list(){const q=nk(A.q);return A.names.filter(n=>(!q||nk(n).includes(q)||nk(frOf(n)).includes(q))&&(!A.type||typeOf(n)===A.type)&&(!A.mine||A.R[n])&&(!A.pin||PIN[n]))}
function perk(h,hit,top){const p=PD[h];const nm=p?p[0]:"…";const tip=p?(p[0]+(p[3]?" — "+p[3]:"")):"";
  return `<span class="pk${hit?" ok":""}${top?" top":""}" tabindex="0" data-tip="${esc((top?"★ Meilleur choix : ":"")+tip)}" aria-label="${esc(nm)}">${p&&p[1]?`<img alt="" src="https://www.bungie.net${esc(p[1])}">`:`<i>${esc(nm.slice(0,2))}</i>`}</span>`}
function card(n){const w=A.data[n],d=WD[w.h[0]]||[],t=typeOf(n),r=A.R[n];const have=r?new Set(r.best.hits):new Set();
  const cols=w.c.map(c=>{const p=PD[c[0]];return `<div class="col"><small>${esc(p&&p[2]||"Perk")}</small><div>${c.map((h,i)=>perk(h,have.has(h),i===0)).join("")}</div></div>`}).join("");
  const stats=w.mw.length?`Chef-d'œuvre conseillé : <b>${esc(w.mw.join(" ou "))}</b>`:"";
  return `<div class="box"><div class="wh">${d[1]?`<img alt="" src="https://www.bungie.net${esc(d[1])}">`:`<span class="ph"></span>`}<div><h3>${esc(d[0]||n)}</h3><small>${esc(t)}${d[0]&&d[0]!==n?" · "+esc(n):""}</small>${SRC[n]?`<small class="drop">📍 ${esc(SRC[n])}</small>`:SRC[n]===""?`<small class="drop">📍 Source inconnue dans le manifeste</small>`:""}</div><span class="src">${esc(w.s)}</span></div>
  <div class="cols">${cols}</div>
  <p class="st">${stats}${stats&&ADV[t]?" · ":""}${ADV[t]?`Stats à viser (canon, chargeur) : ${esc(ADV[t])}`:""}</p>
  ${r?`<p class="cp${r.best.k===w.c.length?" full":""}">Ton meilleur exemplaire (${r.best.where}${r.n>1?`, sur ${r.n}`:""}) : <b>${r.best.k}/${w.c.length}</b> colonnes avec un perk conseillé</p>`:""}</div>`}
function render(){const l=list();const types=[...new Set(A.names.map(typeOf).filter(Boolean))].sort();
  const sel=$("ftype");if(sel.options.length-1!==types.length){const v=sel.value;sel.innerHTML=`<option value="">Tous les types</option>`+types.map(t=>`<option>${esc(t)}</option>`).join("");sel.value=v}
  $("sum").innerHTML=`<b>${l.length}</b> arme${l.length>1?"s":""}${A.busy?` · ${esc(A.busy)}`:""}`;
  const vis=l.slice(0,A.shown);$("list").innerHTML=vis.map(card).join("")+(l.length>A.shown?`<button id="more">Afficher plus</button>`:"");
  if($("more"))$("more").onclick=()=>{A.shown+=40;render();fill()};
  return vis}
// Noms, icônes et perks des cartes affichées.
let fillT=0;async function fill(){const me_=++fillT;const vis=list().slice(0,A.shown);
  await pool(vis.map(n=>A.data[n].h[0]).filter(h=>!WD[h]),4,wdef);if(me_!==fillT)return;render();
  await pool([...new Set(vis.flatMap(n=>A.data[n].c.flat()))].filter(h=>!PD[h]),4,pdef);if(me_!==fillT)return;render();
  await pool(vis.filter(n=>SRC[n]==null),4,srcOf);if(me_!==fillT)return;render()}
// En fond : types et noms français de toutes les armes (une seule fois, puis en cache), pour le filtre et la recherche.
async function bg(){const todo=A.names.map(n=>A.data[n].h[0]).filter(h=>!WD[h]);let d=0;
  await pool(todo,3,async h=>{await wdef(h);if(++d%50===0){A.busy=`Lecture des types ${d}/${todo.length}`;render()}});A.busy="";render()}
async function compare(){
  if(!tok()){$("gate").innerHTML=`<p>Connecte-toi avec Bungie pour comparer avec tes exemplaires. <a class="btn pri" href="./?login=armes">Se connecter avec Bungie</a></p>`;return}
  $("gate").innerHTML=`<p class="load">Lecture de tes armes…</p>`;
  const {mt,mid}=await me();const p=await bget(`/Destiny2/${mt}/Profile/${mid}/?components=102,201,205,305,310`,true);
  const all=[];const push=(it,where)=>{if(it.itemInstanceId)all.push({it,where})};
  for(const it of ((p.profileInventory||{}).data||{}).items||[])push(it,"au coffre");
  for(const inv of Object.values((p.characterInventories||{}).data||{}))for(const it of inv.items)push(it,"sur un perso");
  for(const inv of Object.values((p.characterEquipment||{}).data||{}))for(const it of inv.items)push(it,"équipé");
  const byH={};for(const n of A.names)for(const h of A.data[n].h)byH[h]=n;
  const so=((p.itemComponents||{}).sockets||{}).data||{},ru=((p.itemComponents||{}).reusablePlugs||{}).data||{};
  const cps={};for(const x of all){const n=byH[x.it.itemHash>>>0];if(n)(cps[n]=cps[n]||[]).push(x)}
  // Perk amélioré = autre hash, même nom : on compare aussi les noms.
  const plugs=new Set();for(const xs of Object.values(cps))for(const x of xs){const iid=x.it.itemInstanceId;((so[iid]||{}).sockets||[]).forEach(s=>s.plugHash&&plugs.add(s.plugHash>>>0));Object.values((ru[iid]||{}).plugs||{}).forEach(l=>l.forEach(q=>plugs.add(q.plugItemHash>>>0)))}
  const want=new Set(Object.keys(cps).flatMap(n=>A.data[n].c.flat()));
  await pool([...plugs,...want].filter(h=>!PD[h]),4,pdef);
  const pn=h=>nk((PD[h]||[])[0]);
  for(const [n,xs] of Object.entries(cps)){const w=A.data[n];let best=null;
    for(const x of xs){const iid=x.it.itemInstanceId;const ss=(so[iid]||{}).sockets||[],rp=(ru[iid]||{}).plugs||{};
      const opts=ss.map((s,i)=>[s.plugHash,...(rp[i]||[]).map(q=>q.plugItemHash)].filter(Boolean).map(h=>h>>>0));
      const names=new Set(opts.flat().map(pn).filter(Boolean)),hs=new Set(opts.flat());
      const hits=[];let k=0;for(const c of w.c){const got=c.filter(h=>hs.has(h)||(pn(h)&&names.has(pn(h))));if(got.length)k++;hits.push(...got)}
      if(!best||k>best.k)best={k,hits,where:x.where}}
    A.R[n]={best,n:xs.length}}
  $("gate").innerHTML="";$("fmine").disabled=false;render();fill();
}
(async()=>{
  if(autoLogin("armes"))return;
  try{A.data=await (await fetch("data/godrolls.json")).json()}catch(e){$("gate").innerHTML=`<p>Liste des armes indisponible.</p>`;return}
  A.names=Object.keys(A.data).sort((a,b)=>(PIN[b]?1:0)-(PIN[a]?1:0)||a.localeCompare(b));
  $("q").oninput=e=>{A.q=e.target.value;A.shown=40;render();fill()};
  $("ftype").onchange=e=>{A.type=e.target.value;A.shown=40;render();fill()};
  $("fmine").onclick=e=>{A.mine=!A.mine;e.target.setAttribute("aria-pressed",A.mine);A.shown=40;render();fill()};
  $("fpin").onclick=e=>{A.pin=!A.pin;e.target.setAttribute("aria-pressed",A.pin);A.shown=40;render();fill()};
  render();fill();
  try{await compare()}catch(e){$("gate").innerHTML=`<p>Comparaison indisponible : ${esc(e instanceof TypeError?"Bungie ne répond pas. Réessaie dans un instant.":e.message)}</p>`}
  bg();
})();
