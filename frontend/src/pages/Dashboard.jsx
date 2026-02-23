import React, { StrictMode } from 'react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import '../styles/dashboard.css';

const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

const getSemana = (fecha) => {
  const inicio = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
  inicio.setDate(inicio.getDate() - inicio.getDay());
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate());
    d.setDate(inicio.getDate() + i);
    return d;
  });
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [periodo, setPeriodo] = useState('mes');
  const [resumen, setResumen] = useState(null);
  const [entregasSemana, setEntregasSemana] = useState([]);
  const [pedidosRecientes, setPedidosRecientes] = useState([]);
  const [fechaBase, setFechaBase] = useState(new Date());
  const [cargando, setCargando] = useState(true);

  const semana = getSemana(fechaBase);
  const hoy = new Date();

  useEffect(() => {
    cargarDatos();
  }, [periodo]);

  useEffect(() => {
    cargarEntregasSemana();
  }, [fechaBase.toDateString()]);

  const cargarDatos = async () => {
  setCargando(true);
  try {
    const [resumenRes, pedidosRes] = await Promise.all([
      api.get(`/pedidos/resumen?periodo=${periodo}`),
      api.get('/pedidos'),
    ]);
    setResumen(resumenRes.data);
    setPedidosRecientes(pedidosRes.data.slice(0, 6));
  } catch (err) {
    console.error(err);
  } finally {
    setCargando(false);
  }
};

const cargarEntregasSemana = async () => {
  try {
    const base = new Date(fechaBase.getFullYear(), fechaBase.getMonth(), fechaBase.getDate());
    const inicio = new Date(base);
    inicio.setDate(base.getDate() - base.getDay());
    const fin = new Date(inicio);
    fin.setDate(inicio.getDate() + 6);

    const formatDate = (d) => {
      const anio = d.getFullYear();
      const mes = String(d.getMonth() + 1).padStart(2, '0');
      const dia = String(d.getDate()).padStart(2, '0');
      return `${anio}-${mes}-${dia}`;
    };

    const { data } = await api.get(`/pedidos/semana?inicio=${formatDate(inicio)}&fin=${formatDate(fin)}`);
    setEntregasSemana(data);
  } catch (err) {
    console.error(err);
  }
};

  const semanaAnterior = () => {
  setFechaBase(prev => {
    const nueva = new Date(prev);
    nueva.setDate(nueva.getDate() - 7);
    return nueva;
  });
};

