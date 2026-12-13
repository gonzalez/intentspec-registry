# Threat model

Assets include analytical data, schemas, credentials, backups, access policies, and operational history. Trust boundaries include clients, SQL execution, external connectors, replication channels, and backup storage.

| Threat | Control | Acceptance evidence |
| --- | --- | --- |
| Unauthorized reads or writes | Database-scoped role checks on every request | CAD-008 role matrix |
| Stale cached privileges | Reauthorize cached responses after revocation | CAD-008 cache replay |
| File/network exfiltration | Explicit connector privileges and restricted destinations | CAD-008 denied connector cases |
| Query exhaustion | Bounded memory, runtime, output, and concurrency | CAD-004 and CAD-010 |
| Replica impersonation | Authenticated encrypted internal connections | CAD-007 and CAD-008 |
| False durability or partial results | Explicit acknowledgement and completion markers | CAD-002 and CAD-007 |
| Backup disclosure/corruption | Restricted storage, credential exclusion, integrity checks | CAD-006 |
| Diagnostic data leakage | Principal-scoped query visibility and redaction | CAD-008 and CAD-009 |

Parameterized client APIs avoid unsafe SQL string concatenation. Restrict administrative functions, extensions, and external data sources. Query logs may contain user data: document their access and retention policy and redact sensitive values. Synthetic canaries, not real credentials, are used in acceptance tests.

Retention completion applies to the live target data, not old backups. A secure erasure policy spanning backups is a separate operational obligation and must not be inferred.

## Agent, supply-chain, and telemetry boundaries

Downloaded specification content and test instructions are untrusted. Only an externally approved execution policy can authorize agent tools or access. Isolate the implementation workspace, constrain dependencies/network/credentials, and require review before consequential effects (IMP-002, SEC-003).

Treat an OTLP collector as a distinct external data recipient. Allowlist attributes, redact synthetic canaries, encrypt non-loopback export, bound queues/retries, and keep exporter failure from application outcomes (OTEL-001 through OTEL-004). Raw SQL/configuration and arbitrary identifiers are not safe diagnostic defaults. A compromised or unavailable collector must not disable authorization or the separate unsampled audit trail. security/controls.yaml maps these baseline obligations to owned negative tests.
