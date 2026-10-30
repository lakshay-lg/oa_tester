## Approach

The total reward is `Σ dᵢ − Σ fᵢ`. The deadlines add up to the same value in every order, so the best order is
the one with the smallest sum of finishing times.

Run the tasks from shortest to longest. If task `x` runs right before task `y` and `aₓ > a_y`, swapping them
leaves every other finishing time unchanged and lowers the sum of the two by `aₓ − a_y`. So any order that is
not sorted by duration can be improved.

Sort by duration and add `d − (running time)` for each task.

## Complexity

Time `O(n log n)`, space `O(n)`.

## Pitfalls

- Sorting by deadline looks natural but is wrong: the deadlines do not change the best order.
- Finishing times reach 2·10¹¹ and their sum about 2·10¹⁶: use 64-bit integers.
- The answer can be negative.
