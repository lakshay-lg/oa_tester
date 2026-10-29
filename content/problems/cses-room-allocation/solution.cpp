#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<array<int, 3>> c(n);  // arrival, departure, index
    for (int i = 0; i < n; i++) { cin >> c[i][0] >> c[i][1]; c[i][2] = i; }
    sort(c.begin(), c.end());
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> busy;  // (departure, room)
    vector<int> room(n);
    int rooms = 0;
    for (auto& [a, b, i] : c) {
        if (!busy.empty() && busy.top().first < a) {
            room[i] = busy.top().second;
            busy.pop();
        } else {
            room[i] = ++rooms;
        }
        busy.push({b, room[i]});
    }
    string out = to_string(rooms) + "\n";
    for (int i = 0; i < n; i++) { out += to_string(room[i]); out += i + 1 < n ? ' ' : '\n'; }
    cout << out;
}
