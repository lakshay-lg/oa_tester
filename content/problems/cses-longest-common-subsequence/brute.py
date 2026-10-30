import sys
# Tries every subsequence of the first array (fine for n ≤ 10) and keeps the longest that is also a
# subsequence of the second.
data = sys.stdin.read().split()
n, m = int(data[0]), int(data[1])
a = data[2:2 + n]
b = data[2 + n:2 + n + m]

def inside(seq, arr):
    it = iter(arr)
    return all(v in it for v in seq)

best = []
for mask in range(1 << n):
    seq = [a[i] for i in range(n) if mask >> i & 1]
    if len(seq) > len(best) and inside(seq, b):
        best = seq
print(len(best))
print(' '.join(best))
