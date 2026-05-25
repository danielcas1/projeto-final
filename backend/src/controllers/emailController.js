const nodemailer = require('nodemailer');
const pool = require('../config/database');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const emailController = {
  async enviarResultado(req, res) {
    try {
      const { idusuario, idteste } = req.body;

      const [usuario] = await pool.execute(
        'SELECT * FROM usuario WHERE id = ?',
        [idusuario]
      );

      if (usuario.length === 0) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      const [pontuacao] = await pool.execute(
        'SELECT COALESCE(SUM(pontos), 0) as total FROM resposta WHERE idteste = ?',
        [idteste]
      );

      const [respostas] = await pool.execute(
        `SELECT 
          p.titulo as pergunta,
          a.descricao as resposta,
          a.pontos
         FROM resposta r
         INNER JOIN alternativas a ON r.idalternativa = a.id
         INNER JOIN perguntas p ON a.idperguntas = p.id
         WHERE r.idteste = ?
         ORDER BY p.ordem`,
        [idteste]
      );

      const pontuacaoTotal = pontuacao[0].total || 0;

      const respostasHtml = respostas.map((resp, index) => `
        <tr>
          <td style="padding: 10px; border: 1px solid #ddd;">${index + 1}. ${resp.pergunta}</td>
          <td style="padding: 10px; border: 1px solid #ddd;">${resp.resposta}</td>
          <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${resp.pontos} pts</td>
        </tr>
      `).join('');

      const mailOptions = {
        from: process.env.EMAIL_FROM,
        to: usuario[0].email,
        subject: 'Resultado do Questionário',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
              <h1 style="margin: 0;">Questionário Online</h1>
              <p style="margin: 10px 0 0 0;">Resultado Final</p>
            </div>
            <div style="background: white; padding: 30px; border: 1px solid #ddd; border-top: none;">
              <h2>Olá, ${usuario[0].nome}!</h2>
              <div style="background: #f8f9fa; padding: 20px; border-radius: 10px; text-align: center; margin: 20px 0;">
                <p style="margin: 0; color: #666;">Sua pontuação total</p>
                <p style="font-size: 48px; font-weight: bold; color: #667eea; margin: 10px 0;">${pontuacaoTotal} pontos</p>
              </div>
              <h3>Resumo das Respostas:</h3>
              <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
                <thead>
                  <tr style="background-color: #667eea; color: white;">
                    <th style="padding: 10px; border: 1px solid #ddd;">Pergunta</th>
                    <th style="padding: 10px; border: 1px solid #ddd;">Sua Resposta</th>
                    <th style="padding: 10px; border: 1px solid #ddd;">Pontos</th>
                  </tr>
                </thead>
                <tbody>${respostasHtml}</tbody>
                <tfoot>
                  <tr style="background-color: #f8f9fa; font-weight: bold;">
                    <td colspan="2" style="padding: 10px; border: 1px solid #ddd; text-align: right;">Total:</td>
                    <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${pontuacaoTotal} pts</td>
                  </tr>
                </tfoot>
              </table>
            </div>
            <div style="background: #f8f9fa; padding: 20px; border-radius: 0 0 10px 10px; text-align: center; border: 1px solid #ddd; border-top: none;">
              <p style="margin: 0; color: #666;">Obrigado por participar!</p>
            </div>
          </div>
        `
      };

      await transporter.sendMail(mailOptions);

      res.json({
        message: 'Email enviado com sucesso!',
        destinatario: usuario[0].email
      });
    } catch (error) {
      console.error('Erro ao enviar email:', error);
      res.status(500).json({ error: 'Erro ao enviar email' });
    }
  }
};

module.exports = emailController;