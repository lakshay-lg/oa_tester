import sys

data = sys.stdin.read().split()
k = int(data[0])
nums = [int(t) for t in data[1:]]
count = 0
for i in range(len(nums)):
    odd = 0
    for j in range(i, len(nums)):
        odd += nums[j] % 2
        if odd == k:
            count += 1
        elif odd > k:
            break
print(count)
