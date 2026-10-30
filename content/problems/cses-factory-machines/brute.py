import sys, heapq
# Different method: hand out products one at a time, always to the machine that finishes its next one first.
data = sys.stdin.read().split()
n, t = int(data[0]), int(data[1])
k = list(map(int, data[2:2 + n]))
heap = [(v, v) for v in k]  # (time its next product is done, seconds per product)
heapq.heapify(heap)
done = 0
for _ in range(t):
    done, v = heapq.heappop(heap)
    heapq.heappush(heap, (done + v, v))
print(done)
