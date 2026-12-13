# Interface contracts

## Management operations

Expose documented UI, CLI, and programmatic workflows for project/dashboard/data-source/variable CRUD, list/search, export, validate/dry-run, and atomic apply. Role administration and executable plugin installation are privileged operations. A viewer reads and queries authorized resources; an editor additionally manages project dashboards, variables, and data-source references but cannot read resolved secrets or grant roles; an administrator manages credentials, approved destinations, plugins, and access grants.

Resource identity is `(kind, scope, project?, name)`. A revision is an opaque concurrency token, not a display title or timestamp. Create rejects an existing key; update/delete requires an expected revision. Mutation success includes the committed revision and request ID. Errors distinguish unauthenticated, forbidden, not-found, invalid, conflict, limited, timeout, and dependency-failed without exposing inaccessible object names, credentials, raw upstream errors, or query contents.

Paginated lists use deterministic key ordering and opaque continuation tokens. Tokens bind to authorized scope and filters; revoked access is checked again on every page. Search cannot reveal inaccessible resources. Responses and caches must not reuse data across principals or permission changes.

## Scope and variables

Dashboard overrides project, which overrides global. A forbidden nearest-scope match is a denial, not fallback. A project cannot reference another project's resources. Resolve variable dependencies topologically, rejecting cycles and missing references. Invalidate downstream selections when their parent changes; revalidate them before query execution. Adapter-specific escaping must treat hostile quotes, regular-expression metacharacters, and delimiters as literal selected values unless a documented typed expression explicitly permits otherwise. No shell expansion or runtime code evaluation.

## Query contract

A request identifies authorized dashboard revision, panel/query ID, explicit start/end UTC instants, variable snapshot, and refresh generation. The server resolves the data source and credential references, not an arbitrary client-supplied URL. Each adapter documents supported query inputs, escaping, cancellation capability, and result schemas.

Normalize metrics as labeled numeric points with timestamps/units, logs as timestamped text records, traces as bounded span relationships with start/duration, and profiles as weighted stack trees. Declare null/missing values and ordering; never turn empty results into zero implicitly. Preserve an explicit truncated marker when a documented bounded subset is returned. Unmarked partial results are forbidden.

Per-panel results carry generation, time snapshot, and success/empty/error/truncated status. An error in one panel leaves successful panels usable. On range or variable change, discard every response from older generations, even if cancellation is unsupported upstream. After timeout/cancellation, release local slots within one second and reject subsequent stale publication.

Enforce destination policy on initial resolution, connection, and each redirect. Cross-origin redirects cannot receive original authorization headers. HTTPS peer validation is required outside explicitly approved loopback fixtures. No browser response, export, error, or diagnostic output includes resolved backend credentials.

## Portable definitions and code authoring

Provide a versioned machine-readable schema with offline validation and an authoring helper/generator able to reuse a panel component in two dashboards. The generator runs only as a separately authorized developer build command. Its output is declarative data.

Dry-run validates the full bundle and expected revisions without state changes, code loading, or backend calls. Apply is atomic across at most 100 resources/10 MiB. Same content can be reapplied using fresh revisions without semantic drift; no exactly-once request guarantee is implied. Portable exports retain layout, queries, variables, adapter versions, and secret references, omitting server-only revision tokens. Import into a clean compatible instance preserves behavior; unresolved secrets prevent querying until explicitly provisioned.

## View sharing and embedding

Share only dashboard identity and non-secret time/variable state. Mark variables restricted by default; share only explicitly classified non-sensitive values. Never place tokens or credential values in URLs. An embedded panel requires the same authorization on every query and an explicit host-origin allowlist; reject unapproved embedding and ensure revocation applies to cached/embedded requests.

## Durability and audit

A successful mutation survives process restart. Interrupted atomic apply shows the entire old or new bundle. Audit actor/action/target/time/request ID/outcome for mutations, permission changes, and credential lifecycle events without secret values. Backups include resource integrity metadata, keep credential material encrypted or external, and restore into an isolated environment with unresolved references clearly reported.
