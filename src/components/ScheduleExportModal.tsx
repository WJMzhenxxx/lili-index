import { useEffect, useRef, useState } from 'react';
import { getCachedImages, preloadAssets } from '../assetsMap';
import type { PosterArtKey, ScheduleData, SchedulePosterLayout } from '../types';
import { downloadCanvasPng } from '../utils/helpers';
import { renderSchedulePosterCanvas } from '../utils/posterRenderer';

interface ScheduleExportModalProps {
  open: boolean;
  schedule: ScheduleData;
  onClose: () => void;
  onToast: (msg: string) => void;
}

export function ScheduleExportModal({
  open,
  schedule,
  onClose,
  onToast,
}: ScheduleExportModalProps) {
  const [layout, setLayout] = useState<SchedulePosterLayout>('landscape');
  const [artKey, setArtKey] = useState<PosterArtKey>('standing');
  const [previewUrl, setPreviewUrl] = useState('');
  const [dimText, setDimText] = useState('1920 × 1080 PNG');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const render = async () => {
      const imgs = Object.keys(getCachedImages()).length
        ? getCachedImages()
        : await preloadAssets();
      if (cancelled) return;
      const canvas = renderSchedulePosterCanvas(schedule, imgs, layout, artKey);
      canvasRef.current = canvas;
      setDimText(`${canvas.width} × ${canvas.height} PNG`);
      setPreviewUrl(canvas.toDataURL('image/png'));
    };
    void render();
    return () => {
      cancelled = true;
    };
  }, [open, schedule, layout, artKey]);

  if (!open) return null;

  const handleDownload = () => {
    const safeRange = (schedule.range || '周表').replace(/[\\/:*?"<>|\s]+/g, '_');
    downloadCanvasPng(canvasRef.current, `里莎织_周表_${safeRange}.png`);
    onToast('高清周表图已开始下载 🐾');
  };

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal modal-wide">
        <div className="modal-header">
          <div className="modal-title">导出高清周表图</div>
          <button type="button" className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="modal-body">
          <div className="export-controls">
            <div className="export-control-item">
              <span>海报版式：</span>
              <select
                value={layout}
                onChange={(e) => setLayout(e.target.value as SchedulePosterLayout)}
              >
                <option value="landscape">横版海报 16:9（1920×1080 · 推荐）</option>
                <option value="portrait">竖版动态图 3:4（1200×1600 · 手机友好）</option>
              </select>
            </div>
            <div className="export-control-item">
              <span>展示插画：</span>
              <select
                value={artKey}
                onChange={(e) => setArtKey(e.target.value as PosterArtKey)}
              >
                <option value="standing">角色立绘（蔷薇小狐狸）</option>
                <option value="chibi">Q版萌图（透明挂件款）</option>
                <option value="bedroom">卧床插画（治愈氛围）</option>
              </select>
            </div>
            <div className="export-control-item">
              <span style={{ color: 'var(--ink-muted)', fontSize: 12 }}>{dimText}</span>
            </div>
          </div>
          <div className="preview-stage">
            {previewUrl && <img src={previewUrl} alt="周表海报预览" />}
          </div>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-soft" onClick={onClose}>
            关闭
          </button>
          <button type="button" className="btn btn-rose" onClick={handleDownload}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            下载高清 PNG
          </button>
        </div>
      </div>
    </div>
  );
}
