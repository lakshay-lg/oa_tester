import sys
# Plain recursion over the last throw, without remembering results (fine for n ≤ 18).
n = int(sys.stdin.read().split()[0])

def count(s):
    if s == 0:
        return 1
    return sum(count(s - d) for d in range(1, 7) if d <= s)

print(count(n) % 1000000007)
