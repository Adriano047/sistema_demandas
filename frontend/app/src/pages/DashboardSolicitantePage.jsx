import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { listarChamados } from '../api/chamados.js';
import AppShell from '../components/layout/AppShell.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import AlertMessage from '../components/ui/AlertMessage.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCatalogo } from '../context/CatalogoContext.jsx';
import { isStatusFinal } from '../utils/dominios.js';
import { formatDate, formatProtocolo } from '../utils/formatters.js';

export default function DashboardSolicitantePage() {
  const { user } = useAuth();
  const { getSetorByCategoriaId } = useCatalogo();
  const [chamados, setChamados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    listarChamados()
      .then((data) => {
        if (!active) return;
        const lista = Array.isArray(data) ? data : [];
        setChamados(lista.filter((c) => c.solicitanteId === user?.id));
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Erro ao carregar seus chamados.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.id]);

  const metrics = useMemo(() => {
    const pendentes = chamados.filter((c) => c.status === 'PENDENTE');
    const emAndamento = chamados.filter(
      (c) => !isStatusFinal(c.status) && c.status !== 'PENDENTE'
    );
    const encerrados = chamados.filter((c) => isStatusFinal(c.status));

    const recentes = [...chamados]
      .sort((a, b) => {
        const dA = a.ultimaAtualizacao || a.dataAbertura || '';
        const dB = b.ultimaAtualizacao || b.dataAbertura || '';
        if (dB !== dA) return dB.localeCompare(dA);
        return (b.id ?? 0) - (a.id ?? 0);
      })
      .slice(0, 5);

    return { pendentes, emAndamento, encerrados, recentes };
  }, [chamados]);

  const firstPending = metrics.pendentes[0] || null;

  return (
    <AppShell
      title="Dashboard do Solicitante"
      subtitle="Acompanhe suas solicitações e abra novos atendimentos internos"
      actions={
        <Link
          to="/chamados/novo"
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change ease-state-change"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            add
          </span>
          <span className="font-label text-label-lg">Abrir chamado</span>
        </Link>
      }
    >
      {error && <AlertMessage variant="error" message={error} onClose={() => setError('')} />}

      {!loading && metrics.pendentes.length > 0 && firstPending && (
        <section className="bg-warning-container border border-light-outline-variant rounded-md p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div className="flex items-start sm:items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined text-on-warning-container text-title-lg shrink-0"
              aria-hidden="true"
            >
              info
            </span>
            <div>
              <p className="font-label text-label-lg text-on-warning-container">
                {metrics.pendentes.length}{' '}
                {metrics.pendentes.length === 1
                  ? 'chamado devolvido para complementação'
                  : 'chamados devolvidos para complementação'}
              </p>
              <p className="font-body text-body-sm text-on-warning-container">
                {formatProtocolo(firstPending)} aguarda informações adicionais para seguir com o
                atendimento.
              </p>
            </div>
          </div>
          <Link
            to={`/chamados/${firstPending.id}`}
            className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-md shrink-0 hover:bg-light-surface-container-low text-center"
          >
            Responder agora
          </Link>
        </section>
      )}

      {/* KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md items-stretch">
        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm shadow-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-md text-light-on-surface-variant">
              Chamados em andamento
            </h2>
            <span
              className="material-symbols-outlined text-light-primary text-title-lg"
              aria-hidden="true"
            >
              confirmation_number
            </span>
          </header>
          <div className="flex items-baseline gap-gutter-sm">
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {loading ? '—' : metrics.emAndamento.length}
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              abertos ou em execução
            </span>
          </div>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm shadow-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-md text-light-on-surface-variant">
              Aguardando retorno
            </h2>
            <span
              className="material-symbols-outlined text-warning text-title-lg"
              aria-hidden="true"
            >
              pending_actions
            </span>
          </header>
          <div className="flex items-baseline gap-gutter-sm">
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {loading ? '—' : metrics.pendentes.length}
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              complementação
            </span>
          </div>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm shadow-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-md text-light-on-surface-variant">Encerrados</h2>
            <span
              className="material-symbols-outlined text-success text-title-lg"
              aria-hidden="true"
            >
              check_circle
            </span>
          </header>
          <div className="flex items-baseline gap-gutter-sm">
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {loading ? '—' : metrics.encerrados.length}
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              histórico concluído
            </span>
          </div>
        </article>
      </section>

      {/* Recent tickets table */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-md">
          <h2 className="font-headline text-title-lg text-light-on-surface">
            Últimas atualizações nos seus chamados
          </h2>
          <Link to="/chamados" className="font-label text-label-lg text-light-primary hover:underline">
            Ver todos os chamados
          </Link>
        </div>

        {loading ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">
            Carregando chamados...
          </div>
        ) : metrics.recentes.length === 0 ? (
          <EmptyState
            icon="confirmation_number"
            title="Você ainda não abriu nenhum chamado"
            description="Registre sua primeira solicitação para acompanhamento pela equipe responsável."
            action={
              <Link
                to="/chamados/novo"
                className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
              >
                <span className="material-symbols-outlined text-title-md">add</span>
                <span>Abrir chamado</span>
              </Link>
            }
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
                      Setor
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                      Status
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                      Atualizado em
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant text-right">
                      Ação
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {metrics.recentes.map((c) => {
                    const setor = getSetorByCategoriaId(c.categoriaId);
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
                        <td className="px-gutter-md py-gutter-md font-body text-body-md text-light-on-surface-variant">
                          {setor?.nome || '—'}
                        </td>
                        <td className="px-gutter-md py-gutter-md">
                          <StatusBadge status={c.status} />
                        </td>
                        <td className="px-gutter-md py-gutter-md font-body text-body-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
                          {formatDate(c.ultimaAtualizacao || c.dataAbertura)}
                        </td>
                        <td className="px-gutter-md py-gutter-md text-right whitespace-nowrap">
                          <Link
                            to={`/chamados/${c.id}`}
                            className="font-label text-label-md text-light-primary hover:underline"
                          >
                            {c.status === 'PENDENTE' ? 'Complementar' : 'Acompanhar'}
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
    </AppShell>
  );
}
