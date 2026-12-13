import { readFile, readdir, lstat } from 'node:fs/promises';
import path from 'node:path';
import { parse } from 'yaml';
import Ajv from 'ajv';
import semver from 'semver';
import {
  hash,
  safePath,
  newest,
  type Registry,
  type Release,
  type Manifest,
} from '../registry-core/index';
import type { Source } from '../github-adapter/index';
import specificationSchema from '../schema/specification.schema.json';
import registrySchema from '../schema/registry.schema.json';
import profileSchema from '../schema/profile.schema.json';
import { parseArchitecture } from '../registry-core/architecture';
import { validateBuildContract } from './build-contract';
const ajv = new Ajv({ allErrors: true, strict: false });
const validate = ajv.compile(specificationSchema),
  validateRegistry = ajv.compile(registrySchema),
  validateProfile = ajv.compile(profileSchema);
export async function localSource(directory: string): Promise<Source> {
  const files = new Map<string, string>();
  let total = 0;
  async function walk(relative: string) {
    for (const entry of await readdir(path.join(directory, relative), { withFileTypes: true })) {
      const p = relative ? `${relative}/${entry.name}` : entry.name;
      safePath(p);
      const stat = await lstat(path.join(directory, p));
      if (stat.isSymbolicLink()) throw new Error(`Symlink prohibited: ${p}`);
      if (entry.isDirectory()) {
        if (!p.startsWith('.')) await walk(p);
      } else {
        if (stat.size > 512 * 1024) throw new Error(`Artifact too large: ${p}`);
        total += stat.size;
        if (total > 20 * 1024 * 1024 || files.size >= 2000)
          throw new Error('Registry resource limit exceeded');
        files.set(p, await readFile(path.join(directory, p), 'utf8'));
      }
    }
  }
  await walk('');
  const digest = hash(
    [...files]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([p, c]) => p + '\0' + c)
      .join('\0'),
  );
  return {
    mode: 'local',
    commit: `local-sha256:${digest}`,
    url: null,
    files,
    updatedAt: new Date().toISOString(),
  };
}
export function ingest(source: Source, previous?: Registry): Registry {
  const parsedConfig = parse(source.files.get('registry.yaml') || '');
  if (!validateRegistry(parsedConfig))
    throw new Error(`Invalid registry.yaml: ${ajv.errorsText(validateRegistry.errors)}`);
  const config = parsedConfig as { categories: Registry['categories'] };
  if (new Set(config.categories.map((c: { id: string }) => c.id)).size !== config.categories.length)
    throw new Error('Duplicate category identifier');
  const errors: Registry['errors'] = [],
    current: Release[] = [],
    seen = new Set<string>(),
    duplicates = new Set<string>();
  const candidates = [...source.files.keys()]
    .filter((p) => /^specifications\/[^/]+\/[^/]+\/manifest.yaml$/.test(p))
    .sort();
  for (const manifestPath of candidates) {
    try {
      const m = parse(source.files.get(manifestPath)!);
      if (!validate(m)) throw new Error(ajv.errorsText(validate.errors));
      const manifest = m as Manifest,
        meta = manifest.metadata,
        id = `${meta.namespace}/${meta.name}`,
        base = manifestPath.slice(0, -'manifest.yaml'.length);
      if (seen.has(id)) {
        duplicates.add(id);
        throw new Error(`Duplicate identifier: ${id}`);
      }
      seen.add(id);
      if (!semver.valid(meta.version) || !semver.valid(manifest.spec.formatVersion))
        throw new Error('Invalid semantic version');
      if (!config.categories.some((c: { id: string }) => c.id === meta.category))
        throw new Error(`Unknown category: ${meta.category}`);
      if (base !== `specifications/${meta.namespace}/${meta.name}/`)
        throw new Error('Namespace/name must match package directory');
      if (
        manifest.spec.artifacts.requirements !== 'requirements.yaml' ||
        manifest.spec.artifacts.specification !== 'SPEC.md'
      )
        throw new Error('Required artifact mappings must use requirements.yaml and SPEC.md');
      if (new Set(manifest.spec.profiles.map((p) => p.name)).size !== manifest.spec.profiles.length)
        throw new Error('Duplicate profile name');
      if (manifest.spec.verification.required && !manifest.spec.verification.conformanceSuite)
        throw new Error('Required verification must declare a conformanceSuite');
      const packageFiles = [...source.files].filter(([p]) => p.startsWith(base));
      const refs = [
        'README.md',
        'SPEC.md',
        'requirements.yaml',
        ...Object.values(manifest.spec.artifacts),
        ...manifest.spec.profiles.map((p) => p.path),
        ...(manifest.spec.verification.conformanceSuite
          ? [manifest.spec.verification.conformanceSuite]
          : []),
      ];
      for (const ref of refs) {
        safePath(ref);
        if (
          ref.endsWith('/')
            ? !packageFiles.some(([p]) => p.startsWith(base + ref))
            : !source.files.has(base + ref)
        )
          throw new Error(`Missing artifact: ${ref}`);
      }
      const artifacts = packageFiles.map(([p, content]) => {
        const relative = safePath(p.slice(base.length));
        if (
          /\.(md|html)$/i.test(p) &&
          /<\s*(script|iframe|object|embed|style)\b|\bon\w+\s*=|javascript\s*:/i.test(content)
        )
          throw new Error(`Unsafe Markdown/HTML: ${relative}`);
        return {
          path: relative,
          content,
          sha256: hash(content),
          bytes: Buffer.byteLength(content),
        };
      });
      const diagramPath = manifest.spec.artifacts.architectureDiagram;
      if (diagramPath) parseArchitecture(source.files.get(base + diagramPath)!);
      for (const profile of manifest.spec.profiles) {
        const doc = parse(source.files.get(base + profile.path)!);
        if (!validateProfile(doc) || doc.name !== profile.name)
          throw new Error(
            `Invalid profile ${profile.path}: name must match and ${ajv.errorsText(validateProfile.errors)}`,
          );
      }
      const requirements = parse(source.files.get(base + 'requirements.yaml')!);
      if (
        !requirements ||
        !Array.isArray(requirements.requirements) ||
        !requirements.requirements.length
      )
        throw new Error('requirements.yaml must contain non-empty requirements');
      const ids = new Set<string>();
      for (const req of requirements.requirements) {
        if (
          !req ||
          typeof req.id !== 'string' ||
          !req.id ||
          ids.has(req.id) ||
          typeof req.title !== 'string' ||
          !req.title ||
          typeof req.description !== 'string' ||
          !req.description ||
          !['must', 'should', 'could'].includes(req.priority) ||
          !Array.isArray(req.acceptanceCriteria) ||
          !req.acceptanceCriteria.length ||
          req.acceptanceCriteria.some((c: unknown) => typeof c !== 'string' || !c.trim())
        )
          throw new Error('Invalid or duplicate requirement');
        ids.add(req.id);
      }
      const testIds = new Set<string>();
      const acceptanceTests: { id: string; requirements: string[] }[] = [];
      for (const artifact of artifacts.filter(
        (a) => a.path.startsWith('acceptance-tests/') && /\.ya?ml$/.test(a.path),
      )) {
        const test = parse(artifact.content);
        if (!test || !Array.isArray(test.tests))
          throw new Error(`Invalid test inventory ${artifact.path}`);
        for (const t of test.tests) {
          if (
            !t ||
            typeof t.id !== 'string' ||
            !t.id ||
            testIds.has(t.id) ||
            typeof t.description !== 'string' ||
            !t.description ||
            typeof t.category !== 'string' ||
            !t.category ||
            !Array.isArray(t.requirements) ||
            !t.requirements.length ||
            t.requirements.some((id: string) => !ids.has(id))
          )
            throw new Error(`Invalid requirement-to-test reference in ${artifact.path}`);
          testIds.add(t.id);
          acceptanceTests.push(t);
        }
      }
      validateBuildContract(manifest, artifacts, requirements.requirements, acceptanceTests);
      const old = previous?.releases.find((r) => r.id === id && r.version === meta.version);
      const contentHash = hash(JSON.stringify(artifacts));
      if (old && hash(JSON.stringify(old.artifacts)) !== contentHash)
        throw new Error(`Published version ${meta.version} is immutable; increment version`);
      const release: Release = old || {
        manifest,
        id,
        reference: `openintent://${id}@${meta.version}`,
        version: meta.version,
        commit: source.commit,
        path: base.slice(0, -1),
        updatedAt: source.updatedAt,
        releasedAt: source.updatedAt,
        sourceUrl: source.url ? `${source.url}/tree/${source.commit}/${base.slice(0, -1)}` : null,
        manifestUrl: source.url
          ? `https://raw.githubusercontent.com/${source.owner}/${source.repo}/${source.commit}/${manifestPath}`
          : null,
        artifacts,
        schemaValid: true,
        conformanceAvailable:
          !!manifest.spec.verification.conformanceSuite &&
          artifacts.some((a) => a.path.startsWith(manifest.spec.verification.conformanceSuite!)),
        independentlyVerified: false,
      };
      current.push(release);
    } catch (e) {
      errors.push({ path: manifestPath, message: e instanceof Error ? e.message : String(e) });
    }
  }
  // Dependency failures propagate to dependents; no partially resolved graph is published.
  const graph = new Map(
    current.map((r) => [r.id, r.manifest.spec.dependencies?.map((d) => d.id) || []]),
  );
  const cyclic = new Set<string>(),
    visited = new Set<string>();
  const visit = (id: string, trail: string[]) => {
    if (trail.includes(id)) {
      trail.slice(trail.indexOf(id)).forEach((t) => cyclic.add(t));
      return;
    }
    if (visited.has(id)) return;
    for (const next of graph.get(id) || []) visit(next, [...trail, id]);
    visited.add(id);
  };
  for (const r of current) visit(r.id, []);
  let active = current.filter((r) => {
    if (cyclic.has(r.id) || duplicates.has(r.id)) {
      errors.push({
        path: r.path,
        message: cyclic.has(r.id)
          ? 'Cyclic specification dependency'
          : 'Duplicate specification identifier',
      });
      return false;
    }
    return true;
  });
  let changed = true;
  while (changed) {
    changed = false;
    active = active.filter((r) => {
      const bad = r.manifest.spec.dependencies?.find(
        (d) =>
          !semver.validRange(d.version) ||
          !active.some((t) => t.id === d.id && semver.satisfies(t.version, d.version)),
      );
      if (bad) {
        errors.push({ path: r.path, message: `Unresolved dependency ${bad.id}@${bad.version}` });
        changed = true;
        return false;
      }
      return true;
    });
  }
  const releases = [...(previous?.releases || [])];
  for (const r of active)
    if (!releases.some((v) => v.id === r.id && v.version === r.version)) releases.push(r);
  return {
    schemaVersion: '1.0.0',
    generatedAt: new Date().toISOString(),
    source: {
      mode: source.mode,
      owner: source.owner,
      repo: source.repo,
      branch: source.branch,
      commit: source.commit,
      url: source.url,
    },
    categories: config.categories,
    specifications: active
      .map((r) => newest(active.filter((t) => t.id === r.id))!)
      .filter((r, i, a) => a.indexOf(r) === i),
    releases,
    errors,
  };
}
