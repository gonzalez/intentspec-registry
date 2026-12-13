# Observability Dashboard Platform

## Intent and scope

Provide a self-hostable dashboard application that lets operators explore external observability data and manage reusable dashboard definitions as code. The normative contract is requirements.yaml together with the selected profile, interfaces/contracts.md, constraints.yaml, and acceptance procedures. The build-contract baseline applies in both profiles.

This is a new implementation-neutral product contract, not a wire-compatible clone. Proposed security, durability, and performance gates are requirements for a future implementation, not claims about an existing product.

## Resource model and lifecycle

A project owns dashboards, project data sources, and project variables. Administrators manage global resources and roles. Dashboards contain stable panel IDs, layout, query definitions, scoped resources, variables, and view defaults. Resource keys include kind, scope, project where applicable, and name; identity is independent of a mutable display title.

All persisted mutations require authenticated authorization and an expected revision for updates/deletes. A stale revision conflicts without changing state. Validation covers the complete proposed resource and resolvable dependencies before publication. References cannot cross project boundaries. Deleting an in-use source, variable, or plugin fails with a safe dependency report unless an explicitly authorized atomic replacement resolves every dependent.

## Dashboard experience

Users can create, edit, duplicate, save, reopen, and delete dashboards through the UI. Duplication assigns a fresh identity with independently editable panel definitions. Provide time-series, numeric-statistic, table, log-record, trace-timeline, and profile-tree views over deterministic fixtures. Empty results, loading, partial panel failure, and stale results are distinct states; unsupported signal/plugin combinations fail clearly.

Panels expose titles, units, legends or column labels, and keyboard-accessible controls. Narrow screens must keep controls reachable without whole-page horizontal overflow; wide charts may have their own labeled scroll region. At least one panel can be embedded in an approved host using the same access policy as the full application.

## Variables and time

Resolve data sources and variables from dashboard, then project, then global scope. Shadowing selects only an authorized resource: an inaccessible override fails closed rather than falling back to a broader resource. Variable dependencies are acyclic, evaluated in dependency order, and invalidated when an upstream value changes. Support text and query-derived single/multiple selections. The adapter escapes values for its query language; variable substitution is never command execution.

Views support absolute and relative UTC time ranges, refresh controls, and shareable non-secret view state. Freeze relative time to explicit start/end instants for each refresh generation. Apply one coherent range and resolved variable snapshot to all panels. Results from an older generation cannot overwrite the current view.

## Data-source and plugin boundary

Use operator-approved, versioned data-source/query/panel/variable adapters with declared input and result schemas. Include at least two distinct backend adapter types; a deterministic synthetic adapter can provide signal fixtures without a mandatory external service. Unknown versions or invalid plugin options fail before save or execution. Installing executable plugins requires operator approval and integrity checks; importing dashboards cannot install or fetch code.

Queries requiring credentials run behind the authenticated server boundary. Only explicitly approved destinations may receive queries. Recheck DNS/IP policy at connection and redirects, reject private/link-local/metadata destinations unless an exact operator-approved local-test exception applies, and never forward credentials across an origin change. A query API must not become an arbitrary HTTP proxy.

## Dashboard-as-code and management

Publish a versioned, machine-readable resource schema and offline validation workflow. Provide a reusable authoring library or equivalent composable generator with two dashboards built from a shared component. Generation is a developer-controlled build step outside the runtime import boundary. Runtime imports accept declarative data only.

UI, CLI, and API use the same authorization, validation, and concurrency rules. Dry-run import produces validation/conflict results without writes or backend queries. Apply validates the whole submitted bundle before any mutation and commits all or none. Export preserves supported semantics and secret references, never resolved credentials. Unknown schema/plugin versions fail explicitly; no silently dropped fields or automatic lossy migration.

## Persistence and operations

A successful save means durable acknowledgement. Restart and interrupted apply expose complete old or new resources, not a partial bundle. Document backup encryption, integrity checks, restore isolation, retention, deletion, and unresolved secret references. Mutations, permission changes, and credential lifecycle events generate durable, access-controlled, unsampled audit records distinct from sampled diagnostics.

Bound document sizes, query concurrency, response sizes, deadlines, refresh rates, and diagnostic queues. A failing panel or backend must not block unrelated panels or management operations. Cancellation stops further publication and releases local slots even if an upstream backend cannot cancel work.

## Non-goals

No ingestion pipeline, telemetry database, alert evaluation, mandatory orchestration platform, arbitrary SQL engine, public anonymous sharing, universal third-party dashboard migration, or automatic plugin marketplace. No particular SDK language or third-party protocol compatibility is required. Additional integrations are optional and cannot weaken the required synthetic conformance fixtures.

## Conformance

Twenty must requirements include ten domain requirements and ten implementation/security/OTel requirements. Both profiles retain functional, security, recovery, and baseline checks. Only the self-hosted performance workload is profile-specific. Missing executable tests or evidence is not a pass; examples/conformance-report.md is explicitly NOT RUN.
