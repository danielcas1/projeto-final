import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3001/api'
});

export const usuarioService = {
  criar: (dados) => api.post('/usuarios', dados),
  buscar: (id) => api.get(`/usuarios/${id}`)
};

export const perguntaService = {
  listar: () => api.get('/perguntas'),
  buscar: (id) => api.get(`/perguntas/${id}`)
};

export const testeService = {
  iniciar: (idusuario) => api.post('/testes/iniciar', { idusuario }),
  salvarResposta: (dados) => api.post('/testes/resposta', dados),
  calcularPontuacao: (idteste) => api.get(`/testes/pontuacao/${idteste}`),
  buscarRespostas: (idteste) => api.get(`/testes/respostas/${idteste}`)
};

export const emailService = {
  enviarResultado: (dados) => api.post('/email/enviar-resultado', dados)
};

export default api;