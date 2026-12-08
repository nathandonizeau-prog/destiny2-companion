// Vérifie optim.js contre une recherche brute et l'ordre des pièces : node tools/test-optim.js
const O=require('../optim.js');
const keys=["weapons","health","class","grenade","super","melee"],slots=["helmet","arms","chest","legs","class"];
let seed=1;const rnd=()=>((seed=(seed*1103515245+12345)%2147483648)/2147483648);
function gen(n,exn){const it=[];let id=1000;for(const s of slots)for(let i=0;i<n;i++){const v={};keys.forEach(k=>v[k]=0);const ks=[...keys].sort(()=>rnd()-.5);v[ks[0]]=20+Math.floor(rnd()*11);v[ks[1]]=10+Math.floor(rnd()*11);v[ks[2]]=5+Math.floor(rnd()*11);if(rnd()<.2)v[ks[3]]=5;it.push({id:String(id++),x:i<exn?1:0,slot:s,v});}return it;}
function brute(T,items,need){let best=-Infinity;const tot={};keys.forEach(k=>tot[k]=0);const rec=(i,ex)=>{if(i==5){if(need&&!ex)return;const p=O.plan(T,keys,tot,5);best=Math.max(best,O.score(T,keys,p.t).s);return}for(const a of items.filter(a=>a.slot==slots[i])){if(a.x&&ex)continue;keys.forEach(k=>tot[k]+=a.v[k]);rec(i+1,ex||a.x);keys.forEach(k=>tot[k]-=a.v[k])}};rec(0,0);return best}
const TG=[[60,60,60,60,60,60],[100,100,100,0,0,0],[0,0,150,150,150,0],[0,150,100,0,0,50],[100,0,0,120,60,0],[30,30,30,30,30,30],[0,0,0,0,0,0],[0,200,0,0,0,150],[60,60,60,60,60,60]];
let bad=0,nondet=0,N=60;
for(let s=1;s<=N;s++){seed=s*31;const it=gen(9,2);const T=Object.fromEntries(keys.map((k,i)=>[k,TG[s%6][i]]));const need=s%4==0;
 const P=need?it.filter(a=>!a.x||a.slot=="chest"):it;
 const r=O.optimize(T,P,{keys,slots,exotic:need?"need":"any"});const b=brute(T,P,need);if(r.score!==b){bad++;console.log("MISMATCH",s,r.score,b)}
 for(let k=0;k<5;k++){const r2=O.optimize(T,[...P].sort(()=>rnd()-.5),{keys,slots,exotic:need?"need":"any"});if(r2.ids!==r.ids){nondet++;break}}
 if(need&&!r.combo.some(a=>a.x&&a.slot=="chest"))console.log("exotique manquante",s);
 if(r.combo.filter(a=>a.x).length>1)console.log("2 exotiques",s);}
console.log(`écarts avec la brute: ${bad}/${N}, non déterministe: ${nondet}/${N}`);

// Bonus d'ensemble : la recherche avec contrainte doit égaler la brute filtrée sur les combinaisons qui ont assez de pièces de l'ensemble.
function bruteSet(T,items,NS){let best=-Infinity;const tot={};keys.forEach(k=>tot[k]=0);const c=[];const rec=(i,ex)=>{if(i==5){const ok=Object.keys(NS).every(h=>c.filter(a=>String(a.s)===h).length>=NS[h]);if(!ok)return;const p=O.plan(T,keys,tot,5);best=Math.max(best,O.score(T,keys,p.t).s);return}for(const a of items.filter(a=>a.slot==slots[i])){if(a.x&&ex)continue;keys.forEach(k=>tot[k]+=a.v[k]);c.push(a);rec(i+1,ex||a.x);c.pop();keys.forEach(k=>tot[k]-=a.v[k])}};rec(0,0);return best}
let sbad=0;for(let s=1;s<=40;s++){seed=s*77;const it=gen(7,1);it.forEach(a=>{if(!a.x)a.s=rnd()<.3?111:rnd()<.3?222:333});const T=Object.fromEntries(keys.map((k,i)=>[k,TG[s%6][i]]));
 const NS=s%2?{111:4}:{111:2,222:2};const r=O.optimize(T,it,{keys,slots,exotic:"any",sets:NS});const b=bruteSet(T,it,NS);
 if((r.err?-Infinity:r.score)!==b){sbad++;console.log("SET MISMATCH",s,r.score,b)}}
console.log(`ensembles : écarts avec la brute ${sbad}/40`);
