const pool = require('../config/database');

const perguntaController = {
  async listar(req, res) {
    try {
      const [perguntas] = await pool.execute(
        'SELECT * FROM perguntas WHERE ativo = TRUE ORDER BY ordem'
      );

      const perguntasComAlternativas = await Promise.all(
        perguntas.map(async (pergunta) => {
          const [alternativas] = await pool.execute(
            'SELECT id, descricao, ordem, pontos FROM alternativas WHERE idperguntas = ? AND ativo = TRUE ORDER BY ordem',
            [pergunta.id]
          );
          return {
            ...pergunta,
            alternativas
          };
        })
      );

      res.json(perguntasComAlternativas);
    } catch (error) {
      console.error('Erro ao listar perguntas:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  },

  async buscarPorId(req, res) {
    try {
      const { id } = req.params;

      const [pergunta] = await pool.execute(
        'SELECT * FROM perguntas WHERE id = ? AND ativo = TRUE',
        [id]
      );

      if (pergunta.length === 0) {
        return res.status(404).json({ error: 'Pergunta não encontrada' });
      }

      const [alternativas] = await pool.execute(
        'SELECT id, descricao, ordem, pontos FROM alternativas WHERE idperguntas = ? AND ativo = TRUE ORDER BY ordem',
        [id]
      );

      res.json({
        ...pergunta[0],
        alternativas
      });
    } catch (error) {
      console.error('Erro ao buscar pergunta:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }
};

module.exports = perguntaController;