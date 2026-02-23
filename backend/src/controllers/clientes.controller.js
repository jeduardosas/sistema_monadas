import pool from '../db.js';

export const getAll = async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM clientes ORDER BY nombre');
  res.json(rows);
};

export const getOne = async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM clientes WHERE id = ?', [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ mensaje: 'No encontrado' });
  res.json(rows[0]);
};

export const create = async (req, res) => {
  const { nombre, telefono, email } = req.body;
  const [result] = await pool.query(
    'INSERT INTO clientes (nombre, telefono, email) VALUES (?, ?, ?)',
    [nombre, telefono, email]
  );
  res.json({ id: result.insertId, nombre, telefono, email });
};

export const update = async (req, res) => {
  const { nombre, telefono, email } = req.body;
  await pool.query(
    'UPDATE clientes SET nombre=?, telefono=?, email=? WHERE id=?',
    [nombre, telefono, email, req.params.id]
  );
  res.json({ mensaje: 'Actualizado' });
};

export const remove = async (req, res) => {
  await pool.query('DELETE FROM clientes WHERE id = ?', [req.params.id]);
  res.json({ mensaje: 'Eliminado' });
};