import { apiFetch } from './client.js';

export function listarUsuarios(params = {}) {
  const search = new URLSearchParams();
  if (params.page !== undefined && params.page !== null) search.set('page', String(params.page));
  if (params.limit !== undefined && params.limit !== null) search.set('limit', String(params.limit));
  if (params.sort) search.set('sort', params.sort);
  if (params.order) search.set('order', params.order);
  if (params.nome !== undefined && params.nome !== '') search.set('nome', params.nome);
  if (params.setorId !== undefined && params.setorId !== '') search.set('setorId', String(params.setorId));
  if (params.role) search.set('role', params.role);

  const qs = search.toString();
  return apiFetch(`/api/usuarios${qs ? `?${qs}` : ''}`);
}

export function buscarUsuario(id) {
  return apiFetch(`/api/usuarios/${id}`);
}

export function criarUsuario(body) {
  return apiFetch('/api/usuarios', {
    method: 'POST',
    body,
  });
}

export function atualizarUsuario(id, body) {
  return apiFetch(`/api/usuarios/${id}`, {
    method: 'PUT',
    body,
  });
}

export function desativarUsuario(id) {
  return apiFetch(`/api/usuarios/${id}`, {
    method: 'DELETE',
  });
}

export function reativarUsuario(id) {
  return apiFetch(`/api/usuarios/${id}/reativar`, {
    method: 'PATCH',
  });
}
