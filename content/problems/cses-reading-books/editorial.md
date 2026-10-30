## Approach

Let `S = Σ tᵢ`, let `L` be the longest book, and `R = S − L` the time of all the others. Any schedule takes at
least `S` (each friend reads everything) and at least `2L` (book `L` is read twice, never at the same time).

This schedule reaches the larger bound: friend A reads `L` first and then the other books; friend B reads the
other books in the same order and then `L`.

- Every other book is read by B exactly `L` time units before A reads it, and it takes at most `L`, so B is
  done with it before A starts.
- B starts `L` at time `max(R, L)`, after A has finished it at time `L`.

A finishes at `S`, and B at `max(R, L) + L = max(S, 2L)`. The answer is `max(S, 2·max tᵢ)`.

## Complexity

Time `O(n)`, space `O(1)`.

## Pitfalls

- The sum reaches 2·10¹⁴: use 64-bit integers.
- `S` alone is wrong when one book dominates: for books 2, 8 and 3 the answer is 16, not 13.
