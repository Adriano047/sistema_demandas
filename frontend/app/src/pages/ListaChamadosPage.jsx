import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AppShell from '../components/layout/AppShell.jsx';
import PrioridadeBadge from '../components/PrioridadeBadge.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import AlertMessage from '../components/ui/AlertMessage.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import LoadingState from '../components/ui/LoadingState.jsx';
import { inputClass, labelClass, labelTextClass, linkClass, tdClass, thClass } from '../components/ui/styles.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCatalogo } from '../context/CatalogoContext.jsx';
import useChamados from '../hooks/useChamados.js';
import { compareByPrioridadeDesc, isStatusFinal, STATUS_OPTIONS } from '../utils/dominios.js';
import { formatDate, formatProtocolo } from '../utils/formatters.js';

const POR_PAGINA = 10;

const MODOS = {
  meus: {
    title: 'Meus chamados',
    subtitle: 'Consulte o histórico completo e filtre por status ou setor',
    vazio: 'Você ainda não abriu nenhum chamado',
    comSolicitante: false,
  },
  atendimento: {
    title: 'Chamados atribuídos a mim',
    subtitle: 'Chamados sob sua responsabilidade, ordenados por prioridade',
    vazio: 'Nenhum chamado atribuído a você',
    comSolicitante: true,
  },
  equipe: {
    title: 'Chamados da equipe',
    subtitle: 'Todos os chamados das categorias do seu setor',
    vazio: 'Nenhum chamado encontrado para a equipe',
    comSolicitante: true,
  },
};

