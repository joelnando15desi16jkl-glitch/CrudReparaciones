const Refaccion = require('../models/refacciones');

const getAllRefacciones = async (req, res, next) => {
  try {
    const { orden } = req.query;

    if (orden) {
      const lista = await Refaccion.findByOrdenId(orden);
      return res.json(lista);
    }

    const refacciones = await Refaccion.findAll();
    res.json(refacciones);
  } catch (err) {
    next(err);
  }
};

const getRefaccionById = async (req, res, next) => {
  try {
    const refaccion = await Refaccion.findById(req.params.id);
    if (!refaccion) return res.status(404).json({ message: 'Refacción no encontrada' });
    res.json(refaccion);
  } catch (err) {
    next(err);
  }
};

const createRefaccion = async (req, res, next) => {
  try {
    const { id_orden, nombre, cantidad, precio, stock } = req.body;

    if (!id_orden) return res.status(400).json({ message: 'id_orden es obligatorio' });
    if (!nombre) return res.status(400).json({ message: 'nombre es obligatorio' });
    if (cantidad === undefined || cantidad === null) return res.status(400).json({ message: 'cantidad es obligatoria' });
    if (precio === undefined || precio === null) return res.status(400).json({ message: 'precio es obligatorio' });
    if (stock === undefined || stock === null) return res.status(400).json({ message: "stock es obligatorio" })
    const nueva = await Refaccion.create({
      id_orden,
      nombre,
      cantidad,
      precio,
      stock
    });

    res.status(201).json(nueva);
  } catch (err) {
    next(err);
  }
};

const updateRefaccion = async (req, res, next) => {
  try {
    const { nombre, cantidad, precio, stock } = req.body;

    if (!nombre) return res.status(400).json({ message: 'nombre es obligatorio' });
    if (cantidad === undefined || cantidad === null) return res.status(400).json({ message: 'cantidad es obligatoria' });
    if (precio === undefined || precio === null) return res.status(400).json({ message: 'precio es obligatorio' });
    if (stock === undefined || stock === null) return res.status(400).json({ message: "stock es obligatorio" });

    const ok = await Refaccion.update(req.params.id, { nombre, cantidad, precio, stock });
    if (!ok) return res.status(404).json({ message: 'Refacción no encontrada' });

    res.json({ message: 'Refacción actualizada correctamente' });
  } catch (err) {
    next(err);
  }
};

const deleteRefaccion = async (req, res, next) => {
  try {
    const ok = await Refaccion.delete(req.params.id);

    if (!ok) {
      return res.status(404).json({
        success: false,
        message: 'Refacción no encontrada'
      });
    }

    res.json({
      success: true,
      message: 'Refacción eliminada correctamente',
      deletedId: req.params.id
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllRefacciones,
  getRefaccionById,
  createRefaccion,
  updateRefaccion,
  deleteRefaccion
};