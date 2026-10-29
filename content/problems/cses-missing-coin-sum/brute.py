import sys
data = sys.stdin.read().split()
n = int(data[0])
reach = {0}
for c in map(int, data[1:1 + n]):
    reach |= {r + c for r in reach}
s = 1
while s in reach:
    s += 1
print(s)
