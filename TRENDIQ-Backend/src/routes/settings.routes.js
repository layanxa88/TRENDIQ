const router = require('express').Router()
const ctrl   = require('../controllers/settings.controller')
const validate = require('../middleware/validate')
const { updateSettings } = require('../validators/settings.validator')

router.get  ('/:id/settings',             ctrl.getByUser)
router.patch('/:id/settings', validate(updateSettings), ctrl.update)

module.exports = router
