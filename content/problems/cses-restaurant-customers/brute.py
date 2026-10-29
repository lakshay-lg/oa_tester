import sys
data = sys.stdin.read().split()
n = int(data[0])
c = [(int(data[1 + 2 * i]), int(data[2 + 2 * i])) for i in range(n)]
# The count peaks right after some arrival: count customers present at each arrival time.
print(max(sum(1 for a, b in c if a <= t < b) for t, _ in c))
