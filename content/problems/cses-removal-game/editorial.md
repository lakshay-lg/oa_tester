## Approach

Both scores add up to the total `S` of all numbers, so each player is maximizing their own score minus the
opponent's. Let `diff[l][r]` be that difference for the player to move when `xₗ … xᵣ` remain:

- `diff[l][l] = xₗ`;
- `diff[l][r] = max(xₗ − diff[l + 1][r], xᵣ − diff[l][r − 1])`: after taking one end, the opponent is the
  player to move on the rest.

Fill it by increasing length. Each length only needs the previous one, so a single array of `n` values,
updated in place from left to right, is enough. The first player's score is `(S + diff[1][n]) / 2`.

## Complexity

Time `O(n²)`, 1.25·10⁷ steps. Space `O(n)`; a full `n × n` table of 64-bit values would take 200 MB.

## Pitfalls

- Taking the larger end is wrong: on `2 100 1 1` it takes 2 and hands 100 to the opponent, while taking the
  last 1 first leads to a score of 101.
- The numbers can be negative, and every move must take one.
- Scores reach 5·10¹² in absolute value: 64-bit.
