import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { LoadingScreen } from './components/ui/LoadingScreen';
import { AppProvider } from './context/AppContext';
import { AuthProvider, useAuthContext } from './context/AuthContext';

const AuthPage = lazy(() => import('./pages/Auth'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Clientes = lazy(() => import('./pages/Clientes'));
const Conteudos = lazy(() => import('./pages/Conteudos'));
const Campanhas = lazy(() => import('./pages/Campanhas'));
const Tarefas = lazy(() => import('./pages/Tarefas'));
const Calendario = lazy(() => import('./pages/Calendario'));
const Arquivos = lazy(() => import('./pages/Arquivos'));
const Configuracoes = lazy(() => import('./pages/Configuracoes'));

function ProtectedWorkspace() {
  const { isEnabled, isLoading, isRecoveryMode, profile } = useAuthContext();

  if (isEnabled && isLoading) {
    return <LoadingScreen />;
  }

  if (isEnabled && isRecoveryMode) {
    return <Navigate to="/auth?mode=recovery" replace />;
  }

  if (isEnabled && !profile) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <AppProvider currentUser={profile} authEnabled={isEnabled}>
      <Layout />
    </AppProvider>
  );
}

function AuthRoute() {
  const { isEnabled, isLoading, isRecoveryMode, profile } = useAuthContext();

  if (!isEnabled) {
    return <Navigate to="/" replace />;
  }

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (profile && !isRecoveryMode) {
    return <Navigate to="/" replace />;
  }

  return (
    <Suspense fallback={<LoadingScreen />}>
      <AuthPage />
    </Suspense>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/auth" element={<AuthRoute />} />
          <Route path="/" element={<ProtectedWorkspace />}>
            <Route index element={<Dashboard />} />
            <Route path="clientes" element={<Clientes />} />
            <Route path="clientes/:clientId" element={<Clientes />} />
            <Route path="conteudos" element={<Conteudos />} />
            <Route path="conteudos/:contentId" element={<Conteudos />} />
            <Route path="campanhas" element={<Campanhas />} />
            <Route path="campanhas/:campaignId" element={<Campanhas />} />
            <Route path="tarefas" element={<Tarefas />} />
            <Route path="calendario" element={<Calendario />} />
            <Route path="arquivos" element={<Arquivos />} />
            <Route path="configuracoes" element={<Configuracoes />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
