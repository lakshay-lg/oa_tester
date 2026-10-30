import sys
data = sys.stdin.buffer.read().split()
n, q = int(data[0]), int(data[1])
movies = sorted(((int(data[2 + 2 * i]), int(data[3 + 2 * i])) for i in range(n)), key=lambda m: m[1])
out = []
for i in range(q):
    a, b = int(data[2 + 2 * n + 2 * i]), int(data[3 + 2 * n + 2 * i])
    now = a
    count = 0
    for s, e in movies:
        if e > b:
            break
        if s >= now:
            count += 1
            now = e
    out.append(count)
print('\n'.join(map(str, out)))
