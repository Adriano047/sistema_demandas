import React from 'react';

const VARIANT_STYLES = {
  error: {
    container: 'bg-light-error-container text-light-on-error-container border-light-outline-variant',
    icon: 'error',
  },
  success: {
    container: 'bg-success-container text-on-success-container border-light-outline-variant',
    icon: 'check_circle',
  },
  warning: {
    container: 'bg-warning-container text-on-warning-container border-light-outline-variant',
    icon: 'info',
  },
  info: {
    container: 'bg-info-container text-on-info-container border-light-outline-variant',
    icon: 'info',
  },
};

export default function AlertMessage({ variant = 'info', title, message, onClose }) {
  if (!title && !message) return null;
  const style = VARIANT_STYLES[variant] || VARIANT_STYLES.info;

  return (
    <div
      role="alert"
      className={`rounded-md border p-gutter-md flex items-start justify-between gap-gutter-md ${style.container}`}
    >
      <div className="flex items-start gap-gutter-sm">
        <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">
          {style.icon}
        </span>
        <div className="flex flex-col gap-gutter-xs">
          {title && <p className="font-label text-label-lg">{title}</p>}
          {message && <p className="font-body text-body-sm text-pretty">{message}</p>}
        </div>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar aviso"
          className="p-gutter-xs rounded hover:opacity-80 shrink-0"
        >
          <span className="material-symbols-outlined text-title-md">close</span>
        </button>
      )}
    </div>
  );
}
