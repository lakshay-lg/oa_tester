import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    r = [int(data[2 + 2 * i]) for i in range(n)]
    if any(2 * x + 1 >= n for x in r):
        print(1)
        return

    # Circle unrolled onto a line: copy c of tower i covers [i - r + c*n, i + r + 1 + c*n) (shifted by n).
    M = 4 * n + 2
    far = list(range(1, M + 1))
    far[-1] = M - 1
    for c in range(3):
        off = n + c * n
        for i in range(n):
            lo = i - r[i] + off
            hi = i + r[i] + 1 + off
            if hi > M - 1:
                hi = M - 1
            if hi > far[lo]:
                far[lo] = hi
    best_so_far = 0
    for x in range(M):  # furthest reach among arcs starting at or before x
        if far[x] > best_so_far:
            best_so_far = far[x]
        far[x] = best_so_far

    LOG = max(1, n.bit_length() + 1)
    up = [far]
    for _ in range(1, LOG):
        prev = up[-1]
        up.append([prev[prev[x]] for x in range(M)])

    best = n
    for i in range(n):
        L = i - r[i] + n
        pos = i + r[i] + 1 + n
        target = L + n
        used = 1
        if pos < target:
            for k in range(LOG - 1, -1, -1):
                nxt = up[k][pos]
                if nxt < target:
                    pos = nxt
                    used += 1 << k
            used += 1
        if used < best:
            best = used
    print(best)


main()
