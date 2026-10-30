import sys
data = sys.stdin.buffer.read().split()
n, q = int(data[0]), int(data[1])
arrays = [list(map(int, data[2:2 + n]))]
p = 2 + n
out = []
for _ in range(q):
    kind, k = int(data[p]), int(data[p + 1]) - 1
    if kind == 3:
        arrays.append(arrays[k][:])
        p += 2
    elif kind == 1:
        arrays[k][int(data[p + 2]) - 1] = int(data[p + 3])
        p += 4
    else:
        out.append(sum(arrays[k][int(data[p + 2]) - 1:int(data[p + 3])]))
        p += 4
print('\n'.join(map(str, out)))
