import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { atualizarChamado, buscarChamado, criarChamado } from '../api/chamados.js';
import AppShell from '../components/layout/AppShell.jsx';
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
import { podeEditarChamado } from '../utils/permissoes.js';

const MAX = 255;

export default function ChamadoFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { categorias, loading: catalogoLoading, getSetorByCategoriaId } = useCatalogo();

  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [categoriaId, setCategoriaId] = useState('');
  const [chamado, setChamado] = useState(null);
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (!isEdit) return undefined;
    let active = true;
    setLoading(true);
    buscarChamado(id)
      .then((data) => {
        if (!active) return;
        setChamado(data);
        setTitulo(data.titulo || '');
        setDescricao(data.descricao || '');
        setCategoriaId(data.categoriaId ? String(data.categoriaId) : '');
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 404) setLoadError('Chamado não encontrado.');
        else if (err.status === 403) setLoadError('Você não tem acesso a este chamado.');
        else setLoadError(err.message || 'Não foi possível carregar o chamado.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  // Categorias ativas de setores ativos, agrupadas por setor (SPEC 7.4).
  const grupos = useMemo(() => {
    const map = new Map();
    categorias
      .filter((c) => c.ativo && c.setor?.ativo !== false)
      .forEach((c) => {
        const key = c.setor?.id ?? 0;
        if (!map.has(key)) map.set(key, { setor: c.setor, itens: [] });
        map.get(key).itens.push(c);
      });
    return [...map.values()]
      .map((g) => ({ ...g, itens: g.itens.sort((a, b) => a.nome.localeCompare(b.nome)) }))
      .sort((a, b) => (a.setor?.nome || '').localeCompare(b.setor?.nome || ''));
  }, [categorias]);

  const categoriaAtualInativa =
    isEdit &&
    categoriaId &&
    !grupos.some((g) => g.itens.some((c) => String(c.id) === categoriaId));

  // Remove o erro de um campo assim que o usuário o altera.
  const alterar = (campo, setter) => (e) => {
    setter(e.target.value);
    if (fieldErrors[campo]) setFieldErrors((f) => ({ ...f, [campo]: undefined }));
  };

  const setorSelecionado = categoriaId ? getSetorByCategoriaId(categoriaId) : null;

  const validar = () => {
    const errs = {};
    if (!titulo.trim()) errs.titulo = 'Informe o título do chamado.';
    else if (titulo.length > MAX) errs.titulo = `Máximo de ${MAX} caracteres.`;
    if (!descricao.trim()) errs.descricao = 'Descreva a solicitação.';
    else if (descricao.length > MAX) errs.descricao = `Máximo de ${MAX} caracteres.`;
    if (!categoriaId) errs.categoriaId = 'Selecione a categoria.';
    else if (categoriaAtualInativa) errs.categoriaId = 'A categoria atual está inativa. Escolha outra.';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const errs = validar();
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const body = { titulo: titulo.trim(), descricao: descricao.trim(), categoriaId: Number(categoriaId) };
    setSubmitting(true);
    try {
      const salvo = isEdit ? await atualizarChamado(id, body) : await criarChamado(body);
      navigate(`/chamados/${salvo.id}`, {
        replace: true,
        state: {
          flash: isEdit
            ? 'Chamado atualizado com sucesso.'
            : `Chamado ${formatProtocolo(salvo)} registrado e enviado para a fila de triagem.`,
        },
      });
    } catch (err) {
      setError(err.message || 'Não foi possível salvar o chamado.');
      if (err.details) setFieldErrors(err.details);
    } finally {
      setSubmitting(false);
    }
  };

  const title = isEdit ? 'Editar chamado' : 'Abrir novo chamado';
  const subtitle = isEdit
    ? chamado
      ? `${formatProtocolo(chamado)} · alterações permitidas enquanto o chamado estiver aberto`
      : ''
    : 'Informe o título, a descrição e a categoria da solicitação para registro na fila de triagem';

  if (isEdit && loading) {
    return (
      <AppShell title={title} maxWidth="max-w-4xl">
        <LoadingState message="Carregando chamado..." />
      </AppShell>
    );
  }

  if (isEdit && (loadError || (chamado && !podeEditarChamado(chamado, user)))) {
    return (
      <AppShell title={title} backTo={id ? `/chamados/${id}` : '/chamados'} maxWidth="max-w-4xl">
        <AlertMessage
          variant={loadError ? 'error' : 'warning'}
          title={loadError ? undefined : 'Edição indisponível'}
          message={
            loadError ||
            'Somente o solicitante pode editar o chamado, e apenas enquanto ele estiver com status Aberto.'
          }
        />
        {!loadError && (
          <Link to={`/chamados/${id}`} className="font-label text-label-lg text-light-primary hover:underline">
            Voltar para os detalhes do chamado
          </Link>
        )}
      </AppShell>
    );
  }

  return (
    <AppShell
      title={title}
      subtitle={subtitle}
      backTo={isEdit ? `/chamados/${id}` : undefined}
      backLabel="Voltar para os detalhes"
      maxWidth="max-w-4xl"
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl shadow-sm flex flex-col gap-gutter-lg"
      >
        {error && <AlertMessage variant="error" message={error} onClose={() => setError('')} />}

        <label className={labelClass}>
          <span className={labelTextClass}>Título do chamado</span>
          <input
            type="text"
            value={titulo}
            maxLength={MAX}
            onChange={alterar('titulo', setTitulo)}
            placeholder="Ex: Configuração de impressora térmica no setor de compras"
            className={inputClass}
          />
          <FieldError message={fieldErrors.titulo} />
        </label>

        <label className={labelClass}>
          <span className={labelTextClass}>Descrição</span>
          <textarea
            rows={6}
            value={descricao}
            maxLength={MAX}
            onChange={alterar('descricao', setDescricao)}
            placeholder="Descreva o problema ou solicitação com o máximo de detalhes: local exato, equipamento envolvido, o que está ocorrendo e impacto na operação..."
            className={inputClass}
          />
          <div className="flex items-start justify-between gap-gutter-sm">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Quanto mais claras as informações, menor a chance de retorno para complementação na
              triagem.
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums shrink-0">
              {descricao.length}/{MAX}
            </span>
          </div>
          <FieldError message={fieldErrors.descricao} />
        </label>

        <label className={labelClass}>
          <span className={labelTextClass}>Categoria</span>
          <select
            value={categoriaId}
            onChange={alterar('categoriaId', setCategoriaId)}
            disabled={catalogoLoading && categorias.length === 0}
            className={inputClass}
          >
            <option value="">
              {catalogoLoading && categorias.length === 0 ? 'Carregando categorias...' : 'Selecione a categoria'}
            </option>
            {categoriaAtualInativa && chamado && (
              <option value={categoriaId} disabled>
                {chamado.categoriaNome} (inativa)
              </option>
            )}
            {grupos.map((g) => (
              <optgroup key={g.setor?.id ?? 0} label={g.setor?.nome || 'Sem setor'}>
                {g.itens.map((c) => (
                  <option key={c.id} value={String(c.id)}>
                    {c.nome}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          <span className="font-body text-body-sm text-light-on-surface-variant">
            Setor responsável: {setorSelecionado?.nome || '—'}
          </span>
          {!catalogoLoading && grupos.length === 0 && (
            <span className="font-body text-body-sm text-light-error">
              Nenhuma categoria ativa cadastrada. Procure o administrador do sistema.
            </span>
          )}
          <FieldError message={fieldErrors.categoriaId} />
        </label>

        <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex items-start gap-gutter-sm">
          <span className="material-symbols-outlined text-light-primary text-title-md shrink-0" aria-hidden="true">
            route
          </span>
          <div className="flex flex-col gap-gutter-xs">
            <span className={labelTextClass}>Registro e fila de triagem</span>
            <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
              Ao enviar, o chamado entra na fila de triagem do gestor do setor responsável pela
              categoria escolhida, que definirá a prioridade e o técnico.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-gutter-sm pt-gutter-md border-t border-light-outline-variant">
          <button type="button" onClick={() => navigate(-1)} className={btnSecondaryClass}>
            <span className="font-label text-label-lg">Cancelar</span>
          </button>
          <button type="submit" disabled={submitting} className={btnPrimaryClass}>
            <span className="font-label text-label-lg">
              {submitting ? 'Enviando...' : isEdit ? 'Salvar alterações' : 'Enviar chamado'}
            </span>
          </button>
        </div>
      </form>
    </AppShell>
  );
}
