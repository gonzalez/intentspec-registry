# Telemetry Pipeline Management

An experimental FactorySpec for managing telemetry agent fleets and the configurations they execute. It covers a control plane, not a telemetry storage, query, dashboard, or alerting backend.

Start with SPEC.md, select a profile, implement the requirements, then collect evidence using acceptance-tests/procedures.md. interfaces/contracts.md defines the logical contract; wire syntax, language, collector, deployment tooling, and database remain implementation choices.

This package is newly authored in neutral wording from functional concepts. It contains no copied implementation, upstream documentation, or upstream attribution text. Its examples use synthetic identifiers. The Apache-2.0 metadata licenses this specification; it does not relicense any implementation used to build it. Reusing third-party code or text requires a separate license and notice review.

## Verification status

No implementation has been independently verified. The acceptance inventory is a set of proposed procedures, not an executable test suite. Security hardening and numeric quality targets are requirements of this proposed specification, not measured guarantees of a source project. examples/conformance-report.md is explicitly unexecuted.

Architecture includes a portable `architecture-diagram.yaml` alongside the written explanation.

Immutable reference: `openintent://infrastructure/telemetry-pipeline-management@1.1.1`.

## Test with Factory

Start with `implementation/factory-handoff.md`. Copy this entire package, select a declared profile, and use the read-only intake-and-plan prompt before authorizing implementation. Version 1.1.1 adds portable handoff guidance only; requirements, profile exceptions, and baseline safeguards are unchanged. All implementation evidence remains NOT RUN.

## Build baseline

Version 1.1.0 adds required implementation delivery, security controls, and default OpenTelemetry instrumentation. Read implementation/README.md, security/controls.yaml, build-contract.yaml, and observability/README.md. Endpoint configuration is explicit; no remote telemetry export occurs by default. A package policy template grants no authority. All ten baseline requirements and their procedures apply in addition to domain requirements; evidence remains NOT RUN.
