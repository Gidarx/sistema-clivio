import React, { Suspense, lazy } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { BrowserRouter, Navigate, Route, Routes, useParams } from "react-router-dom";
import { ErrorBoundary } from "./components/ui/ErrorBoundary";
import { Layout } from "./components/layout/Layout";
import { LoadingScreen } from "./components/ui/LoadingScreen";
import { AppProvider, useAppContext } from "./context/AppContext";
import { AuthProvider, useAuthContext } from "./context/AuthContext";
import { WorkspaceModule } from "./types";
import { isWorkspaceModuleEnabled } from "./utils/workspaceMode";

const AuthPage = lazy(() => import("./pages/Auth"));
const EmailConfirmationPage = lazy(() => import("./pages/EmailConfirmation"));
const Landing = lazy(() => import("./pages/Landing"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Clientes = lazy(() => import("./pages/Clientes"));
const Conteudos = lazy(() => import("./pages/Conteudos"));
const Campanhas = lazy(() => import("./pages/Campanhas"));
const Projetos = lazy(() => import("./pages/Projetos"));
const Producao = lazy(() => import("./pages/Producao"));
const Tarefas = lazy(() => import("./pages/Tarefas"));
const Calendario = lazy(() => import("./pages/Calendario"));
const Arquivos = lazy(() => import("./pages/Arquivos"));
const Configuracoes = lazy(() => import("./pages/Configuracoes"));

function WorkspaceModuleRoute({
  moduleId,
  children,
}: React.PropsWithChildren<{
  moduleId: WorkspaceModule;
}>) {
  const { state } = useAppContext();

  if (!isWorkspaceModuleEnabled(state.settings, moduleId)) {
    return <Navigate to="/app" replace />;
  }

  return <>{children}</>;
}

function ProtectedWorkspace() {
  const { isEnabled, isLoading, isRecoveryMode, isSigningOut, profile } = useAuthContext();

  if (isEnabled && isLoading) {
    return <LoadingScreen />;
  }

  if (isEnabled && isSigningOut) {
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
      <ErrorBoundary>
        <Layout />
      </ErrorBoundary>
    </AppProvider>
  );
}

function AuthRoute() {
  const { isEnabled, isLoading, isRecoveryMode, profile } = useAuthContext();

  if (!isEnabled) {
    return <Navigate to="/app" replace />;
  }

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (profile && !isRecoveryMode) {
    return <Navigate to="/app" replace />;
  }

  return (
    <Suspense fallback={<LoadingScreen />}>
      <AuthPage />
    </Suspense>
  );
}

function EmailConfirmationRoute() {
  const { isEnabled } = useAuthContext();

  if (!isEnabled) {
    return <Navigate to="/app" replace />;
  }

  return (
    <Suspense fallback={<LoadingScreen />}>
      <EmailConfirmationPage />
    </Suspense>
  );
}

function RootRoute() {
  const { isEnabled, isLoading, isRecoveryMode, profile } = useAuthContext();

  if (!isEnabled) {
    return <ProtectedWorkspace />;
  }

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (profile && !isRecoveryMode) {
    return <Navigate to="/app" replace />;
  }

  return (
    <Suspense fallback={<LoadingScreen />}>
      <Landing />
    </Suspense>
  );
}

function LegacyCampaignRoute() {
  const { campaignId } = useParams();

  return <Navigate to={campaignId ? `/app/campanhas/${campaignId}` : "/app/campanhas"} replace />;
}

export default function App() {
  const workspaceRoutes = (
    <>
      <Route index element={<Dashboard />} />
      <Route path="clientes" element={<WorkspaceModuleRoute moduleId="clients"><Clientes /></WorkspaceModuleRoute>} />
      <Route path="clientes/:clientId" element={<WorkspaceModuleRoute moduleId="clients"><Clientes /></WorkspaceModuleRoute>} />
      <Route path="conteudos" element={<WorkspaceModuleRoute moduleId="contents"><Conteudos /></WorkspaceModuleRoute>} />
      <Route path="conteudos/:contentId" element={<WorkspaceModuleRoute moduleId="contents"><Conteudos /></WorkspaceModuleRoute>} />
      <Route path="campanhas" element={<WorkspaceModuleRoute moduleId="campaigns"><Campanhas /></WorkspaceModuleRoute>} />
      <Route path="campanhas/:campaignId" element={<WorkspaceModuleRoute moduleId="campaigns"><Campanhas /></WorkspaceModuleRoute>} />
      <Route path="projetos" element={<WorkspaceModuleRoute moduleId="projects"><Projetos /></WorkspaceModuleRoute>} />
      <Route path="projetos/:projectId" element={<WorkspaceModuleRoute moduleId="projects"><Projetos /></WorkspaceModuleRoute>} />
      <Route path="producao" element={<WorkspaceModuleRoute moduleId="production"><Producao /></WorkspaceModuleRoute>} />
      <Route path="tarefas" element={<WorkspaceModuleRoute moduleId="tasks"><Tarefas /></WorkspaceModuleRoute>} />
      <Route path="calendario" element={<WorkspaceModuleRoute moduleId="calendar"><Calendario /></WorkspaceModuleRoute>} />
      <Route path="arquivos" element={<WorkspaceModuleRoute moduleId="files"><Arquivos /></WorkspaceModuleRoute>} />
      <Route path="configuracoes" element={<WorkspaceModuleRoute moduleId="settings"><Configuracoes /></WorkspaceModuleRoute>} />
      <Route path="*" element={<Navigate to="/app" replace />} />
    </>
  );

  return (
    <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RootRoute />}>
            {workspaceRoutes}
          </Route>
          <Route path="/campanhas" element={<LegacyCampaignRoute />} />
          <Route path="/campanhas/:campaignId" element={<LegacyCampaignRoute />} />
          <Route path="/auth" element={<AuthRoute />} />
          <Route path="/auth/confirmar-email" element={<EmailConfirmationRoute />} />
          <Route path="/app" element={<ProtectedWorkspace />}>
            {workspaceRoutes}
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
    </QueryClientProvider>
    </ErrorBoundary>
  );
}

