const express = require('express');
const router = express.Router();
const perguntaController = require('../controllers/perguntaController');

router.get('/', perguntaController.listar);
router.get('/:id', perguntaController.buscarPorId);

module.exports = router;