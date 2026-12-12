import React from 'react';

export default function LoadingState({ message = 'Carregando...' }) {
  return (
    <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl flex items-center justify-center gap-gutter-sm font-body text-body-md text-light-on-surface-variant">
      <span className="material-symbols-outlined animate-spin text-light-primary" aria-hidden="true">
        progress_activity
      </span>
      <span>{message}</span>
    </div>
  );
}
