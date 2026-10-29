from typing import List


def getMinOperations(data: List[int]) -> int:
    parent = {}

    def find(x):
        root = x
        while parent.get(root, root) != root:
            root = parent[root]
        while parent.get(x, x) != root:  # path compression
            parent[x], x = root, parent[x]
        return root

    ops = 0
    i, j = 0, len(data) - 1
    while i < j:
        a, b = find(data[i]), find(data[j])
        if a != b:
            parent[a] = b
            ops += 1
        i += 1
        j -= 1
    return ops
