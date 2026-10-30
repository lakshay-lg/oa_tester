import sys
# Backtracking: cover the first empty cell (row by row) with a horizontal or a vertical domino
# (fine for small boards).
sys.setrecursionlimit(10000)
n, m = map(int, sys.stdin.read().split()[:2])
grid = [[False] * m for _ in range(n)]

def count(pos):
    while pos < n * m and grid[pos // m][pos % m]:
        pos += 1
    if pos == n * m:
        return 1
    r, c = divmod(pos, m)
    total = 0
    if c + 1 < m and not grid[r][c + 1]:
        grid[r][c] = grid[r][c + 1] = True
        total += count(pos + 1)
        grid[r][c] = grid[r][c + 1] = False
    if r + 1 < n and not grid[r + 1][c]:
        grid[r][c] = grid[r + 1][c] = True
        total += count(pos + 1)
        grid[r][c] = grid[r + 1][c] = False
    return total

print(count(0) % 1000000007)
