import sys
data = sys.stdin.read().split()
n = int(data[0])
x = data[1:1 + n]
total = 0
for i in range(n):
    seen = set()
    for j in range(i, n):
        if x[j] in seen:
            break
        seen.add(x[j])
        total += 1
print(total)
