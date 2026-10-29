## Approach

Sort both lists and walk them together with pointers `i` (applicants) and `j` (apartments):

1. If `b[j] < a[i] − k`, apartment `j` is too small for this applicant and for every later one: skip it (`j++`).
2. If `b[j] > a[i] + k`, no remaining apartment fits applicant `i`: skip the applicant (`i++`).
3. Otherwise match them and advance both.

Matching the smallest applicant with the smallest apartment that fits never hurts: any optimal solution can
be rearranged into this one without losing a match.

## Complexity

Time `O(n log n + m log m)` for sorting, then one linear pass. Extra space `O(1)`.

## Pitfalls

- `a[i] − k` can be negative; that is fine with signed integers, but keep the comparison as `b < a − k` and
  `b > a + k`. `a + k` reaches 2·10⁹, which overflows a 32-bit `int`: use 64-bit values there.
- Trying every applicant against every apartment is `O(n·m)`, far too slow.
