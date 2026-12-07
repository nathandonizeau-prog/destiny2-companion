// Collections : exotiques et armes de raid / donjon pas encore obtenues, d'après la collection du compte Bungie.
// Première visite : on lit le fichier des objets de collection du manifeste (anglais pour reconnaître les raids,
// français pour l'affichage), puis on garde un index réduit dans le navigateur. Le jeu est figé : il change rarement.
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const IDX_KEY="d2coll-idx";
const C={idx:null,state:{},week:false,status:"",err:""};
const featured=()=>new Set([...RAIDS[((curIdx()%RAIDS.length)+RAIDS.length)%RAIDS.length],...DUNGEONS[((curIdx()%DUNGEONS.length)+DUNGEONS.length)%DUNGEONS.length]]);
function setLoad(t){C.status=t;$("gate").innerHTML=`<p class="load">${esc(t)}</p>`}

async function buildIndex(rootNode){
  const man=await bget("/Destiny2/Manifest/");
  let old=null;try{old=JSON.parse(localStorage.getItem(IDX_KEY)||"null")}catch(e){}
  if(old&&old.v===man.version&&old.root===rootNode)return old;
  setLoad("Première analyse de ta collection (une seule fois, environ une minute)…");
  const P=man.jsonWorldComponentContentPaths;
  const [en,fr]=await Promise.all([P.en,P.fr].map(p=>fetch(BNET+p.DestinyCollectibleDefinition).then(r=>r.json())));
  const items=[];
  // Raids et donjons : la source anglaise de l'objet cite l'activité.
  const cand=[];
  for(const [h,d] of Object.entries(en)){if(d.redacted||!d.itemHash)continue;const a=actIn(d.sourceString);if(a)cand.push([+h,d,a])}
  let done=0;
  await pool(cand,10,async([h,d,a])=>{
    const it=await bget(`/Destiny2/Manifest/DestinyInventoryItemDefinition/${d.itemHash}/?lc=fr`);
    if(++done%40===0)setLoad(`Première analyse de ta collection… ${done} / ${cand.length}`);
    if(it.itemType!==3)return; // armes seulement
    const f=fr[h]||d;
    items.push({c:h,n:f.displayProperties.name,i:f.displayProperties.icon,t:it.itemTypeDisplayName||"",x:(it.inventory||{}).tierType===6,a,k:"act"});
  });
  // Exotiques : branche « Exotique » de l'arbre des collections.
  const node=h=>bget(`/Destiny2/Manifest/DestinyPresentationNodeDefinition/${h}/?lc=fr`);
  const root=await node(rootNode);
  let exoNode=null;
  for(const ch of (root.children.presentationNodes||[])){const n=await bget(`/Destiny2/Manifest/DestinyPresentationNodeDefinition/${ch.presentationNodeHash}/?lc=en`);if(/exotic/i.test(n.displayProperties.name)){exoNode=ch.presentationNodeHash;break}}
  if(exoNode){
    const walk=async(h,path,depth)=>{
      const n=await node(h);const lab=depth>0?path.concat(n.displayProperties.name):path;
      for(const c of (n.children.collectibles||[])){const f=fr[c.collectibleHash];if(!f||f.redacted)continue;items.push({c:c.collectibleHash,n:f.displayProperties.name,i:f.displayProperties.icon,s:f.sourceString||"",g:lab.join(" · "),x:true,k:"exo"})}
      for(const ch of (n.children.presentationNodes||[]))if(depth<4)await walk(ch.presentationNodeHash,lab,depth+1);
    };
    await walk(exoNode,[],0);
  }
  const idx={v:man.version,root:rootNode,items};
  try{localStorage.setItem(IDX_KEY,JSON.stringify(idx))}catch(e){}
  return idx;
}

