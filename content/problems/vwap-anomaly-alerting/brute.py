from fractions import Fraction


def vwapAlerts(price, quantity, queries):
    # Every window, exact rational arithmetic, then classic interval stabbing.
    out = []
    for L, R, kmin, kmax in queries:
        main = Fraction(sum(price[t] * quantity[t] for t in range(L, R + 1)), sum(quantity[L:R + 1]))
        windows = []
        for i in range(L, R + 1):
            for j in range(i + kmin - 1, min(R, i + kmax - 1) + 1):
                sub = Fraction(sum(price[t] * quantity[t] for t in range(i, j + 1)), sum(quantity[i:j + 1]))
                if abs(sub - main) <= main / 20:
                    windows.append((j, i))
        windows.sort()
        alerts, last = 0, -1
        for j, i in windows:
            if i > last:
                alerts += 1
                last = j
        out.append(alerts)
    return out
