const express = require('express');
const router = express.Router();
const testeController = require('../controllers/testeController');

router.post('/iniciar', testeController.iniciar);
router.post('/resposta', testeController.salvarResposta);
router.get('/pontuacao/:idteste', testeController.calcularPontuacao);
router.get('/respostas/:idteste', testeController.buscarRespostas);

module.exports = router;