// Lecteur de codes Path of Building 2 (PoB2).
// Format (PathOfBuilding-PoE2, ImportTab.lua) : XML <PathOfBuilding2> compressé en zlib, puis base64 avec - et _ à la place de + et /.
// Tout est décodé dans le navigateur ; seuls les liens pobb.in déclenchent une requête (vers pobb.in).
(() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const clean = s => String(s ?? "").replace(/\^x[0-9a-fA-F]{6}|\^\d/g, "");

  const STATS = [
    ["CombinedDPS", "DPS combiné"], ["TotalDPS", "DPS total"], ["Life", "Vie"], ["EnergyShield", "Bouclier d'énergie"],
    ["Mana", "Mana"], ["Spirit", "Esprit"], ["Armour", "Armure"], ["Evasion", "Évasion"], ["Ward", "Garde"],
    ["FireResist", "Rés. feu"], ["ColdResist", "Rés. froid"], ["LightningResist", "Rés. foudre"], ["ChaosResist", "Rés. chaos"],
    ["EffectiveMovementSpeedMod", "Vitesse de déplacement"], ["Str", "Force"], ["Dex", "Dextérité"], ["Int", "Intelligence"]
  ];
  const PCT = new Set(["FireResist", "ColdResist", "LightningResist", "ChaosResist"]);
  const SLOTS = {
    "Weapon 1": "Arme 1", "Weapon 2": "Arme 2 / bouclier", "Weapon 1 Swap": "Arme 1 (set 2)", "Weapon 2 Swap": "Arme 2 (set 2)",
    "Helmet": "Casque", "Body Armour": "Torse", "Gloves": "Gants", "Boots": "Bottes", "Amulet": "Amulette",
    "Ring 1": "Anneau 1", "Ring 2": "Anneau 2", "Ring 3": "Anneau 3", "Belt": "Ceinture",
    "Flask 1": "Flacon 1", "Flask 2": "Flacon 2", "Charm 1": "Charme 1", "Charm 2": "Charme 2", "Charm 3": "Charme 3"
  };
  const RAR = { NORMAL: ["Normal", "#c8c8c8"], MAGIC: ["Magique", "#8888ff"], RARE: ["Rare", "#e6d26b"], UNIQUE: ["Unique", "#c7793a"], RELIC: ["Relique", "#82ad6a"] };

  async function inflate(code) {
    const b64 = code.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
    const pad = b64 + "===".slice((b64.length + 3) % 4);
    const bin = Uint8Array.from(atob(pad), c => c.charCodeAt(0));
    const stream = new Blob([bin]).stream().pipeThrough(new DecompressionStream("deflate"));
    return await new Response(stream).text();
  }

  async function getCode(raw) {
    const t = raw.trim();
    const m = t.match(/pobb\.in\/(?:u\/[^/]+\/)?([A-Za-z0-9_-]+)/);
    if (m) {
      let txt = null;
      try { const r = await fetch(`https://pobb.in/${m[1]}/raw`); if (r.ok) txt = (await r.text()).trim(); } catch (e) {}
      if (!txt) throw new Error("pobb.in");
      return txt;
    }
    return t;
  }

  function parseItem(raw) {
    const lines = clean(raw).split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    let rarity = "NORMAL", i = 0;
    if (/^Rarity:/i.test(lines[0] || "")) { rarity = lines[0].split(":")[1].trim().toUpperCase(); i = 1; }
    const two = rarity === "RARE" || rarity === "UNIQUE" || rarity === "RELIC";
    const name = lines[i] || "";
    const base = two ? (lines[i + 1] || "") : "";
    const skip = /^(Unique ID|Item Level|Quality|Sockets|LevelReq|Implicits|Prefix|Suffix|Crafted|Selected Variant|Variant|League|Source|Has Alt Variant|Radius|Limited to|Requires|Armour|Evasion|Energy Shield|Ward|Spirit|Catalyst|Rune|Talisman Tier)\b.*:|^(Corrupted|Mirrored|Fractured Item|Synthesised Item|--------)$/i;
    const mods = lines.slice(i + (two ? 2 : 1)).filter(l => !skip.test(l)).map(l => l.replace(/\{[^}]*\}/g, "").trim()).filter(Boolean);
    return { rarity, name, base, mods, corrupted: lines.includes("Corrupted") };
  }

  // Icônes (icons.js, icons-base.js) ; absentes = pas d'image.
  const ic = (k, n) => window.poe2Icon ? poe2Icon(k, n) : "";
  let BASES = null;
  function baseIcon(it) {
    const B = window.POE2_ICONS && POE2_ICONS.b; if (!B) return "";
    if (it.base && B[it.base]) return ic("b", it.base);
    if (B[it.name]) return ic("b", it.name);
    // Objet magique : le type de base est dans le nom, entre préfixe et suffixe.
    BASES = BASES || Object.keys(B).sort((a, b) => b.length - a.length);
    const f = BASES.find(b => it.name.includes(b));
    return f ? ic("b", f) : "";
  }

  function render(doc) {
    const root = doc.documentElement;
    if (!root || root.nodeName !== "PathOfBuilding2") {
      if (root && root.nodeName === "PathOfBuilding") throw new Error("poe1");
      throw new Error("xml");
    }
    const b = root.querySelector(":scope > Build");
    const stats = {};
    b?.querySelectorAll(":scope > PlayerStat").forEach(s => stats[s.getAttribute("stat")] = s.getAttribute("value"));
    const cls = b?.getAttribute("className") || "?";
    const asc = b?.getAttribute("ascendClassName");
    const lvl = b?.getAttribute("level") || "?";

    // Arbre passif : spec active.
    const tree = root.querySelector(":scope > Tree");
    const specs = tree ? [...tree.querySelectorAll(":scope > Spec")] : [];
    const spec = specs[(+(tree?.getAttribute("activeSpec")) || 1) - 1] || specs[0];
    const nodes = spec?.getAttribute("nodes") ? spec.getAttribute("nodes").split(",").filter(Boolean).length : 0;

    // Gemmes : set de compétences actif (ou ancien format sans SkillSet).
    const skills = root.querySelector(":scope > Skills");
    let groups = [];
    if (skills) {
      const sets = [...skills.querySelectorAll(":scope > SkillSet")];
      const act = skills.getAttribute("activeSkillSet");
      const set = sets.find(s => s.getAttribute("id") === act) || sets[0];
      groups = [...(set || skills).querySelectorAll(":scope > Skill")];
    }
    const mainIdx = (+(b?.getAttribute("mainSocketGroup")) || 1) - 1;

    // Objets : set d'objets actif.
    const items = root.querySelector(":scope > Items");
    const byId = {};
    items?.querySelectorAll(":scope > Item").forEach(it => byId[it.getAttribute("id")] = it.textContent);
    const isets = items ? [...items.querySelectorAll(":scope > ItemSet")] : [];
    const iset = isets.find(s => s.getAttribute("id") === items.getAttribute("activeItemSet")) || isets[0];
    const slots = iset ? [...iset.querySelectorAll(":scope > Slot")].filter(s => s.getAttribute("itemId") && s.getAttribute("itemId") !== "0" && byId[s.getAttribute("itemId")]) : [];

    const notes = clean(root.querySelector(":scope > Notes")?.textContent || "").trim();

    const fmt = (k, v) => { const n = +v; if (!isFinite(n)) return esc(v); const r = Math.abs(n) >= 100 ? Math.round(n).toLocaleString("fr-FR") : (+n.toFixed(1)).toLocaleString("fr-FR"); return r + (PCT.has(k) ? " %" : ""); };
    const statHtml = STATS.filter(([k]) => stats[k] !== undefined && +stats[k] !== 0)
      .map(([k, l]) => `<div class="card" style="padding:10px 12px"><div class="mute" style="font-size:13px">${l}</div><div style="font:700 21px/1.2 Cinzel,serif;color:#ecdcb4">${fmt(k, stats[k])}</div></div>`).join("");

    const gemHtml = groups.map((g, i) => {
      const gems = [...g.querySelectorAll(":scope > Gem")];
      if (!gems.length) return "";
      const off = g.getAttribute("enabled") === "false";
      const label = g.getAttribute("label") || "";
      const slot = SLOTS[g.getAttribute("slot")] || g.getAttribute("slot") || "";
      const list = gems.map((gm, j) => {
        const n = gm.getAttribute("nameSpec") || gm.getAttribute("skillId") || "?";
        const lv = gm.getAttribute("level"), q = +gm.getAttribute("quality") || 0;
        const dis = gm.getAttribute("enabled") === "false";
        return `<li style="${dis ? "opacity:.5;text-decoration:line-through" : ""}${j === 0 ? "color:var(--ink);font-weight:600" : ""}">${ic("g", n)}${esc(n)} <span class="mute">niv. ${esc(lv)}${q ? ` · ${q} %` : ""}</span></li>`;
      }).join("");
      return `<div class="card" style="${off ? "opacity:.55" : ""}${i === mainIdx ? "border-color:var(--gold)" : ""}"><div style="display:flex;justify-content:space-between;gap:8px"><b>${esc(label || "Groupe " + (i + 1))}</b><span class="mute">${esc(slot)}${i === mainIdx ? " · principal" : ""}${off ? " · désactivé" : ""}</span></div><ul class="plain" style="color:var(--mute)">${list}</ul></div>`;
    }).join("");

    const itemHtml = slots.map(s => {
      const it = parseItem(byId[s.getAttribute("itemId")]);
      const [rl, rc] = RAR[it.rarity] || [it.rarity, "#ccc"];
      const img = (it.rarity === "UNIQUE" || it.rarity === "RELIC") && ic("u", it.name) ? ic("u", it.name) : baseIcon(it);
      return `<div class="card itemh">${img}<div><div class="mute" style="font-size:13px">${esc(SLOTS[s.getAttribute("name")] || s.getAttribute("name"))} · ${rl}${it.corrupted ? " · corrompu" : ""}</div><div style="color:${rc};font-weight:600">${esc(it.name)}</div>${it.base ? `<div class="mute">${esc(it.base)}</div>` : ""}${it.mods.length ? `<details><summary class="mute" style="cursor:pointer">${it.mods.length} propriétés</summary><ul class="plain" style="font-size:14px">${it.mods.map(m => `<li>${esc(m)}</li>`).join("")}</ul></details>` : ""}</div></div>`;
    }).join("");

    $("#out").innerHTML = `
      <section><h2>${window.poe2Asc ? poe2Asc(asc || cls, "port big") : ""}${esc(asc || cls)} <span class="mute" style="font-size:20px">· ${esc(cls)} · niveau ${esc(lvl)}</span></h2>
        <p class="mute">${nodes} passifs alloués${spec?.getAttribute("title") ? ` · arbre « ${esc(clean(spec.getAttribute("title")))} »` : ""}${spec?.getAttribute("treeVersion") ? ` · version d'arbre ${esc(spec.getAttribute("treeVersion"))}` : ""}</p>
        ${statHtml ? `<div class="statg" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">${statHtml}</div><p class="mute" style="font-size:13px">Stats calculées par Path of Building au moment de l'export.</p>` : ""}
      </section>
      ${gemHtml ? `<section><h2>Gemmes</h2><div class="cls">${gemHtml}</div></section>` : ""}
      ${itemHtml ? `<section><h2>Objets</h2><div class="cls">${itemHtml}</div></section>` : ""}
      ${notes ? `<section><h2>Notes du build</h2><div class="card" style="white-space:pre-wrap">${esc(notes)}</div></section>` : ""}`;
  }

  async function go() {
    const raw = $("#code").value;
    $("#out").innerHTML = "";
    if (!raw.trim()) { $("#msg").textContent = "Colle d'abord un code de build."; return; }
    $("#msg").textContent = "Lecture…";
    try {
      const code = await getCode(raw);
      const xml = await inflate(code);
      const doc = new DOMParser().parseFromString(xml, "application/xml");
      if (doc.querySelector("parsererror")) throw new Error("xml");
      render(doc);
      $("#msg").textContent = "";
      try { localStorage.setItem("poe2-pob-last", raw.trim()); } catch (e) {}
    } catch (e) {
      $("#msg").textContent = e.message === "poe1" ? "Ce code vient de Path of Building pour Path of Exile 1. Il faut un code de Path of Building 2."
        : e.message === "pobb.in" ? "Impossible de lire ce lien pobb.in depuis le site. Ouvre-le, copie le code du build et colle-le ici."
        : "Ce texte n'est pas un code Path of Building 2 valide. Vérifie que tu as copié tout le code.";
    }
  }

  if (!("DecompressionStream" in window)) { $("#msg").textContent = "Ton navigateur est trop ancien pour lire les codes PoB. Mets-le à jour."; $("#go").disabled = true; return; }
  $("#go").onclick = go;
  $("#clear").onclick = () => { $("#code").value = ""; $("#out").innerHTML = ""; $("#msg").textContent = ""; try { localStorage.removeItem("poe2-pob-last"); } catch (e) {} };
  $("#paste").onclick = async () => { try { $("#code").value = await navigator.clipboard.readText(); go(); } catch (e) { $("#msg").textContent = "Colle le code avec un appui long dans la zone de texte."; } };
  // Lien direct : pob.html#code=…
  const h = location.hash.match(/^#code=(.+)$/);
  let last = null; try { last = localStorage.getItem("poe2-pob-last"); } catch (e) {}
  if (h) { $("#code").value = decodeURIComponent(h[1]); go(); } else if (last) { $("#code").value = last; go(); }
})();
