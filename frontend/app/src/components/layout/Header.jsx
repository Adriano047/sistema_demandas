import React from 'react';
import { Link } from 'react-router-dom';

export default function Header({
  title,
  subtitle,
  backTo,
  backLabel = 'Voltar',
  badges,
  actions,
  onOpenMobileMenu,
}) {
  return (
    <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
      <div className="flex items-center gap-gutter-sm min-w-0">
        <button
          type="button"
          aria-label="Abrir menu"
          onClick={onOpenMobileMenu}
          className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant text-light-on-surface shrink-0"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            menu
          </span>
        </button>

        {backTo && (
          <Link
            to={backTo}
            aria-label={backLabel}
            className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
          </Link>
        )}

        <div className="min-w-0">
          {badges && <div className="flex items-center gap-gutter-sm flex-wrap mb-gutter-xs">{badges}</div>}
          <h1 className="font-headline text-headline-md text-light-on-surface truncate">{title}</h1>
          {subtitle && (
            <p className="font-body text-body-sm text-light-on-surface-variant">{subtitle}</p>
          )}
        </div>
      </div>

      {actions && <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">{actions}</div>}
    </header>
  );
}
