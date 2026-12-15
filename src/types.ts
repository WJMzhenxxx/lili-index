export type ScheduleTone = 'rose' | 'mint' | 'amber' | 'lilac' | 'special' | 'rest';

export interface ScheduleDay {
  key: string;
  cn: string;
  date: string;
  isRest: boolean;
  time: string;
  tag: string;
  tone: ScheduleTone;
  title: string;
  note: string;
}

export interface ScheduleData {
  title: string;
  range: string;
  timezone: string;
  notice: string;
  room: string;
  days: ScheduleDay[];
}

export interface SongItem {
  id: string;
  title: string;
  category: string;
  note: string;
  star: boolean;
}

export interface SongData {
  categories: string[];
  songs: SongItem[];
}

export type PosterArtKey = 'standing' | 'chibi' | 'bedroom';
export type SchedulePosterLayout = 'landscape' | 'portrait';
