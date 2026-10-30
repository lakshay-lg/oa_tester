A network has `n` computers and `m` one-way connections; connection `i` can send data from computer `a` to
computer `b` at speed `c`. Computer `1` is a server and computer `n` downloads from it. What is the maximum total
speed of the download, using all the connections at once?

## Input

- Line 1: integers `n` and `m`.
- Next `m` lines: three integers `a`, `b` and `c`: a connection from `a` to `b` with speed `c`.

## Output

One integer: the maximum download speed.

## Constraints

- `1 ≤ n ≤ 500`
- `1 ≤ m ≤ 1000`
- `1 ≤ a, b ≤ n`
- `1 ≤ c ≤ 10⁹`
