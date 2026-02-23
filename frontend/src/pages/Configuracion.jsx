import React, { StrictMode } from 'react';
import { useState } from 'react';
import CrudModelos from '../components/config/CrudModelos.jsx';
import CrudPaquetes from '../components/config/CrudPaquetes.jsx';
import CrudTiposEvento from '../components/config/CrudTiposEvento.jsx';
import CrudCamposEvento from '../components/config/CrudCamposEvento.jsx';
import '../styles/configuracion.css';

const TABS = [
  { id: 'modelos', label: '💌 Modelos de Invitación' },
  { id: 'paquetes', label: '🍬 Paquetes Candy Bar' },
  { id: 'tipos', label: '🎉 Tipos de Evento' },
  { id: 'campos', label: '📝 Campos por Evento' },
];

const Configuracion = () => {
  const [tabActiva, setTabActiva] = useState('modelos');

  return (
    <div>
      <div className="page-header">
        <h1>Configuración</h1>
      </div>

      <div className="config-tabs">
        {TABS.map(t => (
          <button
            key={t.id}
            className={`config-tab ${tabActiva === t.id ? 'activo' : ''}`}
            onClick={() => setTabActiva(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tabActiva === 'modelos'  && <CrudModelos />}
      {tabActiva === 'paquetes' && <CrudPaquetes />}
      {tabActiva === 'tipos'    && <CrudTiposEvento />}
      {tabActiva === 'campos'   && <CrudCamposEvento />}
    </div>
  );
};

export default Configuracion;