import React, { useMemo, useState } from 'react';
import { atualizarCategoria, criarCategoria } from '../api/categorias.js';
import SetoresSection from '../components/admin/SetoresSection.jsx';
import AppShell from '../components/layout/AppShell.jsx';
import AlertMessage from '../components/ui/AlertMessage.jsx';
import FieldError from '../components/ui/FieldError.jsx';
import Modal from '../components/ui/Modal.jsx';
import {
  btnPrimaryClass,
  btnSecondaryClass,
  inputClass,
  labelClass,
  labelTextClass,
  tdClass,
  thClass,
} from '../components/ui/styles.js';
import { useCatalogo } from '../context/CatalogoContext.jsx';

function CategoriaFormModal({ categoria, onClose, onSaved }) {
  const isEdit = Boolean(categoria?.id);
  const { setores } = useCatalogo();
  const [nome, setNome] = useState(categoria?.nome || '');
  const [descricao, setDescricao] = useState(categoria?.descricao || '');
  const [setorId, setSetorId] = useState(categoria?.setor?.id ? String(categoria.setor.id) : '');
  const [ativo, setAtivo] = useState(categoria?.ativo !== false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const opcoesSetor = setores.filter((s) => s.ativo || String(s.id) === setorId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!nome.trim()) errs.nome = 'Informe o nome da categoria.';
    if (!descricao.trim()) errs.descricao = 'Informe a descrição.';
    if (!setorId) errs.setorId = 'Selecione o setor responsável.';
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    setError('');
    try {
      const body = { nome: nome.trim(), descricao: descricao.trim(), setorId: Number(setorId), ativo };
      if (isEdit) await atualizarCategoria(categoria.id, body);
      else await criarCategoria(body);
      await onSaved(isEdit ? 'Categoria atualizada com sucesso.' : 'Categoria cadastrada com sucesso.');
    } catch (err) {
      // 409: o nome da categoria é único no sistema inteiro.
      setError(err.message || 'Não foi possível salvar a categoria.');
      if (err.details) setFieldErrors(err.details);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      title={isEdit ? 'Editar categoria' : 'Cadastrar categoria'}
      subtitle="O nome da categoria é único em todo o sistema"
      onClose={onClose}
    >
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
        <label className={labelClass}>
          <span className={labelTextClass}>Setor responsável</span>
          <select value={setorId} onChange={(e) => setSetorId(e.target.value)} className={inputClass}>
            <option value="">Selecione o setor</option>
            {opcoesSetor.map((s) => (
              <option key={s.id} value={String(s.id)}>
                {s.nome}
                {s.ativo ? '' : ' (inativo)'}
              </option>
            ))}
          </select>
          <FieldError message={fieldErrors.setorId} />
        </label>
        <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
          <input
            type="checkbox"
            checked={ativo}
            onChange={(e) => setAtivo(e.target.checked)}
            className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
          />
          <span className="font-body text-body-md text-light-on-surface">Ativa</span>
        </label>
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

export default function AdminSetoresPage() {
  const { categorias, loading, reloadCatalogo } = useCatalogo();
  const [editing, setEditing] = useState(null);
  const [success, setSuccess] = useState('');

  const ordenadas = useMemo(
    () =>
      [...categorias].sort(
        (a, b) =>
          (a.setor?.nome || '').localeCompare(b.setor?.nome || '') || a.nome.localeCompare(b.nome)
      ),
    [categorias]
  );

  const handleSaved = async (msg) => {
    setEditing(null);
    await reloadCatalogo();
    setSuccess(msg);
  };

  return (
    <AppShell
      title="Setores e categorias"
      subtitle="Cadastre os setores de atendimento e as categorias que classificam os chamados"
    >
      <SetoresSection />

      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-title-lg text-light-on-surface">Categorias</h2>
          <button
            type="button"
            onClick={() => {
              setSuccess('');
              setEditing({});
            }}
            className={`${btnSecondaryClass} shrink-0 whitespace-nowrap`}
          >
            <span className="font-label text-label-md">Cadastrar categoria</span>
          </button>
        </div>

        {success && <AlertMessage variant="success" message={success} onClose={() => setSuccess('')} />}

        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th scope="col" className={thClass}>Nome</th>
                  <th scope="col" className={thClass}>Descrição</th>
                  <th scope="col" className={thClass}>Setor</th>
                  <th scope="col" className={thClass}>Status</th>
                  <th scope="col" className={`${thClass} text-right`}>Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {loading && ordenadas.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-gutter-md py-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">
                      Carregando categorias...
                    </td>
                  </tr>
                ) : ordenadas.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-gutter-md py-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">
                      Nenhuma categoria cadastrada.
                    </td>
                  </tr>
                ) : (
                  ordenadas.map((c) => (
                    <tr key={c.id} className="hover:bg-light-surface-container-low transition-colors duration-state-change">
                      <td className={`${tdClass} font-label text-label-lg text-light-on-surface`}>{c.nome}</td>
                      <td className={`${tdClass} font-body text-body-sm text-light-on-surface-variant`}>{c.descricao}</td>
                      <td className={`${tdClass} font-body text-body-sm text-light-on-surface-variant`}>{c.setor?.nome || '—'}</td>
                      <td className={tdClass}>
                        {c.ativo ? (
                          <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-md">
                            Ativa
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-light-surface-variant text-light-on-surface-variant font-label text-label-md">
                            Inativa
                          </span>
                        )}
                      </td>
                      <td className={`${tdClass} text-right whitespace-nowrap`}>
                        <button
                          type="button"
                          onClick={() => {
                            setSuccess('');
                            setEditing(c);
                          }}
                          className="font-label text-label-md text-light-primary hover:underline"
                        >
                          Editar
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {editing && <CategoriaFormModal categoria={editing} onClose={() => setEditing(null)} onSaved={handleSaved} />}
    </AppShell>
  );
}
