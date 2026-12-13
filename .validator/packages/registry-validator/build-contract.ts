import Ajv from 'ajv';
import { parse } from 'yaml';
import { safePath, type Artifact, type Manifest } from '../registry-core/index';
import schema from '../schema/build-contract.schema.json';

const ajv = new Ajv({ allErrors: true, strict: false });
type BuildContract = {
  implementation: { brief: string; policyTemplate: string; evidenceTemplate: string };
  security: { threatModel: string; controls: string; requirementIds: string[] };
  observability: { documentation: string; metrics: { name: string }[] };
};
const validate = ajv.compile<BuildContract>(schema);
export const baselineRequirementIds = [
  'IMP-001',
  'IMP-002',
  'IMP-003',
  'SEC-001',
  'SEC-002',
  'SEC-003',
  'OTEL-001',
  'OTEL-002',
  'OTEL-003',
  'OTEL-004',
];

export function validateBuildContract(
  manifest: Manifest,
  artifacts: Artifact[],
  requirements: { id: string; priority: string }[],
  tests: { id: string; requirements: string[] }[],
) {
  const path = manifest.spec.artifacts.buildContract;
  if (!path) return;
  const read = (ref: string) => {
    safePath(ref);
    const artifact = artifacts.find((item) => item.path === ref);
    if (!artifact || ref.endsWith('/')) throw new Error(`Missing build contract document: ${ref}`);
    return artifact.content;
  };
  const yaml = (ref: string) => parse(read(ref), { maxAliasCount: 0 });
  const doc = yaml(path);
  if (!validate(doc)) throw new Error(`Invalid build contract: ${ajv.errorsText(validate.errors)}`);
  const { implementation, security, observability } = doc;
  for (const ref of [
    implementation.brief,
    implementation.policyTemplate,
    implementation.evidenceTemplate,
    security.threatModel,
    security.controls,
    observability.documentation,
  ])
    read(ref);
  for (const id of baselineRequirementIds) {
    if (
      !requirements.some((requirement) => requirement.id === id && requirement.priority === 'must')
    )
      throw new Error(`Missing must-priority baseline requirement: ${id}`);
  }
  for (const requirement of requirements.filter((item) => item.priority === 'must')) {
    if (!tests.some((test) => test.requirements.includes(requirement.id)))
      throw new Error(`Missing acceptance coverage: ${requirement.id}`);
  }
  const policy = yaml(implementation.policyTemplate);
  if (
    policy?.kind !== 'ExecutionPolicyTemplate' ||
    policy.approvalStatus !== 'unapproved' ||
    policy.authority !== 'none' ||
    ['allowedPaths', 'allowedCommands', 'allowedNetworkDestinations', 'credentialReferences'].some(
      (key) => !Array.isArray(policy[key]) || policy[key].length !== 0,
    )
  )
    throw new Error('Package execution policy must be an unapproved, zero-permission template');
  const brief = yaml(implementation.brief);
  if (brief?.kind !== 'ImplementationBrief' || brief.status !== 'needs-user-input')
    throw new Error('Implementation brief must be an unfilled template');
  const evidence = yaml(implementation.evidenceTemplate);
  if (
    evidence?.kind !== 'ImplementationEvidence' ||
    evidence.status !== 'not-run' ||
    !Array.isArray(evidence.results) ||
    evidence.results.length !== 0
  )
    throw new Error('Evidence template must be not-run with no fabricated results');
  const controls = yaml(security.controls);
  if (controls?.kind !== 'SecurityControls' || !Array.isArray(controls.controls))
    throw new Error('Invalid security controls');
  const controlIds = new Set<string>();
  for (const control of controls.controls) {
    if (
      typeof control?.id !== 'string' ||
      !control.id ||
      controlIds.has(control.id) ||
      !security.requirementIds.includes(control.requirement) ||
      typeof control.owner !== 'string' ||
      !control.owner.trim() ||
      !Array.isArray(control.checks) ||
      !control.checks.length ||
      control.checks.some((check: unknown) => typeof check !== 'string' || !check.trim()) ||
      !Array.isArray(control.tests) ||
      !control.tests.length ||
      control.tests.some(
        (id: string) =>
          !tests.some((test) => test.id === id && test.requirements.includes(control.requirement)),
      )
    )
      throw new Error('Invalid security control or test mapping');
    controlIds.add(control.id);
  }
  for (const id of security.requirementIds) {
    if (!controls.controls.some((control: { requirement: string }) => control.requirement === id))
      throw new Error(`Missing security control: ${id}`);
  }
  const metricNames = observability.metrics.map((metric: { name: string }) => metric.name);
  if (new Set(metricNames).size !== metricNames.length)
    throw new Error('Duplicate observability metric name');
}
