import { isStatusFinal } from './dominios.js';

// Espelha as regras do ChamadoService para decidir quais ações exibir.
// É só experiência de uso: o backend valida tudo de novo.

/** Solicitante enquanto ABERTO, ou ADMIN. */
export function podeEditarChamado(chamado, user) {
  if (!chamado || !user) return false;
  if (user.role === 'ADMIN') return true;
  return chamado.solicitanteId === user.id && chamado.status === 'ABERTO';
}

/** ADMIN, ou GESTOR do setor da categoria do chamado. */
export function podeGerirChamado(chamado, user, setorDoChamado) {
  if (!chamado || !user) return false;
  if (user.role === 'ADMIN') return true;
  return user.role === 'GESTOR' && Boolean(setorDoChamado) && setorDoChamado.id === user.setorId;
}

/** TECNICO responsável (ou ADMIN) com o chamado não encerrado. */
export function podeAtenderChamado(chamado, user) {
  if (!chamado || !user || isStatusFinal(chamado.status)) return false;
  if (user.role === 'ADMIN') return true;
  return user.role === 'TECNICO' && chamado.responsavelId === user.id;
}
