You have a list of `n` integers. Remove `n` elements one at a time; each removal names a position in the
**current** list (positions are renumbered `1 … k` after every removal, `k` being the current length).
Report the removed elements in order.

## Input

- Line 1: an integer `n`.
- Line 2: `n` integers `x₁ … xₙ`, the list.
- Line 3: `n` integers `p₁ … pₙ`: the `i`-th removal takes the element at position `pᵢ` of the list as it
  is at that moment.

## Output

One line with the `n` removed elements, in order of removal.

## Constraints

- `1 ≤ n ≤ 2·10⁵`
- `1 ≤ xᵢ ≤ 10⁹`
- `1 ≤ pᵢ ≤ n − i + 1`
