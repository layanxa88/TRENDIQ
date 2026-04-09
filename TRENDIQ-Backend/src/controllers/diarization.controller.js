const diarizationService = require('../services/diarization.service')
const { ok, serverError, badRequest } = require('../utils/response')
const path = require('path')
const fs = require('fs')

/**
 * Analyze audio file for speaker diarization
 * POST /api/v1/diarization/analyze
 */
async function analyzeAudio(req, res) {
  try {
    if (!req.file) {
      return badRequest(res, 'Audio file is required')
    }

    const audioPath = req.file.path
    const options = {
      minDuration: parseFloat(req.body.minDuration) || 0.5,
      maxSpeakers: parseInt(req.body.maxSpeakers) || 4,
      similarityThreshold: parseFloat(req.body.similarityThreshold) || 0.7
    }

    const result = await diarizationService.analyzeAudioForSpeakers(audioPath, options)

    // Cleanup uploaded file
    try {
      fs.unlinkSync(audioPath)
    } catch { /* ignore cleanup errors */ }

    if (!result.success) {
      return serverError(res, result.error || 'Failed to analyze audio')
    }

    return ok(res, {
      segments: result.segments,
      audioInfo: result.audioInfo,
      speakerCount: result.speakerCount,
      formatted: formatDiarizationSegments(result.segments)
    }, 'Audio analyzed successfully')
  } catch (err) {
    console.error('Diarization controller error:', err)
    return serverError(res, err.message)
  }
}

/**
 * Analyze audio and merge with existing transcription
 * POST /api/v1/diarization/analyze-with-transcript
 */
async function analyzeWithTranscript(req, res) {
  try {
    if (!req.file) {
      return badRequest(res, 'Audio file is required')
    }
    
    const { transcript, transcriptSegments } = req.body
    
    if (!transcript) {
      return badRequest(res, 'Transcript is required')
    }

    const audioPath = req.file.path
    
    // Analyze audio for speakers
    const diarizationResult = await diarizationService.analyzeAudioForSpeakers(audioPath, {
      minDuration: 0.5,
      maxSpeakers: 4
    })

    // Cleanup uploaded file
    try {
      fs.unlinkSync(audioPath)
    } catch { /* ignore cleanup errors */ }

    if (!diarizationResult.success) {
      return serverError(res, diarizationResult.error)
    }

    // Merge with transcription
    const parsedSegments = transcriptSegments ? JSON.parse(transcriptSegments) : []
    const mergedSegments = diarizationService.mergeWithTranscription(
      diarizationResult.segments,
      transcript,
      parsedSegments
    )

    const formatted = diarizationService.formatDiarizationOutput(mergedSegments)

    return ok(res, {
      ...formatted,
      diarizationSegments: diarizationResult.segments,
      audioInfo: diarizationResult.audioInfo
    }, 'Audio analyzed and merged with transcript')
  } catch (err) {
    console.error('Diarization with transcript error:', err)
    return serverError(res, err.message)
  }
}

/**
 * Format diarization segments for display
 */
function formatDiarizationSegments(segments) {
  return segments.map(seg => {
    const start = formatTime(seg.startTime)
    const end = formatTime(seg.endTime)
    return `${seg.speaker} (${start} - ${end})`
  }).join('\n')
}

/**
 * Format seconds to MM:SS
 */
function formatTime(seconds) {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

module.exports = {
  analyzeAudio,
  analyzeWithTranscript
}
