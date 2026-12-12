import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { buscarChamado } from '../api/chamados.js';
import { listarComentariosPorChamado } from '../api/comentarios.js';
import ComentariosPanel from '../components/ComentariosPanel.jsx';
import AppShell from '../components/layout/AppShell.jsx';
import PrioridadeBadge from '../components/PrioridadeBadge.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import AlertMessage from '../components/ui/AlertMessage.jsx';
import LoadingState from '../components/ui/LoadingState.jsx';
import { btnPrimaryClass, btnSecondaryClass } from '../components/ui/styles.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCatalogo } from '../context/CatalogoContext.jsx';
import { getPrioridadeInfo, getStatusInfo, isStatusFinal, STATUS_VALIDACAO } from '../utils/dominios.js';
import { formatDate, formatProtocolo } from '../utils/formatters.js';
import { podeAtenderChamado, podeEditarChamado, podeGerirChamado } from '../utils/permissoes.js';

function Dado({ label, children, muted = false }) {
  return (
    <div className="flex flex-col gap-gutter-xs">
      <dt className="font-label text-label-md text-light-on-surface-variant">{label}</dt>
      <dd
        className={
          muted
            ? 'font-body text-body-sm text-light-on-surface-variant'
            : 'font-body text-body-md text-light-on-surface tabular-nums text-pretty'
        }
      >
        {children}
      </dd>
    </div>
  );
}

