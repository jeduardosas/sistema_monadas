import React, { StrictMode } from 'react';
import Sidebar from './Sidebar.jsx';
import '../styles/layout.css';

const Layout = ({ children }) => {
  return (
    <div className="layout">
      <Sidebar />
      <main className="main-content">
        {children}
      </main>
    </div>
  );
};

export default Layout;