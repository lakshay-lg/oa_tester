You are given two arrays of size `N`, `price` (P) and `quantity` (Q), describing a stock's trade history. The volume-weighted average price of a contiguous range is

`VWAP(L, R) = Σ(Pᵢ · Qᵢ) / ΣQᵢ` over `i` in `[L, R]`.

Each query is `[L, R, Kmin, Kmax]`. For that query:

1. Compute `VWAP_main` of the whole window `[L, R]`.
2. A sub-window `[i, j]` inside `[L, R]` is **defective** if its length `j − i + 1` is between `Kmin` and `Kmax` inclusive, and `|VWAP_sub − VWAP_main| ≤ 0.05 · VWAP_main`.
3. An alert placed at index `X` covers every defective sub-window that contains `X`. Find the fewest alerts that cover all defective sub-windows.

Return one answer per query, in order. Indices are 0-based and inclusive.

## Constraints

These were not in the write-up; this version assumes:

- `1 ≤ N ≤ 1000`
- `1 ≤ price[i], quantity[i] ≤ 10⁹`
- `1 ≤ number of queries ≤ 100`
- `0 ≤ L ≤ R < N` and `1 ≤ Kmin ≤ Kmax ≤ R − L + 1`
