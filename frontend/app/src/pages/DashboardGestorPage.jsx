import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { listarChamados } from '../api/chamados.js';
import { listarUsuarios } from '../api/usuarios.js';
import AppShell from '../components/layout/AppShell.jsx';
import AlertMessage from '../components/ui/AlertMessage.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCatalogo } from '../context/CatalogoContext.jsx';
import { isStatusFinal } from '../utils/dominios.js';
import { formatProtocolo } from '../utils/formatters.js';

export default function DashboardGestorPage() {
  const { user } = useAuth();
  const { getSetorByCategoriaId, loading: catalogoLoading } = useCatalogo();
  const [chamados, setChamados] = useState([]);
  const [tecnicos, setTecnicos] = useState([]);
  const [loadingDados, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isAdmin = user?.role === 'ADMIN';
  // O recorte do gestor depende do setor de cada categoria (catálogo).
  const loading = loadingDados || (!isAdmin && catalogoLoading);

  useEffect(() => {
    let active = true;
    setLoading(true);

    const usuariosPromise = isAdmin
      ? listarUsuarios({ role: 'TECNICO', limit: 100 })
      : user?.setorId
        ? listarUsuarios({ role: 'TECNICO', setorId: user.setorId, limit: 100 })
        : Promise.resolve({ data: [] });

    Promise.all([listarChamados(), usuariosPromise])
      .then(([chamadosData, usuariosResp]) => {
        if (!active) return;
        const allChamados = Array.isArray(chamadosData) ? chamadosData : [];
        const scopedChamados = isAdmin
          ? allChamados
          : allChamados.filter((c) => {
              const setor = getSetorByCategoriaId(c.categoriaId);
              return setor && setor.id === user?.setorId;
            });

        setChamados(scopedChamados);

        const listaTec = Array.isArray(usuariosResp?.data) ? usuariosResp.data : [];
        setTecnicos(listaTec.filter((u) => u.ativo));
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Erro ao carregar dados do dashboard.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isAdmin, user?.setorId, getSetorByCategoriaId]);

  const metrics = useMemo(() => {
    const filaTriagem = chamados.filter((c) => c.status === 'ABERTO' || c.status === 'EM_TRIAGEM');
    const atribuidos = chamados.filter((c) => c.status === 'ATRIBUIDO');
    const emAtendimento = chamados.filter(
      (c) => c.status === 'EM_ANDAMENTO' || c.status === 'PENDENTE'
    );
    const validacoesPendentes = chamados.filter(
      (c) => c.status === 'RESOLVIDO' || c.status === 'AGUARDANDO_GESTOR'
    );

    const distinctTechs = new Set(
      emAtendimento.map((c) => c.responsavelId).filter((id) => id !== null && id !== undefined)
    ).size;

    const filaPrioritaria = [...filaTriagem, ...validacoesPendentes].slice(0, 8);

    const cargaTecnicos = tecnicos.map((tec) => {
      const ativosCount = chamados.filter(
        (c) => c.responsavelId === tec.id && !isStatusFinal(c.status)
      ).length;
      return { ...tec, ativosCount };
    });

    return {
      filaTriagem,
      atribuidos,
      emAtendimento,
      distinctTechs,
      validacoesPendentes,
      filaPrioritaria,
      cargaTecnicos,
    };
  }, [chamados, tecnicos]);

  const pageTitle = isAdmin
    ? 'Dashboard Administrativo — Visão Geral'
    : `Dashboard do Gestor · ${user?.setorNome || 'Setor'}`;

  const pageSubtitle = isAdmin
    ? 'Visão consolidada de chamados, triagem e distribuição operacional'
    : 'Triagem, atribuição à equipe e validação de entregas do setor';

  return (
    <AppShell
      title={pageTitle}
      subtitle={pageSubtitle}
      actions={
        <div className="flex flex-wrap items-center gap-gutter-sm">
          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                admin_panel_settings
              </span>
              <span className="font-label text-label-lg">Painel administrativo</span>
            </Link>
          )}
          <Link
            to="/triagem"
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              fact_check
            </span>
            <span className="font-label text-label-lg">Iniciar triagem</span>
          </Link>
        </div>
      }
    >
      {error && <AlertMessage variant="error" message={error} onClose={() => setError('')} />}

      {/* KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch">
        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm shadow-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-md text-light-on-surface-variant">
              Fila de triagem
            </h2>
            <span
              className="material-symbols-outlined text-warning text-title-lg"
              aria-hidden="true"
            >
              inbox
            </span>
          </header>
          <div className="flex items-center gap-gutter-sm">
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {loading ? '—' : metrics.filaTriagem.length}
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              novos chamados
            </span>
          </div>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm shadow-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-md text-light-on-surface-variant">Atribuídos</h2>
            <span
              className="material-symbols-outlined text-light-primary text-title-lg"
              aria-hidden="true"
            >
              assignment_ind
            </span>
          </header>
          <div className="flex items-center gap-gutter-sm">
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {loading ? '—' : metrics.atribuidos.length}
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              com técnico definido
            </span>
          </div>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm shadow-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-md text-light-on-surface-variant">
              Em atendimento
            </h2>
            <span className="material-symbols-outlined text-info text-title-lg" aria-hidden="true">
              engineering
            </span>
          </header>
          <div className="flex items-center gap-gutter-sm">
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {loading ? '—' : metrics.emAtendimento.length}
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              com {metrics.distinctTechs}{' '}
              {metrics.distinctTechs === 1 ? 'atendente' : 'atendentes'}
            </span>
          </div>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm shadow-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-md text-light-on-surface-variant">
              Validações pendentes
            </h2>
            <span
              className="material-symbols-outlined text-success text-title-lg"
              aria-hidden="true"
            >
              verified
            </span>
          </header>
          <div className="flex items-center gap-gutter-sm">
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {loading ? '—' : metrics.validacoesPendentes.length}
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              prontos para aceite
            </span>
          </div>
        </article>
      </section>

      {/* Sector queue & technician load */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-start">
        <section className="lg:col-span-2 flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Fila prioritária do setor
            </h2>
            <Link to="/triagem" className="font-label text-label-lg text-light-primary hover:underline">
              Abrir tela de triagem
            </Link>
          </div>

          {loading ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">
              Carregando fila...
            </div>
          ) : metrics.filaPrioritaria.length === 0 ? (
            <EmptyState
              icon="fact_check"
              title="Nenhum chamado aguardando triagem ou validação"
              description="Todos os chamados do setor já foram triados ou encerrados."
            />
          ) : (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                    <tr>
                      <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                        Protocolo
                      </th>
                      <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                        Título
                      </th>
                      <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                        Etapa
                      </th>
                      <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant text-right">
                        Ação
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant">
                    {metrics.filaPrioritaria.map((c) => {
                      const isTriagem = c.status === 'ABERTO' || c.status === 'EM_TRIAGEM';
                      return (
                        <tr
                          key={c.id}
                          className="hover:bg-light-surface-container-low transition-colors duration-state-change"
                        >
                          <td className="px-gutter-md py-gutter-md font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">
                            {formatProtocolo(c)}
                          </td>
                          <td className="px-gutter-md py-gutter-md font-body text-body-md text-light-on-surface">
                            {c.titulo}
                          </td>
                          <td className="px-gutter-md py-gutter-md">
                            {isTriagem ? (
                              <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-warning-container text-on-warning-container font-label text-label-md whitespace-nowrap">
                                Triagem pendente
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-md whitespace-nowrap">
                                Validar entrega
                              </span>
                            )}
                          </td>
                          <td className="px-gutter-md py-gutter-md text-right whitespace-nowrap">
                            <Link
                              to={`/triagem?chamadoId=${c.id}`}
                              className="font-label text-label-md text-light-primary hover:underline whitespace-nowrap"
                            >
                              {isTriagem ? 'Validar e atribuir' : 'Revisar resolução'}
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>

        <aside className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <h2 className="font-headline text-title-lg text-light-on-surface">
            Carga de técnicos / atendentes
          </h2>
          {loading ? (
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Carregando equipe...
            </p>
          ) : metrics.cargaTecnicos.length === 0 ? (
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Nenhum técnico ativo encontrado para este setor.
            </p>
          ) : (
            <ul className="flex flex-col gap-gutter-md">
              {metrics.cargaTecnicos.map((tec, idx) => (
                <li
                  key={tec.id}
                  className={`flex items-center justify-between gap-gutter-sm ${
                    idx < metrics.cargaTecnicos.length - 1
                      ? 'pb-gutter-sm border-b border-light-outline-variant'
                      : ''
                  }`}
                >
                  <div>
                    <p className="font-label text-label-lg text-light-on-surface">{tec.nome}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {tec.setorNome ? `${tec.setorNome} • Técnico` : 'Técnico / Atendente'}
                    </p>
                  </div>
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                    {tec.ativosCount} {tec.ativosCount === 1 ? 'ativo' : 'ativos'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </AppShell>
  );
}
