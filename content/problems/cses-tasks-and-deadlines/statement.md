You must process `n` tasks one after another, starting at time `0`. Task `i` takes `aᵢ` time units and has
deadline `dᵢ`. If it finishes at time `f`, it earns `dᵢ − f` points, which is negative when the task is late.
Every task must be processed, even one that earns negative points.

In which order should you process the tasks? Print the maximum total reward.

## Input

- Line 1: the integer `n`.
- Next `n` lines: two integers `a` and `d`, a task's duration and deadline.

## Output

One integer: the maximum total reward.

## Constraints

- `1 ≤ n ≤ 2·10⁵`
- `1 ≤ a, d ≤ 10⁶`
