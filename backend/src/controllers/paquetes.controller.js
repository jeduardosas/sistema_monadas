import pool from '../db.js';

export const getAll = async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM paquetes_candy WHERE activo = 1');
  res.json(rows);
};

export const create = async (req, res) => {
  const { nombre, descripcion, precio, incluye } = req.body;
  const [result] = await pool.query(
    'INSERT INTO paquetes_candy (nombre, descripcion, precio, incluye) VALUES (?,?,?,?)',
    [nombre, descripcion, precio, incluye]
  );
  res.json({ id: result.insertId, ...req.body });
};

export const update = async (req, res) => {
  const { nombre, descripcion, precio, incluye } = req.body;
  await pool.query(
    'UPDATE paquetes_candy SET nombre=?, descripcion=?, precio=?, incluye=? WHERE id=?',
    [nombre, descripcion, precio, incluye, req.params.id]
  );
  res.json({ mensaje: 'Actualizado' });
};

export const remove = async (req, res) => {
  await pool.query('UPDATE paquetes_candy SET activo=0 WHERE id=?', [req.params.id]);
  res.json({ mensaje: 'Eliminado' });
};