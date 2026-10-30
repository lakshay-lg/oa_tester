import sys
data = sys.stdin.read().split()
n = int(data[0])
x = list(map(int, data[1:1 + n]))
ans = []
for i in range(n):
    j = i - 1
    while j >= 0 and x[j] >= x[i]:
        j -= 1
    ans.append(j + 1)
print(' '.join(map(str, ans)))
