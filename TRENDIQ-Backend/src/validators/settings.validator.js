const Joi = require('joi')

const updateSettings = Joi.object({
  asanaEnabled:          Joi.boolean(),
  googleCalendarEnabled: Joi.boolean(),
  emailNotifications:    Joi.boolean(),
  autoTaskComparison:    Joi.boolean(),
  darkMode:              Joi.boolean(),
}).min(1)

module.exports = { updateSettings }
