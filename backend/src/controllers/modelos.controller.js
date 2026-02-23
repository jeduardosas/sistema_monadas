import pool from '../db.js';

export const getAll = async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM modelos_invitacion WHERE activo = 1');
  res.json(rows);
};

export const create = async (req, res) => {
  try {
    const { nombre, descripcion, tipo_producto, precio_base } = req.body;
    const imagen_url = req.file ? `/uploads/${req.file.filename}` : null;
    const [result] = await pool.query(
      'INSERT INTO modelos_invitacion (nombre, descripcion, tipo_producto, precio_base, imagen_url) VALUES (?,?,?,?,?)',
      [nombre, descripcion, tipo_producto, precio_base, imagen_url]
    );
    res.json({ id: result.insertId, nombre, descripcion, tipo_producto, precio_base, imagen_url });
  } catch (err) {
    console.error('ERROR AL CREAR MODELO:', err);
    res.status(500).json({ mensaje: 'Error', error: err.message });
  }
};

export const update = async (req, res) => {
  const { nombre, descripcion, tipo_producto, precio_base } = req.body;
  let imagen_url = req.body.imagen_url_actual;
  if (req.file) imagen_url = `/uploads/${req.file.filename}`;
  await pool.query(
    'UPDATE modelos_invitacion SET nombre=?, descripcion=?, tipo_producto=?, precio_base=?, imagen_url=? WHERE id=?',
    [nombre, descripcion, tipo_producto, precio_base, imagen_url, req.params.id]
  );
  res.json({ mensaje: 'Actualizado' });
};

export const remove = async (req, res) => {
  await pool.query('UPDATE modelos_invitacion SET activo=0 WHERE id=?', [req.params.id]);
  res.json({ mensaje: 'Eliminado' });
};