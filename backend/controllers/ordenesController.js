const Orden = require('../models/ordenes');

const ESTADOS = ['recibido', 'diagnosticado', 'reparando', 'entregado'];

const getAllOrdenes = async (req, res, next) => {
  try {
    const { estado } = req.query;

    if (estado) {
      const ordenes = await Orden.findByEstado(estado);
      return res.json(ordenes);
    }

    const ordenes = await Orden.findAll();
    res.json(ordenes);
  } catch (err) {
    next(err);
  }
};

const getOrdenById = async (req, res, next) => {
  try {
    const orden = await Orden.findById(req.params.id);
    if (!orden) return res.status(404).json({ message: 'Orden no encontrada' });
    res.json(orden);
  } catch (err) {
    next(err);
  }
};

const createOrden = async (req, res, next) => {
  try {
    const { id_vehiculo, descripcion } = req.body;

    if (!id_vehiculo) {
      return res.status(400).json({ message: 'id_vehiculo es obligatorio' });
    }
    if (!descripcion) {
      return res.status(400).json({ message: 'descripcion es obligatoria' });
    }

    const nueva = await Orden.create({ id_vehiculo, descripcion });
    res.status(201).json(nueva);
  } catch (err) {
    next(err);
  }
};

const updateOrden = async (req, res, next) => {
  try {
    const { descripcion, estado } = req.body;

    if (estado && !ESTADOS.includes(estado)) {
      return res.status(400).json({ message: 'Estado inválido' });
    }

    // Obtener orden actual para conservar valores no enviados
    const ordenActual = await Orden.findById(req.params.id);
    if (!ordenActual) return res.status(404).json({ message: 'Orden no encontrada' });

    const ok = await Orden.update(req.params.id, {
      descripcion: descripcion !== undefined ? descripcion : ordenActual.descripcion,
      estado: estado !== undefined ? estado : ordenActual.estado
    });

    if (!ok) return res.status(404).json({ message: 'Orden no encontrada' });

    res.json({ message: 'Orden actualizada correctamente' });
  } catch (err) {
    next(err);
  }
};

const cambiarEstadoOrden = async (req, res, next) => {
  try {
    const { nuevoEstado } = req.body;

    if (!nuevoEstado || !ESTADOS.includes(nuevoEstado)) {
      return res.status(400).json({ message: 'nuevoEstado inválido' });
    }

    const orden = await Orden.findById(req.params.id);
    if (!orden) return res.status(404).json({ message: 'Orden no encontrada' });

    const ok = await Orden.update(req.params.id, {
      descripcion: orden.descripcion,
      estado: nuevoEstado
    });

    if (!ok) return res.status(500).json({ message: 'No se pudo cambiar el estado' });

    res.json({ message: 'Estado actualizado', estado: nuevoEstado });
  } catch (err) {
    next(err);
  }
};

const deleteOrden = async (req, res, next) => {
  try {
    const ok = await Orden.delete(req.params.id);

    if (!ok) {
      return res.status(404).json({
        success: false,
        message: 'Orden no encontrada'
      });
    }

    res.json({
      success: true,
      message: 'Orden eliminada correctamente',
      deletedId: req.params.id
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllOrdenes,
  getOrdenById,
  createOrden,
  updateOrden,
  cambiarEstadoOrden,
  deleteOrden
};