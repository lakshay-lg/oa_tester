You are given an array `arr` of size `n` and two integers `lowerLimit` and `upperLimit`. Count the ordered pairs of 0-based indices `(x, y)` such that

`lowerLimit ≤ arr[x] + arr[y] ≤ upperLimit`.

Ordered means `(x, y)` and `(y, x)` count as two different pairs, unless `x = y`, in which case it is one pair.

Return the count as a 64-bit integer.

## Constraints

- `1 ≤ n ≤ 2·10⁵`
- `−10⁹ ≤ arr[i] ≤ 10⁹`
- `−10⁹ ≤ lowerLimit ≤ upperLimit ≤ 10⁹`
