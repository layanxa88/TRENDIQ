const Joi = require('joi')

const createMeeting = Joi.object({
  title:       Joi.string().min(1).max(255).required(),
  description: Joi.string().max(2000).optional().allow(''),
  category:    Joi.string().max(100).optional(),
  date:        Joi.date().iso().required(),
})

const updateMeeting = Joi.object({
  title:       Joi.string().min(1).max(255),
  description: Joi.string().max(2000).allow(''),
  category:    Joi.string().max(100),
  date:        Joi.date().iso(),
  status:      Joi.string().valid('DRAFT', 'IN_PROGRESS', 'COMPLETED', 'ARCHIVED'),
}).min(1)

module.exports = { createMeeting, updateMeeting }
