const express = require('express');
const router = express.Router();
const ordenesController = require('../controllers/ordenesController');

router.get('/', ordenesController.getAllOrdenes);
router.get('/:id', ordenesController.getOrdenById);
router.post('/', ordenesController.createOrden);
router.put('/:id', ordenesController.updateOrden);
router.delete('/:id', ordenesController.deleteOrden);
router.patch('/:id/estado', ordenesController.cambiarEstadoOrden);

module.exports = router;