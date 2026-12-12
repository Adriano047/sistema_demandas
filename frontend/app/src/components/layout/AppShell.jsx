import React, { useState } from 'react';
import { useCatalogo } from '../../context/CatalogoContext.jsx';
import AlertMessage from '../ui/AlertMessage.jsx';
import Header from './Header.jsx';
import Sidebar from './Sidebar.jsx';

export default function AppShell({
  title,
  subtitle,
  backTo,
  backLabel,
  badges,
  actions,
  maxWidth = 'max-w-6xl',
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { error: catalogoError, reloadCatalogo } = useCatalogo();

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface text-light-on-surface">
      <Sidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          title={title}
          subtitle={subtitle}
          backTo={backTo}
          backLabel={backLabel}
          badges={badges}
          actions={actions}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />
        <main className={`flex-1 p-gutter-lg ${maxWidth} w-full mx-auto flex flex-col gap-gutter-lg`}>
          {catalogoError && (
            <div className="flex flex-col gap-gutter-xs">
              <AlertMessage
                variant="error"
                title="Setores e categorias não carregados"
                message={catalogoError}
              />
              <button
                type="button"
                onClick={reloadCatalogo}
                className="self-start font-label text-label-md text-light-primary hover:underline"
              >
                Tentar novamente
              </button>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
