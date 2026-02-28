const Cliente = require('../models/clientes');

const getAllClientes = async (req, res, next) => {
  try {
    const clientes = await Cliente.findAll();
    res.json(clientes);
  } catch (err) {
    next(err);
  }
};

const getClienteById = async (req, res, next) => {
  try {
    const cliente = await Cliente.findById(req.params.id);
    if (!cliente) return res.status(404).json({ message: 'Cliente no encontrado' });
    res.json(cliente);
  } catch (err) {
    next(err);
  }
};

const createCliente = async (req, res, next) => {
  try {
    const { nombre, telefono, correo } = req.body;

    if (!nombre) {
      return res.status(400).json({ message: 'El nombre es obligatorio' });
    }

    const nuevo = await Cliente.create({
      nombre,
      telefono: telefono || null,
      correo: correo || null,
      
    });

    res.status(201).json(nuevo);
  } catch (err) {
    next(err);
  }
};

const updateCliente = async (req, res, next) => {
  try {
    const { nombre, telefono, correo } = req.body;

    if (!nombre) {
      return res.status(400).json({ message: 'El nombre es obligatorio' });
    }

    const ok = await Cliente.update(req.params.id, {
      nombre,
      telefono: telefono || null,
      correo: correo || null,
      
    });

    if (!ok) return res.status(404).json({ message: 'Cliente no encontrado' });

    res.json({ message: 'Cliente actualizado correctamente' });
  } catch (err) {
    next(err);
  }
};

const deleteCliente = async (req, res, next) => {
  try {
    const ok = await Cliente.delete(req.params.id);

    if (!ok) {
      return res.status(404).json({
        success: false,
        message: 'Cliente no encontrado'
      });
    }

    res.json({
      success: true,
      message: 'Cliente eliminado correctamente',
      deletedId: req.params.id
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllClientes,
  getClienteById,
  createCliente,
  updateCliente,
  deleteCliente
};