import React, { StrictMode } from 'react';
import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import api from '../services/api.js';
import '../styles/pedidos.css';

const TIPO_LABELS = {
  fisica: 'Invitación Física',
  digital: 'Invitación Digital',
  mesa_dulces: 'Mesa de Dulces',
};

const ESTATUS_OPCIONES = ['pendiente', 'en_proceso', 'listo', 'entregado'];

const PedidoDetalle = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const notaRef = useRef();

  const [pedido, setPedido] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [estatus, setEstatus] = useState('');
  const [anticipo, setAnticipo] = useState('');
  const [notas, setNotas] = useState('');
  const [editando, setEditando] = useState(false);
  const [generandoPDF, setGenerandoPDF] = useState(false);
  const [modalPago, setModalPago] = useState(false);
  const [montoPago, setMontoPago] = useState('');
  const [guardandoPago, setGuardandoPago] = useState(false);

  useEffect(() => {
    cargarPedido();
  }, [id]);

  const cargarPedido = async () => {
    setCargando(true);
    try {
      const { data } = await api.get(`/pedidos/${id}`);
      setPedido(data);
      setEstatus(data.estatus);
      setAnticipo(data.anticipo);
      setNotas(data.notas || '');
    } catch {
      navigate('/pedidos');
    } finally {
      setCargando(false);
    }
  };

  const guardarCambios = async () => {
    setGuardando(true);
    try {
      const restante = Number(pedido.costo_total) - Number(anticipo);
      await api.put(`/pedidos/${id}`, {
        estatus,
        fecha_entrega: pedido.fecha_entrega?.split('T')[0],
        anticipo,
        restante,
        notas,
      });
      await cargarPedido();
      setEditando(false);
    } catch (err) {
      console.error(err);
    } finally {
      setGuardando(false);
    }
  };

  const handleRegistrarPago = async () => {
    if (!montoPago || Number(montoPago) <= 0) return;
    setGuardandoPago(true);
    try {
      await api.patch(`/pedidos/${id}/pago`, { monto: montoPago });
      setMontoPago('');
      setModalPago(false);
      await cargarPedido();
    } catch (err) {
      console.error(err);
    } finally {
      setGuardandoPago(false);
    }
  };

  const generarPDF = async () => {
    setGenerandoPDF(true);
    try {
      const elemento = notaRef.current;
      const canvas = await html2canvas(elemento, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const ancho = pdf.internal.pageSize.getWidth();
      const alto = (canvas.height * ancho) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, ancho, alto);
      pdf.save(`pedido-${id}-${pedido.cliente_nombre.replace(/\s/g, '_')}.pdf`);
    } catch (err) {
      console.error(err);
    } finally {
      setGenerandoPDF(false);
    }
  };

  const formatMoney = (n) =>
    `$${Number(n || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}`;

  const formatFecha = (f) =>
    f ? new Date(f).toLocaleDateString('es-MX', { day: '2-digit', month: 'long', year: 'numeric' }) : '—';

  if (cargando) return <div className="cargando-detalle">Cargando pedido...</div>;
  if (!pedido) return null;

  const restante = Number(pedido.costo_total) - Number(anticipo);

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button className="btn-secondary" onClick={() => navigate('/pedidos')}>
            ← Volver
          </button>
          <h1>Pedido #{pedido.id}</h1>
          <span className={`badge badge-${pedido.estatus}`}>
            {pedido.estatus.replace('_', ' ')}
          </span>
        </div>
        <div className="detalle-acciones">
          {!editando ? (
            <button className="btn-secondary" onClick={() => setEditando(true)}>
              ✏️ Editar
            </button>
          ) : (
            <>
              <button className="btn-secondary" onClick={() => { setEditando(false); setEstatus(pedido.estatus); setAnticipo(pedido.anticipo); setNotas(pedido.notas || ''); }}>
                Cancelar
              </button>
              <button className="btn-primary" onClick={guardarCambios} disabled={guardando}>
                {guardando ? 'Guardando...' : '💾 Guardar'}
              </button>
            </>
          )}
          {Number(pedido.restante) > 0 && (
            <button className="btn-success" onClick={() => setModalPago(true)}>
              💵 Registrar pago
            </button>
          )}
          <button className="btn-primary" onClick={generarPDF} disabled={generandoPDF}>
            {generandoPDF ? 'Generando...' : '📄 Descargar PDF'}
          </button>
        </div>
      </div>

      {/* Edición de estatus y anticipo */}
      {editando && (
        <div className="estatus-select">
          <label>Estatus</label>
          <select value={estatus} onChange={e => setEstatus(e.target.value)}>
            {ESTATUS_OPCIONES.map(e => (
              <option key={e} value={e}>{e.replace('_', ' ')}</option>
            ))}
          </select>
          <label style={{ marginLeft: 16 }}>Anticipo recibido</label>
          <input
            type="number"
            value={anticipo}
            onChange={e => setAnticipo(e.target.value)}
            style={{ width: 140 }}
          />
          <label style={{ marginLeft: 16 }}>Notas</label>
          <input
            type="text"
            value={notas}
            onChange={e => setNotas(e.target.value)}
            style={{ flex: 1 }}
          />
        </div>
      )}

      {/* Datos del pedido */}
      <div className="detalle-grid">
        <div className="detalle-seccion">
          <h3>👤 Cliente</h3>
          <div className="detalle-row"><span>Nombre</span><span>{pedido.cliente_nombre}</span></div>
          <div className="detalle-row"><span>Teléfono</span><span>{pedido.telefono}</span></div>
          {pedido.email && <div className="detalle-row"><span>Email</span><span>{pedido.email}</span></div>}
        </div>

        <div className="detalle-seccion">
          <h3>📦 Pedido</h3>
          <div className="detalle-row"><span>Tipo</span><span>{TIPO_LABELS[pedido.tipo_producto]}</span></div>
          <div className="detalle-row"><span>Contratación</span><span>{formatFecha(pedido.fecha_contratacion)}</span></div>
          <div className="detalle-row"><span>Entrega</span><span>{formatFecha(pedido.fecha_entrega)}</span></div>
          {pedido.tipo_evento_nombre && <div className="detalle-row"><span>Evento</span><span>{pedido.tipo_evento_nombre}</span></div>}
          {pedido.modelo_nombre && <div className="detalle-row"><span>Modelo</span><span>{pedido.modelo_nombre}</span></div>}
          {pedido.paquete_nombre && <div className="detalle-row"><span>Paquete</span><span>{pedido.paquete_nombre}</span></div>}
          {pedido.cantidad && <div className="detalle-row"><span>Cantidad</span><span>{pedido.cantidad} invitaciones</span></div>}
          {pedido.notas && <div className="detalle-row"><span>Notas</span><span>{pedido.notas}</span></div>}
        </div>

        <div className="detalle-seccion">
          <h3>💰 Pagos</h3>
          <div className="detalle-row"><span>Total</span><span style={{ fontWeight: 700, fontSize: 16 }}>{formatMoney(pedido.costo_total)}</span></div>
          <div className="detalle-row"><span>Anticipo</span><span>{formatMoney(editando ? anticipo : pedido.anticipo)}</span></div>
          <div className="detalle-row">
            <span>Restante</span>
            <span style={{ color: restante > 0 ? 'var(--danger)' : 'var(--success)', fontWeight: 700 }}>
              {formatMoney(editando ? restante : pedido.restante)}
            </span>
          </div>
        </div>

        {pedido.datos_evento?.length > 0 && (
          <div className="detalle-seccion">
            <h3>🎉 Datos del evento</h3>
            <div className="datos-evento-grid">
              {pedido.datos_evento.map((d, i) => (
                <div key={i} className="detalle-row" style={{ gridColumn: 'span 1' }}>
                  <span>{d.etiqueta}</span>
                  <span>{d.valor}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Nota para imprimir / PDF — oculta visualmente pero visible para html2canvas */}
      <div style={{ position: 'absolute', left: '-9999px', top: 0 }}>
        <div ref={notaRef} style={{
          width: 794,
          minHeight: 600,
          background: '#fff',
          padding: '48px 56px',
          fontFamily: 'Mulish, sans-serif',
          color: '#3a3a3a',
          fontSize: 14,
        }}>
          {/* Encabezado */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32, borderBottom: '2px solid #ddb7ab', paddingBottom: 24 }}>
            <img src="/logo.webp" alt="Logo" style={{ maxHeight: 80, objectFit: 'contain' }} />
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 22, fontWeight: 700, color: '#ddb7ab' }}>Nota de Pedido</div>
              <div style={{ fontSize: 13, color: '#999b84', marginTop: 4 }}>#{pedido.id}</div>
              <div style={{ fontSize: 13, color: '#999b84' }}>
                Fecha: {formatFecha(pedido.fecha_contratacion)}
              </div>
            </div>
          </div>

          {/* Cliente */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#999b84', textTransform: 'uppercase', marginBottom: 8 }}>Cliente</div>
            <div style={{ fontSize: 16, fontWeight: 700 }}>{pedido.cliente_nombre}</div>
            <div style={{ fontSize: 13, color: '#999b84' }}>{pedido.telefono}</div>
            {pedido.email && <div style={{ fontSize: 13, color: '#999b84' }}>{pedido.email}</div>}
          </div>

          {/* Detalle del pedido */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#999b84', textTransform: 'uppercase', marginBottom: 8 }}>Detalle del Pedido</div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <tbody>
                {[
                  ['Tipo de producto', TIPO_LABELS[pedido.tipo_producto]],
                  pedido.tipo_evento_nombre ? ['Tipo de evento', pedido.tipo_evento_nombre] : null,
                  pedido.modelo_nombre ? ['Modelo', pedido.modelo_nombre] : null,
                  pedido.paquete_nombre ? ['Paquete', pedido.paquete_nombre] : null,
                  pedido.cantidad ? ['Cantidad', `${pedido.cantidad} invitaciones`] : null,
                  ['Fecha de entrega', formatFecha(pedido.fecha_entrega)],
                  ['Estatus', pedido.estatus.replace('_', ' ')],
                  pedido.notas ? ['Notas', pedido.notas] : null,
                ].filter(Boolean).map(([label, valor], i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #f4eeed' }}>
                    <td style={{ padding: '8px 0', color: '#999b84', fontWeight: 600, width: '40%' }}>{label}</td>
                    <td style={{ padding: '8px 0' }}>{valor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

         

          {/* Pagos */}
          <div style={{ background: '#f4eeed', borderRadius: 8, padding: '20px 24px', marginBottom: 32 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#999b84', textTransform: 'uppercase', marginBottom: 12 }}>Resumen de Pago</div>
            {[
              ['Total del pedido', formatMoney(pedido.costo_total)],
              ['Anticipo recibido', formatMoney(pedido.anticipo)],
              ['Restante por cobrar', formatMoney(pedido.restante)],
            ].map(([label, valor], i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: i === 2 ? 15 : 13, fontWeight: i === 2 ? 700 : 400, borderTop: i === 2 ? '1.5px solid #ddb7ab' : 'none', marginTop: i === 2 ? 8 : 0 }}>
                <span>{label}</span>
                <span style={{ color: i === 2 && Number(pedido.restante) > 0 ? '#c0392b' : '#3a3a3a' }}>{valor}</span>
              </div>
            ))}
          </div>

          {/* Pie */}
          <div style={{ textAlign: 'center', fontSize: 12, color: '#999b84', borderTop: '1px solid #efd9d1', paddingTop: 16 }}>
            Gracias por su preferencia 🎀
          </div>
        </div>
      </div>
      {modalPago && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000,
        }}>
          <div style={{
            background: 'var(--white)', borderRadius: 'var(--radius)',
            padding: '36px', width: '100%', maxWidth: '400px',
            boxShadow: 'var(--shadow)',
          }}>
            <h2 style={{ marginBottom: 8 }}>💵 Registrar pago</h2>
            <p style={{ color: 'var(--grayBold)', fontSize: 14, marginBottom: 24 }}>
              Restante actual: <strong>${Number(pedido.restante).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</strong>
            </p>

            <div className="form-group">
              <label>Monto recibido *</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={montoPago}
                onChange={e => setMontoPago(e.target.value)}
                placeholder="0.00"
                autoFocus
              />
            </div>

            {montoPago && Number(montoPago) > 0 && (
              <div style={{
                background: 'var(--gray)', borderRadius: 'var(--radius-sm)',
                padding: '14px 16px', marginBottom: 20, fontSize: 14,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ color: 'var(--grayBold)' }}>Nuevo anticipo total</span>
                  <span style={{ fontWeight: 700 }}>
                    ${(Number(pedido.anticipo) + Number(montoPago)).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--grayBold)' }}>Nuevo restante</span>
                  <span style={{ fontWeight: 700, color: 'var(--danger)' }}>
                    ${Math.max(0, Number(pedido.restante) - Number(montoPago)).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button
                className="btn-secondary"
                onClick={() => { setModalPago(false); setMontoPago(''); }}
                disabled={guardandoPago}
              >
                Cancelar
              </button>
              <button
                className="btn-success"
                onClick={handleRegistrarPago}
                disabled={!montoPago || Number(montoPago) <= 0 || guardandoPago}
              >
                {guardandoPago ? 'Guardando...' : '✅ Confirmar pago'}
              </button>
            </div>
          </div>
  </div>
)}
    </div>
  );
};

export default PedidoDetalle;