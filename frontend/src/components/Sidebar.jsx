import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import '../styles/sidebar.css';

const Sidebar = () => {
  const { logout, usuario } = useAuth();
  const [abierto, setAbierto] = useState(false);

  const cerrar = () => setAbierto(false);

  return (
    <>
      {/* Botón hamburguesa — solo mobile */}
      <button className="hamburguesa" onClick={() => setAbierto(!abierto)}>
        {abierto ? '✕' : '☰'}
      </button>

      {/* Overlay oscuro al abrir en mobile */}
      {abierto && <div className="sidebar-overlay" onClick={cerrar} />}

      <aside className={`sidebar ${abierto ? 'abierto' : ''}`}>
        <div className="sidebar-logo">
          <img src="/logo.png" alt="Logo" />
        </div>

        <nav className="sidebar-nav">
          <NavLink to="/" end className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={cerrar}>
            🏠 Dashboard
          </NavLink>
          <NavLink to="/pedidos" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={cerrar}>
            📋 Pedidos
          </NavLink>
          <NavLink to="/nuevo-pedido" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={cerrar}>
            ✨ Nuevo Pedido
          </NavLink>
          <NavLink to="/configuracion" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={cerrar}>
            ⚙️ Configuración
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <span>👤 {usuario}</span>
          <button onClick={logout} className="btn-logout">Cerrar sesión</button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;