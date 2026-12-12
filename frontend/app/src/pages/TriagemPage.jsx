import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { alterarStatusChamado, triagemChamado } from '../api/chamados.js';
import { criarComentario } from '../api/comentarios.js';
import { listarUsuarios } from '../api/usuarios.js';
import AppShell from '../components/layout/AppShell.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import AlertMessage from '../components/ui/AlertMessage.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import FieldError from '../components/ui/FieldError.jsx';
import LoadingState from '../components/ui/LoadingState.jsx';
import {
  btnDangerClass,
  btnPrimaryClass,
  btnSecondaryClass,
  btnSuccessClass,
  inputClass,
  labelClass,
  labelTextClass,
} from '../components/ui/styles.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCatalogo } from '../context/CatalogoContext.jsx';
import useChamados from '../hooks/useChamados.js';
import {
  getPrioridadeInfo,
  isStatusFinal,
  PRIORIDADES_TRIAGEM,
  STATUS_TRIAGEM,
  STATUS_VALIDACAO,
} from '../utils/dominios.js';
import { formatDate, formatProtocolo } from '../utils/formatters.js';

function etapaDe(chamado) {
  if (STATUS_TRIAGEM.includes(chamado.status)) return 'triagem';
  if (STATUS_VALIDACAO.includes(chamado.status)) return 'validacao';
  if (!isStatusFinal(chamado.status)) return 'reatribuicao';
  return 'encerrado';
}

/** Registra a justificativa como comentário depois da mudança de status (SPEC 9). */
async function comentarDepois(chamadoId, conteudo) {
  try {
    await criarComentario({ chamadoId, conteudo });
    return null;
  } catch (err) {
    return `A ação foi concluída, mas o comentário não foi registrado: ${err.message}`;
  }
}

