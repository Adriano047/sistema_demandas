import { apiFetch } from './client.js';

export function listarCategorias() {
  return apiFetch('/api/categorias');
}

export function buscarCategoria(id) {
  return apiFetch(`/api/categorias/${id}`);
}

export function criarCategoria({ nome, descricao, setorId, ativo }) {
  const body = { nome, descricao, setorId };
  if (ativo !== undefined) body.ativo = ativo;
  return apiFetch('/api/categorias', {
    method: 'POST',
    body,
  });
}

export function atualizarCategoria(id, { nome, descricao, setorId, ativo }) {
  const body = { nome, descricao, setorId };
  if (ativo !== undefined) body.ativo = ativo;
  return apiFetch(`/api/categorias/${id}`, {
    method: 'PUT',
    body,
  });
}
