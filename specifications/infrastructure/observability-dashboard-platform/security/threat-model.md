# Threat model

## Assets and boundaries

Restricted assets include dashboard definitions, query text, variable values, backend results, permission bindings, backups, and audit records. Credentials, session material, and exporter headers are secrets. Dashboard visibility never implies unrestricted backend or network access.

| Boundary | Abuse case | Required controls | Owner and checks |
| --- | --- | --- | --- |
| Browser/CLI to management | Cross-project access, forged revision, stale role cache | Authentication, deny-by-default roles, scope-filtered lists, concurrency, cache reauthorization | implementation-security-owner; ODP-TEST-001, ODP-TEST-003, ODP-TEST-007, BASE-TEST-SEC-001 |
| Imports and authoring output | Executable payloads, unknown plugin, partial apply | Declarative schemas, size limits, operator-approved plugins, atomic commit | implementation-security-owner; ODP-TEST-005, ODP-TEST-006 |
| Gateway to backends | SSRF, DNS rebinding, redirect credential leakage | Destination allowlist, resolution/connection checks, verified TLS, server-side references | deployment-data-owner; ODP-TEST-008, BASE-TEST-SEC-002 |
| Results and embedded UI | Script injection, stale result overwrite, unauthorized framing | Text-safe rendering, generation checks, host allowlist, query authorization | implementation-security-owner; ODP-TEST-002, ODP-TEST-004, ODP-TEST-007 |
| Persistence/backup/audit | Partial writes, data loss, credential exposure | Durable atomic commit, encrypted storage, access control, integrity-tested restore, unsampled audits | dependency-and-operations-owner; ODP-TEST-009, BASE-TEST-SEC-003 |
| Collector and diagnostics | Query/result leakage, cardinality exhaustion, outage cascade | Default no export, allowlists, bounded queues/retries, async isolation | deployment-data-owner; BASE-TEST-OTEL-001, BASE-TEST-OTEL-002, BASE-TEST-OTEL-003 |

## Data lifecycle and secure defaults

Document storage encryption/key ownership, retention and deletion for definitions, query caches, local logs, audits, and backups. Restore must not re-enable revoked identities or silently resolve missing credentials. Restrict backup access and test deletion under the declared retention policy.

No anonymous access, automatic executable plugin download, or broad network destination access by default. Treat administrators who install executable plugins as privileged code deployers; do not claim arbitrary third-party code is safe merely because its schema validates. Pin and integrity-check approved packages.

Use synthetic canaries for credential, query, result, and private-variable fields. Diagnostics/evidence must exclude these values. Authorized product views/exports may intentionally include restricted dashboard data under their declared policy; credential values remain excluded. Audit events are separate from telemetry and never sampled.

## Operations and residual risk

Assign real people to the owner roles in security/controls.yaml before delivery. Record dependency findings, plugin trust decisions, incident/patch procedures, key rotation, backup restore tests, and named expiring risk acceptance. Missing scans/tests remain blocked or not-run. Successful resource management does not guarantee backend availability or cancelability; disclose upstream capability limits without weakening local bounds.
