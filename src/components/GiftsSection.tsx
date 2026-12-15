import type { ReactNode } from 'react';
import { ASSET_URLS, type AssetKey } from '../assetsMap';
import type { GiftsData, GiftShowcaseItem, GiftTierItem } from '../types';

export function resolveGiftImage(image: string): string {
  if (image in ASSET_URLS) {
    return ASSET_URLS[image as AssetKey];
  }
  return image || ASSET_URLS.badge;
}

interface GiftsSectionProps {
  gifts: GiftsData;
  canEdit?: boolean;
  isEditing?: boolean;
  onEditShowcase?: (item: GiftShowcaseItem) => void;
  onEditTier?: (item: GiftTierItem) => void;
  adminActionsSlot?: ReactNode;
  adminPanelSlot?: ReactNode;
  renderShowcaseActions?: (item: GiftShowcaseItem, index: number) => ReactNode;
  renderTierActions?: (item: GiftTierItem, index: number) => ReactNode;
}

export function GiftsSection({
  gifts,
  canEdit = false,
  isEditing = false,
  onEditShowcase,
  onEditTier,
  adminActionsSlot,
  adminPanelSlot,
  renderShowcaseActions,
  renderTierActions,
}: GiftsSectionProps) {
  const frameClassMap = {
    circle: 'gift-art-circle',
    polaroid: 'gift-art-polaroid',
    keychain: 'gift-art-keychain',
  } as const;

  const tierClassMap = {
    rose: 'gift-tier tier-rose',
    default: 'gift-tier',
    mint: 'gift-tier tier-mint',
  } as const;

  const tierNumClassMap = {
    rose: 'tier-num n1',
    default: 'tier-num n2',
    mint: 'tier-num n4',
  } as const;

  return (
    <section id="gifts">
      <div className="section-head">
        <div className="section-title-group">
          <span className="section-kicker">{gifts.kicker || 'GIFT COLLECTION · 当月限定'}</span>
          <h2 className="section-title">
            <span className="title-bar" />
            {gifts.title || '航海回馈'}
          </h2>
        </div>
        <div className="section-actions">
          {adminActionsSlot}
          {gifts.badgeText && (
            <span className="tag-pill tag-special" style={{ padding: '6px 16px', fontSize: 13 }}>
              {gifts.badgeText}
            </span>
          )}
        </div>
      </div>

      {adminPanelSlot}

      <div className="gifts-layout">
        <div className="gifts-showcase">
          <div className="gifts-showcase-kicker">{gifts.showcaseKicker || 'GIFT COLLECTION'}</div>
          <div
            className="gifts-items"
            style={{
              gridTemplateColumns:
                gifts.showcase.length <= 2
                  ? `repeat(${Math.max(1, gifts.showcase.length)}, 1fr)`
                  : 'repeat(3, 1fr)',
            }}
          >
            {gifts.showcase.map((item, idx) => (
              <div
                key={item.id}
                className={`gift-visual-item${canEdit && isEditing ? ' gift-editable' : ''}`}
                onClick={
                  canEdit && isEditing && onEditShowcase ? () => onEditShowcase(item) : undefined
                }
                title={canEdit && isEditing ? '点击编辑该展示礼物' : undefined}
              >
                <div className={frameClassMap[item.frame] || 'gift-art-circle'}>
                  <img src={resolveGiftImage(item.image)} alt={item.pill} />
                </div>
                <span className={`gift-pill ${item.pillTone || 'p1'}`}>{item.pill}</span>
                <span className="gift-desc">{item.desc}</span>
                {isEditing && renderShowcaseActions && (
                  <div
                    className="gift-inline-actions"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {renderShowcaseActions(item, idx)}
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="gifts-quote">{gifts.quote}</div>
        </div>

        <div className="gifts-checklist">
          <div className="gifts-checklist-head">
            <span>{gifts.checklistTitle || '航海礼物清单'}</span>
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#BA7D90"
              strokeWidth="2"
            >
              <polyline points="20 12 20 22 4 22 4 12" />
              <rect x="2" y="7" width="20" height="5" />
              <line x1="12" y1="22" x2="12" y2="7" />
              <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
              <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
            </svg>
          </div>

          {gifts.tiers.map((tier, idx) => {
            const lines = (tier.desc || '').split(/\r?\n/);
            return (
              <div
                key={tier.id}
                className={`${tierClassMap[tier.style] || 'gift-tier'}${
                  canEdit && isEditing ? ' gift-tier-editable' : ''
                }`}
                onClick={canEdit && isEditing && onEditTier ? () => onEditTier(tier) : undefined}
                title={canEdit && isEditing ? '点击编辑该档位内容' : undefined}
              >
                <span className={tierNumClassMap[tier.style] || 'tier-num n2'}>
                  {tier.num || String(idx + 1).padStart(2, '0')}
                </span>
                <div className="tier-info" style={{ flex: 1 }}>
                  <h4>{tier.title}</h4>
                  <p>
                    {lines.map((line, li) => (
                      <span key={li}>
                        {li > 0 && <br />}
                        {line}
                      </span>
                    ))}
                  </p>
                </div>
                {isEditing && renderTierActions && (
                  <div
                    className="gift-inline-actions"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {renderTierActions(tier, idx)}
                  </div>
                )}
              </div>
            );
          })}

          <div className="gifts-thanks">{gifts.thanks}</div>
        </div>
      </div>
    </section>
  );
}
