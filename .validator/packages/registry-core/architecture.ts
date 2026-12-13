import { parse } from 'yaml';

export type Architecture = {
  title: string;
  description: string;
  nodes: { id: string; label: string; detail: string; column: number; row: number }[];
  edges: { from: string; to: string; label: string }[];
};

export function parseArchitecture(content: string): Architecture {
  const fail = (): never => {
    throw new Error('Invalid architecture diagram');
  };
  if (Buffer.byteLength(content) > 32 * 1024) fail();
  let doc;
  try {
    doc = parse(content, { maxAliasCount: 0 });
  } catch {
    return fail();
  }
  const object = (value: unknown, keys: string[]) =>
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    Object.keys(value).every((key) => keys.includes(key));
  const text = (value: unknown, max: number) =>
    typeof value === 'string' && value.trim().length > 0 && value.length <= max;
  if (
    !object(doc, ['title', 'description', 'nodes', 'edges']) ||
    !text(doc.title, 120) ||
    !text(doc.description, 500) ||
    !Array.isArray(doc.nodes) ||
    doc.nodes.length < 1 ||
    doc.nodes.length > 12 ||
    !Array.isArray(doc.edges) ||
    doc.edges.length > 24
  )
    return fail();
  const ids = new Set<string>(),
    positions = new Set<string>();
  for (const node of doc.nodes) {
    if (
      !object(node, ['id', 'label', 'detail', 'column', 'row']) ||
      typeof node.id !== 'string' ||
      !/^[a-z][a-z0-9-]{0,39}$/.test(node.id) ||
      ids.has(node.id) ||
      !text(node.label, 28) ||
      !text(node.detail, 36) ||
      !Number.isInteger(node.column) ||
      node.column < 0 ||
      node.column > 2 ||
      !Number.isInteger(node.row) ||
      node.row < 0 ||
      node.row > 5 ||
      positions.has(`${node.column}:${node.row}`)
    )
      return fail();
    ids.add(node.id);
    positions.add(`${node.column}:${node.row}`);
  }
  const edges = new Set<string>();
  for (const edge of doc.edges) {
    const key = `${edge?.from}:${edge?.to}`;
    if (
      !object(edge, ['from', 'to', 'label']) ||
      !ids.has(edge.from) ||
      !ids.has(edge.to) ||
      edge.from === edge.to ||
      !text(edge.label, 28) ||
      edges.has(key)
    )
      return fail();
    edges.add(key);
  }
  return doc as Architecture;
}
