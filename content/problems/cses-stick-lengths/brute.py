import sys
data = sys.stdin.read().split()
n = int(data[0])
p = list(map(int, data[1:1 + n]))
# The optimum is at one of the given lengths: try each.
print(min(sum(abs(v - c) for v in p) for c in set(p)))
