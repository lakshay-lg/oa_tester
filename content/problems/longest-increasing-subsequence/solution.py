from bisect import bisect_left


class Solution:
    def lengthOfLIS(self, nums: List[int]) -> int:
        # tails[L] = smallest value that ends an increasing subsequence of length L + 1.
        tails = []
        for x in nums:
            i = bisect_left(tails, x)  # first tail >= x
            if i == len(tails):
                tails.append(x)
            else:
                tails[i] = x
        return len(tails)
