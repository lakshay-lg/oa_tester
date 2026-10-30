import sys
# The quadratic DP: the longest increasing subsequence ending at each position (fine for n ≤ 2000).
data = sys.stdin.read().split()
n = int(data[0])
x = list(map(int, data[1:1 + n]))
best = [1] * n
for i in range(n):
    for j in range(i):
        if x[j] < x[i] and best[j] + 1 > best[i]:
            best[i] = best[j] + 1
print(max(best))
