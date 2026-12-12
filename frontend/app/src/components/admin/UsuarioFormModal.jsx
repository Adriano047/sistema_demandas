import React, { useEffect, useMemo, useState } from 'react';
import { atualizarUsuario, criarUsuario, listarUsuarios } from '../../api/usuarios.js';
import { useCatalogo } from '../../context/CatalogoContext.jsx';
import { ROLE_OPTIONS } from '../../utils/dominios.js';
import AlertMessage from '../ui/AlertMessage.jsx';
import FieldError from '../ui/FieldError.jsx';
import Modal from '../ui/Modal.jsx';
import {
  btnPrimaryClass,
  btnSecondaryClass,
  inputClass,
  labelClass,
  labelTextClass,
} from '../ui/styles.js';

/**
 * Cadastro e edição de usuário (ADMIN).
 * PUT: senha vazia não é enviada (mantém a atual) e o gestorId atual é sempre
 * reenviado, porque o backend remove o gestor quando o campo vem nulo.
 */
export default function UsuarioFormModal({ usuario, onClose, onSaved }) {
  const isEdit = Boolean(usuario?.id);
  const { setores } = useCatalogo();

  const [form, setForm] = useState({
    nome: usuario?.nome || '',
    emailInstitucional: usuario?.emailInstitucional || '',
    registroFuncionario: usuario?.registroFuncionario || '',
    senha: '',
    setorId: usuario?.setorId ? String(usuario.setorId) : '',
    role: usuario?.role || 'SOLICITANTE',
    gestorId: usuario?.gestorId ? String(usuario.gestorId) : '',
  });
  const [gestores, setGestores] = useState([]);
  const [gestoresError, setGestoresError] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    listarUsuarios({ role: 'GESTOR', limit: 100, sort: 'nome' })
      .then((resp) => {
        if (active) setGestores(Array.isArray(resp?.data) ? resp.data : []);
      })
      .catch((err) => {
        if (active) setGestoresError(err.message || 'Não foi possível carregar os gestores.');
      });
    return () => {
      active = false;
    };
  }, []);

  const set = (campo) => (e) => {
    setForm((f) => ({ ...f, [campo]: e.target.value }));
    if (fieldErrors[campo]) setFieldErrors((f) => ({ ...f, [campo]: undefined }));
  };

  // Setores ativos, mais o setor atual do usuário caso esteja inativo.
  const opcoesSetor = useMemo(
    () => setores.filter((s) => s.ativo || String(s.id) === form.setorId),
    [setores, form.setorId]
  );

  // Gestores ativos (sem o próprio usuário), mais o gestor atual caso esteja inativo.
  const opcoesGestor = useMemo(
    () =>
      gestores.filter(
        (g) => g.id !== usuario?.id && (g.ativo || String(g.id) === form.gestorId)
      ),
    [gestores, usuario?.id, form.gestorId]
  );
  const gestorAtualAusente =
    form.gestorId && !opcoesGestor.some((g) => String(g.id) === form.gestorId);

  const validar = () => {
    const errs = {};
    if (!form.nome.trim()) errs.nome = 'Informe o nome.';
    if (!form.emailInstitucional.trim()) errs.emailInstitucional = 'Informe o e-mail institucional.';
    else if (!/^\S+@\S+\.\S+$/.test(form.emailInstitucional.trim())) errs.emailInstitucional = 'E-mail inválido.';
    if (!form.registroFuncionario.trim()) errs.registroFuncionario = 'Informe o registro.';
    if (!isEdit && !form.senha) errs.senha = 'A senha é obrigatória no cadastro.';
    if (form.senha && form.senha.length < 8) errs.senha = 'A senha deve ter pelo menos 8 caracteres.';
    if (!form.setorId) errs.setorId = 'Selecione o setor.';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validar();
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    const body = {
      nome: form.nome.trim(),
      emailInstitucional: form.emailInstitucional.trim(),
      registroFuncionario: form.registroFuncionario.trim(),
      setorId: Number(form.setorId),
      role: form.role,
      gestorId: form.gestorId ? Number(form.gestorId) : null,
    };
    if (form.senha) body.senha = form.senha;

    setSaving(true);
    setError('');
    try {
      if (isEdit) await atualizarUsuario(usuario.id, body);
      else await criarUsuario(body);
      await onSaved(isEdit ? 'Usuário atualizado com sucesso.' : 'Usuário cadastrado com sucesso.');
    } catch (err) {
      setError(err.message || 'Não foi possível salvar o usuário.');
      if (err.details) setFieldErrors(err.details);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      maxWidth="max-w-2xl"
      title={isEdit ? 'Editar acesso' : 'Cadastrar usuário'}
      subtitle={isEdit ? usuario.emailInstitucional : 'O usuário acessa a plataforma com o e-mail e a senha informados'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-gutter-md">
        {error && <AlertMessage variant="error" message={error} />}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <label className={`sm:col-span-2 ${labelClass}`}>
            <span className={labelTextClass}>Nome</span>
            <input value={form.nome} onChange={set('nome')} className={inputClass} />
            <FieldError message={fieldErrors.nome} />
          </label>
          <label className={labelClass}>
            <span className={labelTextClass}>E-mail institucional</span>
            <input type="email" value={form.emailInstitucional} onChange={set('emailInstitucional')} className={inputClass} />
            <FieldError message={fieldErrors.emailInstitucional} />
          </label>
          <label className={labelClass}>
            <span className={labelTextClass}>Registro</span>
            <input value={form.registroFuncionario} onChange={set('registroFuncionario')} className={inputClass} />
            <FieldError message={fieldErrors.registroFuncionario} />
          </label>
          <label className={labelClass}>
            <span className={labelTextClass}>Senha</span>
            <input
              type="password"
              autoComplete="new-password"
              value={form.senha}
              onChange={set('senha')}
              placeholder={isEdit ? 'Deixe em branco para manter' : 'Mínimo de 8 caracteres'}
              className={inputClass}
            />
            <FieldError message={fieldErrors.senha} />
          </label>
          <label className={labelClass}>
            <span className={labelTextClass}>Setor</span>
            <select value={form.setorId} onChange={set('setorId')} className={inputClass}>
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
          <label className={labelClass}>
            <span className={labelTextClass}>Nível de acesso</span>
            <select value={form.role} onChange={set('role')} className={inputClass}>
              {ROLE_OPTIONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
            <FieldError message={fieldErrors.role} />
          </label>
          <label className={labelClass}>
            <span className={labelTextClass}>Gestor (opcional)</span>
            <select value={form.gestorId} onChange={set('gestorId')} className={inputClass}>
              <option value="">Sem gestor</option>
              {gestorAtualAusente && (
                <option value={form.gestorId}>{usuario?.gestorNome || `#${form.gestorId}`}</option>
              )}
              {opcoesGestor.map((g) => (
                <option key={g.id} value={String(g.id)}>
                  {g.nome} · {g.setorNome}
                </option>
              ))}
            </select>
            <FieldError message={fieldErrors.gestorId || gestoresError} />
          </label>
        </div>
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
