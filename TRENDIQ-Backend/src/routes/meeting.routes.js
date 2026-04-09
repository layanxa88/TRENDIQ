const router     = require('express').Router()
const ctrl       = require('../controllers/meeting.controller')
const validate   = require('../middleware/validate')
const { createMeeting, updateMeeting } = require('../validators/meeting.validator')

// List endpoints (must come before :id routes)
router.get   ('/active',  ctrl.listActive)
router.get   ('/expired', ctrl.listExpired)

router.post  ('/',    validate(createMeeting), ctrl.create)
router.get   ('/',                             ctrl.list)
router.get   ('/:id',                          ctrl.getById)
router.patch ('/:id', validate(updateMeeting), ctrl.update)
router.delete('/:id',                          ctrl.remove)

module.exports = router
