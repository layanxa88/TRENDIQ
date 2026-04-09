const router = require('express').Router({ mergeParams: true })
const ctrl   = require('../controllers/transcript.controller')

router.post('/', ctrl.upsert)
router.get ('/', ctrl.getByMeeting)

module.exports = router
