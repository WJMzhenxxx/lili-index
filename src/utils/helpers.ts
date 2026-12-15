import type { SongData, SongItem } from '../types';

export function getTodayMonthDayCandidates(): string[] {
  const now = new Date();
  const m = now.getMonth() + 1;
  const d = now.getDate();
  return [
    `${m}/${d}`,
    `${String(m).padStart(2, '0')}/${String(d).padStart(2, '0')}`,
    `${m}.${d}`,
    `${String(m).padStart(2, '0')}.${String(d).padStart(2, '0')}`,
  ];
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  ta.remove();
  return ok;
}

export function downloadCanvasPng(canvas: HTMLCanvasElement | null, filename: string): void {
  if (!canvas) return;
  const triggerDataUrl = () => {
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  if (canvas.toBlob) {
    canvas.toBlob((blob) => {
      if (!blob) {
        triggerDataUrl();
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    }, 'image/png');
  } else {
    triggerDataUrl();
  }
}

export function downloadJson(data: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2) + '\n'], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function filterSongs(
  songData: SongData,
  activeCategory: string,
  starOnly: boolean,
  searchQuery: string
): SongItem[] {
  const q = searchQuery.trim().toLowerCase();
  return songData.songs.filter((s) => {
    if (activeCategory !== 'ALL' && s.category !== activeCategory) return false;
    if (starOnly && !s.star) return false;
    if (!q) return true;
    return (
      s.title.toLowerCase().includes(q) ||
      (s.note || '').toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q)
    );
  });
}

export function groupSongsByCategory(
  songs: SongItem[],
  categories: string[]
): { category: string; items: SongItem[] }[] {
  const order = [...categories];
  songs.forEach((s) => {
    if (!order.includes(s.category)) order.push(s.category);
  });
  const groups: { category: string; items: SongItem[] }[] = [];
  order.forEach((cat) => {
    const items = songs.filter((s) => s.category === cat);
    if (items.length > 0) groups.push({ category: cat, items });
  });
  return groups;
}
