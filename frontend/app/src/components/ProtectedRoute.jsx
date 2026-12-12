import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import AppShell from './layout/AppShell.jsx';

export default function ProtectedRoute({ roles, children }) {
  const { isAuthenticated, loading, user } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-light-surface flex items-center justify-center p-gutter-lg">
        <div className="flex items-center gap-gutter-sm text-light-on-surface-variant font-body text-body-md">
          <span className="material-symbols-outlined animate-spin text-light-primary">progress_activity</span>
          <span>Carregando sessão...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && roles.length > 0 && !roles.includes(user?.role)) {
    return (
      <AppShell title="Acesso restrito" subtitle="Permissão insuficiente para acessar esta página">
        <div className="max-w-xl mx-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl shadow-sm flex flex-col items-start gap-gutter-md">
          <div className="w-10 h-10 rounded-full bg-light-error-container text-light-on-error-container flex items-center justify-center">
            <span className="material-symbols-outlined">lock</span>
          </div>
          <h2 className="font-headline text-title-lg text-light-on-surface">
            Você não tem permissão para acessar esta funcionalidade
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Seu perfil atual não possui acesso a esta tela. Caso precise de alteração de permissões, procure o administrador do sistema.
          </p>
        </div>
      </AppShell>
    );
  }

  return children;
}
