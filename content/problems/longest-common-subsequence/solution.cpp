class Solution {
public:
    int longestCommonSubsequence(string str1, string str2) {
        // dp over prefixes, two rows: prev = row i - 1, cur = row i.
        int m = str2.size();
        vector<int> prev(m + 1, 0), cur(m + 1, 0);
        for (char a : str1) {
            for (int j = 1; j <= m; j++)
                cur[j] = a == str2[j - 1] ? prev[j - 1] + 1 : max(prev[j], cur[j - 1]);
            swap(prev, cur);
        }
        return prev[m];
    }
};
