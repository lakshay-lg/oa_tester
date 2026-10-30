import sys
# Different method: keep a label per city and relabel the whole smaller side on every merge (fine for small n).
data = sys.stdin.read().split()
n, m = int(data[0]), int(data[1])
label = list(range(n + 1))
out = []
for i in range(m):
    a, b = int(data[2 + 2 * i]), int(data[3 + 2 * i])
    la, lb = label[a], label[b]
    if la != lb:
        for v in range(1, n + 1):
            if label[v] == lb:
                label[v] = la
    sizes = {}
    for v in range(1, n + 1):
        sizes[label[v]] = sizes.get(label[v], 0) + 1
    out.append(f'{len(sizes)} {max(sizes.values())}')
print('\n'.join(out))
