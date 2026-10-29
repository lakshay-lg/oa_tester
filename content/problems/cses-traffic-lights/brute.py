import sys
data = sys.stdin.read().split()
x, n = int(data[0]), int(data[1])
lights = [0, x]
out = []
for p in map(int, data[2:2 + n]):
    lights.append(p)
    s = sorted(lights)
    out.append(str(max(b - a for a, b in zip(s, s[1:]))))
print(' '.join(out))
