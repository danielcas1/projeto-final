const errorHandler = (err, req, res, next) => {
  console.error('Erro:', err);

  // Erro de sintaxe JSON
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      error: 'JSON inválido',
      message: 'O corpo da requisição contém JSON mal formatado'
    });
  }

  // Erro de tipo de conteúdo
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      error: 'Formato inválido',
      message: 'O corpo da requisição deve ser um JSON válido'
    });
  }

  // Erro de banco de dados
  if (err.code && err.code.startsWith('ER_')) {
    return res.status(500).json({
      success: false,
      error: 'Erro de banco de dados',
      message: 'Ocorreu um erro ao acessar o banco de dados'
    });
  }

  // Erro padrão
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Erro interno do servidor',
    message: 'Ocorreu um erro inesperado. Tente novamente mais tarde.'
  });
};

module.exports = errorHandler;