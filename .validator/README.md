# Standalone registry validator

Copied from gonzalez/openintent at commit 17bda70a33ca5423b987ea817696ac576e7cf4d9, under Apache-2.0.
Contains only registry validation, schemas, core types, and the source adapter, not website code.

Update these files through a maintainer-reviewed pull request. CI uses the validator from the trusted base commit, never from a contributor's proposed changes. Validator changes take effect for submissions after merging.

```sh
cd .validator
npm ci
REGISTRY_PATH=.. npm run validate
npm run typecheck
```
