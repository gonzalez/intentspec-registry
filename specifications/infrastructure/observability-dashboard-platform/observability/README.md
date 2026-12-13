# OpenTelemetry baseline

Application diagnostics are instrumented by default for traces, metrics, and structured logs. These are distinct from any telemetry the product itself stores, manages, or routes.

## No destination without configuration

No endpoint means **no exporter connections**, including implicit SDK loopback defaults. Enforce this in SDK/exporter initialization rather than relying on SDK defaults. Keep instrumentation active with bounded recording/drop behavior; structured local logs remain available. Never spool an unlimited backlog while export is disabled.

An explicitly configured collector receives all three signals over OTLP HTTP/protobuf. Support the standard `OTEL_*` variables in build-contract.yaml, including individual exporter selection (`otlp` or `none`), SDK disable, resource attributes, and sampling. SDK disable takes precedence; per-signal `none` disables that exporter. Implicit SDK endpoints do not constitute operator consent. Invalid configuration yields a safe diagnostic, not a secret-bearing dump.

Use TLS with peer verification and documented CA/client-certificate configuration for non-loopback collectors. Explicit loopback collectors may use plaintext for local development/tests. Exporter headers and private keys come from approved secret references, never examples, source, or reports.

## Signal contract

build-contract.yaml declares resource identity, workflow spans, metric instruments/units/dimensions, log events, sampling, and hard default limits. Set service version from the build revision; instance IDs are opaque, not hostnames or user identifiers. Use a non-sensitive deployment-environment label. Validate required identity at startup.

Publish bounded operation names, success/error outcomes, metric count semantics, event severity, and safe error-type mappings. Durations use seconds. Never capture raw SQL, configuration, request/response bodies, arbitrary agent labels, credentials, or personal data by default.

Validate W3C trace context, continue valid parents, ignore malformed context safely, and disable baggage unless an operator approves an allowlist. A remote sampled flag does not authorize unbounded resource use. Logs inside a span include trace_id and span_id; logs outside a span need not invent them.

Default parent-based root sampling ratio is 0.1. Tests set it to 1 for deterministic correlation. Failure counters and structured error logs do not depend on trace sampling; head sampling does not guarantee every failed trace is retained.

## Isolation, privacy, and resource limits

Apply the declared per-signal queue, batch, timeout, maximum attempts, jittered bounded backoff, and shutdown-flush deadline. Export asynchronously so application work never waits for collector reachability. Overflow drops diagnostics with bounded local counters/logs, not application failure. Rate-limit repeated exporter diagnostics to one per minute per failure class; never recursively export exporter failures through the failing pipeline.

Metrics allow only declared finite dimensions. Never label metrics with user/agent/request/query/trace IDs, raw paths/URLs, exception text, or arbitrary user values. Enforce series per instrument per instance, attribute count, and value-length limits before export. Drop/coalesce excess dimensions with local overflow diagnostics.

A collector is an external data recipient. Allowlist fields before export, scan synthetic canaries across every signal and local output, and define collector access/retention. Audit records are separate, access-controlled, durable, and unsampled; sampled telemetry is not an audit trail.

## Handoff

Document endpoint/header secret references, TLS trust, per-signal controls, sampling, disable behavior, retention, and overflow/failure indicators. Supply a local-collector acceptance command in the completed implementation brief. Capture synthetic data only; report tool versions and evidence hashes.

## Dashboard signal vocabulary

The finite operation vocabulary is the workflow list in build-contract.yaml; outcomes are success, error, cancelled, or limited. dashboard.operation.count counts each completed logical operation once, and dashboard.operation.duration measures its elapsed seconds. Logs use info for startup/shutdown, warning for exporter.degraded, and error for operation.failed, dashboard.rejected, and datasource.failed. Safe error types are validation, authorization, conflict, timeout, unavailable, and limited. Never export dashboard titles, variable values, queries, backend results, URLs, or project/panel identifiers as metric dimensions. Browser render spans may be correlated through validated context without exposing backend credentials.
