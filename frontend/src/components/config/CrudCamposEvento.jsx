import React, { StrictMode } from 'react';
import { useState, useEffect } from 'react';
import api from '../../services/api.js';

const FORM_INICIAL = {
  id_tipo_evento: '',
  nombre_campo: '',
  etiqueta: '',
  tipo_dato: 'texto',
  requerido: 0,
  orden: 0,
};

const CrudCamposEvento = () => {
  const [tiposEvento, setTiposEvento] = useState([]);
  const [camposPorTipo, setCamposPorTipo] = useState({});
  const [form, setForm] = useState(FORM_INICIAL);
  const [editandoId, setEditandoId] = useState(null);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [cargando, setCargando] = useState(false);

  useEffect(() => { cargar(); }, []);

  const cargar = async () => {
    const { data: tipos } = await api.get('/tipos-evento');
    setTiposEvento(tipos);
    const mapa = {};
    await Promise.all(tipos.map(async t => {
      const { data } = await api.get(`/campos-evento/tipo/${t.id}`);
      mapa[t.id] = data;
    }));
    setCamposPorTipo(mapa);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? (checked ? 1 : 0) : value }));
  };

  const guardar = async () => {
    setCargando(true);
    try {
      if (editandoId) {
        await api.put(`/campos-evento/${editandoId}`, {
          nombre_campo: form.nombre_campo,
          etiqueta: form.etiqueta,
          tipo_dato: form.tipo_dato,
          requerido: form.requerido,
          orden: form.orden,
        });
      } else {
        await api.post('/campos-evento', form);
      }
      setForm(FORM_INICIAL);
      setEditandoId(null);
      setMostrarForm(false);
      await cargar();
    } finally {
      setCargando(false);
    }
  };

  const editar = (campo, id_tipo_evento) => {
    setForm({
      id_tipo_evento,
      nombre_campo: campo.nombre_campo,
      etiqueta: campo.etiqueta,
      tipo_dato: campo.tipo_dato,
      requerido: campo.requerido,
      orden: campo.orden,
    });
    setEditandoId(campo.id);
    setMostrarForm(true);
  };

  const eliminar = async (id) => {
    if (!confirm('¿Eliminar este campo?')) return;
    await api.delete(`/campos-evento/${id}`);
    await cargar();
  };

  const cancelar = () => {
    setForm(FORM_INICIAL);
    setEditandoId(null);
    setMostrarForm(false);
  };

  const abrirNuevo = (id_tipo_evento) => {
    setForm({ ...FORM_INICIAL, id_tipo_evento });
    setEditandoId(null);
    setMostrarForm(true);
  };

  return (
    <div className="config-seccion">
      <div className="config-seccion-header">
        <h2>Campos por Tipo de Evento</h2>
      </div>

      <p style={{ color: 'var(--grayBold)', fontSize: 14, marginBottom: 24 }}>
        Aquí defines qué datos se piden para cada tipo de evento. Por ejemplo, para una Boda puedes agregar "Nombre de la novia", "Iglesia", "Salón", etc.
      </p>

      {mostrarForm && (
        <div className="form-inline">
          <h3>{editandoId ? 'Editar campo' : 'Nuevo campo'}</h3>
          {!editandoId && (
            <div className="form-group">
              <label>Tipo de evento *</label>
              <select name="id_tipo_evento" value={form.id_tipo_evento} onChange={handleChange}>
                <option value="">Selecciona un tipo de evento</option>
                {tiposEvento.map(t => (
                  <option key={t.id} value={t.id}>{t.nombre}</option>
                ))}
              </select>
            </div>
          )}
          <div className="form-inline-grid">
            <div className="form-group">
              <label>Etiqueta (lo que ve el usuario) *</label>
              <input
                name="etiqueta"
                value={form.etiqueta}
                onChange={handleChange}
                placeholder="Ej: Nombre de la novia"
              />
            </div>
            <div className="form-group">
              <label>Nombre interno *</label>
              <input
                name="nombre_campo"
                value={form.nombre_campo}
                onChange={handleChange}
                placeholder="Ej: nombre_novia"
              />
            </div>
            <div className="form-group">
              <label>Tipo de dato</label>
              <select name="tipo_dato" value={form.tipo_dato} onChange={handleChange}>
                <option value="texto">Texto</option>
                <option value="fecha">Fecha</option>
                <option value="hora">Hora</option>
                <option value="numero">Número</option>
              </select>
            </div>
            <div className="form-group">
              <label>Orden (número)</label>
              <input
                name="orden"
                type="number"
                value={form.orden}
                onChange={handleChange}
                placeholder="0"
              />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <input
              type="checkbox"
              id="requerido"
              name="requerido"
              checked={form.requerido === 1}
              onChange={handleChange}
              style={{ width: 'auto' }}
            />
            <label htmlFor="requerido" style={{ margin: 0, cursor: 'pointer' }}>
              Campo requerido (obligatorio)
            </label>
          </div>
          <div className="form-inline-actions">
            <button className="btn-secondary" onClick={cancelar}>Cancelar</button>
            <button
              className="btn-primary"
              onClick={guardar}
              disabled={!form.etiqueta || !form.nombre_campo || (!editandoId && !form.id_tipo_evento) || cargando}
            >
              {cargando ? 'Guardando...' : editandoId ? 'Actualizar' : 'Guardar'}
            </button>
          </div>
        </div>
      )}

      {tiposEvento.map(tipo => (
        <div key={tipo.id} className="tipo-evento-bloque">
          <div className="tipo-evento-header">
            <h3>🎉 {tipo.nombre}</h3>
            <button
              className="btn-primary"
              style={{ fontSize: 12, padding: '6px 14px' }}
              onClick={() => abrirNuevo(tipo.id)}
            >
              + Agregar campo
            </button>
          </div>
          <div className="tipo-evento-body">
            {!camposPorTipo[tipo.id] || camposPorTipo[tipo.id].length === 0 ? (
              <p className="empty-campos">Sin campos configurados — agrega los datos que necesitas para este evento</p>
            ) : (
              <div className="campos-lista">
                {camposPorTipo[tipo.id].map(campo => (
                  <div key={campo.id} className="campo-row">
                    <span className="campo-etiqueta">{campo.etiqueta}</span>
                    <span className="campo-tipo">{campo.tipo_dato}</span>
                    {campo.requerido ? <span className="campo-req">* requerido</span> : null}
                    <span style={{ color: 'var(--grayBold)', fontSize: 12 }}>orden: {campo.orden}</span>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn-secondary" style={{ fontSize: 11, padding: '4px 10px' }} onClick={() => editar(campo, tipo.id)}>✏️</button>
                      <button className="btn-danger" style={{ fontSize: 11, padding: '4px 10px' }} onClick={() => eliminar(campo.id)}>🗑️</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default CrudCamposEvento;