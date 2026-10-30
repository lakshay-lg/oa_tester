import sys
# Different method: list every route from city 1 that never repeats a city (cheapest routes never do, as prices
# are positive), flight by flight, and look at the cheapest ones (fine for small graphs).
data = sys.stdin.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    a, b, c = map(int, data[2 + 3 * i:5 + 3 * i])
    adj[a].append((b, c))
found = []

def walk(v, seen, price, flights):
    if v == n:
        found.append((price, flights))
        return
    for u, c in adj[v]:
        if u not in seen:
            seen.add(u)
            walk(u, seen, price + c, flights + 1)
            seen.discard(u)

walk(1, {1}, 0, 0)
best = min(p for p, _ in found)
flights = [f for p, f in found if p == best]
print(best, len(flights) % 1000000007, min(flights), max(flights))
