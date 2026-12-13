# Acceptance procedures

This is a proposed procedure set, not executable implementation tests or measured benchmark evidence. Report implementation revision, selected profile, SQL dialect mapping, hardware, limits, storage settings, acknowledgement modes, and raw results for every criterion. Single-node may mark only CAD-007 not applicable.

## Deterministic workload and independent oracle

Generate 1,000,000 rows for integer `i` from 0 through 999,999:

- `event_id = i`, `group_id = i % 100`, `amount = i % 1000`.
- `event_time` is UTC midnight on 2025-01-01 plus `i % 10` whole days.
- `payload` is 256 copies of the character `x`.
- Sort by `(group_id, event_id)` and partition by event day, using equivalent implementation syntax.

Build the same logical rows independently in a reference SQL engine or a simple integer-based program. Do not generate expected answers by querying the candidate database. Known independent checks:

- Total rows: 1,000,000; total amount: 499,500,000.
- Every group has 10,000 rows.
- For group `g` from 0 through 99, amount sum is `4,500,000 + 10,000 * g`.
- IDs below 100,000 have count 100,000 and amount sum 49,950,000.
- Each day has 100,000 rows.

Use an independent small fixture containing nulls, duplicate sorting keys, empty tables, a left-join nonmatch, and decimal values 0.10 and 0.20. Verify decimal sum exactly 0.30. Publish expected window results explicitly. Distinguish COUNT(*) from COUNT(nullable_column), and verify empty SUM/AVG semantics against the declared SQL contract.

## Cases

1. **CAD-TEST-001:** Create schemas without restart; round-trip each required type, including a UTC timestamp and array. Submit overflow and invalid type values. Read only `group_id` and `amount`; inspect scanned columns. Filter a day partition and a sorted group range, and prove pruning skips work. Insert equal sorting keys and compare row multisets before/after consolidation and restart.
2. **CAD-TEST-002:** Insert batches of 10,000 rows, wait for durable acknowledgement, restart, and verify counts. Inject malformed rows and connection interruption during insertion. Record the actual committed boundary and retry according to the documented policy, including any bounded deduplication window. Never assume uncertain writes did not happen.
3. **CAD-TEST-003:** Compare projection, predicates, grouped aggregates with HAVING, ordered limits, joins against a 100-row group dimension, subqueries, and partitioned running sums to the independent oracle. Test duplicate keys, nulls, empty inputs, fixed-precision arithmetic, unsupported syntax, and overflow separately.
4. **CAD-TEST-004:** Inspect plan/statistics fields, cancel a deliberately long query by ID, and individually exceed memory, runtime, output-size, and concurrency limits. Verify callers cannot cancel other principals' queries without privilege. Inspect terminal stream markers so partial output cannot look complete.
5. **CAD-TEST-005:** Add a nullable column, confirm old rows read null, and insert new non-null values. Configure retention against a fixed controllable test clock or equivalent deterministic expiry boundary. Wait for reported completion and compare expired/unexpired rows. Inject maintenance failure and verify unaffected reads and explicit failure status.
6. **CAD-TEST-006:** Back up at a declared boundary, restore into isolation, and compare schema, counts, and a deterministic ordered checksum. Remove or corrupt a backup component and require clear restore failure. Restart during consolidation and recheck acknowledged data. Scan backup manifests for secret canaries; document historical-backup retention behavior.
7. **CAD-TEST-007, distributed only:** Route rows by `group_id % 2` to two shards, each with two replicas. Compare every query with the single-node oracle. Require two-replica write acknowledgements, stop one replica after successful inserts, and verify those rows remain. Attempt that write mode while the replica is unavailable and require non-success if two acknowledgements cannot be met. Stop both replicas of one shard and require a complete-result query failure. Restore nodes, inspect lag and per-node schema progress, and wait for matching counts/checksums. Exercise the published stale-replica policy without claiming universal freshness.
8. **CAD-TEST-008:** Test reader/writer/administrator denials and inaccessible databases. Populate a query cache if available, revoke read privilege, and retry the identical query. Reject invalid transport peers and remote anonymous requests. Attempt unauthorized file/network access and other users' diagnostic lookup. Scan logs, errors, audit events, exports, and backups for synthetic secret canaries. Inspect privileged-change audit records and all required operational metrics.

## Proposed performance gate

9. **CAD-TEST-009:** On declared hardware, load the million-row fixture in 100 batches of 10,000. Record total durable-ingestion time, but no ingestion-throughput gate is asserted. Run five query shapes: total count/sum, group count/sum, ID-range count/sum, day-filter count/sum, and grouped inner join to the unique 100-row dimension. Execute five warmups per shape, followed by 20 measured executions per shape with four concurrent clients (25 measured queries per client, cycling shapes). Collect all 100 latencies with a monotonic client clock through terminal completion. Require pooled p95 at most 2 seconds, zero query errors/timeouts, and every exact result matching the independent oracle. Report cold-start timings separately, without applying the warm gate to them.

Send one request above the published batch-size limit and repeat query-limit failures, then issue a permitted count query. The service must remain healthy and return the exact expected count. Include raw observations; discarding failed samples or changing limits during measurement fails the procedure.
