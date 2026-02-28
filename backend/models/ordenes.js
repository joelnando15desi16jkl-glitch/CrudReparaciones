const db = require('./db');

class Orden {

  static async findAll() {
    const [rows] = await db.query(`
      SELECT o.*, v.placas
      FROM ordenes_trabajo o
      LEFT JOIN vehiculos v ON o.id_vehiculo = v.id_vehiculo
      ORDER BY o.id_orden DESC
    `);
    return rows;
  }

  static async findById(id) {
    const [rows] = await db.query(
      'SELECT * FROM ordenes_trabajo WHERE id_orden=?',
      [id]
    );
    return rows[0];
  }

  static async create({ id_vehiculo, descripcion }) {
    const [result] = await db.query(
      `INSERT INTO ordenes_trabajo 
       (id_vehiculo, descripcion)
       VALUES (?, ?)`,
      [id_vehiculo, descripcion]
    );

    return { id_orden: result.insertId };
  }

  static async update(id, data) {
    const { descripcion, estado } = data;

    const [result] = await db.query(
      `UPDATE ordenes_trabajo
       SET descripcion=?, estado=?
       WHERE id_orden=?`,
      [descripcion, estado, id]
    );

    return result.affectedRows > 0;
  }

  static async delete(id) {
    const [result] = await db.query(
      'DELETE FROM ordenes_trabajo WHERE id_orden=?',
      [id]
    );

    return result.affectedRows > 0;
  }

  static async findByEstado(estado) {
    const [rows] = await db.query(
     `SELECT o.*, v.placas
      FROM ordenes_trabajo o
      LEFT JOIN vehiculos v ON o.id_vehiculo = v.id_vehiculo
       WHERE o.estado = ?
      ORDER BY o.id_orden DESC`,
     [estado]
    );
    return rows;
  }
}

module.exports = Orden;