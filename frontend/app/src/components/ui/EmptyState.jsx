import React from 'react';

export default function EmptyState({ icon = 'inbox', title, description, action }) {
  return (
    <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl flex flex-col items-center justify-center text-center gap-gutter-sm">
      <div className="w-12 h-12 rounded-full bg-light-surface-container-low text-light-on-surface-variant flex items-center justify-center">
        <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
          {icon}
        </span>
      </div>
      <h3 className="font-headline text-title-md text-light-on-surface">{title}</h3>
      {description && (
        <p className="font-body text-body-sm text-light-on-surface-variant max-w-md text-pretty">
          {description}
        </p>
      )}
      {action && <div className="mt-gutter-sm">{action}</div>}
    </div>
  );
}
