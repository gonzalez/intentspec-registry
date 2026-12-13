# Columnar Analytics Database

An experimental FactorySpec for analytical SQL over continuously ingested, compressed, column-oriented data. It is not a transactional application database, a mandatory cloud service, or a promise of compatibility with any particular SQL dialect.

Read SPEC.md and requirements.yaml, select single-node or distributed, implement the logical interfaces, then execute the acceptance procedures. The distributed profile adds two shards with two replicas each and explicit failure semantics.

This specification uses original neutral wording and synthetic examples. It includes no copied implementation or source-project documentation. Apache-2.0 metadata applies to this specification, not to third-party implementations. Reusing third-party code or text requires a separate license and notice review; anonymization is not permission to remove required notices.

All numeric gates and security requirements are proposed acceptance targets, not source-project benchmark results. No implementation has been independently verified. The acceptance inventory is not executable code, and the example report is marked NOT RUN.

Architecture includes a portable `architecture-diagram.yaml` alongside the written explanation.

Immutable reference: `openintent://data-platforms/columnar-analytics-database@1.1.1`.

## Test with Factory

Start with `implementation/factory-handoff.md`. Copy this entire package and consider `single-node` for the first pilot; there is no local-development profile. Version 1.1.1 adds portable handoff guidance only; the million-row workload, applicable requirements, and baseline safeguards are unchanged. Use the read-only intake-and-plan prompt before authorizing implementation. All evidence remains NOT RUN.

## Build baseline

Version 1.1.0 adds required implementation delivery, security controls, and default OpenTelemetry instrumentation. Read implementation/README.md, security/controls.yaml, build-contract.yaml, and observability/README.md. Endpoint configuration is explicit; no remote telemetry export occurs by default. A package policy template grants no authority. All ten baseline requirements and their procedures apply in addition to domain requirements; evidence remains NOT RUN.
