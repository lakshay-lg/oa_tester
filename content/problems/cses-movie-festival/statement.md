A festival shows `n` movies, each with a start time and an end time. You can watch one movie at a time and
only count movies you see from start to end. What is the largest number of movies you can watch?

A movie that starts at the moment another one ends can be watched right after it.

## Input

- Line 1: the integer `n`.
- Next `n` lines: two integers `a` and `b`, a movie's start and end times.

## Output

One integer: the maximum number of movies.

## Constraints

- `1 ≤ n ≤ 2·10⁵`
- `1 ≤ a < b ≤ 10⁹`
