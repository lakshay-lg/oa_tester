The table `wallet_log(amount, entry_date)` records every transaction on a prepaid wallet during **2024**. A negative `amount` is a purchase; a positive one is a top-up. `entry_date` is an ISO date string such as `2024-03-14`. The starting balance is 0.

On top of the logged transactions, an upkeep charge of **5** is deducted for each of the 12 months of 2024. These charges are not in the table.

A month's charge is **waived** only if that month has **at least 3 purchases** and those purchases total **at least 100** in absolute value. Months with no activity are still charged.

Write a query that returns one row with one column, `closing_balance`: the balance at the end of 2024.

## Schema

| Column | Type | Notes |
|---|---|---|
| `amount` | INTEGER | negative = purchase, positive = top-up |
| `entry_date` | TEXT | `YYYY-MM-DD`, always in 2024 |

The query runs on SQLite.
