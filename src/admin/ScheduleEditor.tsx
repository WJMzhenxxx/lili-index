import { useEffect, useState } from 'react';
import type { ScheduleData, ScheduleDay, ScheduleTone } from '../types';

interface ScheduleEditPanelProps {
  schedule: ScheduleData;
  onChangeMeta: (patch: Partial<ScheduleData>) => void;
  onToggleAutoDates: (autoDates: boolean) => void;
  onShiftDates: (days: number) => void;
  onExportJson: () => void;
  onImportJson: () => void;
  onReset: () => void;
}

export function ScheduleEditPanel({
  schedule,
  onChangeMeta,
  onToggleAutoDates,
  onShiftDates,
  onExportJson,
  onImportJson,
  onReset,
}: ScheduleEditPanelProps) {
  const autoDates = schedule.autoDates !== false;

  return (
    <div className="schedule-edit-panel">
      <div className="toggle-switch-row" style={{ marginBottom: 14 }}>
        <div>
          <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--ink)' }}>
            自动跟随当前自然周日期（周一至周日）
          </div>
          <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
            {autoDates
              ? '已开启：页面与导出图会自动更新为本周日期，无需每周手动改日期'
              : '已关闭（手动指定日期）：可自由填写日期范围或提前制作下周周表'}
          </div>
        </div>
        <label className="switch">
          <input
            type="checkbox"
            checked={autoDates}
            onChange={(e) => onToggleAutoDates(e.target.checked)}
          />
          <span className="slider" />
        </label>
      </div>

      <div className="edit-panel-grid">
        <div className="field-group">
          <label>周表主标题</label>
          <input
            className="input"
            type="text"
            value={schedule.title}
            onChange={(e) => onChangeMeta({ title: e.target.value })}
            placeholder="例如：蔷薇甜品屋 · 本周营业表"
          />
        </div>
        <div className="field-group">
          <label>日期范围{autoDates ? '（自动）' : '（手动）'}</label>
          <input
            className="input"
            type="text"
            value={schedule.range}
            onChange={(e) => onChangeMeta({ range: e.target.value, autoDates: false })}
            placeholder="例如：2026.12.21 — 12.27"
          />
        </div>
        <div className="field-group">
          <label>时区 / 副标</label>
          <input
            className="input"
            type="text"
            value={schedule.timezone}
            onChange={(e) => onChangeMeta({ timezone: e.target.value })}
            placeholder="例如：北京时间 UTC+8"
          />
        </div>
        <div className="field-group">
          <label>底部签名 / 直播间</label>
          <input
            className="input"
            type="text"
            value={schedule.room}
            onChange={(e) => onChangeMeta({ room: e.target.value })}
            placeholder="例如：MENES · 里莎织 LIVE SCHEDULE"
          />
        </div>
      </div>

      <div className="field-group" style={{ marginBottom: 12 }}>
        <label>本周寄语 / 特别公告</label>
        <input
          className="input"
          type="text"
          value={schedule.notice}
          onChange={(e) => onChangeMeta({ notice: e.target.value })}
          placeholder="例如：具体开播变动以动态通知为准，欢迎来甜品店听狸狸唱歌 🐾"
        />
      </div>

      <div className="edit-panel-footer">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-mint btn-sm"
            onClick={() => onShiftDates(7)}
          >
            日期顺延下周 (+7天)
          </button>
          <button type="button" className="btn btn-soft btn-sm" onClick={onExportJson}>
            备份周表 JSON
          </button>
          <button type="button" className="btn btn-soft btn-sm" onClick={onImportJson}>
            导入 JSON
          </button>
          <button type="button" className="btn btn-danger-soft btn-sm" onClick={onReset}>
            恢复仓库版本
          </button>
        </div>
        <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
          提示：点击任意一天卡片即可编辑，改完点右上角「发布到 GitHub」生效
        </span>
      </div>
    </div>
  );
}

interface DayEditModalProps {
  day: ScheduleDay | null;
  onClose: () => void;
  onSave: (updated: ScheduleDay) => void;
}

