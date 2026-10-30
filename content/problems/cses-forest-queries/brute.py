import sys
data = sys.stdin.read().split()
n, q = int(data[0]), int(data[1])
grid = data[2:2 + n]
out = []
p = 2 + n
for _ in range(q):
    y1, x1, y2, x2 = map(int, data[p:p + 4])
    p += 4
    out.append(sum(grid[y][x1 - 1:x2].count('*') for y in range(y1 - 1, y2)))
print('\n'.join(map(str, out)))
