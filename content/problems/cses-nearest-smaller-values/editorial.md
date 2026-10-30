## Approach

If `j < i` and `xⱼ ≥ xᵢ`, position `j` is useless for every position after `i`: `i` is closer and its value is
at least as small. Discarding such positions leaves candidates whose values increase from left to right, and
new positions only join on the right: a stack.

For each position `i`: pop while the value on top is `≥ xᵢ`; the top, if any, is the answer; then push `i`.

## Complexity

Every position is pushed and popped at most once: time `O(n)`, space `O(n)`.

## Pitfalls

- Pop on `≥`, not `>`: an equal value is not smaller.
- Positions are 1-based, with `0` for none.
- Scanning left from every position is `O(n²)` on a decreasing array or one with all values equal.
