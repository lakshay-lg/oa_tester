## Approach

The total is `S = n(n + 1)/2`. If `S` is odd the answer is 0. Otherwise a split is a subset with sum `S/2`, since
its complement then has the same sum. Count those with the subset-sum table: `ways[0] = 1`, and for each number
`k`, `ways[s] += ways[s − k]` for `s` from `S/2` down to `k`.

Each split `{A, B}` is counted twice, once as `A` and once as `B`. Running the table only over `1 … n − 1` counts
exactly the subsets that leave `n` to the other set: once per split. (Halving the full count with the modular
inverse of 2 works too.)

## Complexity

Time `O(n·S) = O(n³)`, about 3·10⁷ steps for `n = 500`. Space `O(n²)`.

## Pitfalls

- Dividing by 2 with `/` after reducing modulo 10⁹ + 7 is wrong; leave out `n` or multiply by the inverse
  of 2.
- Check the parity of the total first.
