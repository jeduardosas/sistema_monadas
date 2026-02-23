import pool from '../db.js';

export const getByTipoEvento = async (req, res) => {
  const [rows] = await pool.query(
    'SELECT * FROM campos_evento WHERE id_tipo_evento = ? ORDER BY orden',
    [req.params.idTipo]
  );
  res.json(rows);
};

export const create = async (req, res) => {
  const { id_tipo_evento, nombre_campo, etiqueta, tipo_dato, requerido, orden } = req.body;
  const [result] = await pool.query(
    'INSERT INTO campos_evento (id_tipo_evento, nombre_campo, etiqueta, tipo_dato, requerido, orden) VALUES (?,?,?,?,?,?)',
    [id_tipo_evento, nombre_campo, etiqueta, tipo_dato, requerido, orden]
  );
  res.json({ id: result.insertId, ...req.body });
};

export const update = async (req, res) => {
  const { nombre_campo, etiqueta, tipo_dato, requerido, orden } = req.body;
  await pool.query(
    'UPDATE campos_evento SET nombre_campo=?, etiqueta=?, tipo_dato=?, requerido=?, orden=? WHERE id=?',
    [nombre_campo, etiqueta, tipo_dato, requerido, orden, req.params.id]
  );
  res.json({ mensaje: 'Actualizado' });
};

export const remove = async (req, res) => {
  await pool.query('DELETE FROM campos_evento WHERE id=?', [req.params.id]);
  res.json({ mensaje: 'Eliminado' });
};