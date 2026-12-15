import { useEffect, useState } from 'react';
import type { GiftsData, ScheduleData, SongData } from '../types';
import { downloadJson } from '../utils/helpers';
import {
  pullDataFromGitHub,
  pushDataAtomicToGitHub,
  type AtomicPushResult,
  type GitHubConfig,
} from './githubApi';

const GH_CFG_STORAGE_KEY = 'menes_private_gh_config_v1';

function loadGitHubConfig(): GitHubConfig {
  try {
    const raw = localStorage.getItem(GH_CFG_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<GitHubConfig>;
      return {
        owner: parsed.owner || '',
        repo: parsed.repo || '',
        branch: parsed.branch || 'master',
        token: parsed.token || '',
      };
    }
  } catch {
    // ignore
  }
  return { owner: '', repo: '', branch: 'master', token: '' };
}

function saveGitHubConfig(cfg: GitHubConfig): void {
  try {
    localStorage.setItem(GH_CFG_STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    // ignore
  }
}

interface GitHubPublishModalProps {
  open: boolean;
  schedule: ScheduleData;
  songData: SongData;
  gifts: GiftsData;
  baselineSchedule: ScheduleData;
  baselineSongs: SongData;
  scheduleDirty: boolean;
  songsDirty: boolean;
  giftsDirty: boolean;
  onPulledRemote: (schedule: ScheduleData, songs: SongData, gifts: GiftsData | null) => void;
  onPublishedSuccess: (schedule: ScheduleData, songs: SongData, gifts: GiftsData) => void;
  onClose: () => void;
  onToast: (msg: string) => void;
}

export function GitHubPublishModal({
  open,
  schedule,
  songData,
  gifts,
  baselineSchedule,
  baselineSongs,
  scheduleDirty,
  songsDirty,
  giftsDirty,
  onPulledRemote,
  onPublishedSuccess,
  onClose,
  onToast,
}: GitHubPublishModalProps) {
  const [cfg, setCfg] = useState<GitHubConfig>(() => loadGitHubConfig());
  const [showToken, setShowToken] = useState(false);
  const [commitMessage, setCommitMessage] = useState('');
  const [busy, setBusy] = useState<'pull' | 'push' | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [pushResult, setPushResult] = useState<AtomicPushResult | null>(null);

  const songDelta = songData.songs.length - baselineSongs.songs.length;
  const hasChanges = scheduleDirty || songsDirty || giftsDirty;

  useEffect(() => {
    if (!open) return;
    setErrorMsg('');
    setPushResult(null);
    const parts: string[] = [];
    if (scheduleDirty) parts.push(`更新周表(${schedule.range || '本周'})`);
    if (songsDirty) {
      const deltaText = songDelta > 0 ? `+${songDelta}` : songDelta < 0 ? `${songDelta}` : '调整';
      parts.push(`更新歌单(${songData.songs.length}首, ${deltaText})`);
    }
    if (giftsDirty) parts.push('更新航海回馈');
    setCommitMessage(
      parts.length > 0 ? `chore: ${parts.join(' & ')}` : 'chore: sync homepage data'
    );
  }, [open, scheduleDirty, songsDirty, giftsDirty, schedule.range, songData.songs.length, songDelta]);

  if (!open) return null;

  const updateCfg = (patch: Partial<GitHubConfig>) => {
    const next = { ...cfg, ...patch };
    setCfg(next);
    saveGitHubConfig(next);
  };

  const handlePull = async () => {
    if (
      hasChanges &&
      !confirm('本地有尚未发布的草稿修改，从 GitHub 拉取最新配置会覆盖本地草稿，确定继续吗？')
    ) {
      return;
    }
    setBusy('pull');
    setErrorMsg('');
    setPushResult(null);
    try {
      const res = await pullDataFromGitHub(cfg);
      onPulledRemote(res.schedule, res.songs, res.gifts);
      onToast(`已从 GitHub 同步最新数据（${res.commitSha.slice(0, 7)}）✨`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '拉取失败');
    } finally {
      setBusy(null);
    }
  };

  const handlePush = async () => {
    setBusy('push');
    setErrorMsg('');
    setPushResult(null);
    try {
      const files: { path: string; content: string }[] = [];
      if (scheduleDirty || !hasChanges) {
        files.push({
          path: 'data/schedule.json',
          content: JSON.stringify(schedule, null, 2) + '\n',
        });
      }
      if (songsDirty || !hasChanges) {
        files.push({
          path: 'data/songs.json',
          content: JSON.stringify(songData, null, 2) + '\n',
        });
      }
      if (giftsDirty || !hasChanges) {
        files.push({
          path: 'data/gifts.json',
          content: JSON.stringify(gifts, null, 2) + '\n',
        });
      }

      const res = await pushDataAtomicToGitHub(cfg, files, commitMessage);
      setPushResult(res);
      onPublishedSuccess(schedule, songData, gifts);
      onToast('已推送到 GitHub，Pages CI/CD 正在自动构建发布 🚀');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '发布失败');
    } finally {
      setBusy(null);
    }
  };

  const handleDownloadBothJson = () => {
    downloadJson(schedule, 'schedule.json');
    setTimeout(() => downloadJson(songData, 'songs.json'), 240);
    setTimeout(() => downloadJson(gifts, 'gifts.json'), 480);
    onToast('已下载 schedule.json、songs.json 和 gifts.json，可手动提交到仓库 data/ 目录');
  };

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <div className="modal" style={{ maxWidth: 620 }}>
        <div className="modal-header">
          <div className="modal-title">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#B47387" strokeWidth="2.2">
              <path d="M12 19V5" />
              <polyline points="5 12 12 5 19 12" />
            </svg>
            发布配置到 GitHub（触发 Pages 自动更新）
          </div>
          <button type="button" className="modal-close" disabled={!!busy} onClick={onClose}>
            ×
          </button>
        </div>

        <div className="modal-body">
          <div className="publish-callout">
            <strong>安全说明：</strong>Fine-grained PAT 仅保存在你当前浏览器的本地存储中，<strong>不会写入源码或公开站点</strong>。生成 Token 时只需勾选当前主页仓库的 <code>Contents: Read and write</code> 权限即可。
          </div>

          <div className="form-row-3">
            <div className="field-group">
              <label>GitHub 用户名 (owner)</label>
              <input
                className="input"
                type="text"
                value={cfg.owner}
                onChange={(e) => updateCfg({ owner: e.target.value })}
                placeholder="例如：menes-vtuber"
              />
            </div>
            <div className="field-group">
              <label>仓库名 (repo)</label>
              <input
                className="input"
                type="text"
                value={cfg.repo}
                onChange={(e) => updateCfg({ repo: e.target.value })}
                placeholder="例如：lili-homepage"
              />
            </div>
            <div className="field-group">
              <label>目标分支</label>
              <input
                className="input"
                type="text"
                value={cfg.branch}
                onChange={(e) => updateCfg({ branch: e.target.value })}
                placeholder="master 或 main"
              />
            </div>
          </div>

          <div className="field-group">
            <label>GitHub Fine-grained PAT（仅本机保存）</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                className="input"
                type={showToken ? 'text' : 'password'}
                value={cfg.token}
                onChange={(e) => updateCfg({ token: e.target.value })}
                placeholder="github_pat_xxxxxxxxxxxxxxxx"
              />
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => setShowToken((v) => !v)}
              >
                {showToken ? '隐藏' : '显示'}
              </button>
            </div>
          </div>

          {/* Diff Summary */}
          <div className="diff-summary-box">
            <div style={{ fontWeight: 700, color: 'var(--ink)', marginBottom: 2 }}>
              待发布配置检查
            </div>
            <div className="diff-row">
              <span>
                <code>data/schedule.json</code>（{schedule.range}）
              </span>
              <span className={`tag-pill ${scheduleDirty ? 'tag-rose' : 'tag-mint'}`}>
                {scheduleDirty ? '已修改' : '无变更'}
              </span>
            </div>
            <div className="diff-row">
              <span>
                <code>data/songs.json</code>（{baselineSongs.songs.length} → {songData.songs.length}{' '}
                首）
              </span>
              <span className={`tag-pill ${songsDirty ? 'tag-rose' : 'tag-mint'}`}>
                {songsDirty
                  ? `已修改（${songDelta > 0 ? `+${songDelta}` : songDelta} 首）`
                  : '无变更'}
              </span>
            </div>
            <div className="diff-row">
              <span>
                <code>data/gifts.json</code>（{gifts.showcase.length} 展示 / {gifts.tiers.length}{' '}
                档位）
              </span>
              <span className={`tag-pill ${giftsDirty ? 'tag-rose' : 'tag-mint'}`}>
                {giftsDirty ? '已修改' : '无变更'}
              </span>
            </div>
            {baselineSchedule.range !== schedule.range && (
              <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                周表日期变更：{baselineSchedule.range} → {schedule.range}
              </div>
            )}
          </div>

          <div className="field-group">
            <label>Commit 提交说明</label>
            <input
              className="input"
              type="text"
              value={commitMessage}
              onChange={(e) => setCommitMessage(e.target.value)}
            />
          </div>

          {errorMsg && <div className="publish-callout error">{errorMsg}</div>}

          {pushResult && (
            <div className="publish-callout success">
              <div>
                <strong>发布成功！</strong>已合并为单次原子 Commit{' '}
                <code>{pushResult.commitSha.slice(0, 7)}</code>，更新了{' '}
                {pushResult.filesUpdated.join('、')}。
              </div>
              <div style={{ marginTop: 6, display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                <a
                  href={pushResult.commitUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: '#3D6E60', fontWeight: 700 }}
                >
                  查看本次 Commit ↗
                </a>
                <a
                  href={pushResult.actionsUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: '#9A5B6F', fontWeight: 700 }}
                >
                  查看 GitHub Actions 部署进度 ↗
                </a>
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-soft btn-sm"
            style={{ marginRight: 'auto' }}
            disabled={!!busy}
            onClick={handleDownloadBothJson}
            title="不想配 Token？直接下载 JSON 手动上传到仓库 data/ 目录"
          >
            仅下载 JSON
          </button>
          <button
            type="button"
            className="btn btn-mint"
            disabled={!!busy}
            onClick={handlePull}
          >
            {busy === 'pull' ? '拉取中…' : '从 GitHub 拉取最新'}
          </button>
          <button
            type="button"
            className="btn btn-publish"
            disabled={!!busy}
            onClick={handlePush}
          >
            {busy === 'push' ? '正在推送…' : '一键推送并触发发布'}
          </button>
        </div>
      </div>
    </div>
  );
}
