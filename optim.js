// Optimiseur d'armure (page Builds) : recherche exhaustive et déterministe, à la manière du Loadout Optimizer de DIM.
// Pur calcul, sans DOM : testable sous Node (module.exports) et exposé dans la page via window.ArmorOpt.
(function (root) {
  const CAP = 200, MOD = 10, NMODS = 5;
  const W_MISS = 1e8, W_TGT = 1e4;

  // Classement d'un total de stats : d'abord atteindre les cibles, puis le plus de points
  // dans les stats visées (plafonnées à 200), puis le plus de points au total.
  function score(T, keys, t) {
    let miss = 0, tgt = 0, all = 0;
    for (const k of keys) {
      const v = Math.min(t[k], CAP);
      miss += Math.max(0, T[k] - t[k]); all += v; if (T[k] > 0) tgt += v;
    }
    return { s: -miss * W_MISS + tgt * W_TGT + all, miss };
  }
  // Les 5 mods +10 : chaque mod va là où il rapporte le plus. Le gain d'un mod sur une stat
  // ne fait que baisser à mesure qu'on en ajoute (manque comblé, plafond 200), donc ce
  // choix pas à pas donne la meilleure répartition possible. Égalité : ordre des stats du jeu.
  function plan(T, keys, base, n) {
    const t = { ...base }; const mods = [];
    for (let i = 0; i < n; i++) {
      let bk = null, bg = 0;
      for (const k of keys) {
        const room = Math.max(0, Math.min(MOD, CAP - t[k]));
        const g = Math.max(0, Math.min(MOD, T[k] - t[k])) * W_MISS + (T[k] > 0 ? room * W_TGT : 0) + room;
        if (g > bg) { bg = g; bk = k; }
      }
      if (!bk) break;
      t[bk] += MOD; mods.push(bk);
    }
    return { t, mods };
  }
  const geq = (keys, a, b) => keys.every(k => a.v[k] >= b.v[k]);
  // Retire les pièces battues : une autre pièce du même groupe fait au moins aussi bien partout.
  // À stats égales on garde l'identifiant le plus petit, pour un résultat stable.
  function frontier(keys, L) {
    L = L.slice().sort((p, q) => (p.id < q.id ? -1 : p.id > q.id ? 1 : 0));
    return L.filter((a, i) => !L.some((b, j) => j !== i && geq(keys, b, a) && (!geq(keys, a, b) || j < i)));
  }

  // T : stats visées {clé: valeur}. pieces : {id, x (exotique), slot, v:{clé: valeur}} déjà filtrées par classe.
  // opts.exotic : "need" = exactement une exotique (celle du build, déjà filtrée), sinon au plus une.
  // opts.sets : {hash d'ensemble: nombre de pièces voulues} (bonus d'ensemble 2 ou 4 pièces, Armor 3.0). Une pièce porte son ensemble dans a.s.
  function optimize(T, pieces, opts) {
    const keys = opts.keys, slots = opts.slots, need = opts.exotic === "need";
    const NS = opts.sets || {}; const SH = Object.keys(NS).filter(h => NS[h] > 0);
    const tag = a => (a.s && NS[a.s] > 0 ? String(a.s) : "");
    const tgtSum = a => keys.reduce((s, k) => s + (T[k] > 0 ? a.v[k] : 0), 0);
    const order = (p, q) => tgtSum(q) - tgtSum(p) || (p.id < q.id ? -1 : p.id > q.id ? 1 : 0);
    const pool = slots.map(s => {
      const L = pieces.filter(a => a.slot === s);
      // Frontière calculée par ensemble visé : une pièce de l'ensemble n'est jamais écartée au profit d'une pièce hors ensemble.
      const legs = L.filter(a => !a.x); const tags = [...new Set(legs.map(tag))];
      const leg = tags.flatMap(t => frontier(keys, legs.filter(a => tag(a) === t))).sort((p, q) => (tag(q) ? 1 : 0) - (tag(p) ? 1 : 0) || order(p, q));
      return { leg, ex: frontier(keys, L.filter(a => a.x)).sort(order) };
    });
    if (need && !pool.some(p => p.ex.length)) return { err: "noexo" };
    if (pool.some(p => !p.leg.length && !p.ex.length)) return { err: "noslot" };
    // Maximum possible de chaque stat sur les emplacements restants (borne optimiste).
    const suf = [];
    for (let i = slots.length; i >= 0; i--) {
      const m = {}; for (const k of keys) m[k] = i === slots.length ? 0 : suf[i + 1][k] + Math.max(0, ...pool[i].leg.concat(pool[i].ex).map(a => a.v[k]));
      suf[i] = m;
    }
    // Borne plus serrée pour le départage : la somme des stats visées (et de toutes les stats)
    // ne peut dépasser celle de la meilleure pièce de chaque emplacement restant, plus les 5 mods.
    const allSum = a => keys.reduce((s, k) => s + a.v[k], 0);
    const sufT = [], sufA = [];
    for (let i = slots.length; i >= 0; i--) {
      const L = i < slots.length ? pool[i].leg.concat(pool[i].ex) : [];
      sufT[i] = i === slots.length ? 0 : sufT[i + 1] + Math.max(0, ...L.map(tgtSum));
      sufA[i] = i === slots.length ? 0 : sufA[i + 1] + Math.max(0, ...L.map(allSum));
    }
    const hasT = keys.some(k => T[k] > 0);
    const sumTg = keys.reduce((s, k) => s + Math.max(0, T[k]), 0);
    const exLeft = []; for (let i = slots.length; i >= 0; i--) exLeft[i] = i < slots.length && (pool[i].ex.length > 0 || exLeft[i + 1]);
    let best = null, nodes = 0;
    const tot = {}; for (const k of keys) tot[k] = 0;
    const combo = []; const cnt = {}; for (const h of SH) cnt[h] = 0;
    const deficit = () => SH.reduce((d, h) => d + Math.max(0, NS[h] - cnt[h]), 0);
    const better = (sc, ids) => !best || sc > best.score || (sc === best.score && ids < best.ids);
    const rec = (i, exUsed) => {
      nodes++;
      if (i === slots.length) {
        if (need && !exUsed) return;
        if (SH.length && deficit()) return;
        const p = plan(T, keys, tot, NMODS); const r = score(T, keys, p.t);
        const ids = combo.map(a => a.id).sort().join(",");
        if (better(r.s, ids)) best = { score: r.s, ids, combo: combo.slice(), base: { ...tot }, tot: p.t, mods: p.mods, miss: r.miss };
        return;
      }
      if (need && !exUsed && !exLeft[i]) return;
      // Places restantes pour les pièces d'ensemble (une exotique n'appartient à aucun ensemble).
      if (SH.length && deficit() > slots.length - i - (need && !exUsed ? 1 : 0)) return;
      if (best) {
        const opt = {}; for (const k of keys) opt[k] = tot[k] + suf[i][k];
        const pt = plan(T, keys, opt, NMODS).t; let miss = 0, tA = 0, aA = 0, tB = 0, aB = 0;
        for (const k of keys) { const v = Math.min(pt[k], CAP); miss += Math.max(0, T[k] - pt[k]); aA += v; aB += tot[k]; if (T[k] > 0) { tA += v; tB += tot[k]; } }
        tB = hasT ? tB + sufT[i] + NMODS * MOD : 0; aB += sufA[i] + NMODS * MOD;
        // Le manque ne peut pas descendre sous (total visé - meilleurs points visés encore possibles).
        if (hasT) miss = Math.max(miss, sumTg - tB);
        if (-miss * W_MISS + Math.min(tA, tB) * W_TGT + Math.min(aA, aB) < best.score) return;
      }
      const L = exUsed ? pool[i].leg : pool[i].leg.concat(pool[i].ex);
      for (const a of L) {
        const t = tag(a);
        for (const k of keys) tot[k] += a.v[k]; if (t) cnt[t]++;
        combo.push(a); rec(i + 1, exUsed || !!a.x); combo.pop();
        for (const k of keys) tot[k] -= a.v[k]; if (t) cnt[t]--;
      }
    };
    rec(0, false);
    if (!best) return { err: "none" };
    best.nodes = nodes; best.kept = pool.reduce((s, p) => s + p.leg.length + p.ex.length, 0);
    return best;
  }

  const api = { optimize, plan, score, frontier };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.ArmorOpt = api;
})(typeof window !== "undefined" ? window : this);
