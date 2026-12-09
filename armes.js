// Armes : god rolls JcE (godrolls.js) et comparaison avec les exemplaires du compte Bungie (perk posé ou au choix).
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const COL=["Canon","Chargeur","Trait 1","Trait 2","Origine"];
const nk=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]/g,"");
const NAMES=Object.keys(GOD).filter(n=>n!=="The Supremacy");
// Noms (anglais pour comparer, français pour afficher) des objets et des perks, gardés dans le navigateur.
let EN={},FR={};try{EN=JSON.parse(localStorage.getItem("d2arm-en")||"{}");FR=JSON.parse(localStorage.getItem("d2arm-fr")||"{}")}catch(e){}
const save=()=>{try{localStorage.setItem("d2arm-en",JSON.stringify(EN));localStorage.setItem("d2arm-fr",JSON.stringify(FR))}catch(e){}};
async function en(h){if(EN[h]==null){try{const d=await bget(`/Destiny2/Manifest/DestinyInventoryItemDefinition/${h}/?lc=en`);EN[h]=[d.displayProperties.name||"",d.itemType||0]}catch(e){return ["",0]}}return EN[h]}
async function fr(h){if(FR[h]==null){try{const d=await bget(`/Destiny2/Manifest/DestinyInventoryItemDefinition/${h}/?lc=fr`);FR[h]=[d.displayProperties.name||"",d.displayProperties.icon||""]}catch(e){return ["",""]}}return FR[h]}
function card(n,res){const g=GOD[n],f=FR[g.h]||[];const ok=res&&res.best?res.best.hit:[];
  return `<div class="box"><div class="wh">${f[1]?`<img alt="" src="https://www.bungie.net${esc(f[1])}">`:`<span class="ph"></span>`}<div><h3>${esc(f[0]||n)}</h3><small>${esc(g.t||"")}${f[0]&&f[0]!==n?" · "+esc(n):""}</small></div><a href="${esc(g.url)}" target="_blank" rel="noopener">${esc(g.src)}</a></div>
  <div class="gp">${g.c.map((alts,i)=>`<span><small>${COL[i]}</small>${alts.map(p=>{const hit=ok[i]&&ok[i].n===p;return `<i class="${hit?"ok":""}" title="${esc(p)}">${esc(hit&&ok[i].fr||p)}</i>`}).join(" <em>ou</em> ")}</span>`).join("")}${g.mw?`<span><small>Chef-d'œuvre</small><i>${esc(g.mw)}</i></span>`:""}</div>
  ${res?res.html:""}</div>`}
function render(R){$("list").innerHTML=NAMES.map(n=>card(n,R&&R[n])).join("")}
async function compare(){
  if(!tok()){$("gate").innerHTML=`<p>Connecte-toi avec Bungie pour comparer ces god rolls avec tes exemplaires. <a class="btn pri" href="./?login=armes">Se connecter avec Bungie</a></p>`;return}
  $("gate").innerHTML=`<p class="load">Lecture de tes armes…</p>`;
  const {mt,mid}=await me();
  const p=await bget(`/Destiny2/${mt}/Profile/${mid}/?components=102,201,205,305,310`,true);
  const all=[];const push=(it,where)=>{if(it.itemInstanceId)all.push({it,where})};
  for(const it of ((p.profileInventory||{}).data||{}).items||[])push(it,"au coffre");
  for(const inv of Object.values((p.characterInventories||{}).data||{}))for(const it of inv.items)push(it,"sur un perso");
  for(const inv of Object.values((p.characterEquipment||{}).data||{}))for(const it of inv.items)push(it,"équipé");
  const hs=[...new Set(all.map(x=>x.it.itemHash>>>0))];let done=0;
  await pool(hs.filter(h=>EN[h]==null),6,async h=>{await en(h);if(++done%40===0)$("gate").innerHTML=`<p class="load">Lecture de tes armes… ${done}</p>`});save();
  const so=((p.itemComponents||{}).sockets||{}).data||{},ru=((p.itemComponents||{}).reusablePlugs||{}).data||{};
  const R={};
  for(const n of NAMES){const g=GOD[n];const want=new Set([nk(n),nk(n==="Supremacy"?"The Supremacy":n)]);
    const cps=all.filter(x=>{const e=EN[x.it.itemHash>>>0];return (x.it.itemHash>>>0)===g.h||(e&&e[1]===3&&want.has(nk(e[0])))});
    if(!cps.length){R[n]={html:`<p class="cp">Tu n'as pas encore cette arme.</p>`};continue}
    const sc=[];
    for(const x of cps.slice(0,15)){const iid=x.it.itemInstanceId;const ss=(so[iid]||{}).sockets||[],rp=(ru[iid]||{}).plugs||{};
      const opts=ss.map((s,i)=>[...new Set([s.plugHash,...(rp[i]||[]).map(q=>q.plugItemHash)].filter(Boolean).map(h=>h>>>0))]);
      await pool([...new Set(opts.flat())].filter(h=>EN[h]==null),6,en);
      const hit=g.c.map(alts=>{const w=alts.map(nk);for(const o of opts){const h=o.find(h=>EN[h]&&w.includes(nk(EN[h][0])));if(h)return {h,n:alts[w.indexOf(nk(EN[h][0]))]}}return null});
      sc.push({x,hit,k:hit.filter(Boolean).length})}
    sc.sort((a,b)=>b.k-a.k);const best=sc[0];
    for(const r of best.hit)if(r){r.fr=(await fr(r.h))[0]||r.n}
    const miss=g.c.map((a,i)=>best.hit[i]?null:a.join(" ou ")).filter(Boolean);
    R[n]={best,html:`<p class="cp${miss.length?"":" full"}">Ton meilleur exemplaire (${best.x.where}${cps.length>1?`, sur ${cps.length}`:""}) : <b>${best.k}/${g.c.length}</b>${miss.length?` · il manque ${esc(miss.join(", "))}`:" · god roll complet !"}</p>`};
  }
  save();$("gate").innerHTML="";render(R);
}
(async()=>{
  if(autoLogin("armes"))return;
  render(null);
  await pool(NAMES.map(n=>GOD[n].h),4,fr);save();render(null);
  try{await compare()}catch(e){$("gate").innerHTML=`<p>Comparaison indisponible : ${esc(e instanceof TypeError?"Bungie ne répond pas. Réessaie dans un instant.":e.message)}</p>`}
})();
