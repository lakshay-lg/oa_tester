class Solution:
    def longestCommonSubsequence(self, str1: str, str2: str) -> int:
        # dp over prefixes, two rows: prev = row i - 1, cur = row i.
        m = len(str2)
        prev = [0] * (m + 1)
        for a in str1:
            cur = [0] * (m + 1)
            for j in range(1, m + 1):
                if a == str2[j - 1]:
                    cur[j] = prev[j - 1] + 1
                else:
                    cur[j] = prev[j] if prev[j] > cur[j - 1] else cur[j - 1]
            prev = cur
        return prev[m]
