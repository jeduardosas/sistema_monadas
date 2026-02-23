import React, { StrictMode } from 'react';
import { useEffect, useRef } from 'react';

const Paso5Costos = ({ datos, onChange, onSiguiente, onAnterior, esMesaDulces }) => {
  const prevCantidad = useRef(datos.cantidad);
  const prevUnitario = useRef(datos.costo_unitario);
  const prevTotal = useRef(datos.costo_total);
  const prevAnticipo = useRef(datos.anticipo);

  useEffect(() => {
    if (!esMesaDulces) {
      const cantidad = parseFloat(datos.cantidad) || 0;
      const unitario = parseFloat(datos.costo_unitario) || 0;
      if (
        prevCantidad.current !== datos.cantidad ||
        prevUnitario.current !== datos.costo_unitario
      ) {
        prevCantidad.current = datos.cantidad;
        prevUnitario.current = datos.costo_unitario;
        onChange('costo_total', (cantidad * unitario).toFixed(2));
      }
    }
  }, [datos.cantidad, datos.costo_unitario]);

  useEffect(() => {
    const total = parseFloat(datos.costo_total) || 0;
    const anticipo = parseFloat(datos.anticipo) || 0;
    if (
      prevTotal.current !== datos.costo_total ||
      prevAnticipo.current !== datos.anticipo
    ) {
      prevTotal.current = datos.costo_total;
      prevAnticipo.current = datos.anticipo;
      onChange('restante', (total - anticipo).toFixed(2));
    }
  }, [datos.costo_total, datos.anticipo]);

  const valido = datos.costo_total > 0;

  return (
    <div>
      <h2>Costos del pedido</h2>
      <p className="wizard-subtitle">Define el precio y el anticipo recibido</p>

      <div className="costos-grid">
        {!esMesaDulces && (
          <>
            <div className="form-group">
              <label>Cantidad de invitaciones *</label>
              <input
                type="number"
                min="1"
                value={datos.cantidad || ''}
                onChange={e => onChange('cantidad', e.target.value)}
                placeholder="Ej: 100"
              />
            </div>
            <div className="form-group">
              <label>Costo por invitación *</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={datos.costo_unitario || ''}
                onChange={e => onChange('costo_unitario', e.target.value)}
                placeholder="Ej: 25.00"
              />
            </div>
          </>
        )}

        <div className="form-group">
          <label>Costo total *</label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={datos.costo_total || ''}
            onChange={e => onChange('costo_total', e.target.value)}
            readOnly={!esMesaDulces}
            style={{ background: !esMesaDulces ? 'var(--gray)' : 'var(--white)' }}
          />
        </div>

        <div className="form-group">
          <label>Anticipo recibido</label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={datos.anticipo || ''}
            onChange={e => onChange('anticipo', e.target.value)}
            placeholder="0.00"
          />
        </div>
      </div>

      <div className="resumen-pago">
        <div className="resumen-pago-row">
          <span>Total del pedido</span>
          <span>${Number(datos.costo_total || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
        </div>
        <div className="resumen-pago-row">
          <span>Anticipo pagado</span>
          <span>${Number(datos.anticipo || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
        </div>
        <div className="resumen-pago-row total">
          <span>Restante a cobrar</span>
          <span>${Number(datos.restante || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
        </div>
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

export default Paso5Costos;