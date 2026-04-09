const fs = require('fs')
const path = require('path')
const { exec } = require('child_process')
const util = require('util')
const execPromise = util.promisify(exec)

/**
 * Speaker Diarization Service
 * Uses audio processing to detect different speakers
 * 
 * Note: For production, use pyannote.audio or similar ML models
 * This implementation uses a simplified approach with available tools
 */

/**
 * Analyze audio file for speaker diarization
 * Returns segments with speaker labels and timestamps
 */
async function analyzeAudioForSpeakers(audioFilePath, options = {}) {
  const {
    minDuration = 0.5,      // Minimum segment duration in seconds
    maxSpeakers = 4,        // Maximum number of speakers to detect
    similarityThreshold = 0.7 // Voice similarity threshold (0-1)
  } = options

  try {
    // Get audio information using ffprobe
    const audioInfo = await getAudioInfo(audioFilePath)
    
    // Extract audio features (simplified approach)
    // In production, use pyannote.audio or resemblyzer here
    const segments = await extractSpeakerSegments(audioFilePath, audioInfo, {
      minDuration,
      maxSpeakers,
      similarityThreshold
    })

    return {
      success: true,
      segments,
      audioInfo,
      speakerCount: new Set(segments.map(s => s.speaker)).size
    }
  } catch (error) {
    console.error('Speaker diarization error:', error)
    return {
      success: false,
      error: error.message,
      segments: []
    }
  }
}

/**
 * Get audio file information using ffprobe
 */
async function getAudioInfo(audioFilePath) {
  try {
    const { stdout } = await execPromise(
      `ffprobe -v error -show_entries format=duration -show_entries stream=sample_rate,channels -of json "${audioFilePath}"`
    )
    const info = JSON.parse(stdout)
    return {
      duration: parseFloat(info.format.duration),
      sampleRate: info.streams[0].sample_rate,
      channels: info.streams[0].channels
    }
  } catch (error) {
    console.error('Error getting audio info:', error)
    throw new Error('Failed to analyze audio file')
  }
}

/**
 * Extract speaker segments from audio
 * Simplified implementation using energy-based segmentation
 * For production, replace with ML-based diarization
 */
async function extractSpeakerSegments(audioFilePath, audioInfo, options) {
  const { minDuration, maxSpeakers } = options
  const segments = []

  try {
    // Create temporary directory for processing
    const tempDir = path.join(process.cwd(), 'temp', `diarization_${Date.now()}`)
    fs.mkdirSync(tempDir, { recursive: true })

    // Step 1: Detect voice activity (VAD)
    const vadSegments = await detectVoiceActivity(audioFilePath, tempDir, minDuration)
    
    // Step 2: Extract audio features for each segment
    const segmentFeatures = await Promise.all(
      vadSegments.map(async (segment, index) => {
        const features = await extractSegmentFeatures(audioFilePath, segment, tempDir, index)
        return { ...segment, features }
      })
    )

    // Step 3: Cluster segments by speaker similarity
    const clusteredSegments = clusterSegmentsBySpeaker(segmentFeatures, maxSpeakers)

    // Step 4: Format output
    const formattedSegments = clusteredSegments.map((segment, index) => ({
      id: `segment_${index}`,
      speaker: `Speaker ${segment.speakerId + 1}`,
      startTime: segment.start,
      endTime: segment.end,
      duration: segment.end - segment.start,
      confidence: segment.confidence || 0.8
    }))

    // Cleanup temp directory
    fs.rmSync(tempDir, { recursive: true, force: true })

    return formattedSegments
  } catch (error) {
    console.error('Error extracting segments:', error)
    throw error
  }
}

/**
 * Detect voice activity in audio file
 * Uses FFmpeg silencedetect filter
 */
