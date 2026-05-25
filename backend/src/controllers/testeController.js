const pool = require('../config/database');

const testeController = {
  async iniciar(req, res) {
    try {
      const { idusuario } = req.body;

      if (!idusuario) {
        return res.status(400).json({
          success: false,
          error: 'Dados incompletos',
          message: 'ID do usuário é obrigatório'
        });
      }

      const userId = parseInt(idusuario);
      if (isNaN(userId) || userId <= 0) {
        return res.status(400).json({
          success: false,
          error: 'ID inválido',
          message: 'ID do usuário deve ser um número positivo'
        });
      }

      const [usuario] = await pool.execute(
        'SELECT id FROM usuario WHERE id = ?',
        [userId]
      );

      if (usuario.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Usuário não encontrado',
          message: 'Usuário não cadastrado no sistema'
        });
      }

      const [result] = await pool.execute(
        'INSERT INTO teste (idusuario) VALUES (?)',
        [userId]
      );

      res.status(201).json({
        success: true,
        message: 'Teste iniciado com sucesso',
        teste: {
          id: result.insertId,
          idusuario: userId
        }
      });
    } catch (error) {
      console.error('Erro ao iniciar teste:', error);
      res.status(500).json({ 
        success: false,
        error: 'Erro interno do servidor'
      });
    }
  },

  async salvarResposta(req, res) {
    try {
      const { idteste, idalternativa } = req.body;

      if (!idteste || !idalternativa) {
        return res.status(400).json({
          success: false,
          error: 'Dados incompletos',
          message: 'ID do teste e ID da alternativa são obrigatórios'
        });
      }

      const testeId = parseInt(idteste);
      const alternativaId = parseInt(idalternativa);

      if (isNaN(testeId) || testeId <= 0 || isNaN(alternativaId) || alternativaId <= 0) {
        return res.status(400).json({
          success: false,
          error: 'ID inválido',
          message: 'IDs devem ser números positivos'
        });
      }

      const [alternativa] = await pool.execute(
        `SELECT a.id, a.pontos, a.idperguntas 
         FROM alternativas a
         INNER JOIN perguntas p ON a.idperguntas = p.id
         WHERE a.id = ? AND a.ativo = TRUE AND p.ativo = TRUE`,
        [alternativaId]
      );

      if (alternativa.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Alternativa não encontrada',
          message: 'A alternativa selecionada não existe ou não está ativa'
        });
      }

      const [respostaExistente] = await pool.execute(
        `SELECT r.id FROM resposta r 
         INNER JOIN alternativas a ON r.idalternativa = a.id 
         WHERE r.idteste = ? AND a.idperguntas = ?`,
        [testeId, alternativa[0].idperguntas]
      );

      if (respostaExistente.length > 0) {
        await pool.execute(
          'UPDATE resposta SET idalternativa = ?, pontos = ? WHERE id = ?',
          [alternativaId, alternativa[0].pontos, respostaExistente[0].id]
        );
      } else {
        await pool.execute(
          'INSERT INTO resposta (idteste, idalternativa, pontos) VALUES (?, ?, ?)',
          [testeId, alternativaId, alternativa[0].pontos]
        );
      }

      res.json({
        success: true,
        message: 'Resposta salva com sucesso',
        pontos: alternativa[0].pontos
      });
    } catch (error) {
      console.error('Erro ao salvar resposta:', error);
      res.status(500).json({ 
        success: false,
        error: 'Erro interno do servidor'
      });
    }
  },

  async calcularPontuacao(req, res) {
    try {
      const { idteste } = req.params;

      const testeId = parseInt(idteste);
      if (isNaN(testeId) || testeId <= 0) {
        return res.status(400).json({
          success: false,
          error: 'ID inválido',
          message: 'O ID do teste deve ser um número positivo'
        });
      }

      const [result] = await pool.execute(
        'SELECT COALESCE(SUM(pontos), 0) as pontuacao_total FROM resposta WHERE idteste = ?',
        [testeId]
      );

      res.json({
        success: true,
        idteste: testeId,
        pontuacao: result[0].pontuacao_total
      });
    } catch (error) {
      console.error('Erro ao calcular pontuação:', error);
      res.status(500).json({ 
        success: false,
        error: 'Erro interno do servidor'
      });
    }
  },

  async buscarRespostas(req, res) {
    try {
      const { idteste } = req.params;

      const [respostas] = await pool.execute(
        `SELECT 
          p.titulo as pergunta,
          a.descricao as resposta,
          r.pontos
         FROM resposta r
         INNER JOIN alternativas a ON r.idalternativa = a.id
         INNER JOIN perguntas p ON a.idperguntas = p.id
         WHERE r.idteste = ?
         ORDER BY p.ordem`,
        [idteste]
      );

      res.json(respostas);
    } catch (error) {
      console.error('Erro ao buscar respostas:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }
};

module.exports = testeController;