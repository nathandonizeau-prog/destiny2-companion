// Builds conseillés pour les pages Stratégies et Cette semaine.
// La liste vient du tableau SUGG de index.html, relu à chaque visite : un build ajouté sur la page Builds apparaît ici tout seul.
// Lien vers une fiche : ./?sug=<nom du build> (la page Builds ouvre la fiche directement).
(function () {
  const BN = "https://www.bungie.net", KEY = "1aeb5b6366b54ff88726be8ef35e3d98";
  const CLS = { titan: "Titan", hunter: "Chasseur", warlock: "Arcaniste" };
  const EL = { solar: ["Solaire", "#f0722d"], arc: ["Arc", "#4fc3e8"], void: ["Néant", "#a46fc8"], stasis: ["Stase", "#4d7dff"], strand: ["Filobscur", "#2fbf6e"], prismatic: ["Prismatique", "#e0569f"] };
  const ROLE = { "DPS boss": "Dégâts sur boss", "Nettoyage": "Nettoyage (ad-clear)", "Soutien": "Soutien", "Survie": "Survie" };
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- Lecture de index.html ----------
  const str = (l, f) => { const m = l.match(new RegExp("\\b" + f + ': "((?:[^"\\\\]|\\\\.)*)"')); try { return m ? JSON.parse('"' + m[1] + '"') : ""; } catch (e) { return ""; } };
  const arr = (l, f) => { const m = l.match(new RegExp("\\b" + f + ": (\\[[^\\]]*\\])")); try { return m ? JSON.parse(m[1]) : []; } catch (e) { return []; } };
  function parse(html) {
    const out = [], art = {}, gp = {}; let h = {};
    const a = html.indexOf("const SUGG = ["), b = html.indexOf("\n];", a);
    if (a < 0 || b < 0) return null;
    for (const l of html.slice(a, b).split("\n")) {
      if (!/^\s*\{ cls: "/.test(l)) continue;
      const w = {}; for (const k of ["kinetic", "energy", "power"]) { const m = l.match(new RegExp("\\b" + k + ': "([^"]*)"')); w[k] = m ? m[1] : ""; }
      const s = { cls: str(l, "cls"), name: str(l, "name"), role: str(l, "role"), activity: str(l, "activity"), element: str(l, "element"), super: str(l, "super"), grenade: str(l, "grenade"), melee: str(l, "melee"), classAbility: str(l, "classAbility"), aspects: arr(l, "aspects"), fragments: arr(l, "fragments"), exoticArmor: str(l, "exoticArmor"), weapons: w };
      if (s.name && CLS[s.cls] && s.role) out.push(s);
    }
    const tbl = (name, fn) => { const i = html.indexOf("const " + name + " = {"), j = html.indexOf("\n};", i); if (i < 0 || j < 0) return; for (const l of html.slice(i, j).split("\n")) { const m = l.match(/^("(?:[^"\\]|\\.)*"): (\[.*\]),?\s*$/); if (m) try { const [k, v] = JSON.parse("[" + m[1] + "," + m[2] + "]"); fn(k, v); } catch (e) {} } };
    tbl("ART", (k, v) => { art[k] = v[1] || []; });
    tbl("GP", (k, v) => { gp[k] = v[1] || ""; });
    const d = html.match(/"h":(\{[^}]*\})/); if (d) try { h = JSON.parse(d[1]); } catch (e) {}
    for (const s of out) { s.artifact = art[s.name] || []; s.gameplay = gp[s.name] || ""; }
    return { list: out, h };
  }
  let P = null;
  function load() {
    if (!P) P = fetch("./index.html", { cache: "no-cache" }).then(r => r.text()).then(t => { const x = parse(t); if (!x || !x.list.length) throw new Error("SUGG introuvable"); return x; });
    return P;
  }

  // ---------- Champions (tableau Edge of Fate, thegamepost.com, recoupé avec les descriptions Bungie) ----------
  // Verbes de sous-classe, armes exotiques à effet anti-champion intrinsèque, armures exotiques et perks d'artefact.
  const CH = {
    barrier: { fr: "bloqueur", re: /Ember of Torches|Facet of Dawn|Facet of Bravery|Echo of Instability|Thread of Propagation|Arbalest|Deterministic Chaos|Eriana's Vow|^Lament|The Lament|Revision Zero|Wish-Ender|Second Chance|Mataiodoxia|Anti-Barrier|Radiant/ },
    overload: { fr: "surchargé", re: /Spark of Shock|Facet of Dominance|Suppressor Grenade|Echo of Domineering|Winter's Shroud|Coldsnap|Duskfield|Glacier Grenade|Diamond Lance|Iceflare|Bleak Watcher|Shiver Strike|Penumbral Blast|Withering Blade|Divinity|Le Monarque|Slayer's Fang|Thunderlord|Conditional Finality|D\.A\.R\.C\.I\.|Tractor Cannon|Two-Tailed Fox|Wicked Implement|Winterbite|Lucky Raspberry|Secant Filaments|Overload/ },
    unstoppable: { fr: "implacable", re: /Drengr's Lash|Shackle Grenade|Abeyant Leap|Flashbang|Spark of Beacons|Blinding|Bastion|Devil's Ruin|Malfeasance|Leviathan's Breath|Conditional Finality|Dragon's Breath|Salvation's Grip|Queenbreaker|Athrys's Embrace|Ashen Wake|Unstoppable|Consecration/ }
  };
  function champs(s) {
    const t = [s.grenade, s.melee, s.super, s.exoticArmor, ...s.aspects, ...s.fragments, ...Object.values(s.weapons), ...s.artifact];
    const r = new Set();
    for (const [k, c] of Object.entries(CH)) if (t.some(x => x && c.re.test(x))) r.add(k);
    if (s.element === "stasis") r.add("overload"); // Ralentir étourdit les surchargés
    if (s.element === "solar") r.add("unstoppable"); // Embrasement étourdit les implacables
    return r;
  }
  const exoW = s => Object.values(s.weapons).filter(Boolean);

  // ---------- Icônes et noms français des exotiques (cache partagé avec la page Builds, en lecture) ----------
  let IC = {}; try { IC = Object.assign(JSON.parse(localStorage.getItem("d2icons") || "{}"), JSON.parse(localStorage.getItem("d2sgic") || "{}")); } catch (e) {}
  const WANT = new Set(); let busy = 0, H = {};
  function look(n) { const h = H[n]; if (!h) return null; const x = IC["i:" + h]; if (!x) { WANT.add(h); pump(); } return x; }
  function pump() {
    while (busy < 3 && WANT.size) {
      const h = WANT.values().next().value; WANT.delete(h); if (IC["i:" + h]) continue; busy++;
      fetch(`${BN}/Platform/Destiny2/Manifest/DestinyInventoryItemDefinition/${h}/?lc=fr`, { headers: { "X-API-Key": KEY } }).then(r => r.json()).then(j => {
        if (j.ErrorCode !== 1) return; const d = j.Response.displayProperties || {}; IC["i:" + h] = { n: d.name || "", i: d.icon || "" };
        try { const o = JSON.parse(localStorage.getItem("d2sgic") || "{}"); o["i:" + h] = IC["i:" + h]; localStorage.setItem("d2sgic", JSON.stringify(o)); } catch (e) {}
      }).catch(() => {}).finally(() => { busy--; paint(); pump(); });
    }
  }
  function paint(root) {
    for (const im of (root || document).querySelectorAll("img[data-sgic]")) { const x = look(im.dataset.sgic); if (x && x.i && !im.src) { im.src = BN + x.i; im.hidden = false; } }
    for (const el of (root || document).querySelectorAll("[data-sgfr]")) { const x = look(el.dataset.sgfr); if (x && x.n && el.textContent !== x.n) { el.textContent = x.n; el.title = el.dataset.sgfr; } }
  }

  // ---------- Carte de build ----------
  const link = s => "./?sug=" + encodeURIComponent(s.name);
  function chip(s, why) {
    const e = EL[s.element] || ["", "#888"];
    return `<a class="sgb" style="--el:${e[1]}" href="${link(s)}" title="${esc(s.gameplay || "Ouvrir la fiche du build")}"><img alt="" data-sgic="${esc(s.exoticArmor)}" hidden><span><b>${esc(s.name)}</b><small>${esc(CLS[s.cls])} · ${esc(e[0])} · <span data-sgfr="${esc(s.exoticArmor)}">${esc(s.exoticArmor)}</span></small>${why && why.length ? `<em>${why.map(esc).join(" · ")}</em>` : ""}</span></a>`;
  }
  // Les meilleurs builds d'une liste notée, en variant les classes (un par classe d'abord).
  function pick(scored, n) {
    scored.sort((a, b) => b.sc - a.sc || a.s.name.localeCompare(b.s.name));
    const out = [], seen = new Set();
    for (const x of scored) if (out.length < n && !seen.has(x.s.cls)) { out.push(x); seen.add(x.s.cls); }
    for (const x of scored) if (out.length < n && !out.includes(x)) out.push(x);
    return out;
  }
  const CSS = `.sgwrap{margin-top:12px}.sgwrap h4{margin:0 0 8px}.sgrow{margin:0 0 10px}.sgrow>small{display:block;color:var(--mute,#9da1ad);font-size:13px;margin-bottom:5px;text-transform:uppercase;letter-spacing:.04em}
.sgl{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}
.sgb{display:flex;gap:10px;align-items:center;background:var(--panel2,#242731);border:1px solid var(--line,#2e323e);border-left:4px solid var(--el,#888);border-radius:6px;padding:7px 10px;text-decoration:none;color:inherit;min-height:52px}
.sgb:hover{border-color:#4a5060;border-left-color:var(--el,#888)}.sgb img{width:38px;height:38px;border-radius:4px;flex:none;background:#0b0c10}
.sgb span{display:flex;flex-direction:column;line-height:1.25}.sgb b{font-size:14.5px}.sgb small{color:var(--mute,#9da1ad);font-size:12.5px}.sgb em{font-style:normal;color:#fdba74;font-size:12.5px}
.sgmods{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 10px}.sgmod{display:inline-flex;align-items:center;gap:6px;background:var(--panel2,#242731);border:1px solid var(--line,#2e323e);border-radius:999px;padding:4px 10px 4px 5px;font-size:13.5px}.sgmod img{width:22px;height:22px}
.sgnote{color:var(--mute,#9da1ad);font-size:13px;margin:4px 0 0}`;
  function css() { if (document.getElementById("sgcss")) return; const st = document.createElement("style"); st.id = "sgcss"; st.textContent = CSS; document.head.appendChild(st); }

  // ---------- Rencontre de raid / donjon (strategies.html) ----------
  // Nom court des builds tels que les cite le guide (« Puits », « Bulle »…), pour reconnaître les conseils de classes.
  const ALIAS = [[/\bpuits\b/i, s => s.super === "Well of Radiance"], [/\bbulle\b/i, s => s.super === "Ward of Dawn"], [/pistolet d'or/i, s => /Golden Gun/.test(s.super)], [/stormdancer/i, s => s.exoticArmor === "Stormdancer's Brace"], [/lame aveuglante/i, s => /Lame aveuglante/.test(s.name)], [/\bursa\b/i, s => s.exoticArmor === "Ursa Furiosa"], [/tether|ancre du néant/i, s => /Shadowshot/.test(s.super)]];
  function forEncounter(list, act, e, i, picks) {
    const text = [e.name, e.boss, ...e.steps, ...e.roles, ...e.tips].join(" ");
    const last = i === act.enc.length - 1;
    const boss = last || /dégâts|DPS|burst/i.test(e.steps.join(" ") + " " + e.tips.join(" "));
    const roles = boss ? ["DPS boss", "Soutien", "Nettoyage"] : ["Nettoyage", "Survie", "Soutien"];
    const want = act.type === "raid" ? "Raid" : "Donjon";
    const rows = roles.map(role => {
      const sc = list.filter(s => s.role === role).map(s => {
        let sc = s.activity === want ? 3 : s.activity === "Nuit noire / Grandmaître" ? 1.5 : s.activity === "Raid" || s.activity === "Donjon" ? 1 : 0; const why = [];
        const cited = exoW(s).concat(s.exoticArmor).filter(w => w.length > 5 && new RegExp("\\b" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b").test(text));
        if (cited.length) { sc += 4 * cited.length; why.push("Cité dans le guide : " + cited.join(", ")); }
        if (picks && ALIAS.some(([re, f]) => re.test(picks) && f(s))) { sc += 3; why.push("Conseillé pour cette rencontre"); }
        if (!boss && role === "Survie" && act.type === "donjon") sc += 1;
        const bw = (e.boss.match(/[A-ZÀ-Ý][\wà-ÿ-]{4,}/g) || []).filter(w => s.name.includes(w));
        if (bw.length) { sc += 6; why.push("Pensé pour " + bw[0]); }
        return { s, sc, why };
      });
      return [role, pick(sc, 3)];
    }).filter(([, l]) => l.length);
    return `<div class="sgwrap"><h4>Builds conseillés pour cette rencontre</h4>${rows.map(([r, l]) => `<div class="sgrow"><small>${esc(ROLE[r] || r)}</small><div class="sgl">${l.map(x => chip(x.s, x.why)).join("")}</div></div>`).join("")}<p class="sgnote">Choisis par rôle (${boss ? "phase de dégâts sur boss" : "rencontre sans gros boss : nettoyage et survie"}), en priorité les builds ${act.type === "raid" ? "raid" : "donjon"} et ceux qui utilisent les armes citées dans le guide. Clique pour ouvrir la fiche.</p></div>`;
  }
  async function fillEncounters(act, picks) {
    css();
    let d; try { d = await load(); } catch (e) { return; }
    H = d.h;
    for (const el of document.querySelectorAll("[data-sgenc]")) {
      const i = +el.dataset.sgenc; const e = act.enc[i]; if (!e || el.dataset.sgfor === act.id) continue;
      el.dataset.sgfor = act.id; el.innerHTML = forEncounter(d.list, act, e, i, picks && picks.enc ? picks.enc[i] : "");
    }
    paint();
  }

  // ---------- Modificateurs de la semaine (semaine.html) ----------
  // Milestones publics Bungie : chaque raid de la semaine, avec en version Maîtrise ses surcharges, champions et boucliers.
  const SURGE = { "Solar Surge": "solar", "Arc Surge": "arc", "Void Surge": "void", "Stasis Surge": "stasis", "Strand Surge": "strand" };
  // Milestone de chaque raid (jeu figé depuis juin 2026), pour donner à chaque carte les modificateurs de son propre raid.
  const MSRAID = { 292102995: "kings-fall", 540415767: "crotas-end", 541780856: "deep-stone-crypt", 1888320892: "vault-of-glass", 2136320298: "vow-of-the-disciple", 2712317338: "garden-of-salvation", 3022338715: "desert-perpetual", 3181387331: "last-wish", 3699252268: "root-of-nightmares", 4196566271: "salvations-edge" };
  const SHIELD = { Arc: "arc", Solar: "solar", Void: "void", Stasis: "stasis", Strand: "strand" };
  let MD = {}; try { MD = JSON.parse(localStorage.getItem("d2moddef") || "{}"); } catch (e) {}
  async function bj(p) { const r = await fetch(BN + "/Platform" + p, { headers: { "X-API-Key": KEY } }); const j = await r.json(); if (j.ErrorCode !== 1) throw new Error(j.Message || "Erreur Bungie"); return j.Response; }
  async function modDef(h) {
    if (MD[h]) return MD[h];
    const [en, fr] = await Promise.all([bj(`/Destiny2/Manifest/DestinyActivityModifierDefinition/${h}/?lc=en`), bj(`/Destiny2/Manifest/DestinyActivityModifierDefinition/${h}/?lc=fr`)]);
    MD[h] = { en: en.displayProperties.name || "", d: en.displayProperties.description || "", fr: fr.displayProperties.name || "", i: fr.displayProperties.icon || "" };
    try { localStorage.setItem("d2moddef", JSON.stringify(MD)); } catch (e) {}
    return MD[h];
  }
  async function weekMods(weekKey) {
    const ck = "d2wkmods-" + weekKey;
    try { const c = JSON.parse(localStorage.getItem(ck) || "null"); if (c) return c; } catch (e) {}
    const ms = await bj("/Destiny2/Milestones/");
    const hs = new Set(); for (const m of Object.values(ms)) for (const a of m.activities || []) for (const h of a.modifierHashes || []) hs.add(h >>> 0);
    const defs = {}; const L = [...hs]; let k = 0;
    await Promise.all([0, 1, 2, 3].map(async () => { while (k < L.length) { const h = L[k++]; try { defs[h] = await modDef(h); } catch (e) {} } }));
    const blank = () => ({ surges: {}, champs: {}, shields: {}, weapon: {}, icons: {} });
    const W = blank(); W.byAct = {};
    const add = (W, d) => {
      if (!d) return;
      if (SURGE[d.en]) { W.surges[SURGE[d.en]] = d.fr; W.icons["s:" + SURGE[d.en]] = d.i; }
      else if (d.en === "Champion Foes") { for (const [k2, re] of [["barrier", /Barrier/], ["overload", /Overload/], ["unstoppable", /Unstoppable/]]) if (re.test(d.d)) W.champs[k2] = 1; W.icons.champ = d.i; }
      else if (d.en === "Shielded Foes") { for (const [n, el] of Object.entries(SHIELD)) if (new RegExp("\\[" + n + "\\]").test(d.d)) W.shields[el] = 1; }
      else if (/^Overcharged /.test(d.en)) W.weapon[d.fr] = d.i;
    };
    for (const [mh, m] of Object.entries(ms)) {
      const id = MSRAID[mh]; const w = blank();
      for (const a of m.activities || []) for (const h of a.modifierHashes || []) { const d = defs[h >>> 0]; if (d) { add(W, d); add(w, d); } }
      if (id && (Object.keys(w.surges).length || Object.keys(w.champs).length)) W.byAct[id] = w;
    }
    try { for (const x in localStorage) if (x.startsWith("d2wkmods-") && x !== ck) localStorage.removeItem(x); localStorage.setItem(ck, JSON.stringify(W)); } catch (e) {}
    return W;
  }
  function scoreWeek(s, W, kind) {
    let sc = 0; const why = [];
    if (W.surges[s.element]) { sc += 4; why.push(W.surges[s.element]); } else if (s.element === "prismatic" && Object.keys(W.surges).length) sc += 1;
    const c = champs(s), hit = Object.keys(W.champs).filter(k => c.has(k));
    if (hit.length) { sc += 1.5 * hit.length; why.push("Étourdit : " + hit.map(k => CH[k].fr).join(", ")); }
    if (W.shields[s.element]) { sc += 1; why.push("Brise les boucliers " + { solar: "solaires", arc: "Arc", void: "du Néant", stasis: "de Stase", strand: "Filobscur" }[s.element]); }
    if (kind && s.activity === kind) sc += 2; else if (s.activity === "Nuit noire / Grandmaître") sc += 1.5;
    return { s, sc, why };
  }
  async function fillWeek(box, weekKey, cur) {
    css();
    if (!cur) { box.innerHTML = `<h3>Builds de la semaine</h3><p class="sgnote">Les modificateurs ne sont connus que pour la semaine en cours : reviens sur « Aujourd'hui ».</p>`; return; }
    box.innerHTML = `<h3>Builds de la semaine</h3><p class="sgnote">Lecture des modificateurs de la semaine sur Bungie…</p>`;
    let d, W;
    try { [d, W] = await Promise.all([load(), weekMods(weekKey)]); } catch (e) { box.innerHTML = `<h3>Builds de la semaine</h3><p class="sgnote">Modificateurs indisponibles pour l'instant (Bungie ne répond pas). Réessaie plus tard.</p>`; return; }
    H = d.h;
    const mods = [];
    for (const [el, n] of Object.entries(W.surges)) mods.push(`<span class="sgmod">${W.icons["s:" + el] ? `<img alt="" src="${BN + W.icons["s:" + el]}">` : ""}${esc(n)}</span>`);
    for (const [n, i] of Object.entries(W.weapon)) mods.push(`<span class="sgmod">${i ? `<img alt="" src="${BN + i}">` : ""}${esc(n)}</span>`);
    const ch = Object.keys(W.champs); if (ch.length) mods.push(`<span class="sgmod">${W.icons.champ ? `<img alt="" src="${BN + W.icons.champ}">` : ""}Champions : ${ch.map(k => CH[k].fr + "s").join(", ")}</span>`);
    const sh = Object.keys(W.shields); if (sh.length) mods.push(`<span class="sgmod">Boucliers : ${sh.map(k => EL[k][0].toLowerCase()).join(", ")}</span>`);
    if (!mods.length) { box.innerHTML = `<h3>Builds de la semaine</h3><p class="sgnote">Aucune surcharge ni champion annoncé par Bungie cette semaine.</p>`; return; }
    // Six builds : deux par classe, pas plus de trois du même élément (un choix pour chaque surcharge).
    const all = d.list.map(s => scoreWeek(s, W)).sort((a, b) => b.sc - a.sc || a.s.name.localeCompare(b.s.name)), nEl = {}, nCl = {}, top = [];
    for (const x of all) if (top.length < 6 && (nEl[x.s.element] || 0) < 3 && (nCl[x.s.cls] || 0) < 2) { top.push(x); nEl[x.s.element] = (nEl[x.s.element] || 0) + 1; nCl[x.s.cls] = (nCl[x.s.cls] || 0) + 1; }
    box.innerHTML = `<h3>Builds de la semaine</h3><div class="sgmods">${mods.join("")}</div><div class="sgl">${top.map(x => chip(x.s, x.why)).join("")}</div><p class="sgnote">Modificateurs des raids en Maîtrise de la semaine${(() => { const n = Object.keys(W.byAct || {}).map(id => typeof byId !== "undefined" && byId[id] ? byId[id].fr : "").filter(Boolean); return n.length ? " (" + n.join(", ") + ")" : ""; })()}, lus sur Bungie. Builds choisis pour leur élément (surcharges, boucliers) et leur façon d'étourdir les champions (sous-classe, armes, artefact). Clique pour ouvrir la fiche.</p>`;
    paint(box);
    return W;
  }
  // Trois builds (un par classe) pour une carte de raid ou de donjon de la semaine.
  async function forActivity(el, kind, W, id) {
    W = W && W.byAct ? W.byAct[id] || null : null;
    let d; try { d = await load(); } catch (e) { return; }
    H = d.h; css();
    // Un build par rôle (dégâts sur boss, soutien, nettoyage ou survie), un par classe ; à égalité, l'ordre varie d'une activité à l'autre.
    const hs = t => { let x = 0; for (const c of t) x = (x * 31 + c.charCodeAt(0)) >>> 0; return x; };
    const sc = s => (W ? scoreWeek(s, W, kind) : { s, sc: s.activity === kind ? 2 : 0, why: [] });
    const top = [], used = new Set();
    for (const role of ["DPS boss", "Soutien", kind === "Donjon" ? "Survie" : "Nettoyage"]) {
      const l = d.list.filter(s => s.role === role && !used.has(s.cls)).map(sc).sort((a, b) => b.sc - a.sc || hs(id + a.s.name) - hs(id + b.s.name));
      if (l[0]) { top.push(l[0]); used.add(l[0].s.cls); }
    }
    el.innerHTML = `<div class="sgl">${top.map(x => chip(x.s, x.why)).join("")}</div>`;
    paint(el);
  }

  window.SG = { load, champs, fillEncounters, fillWeek, forActivity, link };
})();
