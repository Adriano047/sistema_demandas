import { apiFetch } from './client.js';

export function listarChamados() {
  return apiFetch('/api/chamados');
}

export function buscarChamado(id) {
  return apiFetch(`/api/chamados/${id}`);
}

export function criarChamado({ titulo, descricao, categoriaId }) {
  return apiFetch('/api/chamados', {
    method: 'POST',
    body: { titulo, descricao, categoriaId },
  });
}

export function atualizarChamado(id, { titulo, descricao, categoriaId }) {
  return apiFetch(`/api/chamados/${id}`, {
    method: 'PUT',
    body: { titulo, descricao, categoriaId },
  });
}

export function triagemChamado(id, { prioridade, responsavelId }) {
  return apiFetch(`/api/chamados/${id}/triagem`, {
    method: 'PATCH',
    body: { prioridade, responsavelId },
  });
}

export function registrarSolucaoChamado(id, { solucao }) {
  return apiFetch(`/api/chamados/${id}/solucao`, {
    method: 'PATCH',
    body: { solucao },
  });
}

export function alterarStatusChamado(id, { status }) {
  return apiFetch(`/api/chamados/${id}/status`, {
    method: 'PATCH',
    body: { status },
  });
}
