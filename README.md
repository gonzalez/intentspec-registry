# IntentSpec Registry

Public, Git-backed IntentSpec submissions for OpenIntent. IntentSpec describes what software must do, not how to configure or operate a software factory. OpenIntent is the registry; IntentSpec is the vendor-neutral specification format. Website source is maintained separately in a private repository and served by Vercel.

Previously named FactorySpec. This is a terminology change, not a new schema: `openintent.io/v1alpha1`, format versions, specification identifiers, and existing published releases remain compatible. Optional adapters, including Warp, are separate from the core format.

## Submit a specification

Read [CONTRIBUTING.md](CONTRIBUTING.md), fork this repository, add or update a package under `specifications/`, and open a pull request.

Automated validation and @gonzalez's review are required. Merging approves publication. Once hosting is configured, the website synchronizes hourly; a passing check alone does not publish anything.

## Contents

- `registry.yaml`: categories.
- `specifications/`: versioned specification packages.
- `schemas/`: published schemas.
- `.validator/`: standalone, Apache-2.0 validation tooling.
- `.github/`: validation workflow and ownership.

The three initial packages are experimental reference specifications: Telemetry Pipeline Management, Observability Dashboard Platform, and Columnar Analytics Database. Acceptance inventories describe proposed checks, not independently verified implementation results. Execution policies remain unapproved and evidence templates not-run.

This repository contains specifications, not hosted implementations. No submitted scripts are executed during registry ingestion.
