-- Portable logical example; map supported types and physical layout explicitly.
CREATE TABLE events (
  event_id BIGINT,
  group_id INTEGER,
  amount DECIMAL(18, 2),
  event_time TIMESTAMP,
  payload VARCHAR(256)
);

SELECT group_id, COUNT(*) AS row_count, SUM(amount) AS total_amount
FROM events
GROUP BY group_id
HAVING COUNT(*) > 0
ORDER BY group_id;

-- Physical partition/sort clauses are intentionally not prescribed here.
