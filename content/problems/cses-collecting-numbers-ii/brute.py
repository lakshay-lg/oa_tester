import sys
data = sys.stdin.read().split()
n, m = int(data[0]), int(data[1])
arr = [0] + list(map(int, data[2:2 + n]))
out = []
idx = 2 + n
for _ in range(m):
    a, b = int(data[idx]), int(data[idx + 1])
    idx += 2
    arr[a], arr[b] = arr[b], arr[a]
    pos = [0] * (n + 1)
    for i in range(1, n + 1):
        pos[arr[i]] = i
    out.append(str(1 + sum(1 for v in range(2, n + 1) if pos[v] < pos[v - 1])))
print('\n'.join(out))
