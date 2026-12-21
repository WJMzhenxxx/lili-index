import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAdminEdition } from '@admin';
import initialGiftsJson from '../data/gifts.json';
import initialScheduleJson from '../data/schedule.json';
import initialSongsJson from '../data/songs.json';
import { GiftsSection } from './components/GiftsSection';
import { ProfileSection } from './components/ProfileSection';
import { ScheduleSection } from './components/ScheduleSection';
import { SongListSection } from './components/SongListSection';
import { ToastHost, type ToastMessage } from './components/ToastHost';
import { TopNav } from './components/TopNav';
import type { GiftsData, ScheduleData, SongData, SongItem } from './types';
import { filterSongs, getLocalDateKey, resolveScheduleForDisplay } from './utils/helpers';

const INITIAL_SCHEDULE = initialScheduleJson as ScheduleData;
const INITIAL_SONGS = initialSongsJson as SongData;
const INITIAL_GIFTS = initialGiftsJson as GiftsData;

export function App() {
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [starOnly, setStarOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [randomSong, setRandomSong] = useState<SongItem | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [todayKey, setTodayKey] = useState(() => getLocalDateKey());

  useEffect(() => {
    const syncToday = () => setTodayKey(getLocalDateKey());
    const timer = window.setInterval(syncToday, 60_000);
    window.addEventListener('focus', syncToday);
    document.addEventListener('visibilitychange', syncToday);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', syncToday);
      document.removeEventListener('visibilitychange', syncToday);
    };
  }, []);

  const pushToast = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2600);
  }, []);

  const resetCategoryFilter = useCallback(() => {
    setActiveCategory('ALL');
  }, []);

  const admin = useAdminEdition({
    initialSchedule: INITIAL_SCHEDULE,
    initialSongs: INITIAL_SONGS,
    initialGifts: INITIAL_GIFTS,
    activeCategory,
    starOnly,
    searchQuery,
    onResetCategoryFilter: resetCategoryFilter,
    onToast: pushToast,
  });

  const displaySchedule = useMemo(
    () => resolveScheduleForDisplay(admin.schedule),
    [admin.schedule, todayKey]
  );

  const filteredSongs = useMemo(
    () => filterSongs(admin.songData, activeCategory, starOnly, searchQuery),
    [admin.songData, activeCategory, starOnly, searchQuery]
  );

  const pickRandomSong = useCallback(
    (scrollToList: boolean) => {
      const pool = filteredSongs.length > 0 ? filteredSongs : admin.songData.songs;
      if (pool.length === 0) {
        pushToast('歌单里还没有歌曲哦～');
        return;
      }
      const picked = pool[Math.floor(Math.random() * pool.length)];
      setRandomSong(picked);
      if (scrollToList) {
        document.getElementById('songlist')?.scrollIntoView({ behavior: 'smooth' });
      }
      pushToast(`盲盒抽到了《${picked.title}》♪`);
    },
    [filteredSongs, admin.songData.songs, pushToast]
  );

  return (
    <>
      <div className="side-ribbon" aria-hidden="true">
        <span>
          {__IS_PRIVATE__
            ? 'ROSE FOX · MENES PRIVATE STUDIO'
            : 'ROSE FOX · MENES CHARACTER HOMEPAGE'}
        </span>
      </div>

      <div className="ambient-blob blob-1" aria-hidden="true" />
      <div className="ambient-blob blob-2" aria-hidden="true" />
      <div className="ambient-blob blob-3" aria-hidden="true" />
      <div className="ambient-blob blob-4" aria-hidden="true" />

      <TopNav
        onPickRandomSong={() => pickRandomSong(true)}
        adminNavSlot={admin.navSlot}
      />

      <main>
        <ProfileSection />

        <ScheduleSection
          schedule={displaySchedule}
          canEdit={admin.canEditSchedule}
          isEditing={admin.isEditingSchedule}
          onDayClick={admin.onDayClick}
          adminActionsSlot={admin.scheduleActionsSlot}
          adminPanelSlot={admin.schedulePanelSlot}
        />

        <SongListSection
          songData={admin.songData}
          activeCategory={activeCategory}
          onChangeCategory={setActiveCategory}
          starOnly={starOnly}
          onToggleStarOnly={() => setStarOnly((v) => !v)}
          searchQuery={searchQuery}
          onChangeSearch={setSearchQuery}
          randomSong={randomSong}
          onPickRandom={() => pickRandomSong(false)}
          onToast={pushToast}
          isEditing={admin.isEditingSongs}
          onEditSongClick={admin.onEditSongClick}
          adminActionsSlot={admin.songActionsSlot}
          adminToolbarSlot={admin.songToolbarSlot}
          renderSongItemActions={admin.renderSongItemActions}
        />

        <GiftsSection
          gifts={admin.gifts}
          canEdit={admin.canEditGifts}
          isEditing={admin.isEditingGifts}
          onEditShowcase={admin.onEditGiftShowcase}
          onEditTier={admin.onEditGiftTier}
          adminActionsSlot={admin.giftsActionsSlot}
          adminPanelSlot={admin.giftsPanelSlot}
          renderShowcaseActions={admin.renderGiftShowcaseActions}
          renderTierActions={admin.renderGiftTierActions}
        />
      </main>

      <footer>
        <div className="footer-sig">MENES · THANK YOU FOR SAILING WITH ME</div>
        <div className="footer-right">
          <span>蔷薇小狐狸 · 里莎织</span>
          <button
            type="button"
            className="btn btn-soft btn-sm"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            回到顶部 ↑
          </button>
        </div>
      </footer>

      {admin.modals}

      <ToastHost toasts={toasts} />
    </>
  );
}
