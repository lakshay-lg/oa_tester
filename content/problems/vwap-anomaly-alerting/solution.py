from typing import List


def vwapAlerts(price: List[int], quantity: List[int], queries: List[List[int]]) -> List[int]:
    n = len(price)
    pre_q = [0] * (n + 1)
    pre_pq = [0] * (n + 1)
    for t in range(n):
        pre_q[t + 1] = pre_q[t] + quantity[t]
        pre_pq[t + 1] = pre_pq[t] + price[t] * quantity[t]

    answers = []
    for L, R, kmin, kmax in queries:
        A = pre_pq[R + 1] - pre_pq[L]
        B = pre_q[R + 1] - pre_q[L]
        alerts = 0
        pending = None
        for i in range(L, R + 1):
            if pending is not None and i > pending:
                alerts += 1
                pending = None
            hi = min(R, i + kmax - 1)
            if pending is not None:
                hi = min(hi, pending - 1)
            pq_i, q_i = pre_pq[i], pre_q[i]
            for j in range(i + kmin - 1, hi + 1):
                spq = pre_pq[j + 1] - pq_i
                sq = pre_q[j + 1] - q_i
                y = A * sq
                if 20 * abs(B * spq - y) <= y:
                    pending = j
                    break
        if pending is not None:
            alerts += 1
        answers.append(alerts)
    return answers
