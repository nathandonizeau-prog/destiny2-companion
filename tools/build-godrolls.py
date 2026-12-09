import sys, re, json, collections
# Usage : python3 tools/build-godrolls.py voltron.txt data/godrolls.json
# voltron.txt : https://raw.githubusercontent.com/48klocs/dim-wish-list-sources/master/voltron.txt (wishlist communautaire de DIM)
# Pour chaque arme (bloc « // Nom »), on cumule les rolls marqués JcE (PvE) et on garde, colonne par colonne,
# les perks les plus recommandés (hashes : noms, icônes et libellés de colonne sont lus dans le manifeste Bungie par la page).
src, out = sys.argv[1], sys.argv[2]
TYPES = [("hand cannon","Canon à main"),("auto rifle","Fusil automatique"),("pulse rifle","Fusil à impulsion"),("scout rifle","Fusil d'éclaireur"),
 ("submachine gun","Pistolet-mitrailleur"),("smg","Pistolet-mitrailleur"),("sidearm","Pistolet"),("shotgun","Fusil à pompe"),("sniper","Fusil de précision"),
 ("linear fusion","Fusil à fusion linéaire"),("lfr","Fusil à fusion linéaire"),("fusion rifle","Fusil à fusion"),("trace rifle","Fusil à rayon"),("bow","Arc"),
 ("glaive","Glaive"),("sword","Épée"),("machine gun","Mitrailleuse"),("rocket launcher","Lance-roquettes"),("grenade launcher","Lance-grenades")]
def typ(t):
    t = " " + t.lower(); best = None
    for k, v in TYPES:
        m = re.search(r"\b" + re.escape(k) + r"s?\b", t)
        if m and (best is None or m.start() < best[0]): best = (m.start(), v)
    return best[1] if best else ""
def mw(t):
    m = re.search(r"(?:Recommended MW|Masterwork)\s*[-:]\s*([A-Za-z /,]+)", t)
    return m.group(1).strip(" ,/") if m else ""
pve = lambda t: bool(re.search(r"\bpve\b", t, re.I))
W = {}
title = ""
L = open(src, encoding="utf-8", errors="ignore").read().split("\n")
i = 0
while i < len(L):
    s = L[i]
    if s.startswith("title:"): title = s[6:].strip()
    m = re.match(r"^// ([^(/].*)$", s)
    if m and not s.startswith("//notes"):
        head = m.group(1).strip(); name, label = (head.split(" - ", 1) + [""])[:2]
        name = name.strip(); j = i + 1; notes = ""
        while j < len(L) and L[j].startswith("//") and not re.match(r"^// [^(]", L[j]):
            if L[j].startswith("//notes:"): notes = L[j][8:]
            j += 1
        rows = []
        while j < len(L) and L[j].startswith("dimwishlist:"):
            mm = re.match(r"dimwishlist:item=(\d+)&perks=([\d,]+)", L[j])
            if mm: rows.append((int(mm.group(1)), [int(p) for p in mm.group(2).split(",") if p]))
            j += 1
        if rows and pve(label + " " + notes) and not re.search(r"\bpvp\b", label, re.I):
            w = W.setdefault(name, {"h": [], "cnt": collections.defaultdict(collections.Counter), "n": 0, "t": "", "mw": "", "x": "", "s": title, "k": label})
            for it, ps in rows:
                if it not in w["h"]: w["h"].append(it)
                n = len(ps)
                for k, p in enumerate(ps): w["cnt"][(n, k)][p] += 1
            w["n"] += len(rows)
            w["t"] = w["t"] or typ(notes + " " + title)
            w["mw"] = w["mw"] or mw(notes)
            if not w["x"] and notes:
                x = re.sub(r"^Constructed by [^:]*:\s*|^[^(:]*\([^)]*\):\s*", "", notes).strip().strip('"')
                w["x"] = re.split(r"(?<=[.!])\s", x)[0][:200]
        i = j if j > i + 1 else i + 1; continue
    i += 1
TR = {"reload":"Rechargement","reload speed":"Rechargement","handling":"Maniement","stability":"Stabilité","range":"Portée","velocity":"Vitesse du projectile","blast radius":"Rayon d'explosion","charge time":"Temps de charge","draw time":"Temps de bandage","impact":"Impact","accuracy":"Précision","shield duration":"Durée du bouclier","cooling efficiency":"Efficacité du refroidissement","guard endurance":"Endurance de garde","guard resistance":"Résistance de garde","airborne effectiveness":"Efficacité aérienne","aim assist":"Assistance à la visée","swing speed":"Vitesse d'attaque","ammo capacity":"Capacité de munitions"}
OUT = {}
for name, w in W.items():
    # Colonnes : on garde la forme de roll (nombre de perks) la plus fréquente.
    shapes = collections.Counter(); 
    for (n, k), c in w["cnt"].items(): shapes[n] += sum(c.values())
    n = shapes.most_common(1)[0][0]
    cols = [[p for p, _ in w["cnt"][(n, k)].most_common(3)] for k in range(n)]
    mws = []
    for q in re.split(r",|/| or | and ", w["mw"]):
        k = q.strip().lower()
        if k in TR and TR[k] not in mws: mws.append(TR[k])
    OUT[name] = {"h": w["h"][:6], "t": w["t"], "c": cols, "mw": mws, "s": w["s"]}
json.dump(OUT, open(out, "w"), ensure_ascii=False, separators=(",", ":"))
print(len(OUT), collections.Counter(w["t"] for w in OUT.values()).most_common())
