const db = require('./db');

class Vehiculo {

  static async findAll() {
    const [rows] = await db.query(`
      SELECT v.*, c.nombre AS cliente_nombre
      FROM vehiculos v
      LEFT JOIN clientes c ON v.id_cliente = c.id_cliente
      ORDER BY v.id_vehiculo DESC
    `);
    return rows;
  }

  static async findById(id) {
    const [rows] = await db.query(
      'SELECT * FROM vehiculos WHERE id_vehiculo=?',
      [id]
    );
    return rows[0];
  }

  static async create({ id_cliente, placas, marca, modelo, anio  }) {
    const [result] = await db.query(
      `INSERT INTO vehiculos
       (id_cliente, placas, marca, modelo, anio)
       VALUES (?, ?, ?, ?, ?)`,
      [id_cliente, placas, marca, modelo, anio ]
    );

    return { id_vehiculo: result.insertId };
  }

  static async update(id, data) {
    const { id_cliente, placas, marca, modelo, anio } = data;

    const [result] = await db.query(
      `UPDATE vehiculos 
       SET id_cliente=?, placas=?, marca=?, modelo=?, anio=?
       WHERE id_vehiculo=?`,
      [id_cliente, placas, marca, modelo, anio, id]
    );

    return result.affectedRows > 0;
  }

  static async delete(id) {
    const [result] = await db.query(
      'DELETE FROM vehiculos WHERE id_vehiculo=?',
      [id]
    );

    return result.affectedRows > 0;
  }

 static async findByClienteId(id_cliente) {
   const [rows] = await db.query(
     'SELECT * FROM vehiculos WHERE id_cliente = ?  ',
     [id_cliente]
    );
  return rows;

}

}

module.exports = Vehiculo;