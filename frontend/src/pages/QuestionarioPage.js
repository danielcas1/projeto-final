import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { perguntaService, testeService } from '../services/api';
import './QuestionarioPage.css';

function QuestionarioPage() {
  const [perguntas, setPerguntas] = useState([]);
  const [respostas, setRespostas] = useState({});
  const [testeId, setTesteId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    iniciarQuestionario();
  }, []);

  const iniciarQuestionario = async () => {
    try {
      const usuario = JSON.parse(localStorage.getItem('usuario'));
      
      if (!usuario) {
        navigate('/');
        return;
      }

      const perguntasResponse = await perguntaService.listar();
      setPerguntas(perguntasResponse.data);

      const testeResponse = await testeService.iniciar(usuario.id);
      setTesteId(testeResponse.data.teste.id);
      
      setLoading(false);
    } catch (err) {
      setError('Erro ao carregar questionário.');
      setLoading(false);
    }
  };

  const selecionarResposta = (perguntaId, alternativaId) => {
    setRespostas(prev => ({
      ...prev,
      [perguntaId]: alternativaId
    }));
  };

  const handleSubmit = async () => {
    const perguntasRespondidas = Object.keys(respostas).length;
    
    if (perguntasRespondidas < perguntas.length) {
      alert('Por favor, responda todas as perguntas antes de finalizar.');
      return;
    }

    setEnviando(true);

    try {
      for (const [perguntaId, alternativaId] of Object.entries(respostas)) {
        await testeService.salvarResposta({
          idteste: testeId,
          idalternativa: alternativaId
        });
      }

      navigate('/resultado', { 
        state: { testeId: testeId } 
      });
    } catch (err) {
      console.error('Erro ao salvar respostas:', err);
      alert('Erro ao salvar respostas. Tente novamente.');
    } finally {
      setEnviando(false);
    }
  };

  if (loading) {
    return (
      <div className="questionario-page">
        <p className="loading-text">Carregando questionário...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="questionario-page">
        <p className="error">{error}</p>
        <button onClick={() => navigate('/')} className="btn">Voltar ao início</button>
      </div>
    );
  }

  const perguntasRespondidas = Object.keys(respostas).length;
  const todasRespondidas = perguntasRespondidas === perguntas.length;

  return (
    <div className="questionario-page">
      <div className="content">
        <p className="counter">{perguntasRespondidas} de {perguntas.length} respondidas</p>

        <div className="perguntas-lista">
          {perguntas.map((pergunta, index) => (
            <div key={pergunta.id} className="pergunta-bloco">
              <h3 className="pergunta-titulo">
                <span className="pergunta-numero">{index + 1}.</span>
                {pergunta.titulo}
              </h3>
              
              <div className="alternativas-lista">
                {pergunta.alternativas.map((alternativa) => (
                  <label
                    key={alternativa.id}
                    className={`alternativa-item ${
                      respostas[pergunta.id] === alternativa.id ? 'selecionada' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name={`pergunta-${pergunta.id}`}
                      value={alternativa.id}
                      checked={respostas[pergunta.id] === alternativa.id}
                      onChange={() => selecionarResposta(pergunta.id, alternativa.id)}
                      className="alternativa-radio"
                    />
                    <span className="alternativa-marcador"></span>
                    <span className="alternativa-texto">{alternativa.descricao}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={handleSubmit}
          disabled={!todasRespondidas || enviando}
          className="btn"
        >
          {enviando ? 'Enviando...' : 'Finalizar Questionário'}
        </button>
      </div>
    </div>
  );
}

export default QuestionarioPage;