const QUICK_TAGS: { label: string; tag: string; tone: ScheduleTone }[] = [
  { label: '♪ 歌回', tag: '歌回', tone: 'rose' },
  { label: '☕ 杂谈', tag: '杂谈', tone: 'amber' },
  { label: '🎮 游戏', tag: '游戏', tone: 'mint' },
  { label: '✨ 联动', tag: '联动', tone: 'lilac' },
  { label: '🎁 舰长回馈', tag: '舰长回馈', tone: 'special' },
  { label: '🌹 特别企划', tag: '特别企划', tone: 'special' },
];

export function DayEditModal({ day, onClose, onSave }: DayEditModalProps) {
  const [isRest, setIsRest] = useState(false);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('20:00');
  const [tag, setTag] = useState('歌回');
  const [tone, setTone] = useState<ScheduleTone>('rose');
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!day) return;
    setIsRest(day.isRest);
    setDate(day.date || '');
    setTime(day.time || '20:00');
    setTag(day.isRest ? '歌回' : day.tag || '歌回');
    setTone(day.isRest ? 'rose' : day.tone || 'rose');
    setTitle(day.title || '');
    setNote(day.note || '');
  }, [day]);

  if (!day) return null;

  const handleSave = () => {
    if (isRest) {
      onSave({
        ...day,
        isRest: true,
        date: date.trim() || day.date,
        time: '',
        tag: '休息',
        tone: 'rest',
        title: title.trim() || '小狐狸充电日',
        note: note.trim() || '充电休息中，下次直播见～',
      });
    } else {
      onSave({
        ...day,
        isRest: false,
        date: date.trim() || day.date,
        time: time.trim() || '20:00',
        tag: tag.trim() || '直播',
        tone,
        title: title.trim() || '未命名直播',
        note: note.trim(),
      });
    }
  };

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title">
            编辑 {day.cn} ({day.key}) 日程
          </div>
          <button type="button" className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="modal-body">
          <div className="toggle-switch-row">
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink)' }}>
                设为休息日 / 充电中
              </div>
              <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                开启后当日卡片将切换为薄荷休息样式
              </div>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={isRest}
                onChange={(e) => setIsRest(e.target.checked)}
              />
              <span className="slider" />
            </label>
          </div>

          <div className="form-row-2">
            <div className="field-group">
              <label>日期显示</label>
              <input
                className="input"
                type="text"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="例如：12/14"
              />
            </div>
            {!isRest && (
              <div className="field-group">
                <label>开播时间</label>
                <input
                  className="input"
                  type="text"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  placeholder="例如：20:00"
                />
              </div>
            )}
          </div>

          {!isRest && (
            <>
              <div className="form-row-2">
                <div className="field-group">
                  <label>直播分类标签</label>
                  <input
                    className="input"
                    type="text"
                    value={tag}
                    onChange={(e) => setTag(e.target.value)}
                    placeholder="例如：歌回"
                  />
                </div>
                <div className="field-group">
                  <label>标签配色</label>
                  <select
                    className="select"
                    value={tone}
                    onChange={(e) => setTone(e.target.value as ScheduleTone)}
                  >
                    <option value="rose">蔷薇粉 (歌回 / 推荐)</option>
                    <option value="mint">薄荷绿 (游戏 / 日常)</option>
                    <option value="amber">暖奶油 (杂谈 / 故事)</option>
                    <option value="lilac">浅紫罗兰 (联动 / 观影)</option>
                    <option value="special">深蔷薇 (特别企划 / 纪念)</option>
                  </select>
                </div>
              </div>

              <div className="quick-tags">
                {QUICK_TAGS.map((qt) => (
                  <button
                    key={qt.tag}
                    type="button"
                    className="quick-tag-btn"
                    onClick={() => {
                      setTag(qt.tag);
                      setTone(qt.tone);
                    }}
                  >
                    {qt.label}
                  </button>
                ))}
              </div>
            </>
          )}

          <div className="field-group">
            <label>{isRest ? '休息日标题' : '直播主题标题'}</label>
            <input
              className="input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={isRest ? '例如：小狐狸充电日' : '例如：甜品店下班后的点歌小歌回'}
            />
          </div>

          <div className="field-group">
            <label>{isRest ? '休息日小寄语' : '补充备注'}</label>
            <textarea
              className="textarea"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="例如：新练了几首甜甜的歌，点歌单已更新～"
            />
          </div>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-soft" onClick={onClose}>
            取消
          </button>
          <button type="button" className="btn btn-rose" onClick={handleSave}>
            保存日程
          </button>
        </div>
      </div>
    </div>
  );
}
