import React, { useEffect } from 'react';

export default function Modal({ open, title, subtitle, onClose, children, maxWidth = 'max-w-lg' }) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/40 p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className={`w-full ${maxWidth} bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-lg overflow-hidden`}
      >
        <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-start justify-between gap-gutter-md">
          <div>
            <h2 id="modal-title" className="font-headline text-title-lg text-light-on-surface">
              {title}
            </h2>
            {subtitle && (
              <p className="font-body text-body-sm text-light-on-surface-variant mt-gutter-xs">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela"
            className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface"
          >
            <span className="material-symbols-outlined text-title-md">close</span>
          </button>
        </div>
        <div className="p-gutter-lg">{children}</div>
      </div>
    </div>
  );
}
