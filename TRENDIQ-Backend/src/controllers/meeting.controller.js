const meetingService = require('../services/meeting.service')
const { assertMeetingOwner } = require('../utils/ownership')
const { ok, created, serverError } = require('../utils/response')

async function create(req, res) {
  try {
    const userId = req.user.id
    const meeting = await meetingService.createMeeting({ userId, ...req.body })
    return created(res, meeting, 'Meeting created')
  } catch (err) {
    return serverError(res, err.message)
  }
}

async function list(req, res) {
  try {
    const userId = req.user.id
    const meetings = await meetingService.getMeetingsByUser(userId)
    return ok(res, meetings)
  } catch (err) {
    return serverError(res, err.message)
  }
}

async function getById(req, res) {
  try {
    const owned = await assertMeetingOwner(res, req.params.id, req.user.id)
    if (!owned) return
    const meeting = await meetingService.getMeetingById(req.params.id)
    return ok(res, meeting)
  } catch (err) {
    return serverError(res, err.message)
  }
}

async function update(req, res) {
  try {
    const owned = await assertMeetingOwner(res, req.params.id, req.user.id)
    if (!owned) return
    const meeting = await meetingService.updateMeeting(req.params.id, req.body)
    return ok(res, meeting, 'Meeting updated')
  } catch (err) {
    return serverError(res, err.message)
  }
}

async function remove(req, res) {
  try {
    const owned = await assertMeetingOwner(res, req.params.id, req.user.id)
    if (!owned) return
    await meetingService.deleteMeeting(req.params.id)
    return ok(res, null, 'Meeting deleted')
  } catch (err) {
    return serverError(res, err.message)
  }
}

/**
 * Get active meetings (not expired)
 * GET /api/v1/meetings/active
 */
async function listActive(req, res) {
  try {
    const userId = req.user.id
    const meetings = await meetingService.getActiveMeetings(userId)
    return ok(res, meetings)
  } catch (err) {
    return serverError(res, err.message)
  }
}

/**
 * Get expired meetings
 * GET /api/v1/meetings/expired
 */
async function listExpired(req, res) {
  try {
    const userId = req.user.id
    const meetings = await meetingService.getExpiredMeetings(userId)
    return ok(res, meetings)
  } catch (err) {
    return serverError(res, err.message)
  }
}

module.exports = { create, list, getById, update, remove, listActive, listExpired }
