## Approach

Sort the movies by end time. Go through them in that order and watch a movie whenever its start is at least
the end of the last movie watched.

Why it works: some optimal schedule starts with the movie that ends first (swap its first movie for that one;
nothing later conflicts). Repeat the argument on what remains.

## Complexity

Time `O(n log n)` for the sort. Space `O(n)`.

## Pitfalls

- Sorting by start time, or by length, gives wrong answers: a long early movie can block several short ones.
- Touching movies are allowed: the condition is `a ≥ lastEnd`, not `a > lastEnd`.
