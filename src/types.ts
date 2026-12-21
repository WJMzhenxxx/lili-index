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
  autoDates?: boolean;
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

export type GiftFrameStyle = 'circle' | 'polaroid' | 'keychain';
export type GiftPillTone = 'p1' | 'p2' | 'p3';
export type GiftTierStyle = 'rose' | 'default' | 'mint';

export interface GiftShowcaseItem {
  id: string;
  frame: GiftFrameStyle;
  /** Built-in asset key ('badge' | 'bedroom' | 'chibi' | 'standing') or custom data/https URL */
  image: string;
  pill: string;
  pillTone: GiftPillTone;
  desc: string;
}

export interface GiftTierItem {
  id: string;
  num: string;
  title: string;
  desc: string;
  style: GiftTierStyle;
}

export interface GiftsData {
  kicker: string;
  title: string;
  badgeText: string;
  showcaseKicker: string;
  quote: string;
  checklistTitle: string;
  thanks: string;
  showcase: GiftShowcaseItem[];
  tiers: GiftTierItem[];
}

