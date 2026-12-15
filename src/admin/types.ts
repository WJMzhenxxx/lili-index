import type { ReactNode } from 'react';
import type { ScheduleData, SongData, SongItem } from '../types';

export interface UseAdminEditionParams {
  initialSchedule: ScheduleData;
  initialSongs: SongData;
  activeCategory: string;
  starOnly: boolean;
  searchQuery: string;
  onResetCategoryFilter: () => void;
  onToast: (msg: string) => void;
}

export interface AdminEditionResult {
  schedule: ScheduleData;
  songData: SongData;
  canEditSchedule: boolean;
  isEditingSchedule: boolean;
  onDayClick?: (dayIndex: number) => void;
  isEditingSongs: boolean;
  onEditSongClick?: (song: SongItem) => void;
  navSlot: ReactNode;
  scheduleActionsSlot: ReactNode;
  schedulePanelSlot: ReactNode;
  songActionsSlot: ReactNode;
  songToolbarSlot: ReactNode;
  renderSongItemActions?: (song: SongItem) => ReactNode;
  modals: ReactNode;
}
