// Classes Tailwind dos componentes do Stitch, reutilizadas pelas telas.
// Mantêm a aparência idêntica aos HTMLs de referência.

export const cardClass =
  'bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm';

export const labelClass = 'flex flex-col gap-gutter-xs';
export const labelTextClass = 'font-label text-label-md text-light-on-surface';

export const inputClass =
  'w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary disabled:bg-light-surface-container-low disabled:text-light-on-surface-variant';

export const btnPrimaryClass =
  'inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change ease-state-change disabled:opacity-50 disabled:cursor-not-allowed';

export const btnSecondaryClass =
  'inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change disabled:opacity-50 disabled:cursor-not-allowed';

export const btnDangerClass =
  'inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-error text-light-on-error hover:opacity-90 transition-colors duration-state-change disabled:opacity-50 disabled:cursor-not-allowed';

export const btnSuccessClass =
  'inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-success text-on-success hover:opacity-90 transition-colors duration-state-change disabled:opacity-50 disabled:cursor-not-allowed';

export const thClass = 'px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant';
export const tdClass = 'px-gutter-md py-gutter-md';
export const linkClass = 'font-label text-label-md text-light-primary hover:underline';
