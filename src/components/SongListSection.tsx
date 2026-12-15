import { useMemo, type ReactNode } from 'react';
import { ASSET_URLS } from '../assetsMap';
import type { SongData, SongItem } from '../types';
import { copyText, filterSongs, groupSongsByCategory } from '../utils/helpers';

interface SongListSectionProps {
  songData: SongData;
  activeCategory: string;
  onChangeCategory: (cat: string) => void;
  starOnly: boolean;
  onToggleStarOnly: () => void;
  searchQuery: string;
  onChangeSearch: (q: string) => void;
  randomSong: SongItem | null;
  onPickRandom: () => void;
  onOpenExport: () => void;
  onToast: (msg: string) => void;
  isEditing?: boolean;
  onEditSongClick?: (song: SongItem) => void;
  adminActionsSlot?: ReactNode;
  adminToolbarSlot?: ReactNode;
  renderSongItemActions?: (song: SongItem) => ReactNode;
}

function renderHighlighted(text: string, query: string): ReactNode {
  const q = query.trim();
  if (!q) return text;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'ig'));
  return parts.map((part, i) =>
    part.toLowerCase() === q.toLowerCase() ? <mark key={i}>{part}</mark> : part
  );
}

export function SongListSection({
  songData,
  activeCategory,
  onChangeCategory,
  starOnly,
  onToggleStarOnly,
  searchQuery,
  onChangeSearch,
  randomSong,
  onPickRandom,
  onOpenExport,
  onToast,
  isEditing = false,
  onEditSongClick,
  adminActionsSlot,
  adminToolbarSlot,
  renderSongItemActions,
}: SongListSectionProps) {
  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    songData.categories.forEach((c) => {
      map[c] = 0;
    });
    songData.songs.forEach((s) => {
      map[s.category] = (map[s.category] || 0) + 1;
    });
    return map;
  }, [songData]);

  const filtered = useMemo(
    () => filterSongs(songData, activeCategory, starOnly, searchQuery),
    [songData, activeCategory, starOnly, searchQuery]
  );

  const groups = useMemo(
    () => groupSongsByCategory(filtered, songData.categories),
    [filtered, songData.categories]
  );

  const handleSongClick = async (song: SongItem) => {
    if (isEditing && onEditSongClick) {
      onEditSongClick(song);
      return;
    }
    const ok = await copyText(`点歌 ${song.title}`);
    onToast(
      ok
        ? `已复制「点歌 ${song.title}」～快去直播间发弹幕吧 🐾`
        : `复制失败，请手动点歌：${song.title}`
    );
  };

  const handleCopyRandom = async () => {
    if (!randomSong) return;
    const ok = await copyText(`点歌 ${randomSong.title}`);
    onToast(ok ? `已复制「点歌 ${randomSong.title}」🐾` : `请手动点歌：${randomSong.title}`);
  };

  const isFiltered = Boolean(searchQuery.trim()) || activeCategory !== 'ALL' || starOnly;

  return (
    <section id="songlist">
      <div className="section-head">
        <div className="section-title-group">
          <span className="section-kicker">
            VTUBER SONG LIST · {__IS_PRIVATE__ ? '实时检索 & 编辑' : '实时检索 & 一键点歌'}
          </span>
          <h2 className="section-title">
            <span className="title-bar rose" />
            里莎织 · 歌单
            <span className="week-range-pill" style={{ fontSize: 13 }}>
              共 {songData.songs.length} 首
            </span>
          </h2>
        </div>
        <div className="section-actions">
          <button type="button" className="btn btn-mint" onClick={onPickRandom}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="16 3 21 3 21 8" />
              <line x1="4" y1="20" x2="21" y2="3" />
              <polyline points="21 16 21 21 16 21" />
              <line x1="15" y1="15" x2="21" y2="21" />
              <line x1="4" y1="4" x2="9" y2="9" />
            </svg>
            随机抽一首
          </button>
          {adminActionsSlot}
          <button type="button" className="btn btn-rose" onClick={onOpenExport}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            导出歌单图
          </button>
        </div>
      </div>

      <div className="song-controls-card">
        <div className="song-search-row">
          <div className="search-box">
            <svg
              className="search-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              className="search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => onChangeSearch(e.target.value)}
              placeholder="搜索歌名、歌手/备注、语种分类…（例如：蔷薇、love、犬夜叉）"
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear"
                title="清空搜索"
                onClick={() => onChangeSearch('')}
              >
                ×
              </button>
            )}
          </div>
          <button
            type="button"
            className={`btn btn-soft btn-sm${starOnly ? ' active-toggle' : ''}`}
            onClick={onToggleStarOnly}
          >
            ★ 仅看拿手曲
          </button>
        </div>

        <div className="category-pills">
          <button
            type="button"
            className={`cat-pill${activeCategory === 'ALL' ? ' active' : ''}`}
            onClick={() => onChangeCategory('ALL')}
          >
            全部 <span className="cat-count">{songData.songs.length}</span>
          </button>
          {songData.categories.map((cat, idx) => (
            <button
              key={cat}
              type="button"
              className={`cat-pill${idx % 2 === 0 ? ' mint-pill' : ''}${
                activeCategory === cat ? ' active' : ''
              }`}
              onClick={() => onChangeCategory(cat)}
            >
              {cat} <span className="cat-count">{categoryCounts[cat] || 0}</span>
            </button>
          ))}
        </div>

        {randomSong && (
          <div className="random-banner">
            <div className="random-song-info">
              <span className="tag-pill tag-special">今日盲盒点歌</span>
              <span className="random-song-title">
                {randomSong.title}
                {randomSong.note ? `（${randomSong.note}）` : ''}
              </span>
              <span className="tag-pill tag-mint">{randomSong.category}</span>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn btn-rose btn-sm" onClick={handleCopyRandom}>
                复制点歌弹幕
              </button>
              <button type="button" className="btn btn-soft btn-sm" onClick={onPickRandom}>
                再抽一首
              </button>
            </div>
          </div>
        )}

        {adminToolbarSlot}
      </div>

      <div className="song-sheet">
        <div className="song-sheet-hint">
          <span>
            {isFiltered
              ? `筛选命中 ${filtered.length} 首（总歌单 ${songData.songs.length} 首）· 点击歌名复制点歌弹幕`
              : `全部 ${songData.songs.length} 首 · 点击任意歌名即可复制「点歌 歌名」弹幕`}
          </span>
          <span style={{ color: 'var(--rose)' }}>
            {isEditing
              ? '✎ 编辑模式已开启：可新增、修改、标星或删除歌曲，改完记得点击右上角发布'
              : '🐾 点歌小贴士：支持实时模糊搜索'}
          </span>
        </div>

        {groups.length === 0 ? (
          <div className="empty-state">
            <img src={ASSET_URLS.badge} alt="里莎织" />
            <div
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: 'var(--ink)',
                marginBottom: 6,
              }}
            >
              没有找到符合条件的歌曲呢……
            </div>
            <div style={{ fontSize: 13 }}>换个关键词试试吧 🐾</div>
          </div>
        ) : (
          groups.map((g, gIdx) => (
            <div key={g.category} className="song-category-block">
              <div className="song-cat-header">
                <div className="song-cat-title">
                  <span className={`song-cat-bar${gIdx % 2 === 1 ? ' rose-alt' : ''}`} />
                  <span>{g.category}</span>
                </div>
                <span className="song-cat-count">
                  {String(g.items.length).padStart(3, '0')} 首
                </span>
              </div>

              <div className="song-grid">
                {g.items.map((song, sIdx) => (
                  <div
                    key={song.id}
                    className="song-item"
                    onClick={() => handleSongClick(song)}
                  >
                    <div className="song-item-main">
                      <span className="song-idx">{String(sIdx + 1).padStart(2, '0')}</span>
                      <div className="song-name-wrap">
                        <span className="song-name">
                          {renderHighlighted(song.title, searchQuery)}
                        </span>
                        {song.star && (
                          <span className="song-star-mark" title="拿手曲">
                            ★
                          </span>
                        )}
                        {song.note && (
                          <span className="song-note">
                            {renderHighlighted(song.note, searchQuery)}
                          </span>
                        )}
                      </div>
                    </div>
                    {isEditing && renderSongItemActions && (
                      <div
                        className="song-item-actions"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {renderSongItemActions(song)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
