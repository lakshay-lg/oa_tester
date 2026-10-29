import sys
data = sys.stdin.read().split()
n, m = int(data[0]), int(data[1])
prices = list(map(int, data[2:2 + n]))
out = []
for t in map(int, data[2 + n:2 + n + m]):
    best = -1
    for i, h in enumerate(prices):
        if h <= t and (best < 0 or h > prices[best]):
            best = i
    if best < 0:
        out.append('-1')
    else:
        out.append(str(prices.pop(best)))
print('\n'.join(out))
