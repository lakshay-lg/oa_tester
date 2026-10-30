import sys
data = sys.stdin.read().split()
n = int(data[0])
x = list(map(int, data[1:1 + n]))
MOD = 1000000007
if n <= 14:
    # Every non-empty set of positions, kept if its values increase.
    count = 0
    for mask in range(1, 1 << n):
        vals = [x[i] for i in range(n) if mask >> i & 1]
        if all(vals[k] < vals[k + 1] for k in range(len(vals) - 1)):
            count += 1
    print(count % MOD)
else:
    # The quadratic DP over the last position.
    end = [1] * n
    for i in range(n):
        for j in range(i):
            if x[j] < x[i]:
                end[i] += end[j]
    print(sum(end) % MOD)
