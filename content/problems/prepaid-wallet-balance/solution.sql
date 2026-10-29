SELECT COALESCE((SELECT SUM(amount) FROM wallet_log), 0)
     - 5 * (12 - (SELECT COUNT(*) FROM (
         SELECT strftime('%m', entry_date) AS m
         FROM wallet_log
         WHERE amount < 0
         GROUP BY m
         HAVING COUNT(*) >= 3 AND SUM(-amount) >= 100
       ))) AS closing_balance;
