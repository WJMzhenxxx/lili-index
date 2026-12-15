import standingUrl from './assets/standing.webp';
import bedroomUrl from './assets/bedroom.webp';
import badgeUrl from './assets/badge.webp';
import chibiUrl from './assets/chibi.webp';

export const ASSET_URLS = {
  standing: standingUrl,
  bedroom: bedroomUrl,
  badge: badgeUrl,
  chibi: chibiUrl,
} as const;

export type AssetKey = keyof typeof ASSET_URLS;

const imageCache: Partial<Record<AssetKey, HTMLImageElement>> = {};

export function preloadAssets(): Promise<Record<AssetKey, HTMLImageElement>> {
  const entries = Object.entries(ASSET_URLS) as [AssetKey, string][];
  return Promise.all(
    entries.map(
      ([key, src]) =>
        new Promise<[AssetKey, HTMLImageElement]>((resolve) => {
          if (imageCache[key]?.complete && imageCache[key]?.naturalWidth) {
            resolve([key, imageCache[key]!]);
            return;
          }
          const img = new Image();
          img.onload = () => {
            imageCache[key] = img;
            resolve([key, img]);
          };
          img.onerror = () => {
            imageCache[key] = img;
            resolve([key, img]);
          };
          img.src = src;
        })
    )
  ).then((pairs) => Object.fromEntries(pairs) as Record<AssetKey, HTMLImageElement>);
}

export function getCachedImages(): Partial<Record<AssetKey, HTMLImageElement>> {
  return imageCache;
}
