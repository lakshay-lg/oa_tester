def getNumberOfPairs(arr, lowerLimit, upperLimit):
    n = len(arr)
    return sum(1 for x in range(n) for y in range(n) if lowerLimit <= arr[x] + arr[y] <= upperLimit)
