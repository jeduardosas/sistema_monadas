import React, { StrictMode } from 'react';
import { useState, useEffect } from 'react';
import api from '../../services/api.js';

const CrudTiposEvento = () => {
  const [tipos, setTipos] = useState([]);
  const [nombre, setNombre] = useState('');
  const [editandoId, setEditandoId] = useState(null);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [cargando, setCargando] = useState(false);

  useEffect(() => { cargar(); }, []);

  const cargar = async () => {
    const { data } = await api.get('/tipos-evento');
    setTipos(data);
  };

  const guardar = async () => {
    if (!nombre.trim()) return;
    setCargando(true);
    try {
      if (editandoId) {
        await api.put(`/tipos-evento/${editandoId}`, { nombre, activo: 1 });
      } else {
        await api.post('/tipos-evento', { nombre });
      }
      setNombre('');
      setEditandoId(null);
      setMostrarForm(false);
      await cargar();
    } finally {
      setCargando(false);
    }
  };

  const editar = (t) => {
    setNombre(t.nombre);
    setEditandoId(t.id);
    setMostrarForm(true);
  };

  const eliminar = async (id) => {
    if (!confirm('¿Eliminar este tipo de evento?')) return;
    await api.delete(`/tipos-evento/${id}`);
    await cargar();
  };

  const cancelar = () => {
    setNombre('');
    setEditandoId(null);
    setMostrarForm(false);
  };

  return (
    <div className="config-seccion">
      <div className="config-seccion-header">
        <h2>Tipos de Evento</h2>
        {!mostrarForm && (
          <button className="btn-primary" onClick={() => setMostrarForm(true)}>
            + Agregar tipo
          </button>
        )}
      </div>

      {mostrarForm && (
        <div className="form-inline">
          <h3>{editandoId ? 'Editar tipo de evento' : 'Nuevo tipo de evento'}</h3>
          <div className="form-group">
            <label>Nombre del evento *</label>
            <input
              value={nombre}
              onChange={e => setNombre(e.target.value)}
              placeholder="Ej: Aniversario, Baby Shower..."
            />
          </div>
          <div className="form-inline-actions">
            <button className="btn-secondary" onClick={cancelar}>Cancelar</button>
            <button className="btn-primary" onClick={guardar} disabled={!nombre.trim() || cargando}>
              {cargando ? 'Guardando...' : editandoId ? 'Actualizar' : 'Guardar'}
            </button>
          </div>
        </div>
      )}

      {tipos.length === 0 ? (
        <p className="config-empty">No hay tipos de evento registrados</p>
      ) : (
        <div className="items-lista">
          {tipos.map(t => (
            <div key={t.id} className="item-row">
              <div className="item-info">
                <div className="item-nombre">🎉 {t.nombre}</div>
              </div>
              <div className="item-acciones">
                <button className="btn-secondary" onClick={() => editar(t)}>✏️ Editar</button>
                <button className="btn-danger" onClick={() => eliminar(t.id)}>🗑️ Eliminar</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CrudTiposEvento;