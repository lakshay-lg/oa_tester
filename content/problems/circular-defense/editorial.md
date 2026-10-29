## What it is really asking

Each tower is an arc on the circle, from `i − R[i]` to `i + R[i]`, wrapping around. You need the fewest arcs whose union is the whole circle. **Power plays no part in the answer**: it is a distraction.

On a straight line this is the classic "cover a segment with the fewest intervals" greedy. The circle makes it harder because there is no obvious place to start.

## Approach

1. **Cut the circle open.** Lay out several copies of the towers in a row, so an arc that wraps around becomes an ordinary interval in the next copy.
2. **Fix one tower.** Any valid answer contains at least one tower. If you pick tower `i` as part of the answer, what is left to cover is a straight stretch: from just past the right end of its arc, all the way around to just before its left end.
3. **Greedy on that stretch.** Standing at the first uncovered position, always activate the tower whose arc covers it and reaches furthest right. Precompute `far[x]` = furthest right end among arcs that cover position `x`.
4. **Speed it up.** The greedy is just "jump from `x` to `far[x]`" repeated. Precompute 1, 2, 4, 8, … jumps at once (binary lifting), so counting the jumps for one starting tower takes `O(log N)`.
5. Try every tower as the fixed one and take the smallest total. The best answer is found when the fixed tower is one the optimal set actually uses.

## Complexity

Time `O(N log N)`, space `O(N log N)`.

## Pitfalls

- If any tower has `2·R[i] + 1 ≥ N`, its arc already wraps the whole circle, so the answer is 1. Handle this first; it also stops arcs from overlapping themselves.
- Starting the greedy at tower 0 is wrong. The best set might use an arc that crosses the 0 / N−1 boundary.
- Trying every starting tower and running the plain greedy each time is `O(N²)`, too slow for large `N`.
