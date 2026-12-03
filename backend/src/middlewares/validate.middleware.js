const { errorResponse } = require('../utils/response.util');

const validateBody = (validator) => {
  return (req, res, next) => {
    const errors = validator(req.body || {});

    if (errors && errors.length > 0) {
      return errorResponse(res, 400, 'Validasi input gagal.', errors);
    }

    next();
  };
};

const validateIdParam = (req, res, next) => {
  if (!/^\d+$/.test(req.params.id)) {
    return errorResponse(res, 400, 'Parameter ID tidak valid.');
  }
  next();
};

module.exports = {
    validateBody,
    validateIdParam,
}