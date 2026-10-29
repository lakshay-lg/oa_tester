## Approach

Sort the weights and keep two pointers, `lo` at the lightest and `hi` at the heaviest child.

- If `p[lo] + p[hi] ≤ x`, they share a gondola: move both pointers.
- Otherwise the heaviest child cannot share with anyone (the lightest is already too heavy for them), so they
  ride alone: move `hi`.

Each step uses one gondola. Pairing the heaviest child with the lightest is safe: if the heaviest child can
share at all, swapping their partner for the lightest child keeps every gondola valid.

## Complexity

Time `O(n log n)` for the sort. Extra space `O(1)`.

## Pitfalls

- When `lo == hi` one child is left: that is one more gondola, not a pair.
- Pairing neighbours in sorted order (1st with 2nd, 3rd with 4th...) is not optimal.
