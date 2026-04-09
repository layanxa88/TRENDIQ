const taskService = require('../services/task.service')
const { assertMeetingOwner, assertTaskOwner } = require('../utils/ownership')
const { ok, created, serverError } = require('../utils/response')

async function createTasks(req, res) {
  try {
    const owned = await assertMeetingOwner(res, req.params.id, req.user.id)
    if (!owned) return
    const result = await taskService.createTasks(req.params.id, req.body.tasks)
    return created(res, result, `${result.count} task(s) created`)
  } catch (err) {
    return serverError(res, err.message)
  }
}

async function listByMeeting(req, res) {
  try {
    const owned = await assertMeetingOwner(res, req.params.id, req.user.id)
    if (!owned) return
    const tasks = await taskService.getTasksByMeeting(req.params.id)
    return ok(res, tasks)
  } catch (err) {
    return serverError(res, err.message)
  }
}

async function update(req, res) {
  try {
    const owned = await assertTaskOwner(res, req.params.id, req.user.id)
    if (!owned) return
    const task = await taskService.updateTask(req.params.id, req.body)
    return ok(res, task, 'Task updated')
  } catch (err) {
    return serverError(res, err.message)
  }
}

async function remove(req, res) {
  try {
    const owned = await assertTaskOwner(res, req.params.id, req.user.id)
    if (!owned) return
    await taskService.deleteTask(req.params.id)
    return ok(res, null, 'Task deleted')
  } catch (err) {
    return serverError(res, err.message)
  }
}

module.exports = { createTasks, listByMeeting, update, remove }