const semanaSiguiente = () => {
  setFechaBase(prev => {
    const nueva = new Date(prev);
    nueva.setDate(nueva.getDate() + 7);
    return nueva;
  });
};

  const entregasDelDia = (dia) => {
  return entregasSemana.filter(p => {
    const fechaStr = p.fecha_entrega.split('T')[0];
    const [anio, mes, dia2] = fechaStr.split('-').map(Number);
    return (
      anio === dia.getFullYear() &&
      mes - 1 === dia.getMonth() &&
      dia2 === dia.getDate()
    );
  });
};

  const esHoy = (dia) =>
    dia.getDate() === hoy.getDate() &&
    dia.getMonth() === hoy.getMonth() &&
    dia.getFullYear() === hoy.getFullYear();

  const formatMoney = (n) =>
    n ? `$${Number(n).toLocaleString('es-MX', { minimumFractionDigits: 2 })}` : '$0.00';

  const labelPeriodo = { semana: 'esta semana', mes: 'este mes', año: 'este año' };

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard</h1>
        <button className="btn-primary" onClick={() => navigate('/nuevo-pedido')}>
          ✨ Nuevo Pedido
        </button>
      </div>

      {/* Tabs de periodo */}
      <div className="periodo-tabs">
        {['semana', 'mes', 'año'].map(p => (
          <button
            key={p}
            className={`periodo-tab ${periodo === p ? 'activo' : ''}`}
            onClick={() => setPeriodo(p)}
          >
            {p.charAt(0).toUpperCase() + p.slice(1)}
          </button>
        ))}
      </div>

      {/* Tarjetas de resumen */}
      <div className="dashboard-grid">
        <div className="stat-card accent">
          <span className="stat-label">Ingresos {labelPeriodo[periodo]}</span>
          <span className="stat-value">{formatMoney(resumen?.ingresos_total)}</span>
          <span className="stat-sub">Total cobrado</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Pedidos {labelPeriodo[periodo]}</span>
          <span className="stat-value">{resumen?.total_pedidos ?? 0}</span>
          <div className="stat-estatus">
            <span className="stat-estatus-item pendiente">
              ⏳ Pendientes: {resumen?.por_estatus?.pendiente ?? 0}
            </span>
            <span className="stat-estatus-item en_proceso">
              🔧 En proceso: {resumen?.por_estatus?.en_proceso ?? 0}
            </span>
            <span className="stat-estatus-item listo">
              📦 Listos: {resumen?.por_estatus?.listo ?? 0}
            </span>
            <span className="stat-estatus-item entregado">
              ✅ Entregados: {resumen?.por_estatus?.entregado ?? 0}
            </span>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-label">Anticipos {labelPeriodo[periodo]}</span>
          <span className="stat-value">{formatMoney(resumen?.anticipo_total)}</span>
          <span className="stat-sub">Ya cobrado</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Por cobrar {labelPeriodo[periodo]}</span>
          <span className="stat-value">{formatMoney(resumen?.restante_total)}</span>
          <span className="stat-sub">Saldo pendiente</span>
        </div>
      </div>

      <div className="dashboard-bottom">

        {/* Calendario semanal */}
        <div className="calendario-semana">
          <div className="calendario-nav">
            <button onClick={semanaAnterior}>← Anterior</button>
            <h3>
              {MESES[semana[0].getMonth()]} {semana[0].getFullYear()}
            </h3>
            <button onClick={semanaSiguiente}>Siguiente →</button>
          </div>

          <div className="dias-semana">
            {semana.map((dia, i) => {
              const entregas = entregasDelDia(dia);
              return (
                <div key={i} className="dia-col">
                  <span className="dia-header">{DIAS[i]}</span>
                  <span className={`dia-numero ${esHoy(dia) ? 'hoy' : ''}`}>
                    {dia.getDate()}
                  </span>
                  <div className="dia-eventos">
                    {entregas.map(e => (
                      <div
                        key={e.id}
                        className={`evento-chip ${e.estatus === 'entregado' ? 'entregado' : ''}`}
                        title={e.cliente_nombre}
                        onClick={() => navigate(`/pedidos/${e.id}`)}
                      >
                        {e.estatus === 'entregado' ? '✅ ' : ''}
                        {e.cliente_nombre.split(' ')[0]}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pedidos recientes */}
        <div className="pedidos-recientes">
          <h2 className="seccion-titulo">Pedidos recientes</h2>
          {cargando ? (
            <p className="sin-entregas">Cargando...</p>
          ) : pedidosRecientes.length === 0 ? (
            <p className="sin-entregas">No hay pedidos aún</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Cliente</th>
                  <th>Entrega</th>
                  <th>Total</th>
                  <th>Estatus</th>
                </tr>
              </thead>
              <tbody>
                {pedidosRecientes.map(p => (
                  <tr key={p.id} onClick={() => navigate(`/pedidos/${p.id}`)}>
                    <td>{p.id}</td>
                    <td>{p.cliente_nombre}</td>
                    <td>{new Date(p.fecha_entrega).toLocaleDateString('es-MX')}</td>
                    <td>${Number(p.costo_total).toLocaleString('es-MX')}</td>
                    <td>
                      <span className={`badge badge-${p.estatus}`}>
                        {p.estatus.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <div style={{ marginTop: '16px', textAlign: 'right' }}>
            <button className="btn-secondary" onClick={() => navigate('/pedidos')}>
              Ver todos los pedidos →
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;