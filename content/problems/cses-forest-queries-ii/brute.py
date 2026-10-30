import sys
data = sys.stdin.read().split()
n, q = int(data[0]), int(data[1])
grid = [list(r) for r in data[2:2 + n]]
p = 2 + n
out = []
for _ in range(q):
    if data[p] == '1':
        y, x = int(data[p + 1]) - 1, int(data[p + 2]) - 1
        grid[y][x] = '.' if grid[y][x] == '*' else '*'
        p += 3
    else:
        y1, x1, y2, x2 = map(int, data[p + 1:p + 5])
        p += 5
        out.append(sum(grid[y][x1 - 1:x2].count('*') for y in range(y1 - 1, y2)))
print('\n'.join(map(str, out)))
