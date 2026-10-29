## Approach

The closing balance is the sum of all logged amounts minus 5 for every month that is **not** waived:

1. `SUM(amount)` over the whole table, wrapped in `COALESCE(…, 0)` because an empty table sums to `NULL`.
2. Count the waived months: keep only purchases (`amount < 0`), group them by month with `strftime('%m', entry_date)`, and keep groups with `COUNT(*) >= 3 AND SUM(-amount) >= 100`.
3. Subtract `5 * (12 − waived)`.

```sql
SELECT COALESCE((SELECT SUM(amount) FROM wallet_log), 0)
     - 5 * (12 - (SELECT COUNT(*) FROM (
         SELECT strftime('%m', entry_date) AS m
         FROM wallet_log
         WHERE amount < 0
         GROUP BY m
         HAVING COUNT(*) >= 3 AND SUM(-amount) >= 100
       ))) AS closing_balance;
```

On the sample: the amounts sum to 375 and only February qualifies, so the answer is 375 − 11 × 5 = 320. On an empty table it returns −60.

## Pitfalls

- Counting top-ups as purchases: a month with two purchases and one big top-up is still charged.
- Forgetting the empty-table `NULL`: `NULL − 60` is `NULL`, not −60.
- Using OR where the rule needs AND in `HAVING`.
- In PostgreSQL, swap `strftime('%m', …)` for `EXTRACT(MONTH FROM entry_date::date)`.
