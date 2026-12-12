import { apiFetch } from './client.js';

export function listarSetores() {
  return apiFetch('/api/setores');
}

export function buscarSetor(id) {
  return apiFetch(`/api/setores/${id}`);
}

export function criarSetor({ nome, descricao }) {
  return apiFetch('/api/setores', {
    method: 'POST',
    body: { nome, descricao },
  });
}

export function atualizarSetor(id, { nome, descricao, ativo }) {
  const body = { nome, descricao };
  if (ativo !== undefined) {
    body.ativo = ativo;
  }
  return apiFetch(`/api/setores/${id}`, {
    method: 'PUT',
    body,
  });
}
