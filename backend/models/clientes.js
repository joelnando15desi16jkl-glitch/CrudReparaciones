const db = require('./db');

class Cliente {

  static async findAll() {
    const [rows] = await db.query(
      'SELECT * FROM clientes ORDER BY id_cliente DESC'
    );
    return rows;
  }

  static async findById(id) {
    const [rows] = await db.query(
      'SELECT * FROM clientes WHERE id_cliente = ?',
      [id]
    );
    return rows[0];
  }

  static async create({ nombre, telefono, correo }) {
    const [result] = await db.query(
      `INSERT INTO clientes (nombre, telefono, correo )
       VALUES (?, ?, ?)`,
      [nombre, telefono, correo ]
    );

    return { id_cliente: result.insertId, nombre, telefono, correo };
  }

  static async update(id, { nombre, telefono, correo }) {
    const [result] = await db.query(
      `UPDATE clientes 
       SET nombre=?, telefono=?, correo=? 
       WHERE id_cliente=?`,
      [nombre, telefono, correo, id]
    );

    return result.affectedRows > 0;
  }

  static async delete(id) {
    const [result] = await db.query(
      'DELETE FROM clientes WHERE id_cliente=?',
      [id]
    );

    return result.affectedRows > 0;
  }
}

module.exports = Cliente;