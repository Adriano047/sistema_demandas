import React, { useState } from 'react';
import { atualizarSetor, criarSetor } from '../../api/setores.js';
import { useCatalogo } from '../../context/CatalogoContext.jsx';
import AlertMessage from '../ui/AlertMessage.jsx';
import EmptyState from '../ui/EmptyState.jsx';
import FieldError from '../ui/FieldError.jsx';
import Modal from '../ui/Modal.jsx';
import {
  btnPrimaryClass,
  btnSecondaryClass,
  inputClass,
  labelClass,
  labelTextClass,
} from '../ui/styles.js';

function SetorFormModal({ setor, onClose, onSaved }) {
  const isEdit = Boolean(setor?.id);
  const [nome, setNome] = useState(setor?.nome || '');
  const [descricao, setDescricao] = useState(setor?.descricao || '');
  const [ativo, setAtivo] = useState(setor?.ativo !== false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!nome.trim()) errs.nome = 'Informe o nome do setor.';
    if (!descricao.trim()) errs.descricao = 'Informe a descrição.';
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    setError('');
    try {
      const body = { nome: nome.trim(), descricao: descricao.trim() };
      if (isEdit) await atualizarSetor(setor.id, { ...body, ativo });
      else await criarSetor(body);
      await onSaved(isEdit ? 'Setor atualizado com sucesso.' : 'Setor cadastrado com sucesso.');
    } catch (err) {
      setError(err.message || 'Não foi possível salvar o setor.');
      if (err.details) setFieldErrors(err.details);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open title={isEdit ? 'Editar setor' : 'Cadastrar setor'} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-gutter-md">
        {error && <AlertMessage variant="error" message={error} />}
        <label className={labelClass}>
          <span className={labelTextClass}>Nome</span>
          <input value={nome} onChange={(e) => setNome(e.target.value)} className={inputClass} />
          <FieldError message={fieldErrors.nome} />
        </label>
        <label className={labelClass}>
          <span className={labelTextClass}>Descrição</span>
          <textarea rows={3} value={descricao} onChange={(e) => setDescricao(e.target.value)} className={inputClass} />
          <FieldError message={fieldErrors.descricao} />
        </label>
        {isEdit && (
          <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
            <input
              type="checkbox"
              checked={ativo}
              onChange={(e) => setAtivo(e.target.checked)}
              className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
            />
            <span className="font-body text-body-md text-light-on-surface">Ativo</span>
          </label>
        )}
        <div className="flex justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
          <button type="button" onClick={onClose} className={btnSecondaryClass}>
            <span className="font-label text-label-lg">Cancelar</span>
          </button>
          <button type="submit" disabled={saving} className={btnPrimaryClass}>
            <span className="font-label text-label-lg">{saving ? 'Salvando...' : 'Salvar'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
}

/** Cards "Setores cadastrados" do painel administrativo, com cadastro e edição. */
export default function SetoresSection() {
  const { setores, loading, reloadCatalogo } = useCatalogo();
  const [editing, setEditing] = useState(null); // null = fechado; {} = novo
  const [success, setSuccess] = useState('');

  const handleSaved = async (msg) => {
    setEditing(null);
    await reloadCatalogo();
    setSuccess(msg);
  };

  return (
    <section className="flex flex-col gap-gutter-md">
      <div className="flex items-center justify-between gap-gutter-sm">
        <h2 className="font-headline text-title-lg text-light-on-surface">Setores cadastrados</h2>
        <button
          type="button"
          onClick={() => {
            setSuccess('');
            setEditing({});
          }}
          className={`${btnSecondaryClass} shrink-0 whitespace-nowrap`}
        >
          <span className="font-label text-label-md">Cadastrar setor</span>
        </button>
      </div>

      {success && <AlertMessage variant="success" message={success} onClose={() => setSuccess('')} />}

      {loading && setores.length === 0 ? (
        <p className="font-body text-body-sm text-light-on-surface-variant">Carregando setores...</p>
      ) : setores.length === 0 ? (
        <EmptyState icon="domain" title="Nenhum setor cadastrado" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
          {setores.map((s) => (
            <article
              key={s.id}
              className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md shadow-sm"
            >
              <header className="flex items-baseline justify-between gap-gutter-xs">
                <h3 className="font-title text-title-md text-light-on-surface">{s.nome}</h3>
                <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">#{s.id}</span>
              </header>
              <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">{s.descricao}</p>
              <footer className="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant">
                {s.ativo ? (
                  <span />
                ) : (
                  <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-light-surface-variant text-light-on-surface-variant font-label text-label-md">
                    Inativo
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSuccess('');
                    setEditing(s);
                  }}
                  className="font-label text-label-md text-light-primary hover:underline"
                >
                  Editar setor
                </button>
              </footer>
            </article>
          ))}
        </div>
      )}

      {editing && <SetorFormModal setor={editing} onClose={() => setEditing(null)} onSaved={handleSaved} />}
    </section>
  );
}
