# Observability Dashboard Platform

An implementation-independent specification for interactive observability dashboards and reproducible dashboard-as-code workflows.

Compose panels over external metrics, logs, traces, and profiles; reuse scoped data sources and variables; manage definitions through a browser, CLI, and API. Data remains in external systems: this platform is a visualization and management boundary, not a telemetry store or query engine.

## Package

- Read SPEC.md and requirements.yaml for normative behavior.
- architecture.md and architecture-diagram.yaml describe logical responsibilities, not mandatory services.
- Select self-hosted or local-development before implementation.
- interfaces/contracts.md defines resource, query, and failure semantics.
- acceptance-tests/ contains proposed procedures, not executable product tests.
- build-contract.yaml adds implementation, security, and default OpenTelemetry requirements.

Version 1.0.1 is experimental. No implementation has been tested or independently verified. Numerical gates are proposed targets, not measured guarantees. The original wording and synthetic examples do not require a particular vendor, language, SDK, storage engine, wire format, or UI framework. Package license metadata covers this specification, not third-party implementations.

Execution-policy templates grant no authority. Complete the implementation brief and obtain a separate user-approved execution policy before implementing. Evidence templates remain NOT RUN.

## Test with Factory

Immutable reference: `openintent://infrastructure/observability-dashboard-platform@1.0.1`.

Start with `implementation/factory-handoff.md`. Copy this entire package, select a declared profile, and use the read-only intake-and-plan prompt before authorizing implementation. Version 1.0.1 adds portable handoff guidance only; requirements, profile exceptions, and baseline safeguards are unchanged. All implementation evidence remains NOT RUN.
