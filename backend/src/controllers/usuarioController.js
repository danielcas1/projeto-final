const pool = require('../config/database');
const validators = require('../middleware/validators');

const usuarioController = {
  async criar(req, res) {
    try {
      let { nome, email } = req.body;

      if (!nome || !email) {
        return res.status(400).json({ 
          success: false,
          error: 'Dados incompletos',
          message: 'Nome e email são obrigatórios'
        });
      }

      nome = nome.trim();
      email = email.trim().toLowerCase();

      if (nome.length < 3) {
        return res.status(400).json({
          success: false,
          error: 'Nome inválido',
          message: 'O nome deve ter pelo menos 3 caracteres'
        });
      }

      if (!validators.validateEmail(email)) {
        return res.status(400).json({
          success: false,
          error: 'Email inválido',
          message: 'Por favor, informe um endereço de email válido'
        });
      }

      const [existente] = await pool.execute(
        'SELECT id, nome, email FROM usuario WHERE email = ?',
        [email]
      );

      if (existente.length > 0) {
        return res.json({
          success: true,
          message: 'Usuário já cadastrado',
          usuario: existente[0],
          isExisting: true
        });
      }

      const [result] = await pool.execute(
        'INSERT INTO usuario (nome, email) VALUES (?, ?)',
        [nome, email]
      );

      const usuario = {
        id: result.insertId,
        nome,
        email
      };

      res.status(201).json({
        success: true,
        message: 'Usuário criado com sucesso',
        usuario,
        isExisting: false
      });
    } catch (error) {
      console.error('Erro ao criar usuário:', error);
      
      if (error.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
          success: false,
          error: 'Email duplicado',
          message: 'Este email já está cadastrado no sistema'
        });
      }

      res.status(500).json({ 
        success: false,
        error: 'Erro interno do servidor',
        message: 'Ocorreu um erro ao processar sua solicitação. Tente novamente.'
      });
    }
  },

  async buscarPorId(req, res) {
    try {
      const { id } = req.params;

      const userId = parseInt(id);
      if (isNaN(userId) || userId <= 0) {
        return res.status(400).json({
          success: false,
          error: 'ID inválido',
          message: 'O ID do usuário deve ser um número positivo'
        });
      }

      const [usuario] = await pool.execute(
        'SELECT id, nome, email FROM usuario WHERE id = ?',
        [userId]
      );

      if (usuario.length === 0) {
        return res.status(404).json({ 
          success: false,
          error: 'Usuário não encontrado',
          message: 'Nenhum usuário encontrado com o ID informado'
        });
      }

      res.json({
        success: true,
        usuario: usuario[0]
      });
    } catch (error) {
      console.error('Erro ao buscar usuário:', error);
      res.status(500).json({ 
        success: false,
        error: 'Erro interno do servidor'
      });
    }
  }
};

module.exports = usuarioController;