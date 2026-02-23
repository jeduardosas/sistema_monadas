import React, { StrictMode } from 'react';
const Paso2Cliente = ({ datos, onChange, onSiguiente, onAnterior }) => {
  const valido = datos.cliente_nombre?.trim() && datos.cliente_telefono?.trim()
    && datos.fecha_contratacion && datos.fecha_entrega;

  return (
    <div>
      <h2>Datos del cliente</h2>
      <p className="wizard-subtitle">Información de contacto y fechas del pedido</p>

      <div className="form-group">
        <label>Nombre completo *</label>
        <input
          type="text"
          value={datos.cliente_nombre || ''}
          onChange={e => onChange('cliente_nombre', e.target.value)}
          placeholder="Nombre del cliente"
        />
      </div>

      <div className="form-group">
        <label>Teléfono *</label>
        <input
          type="tel"
          value={datos.cliente_telefono || ''}
          onChange={e => onChange('cliente_telefono', e.target.value)}
          placeholder="10 dígitos"
        />
      </div>

      <div className="form-group">
        <label>Correo electrónico (opcional)</label>
        <input
          type="email"
          value={datos.cliente_email || ''}
          onChange={e => onChange('cliente_email', e.target.value)}
          placeholder="correo@ejemplo.com"
        />
      </div>

      <div className="costos-grid">
        <div className="form-group">
          <label>Fecha de contratación *</label>
          <input
            type="date"
            value={datos.fecha_contratacion || ''}
            onChange={e => onChange('fecha_contratacion', e.target.value)}
          />
        </div>
        <div className="form-group">
          <label>Fecha de entrega *</label>
          <input
            type="date"
            value={datos.fecha_entrega || ''}
            onChange={e => onChange('fecha_entrega', e.target.value)}
          />
        </div>
      </div>

      <div className="form-group">
        <label>Notas adicionales</label>
        <textarea
          rows={3}
          value={datos.notas || ''}
          onChange={e => onChange('notas', e.target.value)}
          placeholder="Alguna indicación especial..."
        />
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

export default Paso2Cliente;