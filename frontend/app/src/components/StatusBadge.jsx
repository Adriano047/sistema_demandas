import React from 'react';
import { getStatusInfo } from '../utils/dominios.js';

export default function StatusBadge({ status }) {
  const info = getStatusInfo(status);
  return (
    <span
      className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-md whitespace-nowrap ${info.badgeClass}`}
    >
      {info.label}
    </span>
  );
}
