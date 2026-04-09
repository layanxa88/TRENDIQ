const Joi = require('joi')

const register = Joi.object({
  name:     Joi.string().min(1).max(255).required(),
  email:    Joi.string().email().required(),
  password: Joi.string().min(8).max(128).required(),
  role:     Joi.string().valid('USER', 'ADMIN').default('USER'),
})

const login = Joi.object({
  email:    Joi.string().email().required(),
  password: Joi.string().required(),
})

module.exports = { register, login }
