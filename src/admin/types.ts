import type { ReactNode } from 'react';
import type {
  GiftsData,
  GiftShowcaseItem,
  GiftTierItem,
  ScheduleData,
  SongData,
  SongItem,
} from '../types';

export interface UseAdminEditionParams {
  initialSchedule: ScheduleData;
  initialSongs: SongData;
  initialGifts: GiftsData;
  activeCategory: string;
  starOnly: boolean;
  searchQuery: string;
  onResetCategoryFilter: () => void;
  onToast: (msg: string) => void;
}

export interface AdminEditionResult {
  schedule: ScheduleData;
  songData: SongData;
  gifts: GiftsData;
  canEditSchedule: boolean;
  isEditingSchedule: boolean;
  onDayClick?: (dayIndex: number) => void;
  isEditingSongs: boolean;
  onEditSongClick?: (song: SongItem) => void;
  canEditGifts: boolean;
  isEditingGifts: boolean;
  onEditGiftShowcase?: (item: GiftShowcaseItem) => void;
  onEditGiftTier?: (tier: GiftTierItem) => void;
  navSlot: ReactNode;
  scheduleActionsSlot: ReactNode;
  schedulePanelSlot: ReactNode;
  songActionsSlot: ReactNode;
  songToolbarSlot: ReactNode;
  renderSongItemActions?: (song: SongItem) => ReactNode;
  giftsActionsSlot: ReactNode;
  giftsPanelSlot: ReactNode;
  renderGiftShowcaseActions?: (item: GiftShowcaseItem, index: number) => ReactNode;
  renderGiftTierActions?: (tier: GiftTierItem, index: number) => ReactNode;
  modals: ReactNode;
}
