# Architecture

The diagram describes logical responsibilities. They may share a process; no service topology, framework, or storage product is required.

1. **Dashboard UI and CLI** submit authenticated resource changes and non-secret view parameters.
2. **Management boundary** authenticates, authorizes scope, validates declarative schemas and plugin compatibility, and enforces expected revisions.
3. **Resource store** atomically persists projects, dashboards, roles, and secret references. Audit records are separate and unsampled.
4. **View resolver** computes scope precedence, variable dependency order, and one time snapshot per refresh generation.
5. **Query gateway** rechecks authorization, resolves approved credential references server-side, enforces destination policy, and bounds concurrent queries.
6. **External data sources** remain authoritative for observability data. Versioned adapters normalize responses without becoming a storage engine.
7. **Panel renderer** uses validated result schemas and ignores stale generations. Approved embedding keeps the same identity and data boundaries.

The query path is clients → management → resolver → gateway → backend → renderer. Resource writes commit through the management boundary to the store; validation/dry-run does not contact backends. No dashboard import can load executable plugin code. Cached responses remain scoped to principal permissions, resource revision, query parameters, and time snapshot; revocation invalidates access on the next request.

Diagnostics from all responsibilities follow build-contract.yaml. They never export raw queries, dashboard content, results, or secrets by default, and no collector is contacted until explicitly configured.
