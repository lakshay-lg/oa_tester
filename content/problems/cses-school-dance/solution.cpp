#include <bits/stdc++.h>
using namespace std;

vector<vector<int>> likes;
vector<int> partner, seenIn;  // seenIn[girl]: the last search that visited her
int stamp = 0;

bool match(int boy) {
    for (int girl : likes[boy]) {
        if (seenIn[girl] == stamp) continue;
        seenIn[girl] = stamp;
        if (!partner[girl] || match(partner[girl])) {
            partner[girl] = boy;
            return true;
        }
    }
    return false;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m, k;
    cin >> n >> m >> k;
    likes.resize(n + 1);
    partner.assign(m + 1, 0);
    seenIn.assign(m + 1, 0);
    for (int i = 0; i < k; i++) {
        int a, b;
        cin >> a >> b;
        likes[a].push_back(b);
    }
    int pairs = 0;
    for (int boy = 1; boy <= n; boy++) {
        stamp++;
        pairs += match(boy);
    }
    cout << pairs << "\n";
    for (int girl = 1; girl <= m; girl++)
        if (partner[girl]) cout << partner[girl] << " " << girl << "\n";
}
