import sys
# Different strategy: by arrival, give each customer the lowest-numbered room that is free.
data = sys.stdin.read().split()
n = int(data[0])
c = sorted((int(data[1 + 2 * i]), int(data[2 + 2 * i]), i) for i in range(n))
last = []  # last departure per room
room = [0] * n
for a, b, i in c:
    for r, dep in enumerate(last):
        if dep < a:
            last[r] = b
            room[i] = r + 1
            break
    else:
        last.append(b)
        room[i] = len(last)
print(len(last))
print(' '.join(map(str, room)))
