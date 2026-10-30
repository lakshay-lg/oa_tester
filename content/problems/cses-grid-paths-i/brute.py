import sys
# Walks every right/down path (fine for n ≤ 8).
data = sys.stdin.read().split()
n = int(data[0])
g = data[1:1 + n]

def count(i, j):
    if i >= n or j >= n or g[i][j] == '*':
        return 0
    if i == n - 1 and j == n - 1:
        return 1
    return count(i + 1, j) + count(i, j + 1)

print(count(0, 0) % 1000000007)
