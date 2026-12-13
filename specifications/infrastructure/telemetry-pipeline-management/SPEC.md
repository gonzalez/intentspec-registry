# Telemetry Pipeline Management

## Purpose and boundaries

Operators need one consistent way to inventory telemetry agents, compose signal pipelines, select recipients, and distinguish intended configuration from configuration actually running. Implementations MUST meet every must-priority requirement in requirements.yaml and all constraints of the selected profile. SHOULD requirements require either evidence or a documented exception.

Normative words apply to this proposed specification. No implementation conformance or performance result is asserted.

## Fleet and assignment

An authenticated agent has a stable opaque identity independent of its display name, connection, or address. Inventory includes version, platform, architecture, labels, last connection timestamps, error summary, and configuration state. Authorized operators can update labels without changing identity. Connection loss preserves inventory and the last confirmed applied revision.

Configuration selectors use exact key/value label conjunctions. Zero matches leaves an agent unassigned; multiple matching configurations produce an explicit conflict and no arbitrary winner. Label changes recalculate desired assignment. Deleting an assignment clears desired state but does not claim that running configuration was removed. An adapter that cannot clear configuration reports an unsupported operation.

## Pipeline composition

Reusable resource types describe supported signals and typed parameters. Instances represent sources, ordered processors, or destinations and may be named references or inline definitions. Pipelines select a source, apply processors in declared order, and fan out to compatible destinations. A configuration uses either structured pipelines or a raw configuration, never both.

Validate missing references, cycles, required parameters, unknown parameters, type mismatches, unsupported signals, and incompatible composition before activation. Rendering is deterministic for the same revision and adapter version. Registry artifacts are data; management clients MUST NOT execute embedded commands or templates. Raw configuration validation belongs to a documented collector adapter and cannot bypass access control.

Changes to referenced resources revalidate every dependent configuration. A failing change leaves active revisions unchanged. Duplicating a configuration creates a new identity and independent editable content, with no selector until explicitly assigned.

## Revision delivery

Validated changes produce immutable revisions. Resource updates use optimistic concurrency; stale writes return a conflict rather than overwrite newer content. A transaction changing several resources either validates and commits as a whole or changes nothing.

Desired, sent, and applied revisions are separate facts. Only an authenticated acknowledgement for the current agent identity and matching revision/digest confirms application. A stale acknowledgement is retained as history and cannot overwrite newer desired state. Invalid acknowledgement digests are rejected. Reconnection reconciles the latest desired revision with bounded retries, not an unbounded queue of superseded revisions.

On rejection, keep the last confirmed applied revision, record the error, and expose divergence. A control-plane outage does not require a running agent to discard its last usable configuration. Delivery does not guarantee telemetry arrival or exactly-once signal transport.

## Operations and portability

UI and command-line clients use the same authorized management contract. Operators can preview changes, query inventory, export and import resources, duplicate configurations, request restarts, and request a supported agent version. Lifecycle operations have request identifiers and asynchronous outcomes; an accepted request is not a completed operation. Disconnected agents remain pending until reconnect or expiry.

Installation instructions specify supported platform/version combinations and verification of downloaded artifacts. They are displayed for explicit execution, never run by merely viewing a package. Unsupported combinations fail clearly. Named client connection profiles isolate server URLs and credential references; explicit command options override environment values, which override profile defaults. Credentials are not exported.

## Security and quality

Human and agent authentication are separate. Readers inspect redacted state; operators change authorized resources; administrators manage credentials and policy. Secret references resolve only within an authorized execution boundary. Audit events cover mutations and lifecycle requests without secret values.

The self-hosted profile defines restart recovery and a proposed 1,000-agent management workload. It does not prescribe clustering or high availability. A local-development profile may relax transport only on loopback, never authorization or redaction.

## Implementation, security, and observability baseline

The IMP, SEC, and OTEL requirements in requirements.yaml are mandatory for every profile. build-contract.yaml fixes the portable baseline and declares domain workflow, metric, and event coverage. Implementation briefs and execution-policy templates are unapproved input, never permission to access systems. Complete a user-approved brief outside the package before implementation.

The application itself MUST instrument OpenTelemetry traces, metrics, and structured logs by default, with correlated context and bounded resource use. This is distinct from product-managed data. Export requires an explicitly configured OTLP collector; suppress implicit SDK destinations. Protect sensitive data before export and preserve an independent unsampled audit trail. Implement and execute acceptance-tests/baseline-procedures.md alongside the domain procedures and deliver criterion-level evidence. These are proposed obligations, not verification claims.
