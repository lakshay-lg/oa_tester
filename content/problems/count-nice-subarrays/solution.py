import sys


def main():
    data = sys.stdin.read().split()
    k = int(data[0])
    nums = data[1:]
    seen = [0] * (len(nums) + 2)
    seen[0] = 1
    odds = 0
    ans = 0
    for tok in nums:
        odds += int(tok) & 1
        if odds >= k:
            ans += seen[odds - k]
        seen[odds] += 1
    print(ans)


main()
