const express = require('express');
const router = express.Router();
const refaccionesController = require('../controllers/refaccionesController');

router.get('/', refaccionesController.getAllRefacciones);
router.get('/:id', refaccionesController.getRefaccionById);
router.post('/', refaccionesController.createRefaccion);
router.put('/:id', refaccionesController.updateRefaccion);
router.delete('/:id', refaccionesController.deleteRefaccion);

module.exports = router;