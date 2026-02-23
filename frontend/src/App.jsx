import React, { StrictMode } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import RutaProtegida from './components/RutaProtegida.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Pedidos from './pages/Pedidos.jsx';
import NuevoPedido from './pages/NuevoPedido.jsx';
import Configuracion from './pages/Configuracion.jsx';
import PedidoDetalle from './pages/PedidoDetalle.jsx';

const App = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={
        <RutaProtegida>
          <Layout><Dashboard /></Layout>
        </RutaProtegida>
      } />
      <Route path="/pedidos" element={
        <RutaProtegida>
          <Layout><Pedidos /></Layout>
        </RutaProtegida>
      } />
      <Route path="/pedidos/:id" element={
        <RutaProtegida>
          <Layout><PedidoDetalle /></Layout>
        </RutaProtegida>
      } />
      <Route path="/nuevo-pedido" element={
        <RutaProtegida>
          <Layout><NuevoPedido /></Layout>
        </RutaProtegida>
      } />
      <Route path="/configuracion" element={
        <RutaProtegida>
          <Layout><Configuracion /></Layout>
        </RutaProtegida>
      } />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;