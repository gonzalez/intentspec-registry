import { safePath } from '../registry-core/index';
export interface Source {
  mode: 'local' | 'github';
  commit: string;
  owner?: string;
  repo?: string;
  branch?: string;
  url: string | null;
  files: Map<string, string>;
  updatedAt: string;
  etag?: string;
}
const MAX_FILE = 512 * 1024,
  MAX_TOTAL = 20 * 1024 * 1024;
export async function githubSource(
  config: { owner: string; repo: string; branch: string; token?: string; cached?: Source },
  fetcher: typeof fetch = fetch,
): Promise<Source> {
  const { owner, repo, branch, token } = config;
  if (
    !/^[A-Za-z0-9_.-]+$/.test(owner) ||
    !/^[A-Za-z0-9_.-]+$/.test(repo) ||
    !branch ||
    branch.length > 200
  )
    throw new Error('Invalid GitHub source configuration');
  const root = `https://api.github.com/repos/${owner}/${repo}`;
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
  let etag: string | undefined;
  const cached =
    config.cached?.owner === owner &&
    config.cached?.repo === repo &&
    config.cached?.branch === branch
      ? config.cached
      : undefined;
  const get = async (url: string, accept?: string, conditional = false) => {
    const r = await fetcher(url, {
      headers: {
        ...headers,
        ...(accept ? { Accept: accept } : {}),
        ...(conditional && cached?.etag ? { 'If-None-Match': cached.etag } : {}),
      },
      redirect: 'error',
      signal: AbortSignal.timeout(30000),
    });
    if (conditional && r.status === 304 && cached) return null;
    if (conditional) etag = r.headers.get('etag') || undefined;
    if (!r.ok)
      throw new Error(
        `GitHub ${r.status}${r.status === 403 || r.status === 429 ? ' rate limited; retry after ' + (r.headers.get('x-ratelimit-reset') || r.headers.get('retry-after') || 'scheduled refresh') : ''}`,
      );
    if (Number(r.headers.get('content-length') || 0) > MAX_TOTAL)
      throw new Error('GitHub response too large');
    const reader = r.body?.getReader();
    if (!reader) throw new Error('Empty GitHub response');
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > MAX_TOTAL) {
        await reader.cancel();
        throw new Error('GitHub response too large');
      }
      chunks.push(value);
    }
    return Buffer.concat(chunks).toString('utf8');
  };
  const commitBody = await get(`${root}/commits/${encodeURIComponent(branch)}`, undefined, true);
  if (commitBody === null && cached) return cached;
  const commit = JSON.parse(commitBody!);
  if (!/^[a-f0-9]{40}$/.test(commit.sha)) throw new Error('Invalid immutable GitHub commit');
  const tree = JSON.parse((await get(`${root}/git/trees/${commit.sha}?recursive=1`))!);
  if (tree.truncated) throw new Error('GitHub tree truncated');
  const files = new Map<string, string>();
  let total = 0;
  const entries = tree.tree.filter(
    (e: { path: string; type: string }) =>
      e.path === 'registry.yaml' ||
      e.path.startsWith('specifications/') ||
      e.path.startsWith('schemas/'),
  );
  if (entries.length > 2000) throw new Error('Registry file count exceeds limit');
  for (const e of entries) {
    safePath(e.path);
    if (e.mode === '120000' || e.type === 'commit')
      throw new Error(`Symlinks and submodules prohibited: ${e.path}`);
    if (e.type !== 'blob') continue;
    if (e.size > MAX_FILE) throw new Error(`Artifact exceeds size limit: ${e.path}`);
    const body = (await get(`${root}/git/blobs/${e.sha}`, 'application/vnd.github.raw+json'))!;
    total += Buffer.byteLength(body);
    if (Buffer.byteLength(body) > MAX_FILE || total > MAX_TOTAL)
      throw new Error('Registry size limit exceeded');
    files.set(e.path, body);
  }
  return {
    mode: 'github',
    owner,
    repo,
    branch,
    commit: commit.sha,
    url: `https://github.com/${owner}/${repo}`,
    files,
    updatedAt: commit.commit.committer.date,
    etag,
  };
}
