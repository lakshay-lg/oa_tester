import re
import sys

# Every stretch [l, r]: its step directions must read rise+ fall+ rise+.
data = sys.stdin.read().split()
n = int(data[0])
a = [int(t) for t in data[1:1 + n]]
steps = "".join("u" if a[i] < a[i + 1] else "d" if a[i] > a[i + 1] else "=" for i in range(n - 1))
shape = re.compile(r"u+d+u+")
best = None
for l in range(n):
    total = a[l]
    for r in range(l + 1, n):
        total += a[r]
        if shape.fullmatch(steps[l:r]) and (best is None or total > best):
            best = total
print(best)
