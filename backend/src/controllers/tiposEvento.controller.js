import pool from '../db.js';

export const getAll = async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM tipos_evento WHERE activo = 1');
  res.json(rows);
};

export const create = async (req, res) => {
  const { nombre } = req.body;
  const [result] = await pool.query('INSERT INTO tipos_evento (nombre) VALUES (?)', [nombre]);
  res.json({ id: result.insertId, nombre });
};

export const update = async (req, res) => {
  const { nombre, activo } = req.body;
  await pool.query('UPDATE tipos_evento SET nombre=?, activo=? WHERE id=?', [nombre, activo, req.params.id]);
  res.json({ mensaje: 'Actualizado' });
};

export const remove = async (req, res) => {
  await pool.query('UPDATE tipos_evento SET activo=0 WHERE id=?', [req.params.id]);
  res.json({ mensaje: 'Eliminado' });
};