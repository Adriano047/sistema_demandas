import React from 'react';
import { Link } from 'react-router-dom';
import { btnPrimaryClass } from '../components/ui/styles.js';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-light-surface flex items-center justify-center p-gutter-lg">
      <section className="max-w-md w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl shadow-sm flex flex-col items-start gap-gutter-md">
        <div className="w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface-variant flex items-center justify-center">
          <span className="material-symbols-outlined" aria-hidden="true">
            travel_explore
          </span>
        </div>
        <h1 className="font-headline text-headline-md text-light-on-surface">Página não encontrada</h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          O endereço acessado não existe ou foi removido.
        </p>
        <Link to="/dashboard" className={btnPrimaryClass}>
          <span className="font-label text-label-lg">Voltar para a visão geral</span>
        </Link>
      </section>
    </div>
  );
}
