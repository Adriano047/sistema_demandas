import React, { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { listarChamados } from '../../api/chamados.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCatalogo } from '../../context/CatalogoContext.jsx';
import { isStatusFinal, ROLE_LABELS } from '../../utils/dominios.js';
import { getInitials } from '../../utils/formatters.js';

export default function Sidebar({ mobileOpen, onCloseMobile }) {
  const { user, logout } = useAuth();
  const { getSetorByCategoriaId } = useCatalogo();
  const navigate = useNavigate();
  const location = useLocation();

  const [counts, setCounts] = useState({
    meusEmAndamento: 0,
    atribuidos: 0,
    triagem: 0,
  });

  useEffect(() => {
    let active = true;
    if (!user) return undefined;

    listarChamados()
      .then((lista) => {
        if (!active || !Array.isArray(lista)) return;
        const meusEmAndamento = lista.filter(
          (c) => c.solicitanteId === user.id && !isStatusFinal(c.status)
        ).length;

        const atribuidos = lista.filter(
          (c) => c.responsavelId === user.id && !isStatusFinal(c.status)
        ).length;

        const triagemStatuses = ['ABERTO', 'EM_TRIAGEM', 'RESOLVIDO', 'AGUARDANDO_GESTOR'];
        const triagem = lista.filter((c) => {
          if (!triagemStatuses.includes(c.status)) return false;
          if (user.role === 'ADMIN') return true;
          if (user.role === 'GESTOR') {
            const setor = getSetorByCategoriaId(c.categoriaId);
            return setor && setor.id === user.setorId;
          }
          return false;
        }).length;

        setCounts({ meusEmAndamento, atribuidos, triagem });
      })
      .catch(() => {
        // Silencia falha de contagem auxiliar
      });

    return () => {
      active = false;
    };
  }, [user, getSetorByCategoriaId, location.pathname]);

  const role = user?.role;
  const isTecnico = role === 'TECNICO';
  const isGestorOrAdmin = role === 'GESTOR' || role === 'ADMIN';
  const isAdmin = role === 'ADMIN';

  const subtitleRole =
    role === 'GESTOR' && user?.setorNome
      ? `${user.setorNome} • Gestor`
      : ROLE_LABELS[role] || role || '';

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const navLinkClass = ({ isActive }) =>
    isActive
      ? 'flex items-center justify-between gap-gutter-sm px-gutter-sm py-gutter-sm rounded bg-light-surface-container-low text-light-primary font-label text-label-lg'
      : 'flex items-center justify-between gap-gutter-sm px-gutter-sm py-gutter-sm rounded text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface font-label text-label-lg transition-colors duration-state-change';

  const sidebarContent = (
    <aside className="w-64 h-full min-h-screen bg-light-surface-container-lowest border-r border-light-outline-variant flex flex-col justify-between p-gutter-md">
      <div className="flex flex-col gap-gutter-lg">
        <div className="flex items-center justify-between px-gutter-sm py-gutter-xs">
          <div className="flex items-center gap-gutter-sm">
            <div className="w-8 h-8 rounded bg-light-primary text-light-on-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                hub
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-title-md text-light-on-surface leading-tight">
                NexoOps
              </span>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Gestão de Chamados
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Fechar menu"
            className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-title-md">close</span>
          </button>
        </div>

        <nav className="flex flex-col gap-gutter-md" aria-label="Navegação principal">
          {/* Grupo Principal */}
          <details open className="group">
            <summary className="flex items-center justify-between px-gutter-sm py-gutter-xs cursor-pointer list-none font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant hover:text-light-on-surface">
              <span>Principal</span>
              <span
                className="material-symbols-outlined text-body-md transition-transform duration-state-change group-open:rotate-180"
                aria-hidden="true"
              >
                expand_more
              </span>
            </summary>
            <div className="mt-gutter-xs flex flex-col gap-gutter-xs">
              <NavLink to="/dashboard" onClick={onCloseMobile} className={navLinkClass}>
                <span className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    dashboard
                  </span>
                  <span>Visão geral</span>
                </span>
              </NavLink>

              <NavLink to="/chamados/novo" onClick={onCloseMobile} className={navLinkClass}>
                <span className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    add_circle
                  </span>
                  <span>Novo chamado</span>
                </span>
              </NavLink>

              <NavLink to="/chamados" end onClick={onCloseMobile} className={navLinkClass}>
                <span className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    list_alt
                  </span>
                  <span>Solicitados por mim</span>
                </span>
                {counts.meusEmAndamento > 0 && (
                  <span className="inline-flex items-center justify-center min-w-6 h-6 px-gutter-xs rounded-full bg-light-primary text-light-on-primary tabular-nums font-label text-label-md">
                    {counts.meusEmAndamento}
                  </span>
                )}
              </NavLink>
            </div>
          </details>

          {/* Grupo Atendimento (apenas TECNICO) */}
          {isTecnico && (
            <details open className="group">
              <summary className="flex items-center justify-between px-gutter-sm py-gutter-xs cursor-pointer list-none font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant hover:text-light-on-surface">
                <span>Atendimento</span>
                <span
                  className="material-symbols-outlined text-body-md transition-transform duration-state-change group-open:rotate-180"
                  aria-hidden="true"
                >
                  expand_more
                </span>
              </summary>
              <div className="mt-gutter-xs flex flex-col gap-gutter-xs">
                <NavLink to="/atendimento" onClick={onCloseMobile} className={navLinkClass}>
                  <span className="flex items-center gap-gutter-sm">
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      assignment
                    </span>
                    <span>Atribuídos a mim</span>
                  </span>
                  {counts.atribuidos > 0 && (
                    <span className="inline-flex items-center justify-center min-w-6 h-6 px-gutter-xs rounded-full bg-light-primary text-light-on-primary tabular-nums font-label text-label-md">
                      {counts.atribuidos}
                    </span>
                  )}
                </NavLink>
              </div>
            </details>
          )}

          {/* Grupo Gestão e Atendimento (GESTOR e ADMIN — sem Atribuídos a mim) */}
          {isGestorOrAdmin && (
            <details open className="group">
              <summary className="flex items-center justify-between px-gutter-sm py-gutter-xs cursor-pointer list-none font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant hover:text-light-on-surface">
                <span>Gestão e Atendimento</span>
                <span
                  className="material-symbols-outlined text-body-md transition-transform duration-state-change group-open:rotate-180"
                  aria-hidden="true"
                >
                  expand_more
                </span>
              </summary>
              <div className="mt-gutter-xs flex flex-col gap-gutter-xs">
                <NavLink to="/triagem" onClick={onCloseMobile} className={navLinkClass}>
                  <span className="flex items-center gap-gutter-sm">
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      fact_check
                    </span>
                    <span>Triagem</span>
                  </span>
                  {counts.triagem > 0 && (
                    <span className="inline-flex items-center justify-center min-w-6 h-6 px-gutter-xs rounded-full bg-light-primary text-light-on-primary tabular-nums font-label text-label-md">
                      {counts.triagem}
                    </span>
                  )}
                </NavLink>

                <NavLink to="/equipe" onClick={onCloseMobile} className={navLinkClass}>
                  <span className="flex items-center gap-gutter-sm">
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      groups
                    </span>
                    <span>Chamados da equipe</span>
                  </span>
                </NavLink>
              </div>
            </details>
          )}

          {/* Grupo Administração (ADMIN) */}
          {isAdmin && (
            <details open className="group">
              <summary className="flex items-center justify-between px-gutter-sm py-gutter-xs cursor-pointer list-none font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant hover:text-light-on-surface">
                <span>Administração</span>
                <span
                  className="material-symbols-outlined text-body-md transition-transform duration-state-change group-open:rotate-180"
                  aria-hidden="true"
                >
                  expand_more
                </span>
              </summary>
              <div className="mt-gutter-xs flex flex-col gap-gutter-xs">
                <NavLink to="/admin" end onClick={onCloseMobile} className={navLinkClass}>
                  <span className="flex items-center gap-gutter-sm">
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      manage_accounts
                    </span>
                    <span>Usuários e acessos</span>
                  </span>
                </NavLink>

                <NavLink to="/admin/setores" onClick={onCloseMobile} className={navLinkClass}>
                  <span className="flex items-center gap-gutter-sm">
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      domain
                    </span>
                    <span>Setores e categorias</span>
                  </span>
                </NavLink>
              </div>
            </details>
          )}
        </nav>
      </div>

      {/* User profile & logout */}
      <div className="pt-gutter-md border-t border-light-outline-variant flex items-center justify-between gap-gutter-sm px-gutter-xs">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <div className="w-9 h-9 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-label text-label-md shrink-0">
            {getInitials(user?.nome)}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-label text-label-md text-light-on-surface truncate">
              {user?.nome || 'Usuário'}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant truncate">
              {subtitleRole}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          title="Sair da plataforma"
          aria-label="Sair da plataforma"
          className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-error transition-colors duration-state-change shrink-0"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            logout
          </span>
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <div className="hidden lg:flex lg:w-64 lg:flex-col lg:shrink-0">{sidebarContent}</div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-light-scrim/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-50 flex">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
