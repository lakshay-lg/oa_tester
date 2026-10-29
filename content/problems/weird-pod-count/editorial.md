## What it is really asking

Values can only move up. Whenever several microservices share a value, all but one of them have to keep climbing, and each step costs that microservice's own price. You want the cheap ones to do the climbing and the expensive ones to stay put.

## Approach

1. Sort microservices by pod count and sweep upward through values with a pointer `cur`.
2. Keep a max-heap of the costs of everything currently waiting at `cur` (originals at that value plus anything pushed up from below), and the sum of those costs.
3. At each value, let the most expensive waiting microservice settle there for free (pop the max). Everyone left in the heap must move up by one, so add the heap's cost sum to the answer, then move to `cur + 1`.
4. If the heap is empty, jump `cur` to the next unprocessed pod value instead of stepping by one.
5. Why the greedy is safe: at any collision, whoever settles stops paying, and everyone else pays their own price per step. Swapping a cheaper settler for a more expensive one can only lower the bill, so the most expensive should always settle first.

## Complexity

Each loop iteration settles exactly one microservice, so there are `n` iterations, each with heap work: time `O(n log n)`, space `O(n)`.

## Pitfalls

- Simulating one value at a time up to 10⁹ is too slow. Jump straight to the next pod value whenever nothing is waiting.
- A microservice pushed up can land on a value another one already starts at, so collisions chain. Keeping pushed-up items in the same heap handles this.
- The answer can exceed 32 bits by a lot: use `long long` for the running sum and the result.
