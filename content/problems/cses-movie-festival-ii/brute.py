import sys
# Exhaustive (fine for n ≤ 9, k ≤ 3): in order of start time, every movie is skipped or given to a member who
# is free by its start.
data = sys.stdin.read().split()
n, k = int(data[0]), int(data[1])
movies = sorted((int(data[2 + 2 * i]), int(data[3 + 2 * i])) for i in range(n))
best = 0

def go(i, free, count):
    global best
    if count + (n - i) <= best:
        return
    if i == n:
        best = count
        return
    a, b = movies[i]
    for m in range(k):
        if free[m] <= a:
            old = free[m]
            free[m] = b
            go(i + 1, free, count + 1)
            free[m] = old
    go(i + 1, free, count)

go(0, [0] * k, 0)
print(best)
