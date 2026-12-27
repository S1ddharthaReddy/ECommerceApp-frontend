import { X } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';

/** Native dialog: focus trapping and Escape come from the browser. Mount it to open it. */
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      aria-label={title}
      className="m-auto max-h-[90dvh] w-[min(32rem,calc(100%-2rem))] overflow-y-auto rounded-xl border border-line bg-surface p-5 text-ink backdrop:bg-ink/40"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-semibold">{title}</h2>
        <button onClick={onClose} aria-label="Close" className="text-muted hover:text-ink"><X className="size-5" /></button>
      </div>
      {children}
    </dialog>
  );
}
