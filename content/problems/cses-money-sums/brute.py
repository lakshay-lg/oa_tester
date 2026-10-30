import sys
# Adds up every non-empty selection of coins (fine for n ≤ 12).
data = sys.stdin.read().split()
n = int(data[0])
x = list(map(int, data[1:1 + n]))
sums = set()
for mask in range(1, 1 << n):
    sums.add(sum(x[i] for i in range(n) if mask >> i & 1))
sums = sorted(sums)
print(len(sums))
print(' '.join(map(str, sums)))
