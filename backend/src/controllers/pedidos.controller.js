import pool from '../db.js';

export const getAll = async (req, res) => {
  const [rows] = await pool.query(`
    SELECT p.*, c.nombre as cliente_nombre, c.telefono,
           te.nombre as tipo_evento_nombre,
           mi.nombre as modelo_nombre,
           pc.nombre as paquete_nombre
    FROM pedidos p
    LEFT JOIN clientes c ON p.id_cliente = c.id
    LEFT JOIN tipos_evento te ON p.id_tipo_evento = te.id
    LEFT JOIN modelos_invitacion mi ON p.id_modelo = mi.id
    LEFT JOIN paquetes_candy pc ON p.id_paquete = pc.id
    ORDER BY p.fecha_entrega ASC
  `);
  res.json(rows);
};

export const getOne = async (req, res) => {
  const [rows] = await pool.query(`
    SELECT p.*, c.nombre as cliente_nombre, c.telefono, c.email,
           te.nombre as tipo_evento_nombre,
           mi.nombre as modelo_nombre, mi.imagen_url as modelo_imagen,
           pc.nombre as paquete_nombre, pc.incluye as paquete_incluye
    FROM pedidos p
    LEFT JOIN clientes c ON p.id_cliente = c.id
    LEFT JOIN tipos_evento te ON p.id_tipo_evento = te.id
    LEFT JOIN modelos_invitacion mi ON p.id_modelo = mi.id
    LEFT JOIN paquetes_candy pc ON p.id_paquete = pc.id
    WHERE p.id = ?
  `, [req.params.id]);

  if (rows.length === 0) return res.status(404).json({ mensaje: 'No encontrado' });

  const pedido = rows[0];
  const [valores] = await pool.query(`
    SELECT ve.valor, ce.etiqueta, ce.nombre_campo, ce.tipo_dato
    FROM valores_evento ve
    JOIN campos_evento ce ON ve.id_campo = ce.id
    WHERE ve.id_pedido = ?
  `, [req.params.id]);

  pedido.datos_evento = valores;
  res.json(pedido);
};

export const create = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const {
      id_cliente, tipo_producto, id_tipo_evento, id_modelo, id_paquete,
      cantidad, costo_unitario, costo_total, anticipo, restante,
      fecha_contratacion, fecha_entrega, estatus, notas, datos_evento
    } = req.body;

    const [result] = await conn.query(`
      INSERT INTO pedidos (id_cliente, tipo_producto, id_tipo_evento, id_modelo, id_paquete,
        cantidad, costo_unitario, costo_total, anticipo, restante,
        fecha_contratacion, fecha_entrega, estatus, notas)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `, [id_cliente, tipo_producto, id_tipo_evento, id_modelo, id_paquete,
        cantidad, costo_unitario, costo_total, anticipo, restante,
        fecha_contratacion, fecha_entrega, estatus || 'pendiente', notas]);

    const id_pedido = result.insertId;

    if (datos_evento && datos_evento.length > 0) {
      for (const dato of datos_evento) {
        await conn.query(
          'INSERT INTO valores_evento (id_pedido, id_campo, valor) VALUES (?,?,?)',
          [id_pedido, dato.id_campo, dato.valor]
        );
      }
    }

    await conn.commit();
    res.json({ id: id_pedido, mensaje: 'Pedido creado correctamente' });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ mensaje: 'Error al crear pedido', error: err.message });
  } finally {
    conn.release();
  }
};

export const update = async (req, res) => {
  const { estatus, fecha_entrega, anticipo, restante, notas } = req.body;
  await pool.query(
    'UPDATE pedidos SET estatus=?, fecha_entrega=?, anticipo=?, restante=?, notas=? WHERE id=?',
    [estatus, fecha_entrega, anticipo, restante, notas, req.params.id]
  );
  res.json({ mensaje: 'Pedido actualizado' });
};

export const remove = async (req, res) => {
  await pool.query('DELETE FROM pedidos WHERE id=?', [req.params.id]);
  res.json({ mensaje: 'Eliminado' });
};

export const getResumen = async (req, res) => {
  const { periodo } = req.query;
  const hoy = new Date();
  let fechaDesde;

  if (periodo === 'semana') {
    fechaDesde = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    fechaDesde.setDate(fechaDesde.getDate() - fechaDesde.getDay());
  } else if (periodo === 'mes') {
    fechaDesde = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
  } else {
    fechaDesde = new Date(hoy.getFullYear(), 0, 1);
  }

  const formatDate = (d) => {
    const anio = d.getFullYear();
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const dia = String(d.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
  };

  const [totales] = await pool.query(`
    SELECT 
      COUNT(*) as total_pedidos,
      SUM(costo_total) as ingresos_total,
      SUM(anticipo) as anticipo_total,
      SUM(restante) as restante_total
    FROM pedidos
    WHERE fecha_contratacion >= ?
  `, [formatDate(fechaDesde)]);

  const [porEstatus] = await pool.query(`
    SELECT estatus, COUNT(*) as cantidad
    FROM pedidos
    WHERE fecha_contratacion >= ?
    GROUP BY estatus
  `, [formatDate(fechaDesde)]);

  const estatusMap = { pendiente: 0, en_proceso: 0, listo: 0, entregado: 0 };
  porEstatus.forEach(e => { estatusMap[e.estatus] = e.cantidad; });

  res.json({ ...totales[0], por_estatus: estatusMap });
  
};

export const getEntregasSemana = async (req, res) => {
  try {
    let inicio, fin;

    console.log('Query params recibidos:', req.query);

    if (req.query.inicio && req.query.fin) {
      inicio = req.query.inicio;
      fin = req.query.fin;
    } else {
      const hoy = new Date();
      const inicioDate = new Date(hoy);
      inicioDate.setDate(hoy.getDate() - hoy.getDay());
      const finDate = new Date(inicioDate);
      finDate.setDate(inicioDate.getDate() + 6);
      inicio = inicioDate.toISOString().split('T')[0];
      fin = finDate.toISOString().split('T')[0];
    }

    console.log('Buscando entre:', inicio, 'y', fin);

    const [rows] = await pool.query(`
      SELECT p.*, c.nombre as cliente_nombre
      FROM pedidos p
      JOIN clientes c ON p.id_cliente = c.id
      WHERE DATE(p.fecha_entrega) BETWEEN ? AND ?
      ORDER BY p.fecha_entrega ASC
    `, [inicio, fin]);

    console.log('Pedidos encontrados:', rows.length);

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ mensaje: 'Error', error: err.message });
  }
};

export const registrarPago = async (req, res) => {
  try {
    const { monto } = req.body;
    const [rows] = await pool.query('SELECT * FROM pedidos WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ mensaje: 'Pedido no encontrado' });

    const pedido = rows[0];
    const nuevoAnticipo = Number(pedido.anticipo) + Number(monto);
    const nuevoRestante = Number(pedido.costo_total) - nuevoAnticipo;

    await pool.query(
      'UPDATE pedidos SET anticipo = ?, restante = ? WHERE id = ?',
      [nuevoAnticipo, nuevoRestante < 0 ? 0 : nuevoRestante, req.params.id]
    );

    res.json({
      mensaje: 'Pago registrado',
      anticipo: nuevoAnticipo,
      restante: nuevoRestante < 0 ? 0 : nuevoRestante,
    });
  } catch (err) {
    res.status(500).json({ mensaje: 'Error', error: err.message });
  }
};