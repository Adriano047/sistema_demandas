import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AdminSetoresPage from './pages/AdminSetoresPage.jsx';
import AdminUsuariosPage from './pages/AdminUsuariosPage.jsx';
import ChamadoFormPage from './pages/ChamadoFormPage.jsx';
import DashboardRouter from './pages/DashboardRouter.jsx';
import DetalhesChamadoPage from './pages/DetalhesChamadoPage.jsx';
import ExecucaoChamadoPage from './pages/ExecucaoChamadoPage.jsx';
import ListaChamadosPage from './pages/ListaChamadosPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import TriagemPage from './pages/TriagemPage.jsx';

// Matriz de acesso por tela (SPEC 5.7). O backend continua sendo a barreira real.
const GESTAO = ['GESTOR', 'ADMIN'];

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardRouter />
          </ProtectedRoute>
        }
      />

      <Route
        path="/chamados"
        element={
          <ProtectedRoute>
            <ListaChamadosPage modo="meus" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/chamados/novo"
        element={
          <ProtectedRoute>
            <ChamadoFormPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/chamados/:id"
        element={
          <ProtectedRoute>
            <DetalhesChamadoPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/chamados/:id/editar"
        element={
          <ProtectedRoute>
            <ChamadoFormPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/atendimento"
        element={
          <ProtectedRoute roles={['TECNICO']}>
            <ListaChamadosPage modo="atendimento" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/atendimento/:id"
        element={
          <ProtectedRoute roles={['TECNICO', 'ADMIN']}>
            <ExecucaoChamadoPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/triagem"
        element={
          <ProtectedRoute roles={GESTAO}>
            <TriagemPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/equipe"
        element={
          <ProtectedRoute roles={GESTAO}>
            <ListaChamadosPage modo="equipe" />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={['ADMIN']}>
            <AdminUsuariosPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/setores"
        element={
          <ProtectedRoute roles={['ADMIN']}>
            <AdminSetoresPage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
