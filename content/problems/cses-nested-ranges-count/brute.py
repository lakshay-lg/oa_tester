import sys
data = sys.stdin.read().split()
n = int(data[0])
r = [(int(data[1 + 2 * i]), int(data[2 + 2 * i])) for i in range(n)]
inside = lambda big, small: big[0] <= small[0] and small[1] <= big[1]
print(' '.join(str(sum(1 for j in range(n) if j != i and inside(r[i], r[j]))) for i in range(n)))
print(' '.join(str(sum(1 for j in range(n) if j != i and inside(r[j], r[i]))) for i in range(n)))
