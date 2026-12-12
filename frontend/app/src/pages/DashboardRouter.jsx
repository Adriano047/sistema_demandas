import React from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import DashboardGestorPage from './DashboardGestorPage.jsx';
import DashboardSolicitantePage from './DashboardSolicitantePage.jsx';
import DashboardTecnicoPage from './DashboardTecnicoPage.jsx';

export default function DashboardRouter() {
  const { user } = useAuth();

  if (user?.role === 'TECNICO') {
    return <DashboardTecnicoPage />;
  }

  if (user?.role === 'GESTOR' || user?.role === 'ADMIN') {
    return <DashboardGestorPage />;
  }

  return <DashboardSolicitantePage />;
}
