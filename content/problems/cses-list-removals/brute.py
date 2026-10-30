import sys
data = sys.stdin.buffer.read().split()
n = int(data[0])
x = list(map(int, data[1:1 + n]))
print(' '.join(str(x.pop(int(p) - 1)) for p in data[1 + n:1 + 2 * n]))
