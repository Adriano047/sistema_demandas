import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { listarChamados } from '../api/chamados.js';
import AppShell from '../components/layout/AppShell.jsx';
import PrioridadeBadge from '../components/PrioridadeBadge.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import AlertMessage from '../components/ui/AlertMessage.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { compareByPrioridadeDesc, isStatusFinal } from '../utils/dominios.js';
import { formatProtocolo, isWithinLastNDays } from '../utils/formatters.js';

export default function DashboardTecnicoPage() {
  const { user } = useAuth();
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
        setChamados(lista.filter((c) => c.responsavelId === user?.id));
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Erro ao carregar chamados atribuídos.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.id]);

  const metrics = useMemo(() => {
    const ativos = chamados
      .filter((c) => !isStatusFinal(c.status))
      .sort(compareByPrioridadeDesc);

    const altaPrioridadeCount = ativos.filter(
      (c) => c.prioridade === 'ALTA' || c.prioridade === 'URGENTE'
    ).length;

    const emExecucaoCount = ativos.filter((c) => c.status === 'EM_ANDAMENTO').length;
    const pendentesCount = ativos.filter((c) => c.status === 'PENDENTE').length;

    const concluidosSemanaCount = chamados.filter(
      (c) =>
        (c.status === 'RESOLVIDO' || c.status === 'FECHADO') &&
        isWithinLastNDays(c.dataFechamento, 7)
    ).length;

    return {
      ativos,
      altaPrioridadeCount,
      emExecucaoCount,
      pendentesCount,
      concluidosSemanaCount,
    };
  }, [chamados]);

  return (
    <AppShell
      title="Dashboard do Técnico / Atendente"
      subtitle="Chamados atribuídos a você, ordenados por prioridade"
    >
      {error && <AlertMessage variant="error" message={error} onClose={() => setError('')} />}

      {/* KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch">
        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm shadow-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-md text-light-on-surface-variant">
              Atribuídos a mim
            </h2>
            <span
              className="material-symbols-outlined text-light-primary text-title-lg"
              aria-hidden="true"
            >
              assignment
            </span>
          </header>
          <div className="flex items-baseline gap-gutter-sm">
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {loading ? '—' : metrics.ativos.length}
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              {metrics.altaPrioridadeCount} prioridade alta
            </span>
          </div>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm shadow-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-md text-light-on-surface-variant">Em execução</h2>
            <span className="material-symbols-outlined text-info text-title-lg" aria-hidden="true">
              play_circle
            </span>
          </header>
          <div className="flex items-baseline gap-gutter-sm">
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {loading ? '—' : metrics.emExecucaoCount}
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              em andamento
            </span>
          </div>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm shadow-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-md text-light-on-surface-variant">
              Aguardando impedimento
            </h2>
            <span
              className="material-symbols-outlined text-warning text-title-lg"
              aria-hidden="true"
            >
              pause_circle
            </span>
          </header>
          <div className="flex items-baseline gap-gutter-sm">
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {loading ? '—' : metrics.pendentesCount}
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              aguardando retorno
            </span>
          </div>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm shadow-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-md text-light-on-surface-variant">
              Concluídos na semana
            </h2>
            <span
              className="material-symbols-outlined text-success text-title-lg"
              aria-hidden="true"
            >
              check_circle
            </span>
          </header>
          <div className="flex items-baseline gap-gutter-sm">
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {loading ? '—' : metrics.concluidosSemanaCount}
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              nos últimos 7 dias
            </span>
          </div>
        </article>
      </section>

      {/* Technician assigned table */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-title-lg text-light-on-surface">
            Chamados atribuídos a {user?.nome || 'você'}
          </h2>
          <Link
            to="/atendimento"
            className="font-label text-label-lg text-light-primary hover:underline"
          >
            Ver todos os atribuídos
          </Link>
        </div>

        {loading ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">
            Carregando fila de atendimento...
          </div>
        ) : metrics.ativos.length === 0 ? (
          <EmptyState
            icon="assignment_turned_in"
            title="Nenhum chamado pendente atribuído a você"
            description="Quando o gestor distribuir novas solicitações para você, elas aparecerão aqui ordenadas por prioridade."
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
                      Solicitação
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                      Solicitante
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                      Prioridade
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                      Status
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant text-right">
                      Execução
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {metrics.ativos.map((c) => (
                    <tr
                      key={c.id}
                      className="hover:bg-light-surface-container-low transition-colors duration-state-change"
                    >
                      <td className="px-gutter-md py-gutter-md font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">
                        <Link to={`/chamados/${c.id}`} className="hover:text-light-primary">
                          {formatProtocolo(c)}
                        </Link>
                      </td>
                      <td className="px-gutter-md py-gutter-md font-body text-body-md text-light-on-surface">
                        <Link to={`/chamados/${c.id}`} className="hover:underline">
                          {c.titulo}
                        </Link>
                      </td>
                      <td className="px-gutter-md py-gutter-md font-body text-body-sm text-light-on-surface-variant">
                        {c.solicitanteNome}
                      </td>
                      <td className="px-gutter-md py-gutter-md">
                        <PrioridadeBadge prioridade={c.prioridade} />
                      </td>
                      <td className="px-gutter-md py-gutter-md">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="px-gutter-md py-gutter-md text-right whitespace-nowrap">
                        <Link
                          to={`/atendimento/${c.id}`}
                          className="font-label text-label-md text-light-primary hover:underline"
                        >
                          Atualizar
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </AppShell>
  );
}
