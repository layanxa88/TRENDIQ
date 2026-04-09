const Groq = require('groq-sdk')
const fs   = require('fs')

// Lazy initialization
let groq = null
function getGroqClient() {
  if (!groq) {
    const apiKey = (process.env.GROQ_API_KEY || '').trim()
    if (!apiKey.startsWith('gsk_') || apiKey.length <= 20) {
      throw new Error('GROQ_API_KEY is missing or invalid')
    }
    groq = new Groq({ apiKey })
  }
  return groq
}

/**
 * Transcribe audio using Groq Whisper large-v3.
 * Returns full text + time-stamped segments (without speaker labels yet).
 * @param {string} audioFilePath
 * @returns {Promise<{ text: string, segments: {text,start,end}[] }>}
 */
async function transcribeAudio(audioFilePath) {
  if (!fs.existsSync(audioFilePath)) {
    throw new Error(`Audio file not found: ${audioFilePath}`)
  }

  const sizeMB = fs.statSync(audioFilePath).size / (1024 * 1024)
  if (sizeMB > 25) {
    throw new Error(`File too large (${sizeMB.toFixed(1)} MB). Max is 25 MB.`)
  }

  const transcription = await getGroqClient().audio.transcriptions.create({
    file:                    fs.createReadStream(audioFilePath),
    model:                   'whisper-large-v3',
    response_format:         'verbose_json',
    timestamp_granularities: ['segment'],
  })

  const rawSegments = (transcription.segments || []).map(seg => ({
    text:  seg.text?.trim() || '',
    start: parseFloat((seg.start || 0).toFixed(2)),
    end:   parseFloat((seg.end   || 0).toFixed(2)),
  })).filter(s => s.text.length > 0)

  if (rawSegments.length === 0 && transcription.text) {
    rawSegments.push({ text: transcription.text.trim(), start: 0, end: 0 })
  }

  return { text: transcription.text || '', segments: rawSegments }
}

module.exports = { transcribeAudio }
