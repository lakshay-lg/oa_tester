import sys
n = int(sys.stdin.read().split()[0])
kids = list(range(1, n + 1))
out, idx = [], 0
while kids:
    idx = (idx + 1) % len(kids)
    out.append(kids.pop(idx))
    if kids:
        idx %= len(kids)
print(' '.join(map(str, out)))
