const router    = require('express').Router()
const adminOnly = require('../middleware/adminOnly')
const ctrl      = require('../controllers/admin.controller')

router.use(adminOnly)

// Dashboard stats
router.get('/stats', ctrl.getStats)

// User management
router.get   ('/users',          ctrl.listUsers)
router.get   ('/users/:id',      ctrl.getUser)
router.patch ('/users/:id/role', ctrl.updateUserRole)
router.delete('/users/:id',      ctrl.deleteUser)

// Meeting management
router.get   ('/meetings',              ctrl.listMeetings)
router.patch ('/meetings/:id/status',   ctrl.updateMeetingStatus)
router.delete('/meetings/:id',          ctrl.deleteMeeting)

// Task management
router.get   ('/tasks',              ctrl.listTasks)
router.patch ('/tasks/:id/status',   ctrl.updateTaskStatus)
router.delete('/tasks/:id',          ctrl.deleteTask)

module.exports = router
