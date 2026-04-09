const router = require('express').Router()
const protect = require('../middleware/protect')
const { requireSuperAdmin } = require('../middleware/superAdmin')
const ctrl = require('../controllers/superAdmin.controller')

// All routes require authentication + Super Admin role
router.use(protect, requireSuperAdmin)

// User management
router.get('/users', ctrl.listAllUsers)
router.patch('/users/:userId/role', ctrl.updateUserRole)
router.delete('/users/:userId', ctrl.deleteUser)

// System stats
router.get('/stats', ctrl.getSystemStats)

// Activity logs
router.get('/logs', ctrl.getActivityLogs)

module.exports = router
