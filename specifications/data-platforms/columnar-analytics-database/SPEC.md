# Columnar Analytics Database

## Intent

Provide analytical SQL over persistent data whose physical layout supports reading selected columns without materializing every field. Optimize for batch inserts, scans, filtering, aggregation, and joins rather than low-latency single-row transactional updates.

Every must-priority requirement and selected profile constraint is normative. This is a proposed implementation-independent target, not a claim that a source implementation satisfies every criterion.

## Storage and ingestion

Create databases and typed tables at runtime without restarting. Support integer, floating-point, fixed-precision decimal, string, date, UTC timestamp, nullable, and array values with documented conversion and overflow rules. Sorting keys organize data for pruning; they MUST NOT imply uniqueness unless a separately declared uniqueness feature enforces it.

Persist data in compressed column-oriented segments or an equivalent column-selective layout. Partition elimination and ordered-range pruning must be observable in query plans or execution statistics. Background consolidation preserves the logical row multiset and does not silently deduplicate identical sorting keys.

Accept batched inserts through a documented programmatic interface and a command-line client. Distinguish queued acceptance from durable acknowledgement. Document atomicity boundaries, partial-failure reporting, retry behavior, and any bounded deduplication window. Neither exactly-once insertion nor atomic multi-table transactions may be inferred from a successful single-block insert.

## Analytical queries

Publish the supported SQL subset. Required operations include projection, predicates, GROUP BY, HAVING, ORDER BY, LIMIT, inner and left joins, subqueries, and partitioned ordered window aggregates. Include exact COUNT, SUM, MIN, MAX, and AVG. Decimal calculations use exact arithmetic within declared precision; floating-point comparison uses documented tolerance.

Explain plans and execution statistics expose scanned columns, rows or granules, bytes, elapsed time, and result rows. Query IDs support cancellation and status lookup. Resource policies bound memory, runtime, result size, and concurrency. A terminated or incomplete query cannot be presented as a complete successful result.

## Lifecycle

Support additive schema evolution, retention policies, and explicit maintenance-operation status. Retention cleanup may be asynchronous but must publish a completion boundary and observable progress. A retention policy is not an instantaneous erasure guarantee. In-progress schema or maintenance failures must not silently corrupt readable data.

Backup and restore include table definitions, data, and required metadata. Restore into an isolated deployment must reproduce the declared backup boundary. Credentials are not exported in plaintext. An immutable backup is not retroactively changed by later retention cleanup.

## Access and operations

Separate reader, writer, and administrator privileges. Authenticate every remote request, encrypt non-loopback connections, redact secrets, and audit privileged changes. Revocation applies to subsequent requests, including cached query responses. External file/network connectors are disabled for unprivileged users unless explicitly authorized.

Expose ingestion errors, query errors, active work, memory/storage pressure, consolidation backlog, and, where applicable, replication lag. Diagnostic visibility must not grant access to another principal's query text, credentials, or protected results.

## Distributed profile

Distribute data across shards and merge partial query results without double-counting replicas. Replication is distinct from sharding and may be asynchronous. Publish write acknowledgement modes, replica freshness policy, and behavior when required acknowledgements cannot be obtained.

The acceptance workload uses a mode acknowledging at least two replicas in the target shard. After successful acknowledgement, losing one replica must not lose those acknowledged rows. A missing shard must cause complete-result queries to fail, not silently return partial success. If an explicit partial-results mode exists, results must be unmistakably marked incomplete.

Replica catch-up restores exact counts and checksums after recovery. Network partitions must not be represented as universal freshness or linearizability. Distributed schema operations expose per-node progress; cluster-wide atomic DDL is not required.

## Non-goals

Mandatory storage engines, compression codecs, coordination products, runtime languages, cloud providers, and wire-level compatibility are excluded. High-rate point updates, full multi-table transactions, automatic resharding, and approximate statistical functions are not required. Optional features cannot weaken exact-query or authorization requirements.

## Implementation, security, and observability baseline

The IMP, SEC, and OTEL requirements in requirements.yaml are mandatory for every profile. build-contract.yaml fixes the portable baseline and declares domain workflow, metric, and event coverage. Implementation briefs and execution-policy templates are unapproved input, never permission to access systems. Complete a user-approved brief outside the package before implementation.

The application itself MUST instrument OpenTelemetry traces, metrics, and structured logs by default, with correlated context and bounded resource use. This is distinct from product-managed data. Export requires an explicitly configured OTLP collector; suppress implicit SDK destinations. Protect sensitive data before export and preserve an independent unsampled audit trail. Implement and execute acceptance-tests/baseline-procedures.md alongside the domain procedures and deliver criterion-level evidence. These are proposed obligations, not verification claims.
