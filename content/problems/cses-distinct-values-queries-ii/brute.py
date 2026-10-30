import sys
data = sys.stdin.buffer.read().split()
n, q = int(data[0]), int(data[1])
x = data[2:2 + n]
p = 2 + n
out = []
for _ in range(q):
    t, a, b = data[p], int(data[p + 1]), data[p + 2]
    p += 3
    if t == b'1':
        x[a - 1] = b
    else:
        part = x[a - 1:int(b)]
        out.append('YES' if len(set(part)) == len(part) else 'NO')
print('\n'.join(out))
