import sys
data = sys.stdin.read().split()
n = int(data[0])
x = list(map(int, data[1:1 + n]))
need, rounds = 1, 0
while need <= n:
    rounds += 1
    for v in x:
        if v == need:
            need += 1
print(rounds)
