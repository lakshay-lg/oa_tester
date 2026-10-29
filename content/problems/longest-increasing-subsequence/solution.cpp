class Solution {
public:
    int lengthOfLIS(vector<int>& nums) {
        // tails[L] = smallest value that ends an increasing subsequence of length L + 1.
        vector<int> tails;
        for (int x : nums) {
            auto it = lower_bound(tails.begin(), tails.end(), x);  // first tail >= x
            if (it == tails.end()) tails.push_back(x);
            else *it = x;
        }
        return (int)tails.size();
    }
};
