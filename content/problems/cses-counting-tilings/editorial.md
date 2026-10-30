## Approach

Fill the cells column by column, top to bottom inside each column, and keep an `n`-bit profile. For a row
already passed in the current column, its bit says whether the cell in the **next** column is covered by a
horizontal tile from this column; for a row not passed yet, whether its cell in the **current** column is
already covered.

At cell `(r, c)`:

- bit `r` is set: the cell is already covered. Clear the bit: the next column's cell in row `r` is free.
- bit `r` is clear: either place a horizontal tile (if `c + 1 < m`), setting bit `r` because it covers the next
  column's cell; or, if row `r + 1` exists and its bit is clear, place a vertical tile, setting bit `r + 1`.

Count the ways for every profile, starting from the empty profile. After the last cell, the empty profile's
count is the answer.

## Complexity

Time `O(n·m·2ⁿ)`, about 10⁷ steps. Space `O(2ⁿ)`.

## Pitfalls

- An odd number of cells has no tiling; the DP gives 0 by itself.
- A horizontal tile in the last column would stick out of the grid: allow it only when `c + 1 < m`.
- Reduce modulo 10⁹ + 7 at every addition.
