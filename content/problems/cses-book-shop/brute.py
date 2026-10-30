import sys
# Tries every set of books (fine for n ≤ 12).
data = sys.stdin.read().split()
n, x = int(data[0]), int(data[1])
h = list(map(int, data[2:2 + n]))
s = list(map(int, data[2 + n:2 + 2 * n]))
best = 0
for mask in range(1 << n):
    price = sum(h[i] for i in range(n) if mask >> i & 1)
    if price <= x:
        best = max(best, sum(s[i] for i in range(n) if mask >> i & 1))
print(best)
