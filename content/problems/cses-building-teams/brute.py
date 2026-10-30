import sys
# Different method: union-find that also tracks whether two pupils must be in the same or different teams.
data = sys.stdin.read().split()
n, m = int(data[0]), int(data[1])
parent = list(range(n + 1))
parity = [0] * (n + 1)  # team difference to the parent

def find(x):
    path = []
    while parent[x] != x:
        path.append(x)
        x = parent[x]
    for v in reversed(path):  # nearest the root first
        if parent[v] != x:
            parity[v] ^= parity[parent[v]]
        parent[v] = x
    return x

ok = True
for i in range(m):
    a, b = int(data[2 + 2 * i]), int(data[3 + 2 * i])
    ra, rb = find(a), find(b)
    if ra == rb:
        if parity[a] == parity[b]:
            ok = False
            break
    else:
        parent[ra] = rb
        parity[ra] = parity[a] ^ parity[b] ^ 1
if not ok:
    print('IMPOSSIBLE')
else:
    teams = []
    for v in range(1, n + 1):
        find(v)
        teams.append(str(1 + parity[v]))
    print(' '.join(teams))
