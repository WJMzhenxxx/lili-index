import { useEffect, useMemo, useRef, useState } from 'react';
import { preloadAssets } from '../assetsMap';
import { ScheduleExportModal } from '../components/ScheduleExportModal';
import { SongExportModal } from '../components/SongExportModal';
import type {
  GiftsData,
  GiftShowcaseItem,
  GiftTierItem,
  ScheduleData,
  ScheduleDay,
  SongData,
  SongItem,
} from '../types';
import {
  downloadJson,
  filterSongs,
  formatWeekRange,
  resolveScheduleForDisplay,
} from '../utils/helpers';
import { GiftsEditPanel, GiftShowcaseModal, GiftTierModal } from './GiftsEditor';
import { GitHubPublishModal } from './GitHubPublishModal';
import { DayEditModal, ScheduleEditPanel } from './ScheduleEditor';
import {
  BatchImportModal,
  CategoryManagerModal,
  SongEditBar,
  SongEditModal,
} from './SongEditor';
import type { AdminEditionResult, UseAdminEditionParams } from './types';

const DRAFT_KEYS = {
  schedule: 'menes_private_draft_schedule_v2',
  songs: 'menes_private_draft_songs_v2',
  gifts: 'menes_private_draft_gifts_v2',
};

function loadDraft<T>(key: string, fallback: T, validate: (v: unknown) => boolean): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (validate(parsed)) return parsed as T;
    }
  } catch {
    // ignore
  }
  return structuredClone(fallback);
}

