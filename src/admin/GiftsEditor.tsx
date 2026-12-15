import { useEffect, useRef, useState } from 'react';
import { resolveGiftImage } from '../components/GiftsSection';
import type {
  GiftFrameStyle,
  GiftPillTone,
  GiftsData,
  GiftShowcaseItem,
  GiftTierItem,
  GiftTierStyle,
} from '../types';

const PRESET_IMAGES = [
  { key: 'badge', label: '内置：Q版吧唧头像' },
  { key: 'bedroom', label: '内置：卧床插画' },
  { key: 'chibi', label: '内置：Q版全身挂件' },
  { key: 'standing', label: '内置：角色立绘' },
] as const;

function compressImageToDataUrl(file: File, maxDim = 560): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('读取图片失败'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('无法解析该图片文件'));
      img.onload = () => {
        let { naturalWidth: w, naturalHeight: h } = img;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.max(1, Math.round(w * ratio));
          h = Math.max(1, Math.round(h * ratio));
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas 不可用'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const webp = canvas.toDataURL('image/webp', 0.84);
        if (webp.startsWith('data:image/webp')) {
          resolve(webp);
        } else {
          resolve(canvas.toDataURL('image/jpeg', 0.86));
        }
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

interface GiftsEditPanelProps {
  gifts: GiftsData;
  onChangeMeta: (patch: Partial<GiftsData>) => void;
  onAddShowcase: () => void;
  onAddTier: () => void;
  onExportJson: () => void;
  onImportJson: () => void;
  onReset: () => void;
}

export function GiftsEditPanel({
  gifts,
  onChangeMeta,
  onAddShowcase,
  onAddTier,
  onExportJson,
  onImportJson,
  onReset,
}: GiftsEditPanelProps) {
  return (
    <div className="schedule-edit-panel">
      <div className="edit-panel-grid">
        <div className="field-group">
          <label>顶部副标（月份 / 限定）</label>
          <input
            className="input"
            type="text"
            value={gifts.kicker}
            onChange={(e) => onChangeMeta({ kicker: e.target.value })}
            placeholder="例如：GIFT COLLECTION · 12月限定"
          />
        </div>
        <div className="field-group">
          <label>右侧胶囊标签</label>
          <input
            className="input"
            type="text"
            value={gifts.badgeText}
            onChange={(e) => onChangeMeta({ badgeText: e.target.value })}
            placeholder="例如：蔷薇小狐狸 · 里莎织"
          />
        </div>
        <div className="field-group">
          <label>右侧清单标题</label>
          <input
            className="input"
            type="text"
            value={gifts.checklistTitle}
            onChange={(e) => onChangeMeta({ checklistTitle: e.target.value })}
            placeholder="例如：航海礼物清单"
          />
        </div>
        <div className="field-group">
          <label>清单底部感谢语</label>
          <input
            className="input"
            type="text"
            value={gifts.thanks}
            onChange={(e) => onChangeMeta({ thanks: e.target.value })}
            placeholder="例如：感谢每一次停靠与同行"
          />
        </div>
      </div>

      <div className="field-group" style={{ marginBottom: 12 }}>
        <label>展示区底部寄语</label>
        <input
          className="input"
          type="text"
          value={gifts.quote}
          onChange={(e) => onChangeMeta({ quote: e.target.value })}
          placeholder="例如：把这一程的喜欢，做成可以收藏的礼物"
        />
      </div>

      <div className="edit-panel-footer">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-rose btn-sm" onClick={onAddShowcase}>
            + 新增展示礼物
          </button>
          <button type="button" className="btn btn-mint btn-sm" onClick={onAddTier}>
            + 新增清单档位
          </button>
          <button type="button" className="btn btn-soft btn-sm" onClick={onExportJson}>
            备份航海回馈 JSON
          </button>
          <button type="button" className="btn btn-soft btn-sm" onClick={onImportJson}>
            导入 JSON
          </button>
          <button type="button" className="btn btn-danger-soft btn-sm" onClick={onReset}>
            恢复仓库版本
          </button>
        </div>
        <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
          提示：点击下方任意展示礼物或清单档位即可修改，支持上传新礼物图
        </span>
      </div>
    </div>
  );
}

interface GiftShowcaseModalProps {
  open: boolean;
  editingItem: GiftShowcaseItem | null;
  onClose: () => void;
  onSave: (item: GiftShowcaseItem) => void;
  onToast: (msg: string) => void;
}

export function GiftShowcaseModal({
  open,
  editingItem,
  onClose,
  onSave,
  onToast,
}: GiftShowcaseModalProps) {
  const [frame, setFrame] = useState<GiftFrameStyle>('circle');
  const [image, setImage] = useState('badge');
  const [pill, setPill] = useState('');
  const [pillTone, setPillTone] = useState<GiftPillTone>('p1');
  const [desc, setDesc] = useState('');
  const uploadRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    if (editingItem) {
      setFrame(editingItem.frame);
      setImage(editingItem.image);
      setPill(editingItem.pill);
      setPillTone(editingItem.pillTone);
      setDesc(editingItem.desc);
    } else {
      setFrame('circle');
      setImage('badge');
      setPill('');
      setPillTone('p1');
      setDesc('');
    }
  }, [open, editingItem]);

  if (!open) return null;

  const isPreset = PRESET_IMAGES.some((p) => p.key === image);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file, 560);
      setImage(dataUrl);
      onToast('礼物预览图已压缩载入 ✨');
    } catch (err) {
      onToast(err instanceof Error ? err.message : '图片处理失败');
    }
  };

  const handleSubmit = () => {
    const trimmedPill = pill.trim();
    if (!trimmedPill) return;
    onSave({
      id: editingItem?.id || `g_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      frame,
      image: image.trim() || 'badge',
      pill: trimmedPill,
      pillTone,
      desc: desc.trim(),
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
          <div className="modal-title">{editingItem ? '编辑展示礼物' : '新增展示礼物'}</div>
          <button type="button" className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="modal-body">
          <div className="gift-img-preview-row">
            <img className="gift-img-thumb" src={resolveGiftImage(image)} alt="礼物预览" />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <select
                className="select"
                value={isPreset ? image : '__custom__'}
                onChange={(e) => {
                  if (e.target.value !== '__custom__') setImage(e.target.value);
                }}
              >
                {PRESET_IMAGES.map((p) => (
                  <option key={p.key} value={p.key}>
                    {p.label}
                  </option>
                ))}
                {!isPreset && <option value="__custom__">自定义图片（已上传 / URL）</option>}
              </select>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-mint btn-sm"
                  onClick={() => {
                    if (uploadRef.current) {
                      uploadRef.current.value = '';
                      uploadRef.current.click();
                    }
                  }}
                >
                  上传本地图片
                </button>
                <span style={{ fontSize: 11.5, color: 'var(--ink-muted)', alignSelf: 'center' }}>
                  自动压缩为轻量 WebP
                </span>
              </div>
              <input
                ref={uploadRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => {
                  void handleUpload(e);
                }}
              />
            </div>
          </div>

          <div className="field-group">
            <label>或直接填写外链图片 URL（选填）</label>
            <input
              className="input"
              type="text"
              value={isPreset || image.startsWith('data:') ? '' : image}
              onChange={(e) => setImage(e.target.value || 'badge')}
              placeholder="https://...（留空则使用上方内置/已上传图片）"
            />
          </div>

          <div className="field-group">
            <label>礼物胶囊标题 *</label>
            <input
              className="input"
              type="text"
              value={pill}
              onChange={(e) => setPill(e.target.value)}
              placeholder="例如：当月舰长礼物 · 吧唧"
            />
          </div>

          <div className="field-group">
            <label>下方说明文字</label>
            <input
              className="input"
              type="text"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="例如：吧唧 + 点歌月卡"
            />
          </div>

          <div className="form-row-2">
            <div className="field-group">
              <label>展示相框样式</label>
              <select
                className="select"
                value={frame}
                onChange={(e) => setFrame(e.target.value as GiftFrameStyle)}
              >
                <option value="circle">圆形吧唧框</option>
                <option value="polaroid">倾斜拍立得色纸框</option>
                <option value="keychain">圆角亚克力挂件框</option>
              </select>
            </div>
            <div className="field-group">
              <label>胶囊配色</label>
              <select
                className="select"
                value={pillTone}
                onChange={(e) => setPillTone(e.target.value as GiftPillTone)}
              >
                <option value="p1">深蔷薇（主推）</option>
                <option value="p2">柔粉玻璃</option>
                <option value="p3">薄荷绿玻璃</option>
              </select>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-soft" onClick={onClose}>
            取消
          </button>
          <button
            type="button"
            className="btn btn-rose"
            disabled={!pill.trim()}
            onClick={handleSubmit}
          >
            保存礼物
          </button>
        </div>
      </div>
    </div>
  );
}

interface GiftTierModalProps {
  open: boolean;
  editingTier: GiftTierItem | null;
  defaultNum: string;
  onClose: () => void;
  onSave: (tier: GiftTierItem) => void;
}

export function GiftTierModal({
  open,
  editingTier,
  defaultNum,
  onClose,
  onSave,
}: GiftTierModalProps) {
  const [num, setNum] = useState(defaultNum);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [style, setStyle] = useState<GiftTierStyle>('default');

  useEffect(() => {
    if (!open) return;
    if (editingTier) {
      setNum(editingTier.num);
      setTitle(editingTier.title);
      setDesc(editingTier.desc);
      setStyle(editingTier.style);
    } else {
      setNum(defaultNum);
      setTitle('');
      setDesc('');
      setStyle('default');
    }
  }, [open, editingTier, defaultNum]);

  if (!open) return null;

  const handleSubmit = () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;
    onSave({
      id: editingTier?.id || `t_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      num: num.trim() || defaultNum,
      title: trimmedTitle,
      desc: desc.trim(),
      style,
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
          <div className="modal-title">{editingTier ? '编辑清单档位' : '新增清单档位'}</div>
          <button type="button" className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="modal-body">
          <div className="form-row-2">
            <div className="field-group">
              <label>序号</label>
              <input
                className="input"
                type="text"
                value={num}
                onChange={(e) => setNum(e.target.value)}
                placeholder="例如：01"
              />
            </div>
            <div className="field-group">
              <label>卡片样式</label>
              <select
                className="select"
                value={style}
                onChange={(e) => setStyle(e.target.value as GiftTierStyle)}
              >
                <option value="rose">蔷薇粉高亮（当月基础礼）</option>
                <option value="default">纯净玻璃（常规追加档）</option>
                <option value="mint">薄荷绿高亮（提督 / 总督礼）</option>
              </select>
            </div>
          </div>

          <div className="field-group">
            <label>档位标题 *</label>
            <input
              className="input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例如：二十舰追加"
            />
          </div>

          <div className="field-group">
            <label>档位内容（支持换行写多条）</label>
            <textarea
              className="textarea"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder={'例如：\n舰长礼 ALL IN\n+ 定制投稿\n+ 神秘礼物'}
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
            disabled={!title.trim()}
            onClick={handleSubmit}
          >
            保存档位
          </button>
        </div>
      </div>
    </div>
  );
}