export default function ListaChamadosPage({ modo = 'meus' }) {
  const cfg = MODOS[modo] || MODOS.meus;
  const { user } = useAuth();
  const { setores, getSetorByCategoriaId } = useCatalogo();
  const { chamados, loading, error, setError } = useChamados();

  const [busca, setBusca] = useState('');
  const [status, setStatus] = useState('');
  const [setorId, setSetorId] = useState('');
  const [pagina, setPagina] = useState(1);

  const isAdmin = user?.role === 'ADMIN';
  const subtitle =
    modo === 'equipe' && isAdmin ? 'Todos os chamados da operação, de todos os setores' : cfg.subtitle;

  const base = useMemo(() => {
    if (modo === 'atendimento') {
      return chamados
        .filter((c) => c.responsavelId === user?.id)
        .sort((a, b) => {
          // Não encerrados primeiro, por prioridade; encerrados no fim.
          const fa = isStatusFinal(a.status);
          const fb = isStatusFinal(b.status);
          if (fa !== fb) return fa ? 1 : -1;
          return compareByPrioridadeDesc(a, b);
        });
    }
    if (modo === 'equipe') {
      if (isAdmin) return chamados;
      return chamados.filter((c) => getSetorByCategoriaId(c.categoriaId)?.id === user?.setorId);
    }
    return chamados.filter((c) => c.solicitanteId === user?.id);
  }, [chamados, modo, user, isAdmin, getSetorByCategoriaId]);

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return base.filter((c) => {
      if (status && c.status !== status) return false;
      if (setorId && String(getSetorByCategoriaId(c.categoriaId)?.id ?? '') !== setorId) return false;
      if (termo) {
        const protocolo = formatProtocolo(c).toLowerCase();
        const titulo = (c.titulo || '').toLowerCase();
        if (!protocolo.includes(termo) && !titulo.includes(termo)) return false;
      }
      return true;
    });
  }, [base, busca, status, setorId, getSetorByCategoriaId]);

  useEffect(() => {
    setPagina(1);
  }, [busca, status, setorId, modo]);

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA));
  const paginaAtual = Math.min(pagina, totalPaginas);
  const visiveis = filtrados.slice((paginaAtual - 1) * POR_PAGINA, paginaAtual * POR_PAGINA);

  const pagBtn = (enabled) =>
    enabled
      ? 'px-gutter-sm py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low font-label text-label-md'
      : 'px-gutter-sm py-gutter-xs rounded border border-light-outline-variant bg-light-surface-variant text-light-on-surface-variant cursor-not-allowed font-label text-label-md';

  return (
    <AppShell
      title={cfg.title}
      subtitle={subtitle}
      actions={
        modo === 'meus' && (
          <Link
            to="/chamados/novo"
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              add
            </span>
            <span className="font-label text-label-lg">Abrir chamado</span>
          </Link>
        )
      }
    >
      {error && <AlertMessage variant="error" message={error} onClose={() => setError('')} />}

      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md grid grid-cols-1 md:grid-cols-4 gap-gutter-md items-end">
        <label className={`md:col-span-2 ${labelClass}`}>
          <span className={labelTextClass}>Buscar por protocolo ou título</span>
          <div className="relative flex items-center">
            <span
              className="material-symbols-outlined absolute left-gutter-md text-light-on-surface-variant text-title-md pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Ex: CH-2026-0001 ou impressora..."
              className={`${inputClass} pl-10`}
            />
          </div>
        </label>

        <label className={labelClass}>
          <span className={labelTextClass}>Status</span>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputClass}>
            <option value="">Todos os status</option>
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>

        <label className={labelClass}>
          <span className={labelTextClass}>Setor</span>
          <select value={setorId} onChange={(e) => setSetorId(e.target.value)} className={inputClass}>
            <option value="">Todos os setores</option>
            {setores.map((s) => (
              <option key={s.id} value={String(s.id)}>
                {s.nome}
              </option>
            ))}
          </select>
        </label>
      </section>

      {loading ? (
        <LoadingState message="Carregando chamados..." />
      ) : base.length === 0 ? (
        <EmptyState
          icon="confirmation_number"
          title={cfg.vazio}
          description={
            modo === 'meus'
              ? 'Registre uma solicitação para acompanhamento pela equipe responsável.'
              : 'Os chamados aparecerão aqui assim que estiverem disponíveis.'
          }
        />
      ) : (
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th scope="col" className={thClass}>Protocolo</th>
                  <th scope="col" className={thClass}>Título</th>
                  {cfg.comSolicitante && <th scope="col" className={thClass}>Solicitante</th>}
                  <th scope="col" className={thClass}>Setor</th>
                  <th scope="col" className={thClass}>Prioridade</th>
                  <th scope="col" className={thClass}>Status</th>
                  <th scope="col" className={thClass}>Abertura</th>
                  <th scope="col" className={`${thClass} text-right`}>Detalhes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {visiveis.length === 0 ? (
                  <tr>
                    <td
                      colSpan={cfg.comSolicitante ? 8 : 7}
                      className="px-gutter-md py-gutter-xl text-center font-body text-body-md text-light-on-surface-variant"
                    >
                      Nenhum chamado corresponde aos filtros selecionados.
                    </td>
                  </tr>
                ) : (
                  visiveis.map((c) => (
                    <tr
                      key={c.id}
                      className="hover:bg-light-surface-container-low transition-colors duration-state-change"
                    >
                      <td className={`${tdClass} font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap`}>
                        {formatProtocolo(c)}
                      </td>
                      <td className={`${tdClass} font-body text-body-md text-light-on-surface`}>{c.titulo}</td>
                      {cfg.comSolicitante && (
                        <td className={`${tdClass} font-body text-body-sm text-light-on-surface-variant`}>
                          {c.solicitanteNome}
                        </td>
                      )}
                      <td className={`${tdClass} font-body text-body-sm text-light-on-surface-variant`}>
                        {getSetorByCategoriaId(c.categoriaId)?.nome || '—'}
                      </td>
                      <td className={tdClass}>
                        <PrioridadeBadge prioridade={c.prioridade} />
                      </td>
                      <td className={tdClass}>
                        <StatusBadge status={c.status} />
                      </td>
                      <td className={`${tdClass} font-body text-body-sm text-light-on-surface-variant tabular-nums whitespace-nowrap`}>
                        {formatDate(c.dataAbertura)}
                      </td>
                      <td className={`${tdClass} text-right whitespace-nowrap`}>
                        {modo === 'atendimento' && !isStatusFinal(c.status) ? (
                          <Link to={`/atendimento/${c.id}`} className={linkClass}>
                            Atualizar
                          </Link>
                        ) : (
                          <Link to={`/chamados/${c.id}`} className={linkClass}>
                            Abrir
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="px-gutter-md py-gutter-sm bg-light-surface-container-low border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
            <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
              Exibindo {visiveis.length} de {filtrados.length}{' '}
              {filtrados.length === 1 ? 'chamado encontrado' : 'chamados encontrados'}
            </span>
            <div className="flex items-center gap-gutter-xs">
              <button
                type="button"
                disabled={paginaAtual <= 1}
                onClick={() => setPagina(paginaAtual - 1)}
                className={pagBtn(paginaAtual > 1)}
              >
                Anterior
              </button>
              <button
                type="button"
                disabled={paginaAtual >= totalPaginas}
                onClick={() => setPagina(paginaAtual + 1)}
                className={pagBtn(paginaAtual < totalPaginas)}
              >
                Próxima
              </button>
            </div>
          </div>
        </section>
      )}
    </AppShell>
  );
}
