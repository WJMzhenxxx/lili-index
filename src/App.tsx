import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAdminEdition } from '@admin';
import initialScheduleJson from '../data/schedule.json';
import initialSongsJson from '../data/songs.json';
import { preloadAssets } from './assetsMap';
import { GiftsSection } from './components/GiftsSection';
import { ProfileSection } from './components/ProfileSection';
import { ScheduleExportModal } from './components/ScheduleExportModal';
import { ScheduleSection } from './components/ScheduleSection';
import { SongExportModal } from './components/SongExportModal';
import { SongListSection } from './components/SongListSection';
import { ToastHost, type ToastMessage } from './components/ToastHost';
import { TopNav } from './components/TopNav';
import type { ScheduleData, SongData, SongItem } from './types';
import { filterSongs } from './utils/helpers';

const INITIAL_SCHEDULE = initialScheduleJson as ScheduleData;
const INITIAL_SONGS = initialSongsJson as SongData;

export function App() {
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [starOnly, setStarOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [randomSong, setRandomSong] = useState<SongItem | null>(null);
  const [scheduleExportOpen, setScheduleExportOpen] = useState(false);
  const [songExportOpen, setSongExportOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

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
    activeCategory,
    onResetCategoryFilter: resetCategoryFilter,
    onToast: pushToast,
  });

  useEffect(() => {
    void preloadAssets();
  }, []);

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
        onOpenScheduleExport={() => setScheduleExportOpen(true)}
        onPickRandomSong={() => pickRandomSong(true)}
        adminNavSlot={admin.navSlot}
      />

      <main>
        <ProfileSection />

        <ScheduleSection
          schedule={admin.schedule}
          onOpenExport={() => setScheduleExportOpen(true)}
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
          onOpenExport={() => setSongExportOpen(true)}
          onToast={pushToast}
          isEditing={admin.isEditingSongs}
          onEditSongClick={admin.onEditSongClick}
          adminActionsSlot={admin.songActionsSlot}
          adminToolbarSlot={admin.songToolbarSlot}
          renderSongItemActions={admin.renderSongItemActions}
        />

        <GiftsSection />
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

      <ScheduleExportModal
        open={scheduleExportOpen}
        schedule={admin.schedule}
        onClose={() => setScheduleExportOpen(false)}
        onToast={pushToast}
      />

      <SongExportModal
        open={songExportOpen}
        songData={admin.songData}
        filteredSongs={filteredSongs}
        onClose={() => setSongExportOpen(false)}
        onToast={pushToast}
      />

      {admin.modals}

      <ToastHost toasts={toasts} />
    </>
  );
}
