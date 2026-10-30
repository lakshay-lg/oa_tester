import sys
# Different method: grow, step by step, the set of squares the monsters could occupy and the set of squares
# you could stand on, until one of yours is on the boundary (fine for small maps).
data = sys.stdin.read().split()
n, m = int(data[0]), int(data[1])
g = data[2:2 + n]
moves = [(0, -1, 'L'), (0, 1, 'R'), (-1, 0, 'U'), (1, 0, 'D')]

def free(i, j):
    return 0 <= i < n and 0 <= j < m and g[i][j] != '#'

def border(i, j):
    return i in (0, n - 1) or j in (0, m - 1)

mons = {(i, j) for i in range(n) for j in range(m) if g[i][j] == 'M'}
start = next((i, j) for i in range(n) for j in range(m) if g[i][j] == 'A')
prev = {start: None}
layer = {start}
end = start if border(*start) else None
while end is None and layer:
    mons = mons | {(i + di, j + dj) for i, j in mons for di, dj, _ in moves if free(i + di, j + dj)}
    nxt = set()
    for i, j in layer:
        for di, dj, ch in moves:
            a, b = i + di, j + dj
            if free(a, b) and (a, b) not in mons and (a, b) not in prev:
                prev[(a, b)] = (i, j, ch)
                nxt.add((a, b))
    layer = nxt
    end = next((c for c in sorted(layer) if border(*c)), None)
if end is None:
    print('NO')
else:
    path = []
    cur = end
    while prev[cur] is not None:
        i, j, ch = prev[cur]
        path.append(ch)
        cur = (i, j)
    print('YES')
    print(len(path))
    print(''.join(reversed(path)))
