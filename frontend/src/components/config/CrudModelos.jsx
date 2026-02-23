import React, { StrictMode } from 'react';
import { useState, useEffect } from 'react';
import api from '../../services/api.js';

const FORM_INICIAL = { nombre: '', descripcion: '', tipo_producto: 'ambas', precio_base: '', imagen: null };

const CrudModelos = () => {
  const [modelos, setModelos] = useState([]);
  const [form, setForm] = useState(FORM_INICIAL);
  const [editandoId, setEditandoId] = useState(null);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [cargando, setCargando] = useState(false);

  useEffect(() => { cargar(); }, []);

  const cargar = async () => {
    const { data } = await api.get('/modelos');
    setModelos(data);
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setForm(prev => ({ ...prev, [name]: files ? files[0] : value }));
  };

  const guardar = async () => {
    setCargando(true);
    try {
      const fd = new FormData();
      fd.append('nombre', form.nombre);
      fd.append('descripcion', form.descripcion);
      fd.append('tipo_producto', form.tipo_producto);
      fd.append('precio_base', form.precio_base);
      if (form.imagen) fd.append('imagen', form.imagen);

      if (editandoId) {
        await api.put(`/modelos/${editandoId}`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        await api.post('/modelos', fd, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }
      setForm(FORM_INICIAL);
      setEditandoId(null);
      setMostrarForm(false);
      await cargar();
    } finally {
      setCargando(false);
    }
  };

  const editar = (m) => {
    setForm({ nombre: m.nombre, descripcion: m.descripcion || '', tipo_producto: m.tipo_producto, precio_base: m.precio_base || '', imagen: null });
    setEditandoId(m.id);
    setMostrarForm(true);
  };

  const eliminar = async (id) => {
    if (!confirm('¿Eliminar este modelo?')) return;
    await api.delete(`/modelos/${id}`);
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
        <h2>Modelos de Invitación</h2>
        {!mostrarForm && (
          <button className="btn-primary" onClick={() => setMostrarForm(true)}>
            + Agregar modelo
          </button>
        )}
      </div>

      {mostrarForm && (
        <div className="form-inline">
          <h3>{editandoId ? 'Editar modelo' : 'Nuevo modelo'}</h3>
          <div className="form-inline-grid">
            <div className="form-group">
              <label>Nombre *</label>
              <input name="nombre" value={form.nombre} onChange={handleChange} placeholder="Nombre del modelo" />
            </div>
            <div className="form-group">
              <label>Tipo de producto</label>
              <select name="tipo_producto" value={form.tipo_producto} onChange={handleChange}>
                <option value="ambas">Física y Digital</option>
                <option value="fisica">Solo Física</option>
                <option value="digital">Solo Digital</option>
              </select>
            </div>
            <div className="form-group">
              <label>Precio base</label>
              <input name="precio_base" type="number" value={form.precio_base} onChange={handleChange} placeholder="0.00" />
            </div>
            <div className="form-group">
              <label>Imagen</label>
              <input name="imagen" type="file" accept="image/*" onChange={handleChange} />
            </div>
          </div>
          <div className="form-group">
            <label>Descripción</label>
            <textarea name="descripcion" rows={2} value={form.descripcion} onChange={handleChange} placeholder="Descripción opcional" />
          </div>
          <div className="form-inline-actions">
            <button className="btn-secondary" onClick={cancelar}>Cancelar</button>
            <button className="btn-primary" onClick={guardar} disabled={!form.nombre || cargando}>
              {cargando ? 'Guardando...' : editandoId ? 'Actualizar' : 'Guardar'}
            </button>
          </div>
        </div>
      )}

      {modelos.length === 0 ? (
        <p className="config-empty">No hay modelos registrados aún</p>
      ) : (
        <div className="items-lista">
          {modelos.map(m => (
            <div key={m.id} className="item-row">
              {m.imagen_url ? (
                <img src={`http://localhost:4000${m.imagen_url}`} alt={m.nombre} className="imagen-preview" />
              ) : (
                <div className="imagen-placeholder">💌</div>
              )}
              <div className="item-info">
                <div className="item-nombre">{m.nombre}</div>
                <div className="item-sub">
                  {m.tipo_producto} {m.precio_base ? `· Desde $${Number(m.precio_base).toLocaleString('es-MX')}` : ''}
                  {m.descripcion ? ` · ${m.descripcion}` : ''}
                </div>
              </div>
              <div className="item-acciones">
                <button className="btn-secondary" onClick={() => editar(m)}>✏️ Editar</button>
                <button className="btn-danger" onClick={() => eliminar(m.id)}>🗑️ Eliminar</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CrudModelos;