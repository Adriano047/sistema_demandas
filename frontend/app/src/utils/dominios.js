export const STATUS_CONFIG = {
  ABERTO: {
    label: 'Aberto',
    badgeClass: 'bg-light-secondary-container text-light-on-secondary-container',
    isFinal: false,
  },
  EM_TRIAGEM: {
    label: 'Em análise',
    badgeClass: 'bg-light-secondary-container text-light-on-secondary-container',
    isFinal: false,
  },
  ATRIBUIDO: {
    label: 'Atribuído',
    badgeClass: 'bg-info-container text-on-info-container',
    isFinal: false,
  },
  EM_ANDAMENTO: {
    label: 'Em execução',
    badgeClass: 'bg-info-container text-on-info-container',
    isFinal: false,
  },
  PENDENTE: {
    label: 'Aguardando retorno',
    badgeClass: 'bg-warning-container text-on-warning-container',
    isFinal: false,
  },
  AGUARDANDO_GESTOR: {
    label: 'Aguardando validação',
    badgeClass: 'bg-warning-container text-on-warning-container',
    isFinal: false,
  },
  RESOLVIDO: {
    label: 'Concluído',
    badgeClass: 'bg-success-container text-on-success-container',
    isFinal: true,
  },
  SEM_SOLUCAO: {
    label: 'Encerrado sem solução',
    badgeClass: 'bg-light-error-container text-light-on-error-container',
    isFinal: true,
  },
  FECHADO: {
    label: 'Encerrado',
    badgeClass: 'bg-success-container text-on-success-container',
    isFinal: true,
  },
};

export const STATUS_OPTIONS = Object.entries(STATUS_CONFIG).map(([value, cfg]) => ({
  value,
  label: cfg.label,
}));

export const PRIORIDADE_CONFIG = {
  URGENTE: {
    label: 'Crítica',
    selectLabel: 'Crítica — Operação parada',
    badgeClass: 'bg-light-error-container text-light-on-error-container',
    rank: 5,
  },
  ALTA: {
    label: 'Alta',
    selectLabel: 'Alta — Impacto relevante',
    badgeClass: 'bg-warning-container text-on-warning-container',
    rank: 4,
  },
  MEDIA: {
    label: 'Média',
    selectLabel: 'Média — Fluxo normal',
    badgeClass: 'bg-light-secondary-container text-light-on-secondary-container',
    rank: 3,
  },
  BAIXA: {
    label: 'Baixa',
    selectLabel: 'Baixa — Sem urgência',
    badgeClass: 'bg-light-secondary-container text-light-on-secondary-container',
    rank: 2,
  },
  A_DEFINIR: {
    label: 'A definir',
    selectLabel: 'A definir',
    badgeClass: 'bg-light-secondary-container text-light-on-secondary-container',
    rank: 1,
  },
};

export const PRIORIDADES_TRIAGEM = ['URGENTE', 'ALTA', 'MEDIA', 'BAIXA'];

export const ROLE_LABELS = {
  SOLICITANTE: 'Solicitante',
  TECNICO: 'Técnico / Atendente',
  GESTOR: 'Gestor',
  ADMIN: 'Administrador',
};

export const ROLE_BADGE_CLASS = {
  SOLICITANTE: 'bg-light-secondary-container text-light-on-secondary-container',
  TECNICO: 'bg-light-secondary-container text-light-on-secondary-container',
  GESTOR: 'bg-info-container text-on-info-container',
  ADMIN: 'bg-light-primary-container text-light-on-primary-container',
};

export const STATUS_TRIAGEM = ['ABERTO', 'EM_TRIAGEM'];
export const STATUS_VALIDACAO = ['RESOLVIDO', 'AGUARDANDO_GESTOR'];

export const ROLE_OPTIONS = Object.entries(ROLE_LABELS).map(([value, label]) => ({
  value,
  label,
}));

export function isStatusFinal(status) {
  return Boolean(STATUS_CONFIG[status]?.isFinal);
}

export function getStatusInfo(status) {
  return (
    STATUS_CONFIG[status] || {
      label: status || '—',
      badgeClass: 'bg-light-secondary-container text-light-on-secondary-container',
      isFinal: false,
    }
  );
}

export function getPrioridadeInfo(prioridade) {
  return (
    PRIORIDADE_CONFIG[prioridade] || {
      label: prioridade || '—',
      selectLabel: prioridade || '—',
      badgeClass: 'bg-light-secondary-container text-light-on-secondary-container',
      rank: 0,
    }
  );
}

export function compareByPrioridadeDesc(a, b) {
  const rankA = getPrioridadeInfo(a?.prioridade).rank;
  const rankB = getPrioridadeInfo(b?.prioridade).rank;
  if (rankB !== rankA) return rankB - rankA;
  return (b?.id ?? 0) - (a?.id ?? 0);
}
