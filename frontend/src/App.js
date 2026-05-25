import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import QuestionarioPage from './pages/QuestionarioPage';
import ResultadoPage from './pages/ResultadoPage';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/questionário" element={<QuestionarioPage />} />
          <Route path="/resultado" element={<ResultadoPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;