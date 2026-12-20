import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface LightboxDialogProps {
  src: string | null;
  caption?: string | null;
  onClose: () => void;
}

/**
 * Native <dialog> lightbox adhering to Modern Web Guidance:
 * showModal() + closedby="any" + Safari pointerdown/pointerup fallback.
 */
export function LightboxDialog({ src, caption, onClose }: LightboxDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (src) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [src]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => onClose();
    dialog.addEventListener('close', handleClose);

    // Fallback for browsers without <dialog closedby="any">
    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dialog.close();
    };
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="lightbox-title"
      className="w-fit max-w-[94vw] rounded-2xl surface-card shadow-2xl overflow-hidden"
    >
      {src && (
        <div className="flex flex-col max-h-[90dvh]">
          <div className="flex items-center justify-between gap-4 px-4 py-3 border-b border-[var(--border)] bg-[var(--surface-elevated)]">
            <h1 id="lightbox-title" className="text-sm font-semibold text-[var(--text)] truncate">
              真題原圖放大檢視
            </h1>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="關閉放大圖片"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)] transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="p-3 sm:p-5 overflow-auto flex items-center justify-center bg-black/25">
            <img
              src={src}
              alt={caption || '真題附圖'}
              className="max-h-[70dvh] max-w-[88vw] w-auto h-auto rounded-lg bg-white object-contain"
            />
          </div>
          {caption && (
            <p className="px-4 py-3 text-xs sm:text-sm text-[var(--text-muted)] border-t border-[var(--border)] leading-relaxed">
              {caption}
            </p>
          )}
        </div>
      )}
    </dialog>
  );
}
