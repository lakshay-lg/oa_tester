`n` customers will stay in a hotel, each needing their own room from their arrival day to their departure day
(both days included). Two customers can share a room only if the first one **leaves before the day** the
second one arrives.

Find the minimum number of rooms needed, and give an allocation that achieves it.

## Input

- Line 1: the integer `n`.
- Next `n` lines: two integers `a` and `b`, a customer's arrival and departure days.

## Output

First the minimum number of rooms `k`. Then, on the next line, the room (between `1` and `k`) of each customer in
input order. If several allocations are optimal, print any of them.

## Constraints

- `1 ≤ n ≤ 2·10⁵`
- `1 ≤ a ≤ b ≤ 10⁹`
