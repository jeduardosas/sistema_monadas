import React, { StrictMode } from 'react';
const TIPOS = [
  { valor: 'fisica', icono: '💌', nombre: 'Invitación Física' },
  { valor: 'digital', icono: '📱', nombre: 'Invitación Digital' },
  { valor: 'mesa_dulces', icono: '🍬', nombre: 'Mesa de Dulces' },
];

const Paso1Tipo = ({ datos, onChange, onSiguiente }) => {
  return (
    <div>
      <h2>¿Qué tipo de pedido es?</h2>
      <p className="wizard-subtitle">Selecciona el producto que necesita tu cliente</p>

      <div className="tipo-grid">
        {TIPOS.map(t => (
          <div
            key={t.valor}
            className={`tipo-card ${datos.tipo_producto === t.valor ? 'seleccionado' : ''}`}
            onClick={() => onChange('tipo_producto', t.valor)}
          >
            <div className="tipo-icono">{t.icono}</div>
            <div className="tipo-nombre">{t.nombre}</div>
          </div>
        ))}
      </div>

      <div className="wizard-actions">
        <div />
        <button
          className="btn-primary"
          onClick={onSiguiente}
          disabled={!datos.tipo_producto}
        >
          Siguiente →
        </button>
      </div>
    </div>
  );
};

export default Paso1Tipo;