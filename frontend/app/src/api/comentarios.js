import { apiFetch } from './client.js';

export function listarComentariosPorChamado(chamadoId) {
  return apiFetch(`/api/comentarios?chamadoId=${encodeURIComponent(chamadoId)}`);
}

export function criarComentario({ conteudo, chamadoId }) {
  return apiFetch('/api/comentarios', {
    method: 'POST',
    body: { conteudo, chamadoId },
  });
}

export function atualizarComentario(id, { conteudo }) {
  return apiFetch(`/api/comentarios/${id}`, {
    method: 'PUT',
    body: { conteudo },
  });
}

export function excluirComentario(id) {
  return apiFetch(`/api/comentarios/${id}`, {
    method: 'DELETE',
  });
}