export default function DetalhesChamadoPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { getSetorByCategoriaId } = useCatalogo();

  const [chamado, setChamado] = useState(null);
  const [comentarios, setComentarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [comentariosError, setComentariosError] = useState('');
  const [flash, setFlash] = useState(location.state?.flash || '');

  const carregarComentarios = useCallback(async () => {
    try {
      const lista = await listarComentariosPorChamado(id);
      setComentarios(Array.isArray(lista) ? lista : []);
      setComentariosError('');
    } catch (err) {
      setComentariosError(err.message || 'Não foi possível carregar os comentários.');
    }
  }, [id]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(null);
    buscarChamado(id)
      .then(async (data) => {
        if (!active) return;
        setChamado(data);
        await carregarComentarios();
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, carregarComentarios]);

  // Limpa o aviso do histórico para não reaparecer ao recarregar a página.
  useEffect(() => {
    if (location.state?.flash) navigate(location.pathname, { replace: true, state: null });
  }, [location.state, location.pathname, navigate]);

  if (loading) {
    return (
      <AppShell title="Detalhes do chamado" backTo="/chamados" backLabel="Voltar para Meus chamados">
        <LoadingState message="Carregando chamado..." />
      </AppShell>
    );
  }

  if (loadError || !chamado) {
    const status = loadError?.status;
    const titulo = status === 404 ? 'Chamado não encontrado' : status === 403 ? 'Acesso negado' : 'Erro ao carregar';
    const msg =
      status === 404
        ? 'O chamado solicitado não existe ou foi removido.'
        : status === 403
          ? 'Você não tem acesso a este chamado.'
          : loadError?.message || 'Não foi possível carregar o chamado.';
    return (
      <AppShell title={titulo} backTo="/chamados" backLabel="Voltar para Meus chamados">
        <AlertMessage variant={status === 404 ? 'warning' : 'error'} message={msg} />
      </AppShell>
    );
  }

  const setor = getSetorByCategoriaId(chamado.categoriaId);
  const finalizado = isStatusFinal(chamado.status);
  const podeEditar = podeEditarChamado(chamado, user);
  const podeAtender = podeAtenderChamado(chamado, user);
  const podeGerir = podeGerirChamado(chamado, user, setor) && !finalizado;
  const podeValidar =
    podeGerirChamado(chamado, user, setor) && STATUS_VALIDACAO.includes(chamado.status);

  const backTo = chamado.solicitanteId === user?.id ? '/chamados' : '/dashboard';

  const etapas = [
    {
      done: true,
      titulo: 'Chamado registrado e disponibilizado na fila de triagem',
      meta: `${formatDate(chamado.dataAbertura)} • ${chamado.solicitanteNome}`,
    },
  ];
  if (chamado.responsavelId) {
    etapas.push({
      done: true,
      titulo: `Atribuído a ${chamado.responsavelNome}, prioridade ${getPrioridadeInfo(chamado.prioridade).label}`,
      meta: null,
    });
  }
  etapas.push({
    done: finalizado,
    atual: !finalizado,
    titulo: `Status atual: ${getStatusInfo(chamado.status).label}`,
    meta: formatDate(chamado.ultimaAtualizacao),
  });
  if (chamado.dataFechamento) {
    etapas.push({ done: true, titulo: 'Encerrado', meta: formatDate(chamado.dataFechamento) });
  }

  return (
    <AppShell
      title={chamado.titulo}
      backTo={backTo}
      backLabel="Voltar"
      badges={
        <>
          <span className="font-mono text-mono-md text-light-primary tabular-nums">
            {formatProtocolo(chamado)}
          </span>
          <StatusBadge status={chamado.status} />
          <PrioridadeBadge prioridade={chamado.prioridade} prefix="Prioridade " />
        </>
      }
      actions={
        (podeEditar || podeAtender || podeGerir || podeValidar) && (
          <>
            {podeEditar && (
              <Link to={`/chamados/${chamado.id}/editar`} className={btnSecondaryClass}>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  edit
                </span>
                <span className="font-label text-label-md">Editar</span>
              </Link>
            )}
            {podeAtender && (
              <Link to={`/atendimento/${chamado.id}`} className={btnPrimaryClass}>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  build
                </span>
                <span className="font-label text-label-md">Atender</span>
              </Link>
            )}
            {(podeGerir || podeValidar) && (
              <Link to={`/triagem?chamadoId=${chamado.id}`} className={btnPrimaryClass}>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  fact_check
                </span>
                <span className="font-label text-label-md">
                  {podeValidar ? 'Validar' : 'Fazer triagem'}
                </span>
              </Link>
            )}
          </>
        )
      }
    >
      {flash && <AlertMessage variant="success" message={flash} onClose={() => setFlash('')} />}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-start">
        <div className="lg:col-span-2 flex flex-col gap-gutter-lg">
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm">
            <h2 className="font-headline text-title-lg text-light-on-surface mb-gutter-sm">
              Descrição da solicitação
            </h2>
            <p className="font-body text-body-md text-light-on-surface text-pretty max-w-prose whitespace-pre-line">
              {chamado.descricao || '—'}
            </p>
          </section>

          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm">
            <h2 className="font-headline text-title-lg text-light-on-surface mb-gutter-md">
              Andamento do fluxo
            </h2>
            <ol className="flex flex-col gap-gutter-md">
              {etapas.map((e) => (
                <li key={e.titulo} className="flex items-start gap-gutter-sm">
                  <span
                    className={`material-symbols-outlined text-title-md mt-gutter-xs ${e.atual ? 'text-info' : 'text-success'}`}
                    aria-hidden="true"
                  >
                    {e.atual ? 'radio_button_checked' : 'check_circle'}
                  </span>
                  <div className="flex flex-col">
                    <span className="font-label text-label-lg text-light-on-surface">{e.titulo}</span>
                    {e.meta && (
                      <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                        {e.meta}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {comentariosError && (
            <AlertMessage variant="error" message={comentariosError} onClose={() => setComentariosError('')} />
          )}
          <ComentariosPanel chamadoId={chamado.id} comentarios={comentarios} onReload={carregarComentarios} />
        </div>

        <aside className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <h2 className="font-headline text-title-lg text-light-on-surface">Dados do chamado</h2>
          <dl className="flex flex-col gap-gutter-md">
            <Dado label="Setor responsável">{setor?.nome || '—'}</Dado>
            <Dado label="Categoria">{chamado.categoriaNome}</Dado>
            <Dado label="Solicitante">{chamado.solicitanteNome}</Dado>
            <Dado label="Técnico / Atendente">{chamado.responsavelNome || 'A definir'}</Dado>
            <Dado label="Abertura">{formatDate(chamado.dataAbertura)}</Dado>
            <Dado label="Última atualização">{formatDate(chamado.ultimaAtualizacao)}</Dado>
            {chamado.dataFechamento && <Dado label="Encerramento">{formatDate(chamado.dataFechamento)}</Dado>}
            {chamado.solucao ? (
              <Dado label="Solução">{chamado.solucao}</Dado>
            ) : (
              <Dado label="Solução" muted>
                Aguardando conclusão do atendimento.
              </Dado>
            )}
          </dl>
        </aside>
      </div>
    </AppShell>
  );
}
