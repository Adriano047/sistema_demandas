export function formatDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return '—';
  const cleanDate = dateStr.split('T')[0];
  const parts = cleanDate.split('-');
  if (parts.length !== 3) return dateStr;
  const [year, month, day] = parts;
  return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`;
}

export function formatDateTime(dateTimeStr) {
  if (!dateTimeStr || typeof dateTimeStr !== 'string') return '—';
  const [datePart, timePart = ''] = dateTimeStr.split('T');
  const formattedDate = formatDate(datePart);
  const cleanTime = timePart.slice(0, 5);
  if (!cleanTime || cleanTime.length < 5) return formattedDate;
  return `${formattedDate} às ${cleanTime}`;
}

export function formatProtocolo(chamado) {
  if (!chamado) return '—';
  const yearPart =
    typeof chamado.dataAbertura === 'string' && chamado.dataAbertura.includes('-')
      ? chamado.dataAbertura.split('-')[0]
      : '0000';
  const seqPart = String(chamado.id ?? 0).padStart(4, '0');
  return `CH-${yearPart}-${seqPart}`;
}

export function getInitials(nome = '') {
  const words = nome.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '??';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

export function isWithinLastNDays(dateStr, days = 7) {
  if (!dateStr || typeof dateStr !== 'string') return false;
  const clean = dateStr.split('T')[0];
  const parts = clean.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return false;
  const [y, m, d] = parts;
  const target = new Date(y, m - 1, d);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = today.getTime() - target.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  return diffDays >= 0 && diffDays <= days;
}
