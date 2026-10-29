import sys
data = sys.stdin.read().split()
n = int(data[0])
k = data[1:1 + n]
best = 0
for i in range(n):
    seen = set()
    for j in range(i, n):
        if k[j] in seen:
            break
        seen.add(k[j])
    best = max(best, len(seen))
print(best)
