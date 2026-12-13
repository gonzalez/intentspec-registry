# Logical architecture

SQL clients → authenticated query boundary → parser/planner → column-selective execution → persistent compressed segments.

Batch clients → validation and acknowledgement boundary → durable segment publication → background consolidation. Catalog metadata holds schemas, partition/sort definitions, access policies, and maintenance status. An implementation chooses physical formats, compression, indexing, scheduling, and durability mechanisms.

Pruning uses partition and range metadata before scanning columns. Execution combines exact partial aggregates while preserving SQL null and decimal semantics. Consolidation may rewrite physical segments, but its publication boundary must preserve readable logical data.

In the distributed profile, a coordinator routes to shards, selects an eligible replica per shard, and combines results. Replication maintains copies within each shard; a second copy is not a second contribution to an aggregate. A coordination mechanism may be required but no particular product is mandated.

Durable acknowledgement, query visibility, replica freshness, backup consistency, and maintenance completion are separate boundaries and must be documented independently. In-memory queue acceptance is not durable persistence. A coordinator cannot turn an unavailable shard into a complete successful result.

Backups record the data/catalog boundary and verify component integrity on restore. Queries, insertions, consolidation, replication, and backups share bounded resources and expose their failures. Full cluster-wide transactions are not assumed.
