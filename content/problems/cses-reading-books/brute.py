import sys
# Exhaustive search over schedules (fine for n ≤ 5): repeatedly pick a friend and a book they have not read,
# and start it as early as possible: after that friend's previous book and, if the other friend has already
# read this book, after they finished it. Some sequence of choices builds an optimal schedule.
data = sys.stdin.read().split()
n = int(data[0])
t = list(map(int, data[1:1 + n]))
best = 2 * sum(t)  # one friend after the other always works
end = [[None] * n, [None] * n]  # end[f][i]: when friend f finished book i (None: not scheduled yet)

def dfs(free, left):
    global best
    if max(free) >= best:
        return
    if left == 0:
        best = max(free)
        return
    for f in (0, 1):
        for i in range(n):
            if end[f][i] is None:
                other = end[1 - f][i]
                start = free[f] if other is None else max(free[f], other)
                end[f][i] = start + t[i]
                nxt = list(free)
                nxt[f] = start + t[i]
                dfs(nxt, left - 1)
                end[f][i] = None

dfs([0, 0], 2 * n)
print(best)
