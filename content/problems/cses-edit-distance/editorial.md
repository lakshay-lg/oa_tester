## Approach

Let `d[i][j]` be the edit distance between the first `i` letters of `s` and the first `j` letters of `t`. An
optimal edit sequence handles the last letters in one of three ways:

- delete `sᵢ`: `d[i − 1][j] + 1`;
- insert `tⱼ`: `d[i][j − 1] + 1`;
- turn `sᵢ` into `tⱼ`: `d[i − 1][j − 1]`, plus 1 if they differ.

So `d[i][j]` is the minimum of the three, with `d[i][0] = i` and `d[0][j] = j`. Fill the table row by row; each
row only needs the previous one.

## Complexity

Time `O(n·m)`, 2.5·10⁷ cells. Space `O(m)` with two rows.

## Pitfalls

- A full `5001 × 5001` table of `int` takes 100 MB; two rows are enough.
- Do not forget the borders `d[i][0] = i` and `d[0][j] = j`.
