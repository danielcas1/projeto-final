const express = require('express');
const router = express.Router();
const emailController = require('../controllers/emailController');

router.post('/enviar-resultado', emailController.enviarResultado);

module.exports = router;