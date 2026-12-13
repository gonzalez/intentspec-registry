# Management and agent contracts

This is a logical contract, not a prescribed URL layout or serialized schema. Implementations MUST publish their concrete schema, error mapping, and adapter capabilities.

## Entities

| Entity | Required information |
| --- | --- |
| Agent | Opaque ID, name, labels, platform, architecture, version, connection state, connection timestamps, sanitized error, desired/sent/applied revision references |
| Resource type | Kind, type identifier, supported signals, parameter names/types/defaults/required flags, sensitive-field markers |
| Resource instance | Kind, unique name, type reference, parameters, immutable revision |
| Configuration | ID, name, exact-match label selector, either raw payload or structured pipelines, revision, digest |
| Pipeline | Source reference or inline source, ordered processor references/instances, destination references/instances, signal selection |
| Operation | ID, agent ID, requested action and target version if applicable, idempotency key, expiry, state, outcome |
| Audit event | Request ID, actor ID, action, target, timestamp, outcome, changed revision references |

Opaque IDs do not encode hostnames or credential values. Timestamps use an unambiguous UTC representation. A revision identifies immutable content, not a mutable resource name.

## Operations and failure semantics

List agents with stable pagination; read details; update labels; list/validate/apply/export/delete resources; duplicate configurations; preview rendered assignments; request restart/version change; inspect operation status. Mutations require an expected revision or explicit create-only condition. Batch apply is atomic.

Distinguish unauthenticated, forbidden, missing resource, revision conflict, validation failure, unsupported capability, too-large request, and temporary unavailability. Errors include a request ID and safe field-level diagnostics, never resolved secrets. Paginated responses carry a continuation marker and defined ordering.

## Agent channel

Authenticate enrollment and subsequent sessions. Advertise stable identity and supported capabilities. Server deliveries carry agent ID, revision, content digest, and configuration; acknowledgements carry agent ID, revision, digest, success/failure, and sanitized error. Replays cannot falsely advance applied state. Native configurations containing resolved credentials travel only to their authorized agent over encrypted transport.

An unassigned agent receives an explicit clearing instruction only if the adapter supports it. Otherwise the management API exposes that no running-state clearing was confirmed.
