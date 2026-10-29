import sys
data = sys.stdin.read().split()
n = int(data[0])
r = [(int(data[1 + 2 * i]), int(data[2 + 2 * i])) for i in range(n)]
inside = lambda big, small: big[0] <= small[0] and small[1] <= big[1]
print(' '.join('1' if any(j != i and inside(r[i], r[j]) for j in range(n)) else '0' for i in range(n)))
print(' '.join('1' if any(j != i and inside(r[j], r[i]) for j in range(n)) else '0' for i in range(n)))
