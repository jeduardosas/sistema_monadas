import React, { StrictMode } from 'react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import Paso1Tipo from '../components/NuevoPedidoWizard/Paso1Tipo.jsx';
import Paso2Cliente from '../components/NuevoPedidoWizard/Paso2Cliente.jsx';
import Paso3Evento from '../components/NuevoPedidoWizard/Paso3Evento.jsx';
import Paso4Modelo from '../components/NuevoPedidoWizard/Paso4Modelo.jsx';
import Paso5Costos from '../components/NuevoPedidoWizard/Paso5Costos.jsx';
import Paso6Resumen from '../components/NuevoPedidoWizard/Paso6Resumen.jsx';
import '../styles/wizard.css';

const PASOS_INVITACION = [
  { label: 'Tipo' },
  { label: 'Cliente' },
  { label: 'Evento' },
  { label: 'Modelo' },
  { label: 'Costos' },
  { label: 'Resumen' },
];

const PASOS_CANDY = [
  { label: 'Tipo' },
  { label: 'Cliente' },
  { label: 'Paquete' },
  { label: 'Costos' },
  { label: 'Resumen' },
];

const ESTADO_INICIAL = {
  tipo_producto: '',
  cliente_nombre: '',
  cliente_telefono: '',
  cliente_email: '',
  fecha_contratacion: new Date().toISOString().split('T')[0],
  fecha_entrega: '',
  notas: '',
  id_tipo_evento: null,
  tipo_evento_nombre: '',
  datos_evento: [],
  id_modelo: null,
  modelo_nombre: '',
  modelo_personalizado: '',
  id_paquete: null,
  paquete_nombre: '',
  cantidad: '',
  costo_unitario: '',
  costo_total: '',
  anticipo: '',
  restante: '',
};

const NuevoPedido = () => {
  const navigate = useNavigate();
  const [paso, setPaso] = useState(0);
  const [datos, setDatos] = useState(ESTADO_INICIAL);
  const [guardando, setGuardando] = useState(false);
  const [pedidoCreado, setPedidoCreado] = useState(null);
  const [error, setError] = useState('');

  const esMesaDulces = datos.tipo_producto === 'mesa_dulces';
  const pasos = esMesaDulces ? PASOS_CANDY : PASOS_INVITACION;

  const onChange = (campo, valor) => {
    setDatos(prev => ({ ...prev, [campo]: valor }));
  };

  const siguiente = () => setPaso(p => p + 1);
  const anterior = () => setPaso(p => p - 1);

  // Mapeo de paso lógico según tipo de producto
  const getPasoComponente = () => {
    if (paso === 0) return <Paso1Tipo datos={datos} onChange={onChange} onSiguiente={siguiente} />;
    if (paso === 1) return <Paso2Cliente datos={datos} onChange={onChange} onSiguiente={siguiente} onAnterior={anterior} />;

    if (esMesaDulces) {
      if (paso === 2) return <Paso4Modelo datos={datos} onChange={onChange} onSiguiente={siguiente} onAnterior={anterior} esMesaDulces={true} />;
      if (paso === 3) return <Paso5Costos datos={datos} onChange={onChange} onSiguiente={siguiente} onAnterior={anterior} esMesaDulces={true} />;
      if (paso === 4) return <Paso6Resumen datos={datos} onAnterior={anterior} onConfirmar={confirmar} guardando={guardando} />;
    } else {
      if (paso === 2) return <Paso3Evento datos={datos} onChange={onChange} onSiguiente={siguiente} onAnterior={anterior} />;
      if (paso === 3) return <Paso4Modelo datos={datos} onChange={onChange} onSiguiente={siguiente} onAnterior={anterior} esMesaDulces={false} />;
      if (paso === 4) return <Paso5Costos datos={datos} onChange={onChange} onSiguiente={siguiente} onAnterior={anterior} esMesaDulces={false} />;
      if (paso === 5) return <Paso6Resumen datos={datos} onAnterior={anterior} onConfirmar={confirmar} guardando={guardando} />;
    }
  };

  const confirmar = async () => {
    setGuardando(true);
    setError('');
    try {
      // 1. Crear o buscar cliente
      const clienteRes = await api.post('/clientes', {
        nombre: datos.cliente_nombre,
        telefono: datos.cliente_telefono,
        email: datos.cliente_email,
      });
      const id_cliente = clienteRes.data.id;

      // 2. Crear pedido
      const pedidoRes = await api.post('/pedidos', {
        id_cliente,
        tipo_producto: datos.tipo_producto,
        id_tipo_evento: datos.id_tipo_evento || null,
        id_modelo: datos.id_modelo || null,
        id_paquete: datos.id_paquete || null,
        cantidad: datos.cantidad || null,
        costo_unitario: datos.costo_unitario || null,
        costo_total: datos.costo_total,
        anticipo: datos.anticipo || 0,
        restante: datos.restante || datos.costo_total,
        fecha_contratacion: datos.fecha_contratacion,
        fecha_entrega: datos.fecha_entrega,
        notas: datos.notas || '',
        datos_evento: datos.datos_evento || [],
      });

      setPedidoCreado(pedidoRes.data.id);
    } catch (err) {
      setError('Ocurrió un error al guardar el pedido. Intenta de nuevo.');
      console.error(err);
    } finally {
      setGuardando(false);
    }
  };

  // Pantalla de éxito
  if (pedidoCreado) {
    return (
      <div className="wizard-container">
        <div className="wizard-card">
          <div className="exito-container">
            <div className="exito-icono">🎉</div>
            <h2>¡Pedido creado!</h2>
            <p>El pedido #{pedidoCreado} fue registrado correctamente.</p>
            {error && <p style={{ color: 'var(--danger)' }}>{error}</p>}
            <div className="exito-actions">
              <button className="btn-secondary" onClick={() => navigate('/pedidos')}>
                Ver todos los pedidos
              </button>
              <button className="btn-primary" onClick={() => navigate(`/pedidos/${pedidoCreado}`)}>
                Ver este pedido →
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="wizard-container">
      <div className="page-header">
        <h1>Nuevo Pedido</h1>
      </div>

      {/* Indicador de pasos */}
      <div className="wizard-steps">
        {pasos.map((p, i) => (
          <div
            key={i}
            className={`wizard-step ${i === paso ? 'activo' : ''} ${i < paso ? 'completado' : ''}`}
            style={{ flex: i < pasos.length - 1 ? 1 : 'none' }}
          >
            <div className="step-circulo">
              {i < paso ? '✓' : i + 1}
            </div>
            <span className="step-label">{p.label}</span>
          </div>
        ))}
      </div>

      <div className="wizard-card">
        {error && (
          <p style={{ color: 'var(--danger)', background: '#fdecea', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' }}>
            {error}
          </p>
        )}
        {getPasoComponente()}
      </div>
    </div>
  );
};

export default NuevoPedido;