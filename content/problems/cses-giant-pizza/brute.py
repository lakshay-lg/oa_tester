import sys
# Tries every set of toppings (fine for m ≤ 12).
data = sys.stdin.read().split()
n, m = int(data[0]), int(data[1])
wishes = [(data[2 + 4 * i], int(data[3 + 4 * i]), data[4 + 4 * i], int(data[5 + 4 * i])) for i in range(n)]
for mask in range(1 << m):
    on = lambda x: mask >> (x - 1) & 1
    if all((s1 == '+') == bool(on(x1)) or (s2 == '+') == bool(on(x2)) for s1, x1, s2, x2 in wishes):
        print(' '.join('+' if on(x) else '-' for x in range(1, m + 1)))
        break
else:
    print('IMPOSSIBLE')
