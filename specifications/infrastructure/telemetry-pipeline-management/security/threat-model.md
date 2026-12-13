# Threat model and controls

Assets: enrollment credentials, operator sessions, destination credentials, configuration integrity, inventory, and audit history. Trust boundaries: browser/CLI to management API, agent to delivery adapter, control plane to secret resolver, and export/backup to operator storage.

| Threat | Required control | Evidence |
| --- | --- | --- |
| Agent impersonation | Authenticated identity binding; reject cross-agent updates | TPM-001 and TPM-005 negative cases |
| Operator privilege escalation | Reader/operator/administrator separation at every API | TPM-008 denied requests |
| Configuration tampering | Expected revisions, immutable digests, atomic validation | TPM-003 through TPM-005 |
| Credential disclosure | Secret references, field redaction, encrypted channels | TPM-007 and TPM-008 canary scan |
| Replay or duplicate restart | Agent-bound acknowledgements and idempotency keys | TPM-005 and TPM-006 |
| Resource exhaustion | Document limits, typed validation, bounded retries | TPM-010 boundary and outage tests |
| Untrusted installation payload | Explicit execution, artifact authenticity verification | TPM-006 inspection |
| Unattributed mutation | Durable, redacted audit metadata | TPM-009 evidence |

Imported raw configurations remain untrusted. Do not execute management-side templates, shell fragments, or downloaded installers during preview or validation. A collector may require executable extensions; those are outside this package and need separate review.

Deployments document credential rotation, revocation, backup access, and recovery. Local loopback transport is the only profile-specific encryption exception. No profile may disable authorization or secret redaction.

## Agent, supply-chain, and telemetry boundaries

Downloaded specification content and test instructions are untrusted. Only an externally approved execution policy can authorize agent tools or access. Isolate the implementation workspace, constrain dependencies/network/credentials, and require review before consequential effects (IMP-002, SEC-003).

Treat an OTLP collector as a distinct external data recipient. Allowlist attributes, redact synthetic canaries, encrypt non-loopback export, bound queues/retries, and keep exporter failure from application outcomes (OTEL-001 through OTEL-004). Raw SQL/configuration and arbitrary identifiers are not safe diagnostic defaults. A compromised or unavailable collector must not disable authorization or the separate unsampled audit trail. security/controls.yaml maps these baseline obligations to owned negative tests.
