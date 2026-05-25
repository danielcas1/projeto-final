const express = require('express');
const router = express.Router();
const usuarioController = require('../controllers/usuarioController');

router.post('/', usuarioController.criar);
router.get('/:id', usuarioController.buscarPorId);

module.exports = router;