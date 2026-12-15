import { useEffect, useState } from 'react';
import type { SongData, SongItem } from '../types';

interface SongEditBarProps {
  onAddSong: () => void;
  onBatchImport: () => void;
  onManageCats: () => void;
  onDedupe: () => void;
  onExportJson: () => void;
  onImportJson: () => void;
  onReset: () => void;
}

export function SongEditBar({
  onAddSong,
  onBatchImport,
  onManageCats,
  onDedupe,
  onExportJson,
  onImportJson,
  onReset,
}: SongEditBarProps) {
  return (
    <div className="song-edit-bar">
      <div className="song-edit-bar-left">
        <button type="button" className="btn btn-rose btn-sm" onClick={onAddSong}>
          + 新增歌曲
        </button>
        <button type="button" className="btn btn-mint btn-sm" onClick={onBatchImport}>
          批量粘贴添加
        </button>
        <button type="button" className="btn btn-soft btn-sm" onClick={onManageCats}>
          管理分类
        </button>
        <button type="button" className="btn btn-soft btn-sm" onClick={onDedupe}>
          一键去重
        </button>
      </div>
      <div className="song-edit-bar-right">
        <button type="button" className="btn btn-soft btn-sm" onClick={onExportJson}>
          备份歌单 JSON
        </button>
        <button type="button" className="btn btn-soft btn-sm" onClick={onImportJson}>
          导入 JSON
        </button>
        <button type="button" className="btn btn-danger-soft btn-sm" onClick={onReset}>
          恢复仓库版本
        </button>
      </div>
    </div>
  );
}

interface SongEditModalProps {
  open: boolean;
  editingSong: SongItem | null;
  categories: string[];
  defaultCategory: string;
  onClose: () => void;
  onSave: (payload: {
    id?: string;
    title: string;
    category: string;
    note: string;
    star: boolean;
  }) => void;
}

export function SongEditModal({
  open,
  editingSong,
  categories,
  defaultCategory,
  onClose,
  onSave,
}: SongEditModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(defaultCategory);
  const [note, setNote] = useState('');
  const [star, setStar] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingSong) {
      setTitle(editingSong.title);
      setCategory(editingSong.category);
      setNote(editingSong.note || '');
      setStar(editingSong.star);
    } else {
      setTitle('');
      setCategory(categories.includes(defaultCategory) ? defaultCategory : categories[0] || '甜甜的');
      setNote('');
      setStar(false);
    }
  }, [open, editingSong, categories, defaultCategory]);

  if (!open) return null;

  const handleSubmit = () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    onSave({
      id: editingSong?.id,
      title: trimmed,
      category: category || categories[0] || '甜甜的',
      note: note.trim(),
      star,
    });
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
          <div className="modal-title">{editingSong ? '编辑歌曲' : '新增歌曲'}</div>
          <button type="button" className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="modal-body">
          <div className="field-group">
            <label>歌曲名称 *</label>
            <input
              className="input"
              type="text"
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSubmit();
              }}
              placeholder="输入歌名，例如：手心的蔷薇"
            />
          </div>
          <div className="form-row-2">
            <div className="field-group">
              <label>所属分类</label>
              <select
                className="select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="field-group">
              <label>歌手 / 备注（选填）</label>
              <input
                className="input"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="例如：林俊杰 / 降调"
              />
            </div>
          </div>
          <div className="toggle-switch-row">
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink)' }}>
                标记为 ★ 拿手曲 / 推荐曲
              </div>
              <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                会在歌单中显示星标，并可一键筛选
              </div>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={star}
                onChange={(e) => setStar(e.target.checked)}
              />
              <span className="slider" />
            </label>
          </div>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-soft" onClick={onClose}>
            取消
          </button>
          <button
            type="button"
            className="btn btn-rose"
            disabled={!title.trim()}
            onClick={handleSubmit}
          >
            保存歌曲
          </button>
        </div>
      </div>
    </div>
  );
}

