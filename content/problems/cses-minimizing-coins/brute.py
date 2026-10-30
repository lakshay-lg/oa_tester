import sys
# Exhaustive over how many coins of each value to use (fine for small x).
data = sys.stdin.read().split()
n, x = int(data[0]), int(data[1])
c = list(map(int, data[2:2 + n]))
best = None

def go(i, left, used):
    global best
    if left == 0:
        if best is None or used < best:
            best = used
        return
    if i == n:
        return
    k = 0
    while k * c[i] <= left:
        go(i + 1, left - k * c[i], used + k)
        k += 1

go(0, x, 0)
print(-1 if best is None else best)
