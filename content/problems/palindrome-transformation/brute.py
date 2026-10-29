from collections import defaultdict


def getMinOperations(data):
    # Independent check: build the forced-equality graph and count (values - components) with DFS.
    adj = defaultdict(set)
    n = len(data)
    for i in range(n // 2):
        a, b = data[i], data[n - 1 - i]
        if a != b:
            adj[a].add(b)
            adj[b].add(a)
    seen, components = set(), 0
    for v in adj:
        if v in seen:
            continue
        components += 1
        stack = [v]
        seen.add(v)
        while stack:
            u = stack.pop()
            for w in adj[u]:
                if w not in seen:
                    seen.add(w)
                    stack.append(w)
    return len(adj) - components