export default function TriagemPage() {
  const { user } = useAuth();
  const { getSetorByCategoriaId, loading: catalogoLoading } = useCatalogo();
  const { chamados, loading, error: loadError, reload } = useChamados();
  const [searchParams, setSearchParams] = useSearchParams();

  const [tecnicos, setTecnicos] = useState([]);
  const [tecnicosError, setTecnicosError] = useState('');
  const [escopoOk, setEscopoOk] = useState(false);
  const [infoOk, setInfoOk] = useState(false);
  const [prioridade, setPrioridade] = useState('');
  const [responsavelId, setResponsavelId] = useState('');
  const [observacao, setObservacao] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const isAdmin = user?.role === 'ADMIN';

  // Chamados que este usuário pode gerir: ADMIN todos; GESTOR só os do seu setor.
  const escopo = useMemo(
    () =>
      isAdmin
        ? chamados
        : chamados.filter((c) => getSetorByCategoriaId(c.categoriaId)?.id === user?.setorId),
    [chamados, isAdmin, user?.setorId, getSetorByCategoriaId]
  );

  const fila = useMemo(
    () =>
      escopo
        .filter((c) => STATUS_TRIAGEM.includes(c.status) || STATUS_VALIDACAO.includes(c.status))
        .sort((a, b) => a.id - b.id),
    [escopo]
  );

  const paramId = searchParams.get('chamadoId');
  const selecionado = useMemo(() => {
    if (paramId) return escopo.find((c) => String(c.id) === paramId) || null;
    return fila[0] || null;
  }, [paramId, escopo, fila]);

  const etapa = selecionado ? etapaDe(selecionado) : null;
  const setorDoChamado = selecionado ? getSetorByCategoriaId(selecionado.categoriaId) : null;

  const selecionar = (id) => {
    setSearchParams(id ? { chamadoId: String(id) } : {}, { replace: true });
  };

  // Reinicia o formulário ao trocar de chamado.
  useEffect(() => {
    setEscopoOk(false);
    setInfoOk(false);
    setObservacao('');
    setFieldErrors({});
    setPrioridade(
      selecionado && PRIORIDADES_TRIAGEM.includes(selecionado.prioridade) ? selecionado.prioridade : ''
    );
    setResponsavelId(selecionado?.responsavelId ? String(selecionado.responsavelId) : '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selecionado?.id]);

  // Técnicos ativos do setor da categoria do chamado (SPEC 7.10).
  const setorIdDoChamado = setorDoChamado?.id;
  useEffect(() => {
    if (!setorIdDoChamado || (etapa !== 'triagem' && etapa !== 'reatribuicao')) {
      setTecnicos([]);
      return undefined;
    }
    let active = true;
    setTecnicosError('');
    listarUsuarios({ role: 'TECNICO', setorId: setorIdDoChamado, limit: 100 })
      .then((resp) => {
        if (!active) return;
        const lista = Array.isArray(resp?.data) ? resp.data : [];
        setTecnicos(lista.filter((u) => u.ativo));
      })
      .catch((err) => {
        if (!active) return;
        setTecnicos([]);
        setTecnicosError(err.message || 'Não foi possível carregar os técnicos do setor.');
      });
    return () => {
      active = false;
    };
  }, [setorIdDoChamado, etapa]);

  const ativosPorTecnico = useMemo(() => {
    const map = new Map();
    chamados.forEach((c) => {
      if (c.responsavelId && !isStatusFinal(c.status)) {
        map.set(c.responsavelId, (map.get(c.responsavelId) || 0) + 1);
      }
    });
    return map;
  }, [chamados]);

  /** Depois de uma ação: recarrega, avisa e seleciona o próximo item da fila. */
  const concluir = async (mensagem, avisoParcial) => {
    const atualId = selecionado?.id;
    const proximo = fila.find((c) => c.id > atualId) || fila.find((c) => c.id !== atualId) || null;
    await reload();
    setSuccess(mensagem);
    if (avisoParcial) setError(avisoParcial);
    selecionar(proximo?.id);
  };

  const executar = async (acao) => {
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      await acao();
    } catch (err) {
      setError(err.message || 'Não foi possível concluir a ação.');
      if (err.details) setFieldErrors(err.details);
    } finally {
      setSubmitting(false);
    }
  };

  const validarEAtribuir = (e) => {
    e.preventDefault();
    const errs = {};
    if (etapa === 'triagem' && (!escopoOk || !infoOk)) {
      errs.checks = 'Confirme a análise de escopo e de informações antes de atribuir.';
    }
    if (!prioridade) errs.prioridade = 'Defina a prioridade.';
    if (!responsavelId) errs.responsavelId = 'Selecione o técnico responsável.';
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    executar(async () => {
      await triagemChamado(selecionado.id, {
        prioridade,
        responsavelId: Number(responsavelId),
      });
      const aviso = observacao.trim()
        ? await comentarDepois(selecionado.id, observacao.trim())
        : null;
      const tec = tecnicos.find((t) => String(t.id) === responsavelId);
      await concluir(
        `${formatProtocolo(selecionado)} atribuído a ${tec?.nome || 'técnico'} com prioridade ${getPrioridadeInfo(prioridade).label}.`,
        aviso
      );
    });
  };

  const exigirObservacao = (mensagem) => {
    if (observacao.trim()) return true;
    setFieldErrors({ observacao: mensagem });
    return false;
  };

  const devolverComplementacao = () => {
    if (!exigirObservacao('Informe o que falta para complementação.')) return;
    executar(async () => {
      await alterarStatusChamado(selecionado.id, { status: 'PENDENTE' });
      const aviso = await comentarDepois(selecionado.id, observacao.trim());
      await concluir(`${formatProtocolo(selecionado)} devolvido ao solicitante para complementação.`, aviso);
    });
  };

  const encerrarSemSolucao = () => {
    if (!exigirObservacao('Informe a justificativa do encerramento.')) return;
    if (!window.confirm(`Encerrar ${formatProtocolo(selecionado)} sem solução? Esta ação encerra o chamado.`)) {
      return;
    }
    executar(async () => {
      await alterarStatusChamado(selecionado.id, { status: 'SEM_SOLUCAO' });
      const aviso = await comentarDepois(selecionado.id, `Encerrado sem solução: ${observacao.trim()}`);
      await concluir(`${formatProtocolo(selecionado)} encerrado sem solução.`, aviso);
    });
  };

  const aprovarEntrega = () => {
    executar(async () => {
      await alterarStatusChamado(selecionado.id, { status: 'FECHADO' });
      await concluir(`${formatProtocolo(selecionado)} aprovado e encerrado.`);
    });
  };

  const devolverAtendente = () => {
    if (!exigirObservacao('Informe o motivo da devolução ao atendente.')) return;
    executar(async () => {
      await alterarStatusChamado(selecionado.id, { status: 'EM_ANDAMENTO' });
      const aviso = await comentarDepois(selecionado.id, `Devolvido ao atendente: ${observacao.trim()}`);
      await concluir(`${formatProtocolo(selecionado)} devolvido ao atendente.`, aviso);
    });
  };

  const observacaoField = (label, placeholder) => (
    <label className={labelClass}>
      <span className={labelTextClass}>{label}</span>
      <textarea
        rows={2}
        value={observacao}
        onChange={(e) => setObservacao(e.target.value)}
        placeholder={placeholder}
        className={inputClass}
      />
      <FieldError message={fieldErrors.observacao} />
    </label>
  );

  const carregando = loading || (catalogoLoading && chamados.length === 0);

  return (
    <AppShell
      title="Triagem e Distribuição de Chamados"
      subtitle="Analise as informações, defina a prioridade e atribua o técnico responsável"
    >
      {loadError && <AlertMessage variant="error" message={loadError} />}
      {error && <AlertMessage variant="error" message={error} onClose={() => setError('')} />}
      {success && <AlertMessage variant="success" message={success} onClose={() => setSuccess('')} />}

      {carregando ? (
        <LoadingState message="Carregando fila de triagem..." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-start">
          {/* Fila */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-title-md text-light-on-surface px-gutter-xs">
              Fila de triagem e aceite ({fila.length})
            </h2>
            {fila.length === 0 ? (
              <p className="px-gutter-xs font-body text-body-sm text-light-on-surface-variant">
                Nenhum chamado aguardando triagem ou validação.
              </p>
            ) : (
              <div className="flex flex-col gap-gutter-xs">
                {fila.map((c) => {
                  const ativo = selecionado?.id === c.id;
                  const isTriagem = STATUS_TRIAGEM.includes(c.status);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setError('');
                        setSuccess('');
                        selecionar(c.id);
                      }}
                      className={
                        ativo
                          ? 'text-left p-gutter-sm rounded bg-light-surface-container-low border border-light-primary flex flex-col gap-gutter-xs'
                          : 'text-left p-gutter-sm rounded border border-light-outline-variant hover:bg-light-surface-container-low flex flex-col gap-gutter-xs transition-colors duration-state-change'
                      }
                    >
                      <div className="flex items-center justify-between gap-gutter-xs">
                        <span
                          className={`font-mono text-mono-md tabular-nums ${ativo ? 'text-light-primary' : 'text-light-on-surface'}`}
                        >
                          {formatProtocolo(c)}
                        </span>
                        <span
                          className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${
                            isTriagem
                              ? 'bg-warning-container text-on-warning-container'
                              : 'bg-success-container text-on-success-container'
                          }`}
                        >
                          {isTriagem ? 'Triagem' : 'Validar entrega'}
                        </span>
                      </div>
                      <p className="font-label text-label-md text-light-on-surface">{c.titulo}</p>
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        {isTriagem
                          ? `Solicitante: ${c.solicitanteNome} • ${formatDate(c.dataAbertura)}`
                          : `Atendente: ${c.responsavelNome || '—'} • ${formatDate(c.ultimaAtualizacao)}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Painel do chamado selecionado */}
          <div className="lg:col-span-2 flex flex-col gap-gutter-lg">
            {!selecionado ? (
              <EmptyState
                icon="fact_check"
                title={paramId ? 'Chamado indisponível para triagem' : 'Nenhum chamado selecionado'}
                description={
                  paramId
                    ? 'O chamado não pertence ao seu setor ou não está visível para você.'
                    : 'Quando houver chamados na fila, selecione um para analisar.'
                }
              />
            ) : etapa === 'encerrado' ? (
              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl shadow-sm flex flex-col gap-gutter-md">
                <span className="font-mono text-mono-md text-light-primary tabular-nums">
                  {formatProtocolo(selecionado)}
                </span>
                <h2 className="font-headline text-headline-md text-light-on-surface">{selecionado.titulo}</h2>
                <AlertMessage
                  variant="info"
                  message="Este chamado já está encerrado e não aceita triagem nem validação."
                />
                <Link to={`/chamados/${selecionado.id}`} className="font-label text-label-lg text-light-primary hover:underline">
                  Ver detalhes do chamado
                </Link>
              </section>
            ) : etapa === 'validacao' ? (
              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <div>
                    <span className="font-mono text-mono-md text-light-primary tabular-nums">
                      {formatProtocolo(selecionado)} • Aguardando validação do gestor
                    </span>
                    <h3 className="font-headline text-title-lg text-light-on-surface">{selecionado.titulo}</h3>
                  </div>
                  <span className="px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-md">
                    Solução registrada
                  </span>
                </div>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  {selecionado.solucao
                    ? `Solução informada por ${selecionado.responsavelNome || 'atendente'}: ${selecionado.solucao}`
                    : `${selecionado.responsavelNome || 'O atendente'} enviou o chamado para validação sem registrar a solução.`}
                </p>
                {observacaoField(
                  'Motivo da devolução (obrigatório para devolver ao atendente)',
                  'Explique o que precisa ser revisto pelo técnico / atendente...'
                )}
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                  <Link
                    to={`/chamados/${selecionado.id}`}
                    className="font-label text-label-md text-light-primary hover:underline"
                  >
                    Ver detalhes e comentários
                  </Link>
                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <button type="button" disabled={submitting} onClick={devolverAtendente} className={btnSecondaryClass}>
                      <span className="font-label text-label-md">Devolver ao atendente</span>
                    </button>
                    <button type="button" disabled={submitting} onClick={aprovarEntrega} className={btnSuccessClass}>
                      <span className="font-label text-label-md">Aprovar e encerrar chamado</span>
                    </button>
                  </div>
                </div>
              </section>
            ) : (
              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
                <div className="flex flex-wrap items-start justify-between gap-gutter-sm pb-gutter-md border-b border-light-outline-variant">
                  <div>
                    <span className="font-mono text-mono-md text-light-primary tabular-nums">
                      {formatProtocolo(selecionado)} • Setor: {setorDoChamado?.nome || '—'}
                    </span>
                    <h2 className="font-headline text-headline-md text-light-on-surface mt-gutter-xs">
                      {selecionado.titulo}
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant mt-gutter-xs">
                      Aberto por {selecionado.solicitanteNome} em {formatDate(selecionado.dataAbertura)}
                    </p>
                  </div>
                  {etapa === 'triagem' ? (
                    <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-warning-container text-on-warning-container font-label text-label-md">
                      Aguardando triagem
                    </span>
                  ) : (
                    <StatusBadge status={selecionado.status} />
                  )}
                </div>

                {etapa === 'reatribuicao' && (
                  <AlertMessage
                    variant="info"
                    message={`Chamado já atribuído a ${selecionado.responsavelNome || '—'}. Uma nova triagem redefine a prioridade e o técnico, e o status volta para Atribuído.`}
                  />
                )}

                <div>
                  <h3 className="font-label text-label-md text-light-on-surface-variant mb-gutter-xs">
                    Descrição do solicitante
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface text-pretty max-w-prose whitespace-pre-line">
                    {selecionado.descricao}
                  </p>
                </div>

                <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm">
                  <h3 className="font-label text-label-lg text-light-on-surface">
                    1. Análise de escopo, setor e categoria
                  </h3>
                  {etapa === 'triagem' && (
                    <>
                      <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
                        <input
                          type="checkbox"
                          checked={escopoOk}
                          onChange={(e) => setEscopoOk(e.target.checked)}
                          className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                        />
                        <span className="font-body text-body-md text-light-on-surface">
                          Solicitação pertence ao escopo de atendimento
                        </span>
                      </label>
                      <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
                        <input
                          type="checkbox"
                          checked={infoOk}
                          onChange={(e) => setInfoOk(e.target.checked)}
                          className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                        />
                        <span className="font-body text-body-md text-light-on-surface">
                          Possui informações suficientes para execução
                        </span>
                      </label>
                      <FieldError message={fieldErrors.checks} />
                    </>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-gutter-xs">
                    <label className={labelClass}>
                      <span className={labelTextClass}>Setor responsável</span>
                      <input type="text" disabled value={setorDoChamado?.nome || '—'} className={`${inputClass} text-body-sm`} />
                    </label>
                    <label className={labelClass}>
                      <span className={labelTextClass}>Categoria</span>
                      <input type="text" disabled value={selecionado.categoriaNome || '—'} className={`${inputClass} text-body-sm`} />
                    </label>
                  </div>
                </div>

                <form onSubmit={validarEAtribuir} noValidate className="flex flex-col gap-gutter-md">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                    <label className={labelClass}>
                      <span className={labelTextClass}>2. Definir prioridade</span>
                      <select value={prioridade} onChange={(e) => setPrioridade(e.target.value)} className={inputClass}>
                        <option value="">Selecione a prioridade</option>
                        {PRIORIDADES_TRIAGEM.map((p) => (
                          <option key={p} value={p}>
                            {getPrioridadeInfo(p).selectLabel}
                          </option>
                        ))}
                      </select>
                      <FieldError message={fieldErrors.prioridade} />
                    </label>
                    <label className={labelClass}>
                      <span className={labelTextClass}>3. Atribuir técnico / atendente</span>
                      <select
                        value={responsavelId}
                        onChange={(e) => setResponsavelId(e.target.value)}
                        className={inputClass}
                      >
                        <option value="">
                          {tecnicos.length === 0 ? 'Nenhum técnico ativo no setor' : 'Selecione o técnico'}
                        </option>
                        {tecnicos.map((t) => {
                          const n = ativosPorTecnico.get(t.id) || 0;
                          return (
                            <option key={t.id} value={String(t.id)}>
                              {t.nome} ({n} {n === 1 ? 'ativo' : 'ativos'})
                            </option>
                          );
                        })}
                      </select>
                      <FieldError message={fieldErrors.responsavelId || tecnicosError} />
                    </label>
                  </div>

                  {observacaoField(
                    'Observação ou justificativa (devolução / encerramento sem solução)',
                    'Informe orientações ao técnico / atendente, o que falta para complementação ou a justificativa de encerramento...'
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-md border-t border-light-outline-variant">
                    <div className="flex flex-wrap items-center gap-gutter-sm">
                      <button type="button" disabled={submitting} onClick={devolverComplementacao} className={btnSecondaryClass}>
                        <span className="font-label text-label-lg">Devolver para complementação</span>
                      </button>
                      <button type="button" disabled={submitting} onClick={encerrarSemSolucao} className={btnDangerClass}>
                        <span className="font-label text-label-lg">Encerrar sem solução</span>
                      </button>
                    </div>
                    <button
                      type="submit"
                      disabled={submitting || (etapa === 'triagem' && (!escopoOk || !infoOk))}
                      className={btnPrimaryClass}
                    >
                      <span className="font-label text-label-lg">
                        {submitting ? 'Salvando...' : etapa === 'triagem' ? 'Validar e atribuir' : 'Reatribuir'}
                      </span>
                    </button>
                  </div>
                </form>
              </section>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}
