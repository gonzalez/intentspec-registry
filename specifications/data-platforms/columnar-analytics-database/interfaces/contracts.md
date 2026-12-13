# Logical interfaces

Publish concrete SQL syntax, transport schemas, client commands, authentication, and error mapping. No branded wire protocol or fixed port is required.

| Operation | Inputs | Required outputs |
| --- | --- | --- |
| Create/inspect table | Database, columns/types, partition and sorting definitions | Schema identity and authoritative definitions |
| Insert batch | Table, format/schema, rows, acknowledgement mode, optional retry token | Request ID, committed boundary, durability status, error details |
| Query | SQL, typed parameters, limits, freshness policy where relevant | Query ID, schema, rows, completion flag, execution statistics |
| Inspect/cancel | Query ID and authorized principal | Running/terminal state and cancellation outcome |
| Maintenance | Target, operation, policy | Operation ID, progress, failure/completion boundary |
| Backup/restore | Target boundary and authorized location | Manifest, integrity information, progress, restore outcome |
| Cluster inspection | Authorized scope | Shards, replicas, lag, availability, schema-operation progress |

Distinguish authentication failure, insufficient privilege, invalid syntax/type, missing table, exceeded limit, cancellation, storage failure, unavailable shard, and unmet acknowledgement policy. Do not embed credentials or sensitive row values in diagnostic errors.

Results preserve column types and distinguish null from an absent field or empty string. Streaming interfaces expose a terminal success/failure marker; receiving some rows is not proof of complete success. Insert responses distinguish queued, committed, and replicated status according to the requested mode.

Retry tokens, if supported, specify scope, payload identity, expiry, and collision behavior. A query ID identifies execution, not a guarantee of idempotent insertion. Distributed calls carry effective authorization or an equivalently restricted execution context.
