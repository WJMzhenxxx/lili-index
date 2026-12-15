import { useEffect, useState, type ReactNode } from 'react';
import { ASSET_URLS } from '../assetsMap';
import { PawIcon } from './PawIcon';

interface TopNavProps {
  onOpenScheduleExport: () => void;
  onPickRandomSong: () => void;
  adminNavSlot?: ReactNode;
}

const NAV_ITEMS = [
  { id: 'profile', label: '人设档案' },
  { id: 'schedule', label: '直播周表' },
  { id: 'songlist', label: '歌单点歌' },
  { id: 'gifts', label: '航海回馈' },
];

export function TopNav({
  onOpenScheduleExport,
  onPickRandomSong,
  adminNavSlot,
}: TopNavProps) {
  const [activeId, setActiveId] = useState('profile');

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY + 130;
      let cur = 'profile';
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= y) cur = item.id;
      }
      setActiveId(cur);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <a className="brand" href="#profile">
          <img className="brand-avatar" src={ASSET_URLS.badge} alt="里莎织 Q版头像" />
          <div className="brand-text">
            <span className="brand-name">
              里莎织
              <PawIcon size={16} />
              {__IS_PRIVATE__ && <span className="edition-pill">主播工作台</span>}
            </span>
            <span className="brand-en">MENES · ROSE FOX</span>
          </div>
        </a>

        <nav className="nav-links" aria-label="主导航">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              className={`nav-link${activeId === item.id ? ' active' : ''}`}
              href={`#${item.id}`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          {adminNavSlot}
          <button
            type="button"
            className="btn btn-mint btn-sm hide-sm"
            onClick={onOpenScheduleExport}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="3" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
            导出周表图
          </button>
          <button type="button" className="btn btn-rose btn-sm" onClick={onPickRandomSong}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 18V5l12-2v13" />
              <circle cx="6" cy="18" r="3" />
              <circle cx="18" cy="16" r="3" />
            </svg>
            盲盒点歌
          </button>
        </div>
      </div>
    </header>
  );
}
