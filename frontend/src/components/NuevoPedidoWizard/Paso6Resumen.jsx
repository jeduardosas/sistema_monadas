import React, {strictMode} from 'react';
const TIPO_LABELS = {
  fisica: 'Invitación Física',
  digital: 'Invitación Digital',
  mesa_dulces: 'Mesa de Dulces',
};

const Paso6Resumen = ({ datos, onAnterior, onConfirmar, guardando }) => {
  return (
    <div>
      <h2>Resumen del pedido</h2>
      <p className="wizard-subtitle">Revisa todo antes de confirmar</p>

      <div className="resumen-final">
        <div className="resumen-row">
          <span>Tipo de pedido</span>
          <span>{TIPO_LABELS[datos.tipo_producto]}</span>
        </div>
        <div className="resumen-row">
          <span>Cliente</span>
          <span>{datos.cliente_nombre}</span>
        </div>
        <div className="resumen-row">
          <span>Teléfono</span>
          <span>{datos.cliente_telefono}</span>
        </div>
        {datos.cliente_email && (
          <div className="resumen-row">
            <span>Correo</span>
            <span>{datos.cliente_email}</span>
          </div>
        )}
        <div className="resumen-row">
          <span>Fecha de contratación</span>
          <span>{new Date(datos.fecha_contratacion + 'T12:00:00').toLocaleDateString('es-MX')}</span>
        </div>
        <div className="resumen-row">
          <span>Fecha de entrega</span>
          <span>{new Date(datos.fecha_entrega + 'T12:00:00').toLocaleDateString('es-MX')}</span>
        </div>
        {datos.tipo_producto !== 'mesa_dulces' && datos.id_tipo_evento && (
          <div className="resumen-row">
            <span>Tipo de evento</span>
            <span>{datos.tipo_evento_nombre || '—'}</span>
          </div>
        )}
        {datos.modelo_nombre && (
          <div className="resumen-row">
            <span>Modelo</span>
            <span>{datos.modelo_nombre}</span>
          </div>
        )}
        {datos.modelo_personalizado && (
          <div className="resumen-row">
            <span>Modelo personalizado</span>
            <span>{datos.modelo_personalizado}</span>
          </div>
        )}
        {datos.cantidad && (
          <div className="resumen-row">
            <span>Cantidad</span>
            <span>{datos.cantidad} invitaciones</span>
          </div>
        )}
        <div className="resumen-row">
          <span>Total</span>
          <span>${Number(datos.costo_total || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
        </div>
        <div className="resumen-row">
          <span>Anticipo</span>
          <span>${Number(datos.anticipo || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
        </div>
        <div className="resumen-row">
          <span>Restante</span>
          <span>${Number(datos.restante || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
        </div>
        {datos.notas && (
          <div className="resumen-row">
            <span>Notas</span>
            <span>{datos.notas}</span>
          </div>
        )}
      </div>

      <div className="wizard-actions">
        <button className="btn-secondary" onClick={onAnterior} disabled={guardando}>
          ← Anterior
        </button>
        <button className="btn-primary" onClick={onConfirmar} disabled={guardando}>
          {guardando ? 'Guardando...' : '✅ Confirmar pedido'}
        </button>
      </div>
    </div>
  );
};

export default Paso6Resumen;