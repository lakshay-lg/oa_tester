-- Independent formulation: build all 12 months, attach each month's purchase stats, charge per month.
WITH RECURSIVE months(m) AS (
    SELECT 1 UNION ALL SELECT m + 1 FROM months WHERE m < 12
),
stats AS (
    SELECT CAST(substr(entry_date, 6, 2) AS INTEGER) AS m,
           SUM(CASE WHEN amount < 0 THEN 1 ELSE 0 END) AS purchases,
           SUM(CASE WHEN amount < 0 THEN -amount ELSE 0 END) AS spent
    FROM wallet_log
    GROUP BY 1
)
SELECT IFNULL((SELECT SUM(amount) FROM wallet_log), 0)
     - (SELECT SUM(CASE WHEN IFNULL(s.purchases, 0) >= 3 AND IFNULL(s.spent, 0) >= 100 THEN 0 ELSE 5 END)
        FROM months LEFT JOIN stats s ON s.m = months.m) AS closing_balance;
