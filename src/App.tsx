import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { AppProvider } from './context/AppContext';
import Dashboard from './pages/Dashboard';
import Clientes from './pages/Clientes';
import Conteudos from './pages/Conteudos';
import Campanhas from './pages/Campanhas';
import Tarefas from './pages/Tarefas';
import Calendario from './pages/Calendario';
import Arquivos from './pages/Arquivos';
import Configuracoes from './pages/Configuracoes';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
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
    </AppProvider>
  );
}
