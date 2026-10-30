import sys
# Exhaustive over how many coins of each value to use (fine for small x).
data = sys.stdin.read().split()
n, x = int(data[0]), int(data[1])
c = list(map(int, data[2:2 + n]))

def count(i, left):
    if left == 0:
        return 1
    if i == n:
        return 0
    total, k = 0, 0
    while k * c[i] <= left:
        total += count(i + 1, left - k * c[i])
        k += 1
    return total

print(count(0, x) % 1000000007)
