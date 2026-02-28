const Vehiculo = require('../models/vehiculos');

const getAllVehiculos = async (req, res, next) => {
  try {
    // opcional: filtrar por cliente ?cliente=ID
    const { cliente } = req.query;

    if (cliente) {
      // Si quieres este filtro, agrega el método findByClienteId en el modelo
      const vehiculos = await Vehiculo.findByClienteId(cliente);
      return res.json(vehiculos);
    }

    const vehiculos = await Vehiculo.findAll();
    res.json(vehiculos);
  } catch (err) {
    next(err);
  }
};

const getVehiculoById = async (req, res, next) => {
  try {
    const vehiculo = await Vehiculo.findById(req.params.id);
    if (!vehiculo) return res.status(404).json({ message: 'Vehículo no encontrado' });
    res.json(vehiculo);
  } catch (err) {
    next(err);
  }
};

const createVehiculo = async (req, res, next) => {
  try {
    const { id_cliente, placas, marca, modelo, anio } = req.body;

    if (!id_cliente) {
      return res.status(400).json({ message: 'id_cliente es obligatorio' });
    }

    const nuevo = await Vehiculo.create({
      id_cliente,
      placas: placas || null,
      marca: marca || null,
      modelo: modelo || null,
      anio: anio || null,
       
    });

    res.status(201).json(nuevo);
  } catch (err) {
    next(err);
  }
};

const updateVehiculo = async (req, res, next) => {
  try {
    const { id_cliente, placas, marca, modelo, anio } = req.body;

    if (!id_cliente) {
      return res.status(400).json({ message: 'id_cliente es obligatorio' });
    }

    const ok = await Vehiculo.update(req.params.id, {
      id_cliente,
      placas: placas || null,
      marca: marca || null,
      modelo: modelo || null,
      anio: anio || null,
      
    });

    if (!ok) return res.status(404).json({ message: 'Vehículo no encontrado' });

    res.json({ message: 'Vehículo actualizado correctamente' });
  } catch (err) {
    next(err);
  }
};

const deleteVehiculo = async (req, res, next) => {
  try {
    const ok = await Vehiculo.delete(req.params.id);

    if (!ok) {
      return res.status(404).json({
        success: false,
        message: 'Vehículo no encontrado'
      });
    }

    res.json({
      success: true,
      message: 'Vehículo eliminado correctamente',
      deletedId: req.params.id
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllVehiculos,
  getVehiculoById,
  createVehiculo,
  updateVehiculo,
  deleteVehiculo
};