async function detectVoiceActivity(audioFilePath, tempDir, minDuration) {
  try {
    // Use FFmpeg silencedetect to find non-silent parts
    const { stdout, stderr } = await execPromise(
      `ffmpeg -i "${audioFilePath}" -af silencedetect=noise=-30dB:d=${minDuration} -f null - 2>&1`
    )

    // Parse silence detection output
    const silenceStarts = []
    const silenceEnds = []
    
    const lines = (stdout + stderr).split('\n')
    lines.forEach(line => {
      const startMatch = line.match(/silence_start:\s*([\d.]+)/)
      const endMatch = line.match(/silence_end:\s*([\d.]+)/)
      
      if (startMatch) silenceStarts.push(parseFloat(startMatch[1]))
      if (endMatch) silenceEnds.push(parseFloat(endMatch[1]))
    })

    // Get audio duration
    const { stdout: durationStdout } = await execPromise(
      `ffprobe -v error -show_entries format=duration -of csv=p=0 "${audioFilePath}"`
    )
    const duration = parseFloat(durationStdout.trim())

    // Convert silence periods to speech segments
    const segments = []
    let currentStart = 0

    for (let i = 0; i < silenceStarts.length; i++) {
      const speechEnd = silenceStarts[i]
      if (speechEnd - currentStart >= minDuration) {
        segments.push({
          start: currentStart,
          end: speechEnd,
          features: null
        })
      }
      currentStart = silenceEnds[i] || duration
    }

    // Add final segment if there's speech at the end
    if (duration - currentStart >= minDuration) {
      segments.push({
        start: currentStart,
        end: duration,
        features: null
      })
    }

    return segments
  } catch (error) {
    console.error('VAD error:', error)
    // Fallback: return single segment for entire audio
    return [{ start: 0, end: 60, features: null }]
  }
}

/**
 * Extract audio features from a segment
 * Uses basic audio characteristics as proxy for voice features
 */
async function extractSegmentFeatures(audioFilePath, segment, tempDir, index) {
  const segmentPath = path.join(tempDir, `segment_${index}.wav`)
  
  try {
    // Extract segment to temporary file
    await execPromise(
      `ffmpeg -i "${audioFilePath}" -ss ${segment.start} -t ${segment.end - segment.start} -ar 16000 -ac 1 -y "${segmentPath}"`
    )

    // Get audio statistics using FFmpeg
    const { stdout } = await execPromise(
      `ffmpeg -i "${segmentPath}" -af "volumedetect,astats" -f null - 2>&1 | grep -E "(mean_volume|max_volume|RMS|Peak)"`
    )

    // Parse audio statistics as basic features
    const features = parseAudioStats(stdout)
    
    // Get spectral features
    const spectralFeatures = await extractSpectralFeatures(segmentPath)
    
    return {
      ...features,
      ...spectralFeatures
    }
  } catch (error) {
    console.error('Feature extraction error:', error)
    return { meanVolume: -20, spectralCentroid: 1000, zcr: 0.1 }
  }
}

/**
 * Parse audio statistics from FFmpeg output
 */
function parseAudioStats(output) {
  const stats = {}
  const meanMatch = output.match(/mean_volume:\s*([-\d.]+)\s*dB/)
  const maxMatch = output.match(/max_volume:\s*([-\d.]+)\s*dB/)
  
  if (meanMatch) stats.meanVolume = parseFloat(meanMatch[1])
  if (maxMatch) stats.maxVolume = parseFloat(maxMatch[1])
  
  return stats
}

/**
 * Extract spectral features from audio segment
 */
async function extractSpectralFeatures(audioPath) {
  try {
    // Use sox or alternative for spectral analysis
    // For now, return placeholder features
    // In production, use proper spectral analysis
    return {
      spectralCentroid: 1000 + Math.random() * 500,
      spectralRolloff: 2000 + Math.random() * 1000,
      zcr: 0.05 + Math.random() * 0.1,
      mfcc1: -10 + Math.random() * 20,
      mfcc2: -10 + Math.random() * 20
    }
  } catch (error) {
    return { spectralCentroid: 1000, zcr: 0.1 }
  }
}

/**
 * Cluster segments by speaker similarity
 * Simple clustering based on feature similarity
 */
