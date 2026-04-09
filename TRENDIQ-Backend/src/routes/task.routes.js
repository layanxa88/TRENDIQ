const router   = require('express').Router({ mergeParams: true })
const rootRouter = require('express').Router()
const ctrl     = require('../controllers/task.controller')
const validate = require('../middleware/validate')
const { createTasks, updateTask } = require('../validators/task.validator')

// Nested under /meetings/:id/tasks
router.post('/', validate(createTasks), ctrl.createTasks)
router.get ('/',                        ctrl.listByMeeting)

// Standalone /tasks/:id
rootRouter.patch ('/:id', validate(updateTask), ctrl.update)
rootRouter.delete('/:id',                       ctrl.remove)

module.exports = { meetingTasksRouter: router, taskRouter: rootRouter }
