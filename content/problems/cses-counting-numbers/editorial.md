## Approach

Let `f(N)` count the valid integers in `[0, N]`; the answer is `f(b) − f(a − 1)` with `f(−1) = 0`. For `N ≥ 1`
with digits `d₁ d₂ … d_L`:

- the number `0`: 1;
- every length `k < L`: the first digit is 1–9 and each later digit is one of the 9 digits different from the
  one before it, so `9^k` numbers;
- length `L` and smaller than `N`: such a number copies `N` up to some position `i` and then has a smaller digit
  there (nonzero when `i = 1`, and different from `dᵢ₋₁`); each of the remaining `L − i` positions then has 9
  choices. If `dᵢ = dᵢ₋₁`, longer copies of `N`'s prefix are already invalid: stop there;
- `N` itself, if the walk reaches the end: 1.

## Complexity

`O(L·10)` per call, with `L ≤ 19` digits.

## Pitfalls

- `10¹⁸` has 19 digits and fits in a signed 64-bit integer, and so does `9¹⁹`; `a − 1` can be `−1`.
- A smaller digit at position `i` must still differ from `dᵢ₋₁`, which the prefix copies.
- Count `0` once: as a one-digit number it must not also come out of the walk over `N`'s digits.
- Looping over `[a, b]` is up to 10¹⁸ steps.
