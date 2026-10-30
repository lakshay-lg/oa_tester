import sys
# Different method: Bellman-Ford from city 1 and to city n, then try the coupon on every flight.
data = sys.stdin.read().split()
n, m = int(data[0]), int(data[1])
edges = [tuple(map(int, data[2 + 3 * i:5 + 3 * i])) for i in range(m)]
INF = float('inf')

def relax(src, flights):
    dist = [INF] * (n + 1)
    dist[src] = 0
    for _ in range(n):
        changed = False
        for a, b, c in flights:
            if dist[a] + c < dist[b]:
                dist[b] = dist[a] + c
                changed = True
        if not changed:
            break
    return dist

start = relax(1, edges)
end = relax(n, [(b, a, c) for a, b, c in edges])
print(min(start[a] + c // 2 + end[b] for a, b, c in edges))
