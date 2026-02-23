import React, { StrictMode } from 'react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import '../styles/pedidos.css';

const TIPO_LABELS = {
  fisica: '💌 Física',
  digital: '📱 Digital',
  mesa_dulces: '🍬 Mesa de Dulces',
};

const Pedidos = () => {
  const navigate = useNavigate();
  const [pedidos, setPedidos] = useState([]);
  const [filtrados, setFiltrados] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstatus, setFiltroEstatus] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarPedidos();
  }, []);

  useEffect(() => {
    filtrar();
  }, [busqueda, filtroEstatus, filtroTipo, pedidos]);

  const cargarPedidos = async () => {
    setCargando(true);
    try {
      const { data } = await api.get('/pedidos');
      setPedidos(data);
    } catch (err) {
      console.error(err);
    } finally {
      setCargando(false);
    }
  };

  const filtrar = () => {
    let resultado = [...pedidos];
    if (busqueda.trim()) {
      const b = busqueda.toLowerCase();
      resultado = resultado.filter(p =>
        p.cliente_nombre?.toLowerCase().includes(b) ||
        String(p.id).includes(b) ||
        p.cliente_telefono?.includes(b)
      );
    }
    if (filtroEstatus) resultado = resultado.filter(p => p.estatus === filtroEstatus);
    if (filtroTipo) resultado = resultado.filter(p => p.tipo_producto === filtroTipo);
    setFiltrados(resultado);
  };

  const totalGeneral = filtrados.reduce((s, p) => s + Number(p.costo_total || 0), 0);
  const totalAnticipo = filtrados.reduce((s, p) => s + Number(p.anticipo || 0), 0);
  const totalRestante = filtrados.reduce((s, p) => s + Number(p.restante || 0), 0);

  const formatMoney = (n) =>
    `$${Number(n).toLocaleString('es-MX', { minimumFractionDigits: 2 })}`;

  const formatFecha = (f) =>
    f ? new Date(f).toLocaleDateString('es-MX') : '—';

  return (
    <div>
      <div className="page-header">
        <h1>Pedidos</h1>
        <button className="btn-primary" onClick={() => navigate('/nuevo-pedido')}>
          ✨ Nuevo Pedido
        </button>
      </div>

      {/* Totales */}
      <div className="totales-bar">
        <div className="total-chip">
          <span>Total pedidos</span>
          <span>{filtrados.length}</span>
        </div>
        <div className="total-chip">
          <span>Ingresos</span>
          <span>{formatMoney(totalGeneral)}</span>
        </div>
        <div className="total-chip">
          <span>Anticipos</span>
          <span>{formatMoney(totalAnticipo)}</span>
        </div>
        <div className="total-chip">
          <span>Por cobrar</span>
          <span>{formatMoney(totalRestante)}</span>
        </div>
      </div>

      {/* Filtros */}
      <div className="filtros-bar">
        <input
          type="text"
          placeholder="🔍 Buscar por cliente, teléfono o #pedido"
          value={busqueda}
          onChange={e => setBusqueda(e.target.value)}
          style={{ minWidth: 280 }}
        />
        <select value={filtroEstatus} onChange={e => setFiltroEstatus(e.target.value)}>
          <option value="">Todos los estatus</option>
          <option value="pendiente">Pendiente</option>
          <option value="en_proceso">En proceso</option>
          <option value="listo">Listo</option>
          <option value="entregado">Entregado</option>
        </select>
        <select value={filtroTipo} onChange={e => setFiltroTipo(e.target.value)}>
          <option value="">Todos los tipos</option>
          <option value="fisica">Invitación Física</option>
          <option value="digital">Invitación Digital</option>
          <option value="mesa_dulces">Mesa de Dulces</option>
        </select>
        {(busqueda || filtroEstatus || filtroTipo) && (
          <button className="btn-secondary" onClick={() => {
            setBusqueda(''); setFiltroEstatus(''); setFiltroTipo('');
          }}>
            Limpiar filtros
          </button>
        )}
      </div>

      {/* Tabla */}
      {cargando ? (
        <p style={{ textAlign: 'center', padding: '60px', color: 'var(--grayBold)' }}>
          Cargando pedidos...
        </p>
      ) : filtrados.length === 0 ? (
        <div className="sin-pedidos">
          <p>No hay pedidos que coincidan con tu búsqueda</p>
          <button className="btn-primary" onClick={() => navigate('/nuevo-pedido')}>
            ✨ Crear primer pedido
          </button>
        </div>
      ) : (
        <div className="tabla-pedidos">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Cliente</th>
                <th>Tipo</th>
                <th>Contratación</th>
                <th>Entrega</th>
                <th>Total</th>
                <th>Anticipo</th>
                <th>Restante</th>
                <th>Estatus</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.map(p => (
                <tr key={p.id} onClick={() => navigate(`/pedidos/${p.id}`)}>
                  <td><strong>#{p.id}</strong></td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{p.cliente_nombre}</div>
                    <div style={{ fontSize: 12, color: 'var(--grayBold)' }}>{p.cliente_telefono}</div>
                  </td>
                  <td>{TIPO_LABELS[p.tipo_producto]}</td>
                  <td>{formatFecha(p.fecha_contratacion)}</td>
                  <td>{formatFecha(p.fecha_entrega)}</td>
                  <td>{formatMoney(p.costo_total)}</td>
                  <td>{formatMoney(p.anticipo)}</td>
                  <td style={{ color: Number(p.restante) > 0 ? 'var(--danger)' : 'var(--success)', fontWeight: 600 }}>
                    {formatMoney(p.restante)}
                  </td>
                  <td>
                    <span className={`badge badge-${p.estatus}`}>
                      {p.estatus.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Pedidos;