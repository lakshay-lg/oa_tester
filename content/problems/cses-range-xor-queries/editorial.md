## Approach

Prefix xors, exactly like prefix sums: `P₀ = 0`, `Pᵢ = Pᵢ₋₁ ⊕ xᵢ`. The xor of positions `a … b` is
`P_b ⊕ P_{a−1}`, because the first `a − 1` values appear in both and cancel (`v ⊕ v = 0`).

## Complexity

Time `O(n + q)`, space `O(n)`.

## Pitfalls

- In C++, `^` binds more loosely than `<<` and comparisons: parenthesise when mixing them.
