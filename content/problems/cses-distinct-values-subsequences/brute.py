import sys
data = sys.stdin.read().split()
n = int(data[0])
x = data[1:1 + n]
count = 0
for mask in range(1, 1 << n):
    vals = [x[i] for i in range(n) if mask >> i & 1]
    if len(vals) == len(set(vals)):
        count += 1
print(count % 1000000007)
