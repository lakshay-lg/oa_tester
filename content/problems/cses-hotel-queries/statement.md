A street has `n` hotels, numbered from 1, each with some number of free rooms. Groups of tourists arrive one
after another; group `i` needs `rᵢ` rooms, all in one hotel. Each group goes to the **first** hotel (lowest
number) that still has at least `rᵢ` free rooms, and takes them. Which hotel does each group get?

## Input

- Line 1: integers `n` and `m`, the numbers of hotels and groups.
- Line 2: `n` integers `h₁ … hₙ`, the free rooms in each hotel.
- Line 3: `m` integers `r₁ … r_m`, the rooms each group needs, in order of arrival.

## Output

One line with `m` integers: the hotel each group gets, or `0` if no hotel has enough rooms (that group then
leaves without taking anything).

## Constraints

- `1 ≤ n, m ≤ 2·10⁵`
- `1 ≤ hᵢ, rᵢ ≤ 10⁹`
