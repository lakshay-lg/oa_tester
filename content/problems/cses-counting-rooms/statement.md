A building's map is an `n × m` grid of floor (`.`) and wall (`#`) squares. You can walk between floor squares that
share a side (up, down, left or right). A room is a largest group of floor squares that can all be reached from
each other. How many rooms does the building have?

## Input

- Line 1: integers `n` and `m`, the height and width of the map.
- Next `n` lines: `m` characters each, `.` for floor and `#` for wall.

## Output

One integer: the number of rooms.

## Constraints

- `1 ≤ n, m ≤ 1000`
