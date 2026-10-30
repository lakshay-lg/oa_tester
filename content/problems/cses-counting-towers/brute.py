import sys
# Counts every way to cut the 2 × n area into rectangles: take the first empty cell (lowest row first, then the
# left column) and try every rectangle that has it as its lower-left corner (fine for n ≤ 8).
data = sys.stdin.read().split()
t = int(data[0])
memo = {}

def count(n):
    filled = [[False, False] for _ in range(n)]

    def free(r, c, h, w):
        return r + h <= n and c + w <= 2 and all(not filled[rr][cc] for rr in range(r, r + h) for cc in range(c, c + w))

    def put(r, c, h, w, value):
        for rr in range(r, r + h):
            for cc in range(c, c + w):
                filled[rr][cc] = value

    def go():
        for r in range(n):
            for c in range(2):
                if not filled[r][c]:
                    total = 0
                    for w in (1, 2):
                        h = 1
                        while free(r, c, h, w):
                            put(r, c, h, w, True)
                            total += go()
                            put(r, c, h, w, False)
                            h += 1
                    return total
        return 1

    return go()

out = []
for k in range(t):
    n = int(data[1 + k])
    if n not in memo:
        memo[n] = count(n) % 1000000007
    out.append(str(memo[n]))
print('\n'.join(out))
