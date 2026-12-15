import type { GiftsData, ScheduleData, SongData } from '../types';

export interface GitHubConfig {
  owner: string;
  repo: string;
  branch: string;
  token: string;
}

export interface RemoteSyncResult {
  schedule: ScheduleData;
  songs: SongData;
  gifts: GiftsData | null;
  commitSha: string;
}

export interface AtomicPushResult {
  commitSha: string;
  commitUrl: string;
  actionsUrl: string;
  filesUpdated: string[];
}

const API_BASE = 'https://api.github.com';

function buildHeaders(token?: string): HeadersInit {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (token && token.trim()) {
    headers.Authorization = `Bearer ${token.trim()}`;
  }
  return headers;
}

async function ghFetch<T>(url: string, init: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    let detail = '';
    try {
      const errJson = (await res.json()) as { message?: string };
      detail = errJson.message || '';
    } catch {
      detail = res.statusText;
    }
    if (res.status === 401) {
      throw new Error(`Token 无效或已过期（401）：${detail}`);
    }
    if (res.status === 403) {
      throw new Error(`权限不足（403），请确认 Fine-grained PAT 已勾选该仓库 Contents: Read and write 权限：${detail}`);
    }
    if (res.status === 404) {
      throw new Error(`未找到目标仓库、分支或数据文件（404）：${detail}`);
    }
    throw new Error(`GitHub API 请求失败（${res.status}）：${detail}`);
  }
  return (await res.json()) as T;
}

function decodeBase64Utf8(base64Str: string): string {
  const clean = base64Str.replace(/\n/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder('utf-8').decode(bytes);
}

/**
 * Pull latest data/schedule.json and data/songs.json directly from GitHub repository.
 */
export async function pullDataFromGitHub(cfg: GitHubConfig): Promise<RemoteSyncResult> {
  const owner = cfg.owner.trim();
  const repo = cfg.repo.trim();
  const branch = cfg.branch.trim() || 'master';
  if (!owner || !repo) {
    throw new Error('请先填写 GitHub 用户名（owner）和仓库名（repo）');
  }

  const headers = buildHeaders(cfg.token);
  const refData = await ghFetch<{ object: { sha: string } }>(
    `${API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/ref/heads/${encodeURIComponent(branch)}`,
    { headers, cache: 'no-store' }
  );

  const fetchJsonFile = async <T>(filePath: string): Promise<T> => {
    const fileRes = await ghFetch<{ content?: string }>(
      `${API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${filePath}?ref=${encodeURIComponent(branch)}&_t=${Date.now()}`,
      { headers, cache: 'no-store' }
    );
    if (!fileRes.content) {
      throw new Error(`远端文件 ${filePath} 内容为空`);
    }
    return JSON.parse(decodeBase64Utf8(fileRes.content)) as T;
  };

  const fetchOptionalJsonFile = async <T>(filePath: string): Promise<T | null> => {
    const res = await fetch(
      `${API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${filePath}?ref=${encodeURIComponent(branch)}&_t=${Date.now()}`,
      { headers, cache: 'no-store' }
    );
    if (res.status === 404) return null;
    if (!res.ok) return null;
    const fileRes = (await res.json()) as { content?: string };
    if (!fileRes.content) return null;
    return JSON.parse(decodeBase64Utf8(fileRes.content)) as T;
  };

  const [schedule, songs, gifts] = await Promise.all([
    fetchJsonFile<ScheduleData>('data/schedule.json'),
    fetchJsonFile<SongData>('data/songs.json'),
    fetchOptionalJsonFile<GiftsData>('data/gifts.json'),
  ]);

  if (!schedule || !Array.isArray(schedule.days) || schedule.days.length !== 7) {
    throw new Error('远端 data/schedule.json 格式无效');
  }
  if (!songs || !Array.isArray(songs.categories) || !Array.isArray(songs.songs)) {
    throw new Error('远端 data/songs.json 格式无效');
  }

  return {
    schedule,
    songs,
    gifts:
      gifts && Array.isArray(gifts.showcase) && Array.isArray(gifts.tiers) ? gifts : null,
    commitSha: refData.object.sha,
  };
}

/**
 * Atomically update changed data files in ONE single Git commit using the GitHub Git Data API.
 * This ensures GitHub Actions CI/CD triggers exactly once per publish!
 */
export async function pushDataAtomicToGitHub(
  cfg: GitHubConfig,
  files: { path: string; content: string }[],
  commitMessage: string
): Promise<AtomicPushResult> {
  const owner = cfg.owner.trim();
  const repo = cfg.repo.trim();
  const branch = cfg.branch.trim() || 'master';
  const token = cfg.token.trim();

  if (!owner || !repo) {
    throw new Error('请填写 GitHub 用户名（owner）和仓库名（repo）');
  }
  if (!token) {
    throw new Error('请填写拥有该仓库 Contents 写权限的 GitHub PAT');
  }
  if (files.length === 0) {
    throw new Error('没有需要推送的文件变更');
  }

  const base = `${API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
  const headers = {
    ...buildHeaders(token),
    'Content-Type': 'application/json',
  };

  // 1. Get latest branch head commit SHA
  const refData = await ghFetch<{ object: { sha: string } }>(
    `${base}/git/ref/heads/${encodeURIComponent(branch)}`,
    { headers, cache: 'no-store' }
  );
  const headCommitSha = refData.object.sha;

  // 2. Get base tree SHA from head commit
  const headCommit = await ghFetch<{ tree: { sha: string } }>(
    `${base}/git/commits/${headCommitSha}`,
    { headers, cache: 'no-store' }
  );
  const baseTreeSha = headCommit.tree.sha;

  // 3. Create blobs for each changed file (UTF-8 encoding supported natively by Git Data API)
  const treeItems = await Promise.all(
    files.map(async (f) => {
      const blob = await ghFetch<{ sha: string }>(`${base}/git/blobs`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ content: f.content, encoding: 'utf-8' }),
      });
      return {
        path: f.path,
        mode: '100644' as const,
        type: 'blob' as const,
        sha: blob.sha,
      };
    })
  );

  // 4. Create new tree
  const newTree = await ghFetch<{ sha: string }>(`${base}/git/trees`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      base_tree: baseTreeSha,
      tree: treeItems,
    }),
  });

  // 5. Create new commit
  const newCommit = await ghFetch<{ sha: string; html_url: string }>(`${base}/git/commits`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      message: commitMessage.trim() || 'chore: update schedule/songs from private studio',
      tree: newTree.sha,
      parents: [headCommitSha],
    }),
  });

  // 6. Fast-forward branch ref to new commit
  await ghFetch(`${base}/git/refs/heads/${encodeURIComponent(branch)}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify({
      sha: newCommit.sha,
      force: false,
    }),
  });

  return {
    commitSha: newCommit.sha,
    commitUrl: newCommit.html_url || `https://github.com/${owner}/${repo}/commit/${newCommit.sha}`,
    actionsUrl: `https://github.com/${owner}/${repo}/actions`,
    filesUpdated: files.map((f) => f.path),
  };
}
