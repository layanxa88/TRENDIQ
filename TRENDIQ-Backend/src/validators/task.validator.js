const Joi = require('joi')

const createTasks = Joi.object({
  tasks: Joi.array().items(
    Joi.object({
      title:        Joi.string().min(1).max(500).required(),
      description:  Joi.string().max(2000).optional().allow(''),
      assigneeName: Joi.string().max(255).optional().allow(''),
      dueDate:      Joi.date().iso().optional(),
      priority:     Joi.string().valid('LOW', 'MEDIUM', 'HIGH').default('MEDIUM'),
    })
  ).min(1).required(),
})

const updateTask = Joi.object({
  title:           Joi.string().min(1).max(500),
  description:     Joi.string().max(2000).allow(''),
  assigneeName:    Joi.string().max(255).allow(''),
  dueDate:         Joi.date().iso().allow(null),
  status:          Joi.string().valid('PENDING', 'APPROVED', 'IN_PROGRESS', 'DONE', 'CANCELLED'),
  priority:        Joi.string().valid('LOW', 'MEDIUM', 'HIGH'),
  approved:        Joi.boolean(),
  exportedToAsana: Joi.boolean(),
}).min(1)

module.exports = { createTasks, updateTask }
