`n` applicants want an apartment and `m` apartments are free. Applicant `i` wants size `aᵢ` and accepts any
apartment whose size is within `k` of it, that is between `aᵢ − k` and `aᵢ + k`. Each applicant gets at most one
apartment and each apartment goes to at most one applicant.

Find the largest number of applicants who can get an apartment.

## Input

- Line 1: integers `n`, `m` and `k`.
- Line 2: `n` integers `a₁ … aₙ`, the desired sizes.
- Line 3: `m` integers `b₁ … bₘ`, the apartment sizes.

## Output

One integer: the maximum number of applicants who get an apartment.

## Constraints

- `1 ≤ n, m ≤ 2·10⁵`
- `0 ≤ k ≤ 10⁹`
- `1 ≤ aᵢ, bⱼ ≤ 10⁹`
