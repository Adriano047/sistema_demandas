import React, { useState } from 'react';
import {
  atualizarComentario,
  criarComentario,
  excluirComentario,
} from '../api/comentarios.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDateTime } from '../utils/formatters.js';
import AlertMessage from './ui/AlertMessage.jsx';

export default function ComentariosPanel({ chamadoId, comentarios, onReload }) {
  const { user } = useAuth();
  const [conteudo, setConteudo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [busyId, setBusyId] = useState(null);

  const canManageComment = (comentario) => {
    if (!user) return false;
    return user.role === 'ADMIN' || comentario.usuarioId === user.id;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = conteudo.trim();
    if (!trimmed) return;
    setError('');
    setSubmitting(true);
    try {
      await criarComentario({ conteudo: trimmed, chamadoId: Number(chamadoId) });
      setConteudo('');
      await onReload();
    } catch (err) {
      setError(err.message || 'Não foi possível publicar o comentário.');
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (comentario) => {
    setEditingId(comentario.id);
    setEditText(comentario.conteudo || '');
    setError('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText('');
  };

  const handleSaveEdit = async (id) => {
    const trimmed = editText.trim();
    if (!trimmed) return;
    setBusyId(id);
    setError('');
    try {
      await atualizarComentario(id, { conteudo: trimmed });
      setEditingId(null);
      setEditText('');
      await onReload();
    } catch (err) {
      setError(err.message || 'Não foi possível editar o comentário.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Deseja realmente excluir este comentário?')) return;
    setBusyId(id);
    setError('');
    try {
      await excluirComentario(id);
      await onReload();
    } catch (err) {
      setError(err.message || 'Não foi possível excluir o comentário.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
      <h2 className="font-headline text-title-lg text-light-on-surface">
        Comentários e interações
      </h2>

      {error && <AlertMessage variant="error" message={error} onClose={() => setError('')} />}

      {comentarios.length === 0 ? (
        <p className="font-body text-body-sm text-light-on-surface-variant">
          Nenhum comentário registrado até o momento.
        </p>
      ) : (
        <div className="flex flex-col gap-gutter-md">
          {comentarios.map((item) => {
            const isEditing = editingId === item.id;
            const editable = canManageComment(item);
            return (
              <div
                key={item.id}
                className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <span className="font-label text-label-md text-light-on-surface">
                    {item.nomeUsuario}
                  </span>
                  <div className="flex items-center gap-gutter-sm">
                    <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                      {formatDateTime(item.dataHoraCriacao)}
                    </span>
                    {editable && !isEditing && (
                      <div className="flex items-center gap-gutter-xs">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          className="font-label text-label-sm text-light-primary hover:underline"
                        >
                          Editar
                        </button>
                        <span className="text-light-outline-variant">•</span>
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => handleDelete(item.id)}
                          className="font-label text-label-sm text-light-error hover:underline disabled:opacity-50"
                        >
                          Excluir
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {isEditing ? (
                  <div className="flex flex-col gap-gutter-sm pt-gutter-xs">
                    <textarea
                      rows={3}
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                    />
                    <div className="flex items-center justify-end gap-gutter-xs">
                      <button
                        type="button"
                        onClick={cancelEdit}
                        className="px-gutter-sm py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low"
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        disabled={busyId === item.id || !editText.trim()}
                        onClick={() => handleSaveEdit(item.id)}
                        className="px-gutter-sm py-gutter-xs rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container disabled:opacity-50"
                      >
                        Salvar
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="font-body text-body-md text-light-on-surface text-pretty whitespace-pre-line">
                    {item.conteudo}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant"
      >
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface">
            Adicionar comentário
          </span>
          <textarea
            rows={3}
            value={conteudo}
            onChange={(e) => setConteudo(e.target.value)}
            placeholder="Escreva uma atualização ou informação complementar..."
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          />
        </label>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting || !conteudo.trim()}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change disabled:opacity-50"
          >
            <span className="font-label text-label-lg">
              {submitting ? 'Publicando...' : 'Publicar comentário'}
            </span>
          </button>
        </div>
      </form>
    </section>
  );
}
