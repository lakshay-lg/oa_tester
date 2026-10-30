import sys
# Checks every number in the range (fine for ranges of up to about 10⁵ numbers).
a, b = map(int, sys.stdin.read().split()[:2])
count = 0
for v in range(a, b + 1):
    s = str(v)
    if all(s[i] != s[i + 1] for i in range(len(s) - 1)):
        count += 1
print(count)
