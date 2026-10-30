## Approach

Work offline. Collect every salary that can ever appear (the starting ones and every `x`), sort and
deduplicate them: at most `n + q` values, numbered `1 … m`. A Fenwick tree over these numbers holds how many
employees currently earn each salary.

- `! k x`: add −1 at `pₖ`'s number, set `pₖ = x`, add +1 at `x`'s number.
- `? a b`: the salaries in `a … b` are the numbers from `lower_bound(a)` to `upper_bound(b) − 1`; answer
  with the difference of two prefix sums.

An order-statistics tree (`__gnu_pbds`) also works, but it is not available in the browser compiler.

## Complexity

Time `O((n + q) log(n + q))`, space `O(n + q)`.

## Pitfalls

- Bounds `a` and `b` need not be salaries of anyone; use binary search on the sorted list, not a map
  lookup.
- Read the query letters as characters or strings (`!` and `?`).
