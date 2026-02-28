const db = require('./db');

class Refaccion {

  static async findAll() {
    const [rows] = await db.query(`
      SELECT r.*, o.estado
      FROM refacciones r
      LEFT JOIN ordenes_trabajo o ON r.id_orden = o.id_orden
    `);
    return rows;
  }

  static async findById(id) {
    const [rows] = await db.query(
      'SELECT * FROM refacciones WHERE id_refaccion=?',
      [id]
    );
    return rows[0];
  }

  static async create({ id_orden, nombre, cantidad, precio, stock }) {
    const [result] = await db.query(
      `INSERT INTO refacciones
       (id_orden, nombre, cantidad, precio, stock)
       VALUES (?, ?, ?, ?, ?)`,
      [id_orden, nombre, cantidad, precio, stock]
    );

    return { id_refaccion: result.insertId };
  }

  static async update(id, data) {
    const { nombre, cantidad, precio, stock } = data;

    const [result] = await db.query(
      `UPDATE refacciones
       SET nombre=?, cantidad=?, precio=?, stock=?
       WHERE id_refaccion=?`,
      [nombre, cantidad, precio, stock, id]
    );

    return result.affectedRows > 0;
  }

  static async delete(id) {
    const [result] = await db.query(
      'DELETE FROM refacciones WHERE id_refaccion=?',
      [id]
    );

    return result.affectedRows > 0;
  }

  static async findByOrdenId(id_orden) {
    const [rows] = await db.query(
      'SELECT * FROM refacciones WHERE id_orden = ?',
      [id_orden]
    );
    return rows;
  }
}

module.exports = Refaccion;