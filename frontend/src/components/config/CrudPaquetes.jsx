import React, { StrictMode } from 'react';
import { useState, useEffect } from 'react';
import api from '../../services/api.js';

const FORM_INICIAL = { nombre: '', descripcion: '', precio: '', incluye: '' };

const CrudPaquetes = () => {
  const [paquetes, setPaquetes] = useState([]);
  const [form, setForm] = useState(FORM_INICIAL);
  const [editandoId, setEditandoId] = useState(null);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [cargando, setCargando] = useState(false);

  useEffect(() => { cargar(); }, []);

  const cargar = async () => {
    const { data } = await api.get('/paquetes');
    setPaquetes(data);
  };

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const guardar = async () => {
    setCargando(true);
    try {
      if (editandoId) {
        await api.put(`/paquetes/${editandoId}`, form);
      } else {
        await api.post('/paquetes', form);
      }
      setForm(FORM_INICIAL);
      setEditandoId(null);
      setMostrarForm(false);
      await cargar();
    } finally {
      setCargando(false);
    }
  };

  const editar = (p) => {
    setForm({ nombre: p.nombre, descripcion: p.descripcion || '', precio: p.precio, incluye: p.incluye || '' });
    setEditandoId(p.id);
    setMostrarForm(true);
  };

  const eliminar = async (id) => {
    if (!confirm('¿Eliminar este paquete?')) return;
    await api.delete(`/paquetes/${id}`);
    await cargar();
  };

  const cancelar = () => {
    setForm(FORM_INICIAL);
    setEditandoId(null);
    setMostrarForm(false);
  };

  return (
    <div className="config-seccion">
      <div className="config-seccion-header">
        <h2>Paquetes Candy Bar</h2>
        {!mostrarForm && (
          <button className="btn-primary" onClick={() => setMostrarForm(true)}>
            + Agregar paquete
          </button>
        )}
      </div>

      {mostrarForm && (
        <div className="form-inline">
          <h3>{editandoId ? 'Editar paquete' : 'Nuevo paquete'}</h3>
          <div className="form-inline-grid">
            <div className="form-group">
              <label>Nombre *</label>
              <input name="nombre" value={form.nombre} onChange={handleChange} placeholder="Ej: Paquete Básico" />
            </div>
            <div className="form-group">
              <label>Precio *</label>
              <input name="precio" type="number" value={form.precio} onChange={handleChange} placeholder="0.00" />
            </div>
          </div>
          <div className="form-group">
            <label>¿Qué incluye?</label>
            <textarea name="incluye" rows={2} value={form.incluye} onChange={handleChange} placeholder="Describe qué incluye este paquete..." />
          </div>
          <div className="form-group">
            <label>Descripción adicional</label>
            <input name="descripcion" value={form.descripcion} onChange={handleChange} placeholder="Notas adicionales" />
          </div>
          <div className="form-inline-actions">
            <button className="btn-secondary" onClick={cancelar}>Cancelar</button>
            <button className="btn-primary" onClick={guardar} disabled={!form.nombre || !form.precio || cargando}>
              {cargando ? 'Guardando...' : editandoId ? 'Actualizar' : 'Guardar'}
            </button>
          </div>
        </div>
      )}

      {paquetes.length === 0 ? (
        <p className="config-empty">No hay paquetes registrados aún</p>
      ) : (
        <div className="items-lista">
          {paquetes.map(p => (
            <div key={p.id} className="item-row">
              <div className="imagen-placeholder">🍬</div>
              <div className="item-info">
                <div className="item-nombre">{p.nombre}</div>
                <div className="item-sub">
                  ${Number(p.precio).toLocaleString('es-MX')} · {p.incluye}
                </div>
              </div>
              <div className="item-acciones">
                <button className="btn-secondary" onClick={() => editar(p)}>✏️ Editar</button>
                <button className="btn-danger" onClick={() => eliminar(p.id)}>🗑️ Eliminar</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CrudPaquetes;