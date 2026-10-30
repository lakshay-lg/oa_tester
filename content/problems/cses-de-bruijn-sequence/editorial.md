## Approach

A string of length `L` has `L − n + 1` windows of length `n`, so at least `2ⁿ + n − 1` characters are needed, and
then every window must be a different `n`-bit string.

Build the de Bruijn graph: a node per `(n − 1)`-bit string, and for every `n`-bit string `b₁…bₙ` an arc from
`b₁…bₙ₋₁` to `b₂…bₙ`. Every node has in-degree and out-degree 2, and the graph is connected, so it has an Euler
circuit (Hierholzer). Walking it, each arc appends one bit and covers one `n`-bit string. The answer is the start
node (`n − 1` zeros) followed by the bits of the arcs in circuit order.

For `n = 1` the answer is `01` (or `10`).

## Complexity

Time and space `O(2ⁿ)`.

## Pitfalls

- The length must be exactly `2ⁿ + n − 1`.
- Hierholzer produces the circuit backwards when it records nodes as it backs out: reverse it.
- A recursive Hierholzer recurses up to `2ⁿ` levels; the reference uses an explicit stack.
