import sys
# Tries every way to split the people into groups (fine for n ≤ 8) and keeps the fewest groups that fit.
data = sys.stdin.read().split()
n, x = int(data[0]), int(data[1])
w = list(map(int, data[2:2 + n]))
best = n  # everyone alone always fits

def go(i, loads):
    global best
    if len(loads) >= best:
        return
    if i == n:
        best = len(loads)
        return
    for k in range(len(loads)):
        if loads[k] + w[i] <= x:
            loads[k] += w[i]
            go(i + 1, loads)
            loads[k] -= w[i]
    loads.append(w[i])
    go(i + 1, loads)
    loads.pop()

go(0, [])
print(best)
