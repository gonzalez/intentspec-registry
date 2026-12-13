# Acceptance procedures

These are implementer-run procedures, not executable tests. Record implementation revision, selected profile, adapter versions, machine resources, timing method, inputs, raw observations, and pass/fail per acceptance criterion. Never infer conformance from schema validation alone.

## Functional and consistency cases

Use agents `agent-a`, `agent-b`, and `agent-c`; label `stage: test`; configuration `pipeline-a`; a synthetic source, two noncommutative processors, and two compatible test destinations. The processor pair must produce different output when reversed.

1. **TPM-TEST-001:** Enroll, disconnect, and reconnect one identity. Confirm a single retained record with all required inventory fields. Try a different identity claiming that ID. Apply zero, one, then two matching selectors. Change labels and remove assignment. Compare desired state and any confirmed clearing separately.
2. **TPM-TEST-002:** Render a fan-out pipeline, repeat rendering, and compare digests. Use synthetic agent output to verify processor order and both destinations. Individually submit a missing reference, cycle, required-field omission, unknown parameter, wrong type, incompatible signal, and mixed raw/structured configuration. Each must fail without changing active revisions.
3. **TPM-TEST-003:** Edit one shared processor used by two configurations so one dependent becomes invalid. Verify no partial commit. Race two writes using the same expected revision; exactly one succeeds. Duplicate a configuration, edit a nested parameter, and verify the original is unchanged and the duplicate starts without a selector.
4. **TPM-TEST-004:** Withhold acknowledgement after delivery and verify applied state does not advance. Supersede the revision, replay the old acknowledgement, submit a wrong digest and cross-agent identity, then reject the latest revision. Confirm desired state and last confirmed applied state remain distinct. Reconnect and confirm only the latest desired revision is retried.
5. **TPM-TEST-005:** Request supported restart and version change. Inspect every asynchronous state and terminal evidence. Repeat a key with the same payload, then a conflicting payload. Disconnect before execution and wait for configured expiry. Try an unsupported version/platform. Inspect installation instructions for authenticity verification and verify viewing them executes nothing.
6. **TPM-TEST-006:** Export non-secret resources, import into an empty deployment, and compare validated topology. Omit a required secret reference and verify activation fails without leaking its value. Exercise the same allowed and denied actions through UI and CLI. Select two connection profiles, then conflicting environment and explicit options, and verify the documented precedence without credential crossover.

## Security and durability

7. **TPM-TEST-007:** As reader, operator, administrator, and agent, attempt allowed and forbidden operations, including acknowledgements and exports. Revoke a credential and retry it. Reject invalid transport peers and any non-loopback unencrypted listener. Resolve a synthetic unique secret canary, cause validation and delivery failures, and scan responses, exports, logs, and audit events for its value. Any disclosure fails.
8. **TPM-TEST-008:** Restart after acknowledged commits and compare all durable state. Interrupt storage during a multi-resource transaction; after recovery compare the complete old/new topology, disallowing mixtures. Restore a backup in isolation, confirm revision and label preservation, and report unresolved secrets. Verify each successful and denied mutation/lifecycle request has actor, target, outcome, timestamp, and request ID.

## Proposed quality gates, not benchmark results

9. **TPM-TEST-009:** For self-hosted, connect 1,000 simulated authenticated agents across 100 configurations. Declare hardware before running. Warm up for 60 seconds; for 10 minutes issue five paginated inventory requests/second with page size 100 while changing one configuration every 30 seconds, each selecting 100 connected agents. Collect every list latency with a monotonic clock. Require p95 at most 500 ms and every connected selected agent to acknowledge each successful revision within 30 seconds. Report errors; non-success responses count as failures, not discarded samples. Simulated agents acknowledge promptly so this measures the management boundary, not telemetry delivery.

For both profiles, submit a resource larger than 1 MiB and invalid nested parameter types, then confirm healthy requests still succeed. Disconnect all test agents for 10 minutes while committing a new valid desired revision once per second. Inspect retry intervals and per-agent pending state: intervals stay within documented positive/finite bounds and only the latest desired revision remains pending. Reconnect, confirm convergence, and inspect memory/queue observations for an accumulating revision backlog.

The local-development profile runs the same non-performance cases with at least three agents and explicitly marks only the 1,000-agent latency/reconciliation workload not applicable. A report must not claim self-hosted conformance from that exception.
