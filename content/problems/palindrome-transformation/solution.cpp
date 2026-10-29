// Union-find over compressed values.
struct DSU {
    vector<int> p, r;
    DSU(int n) : p(n), r(n, 0) { iota(p.begin(), p.end(), 0); }
    int find(int x) {
        while (p[x] != x) x = p[x] = p[p[x]];
        return x;
    }
    bool unite(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;          // already forced equal
        if (r[a] < r[b]) swap(a, b);
        p[b] = a;
        if (r[a] == r[b]) r[a]++;
        return true;                       // one rename spent
    }
};

int getMinOperations(vector<int> data) {
    int n = data.size();

    // Compress values (up to 1e9) to 0..k-1.
    vector<int> vals(data);
    sort(vals.begin(), vals.end());
    vals.erase(unique(vals.begin(), vals.end()), vals.end());
    auto id = [&](int v) {
        return int(lower_bound(vals.begin(), vals.end(), v) - vals.begin());
    };

    DSU dsu(vals.size());
    int ops = 0;
    for (int i = 0, j = n - 1; i < j; i++, j--) {
        if (data[i] != data[j] && dsu.unite(id(data[i]), id(data[j])))
            ops++;
    }
    return ops;
}
