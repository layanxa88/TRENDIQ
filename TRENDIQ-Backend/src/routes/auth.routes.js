const router   = require('express').Router()
const ctrl     = require('../controllers/auth.controller')
const protect  = require('../middleware/protect')
const validate = require('../middleware/validate')
const { register, login } = require('../validators/auth.validator')

router.post('/register', validate(register), ctrl.register)
router.post('/login',    validate(login),    ctrl.login)
router.get ('/me',       protect,            ctrl.me)
router.get ('/debug',    ctrl.debugUser)  // Temporary debug endpoint

module.exports = router
