## Approach

The first building of the range is always visible, and after a visible building `i` the next visible one
is `next[i]`, the first building to the right that is strictly taller. So the answer is 1 plus the number of
`next` jumps from `a` that land at positions `≤ b`.

1. Compute `next[i]` right to left with a stack of candidates: pop every building not taller than `hᵢ`;
   the top (if any) is `next[i]`, otherwise use the sentinel `n + 1`. Then push `i`.
2. Binary lifting: `up[0] = next`, `up[j][i] = up[j−1][up[j−1][i]]`.
3. For a question, walk from `a` taking every jump of size `2ʲ` (largest first) that stays `≤ b`, adding
   `2ʲ` to the count.

## Complexity

Time `O((n + q) log n)`, space `O(n log n)`.

## Pitfalls

- "Strictly taller": a building as tall as the current one is hidden, so the stack pops on `≤`.
- Walking the chain one jump at a time is `O(n)` per question when the heights increase.
