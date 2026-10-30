import sys
# Plain recursion over the last coin, without remembering results (fine while the count is small).
data = sys.stdin.read().split()
n, x = int(data[0]), int(data[1])
c = list(map(int, data[2:2 + n]))

def count(s):
    if s == 0:
        return 1
    return sum(count(s - v) for v in c if v <= s)

print(count(x) % 1000000007)
