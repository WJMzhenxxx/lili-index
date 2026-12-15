import type { AdminEditionResult, UseAdminEditionParams } from './types';

/**
 * Public-edition no-op stub.
 * During `vite build --mode public`, `@admin` resolves strictly to this file,
 * guaranteeing zero editor UI or GitHub publishing code enters `dist/public`.
 */
export function useAdminEdition(params: UseAdminEditionParams): AdminEditionResult {
  return {
    schedule: params.initialSchedule,
    songData: params.initialSongs,
    canEditSchedule: false,
    isEditingSchedule: false,
    isEditingSongs: false,
    navSlot: null,
    scheduleActionsSlot: null,
    schedulePanelSlot: null,
    songActionsSlot: null,
    songToolbarSlot: null,
    modals: null,
  };
}
