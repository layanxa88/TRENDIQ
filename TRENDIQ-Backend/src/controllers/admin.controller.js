const adminService = require('../services/admin.service')
const { ok, notFound } = require('../utils/response')

async function getStats(req, res, next) {
  try {
    const stats = await adminService.getDashboardStats()
    return ok(res, stats, 'Admin dashboard stats')
  } catch (err) {
    next(err)
  }
}

async function listUsers(req, res, next) {
  try {
    const { page, limit, search, role } = req.query
    const result = await adminService.getAllUsers({
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 20,
      search: search || '',
      role: role || '',
    })
    return ok(res, result, 'Users list')
  } catch (err) {
    next(err)
  }
}

async function getUser(req, res, next) {
  try {
    const user = await adminService.getUserDetail(req.params.id)
    if (!user) return notFound(res, 'User not found')
    return ok(res, user)
  } catch (err) {
    next(err)
  }
}

async function updateUserRole(req, res, next) {
  try {
    const { role } = req.body
    if (!role || !['USER', 'ADMIN'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role. Must be USER or ADMIN' })
    }
    const updated = await adminService.updateUserRole(req.params.id, role)
    return ok(res, updated, 'User role updated')
  } catch (err) {
    next(err)
  }
}

async function deleteUser(req, res, next) {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ success: false, message: 'Cannot delete your own account' })
    }
    await adminService.deleteUser(req.params.id)
    return ok(res, null, 'User deleted')
  } catch (err) {
    next(err)
  }
}

async function listMeetings(req, res, next) {
  try {
    const { page, limit, search, status } = req.query
    const result = await adminService.getAllMeetings({
      page: parseInt(page) || 1, limit: parseInt(limit) || 20,
      search: search || '', status: status || '',
    })
    return ok(res, result, 'Meetings list')
  } catch (err) { next(err) }
}

async function updateMeetingStatus(req, res, next) {
  try {
    const { status } = req.body
    if (!status || !['DRAFT', 'IN_PROGRESS', 'COMPLETED', 'ARCHIVED'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' })
    }
    const updated = await adminService.updateMeetingStatus(req.params.id, status)
    return ok(res, updated, 'Meeting status updated')
  } catch (err) { next(err) }
}

async function deleteMeeting(req, res, next) {
  try {
    await adminService.deleteMeeting(req.params.id)
    return ok(res, null, 'Meeting deleted')
  } catch (err) { next(err) }
}

async function listTasks(req, res, next) {
  try {
    const { page, limit, search, status, priority } = req.query
    const result = await adminService.getAllTasks({
      page: parseInt(page) || 1, limit: parseInt(limit) || 20,
      search: search || '', status: status || '', priority: priority || '',
    })
    return ok(res, result, 'Tasks list')
  } catch (err) { next(err) }
}

async function updateTaskStatus(req, res, next) {
  try {
    const { status } = req.body
    if (!status || !['PENDING', 'APPROVED', 'IN_PROGRESS', 'DONE', 'CANCELLED'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' })
    }
    const updated = await adminService.updateTaskStatus(req.params.id, status)
    return ok(res, updated, 'Task status updated')
  } catch (err) { next(err) }
}

async function deleteTask(req, res, next) {
  try {
    await adminService.deleteTask(req.params.id)
    return ok(res, null, 'Task deleted')
  } catch (err) { next(err) }
}

module.exports = {
  getStats, listUsers, getUser, updateUserRole, deleteUser,
  listMeetings, updateMeetingStatus, deleteMeeting,
  listTasks, updateTaskStatus, deleteTask,
}
