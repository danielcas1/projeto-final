import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usuarioService } from '../services/api';
import './HomePage.css';

function HomePage() {
  const [formData, setFormData] = useState({
    nome: '',
    email: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validarEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.nome.trim()) {
      setError('Por favor, informe seu nome.');
      return;
    }

    if (!validarEmail(formData.email)) {
      setError('Por favor, informe um email válido.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await usuarioService.criar(formData);
      const usuario = response.data.usuario;
      localStorage.setItem('usuario', JSON.stringify(usuario));
      navigate('/questionário');
    } catch (err) {
      setError('Erro ao cadastrar. Verifique os dados e tente novamente.');
      console.error('Erro:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home-page">
      <h1 className="brand-title">Questionário</h1>
      
      <div className="form-container">
        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label htmlFor="nome">Nome</label>
            <input
              type="text"
              id="nome"
              name="nome"
              value={formData.nome}
              onChange={handleChange}
              placeholder="Digite seu nome completo"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="seu@email.com"
              required
            />
          </div>
          
          {error && <div className="error">{error}</div>}
          
          <button type="submit" disabled={loading} className="btn">
            {loading ? 'Carregando...' : 'Iniciar Questionário'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default HomePage;