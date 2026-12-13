import path from 'node:path';
import { ingest, localSource } from './packages/registry-validator/index';

try {
  const directory = process.env.REGISTRY_PATH;
  if (!directory) throw new Error('REGISTRY_PATH must point to the registry checkout');
  const index = ingest(await localSource(path.resolve(directory)));
  for (const error of index.errors) console.error(JSON.stringify(error));
  console.log(JSON.stringify({ published: index.specifications.length, invalid: index.errors.length }));
  if (index.errors.length) process.exitCode = 1;
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
