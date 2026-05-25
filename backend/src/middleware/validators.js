const pool = require('../config/database');

const validators = {
  // Validar campos obrigatórios
  validateRequiredFields(fields) {
    return (req, res, next) => {
      const missingFields = [];
      
      fields.forEach(field => {
        if (!req.body[field] || (typeof req.body[field] === 'string' && !req.body[field].trim())) {
          missingFields.push(field);
        }
      });

      if (missingFields.length > 0) {
        return res.status(400).json({
          error: 'Campos obrigatórios não informados',
          missingFields,
          message: `Os seguintes campos são obrigatórios: ${missingFields.join(', ')}`
        });
      }

      next();
    };
  },

  // Validar email
  validateEmail(email) {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  },

  // Validar se é número inteiro positivo
  validatePositiveInteger(value) {
    return Number.isInteger(value) && value > 0;
  },

  // Middleware de sanitização
  sanitizeData(req, res, next) {
    if (req.body) {
      Object.keys(req.body).forEach(key => {
        if (typeof req.body[key] === 'string') {
          // Remover espaços extras e caracteres perigosos
          req.body[key] = req.body[key].trim().replace(/[<>]/g, '');
        }
      });
    }
    next();
  }
};

module.exports = validators;