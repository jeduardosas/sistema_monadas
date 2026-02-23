import React, { StrictMode } from 'react';
import { useState, useEffect } from 'react';
import api from '../../services/api.js';

const Paso4Modelo = ({ datos, onChange, onSiguiente, onAnterior, esMesaDulces }) => {
  const [modelos, setModelos] = useState([]);
  const [paquetes, setPaquetes] = useState([]);
  const [personalizado, setPersonalizado] = useState(false);

  useEffect(() => {
    if (esMesaDulces) {
      api.get('/paquetes').then(r => setPaquetes(r.data));
    } else {
      api.get('/modelos').then(r => setModelos(r.data));
    }
  }, [esMesaDulces]);

  const valido = esMesaDulces
    ? datos.id_paquete
    : (datos.id_modelo || datos.modelo_personalizado?.trim());

  if (esMesaDulces) {
    return (
      <div>
        <h2>Paquete de mesa de dulces</h2>
        <p className="wizard-subtitle">Elige el paquete que ordenó tu cliente</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {paquetes.map(p => (
            <div
              key={p.id}
              className={`modelo-card ${datos.id_paquete === p.id ? 'seleccionado' : ''}`}
              style={{ display: 'flex', alignItems: 'center', padding: '16px', gap: '16px' }}
              onClick={() => {
                onChange('id_paquete', p.id);
                onChange('paquete_nombre', p.nombre);
                onChange('costo_unitario', p.precio);
                onChange('costo_total', p.precio);
              }}
            >
              <div style={{ flex: 1 }}>
                <div className="modelo-nombre">{p.nombre}</div>
                <div className="modelo-precio" style={{ marginTop: '4px' }}>{p.incluye}</div>
              </div>
              <div style={{ fontWeight: 700, color: 'var(--pinkBold)', fontSize: '16px' }}>
                ${Number(p.precio).toLocaleString('es-MX')}
              </div>
            </div>
          ))}
        </div>

        <div className="wizard-actions">
          <button className="btn-secondary" onClick={onAnterior}>← Anterior</button>
          <button className="btn-primary" onClick={onSiguiente} disabled={!valido}>
            Siguiente →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2>Modelo de invitación</h2>
      <p className="wizard-subtitle">Selecciona del catálogo o describe uno personalizado</p>

      <div className="modelos-grid">
        {modelos.map(m => (
          <div
            key={m.id}
            className={`modelo-card ${datos.id_modelo === m.id ? 'seleccionado' : ''}`}
            onClick={() => {
              onChange('id_modelo', m.id);
              onChange('modelo_nombre', m.nombre);
              onChange('costo_unitario', m.precio_base || '');
              setPersonalizado(false);
            }}
          >
            {m.imagen_url ? (
              <img src={`http://localhost:4000${m.imagen_url}`} alt={m.nombre} />
            ) : (
              <div style={{ height: 140, background: 'var(--gray)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32 }}>
                💌
              </div>
            )}
            <div className="modelo-info">
              <div className="modelo-nombre">{m.nombre}</div>
              <div className="modelo-precio">
                {m.precio_base ? `Desde $${Number(m.precio_base).toLocaleString('es-MX')}` : 'Precio variable'}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div
        className={`modelo-personalizado ${personalizado ? 'seleccionado' : ''}`}
        style={{ cursor: 'pointer' }}
        onClick={() => {
          setPersonalizado(true);
          onChange('id_modelo', null);
        }}
      >
        <p>✏️ Modelo personalizado — escribe la descripción del modelo acordado</p>
        {personalizado && (
          <textarea
            rows={3}
            value={datos.modelo_personalizado || ''}
            onChange={e => onChange('modelo_personalizado', e.target.value)}
            placeholder="Describe el modelo: colores, estilo, referencias..."
            onClick={e => e.stopPropagation()}
          />
        )}
      </div>

      <div className="wizard-actions">
        <button className="btn-secondary" onClick={onAnterior}>← Anterior</button>
        <button className="btn-primary" onClick={onSiguiente} disabled={!valido}>
          Siguiente →
        </button>
      </div>
    </div>
  );
};

export default Paso4Modelo;