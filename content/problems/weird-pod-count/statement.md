There are `n` microservices. Microservice `i` has `pods[i]` running pods. You want every microservice to have a **different** number of running pods.

The only operation: pick any microservice `i` and increase its pod count by 1, which costs `cost[i]`. You can repeat this as often as you like.

Return the minimum total cost to make all pod counts distinct.

**Variant (SDE set, "Minimum Cost to Make Pods Distinct").** Same problem, reworded: pods share IDs because of a config error, every ID must end up unique, and incrementing pod `i`'s ID by 1 costs `cost[i]`. IDs may start at 0, which the constraints below allow.

## Constraints

- `1 ≤ n ≤ 10⁵`
- `0 ≤ pods[i] ≤ 10⁹`
- `1 ≤ cost[i] ≤ 10⁹`
- The answer fits in a signed 64-bit integer.