interface BatchImportModalProps {
  open: boolean;
  categories: string[];
  defaultCategory: string;
  onClose: () => void;
  onImport: (category: string, lines: string[]) => void;
}

export function BatchImportModal({
  open,
  categories,
  defaultCategory,
  onClose,
  onImport,
}: BatchImportModalProps) {
  const [category, setCategory] = useState(defaultCategory);
  const [text, setText] = useState('');

  useEffect(() => {
    if (!open) return;
    setCategory(categories.includes(defaultCategory) ? defaultCategory : categories[0] || '甜甜的');
    setText('');
  }, [open, categories, defaultCategory]);

  if (!open) return null;

  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title">批量粘贴添加歌曲</div>
          <button type="button" className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="modal-body">
          <div className="field-group">
            <label>导入到分类</label>
            <select
              className="select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="field-group">
            <label>每行一首歌（支持「歌名」或「歌名 - 歌手/备注」）</label>
            <textarea
              className="textarea"
              style={{ minHeight: 170 }}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={'例如：\n手心的蔷薇\n告白气球 - 周杰伦\n小幸运'}
            />
          </div>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-soft" onClick={onClose}>
            取消
          </button>
          <button
            type="button"
            className="btn btn-rose"
            disabled={lines.length === 0}
            onClick={() => onImport(category, lines)}
          >
            批量添加（{lines.length} 首）
          </button>
        </div>
      </div>
    </div>
  );
}

interface CategoryManagerModalProps {
  open: boolean;
  songData: SongData;
  onClose: () => void;
  onAddCategory: (name: string) => void;
  onRenameCategory: (index: number, newName: string) => void;
  onDeleteCategory: (index: number) => void;
}

export function CategoryManagerModal({
  open,
  songData,
  onClose,
  onAddCategory,
  onRenameCategory,
  onDeleteCategory,
}: CategoryManagerModalProps) {
  const [newCat, setNewCat] = useState('');

  if (!open) return null;

  const handleAdd = () => {
    const trimmed = newCat.trim();
    if (!trimmed) return;
    onAddCategory(trimmed);
    setNewCat('');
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
          <div className="modal-title">管理歌单分类</div>
          <button type="button" className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="modal-body">
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              className="input"
              type="text"
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAdd();
              }}
              placeholder="输入新分类名称（如：粤语、翻唱精选）"
            />
            <button type="button" className="btn btn-rose btn-sm" onClick={handleAdd}>
              添加分类
            </button>
          </div>

          <div className="cat-mgr-list">
            {songData.categories.map((cat, idx) => {
              const count = songData.songs.filter((s) => s.category === cat).length;
              return (
                <CategoryRow
                  key={cat}
                  name={cat}
                  count={count}
                  canDelete={songData.categories.length > 1}
                  onRename={(val) => onRenameCategory(idx, val)}
                  onDelete={() => onDeleteCategory(idx)}
                />
              );
            })}
          </div>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-rose" onClick={onClose}>
            完成
          </button>
        </div>
      </div>
    </div>
  );
}

function CategoryRow({
  name,
  count,
  canDelete,
  onRename,
  onDelete,
}: {
  name: string;
  count: number;
  canDelete: boolean;
  onRename: (val: string) => void;
  onDelete: () => void;
}) {
  const [val, setVal] = useState(name);
  useEffect(() => setVal(name), [name]);

  return (
    <div className="cat-mgr-row">
      <input
        className="input"
        value={val}
        onChange={(e) => setVal(e.target.value)}
        onBlur={() => {
          if (val.trim() !== name) onRename(val.trim());
        }}
        style={{ flex: 1 }}
      />
      <span style={{ fontSize: 12, color: 'var(--ink-muted)', minWidth: 52, textAlign: 'right' }}>
        {count} 首
      </span>
      <button
        type="button"
        className="btn btn-danger-soft btn-sm"
        disabled={!canDelete}
        onClick={onDelete}
      >
        删除
      </button>
    </div>
  );
}
