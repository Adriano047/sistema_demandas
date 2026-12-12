import React, { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { alterarStatusChamado, buscarChamado, registrarSolucaoChamado } from '../api/chamados.js';
import { criarComentario } from '../api/comentarios.js';
import AppShell from '../components/layout/AppShell.jsx';
import PrioridadeBadge from '../components/PrioridadeBadge.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import AlertMessage from '../components/ui/AlertMessage.jsx';
import FieldError from '../components/ui/FieldError.jsx';
import LoadingState from '../components/ui/LoadingState.jsx';
import {
  btnPrimaryClass,
  btnSecondaryClass,
  inputClass,
  labelClass,
  labelTextClass,
} from '../components/ui/styles.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCatalogo } from '../context/CatalogoContext.jsx';
import { formatProtocolo } from '../utils/formatters.js';
import { podeAtenderChamado } from '../utils/permissoes.js';

const MAX = 255;

// As três opções do Stitch e a ação correspondente no backend (SPEC 7.8).
const OPCOES = [
  { value: 'EM_ANDAMENTO', label: 'Em execução — Atendimento em andamento' },
  { value: 'PENDENTE', label: 'Aguardando — Impedimento (permanece aberto)' },
  { value: 'CONCLUIDO', label: 'Concluído — Enviar para validação do gestor' },
];

export default function ExecucaoChamadoPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { getSetorByCategoriaId } = useCatalogo();

  const [chamado, setChamado] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [opcao, setOpcao] = useState('EM_ANDAMENTO');
  const [solucao, setSolucao] = useState('');
  const [justificativa, setJustificativa] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    let active = true;
    setLoading(true);
    buscarChamado(id)
      .then((data) => {
        if (!active) return;
        setChamado(data);
        setOpcao(data.status === 'PENDENTE' ? 'PENDENTE' : 'EM_ANDAMENTO');
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 403) setLoadError('Você não tem acesso a este chamado.');
        else if (err.status === 404) setLoadError('Chamado não encontrado.');
        else setLoadError(err.message || 'Não foi possível carregar o chamado.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <AppShell title="Execução do chamado" backTo="/atendimento">
        <LoadingState message="Carregando chamado..." />
      </AppShell>
    );
  }

  if (loadError) {
    return (
      <AppShell title="Execução do chamado" backTo="/dashboard">
        <AlertMessage variant="error" message={loadError} />
      </AppShell>
    );
  }

  // Fora do responsável (ou ADMIN) ou com chamado encerrado: volta para os detalhes.
  if (!podeAtenderChamado(chamado, user)) {
    return <Navigate to={`/chamados/${chamado.id}`} replace />;
  }

  const setor = getSetorByCategoriaId(chamado.categoriaId);

  const salvarAndamento = async () => {
    setError('');
    setSuccess('');
    if (opcao === 'CONCLUIDO') {
      setError('Para concluir, use o botão "Enviar para validação".');
      return;
    }
    const errs = {};
    if (opcao === 'PENDENTE' && !justificativa.trim()) {
      errs.justificativa = 'Informe a justificativa do impedimento.';
    }
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    setSubmitting(true);
    try {
      const atualizado = await alterarStatusChamado(chamado.id, { status: opcao });
      setChamado(atualizado);
      if (opcao === 'PENDENTE') {
        try {
          await criarComentario({
            chamadoId: chamado.id,
            conteudo: `Impedimento: ${justificativa.trim()}`,
          });
          setJustificativa('');
        } catch (err) {
          setError(
            `O status foi alterado, mas a justificativa não foi registrada como comentário: ${err.message}`
          );
          return;
        }
      }
      setSuccess('Andamento atualizado com sucesso.');
    } catch (err) {
      setError(err.message || 'Não foi possível atualizar o andamento.');
    } finally {
      setSubmitting(false);
    }
  };

  const enviarValidacao = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    const errs = {};
    if (!solucao.trim()) errs.solucao = 'Descreva a solução aplicada.';
    else if (solucao.length > MAX) errs.solucao = `Máximo de ${MAX} caracteres.`;
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    setSubmitting(true);
    try {
      await registrarSolucaoChamado(chamado.id, { solucao: solucao.trim() });
      navigate(`/chamados/${chamado.id}`, {
        replace: true,
        state: { flash: 'Solução registrada e enviada para validação do gestor.' },
      });
    } catch (err) {
      setError(err.message || 'Não foi possível registrar a solução.');
      if (err.details) setFieldErrors(err.details);
      setSubmitting(false);
    }
  };

  return (
    <AppShell
      title={chamado.titulo}
      backTo={user?.role === 'TECNICO' ? '/atendimento' : `/chamados/${chamado.id}`}
      backLabel="Voltar para Chamados atribuídos"
      badges={
        <>
          <span className="font-mono text-mono-md text-light-primary tabular-nums">
            {formatProtocolo(chamado)}
          </span>
          <PrioridadeBadge prioridade={chamado.prioridade} prefix="Prioridade " />
          <StatusBadge status={chamado.status} />
        </>
      }
    >
      {error && <AlertMessage variant="error" message={error} onClose={() => setError('')} />}
      {success && <AlertMessage variant="success" message={success} onClose={() => setSuccess('')} />}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-start">
        <section className="lg:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface mb-gutter-xs">
              Execução e registro de solução
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Atualize o andamento, informe impedimentos com justificativa ou registre a solução para
              validação do gestor.
            </p>
          </div>

          <form onSubmit={enviarValidacao} noValidate className="flex flex-col gap-gutter-md">
            <label className={labelClass}>
              <span className={labelTextClass}>Status do atendimento</span>
              <select value={opcao} onChange={(e) => setOpcao(e.target.value)} className={inputClass}>
                {OPCOES.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>

            <label className={labelClass}>
              <span className={labelTextClass}>Solução aplicada / Relato de execução</span>
              <textarea
                rows={4}
                value={solucao}
                maxLength={MAX}
                onChange={(e) => setSolucao(e.target.value)}
                placeholder="Descreva os procedimentos realizados, testes executados e a solução aplicada..."
                className={inputClass}
              />
              <div className="flex justify-between gap-gutter-sm">
                <FieldError message={fieldErrors.solucao} />
                <span className="ml-auto font-body text-body-sm text-light-on-surface-variant tabular-nums">
                  {solucao.length}/{MAX}
                </span>
              </div>
            </label>

            <label className={labelClass}>
              <span className={labelTextClass}>
                Justificativa de impedimento {opcao === 'PENDENTE' ? '(obrigatória)' : '(opcional)'}
              </span>
              <input
                type="text"
                value={justificativa}
                onChange={(e) => setJustificativa(e.target.value)}
                placeholder="Informe o motivo caso o chamado permaneça em Aguardando..."
                className={inputClass}
              />
              <FieldError message={fieldErrors.justificativa} />
            </label>

            <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex items-start gap-gutter-sm">
              <span className="material-symbols-outlined text-light-primary text-title-md shrink-0" aria-hidden="true">
                verified_user
              </span>
              <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                Em caso de impedimento, o chamado permanece aguardando sem encerramento automático. Ao
                concluir, a solução é enviada ao gestor do setor para validação final.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-gutter-sm pt-gutter-md border-t border-light-outline-variant">
              <button
                type="button"
                onClick={salvarAndamento}
                disabled={submitting || opcao === 'CONCLUIDO'}
                className={btnSecondaryClass}
              >
                <span className="font-label text-label-lg">Salvar andamento</span>
              </button>
              <button type="submit" disabled={submitting} className={btnPrimaryClass}>
                <span className="font-label text-label-lg">
                  {submitting ? 'Enviando...' : 'Enviar para validação'}
                </span>
              </button>
            </div>
          </form>
        </section>

        <aside className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <h2 className="font-headline text-title-lg text-light-on-surface">Contexto da solicitação</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant text-pretty whitespace-pre-line">
            {chamado.descricao}
          </p>
          <dl className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
            {[
              ['Solicitante', chamado.solicitanteNome],
              ['Setor', setor?.nome || '—'],
              ['Categoria', chamado.categoriaNome],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-gutter-sm">
                <dt className="font-label text-label-md text-light-on-surface-variant">{label}</dt>
                <dd className="font-body text-body-sm text-light-on-surface text-right">{value}</dd>
              </div>
            ))}
          </dl>
          <Link
            to={`/chamados/${chamado.id}`}
            className="font-label text-label-md text-light-primary hover:underline"
          >
            Ver detalhes e comentários
          </Link>
        </aside>
      </div>
    </AppShell>
  );
}
