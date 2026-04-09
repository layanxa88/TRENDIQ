const analyzeService = require('../services/meetingAnalyze.service')
const { ok, badRequest, serverError } = require('../utils/response')

/**
 * POST /api/v1/meetings/analyze
 *
 * Accepts either:
 *   • multipart/form-data  with field "file"  (recording upload)
 *   • application/json     with field "recordingLink"
 *
 * Optional fields: meetingTitle
 */
async function analyze(req, res) {
  try {
    const userId = req.user.id

    // ── File upload flow ──
    if (req.file) {
      const result = await analyzeService.analyzeFromFile({
        userId,
        filePath: req.file.path,
        originalName: req.file.originalname,
        meetingTitle: req.body.meetingTitle || '',
      })
      return ok(res, result, result.message)
    }

    // ── Link flow ──
    const { recordingLink, meetingTitle } = req.body || {}

    if (!recordingLink) {
      return badRequest(res, 'Please provide a recording file or a recording link.')
    }

    // Basic URL validation
    try {
      const url = new URL(recordingLink)
      if (!['http:', 'https:'].includes(url.protocol)) {
        return badRequest(res, 'Recording link must be a valid HTTP/HTTPS URL.')
      }
    } catch {
      return badRequest(res, 'Recording link must be a valid URL.')
    }

    const result = await analyzeService.analyzeFromLink({
      userId,
      recordingLink,
      meetingTitle: meetingTitle || '',
    })
    return ok(res, result, result.message)
  } catch (err) {
    console.error('Meeting analyze error:', err)
    return serverError(res, err.message)
  }
}

module.exports = { analyze }
