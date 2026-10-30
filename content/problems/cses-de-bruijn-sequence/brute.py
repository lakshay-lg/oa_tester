import sys
# Different method: the greedy "prefer a one" construction. Start with n zeros and append 1 when that creates a
# new n-bit window, otherwise 0.
n = int(sys.stdin.read().split()[0])
s = '0' * n
seen = {s}
while len(seen) < 2 ** n:
    for b in '10':
        w = s[len(s) - n + 1:] + b if n > 1 else b
        if w not in seen:
            seen.add(w)
            s += b
            break
print(s)