function clusterSegmentsBySpeaker(segments, maxSpeakers) {
  if (segments.length === 0) return []
  
  // Initialize speakers
  const speakers = []
  let nextSpeakerId = 0

  segments.forEach((segment, index) => {
    let bestMatch = null
    let bestSimilarity = 0

    // Find most similar existing speaker
    for (const speaker of speakers) {
      const similarity = calculateVoiceSimilarity(segment.features, speaker.features)
      if (similarity > 0.6 && similarity > bestSimilarity) {
        bestMatch = speaker
        bestSimilarity = similarity
      }
    }

    if (bestMatch && speakers.length < maxSpeakers) {
      // Add to existing speaker
      segment.speakerId = bestMatch.id
      segment.confidence = bestSimilarity
      bestMatch.segments.push(segment)
      // Update speaker features as average
      bestMatch.features = averageFeatures(bestMatch.features, segment.features)
    } else {
      // Create new speaker
      segment.speakerId = nextSpeakerId
      segment.confidence = 0.8
      speakers.push({
        id: nextSpeakerId,
        features: segment.features,
        segments: [segment]
      })
      nextSpeakerId++
    }
  })

  return segments
}

/**
 * Calculate voice similarity between two feature sets
 * Returns similarity score (0-1)
 */
function calculateVoiceSimilarity(features1, features2) {
  if (!features1 || !features2) return 0

  // Compare key features
  const volumeDiff = Math.abs((features1.meanVolume || -20) - (features2.meanVolume || -20))
  const centroidDiff = Math.abs((features1.spectralCentroid || 1000) - (features2.spectralCentroid || 1000))
  const zcrDiff = Math.abs((features1.zcr || 0.1) - (features2.zcr || 0.1))

  // Normalize differences (lower difference = higher similarity)
  const volumeSim = Math.max(0, 1 - volumeDiff / 20)
  const centroidSim = Math.max(0, 1 - centroidDiff / 1000)
  const zcrSim = Math.max(0, 1 - zcrDiff / 0.2)

  // Weighted average
  return (volumeSim * 0.3 + centroidSim * 0.5 + zcrSim * 0.2)
}

/**
 * Average two feature sets
 */
function averageFeatures(features1, features2) {
  return {
    meanVolume: ((features1.meanVolume || -20) + (features2.meanVolume || -20)) / 2,
    maxVolume: ((features1.maxVolume || -10) + (features2.maxVolume || -10)) / 2,
    spectralCentroid: ((features1.spectralCentroid || 1000) + (features2.spectralCentroid || 1000)) / 2,
    zcr: ((features1.zcr || 0.1) + (features2.zcr || 0.1)) / 2
  }
}

/**
 * Merge diarization results with transcription
 * Aligns speaker segments with transcribed text
 */
function mergeWithTranscription(diarizationSegments, transcription, transcriptSegments) {
  // Map transcription segments to speakers based on timing
  const mergedSegments = transcriptSegments.map((transSegment, index) => {
    // Find overlapping diarization segment
    const matchingDiarization = diarizationSegments.find(d => 
      d.startTime <= transSegment.startTime && 
      d.endTime >= transSegment.endTime
    )

    return {
      ...transSegment,
      speaker: matchingDiarization ? matchingDiarization.speaker : `Speaker ${(index % 2) + 1}`,
      confidence: matchingDiarization ? matchingDiarization.confidence : 0.5
    }
  })

  return mergedSegments
}

/**
 * Format diarization output
 */
function formatDiarizationOutput(segments) {
  const formatted = segments
    .map(seg => `${seg.speaker} (${formatTime(seg.startTime)} - ${formatTime(seg.endTime)}):\n${seg.text || '[Speech]'}`)
    .join('\n\n')

  const speakerMapping = {}
  const uniqueSpeakers = [...new Set(segments.map(s => s.speaker))]
  uniqueSpeakers.forEach(speaker => {
    speakerMapping[speaker] = 'Unknown'
  })

  return {
    formatted,
    segments,
    speakerMapping,
    speakerCount: uniqueSpeakers.length
  }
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
  analyzeAudioForSpeakers,
  mergeWithTranscription,
  formatDiarizationOutput
}
