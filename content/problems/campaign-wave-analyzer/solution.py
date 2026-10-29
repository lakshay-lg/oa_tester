import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    a = list(map(int, data[1:1 + n]))
    NEG = None
    up1 = down = up2 = best = NEG
    for i in range(1, n):
        x, y = a[i - 1], a[i]
        n_up1 = n_down = n_up2 = NEG
        if x < y:
            n_up1 = y + (x if up1 is None else max(x, up1))
            prev = down if up2 is None else (up2 if down is None else max(down, up2))
            if prev is not None:
                n_up2 = y + prev
        elif x > y:
            prev = down if up1 is None else (up1 if down is None else max(up1, down))
            if prev is not None:
                n_down = y + prev
        up1, down, up2 = n_up1, n_down, n_up2
        if up2 is not None and (best is None or up2 > best):
            best = up2
    print(best)


main()
