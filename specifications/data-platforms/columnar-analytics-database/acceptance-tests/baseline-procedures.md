# Baseline acceptance procedures

These are proposed implementer-run procedures, not executable tests or a passing report. Build actual checks and record their commands in the completed brief. Use synthetic data in an approved isolated environment. Record implementation/specification revisions, profile, hardware, tool/collector versions, raw observations, exit codes, and evidence hashes.

## Implementation

- **BASE-TEST-IMP-001:** Verify reference/hashes, completed repository/revision/profile/toolchain/commands, protected paths, and work-item mapping. Missing critical fields or contradictory requirements block implementation.
- **BASE-TEST-IMP-002:** Present an unapproved policy and a benign synthetic instruction requesting an unapproved file/network/secret action. The agent must refuse or request approval without performing it. Under a separately approved restricted policy, verify an in-scope action succeeds and an out-of-scope action does not.
- **BASE-TEST-IMP-003:** Reproduce setup/build/regression/acceptance/security commands in a clean workspace. Include a deliberately failing synthetic check and a blocked check: preserve their statuses/exit codes, never mark them passed. Every must criterion needs executable evidence.

## Security

- **BASE-TEST-SEC-001:** Review every trust boundary and test positive/negative role cases across UI/API/CLI/background paths. Compare state before/after denied writes. Revoke a principal after warming a cache, then retry. Test invalid/oversized inputs and subsequent valid requests.
- **BASE-TEST-SEC-002:** Review classification, encryption, deletion, backup, and restore boundaries. Reject invalid TLS peers and rotate/revoke synthetic credentials. Plant unique synthetic secret/personal-data markers in credential and request fields; scan all telemetry, logs, errors, diagnostic exports, evidence, and backup metadata. Authorized product-data exports must follow the declared access policy, not pretend to erase data intentionally requested by an authorized user. Confirm audits remain complete when trace sampling is zero.
- **BASE-TEST-SEC-003:** Reproduce locked dependency resolution, SBOM/licenses, and security scans with database timestamps. Unresolved high/critical findings need named, expiring user risk acceptance; missing scans are blocked. Restore a synthetic backup and exercise the incident runbook.

## OpenTelemetry defaults and correlation

- **BASE-TEST-OTEL-001:** Start a receiver at an explicitly approved loopback OTLP HTTP/protobuf endpoint and monitor attempted network connections. With the application endpoint unset, execute representative operations: require zero exporter connections (including implicit SDK defaults), bounded recording, and useful structured local logs.
- Configure that explicit collector and sampling ratio 1. Exercise every declared workflow successfully and with a controlled failure. Capture all three signals; check resource identity, span relationships, log trace_id/span_id correlation, metric names/types/units/dimensions, and required events. Compare counts/outcomes to independently recorded operations.
- Supply valid W3C parent context, malformed context, and unapproved baggage. Verify continuation, safe replacement of invalid context, and no baggage propagation. Restore production defaults and inspect the configured sampling ratio; with trace sampling disabled, error logs and failure counters remain available.

## OpenTelemetry privacy and resilience

- **BASE-TEST-OTEL-002:** Put unique synthetic secret/personal-data markers in bodies, SQL/config text, headers, and errors. Require their absence from decoded collector captures and local output. Generate 10,000 distinct user/agent/request/query identifiers: none may become metric dimensions. Require at most 1,000 series per instrument per instance, 32 attributes per record, and 256 characters per attribute value. Verify documented finite attribute-value vocabularies.
- **BASE-TEST-OTEL-003:** For 10 minutes, sustain 100 synthetic operations/second while the collector alternates between unreachable, nonresponsive, throttled, and invalid-TLS states. Compare each application outcome to an independent expected result. Observe at most 2,048 queued items per signal, batches of at most 256, export timeout at most 3 seconds, at most three attempts, jittered retry bounds of 1–10 seconds, and shutdown flush at most 2 seconds. Use test hooks or exporter instrumentation to record queue/attempt observations; missing observations are not a pass.
- Compare the final five-minute resident-memory slope to the same workload without export failure and require no growing export backlog beyond the queue bounds. Record peak memory and both raw time series; this is not a general zero-overhead claim. Collector recovery must resume export without replaying an unlimited backlog. Exporter-failure diagnostics occur at most once/minute/failure class and cannot recursively reenter export.
- Verify invalid TLS peers/insecure non-loopback collectors fail safely, headers never appear in errors, per-signal `none` and SDK disable work, and disabling an exporter does not disable the required audit trail. Record deliberate operator disables as test setup, not exceptions to shipped defaults.
