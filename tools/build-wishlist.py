import sys, re, collections
# Usage : python3 tools/build-wishlist.py voltron.txt data/wishlist.txt  (voltron.txt : https://raw.githubusercontent.com/48klocs/dim-wish-list-sources/master/voltron.txt)
src, out = sys.argv[1], sys.argv[2]
rolls = collections.defaultdict(set)
for line in open(src, encoding='utf-8', errors='ignore'):
    if not line.startswith('dimwishlist:item='): continue
    m = re.match(r'dimwishlist:item=(-?\d+)(?:&perks=([\d,]+))?', line)
    if not m or not m.group(2): continue
    item = int(m.group(1))
    perks = tuple(sorted(set(int(p) for p in m.group(2).split(',') if p)))
    if perks: rolls[item].add(perks)
# remove rolls that are supersets of another roll for the same item (a subset already matches)
perk_ids = {}
lines = []
for item in sorted(rolls):
    rs = sorted(rolls[item], key=len)
    keep = []
    for r in rs:
        sr = set(r)
        if any(set(k) <= sr for k in keep): continue
        keep.append(r)
    enc = []
    for r in keep:
        enc.append('.'.join(format(perk_ids.setdefault(p, len(perk_ids)), 'x') for p in r))
    lines.append(f"{item}:{'|'.join(enc)}")
with open(out, 'w') as f:
    f.write('# Wishlist DIM (voltron, 48klocs/dim-wish-list-sources) compactée : ligne 1 = perks, puis item:roll|roll (indices hex)\n')
    f.write(','.join(str(p) for p in perk_ids) + '\n')
    f.write('\n'.join(lines) + '\n')
print(len(rolls), len(perk_ids))