export function useAdminEdition({
  initialSchedule,
  initialSongs,
  initialGifts,
  activeCategory,
  starOnly,
  searchQuery,
  onResetCategoryFilter,
  onToast,
}: UseAdminEditionParams): AdminEditionResult {
  const [baselineSchedule, setBaselineSchedule] = useState<ScheduleData>(() =>
    structuredClone(initialSchedule)
  );
  const [baselineSongs, setBaselineSongs] = useState<SongData>(() =>
    structuredClone(initialSongs)
  );
  const [baselineGifts, setBaselineGifts] = useState<GiftsData>(() =>
    structuredClone(initialGifts)
  );

  const [schedule, setSchedule] = useState<ScheduleData>(() =>
    loadDraft(
      DRAFT_KEYS.schedule,
      initialSchedule,
      (v) =>
        Boolean(v) &&
        typeof v === 'object' &&
        Array.isArray((v as ScheduleData).days) &&
        (v as ScheduleData).days.length === 7
    )
  );

  const [songData, setSongData] = useState<SongData>(() =>
    loadDraft(
      DRAFT_KEYS.songs,
      initialSongs,
      (v) =>
        Boolean(v) &&
        typeof v === 'object' &&
        Array.isArray((v as SongData).categories) &&
        Array.isArray((v as SongData).songs)
    )
  );

  const [gifts, setGifts] = useState<GiftsData>(() =>
    loadDraft(
      DRAFT_KEYS.gifts,
      initialGifts,
      (v) =>
        Boolean(v) &&
        typeof v === 'object' &&
        Array.isArray((v as GiftsData).showcase) &&
        Array.isArray((v as GiftsData).tiers)
    )
  );

  const [isEditingSchedule, setIsEditingSchedule] = useState(false);
  const [editingDayIdx, setEditingDayIdx] = useState<number | null>(null);

  const [isEditingSongs, setIsEditingSongs] = useState(false);
  const [songModalOpen, setSongModalOpen] = useState(false);
  const [editingSong, setEditingSong] = useState<SongItem | null>(null);
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [catModalOpen, setCatModalOpen] = useState(false);

  const [isEditingGifts, setIsEditingGifts] = useState(false);
  const [showcaseModalOpen, setShowcaseModalOpen] = useState(false);
  const [editingShowcase, setEditingShowcase] = useState<GiftShowcaseItem | null>(null);
  const [tierModalOpen, setTierModalOpen] = useState(false);
  const [editingTier, setEditingTier] = useState<GiftTierItem | null>(null);

  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [scheduleExportOpen, setScheduleExportOpen] = useState(false);
  const [songExportOpen, setSongExportOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const pendingImportRef = useRef<'schedule' | 'songs' | 'gifts' | null>(null);

  useEffect(() => {
    void preloadAssets();
  }, []);

  const filteredSongs = useMemo(
    () => filterSongs(songData, activeCategory, starOnly, searchQuery),
    [songData, activeCategory, starOnly, searchQuery]
  );

  // Auto-save drafts locally
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEYS.schedule, JSON.stringify(schedule));
    } catch {
      // ignore
    }
  }, [schedule]);

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEYS.songs, JSON.stringify(songData));
    } catch {
      // ignore
    }
  }, [songData]);

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEYS.gifts, JSON.stringify(gifts));
    } catch {
      // ignore
    }
  }, [gifts]);

  const displaySchedule = useMemo(() => resolveScheduleForDisplay(schedule), [schedule]);

  const scheduleDirty = useMemo(
    () => JSON.stringify(schedule) !== JSON.stringify(baselineSchedule),
    [schedule, baselineSchedule]
  );

  const songsDirty = useMemo(
    () => JSON.stringify(songData) !== JSON.stringify(baselineSongs),
    [songData, baselineSongs]
  );

  const giftsDirty = useMemo(
    () => JSON.stringify(gifts) !== JSON.stringify(baselineGifts),
    [gifts, baselineGifts]
  );

  const hasDirty = scheduleDirty || songsDirty || giftsDirty;

  // Schedule handlers
  const handleChangeMeta = (patch: Partial<ScheduleData>) => {
    setSchedule((prev) => {
      if (patch.autoDates === false && prev.autoDates !== false) {
        const resolved = resolveScheduleForDisplay(prev);
        return { ...resolved, ...patch, autoDates: false };
      }
      return { ...prev, ...patch };
    });
  };

  const handleToggleAutoDates = (autoDates: boolean) => {
    setSchedule((prev) => {
      if (autoDates) {
        const resolved = resolveScheduleForDisplay({ ...prev, autoDates: true });
        return { ...resolved, autoDates: true };
      }
      const resolved = resolveScheduleForDisplay(prev);
      return { ...resolved, autoDates: false };
    });
    onToast(autoDates ? '已开启自动跟随本周日期 ✨' : '已切换为手动指定日期模式');
  };

  const handleSaveDay = (updated: ScheduleDay) => {
    if (editingDayIdx === null) return;
    setSchedule((prev) => {
      const resolved = resolveScheduleForDisplay(prev);
      const originalDisplayedDate = resolved.days[editingDayIdx]?.date;
      const dateManuallyChanged =
        prev.autoDates !== false && updated.date.trim() !== (originalDisplayedDate || '').trim();
      const base = dateManuallyChanged ? { ...resolved, autoDates: false } : prev;
      const days = [...base.days];
      days[editingDayIdx] = updated;
      return { ...base, days };
    });
    setEditingDayIdx(null);
    onToast(`已更新 ${updated.cn} 日程 🐾`);
  };

  const handleShiftDates = (deltaDays: number) => {
    setSchedule((prev) => {
      const base = resolveScheduleForDisplay(prev);
      const yearMatch = (base.range || '').match(/(\d{4})/);
      const baseYear = yearMatch ? parseInt(yearMatch[1], 10) : new Date().getFullYear();
      let firstNew: Date | null = null;
      let lastNew: Date | null = null;
      let prevMonth = -1;
      let currentYear = baseYear;

      const days = base.days.map((day, idx) => {
        const m = (day.date || '').match(/(\d{1,2})[./-](\d{1,2})/);
        if (!m) return day;
        const month = parseInt(m[1], 10);
        if (prevMonth !== -1 && month < prevMonth) {
          currentYear += 1;
        }
        prevMonth = month;
        const dt = new Date(currentYear, month - 1, parseInt(m[2], 10));
        dt.setDate(dt.getDate() + deltaDays);
        const mm = String(dt.getMonth() + 1).padStart(2, '0');
        const dd = String(dt.getDate()).padStart(2, '0');
        if (idx === 0) firstNew = dt;
        if (idx === 6) lastNew = dt;
        return { ...day, date: `${mm}/${dd}` };
      });

      const range =
        firstNew && lastNew ? formatWeekRange(firstNew, lastNew) : base.range;
      return { ...base, autoDates: false, range, days };
    });
    onToast('已顺延至下一周日期（已切换为手动日期）✨');
  };

  const handleResetSchedule = () => {
    if (!confirm('确定要丢弃本地周表草稿、恢复为当前仓库版本吗？')) return;
    setSchedule(structuredClone(baselineSchedule));
    onToast('已恢复仓库版周表');
  };

  // Song handlers
  const handleSaveSong = (payload: {
    id?: string;
    title: string;
    category: string;
    note: string;
    star: boolean;
  }) => {
    if (payload.id) {
      setSongData((prev) => ({
        ...prev,
        songs: prev.songs.map((s) =>
          s.id === payload.id
            ? {
                ...s,
                title: payload.title,
                category: payload.category,
                note: payload.note,
                star: payload.star,
              }
            : s
        ),
      }));
      onToast(`已更新《${payload.title}》`);
    } else {
      const newSong: SongItem = {
        id: `s_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: payload.title,
        category: payload.category,
        note: payload.note,
        star: payload.star,
      };
      setSongData((prev) => ({
        ...prev,
        songs: [...prev.songs, newSong],
      }));
      onToast(`已添加《${payload.title}》到「${payload.category}」♪`);
    }
    setSongModalOpen(false);
    setEditingSong(null);
  };

  const handleToggleSongStar = (id: string) => {
    setSongData((prev) => ({
      ...prev,
      songs: prev.songs.map((s) => (s.id === id ? { ...s, star: !s.star } : s)),
    }));
  };

  const handleDeleteSong = (song: SongItem) => {
    setSongData((prev) => ({
      ...prev,
      songs: prev.songs.filter((s) => s.id !== song.id),
    }));
    onToast(`已移除《${song.title}》`);
  };

  const handleBatchImport = (category: string, lines: string[]) => {
    const now = Date.now();
    const additions: SongItem[] = [];
    lines.forEach((line, i) => {
      const parts = line.split(/\s+[-—/]\s+/);
      const title = parts[0].trim();
      const note = parts.length > 1 ? parts.slice(1).join(' / ').trim() : '';
      if (title) {
        additions.push({
          id: `s_${now}_${i}_${Math.random().toString(36).slice(2, 5)}`,
          title,
          category,
          note,
          star: false,
        });
      }
    });
    if (additions.length === 0) return;
    setSongData((prev) => ({
      ...prev,
      songs: [...prev.songs, ...additions],
    }));
    setBatchModalOpen(false);
    onToast(`成功批量添加 ${additions.length} 首歌曲到「${category}」✨`);
  };

  const handleAddCategory = (name: string) => {
    if (songData.categories.includes(name)) {
      onToast('该分类已存在哦～');
      return;
    }
    setSongData((prev) => ({ ...prev, categories: [...prev.categories, name] }));
    onToast(`已新增分类「${name}」`);
  };

  const handleRenameCategory = (index: number, newName: string) => {
    const oldName = songData.categories[index];
    if (!newName || newName === oldName) return;
    if (songData.categories.includes(newName)) {
      onToast('分类名称重复，请换一个名称');
      return;
    }
    setSongData((prev) => {
      const categories = [...prev.categories];
      categories[index] = newName;
      const songs = prev.songs.map((s) =>
        s.category === oldName ? { ...s, category: newName } : s
      );
      return { categories, songs };
    });
    if (activeCategory === oldName) onResetCategoryFilter();
    onToast(`分类已重命名为「${newName}」`);
  };

  const handleDeleteCategory = (index: number) => {
    if (songData.categories.length <= 1) return;
    const cat = songData.categories[index];
    const count = songData.songs.filter((s) => s.category === cat).length;
    if (count > 0 && !confirm(`分类「${cat}」下还有 ${count} 首歌，删除后这些歌曲也会一并移除，确定吗？`)) {
      return;
    }
    setSongData((prev) => ({
      categories: prev.categories.filter((_, i) => i !== index),
      songs: prev.songs.filter((s) => s.category !== cat),
    }));
    if (activeCategory === cat) onResetCategoryFilter();
    onToast(`已删除分类「${cat}」`);
  };

  const handleDedupeSongs = () => {
    const seen = new Set<string>();
    const kept: SongItem[] = [];
    let removed = 0;
    songData.songs.forEach((s) => {
      const key = `${s.category}::${s.title.trim().toLowerCase()}`;
      if (seen.has(key)) {
        removed++;
      } else {
        seen.add(key);
        kept.push(s);
      }
    });
    if (removed === 0) {
      onToast('各分类下没有重复歌曲，非常整洁 🐾');
      return;
    }
    if (!confirm(`检测到同分类下有 ${removed} 首重复歌曲，是否一键清理？`)) return;
    setSongData((prev) => ({ ...prev, songs: kept }));
    onToast(`已清理 ${removed} 首重复歌曲 ✨`);
  };

  const handleResetSongs = () => {
    if (!confirm('确定要丢弃本地歌单草稿、恢复为当前仓库版本吗？')) return;
    setSongData(structuredClone(baselineSongs));
    onResetCategoryFilter();
    onToast(`已恢复仓库版歌单（${baselineSongs.songs.length} 首）🐾`);
  };

  // Gifts handlers
  const handleChangeGiftsMeta = (patch: Partial<GiftsData>) => {
    setGifts((prev) => ({ ...prev, ...patch }));
  };

  const handleSaveShowcase = (item: GiftShowcaseItem) => {
    setGifts((prev) => {
      const exists = prev.showcase.some((g) => g.id === item.id);
      return {
        ...prev,
        showcase: exists
          ? prev.showcase.map((g) => (g.id === item.id ? item : g))
          : [...prev.showcase, item],
      };
    });
    setShowcaseModalOpen(false);
    setEditingShowcase(null);
    onToast(`已保存展示礼物「${item.pill}」✨`);
  };

  const handleDeleteShowcase = (item: GiftShowcaseItem) => {
    if (gifts.showcase.length <= 1) {
      onToast('至少保留 1 个展示礼物哦～');
      return;
    }
    setGifts((prev) => ({
      ...prev,
      showcase: prev.showcase.filter((g) => g.id !== item.id),
    }));
    onToast(`已移除「${item.pill}」`);
  };

  const handleMoveShowcase = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= gifts.showcase.length) return;
    setGifts((prev) => {
      const list = [...prev.showcase];
      [list[index], list[target]] = [list[target], list[index]];
      return { ...prev, showcase: list };
    });
  };

  const handleSaveTier = (tier: GiftTierItem) => {
    setGifts((prev) => {
      const exists = prev.tiers.some((t) => t.id === tier.id);
      return {
        ...prev,
        tiers: exists
          ? prev.tiers.map((t) => (t.id === tier.id ? tier : t))
          : [...prev.tiers, tier],
      };
    });
    setTierModalOpen(false);
    setEditingTier(null);
    onToast(`已保存档位「${tier.title}」✨`);
  };

  const handleDeleteTier = (tier: GiftTierItem) => {
    if (gifts.tiers.length <= 1) {
      onToast('至少保留 1 个礼物档位哦～');
      return;
    }
    setGifts((prev) => ({
      ...prev,
      tiers: prev.tiers.filter((t) => t.id !== tier.id),
    }));
    onToast(`已移除档位「${tier.title}」`);
  };

  const handleMoveTier = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= gifts.tiers.length) return;
    setGifts((prev) => {
      const list = [...prev.tiers];
      [list[index], list[target]] = [list[target], list[index]];
      return { ...prev, tiers: list };
    });
  };

  const handleResetGifts = () => {
    if (!confirm('确定要丢弃本地航海回馈草稿、恢复为当前仓库版本吗？')) return;
    setGifts(structuredClone(baselineGifts));
    onToast('已恢复仓库版航海回馈');
  };

  // JSON Import
  const triggerJsonImport = (target: 'schedule' | 'songs' | 'gifts') => {
    pendingImportRef.current = target;
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed: unknown = JSON.parse(String(ev.target?.result || ''));
        if (pendingImportRef.current === 'schedule') {
          const s = parsed as ScheduleData;
          if (!s || !Array.isArray(s.days) || s.days.length !== 7) {
            throw new Error('周表格式无效');
          }
          setSchedule(s);
          onToast('周表 JSON 导入成功 ✨');
        } else if (pendingImportRef.current === 'songs') {
          const d = parsed as SongData;
          if (!d || !Array.isArray(d.categories) || !Array.isArray(d.songs)) {
            throw new Error('歌单格式无效');
          }
          setSongData(d);
          onResetCategoryFilter();
          onToast(`歌单 JSON 导入成功（共 ${d.songs.length} 首）✨`);
        } else if (pendingImportRef.current === 'gifts') {
          const g = parsed as GiftsData;
          if (!g || !Array.isArray(g.showcase) || !Array.isArray(g.tiers)) {
            throw new Error('航海回馈格式无效');
          }
          setGifts(g);
          onToast('航海回馈 JSON 导入成功 ✨');
        }
      } catch {
        onToast('导入失败：JSON 文件格式不正确');
      }
    };
    reader.readAsText(file, 'utf-8');
  };

  const navSlot = (
    <>
      <button
        type="button"
        className="btn btn-publish btn-sm"
        onClick={() => setPublishModalOpen(true)}
      >
        {hasDirty && <span className="dirty-dot" title="有未发布的本地修改" />}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M12 19V5" />
          <polyline points="5 12 12 5 19 12" />
        </svg>
        {hasDirty ? '发布更新' : '发布到 GitHub'}
      </button>
      <button
        type="button"
        className="btn btn-mint btn-sm hide-sm"
        onClick={() => setScheduleExportOpen(true)}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="4" width="18" height="18" rx="3" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
        导出周表图
      </button>
    </>
  );

  const scheduleActionsSlot = (
    <>
      <button
        type="button"
        className={`btn btn-soft${isEditingSchedule ? ' active-toggle' : ''}`}
        onClick={() => setIsEditingSchedule((v) => !v)}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          {isEditingSchedule ? (
            <polyline points="20 6 9 17 4 12" />
          ) : (
            <>
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
            </>
          )}
        </svg>
        {isEditingSchedule ? '完成周表编辑' : '编辑周表'}
      </button>
      <button
        type="button"
        className="btn btn-rose"
        onClick={() => setScheduleExportOpen(true)}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        导出周表图
      </button>
    </>
  );

  const schedulePanelSlot = isEditingSchedule ? (
    <ScheduleEditPanel
      schedule={displaySchedule}
      onChangeMeta={handleChangeMeta}
      onToggleAutoDates={handleToggleAutoDates}
      onShiftDates={handleShiftDates}
      onExportJson={() => {
        downloadJson(
          displaySchedule,
          `schedule_${(displaySchedule.range || 'week').replace(/[^\d.-]/g, '')}.json`
        );
        onToast('已导出周表 JSON');
      }}
      onImportJson={() => triggerJsonImport('schedule')}
      onReset={handleResetSchedule}
    />
  ) : null;

  const songActionsSlot = (
    <>
      <button
        type="button"
        className={`btn btn-soft${isEditingSongs ? ' active-toggle' : ''}`}
        onClick={() => setIsEditingSongs((v) => !v)}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          {isEditingSongs ? (
            <polyline points="20 6 9 17 4 12" />
          ) : (
            <>
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
            </>
          )}
        </svg>
        {isEditingSongs ? '完成歌单编辑' : '编辑歌单'}
      </button>
      <button
        type="button"
        className="btn btn-rose"
        onClick={() => setSongExportOpen(true)}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        导出歌单图
      </button>
    </>
  );

  const songToolbarSlot = isEditingSongs ? (
    <SongEditBar
      onAddSong={() => {
        setEditingSong(null);
        setSongModalOpen(true);
      }}
      onBatchImport={() => setBatchModalOpen(true)}
      onManageCats={() => setCatModalOpen(true)}
      onDedupe={handleDedupeSongs}
      onExportJson={() => {
        downloadJson(songData, `songs_${songData.songs.length}.json`);
        onToast('已导出歌单 JSON');
      }}
      onImportJson={() => triggerJsonImport('songs')}
      onReset={handleResetSongs}
    />
  ) : null;

  const renderSongItemActions = (song: SongItem) => (
    <>
      <button
        type="button"
        className={`icon-btn${song.star ? ' starred' : ''}`}
        title={song.star ? '取消拿手标' : '标为拿手曲'}
        onClick={() => handleToggleSongStar(song.id)}
      >
        ★
      </button>
      <button
        type="button"
        className="icon-btn"
        title="编辑歌曲"
        onClick={() => {
          setEditingSong(song);
          setSongModalOpen(true);
        }}
      >
        ✎
      </button>
      <button
        type="button"
        className="icon-btn del"
        title="删除歌曲"
        onClick={() => handleDeleteSong(song)}
      >
        ✕
      </button>
    </>
  );

  const giftsActionsSlot = (
    <button
      type="button"
      className={`btn btn-soft${isEditingGifts ? ' active-toggle' : ''}`}
      onClick={() => setIsEditingGifts((v) => !v)}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        {isEditingGifts ? (
          <polyline points="20 6 9 17 4 12" />
        ) : (
          <>
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
          </>
        )}
      </svg>
      {isEditingGifts ? '完成回馈编辑' : '编辑航海回馈'}
    </button>
  );

  const giftsPanelSlot = isEditingGifts ? (
    <GiftsEditPanel
      gifts={gifts}
      onChangeMeta={handleChangeGiftsMeta}
      onAddShowcase={() => {
        setEditingShowcase(null);
        setShowcaseModalOpen(true);
      }}
      onAddTier={() => {
        setEditingTier(null);
        setTierModalOpen(true);
      }}
      onExportJson={() => {
        downloadJson(gifts, 'gifts.json');
        onToast('已导出航海回馈 JSON');
      }}
      onImportJson={() => triggerJsonImport('gifts')}
      onReset={handleResetGifts}
    />
  ) : null;

  const renderGiftShowcaseActions = (item: GiftShowcaseItem, idx: number) => (
    <>
      <button
        type="button"
        className="icon-btn"
        title="左移"
        disabled={idx === 0}
        onClick={() => handleMoveShowcase(idx, -1)}
      >
        ←
      </button>
      <button
        type="button"
        className="icon-btn"
        title="右移"
        disabled={idx === gifts.showcase.length - 1}
        onClick={() => handleMoveShowcase(idx, 1)}
      >
        →
      </button>
      <button
        type="button"
        className="icon-btn"
        title="编辑展示礼物"
        onClick={() => {
          setEditingShowcase(item);
          setShowcaseModalOpen(true);
        }}
      >
        ✎
      </button>
      <button
        type="button"
        className="icon-btn del"
        title="删除"
        onClick={() => handleDeleteShowcase(item)}
      >
        ✕
      </button>
    </>
  );

  const renderGiftTierActions = (tier: GiftTierItem, idx: number) => (
    <>
      <button
        type="button"
        className="icon-btn"
        title="上移"
        disabled={idx === 0}
        onClick={() => handleMoveTier(idx, -1)}
      >
        ↑
      </button>
      <button
        type="button"
        className="icon-btn"
        title="下移"
        disabled={idx === gifts.tiers.length - 1}
        onClick={() => handleMoveTier(idx, 1)}
      >
        ↓
      </button>
      <button
        type="button"
        className="icon-btn"
        title="编辑档位"
        onClick={() => {
          setEditingTier(tier);
          setTierModalOpen(true);
        }}
      >
        ✎
      </button>
      <button
        type="button"
        className="icon-btn del"
        title="删除档位"
        onClick={() => handleDeleteTier(tier)}
      >
        ✕
      </button>
    </>
  );

  const modals = (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      <DayEditModal
        day={editingDayIdx !== null ? displaySchedule.days[editingDayIdx] : null}
        onClose={() => setEditingDayIdx(null)}
        onSave={handleSaveDay}
      />

      <SongEditModal
        open={songModalOpen}
        editingSong={editingSong}
        categories={songData.categories}
        defaultCategory={
          activeCategory !== 'ALL' ? activeCategory : songData.categories[0] || '甜甜的'
        }
        onClose={() => {
          setSongModalOpen(false);
          setEditingSong(null);
        }}
        onSave={handleSaveSong}
      />

      <BatchImportModal
        open={batchModalOpen}
        categories={songData.categories}
        defaultCategory={
          activeCategory !== 'ALL' ? activeCategory : songData.categories[0] || '甜甜的'
        }
        onClose={() => setBatchModalOpen(false)}
        onImport={handleBatchImport}
      />

      <CategoryManagerModal
        open={catModalOpen}
        songData={songData}
        onClose={() => setCatModalOpen(false)}
        onAddCategory={handleAddCategory}
        onRenameCategory={handleRenameCategory}
        onDeleteCategory={handleDeleteCategory}
      />

      <GitHubPublishModal
        open={publishModalOpen}
        schedule={displaySchedule}
        songData={songData}
        gifts={gifts}
        baselineSchedule={baselineSchedule}
        baselineSongs={baselineSongs}
        scheduleDirty={scheduleDirty}
        songsDirty={songsDirty}
        giftsDirty={giftsDirty}
        onPulledRemote={(nextSchedule, nextSongs, nextGifts) => {
          setSchedule(nextSchedule);
          setSongData(nextSongs);
          setBaselineSchedule(structuredClone(nextSchedule));
          setBaselineSongs(structuredClone(nextSongs));
          if (nextGifts) {
            setGifts(nextGifts);
            setBaselineGifts(structuredClone(nextGifts));
          }
          onResetCategoryFilter();
        }}
        onPublishedSuccess={(publishedSchedule, publishedSongs, publishedGifts) => {
          setSchedule(structuredClone(publishedSchedule));
          setBaselineSchedule(structuredClone(publishedSchedule));
          setBaselineSongs(structuredClone(publishedSongs));
          setBaselineGifts(structuredClone(publishedGifts));
        }}
        onClose={() => setPublishModalOpen(false)}
        onToast={onToast}
      />

      <GiftShowcaseModal
        open={showcaseModalOpen}
        editingItem={editingShowcase}
        onClose={() => {
          setShowcaseModalOpen(false);
          setEditingShowcase(null);
        }}
        onSave={handleSaveShowcase}
        onToast={onToast}
      />

      <GiftTierModal
        open={tierModalOpen}
        editingTier={editingTier}
        defaultNum={String(gifts.tiers.length + 1).padStart(2, '0')}
        onClose={() => {
          setTierModalOpen(false);
          setEditingTier(null);
        }}
        onSave={handleSaveTier}
      />

      <ScheduleExportModal
        open={scheduleExportOpen}
        schedule={displaySchedule}
        onClose={() => setScheduleExportOpen(false)}
        onToast={onToast}
      />

      <SongExportModal
        open={songExportOpen}
        songData={songData}
        filteredSongs={filteredSongs}
        onClose={() => setSongExportOpen(false)}
        onToast={onToast}
      />
    </>
  );

  return {
    schedule,
    songData,
    gifts,
    canEditSchedule: true,
    isEditingSchedule,
    onDayClick: (idx) => setEditingDayIdx(idx),
    isEditingSongs,
    onEditSongClick: (song) => {
      setEditingSong(song);
      setSongModalOpen(true);
    },
    canEditGifts: true,
    isEditingGifts,
    onEditGiftShowcase: (item) => {
      setEditingShowcase(item);
      setShowcaseModalOpen(true);
    },
    onEditGiftTier: (tier) => {
      setEditingTier(tier);
      setTierModalOpen(true);
    },
    navSlot,
    scheduleActionsSlot,
    schedulePanelSlot,
    songActionsSlot,
    songToolbarSlot,
    renderSongItemActions,
    giftsActionsSlot,
    giftsPanelSlot,
    renderGiftShowcaseActions,
    renderGiftTierActions,
    modals,
  };
}
