const transcriptService = require('../services/transcript.service')
const { assertMeetingOwner } = require('../utils/ownership')
const { ok, notFound, serverError } = require('../utils/response')

async function upsert(req, res) {
  try {
    const owned = await assertMeetingOwner(res, req.params.id, req.user.id)
    if (!owned) return
    const transcript = await transcriptService.upsertTranscript(req.params.id, req.body)
    return ok(res, transcript, 'Transcript saved')
  } catch (err) {
    return serverError(res, err.message)
  }
}

async function getByMeeting(req, res) {
  try {
    const owned = await assertMeetingOwner(res, req.params.id, req.user.id)
    if (!owned) return
    const transcript = await transcriptService.getTranscriptByMeeting(req.params.id)
    if (!transcript) return notFound(res, 'Transcript not found')
    return ok(res, transcript)
  } catch (err) {
    return serverError(res, err.message)
  }
}

/**
 * Process raw transcript with speaker segmentation
 * POST /api/v1/transcripts/process
 */
async function processWithSpeakers(req, res) {
  try {
    const { transcript: rawTranscript } = req.body

    if (!rawTranscript || typeof rawTranscript !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Transcript content is required'
      })
    }

    const result = transcriptService.processTranscriptWithSpeakers(rawTranscript)

    return ok(res, {
      formatted: result.formatted,
      segments: result.segments,
      speakerMapping: result.mapping,
      speakerCount: result.speakers.length
    }, 'Transcript processed with speaker segmentation')
  } catch (err) {
    return serverError(res, err.message)
  }
}

/**
 * Rename speakers in processed transcript
 * POST /api/v1/transcripts/rename-speakers
 */
async function renameSpeakers(req, res) {
  try {
    const { processedTranscript, nameMapping } = req.body

    if (!processedTranscript || !nameMapping) {
      return res.status(400).json({
        success: false,
        message: 'processedTranscript and nameMapping are required'
      })
    }

    const result = transcriptService.renameSpeakers(processedTranscript, nameMapping)

    return ok(res, {
      formatted: result.formatted,
      segments: result.segments,
      speakerMapping: result.mapping
    }, 'Speakers renamed successfully')
  } catch (err) {
    return serverError(res, err.message)
  }
}

module.exports = { upsert, getByMeeting, processWithSpeakers, renameSpeakers }
