import sys
# Tries every set that contains the number 1, so each split is seen once (fine for n ≤ 16).
n = int(sys.stdin.read().split()[0])
total = n * (n + 1) // 2
count = 0
if total % 2 == 0:
    for mask in range(1 << (n - 1)):  # bit i: whether the number i + 2 joins the number 1
        s = 1 + sum(i + 2 for i in range(n - 1) if mask >> i & 1)
        if s == total // 2:
            count += 1
print(count % 1000000007)
