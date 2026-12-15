import type { ReactNode } from 'react';
import type { ScheduleData } from '../types';
import { getTodayMonthDayCandidates } from '../utils/helpers';
import { PawIcon } from './PawIcon';

interface ScheduleSectionProps {
  schedule: ScheduleData;
  onOpenExport: () => void;
  canEdit?: boolean;
  isEditing?: boolean;
  onDayClick?: (dayIndex: number) => void;
  adminActionsSlot?: ReactNode;
  adminPanelSlot?: ReactNode;
}

export function ScheduleSection({
  schedule,
  onOpenExport,
  canEdit = false,
  isEditing = false,
  onDayClick,
  adminActionsSlot,
  adminPanelSlot,
}: ScheduleSectionProps) {
  const todayCandidates = getTodayMonthDayCandidates();

  return (
    <section id="schedule">
      <div className="section-head">
        <div className="section-title-group">
          <span className="section-kicker">WEEKLY SCHEDULE · 直播预告</span>
          <h2 className="section-title">
            <span className="title-bar" />
            直播周表
          </h2>
        </div>
        <div className="section-actions">
          {adminActionsSlot}
          <button type="button" className="btn btn-rose" onClick={onOpenExport}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            导出周表图
          </button>
        </div>
      </div>

      <div className="schedule-meta-bar">
        <div className="schedule-meta-left">
          <span className="week-title-pill">{schedule.title || '本周直播周表'}</span>
          {schedule.range && <span className="week-range-pill">{schedule.range}</span>}
          <span className="tag-pill tag-rose">{schedule.timezone || 'UTC+8'}</span>
        </div>
        <div className="week-notice-text">{schedule.notice}</div>
      </div>

      {adminPanelSlot}

      <div className={`schedule-grid${isEditing ? ' schedule-editing' : ''}`}>
        {schedule.days.map((day, idx) => {
          const isToday = todayCandidates.includes((day.date || '').trim());
          const cardClasses = [
            'day-card',
            day.isRest ? 'is-rest' : '',
            isToday ? 'is-today' : '',
            canEdit ? 'editable' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <div
              key={day.key}
              className={cardClasses}
              onClick={canEdit && onDayClick ? () => onDayClick(idx) : undefined}
              title={canEdit ? `点击编辑${day.cn}日程` : undefined}
            >
              {isToday && <span className="today-badge">TODAY</span>}
              <div className="day-head">
                <div>
                  <span className="day-name-en">{day.key}</span>
                  <span className="day-name-cn">{day.cn}</span>
                </div>
                <span className="day-date">{day.date}</span>
              </div>

              {day.isRest ? (
                <div className="rest-visual">
                  <PawIcon size={32} opacity={0.82} />
                  <div className="rest-label">{day.title || '休息日'}</div>
                  <div className="rest-sub">{day.note || '充电休息中～'}</div>
                </div>
              ) : (
                <>
                  <div className="day-time-row">
                    <span className="day-time">{day.time || '待定'}</span>
                    <span className={`tag-pill tag-${day.tone || 'rose'}`}>
                      {day.tag || '直播'}
                    </span>
                  </div>
                  <div className="day-title">{day.title || '待定主题'}</div>
                  <div className="day-note">{day.note}</div>
                </>
              )}

              {canEdit && <div className="day-edit-hint">✎ 点击编辑</div>}
            </div>
          );
        })}
      </div>
    </section>
  );
}
