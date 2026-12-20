import { useEffect, useRef, useState } from 'react';
import { Download, Keyboard, Moon, RotateCcw, Sun, Upload, X } from 'lucide-react';
import type { SubjectId } from '../types/quiz';

interface SyncModalProps {
  open: boolean;
  onClose: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onExport: () => void;
  onImport: (text: string) => { ok: boolean; message: string };
  onReset: (scope: 'all' | SubjectId) => void;
}

export function SyncModal({
  open,
  onClose,
  theme,
  onToggleTheme,
  onExport,
  onImport,
  onReset,
}: SyncModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      setStatus(null);
      setConfirmReset(false);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => onClose();
    dialog.addEventListener('close', handleClose);
    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onDown = (e: PointerEvent) => { pressedOutside = isOutside(e); };
    const onUp = (e: PointerEvent) => { if (pressedOutside && isOutside(e)) dialog.close(); };
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('pointerdown', onDown);
      dialog.addEventListener('pointerup', onUp);
    }
    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, [onClose]);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = onImport(text);
    setStatus(res);
    e.target.value = '';
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="sync-modal-title"
      className="w-[min(92vw,520px)] rounded-2xl surface-card shadow-2xl overflow-hidden"
    >
      <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)] bg-[var(--surface-elevated)]">
        <h1 id="sync-modal-title" className="text-base font-bold text-[var(--text)]">
          設定、熱鍵與跨裝置進度同步
        </h1>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="關閉設定視窗"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="p-5 space-y-5 max-h-[75dvh] overflow-auto">
        {/* Theme toggle */}
        <section className="flex items-center justify-between gap-4 rounded-xl surface-elevated p-4">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text)]">畫面配色模式</h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">預設為極簡暗黑低藍光護眼主題</p>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold border border-[var(--border-strong)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] transition-colors"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-[var(--amber)]" /> : <Moon className="h-4 w-4 text-[var(--cyan)]" />}
            {theme === 'dark' ? '切換淺色' : '切換深色'}
          </button>
        </section>

        {/* Export / Import */}
        <section className="space-y-2.5">
          <h2 className="text-sm font-semibold text-[var(--text)]">跨裝置同步（JSON 備份）</h2>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            所有作答紀錄、錯題本、收藏與模擬考成績皆自動保存在此瀏覽器 `localStorage`。換手機或電腦時，匯出後再匯入即可無縫合併。
          </p>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={onExport}
              className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold bg-[var(--cyan)] text-slate-950 hover:opacity-90 transition-opacity"
            >
              <Download className="h-4 w-4" />
              匯出進度 JSON
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors"
            >
              <Upload className="h-4 w-4" />
              匯入並合併
            </button>
            <input ref={fileRef} type="file" accept="application/json,.json" onChange={handleFile} className="hidden" />
          </div>
          {status && (
            <p
              className="text-xs font-medium rounded-lg px-3 py-2 border"
              style={{
                backgroundColor: status.ok ? 'var(--emerald-soft)' : 'var(--rose-soft)',
                borderColor: status.ok ? 'var(--emerald-border)' : 'var(--rose-border)',
                color: status.ok ? 'var(--emerald)' : 'var(--rose)',
              }}
            >
              {status.message}
            </p>
          )}
        </section>

        {/* Keyboard shortcuts */}
        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-[var(--text)] flex items-center gap-2">
            <Keyboard className="h-4 w-4 text-[var(--cyan)]" />
            電腦鍵盤快刷熱鍵
          </h2>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {[
              ['1–7 / A–G', '作答選項'],
              ['Space', '閃卡翻面 / 展開詳解'],
              ['← / →', '上一題 / 下一題'],
              ['B', '加入 / 取消收藏'],
              ['F', '放大檢視真題附圖'],
              ['Esc', '關閉燈箱或視窗'],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-2 rounded-lg surface-elevated px-3 py-2">
                <kbd className="font-mono-num rounded bg-[var(--surface)] border border-[var(--border-strong)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--cyan)]">
                  {k}
                </kbd>
                <span className="text-[var(--text-muted)]">{v}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Reset zone */}
        <section className="border-t border-[var(--border)] pt-4">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 text-xs font-medium text-[var(--rose)] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              清空本機所有刷題進度
            </button>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl p-3 border border-[var(--rose-border)] bg-[var(--rose-soft)]">
              <span className="text-xs font-semibold text-[var(--rose)]">確定清空全部作答與錯題本？建議先匯出備份。</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  autoFocus
                  onClick={() => setConfirmReset(false)}
                  className="rounded-lg px-3 py-1.5 text-xs font-semibold bg-[var(--surface)] border border-[var(--border-strong)] text-[var(--text)]"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onReset('all');
                    setConfirmReset(false);
                    setStatus({ ok: true, message: '已重置本機全部刷題進度。' });
                  }}
                  className="rounded-lg px-3 py-1.5 text-xs font-semibold bg-rose-600 text-white hover:bg-rose-500"
                >
                  確定清空
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </dialog>
  );
}
