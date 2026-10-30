## Approach

Weighted interval scheduling. Sort the projects by last day. Let `best[k]` be the most money from the first `k`
projects in this order (`best[0] = 0`). For project `k`:

- skip it: `best[k − 1]`;
- take it: every other chosen project must end before day `aₖ`. Those projects are a prefix of the sorted
  order; with `j` the number of projects whose last day is `< aₖ` (binary search), the total is
  `pₖ + best[j]`.

`best[k]` is the larger of the two, and the answer is `best[n]`.

## Complexity

Time `O(n log n)`, space `O(n)`.

## Pitfalls

- Days are inclusive: a project ending on day 5 and one starting on day 5 overlap. Count last days `< a`, not
  `≤ a`.
- The total reaches 2·10¹⁴: use 64-bit integers.
- Greedy rules (highest reward first, or earliest end first as in Movie Festival) ignore how rewards trade
  off against each other.