async function load(){
  if(!tok()&&autoLogin("collections"))return;
  if(!tok()){$("gate").innerHTML=`<p>Connecte-toi avec Bungie pour voir les exotiques et les armes de raid et de donjon qu'il te manque. <a class="btn pri" href="./?login=collections">Se connecter avec Bungie</a></p>`;return}
  setLoad("Lecture de ta collection sur Bungie…");
  try{
    const {mt,mid}=await me();
    const prof=await bget(`/Destiny2/${mt}/Profile/${mid}/?components=200,800`,true);
    const pc=(prof.profileCollectibles||{}).data||{};
    C.idx=await buildIndex(pc.collectionCategoriesRootNodeHash);
    // État : profil, sinon le meilleur des personnages (armures de classe).
    C.state={};
    for(const [h,s] of Object.entries(pc.collectibles||{}))C.state[h]=s.state;
    for(const c of Object.values(((prof.characterCollectibles||{}).data)||{}))for(const [h,s] of Object.entries(c.collectibles||{}))C.state[h]=C.state[h]===undefined?s.state:(C.state[h]&s.state);
    C.classes=new Set(Object.values(prof.characters.data).map(c=>c.classType));
    $("gate").innerHTML="";$("tools").hidden=false;render();
  }catch(e){$("gate").innerHTML=`<p class="todo">Collection indisponible : ${esc(e instanceof TypeError?"Bungie ne répond pas. Réessaie dans un instant.":e.message)} <button id="retry">Réessayer</button></p>`;$("retry").onclick=load}
}
// Manquant = non acquis et visible (les objets retirés du jeu sont cachés par Bungie).
const known=it=>C.state[it.c]!==undefined&&!(C.state[it.c]&4);
const missing=it=>known(it)&&(C.state[it.c]&1);
const tile=it=>`<div class="it${it.x?" ex":""}"><img alt="" loading="lazy" src="${it.i?BNET+esc(it.i):""}"><div><b>${esc(it.n)}</b><small>${esc(it.k==="exo"?it.s||it.g:it.t+(it.x?" exotique":""))}</small></div></div>`;
function actBox(a,list,hot){
  const mine=list.filter(known),miss=mine.filter(missing).sort((p,q)=>q.x-p.x||p.n.localeCompare(q.n));
  const have=mine.length-miss.length,pct=mine.length?Math.round(100*have/mine.length):0;
  return `<div class="box"><h3>${esc(a.fr)} <small>${have} / ${mine.length} armes</small>${hot?'<span class="pill">En vedette</span>':""}<a class="g" href="strategies.html#${a.id}">Guide →</a></h3>
    <div class="bar"><i style="width:${pct}%"></i></div>
    ${miss.length?`<div class="its">${miss.map(tile).join("")}</div>`:`<p class="done">✓ Toutes les armes obtenues</p>`}</div>`;
}
function render(){
  const hot=featured(),items=C.idx.items;
  const by={};for(const it of items)if(it.k==="act")(by[it.a]=by[it.a]||[]).push(it);
  const acts=t=>ACTS.filter(a=>a.t===t&&by[a.id]&&(!C.week||hot.has(a.id))).sort((p,q)=>hot.has(q.id)-hot.has(p.id));
  $("raids").innerHTML=acts("r").map(a=>actBox(a,by[a.id],hot.has(a.id))).join("")||`<p class="load">Aucun raid à afficher.</p>`;
  $("dons").innerHTML=acts("d").map(a=>actBox(a,by[a.id],hot.has(a.id))).join("")||`<p class="load">Aucun donjon à afficher.</p>`;
  const exo=items.filter(it=>it.k==="exo"&&missing(it));
  const groups={};for(const it of exo)(groups[it.g]=groups[it.g]||[]).push(it);
  $("exos").innerHTML=Object.keys(groups).length?Object.entries(groups).map(([g,l])=>`<div class="box"><h3>${esc(g||"Exotiques")} <small>${l.length} manquante${l.length>1?"s":""}</small></h3><div class="its">${l.sort((p,q)=>p.n.localeCompare(q.n)).map(tile).join("")}</div></div>`).join(""):`<p class="done">✓ Tu as toutes les exotiques.</p>`;
  $("s-raid").hidden=$("s-don").hidden=false;$("s-exo").hidden=C.week;
  const ma=items.filter(it=>it.k==="act"&&missing(it)).length;
  $("sum").innerHTML=`Il te manque <b>${ma}</b> arme${ma>1?"s":""} de raid ou de donjon et <b>${exo.length}</b> exotique${exo.length>1?"s":""}.${C.week?" Affichage limité aux activités en vedette cette semaine (farmables).":""}`;
  $("f-all").setAttribute("aria-pressed",!C.week);$("f-week").setAttribute("aria-pressed",C.week);
}
$("f-all").onclick=()=>{C.week=false;render()};
$("f-week").onclick=()=>{C.week=true;render()};
$("refresh").onclick=load;
load();
