import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { testeService, emailService } from '../services/api';
import './ResultadoPage.css';

function ResultadoPage() {
  const [usuario, setUsuario] = useState(null);
  const [pontuacao, setPontuacao] = useState(0);
  const [respostas, setRespostas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enviandoEmail, setEnviandoEmail] = useState(false);
  const [emailEnviado, setEmailEnviado] = useState(false);
  const [error, setError] = useState('');
  
  const location = useLocation();
  const navigate = useNavigate();
  const testeId = location.state?.testeId;

  useEffect(() => {
    carregarResultado();
  }, []);

  const carregarResultado = async () => {
    try {
      const usuarioData = JSON.parse(localStorage.getItem('usuario'));
      
      if (!usuarioData || !testeId) {
        navigate('/');
        return;
      }

      setUsuario(usuarioData);

      const pontuacaoResponse = await testeService.calcularPontuacao(testeId);
      setPontuacao(pontuacaoResponse.data.pontuacao);

      const respostasResponse = await testeService.buscarRespostas(testeId);
      setRespostas(respostasResponse.data);

      setLoading(false);
    } catch (err) {
      console.error('Erro ao carregar resultado:', err);
      setError('Erro ao carregar resultado.');
      setLoading(false);
    }
  };

  const handleEnviarEmail = async () => {
    setEnviandoEmail(true);
    
    try {
      await emailService.enviarResultado({
        idusuario: usuario.id,
        idteste: testeId
      });
      setEmailEnviado(true);
    } catch (err) {
      console.error('Erro ao enviar email:', err);
      alert('Erro ao enviar email. Tente novamente mais tarde.');
    } finally {
      setEnviandoEmail(false);
    }
  };

  const handleNovoQuestionario = () => {
    localStorage.removeItem('usuario');
    navigate('/');
  };

  if (loading) {
    return (
      <div className="resultado-page">
        <p className="loading-text">Calculando resultado...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="resultado-page">
        <p className="error">{error}</p>
        <button onClick={handleNovoQuestionario} className="btn">Tentar novamente</button>
      </div>
    );
  }

  const maxPontos = respostas.length * 10;

  return (
    <div className="resultado-page">
      <div className="content">
        <p className="nome-usuario">{usuario?.nome}</p>

        <div className="pontuacao-bloco">
          <span className="pontuacao-valor">{pontuacao}</span>
          <span className="pontuacao-max">de {maxPontos} pontos</span>
        </div>

        <div className="respostas-lista">
          <h3 className="respostas-titulo">Respostas</h3>
          {respostas.map((resposta, index) => (
            <div key={index} className="resposta-item">
              <div className="resposta-cabecalho">
                <span className="resposta-numero">{index + 1}.</span>
                <span className="resposta-pergunta">{resposta.pergunta}</span>
              </div>
              <div className="resposta-detalhe">
                <span className="resposta-texto">{resposta.resposta}</span>
                <span className={`resposta-pontos ${resposta.pontos > 0 ? 'positivo' : 'zero'}`}>
                  {resposta.pontos > 0 ? `+${resposta.pontos}` : '0'}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="acoes">
          <button
            onClick={handleEnviarEmail}
            disabled={enviandoEmail || emailEnviado}
            className="btn"
          >
            {emailEnviado ? 'Email Enviado' : enviandoEmail ? 'Enviando...' : 'Enviar Resultado por Email'}
          </button>
          
          <button onClick={handleNovoQuestionario} className="btn btn-secundario">
            Fazer Novo Questionário
          </button>
        </div>
      </div>
    </div>
  );
}

export default ResultadoPage;