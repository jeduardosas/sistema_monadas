import React, { StrictMode } from 'react';
import { useState, useEffect } from 'react';
import api from '../../services/api.js';

const Paso3Evento = ({ datos, onChange, onSiguiente, onAnterior }) => {
  const [tiposEvento, setTiposEvento] = useState([]);
  const [campos, setCampos] = useState([]);

  useEffect(() => {
    api.get('/tipos-evento').then(r => setTiposEvento(r.data));
  }, []);

  useEffect(() => {
    if (datos.id_tipo_evento) {
      api.get(`/campos-evento/tipo/${datos.id_tipo_evento}`).then(r => {
        setCampos(r.data);
      });
    } else {
      setCampos([]);
    }
  }, [datos.id_tipo_evento]);

  const handleCampo = (id_campo, valor) => {
    const actuales = datos.datos_evento || [];
    const existe = actuales.find(d => d.id_campo === id_campo);
    if (existe) {
      onChange('datos_evento', actuales.map(d => d.id_campo === id_campo ? { ...d, valor } : d));
    } else {
      onChange('datos_evento', [...actuales, { id_campo, valor }]);
    }
  };

  const getValor = (id_campo) => {
    const encontrado = (datos.datos_evento || []).find(d => d.id_campo === id_campo);
    return encontrado ? encontrado.valor : '';
  };

  const valido = datos.id_tipo_evento &&
    campos.filter(c => c.requerido).every(c => getValor(c.id)?.trim());

  return (
    <div>
      <h2>Tipo de evento</h2>
      <p className="wizard-subtitle">¿Para qué celebración son las invitaciones?</p>

      <div className="evento-grid">
        {tiposEvento.map(t => (
          <button
            key={t.id}
            className={`evento-btn ${datos.id_tipo_evento === t.id ? 'seleccionado' : ''}`}
            onClick={() => {
              onChange('id_tipo_evento', t.id);
              onChange('datos_evento', []);
            }}
          >
            {t.nombre}
          </button>
        ))}
      </div>

      {campos.length > 0 && (
        <div className="campos-dinamicos">
          <h3 style={{ fontSize: '15px', marginBottom: '4px' }}>
            Datos para la invitación
          </h3>
          {campos.map(campo => (
            <div key={campo.id} className="form-group" style={{ marginBottom: '12px' }}>
              <label>
                {campo.etiqueta} {campo.requerido ? '*' : ''}
              </label>
              <input
                type={campo.tipo_dato === 'fecha' ? 'date' : campo.tipo_dato === 'hora' ? 'time' : campo.tipo_dato === 'numero' ? 'number' : 'text'}
                value={getValor(campo.id)}
                onChange={e => handleCampo(campo.id, e.target.value)}
                placeholder={campo.etiqueta}
              />
            </div>
          ))}
        </div>
      )}

      <div className="wizard-actions">
        <button className="btn-secondary" onClick={onAnterior}>← Anterior</button>
        <button className="btn-primary" onClick={onSiguiente} disabled={!valido}>
          Siguiente →
        </button>
      </div>
    </div>
  );
};

export default Paso3Evento;