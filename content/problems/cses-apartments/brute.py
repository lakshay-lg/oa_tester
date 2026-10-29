import sys

# Maximum bipartite matching (Kuhn's algorithm) between applicants and apartments that fit.
data = sys.stdin.read().split()
n, m, k = int(data[0]), int(data[1]), int(data[2])
a = list(map(int, data[3:3 + n]))
b = list(map(int, data[3 + n:3 + n + m]))
fits = [[j for j in range(m) if abs(a[i] - b[j]) <= k] for i in range(n)]
owner = [-1] * m

def augment(i, seen):
    for j in fits[i]:
        if not seen[j]:
            seen[j] = True
            if owner[j] < 0 or augment(owner[j], seen):
                owner[j] = i
                return True
    return False

print(sum(augment(i, [False] * m) for i in range(n)))
