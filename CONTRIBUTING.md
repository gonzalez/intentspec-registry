# Submit a FactorySpec

1. Fork this repository.
2. Copy a package into `specifications/{namespace}/{name}` and replace its content with your specification. Directory and manifest namespace/name must agree. Register new categories in `registry.yaml`.
3. Use substantive, measurable requirements and acceptance criteria. Supply all declared artifacts, including build contracts and security/observability artifacts where declared.
4. Validate locally:

   ```sh
   cd .validator
   npm ci --ignore-scripts
   REGISTRY_PATH=.. npm run validate
   ```

5. Open a pull request. Automated validation and review by @gonzalez are required before merging. Passing checks does not publish a submission.
6. After merge, the OpenIntent website synchronizes hourly once hosting is configured.

Start new packages as experimental. Do not claim independent verification from the mere presence of acceptance procedures. Never include credentials, personal data, active HTML, symlinks, traversal paths, or executable ingestion hooks. Artifacts are text-only and limited to 512 KiB per file.

Every change to a published package needs a new semantic version. Previous versions remain immutable in the website's publication archive.

Contributions are Apache-2.0 unless a supported alternative license is explicitly declared and approved. Only publish content you have the right to redistribute.

CI reads proposed specifications as data using the validator from the trusted base commit. It does not run submitted scripts or provide repository-write credentials to pull requests. Changes to validation and workflow files also require maintainer review.
