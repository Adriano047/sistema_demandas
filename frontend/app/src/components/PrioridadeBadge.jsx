import React from 'react';
import { getPrioridadeInfo } from '../utils/dominios.js';

export default function PrioridadeBadge({ prioridade, prefix = '' }) {
  const info = getPrioridadeInfo(prioridade);
  return (
    <span
      className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-md whitespace-nowrap ${info.badgeClass}`}
    >
      {prefix ? `${prefix}${info.label}` : info.label}
    </span>
  );
}
