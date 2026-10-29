from itertools import combinations


class Solution:
    def longestCommonSubsequence(self, str1, str2):
        # Try every subsequence of the shorter string, longest first (small inputs only).
        short, other = (str1, str2) if len(str1) <= len(str2) else (str2, str1)

        def is_subsequence(t, s):
            it = iter(s)
            return all(ch in it for ch in t)

        for k in range(len(short), 0, -1):
            for idx in combinations(range(len(short)), k):
                if is_subsequence(''.join(short[i] for i in idx), other):
                    return k
        return 0
