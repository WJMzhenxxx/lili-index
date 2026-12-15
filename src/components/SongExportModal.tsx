import { useEffect, useMemo, useRef, useState } from 'react';
import { getCachedImages, preloadAssets } from '../assetsMap';
import type { SongData, SongItem } from '../types';
import { downloadCanvasPng, groupSongsByCategory } from '../utils/helpers';
import { renderSonglistPosterCanvases } from '../utils/posterRenderer';

interface SongExportModalProps {
  open: boolean;
  songData: SongData;
  filteredSongs: SongItem[];
  onClose: () => void;
  onToast: (msg: string) => void;
}

export function SongExportModal({
  open,
  songData,
  filteredSongs,
  onClose,
  onToast,
}: SongExportModalProps) {
  const [scope, setScope] = useState('all');
  const [paging, setPaging] = useState<'paged' | 'single'>('paged');
  const [cols, setCols] = useState<2 | 3>(3);
  const [showAvatar, setShowAvatar] = useState(true);
  const [pageIdx, setPageIdx] = useState(0);
  const [previews, setPreviews] = useState<{ url: string; w: number; h: number }[]>([]);
  const canvasesRef = useRef<HTMLCanvasElement[]>([]);

  const groups = useMemo(() => {
    let list: SongItem[];
    if (scope === 'all') {
      list = songData.songs;
    } else if (scope === 'current') {
      list = filteredSongs;
    } else if (scope.startsWith('cat:')) {
      const cat = scope.slice(4);
      list = songData.songs.filter((s) => s.category === cat);
    } else {
      list = songData.songs;
    }
    return groupSongsByCategory(list, songData.categories);
  }, [scope, songData, filteredSongs]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const render = async () => {
      const imgs = Object.keys(getCachedImages()).length
        ? getCachedImages()
        : await preloadAssets();
      if (cancelled) return;
      const canvases = renderSonglistPosterCanvases(groups, imgs, {
        paging,
        cols,
        showAvatar,
      });
      canvasesRef.current = canvases;
      setPreviews(
        canvases.map((c) => ({
          url: c.toDataURL('image/png'),
          w: c.width,
          h: c.height,
        }))
      );
      setPageIdx((prev) => Math.min(prev, Math.max(0, canvases.length - 1)));
    };
    void render();
    return () => {
      cancelled = true;
    };
  }, [open, groups, paging, cols, showAvatar]);

  if (!open) return null;

  const active = previews[pageIdx];

  const handleDownloadCurrent = () => {
    const c = canvasesRef.current[pageIdx];
    if (!c) return;
    const suffix =
      canvasesRef.current.length > 1
        ? `_PART${String(pageIdx + 1).padStart(2, '0')}`
        : '';
    downloadCanvasPng(c, `里莎织_歌单${suffix}.png`);
    onToast('高清歌单图已开始下载 🐾');
  };

  const handleDownloadAll = () => {
    canvasesRef.current.forEach((c, idx) => {
      setTimeout(() => {
        downloadCanvasPng(c, `里莎织_歌单_PART${String(idx + 1).padStart(2, '0')}.png`);
      }, idx * 350);
    });
    onToast(`正在依次下载全部 ${canvasesRef.current.length} 张高清歌单图 ✨`);
  };

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal modal-wide">
        <div className="modal-header">
          <div className="modal-title">导出高清歌单图</div>
          <button type="button" className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="modal-body">
          <div className="export-controls">
            <div className="export-control-item">
              <span>导出范围：</span>
              <select value={scope} onChange={(e) => setScope(e.target.value)}>
                <option value="all">全部歌单（{songData.songs.length} 首）</option>
                <option value="current">当前筛选/搜索结果（{filteredSongs.length} 首）</option>
                {songData.categories.map((c) => {
                  const cnt = songData.songs.filter((s) => s.category === c).length;
                  return (
                    <option key={c} value={`cat:${c}`}>
                      仅分类：{c}（{cnt} 首）
                    </option>
                  );
                })}
              </select>
            </div>
            <div className="export-control-item">
              <span>分页模式：</span>
              <select
                value={paging}
                onChange={(e) => setPaging(e.target.value as 'paged' | 'single')}
              >
                <option value="paged">自动分页（PART 01 / 02… 原版风格）</option>
                <option value="single">合并单张长图</option>
              </select>
            </div>
            <div className="export-control-item">
              <span>排版列数：</span>
              <select
                value={cols}
                onChange={(e) => setCols(Number(e.target.value) as 2 | 3)}
              >
                <option value={3}>3列（经典原版）</option>
                <option value={2}>2列（大字护眼）</option>
              </select>
            </div>
            <div className="export-control-item">
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={showAvatar}
                  onChange={(e) => setShowAvatar(e.target.checked)}
                />
                显示Q版头像徽章
              </label>
            </div>
          </div>

          {previews.length > 1 && (
            <div className="export-page-tabs">
              {previews.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`cat-pill${idx === pageIdx ? ' active' : ''}`}
                  onClick={() => setPageIdx(idx)}
                >
                  PART {String(idx + 1).padStart(2, '0')}
                </button>
              ))}
            </div>
          )}

          <div className="preview-stage tall-mode">
            {active && <img src={active.url} alt="歌单图预览" />}
          </div>
        </div>
        <div className="modal-footer">
          <span style={{ marginRight: 'auto', fontSize: 12.5, color: 'var(--ink-muted)' }}>
            {active
              ? `当前预览：第 ${pageIdx + 1} / ${previews.length} 页（${active.w} × ${active.h} px）`
              : ''}
          </span>
          <button type="button" className="btn btn-soft" onClick={onClose}>
            关闭
          </button>
          {previews.length > 1 && (
            <button type="button" className="btn btn-mint" onClick={handleDownloadAll}>
              下载全部页面
            </button>
          )}
          <button type="button" className="btn btn-rose" onClick={handleDownloadCurrent}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            下载当前页 PNG
          </button>
        </div>
      </div>
    </div>
  );
}
