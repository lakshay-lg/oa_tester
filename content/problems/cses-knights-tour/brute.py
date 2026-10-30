import sys
import random
# Different method: Warnsdorff's rule without backtracking, breaking ties at random and restarting until a
# tour is complete.
x, y = map(int, sys.stdin.read().split()[:2])
moves = [(2, 1), (1, 2), (-1, 2), (-2, 1), (-2, -1), (-1, -2), (1, -2), (2, -1)]
rnd = random.Random(x * 10 + y)
while True:
    board = [[0] * 8 for _ in range(8)]
    r, c = y - 1, x - 1
    board[r][c] = 1
    step = 1
    while step < 64:
        options = []
        for dr, dc in moves:
            a, b = r + dr, c + dc
            if 0 <= a < 8 and 0 <= b < 8 and not board[a][b]:
                exits = sum(1 for er, ec in moves if 0 <= a + er < 8 and 0 <= b + ec < 8 and not board[a + er][b + ec])
                options.append((exits, rnd.random(), a, b))
        if not options:
            break
        _, _, r, c = min(options)
        step += 1
        board[r][c] = step
    if step == 64:
        break
print('\n'.join(' '.join(map(str, row)) for row in board))
