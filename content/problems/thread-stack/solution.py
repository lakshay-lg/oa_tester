from typing import List


def findMinIncrease(threadSize: List[int]) -> int:
    a = threadSize
    n = len(a)

    def c(i):
        return max(0, max(a[i - 1], a[i + 1]) + 1 - a[i])

    if n % 2 == 1:
        return sum(c(i) for i in range(1, n - 1, 2))

    m = (n - 2) // 2
    pre = [0] * (m + 1)
    suf = [0] * (m + 1)
    for k in range(1, m + 1):
        pre[k] = pre[k - 1] + c(2 * k - 1)
        suf[k] = suf[k - 1] + c(n - 2 * k)
    return min(pre[k] + suf[m - k] for k in range(m + 1))
