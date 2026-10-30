import sys
data = sys.stdin.read().split()
n, k = int(data[0]), int(data[1])
x = data[2:2 + n]
total = 0
for i in range(n):
    seen = set()
    for j in range(i, n):
        seen.add(x[j])
        if len(seen) > k:
            break
        total += 1
print(total)
