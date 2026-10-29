class Solution:
    def lengthOfLIS(self, nums):
        # O(n^2): best[i] = longest strictly increasing subsequence ending at i.
        best = [1] * len(nums)
        for i in range(len(nums)):
            for j in range(i):
                if nums[j] < nums[i] and best[j] + 1 > best[i]:
                    best[i] = best[j] + 1
        return max(best)
