import sys
# Plays out the whole game tree; each player picks the end that maximizes their own final score
# (fine for n ≤ 12).
data = sys.stdin.read().split()
n = int(data[0])
x = list(map(int, data[1:1 + n]))

def best(l, r):
    """Final score of the player to move on x[l..r], with optimal play on both sides."""
    if l > r:
        return 0
    rest = sum(x[l:r + 1])
    take_left = x[l] + (rest - x[l] - best(l + 1, r))
    take_right = x[r] + (rest - x[r] - best(l, r - 1))
    return max(take_left, take_right)

print(best(0, n - 1))
