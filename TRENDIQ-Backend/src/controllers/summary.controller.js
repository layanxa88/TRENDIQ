const summaryService = require('../services/summary.service')
const { assertMeetingOwner } = require('../utils/ownership')
const { ok, notFound, serverError } = require('../utils/response')

async function upsert(req, res) {
  try {
    const owned = await assertMeetingOwner(res, req.params.id, req.user.id)
    if (!owned) return
    const summary = await summaryService.upsertSummary(req.params.id, req.body)
    return ok(res, summary, 'Summary saved')
  } catch (err) {
    return serverError(res, err.message)
  }
}

async function getByMeeting(req, res) {
  try {
    const owned = await assertMeetingOwner(res, req.params.id, req.user.id)
    if (!owned) return
    const summary = await summaryService.getSummaryByMeeting(req.params.id)
    if (!summary) return notFound(res, 'Summary not found')
    return ok(res, summary)
  } catch (err) {
    return serverError(res, err.message)
  }
}

module.exports = { upsert, getByMeeting }
