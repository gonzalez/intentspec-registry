# Logical architecture

UI and CLI → authenticated management boundary → resource validation and revision store → assignment resolver → agent delivery adapter → authenticated agents → external telemetry destinations.

The control plane stores configuration metadata and management status, not the telemetry payload stream. A collector adapter maps validated logical resources into a documented agent-native representation. A database, runtime language, web framework, or transport protocol is not mandated.

## Commit and delivery boundaries

1. Authorize an actor and validate the expected revision.
2. Resolve resource references, validate the complete dependency graph, and render candidate configurations.
3. Atomically persist immutable revisions, selectors, and audit metadata.
4. Recalculate desired revisions and dispatch to connected recipients.
5. Record sent state separately; advance applied state only after an authenticated acknowledgement.

An outbox or equivalent recoverable dispatch mechanism avoids losing a committed desired update when delivery fails. Retries use bounded backoff and coalesce superseded desired revisions. Disconnects do not delete identities or imply agent failure.

## Failure boundaries

Reject invalid resource graphs before commit. Failed persistence yields no successful mutation response. Failed delivery retains committed desired state and surfaces divergence. Restart recovery reloads committed state and resumes reconciliation. Backups include resources and revision metadata but not plaintext secret material; restore verifies referenced credentials separately.

Agent adapters advertise supported signals, version operations, and configuration-clearing behavior. Unsupported capabilities remain explicit rather than simulated as success. Horizontal scaling, automatic rollback, and unattended upgrades are not required.
