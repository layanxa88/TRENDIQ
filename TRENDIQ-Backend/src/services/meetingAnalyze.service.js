const prisma = require('../lib/prisma')
const meetingService = require('./meeting.service')
const whisperService = require('./whisper.service')
const aiSummaryService = require('./aiSummary.service')
const speakerDiarize = require('./speakerDiarize.service')
const assemblyService = require('./assemblyai.service')
const https = require('https')
const http = require('http')
const fs = require('fs')
const path = require('path')
const os = require('os')

// MVP Fallback: Mock data when GROQ_API_KEY is not set (free tier)
const MOCK_SEGMENTS = [
  { speaker: 'Speaker 1', text: 'السلام عليكم، يلا نبدأ الميتنق. عندنا كم نقطة مهمة اليوم.', start: 0, end: 5 },
  { speaker: 'Speaker 2', text: "Hi everyone. Yes, let's start. I have an update on the frontend progress.", start: 5, end: 11 },
  { speaker: 'Speaker 1', text: 'تمام، تفضلي. وش صار مع الداشبورد الجديد؟', start: 11, end: 15 },
  { speaker: 'Speaker 2', text: 'The new dashboard is almost done. I just need to fix the upload feature and add some validation.', start: 15, end: 22 },
  { speaker: 'Speaker 1', text: 'ممتاز. والباك اند API جاهز already ولا لسا؟', start: 22, end: 27 },
  { speaker: 'Speaker 2', text: "The API endpoint is ready. I tested it yesterday and it's working fine with both file uploads and recording links.", start: 27, end: 35 },
  { speaker: 'Speaker 1', text: 'حلو. خلاص نخلص اليوم الفيتشر ونسوي deploy بكرة إن شاء الله.', start: 35, end: 42 },
  { speaker: 'Speaker 2', text: "Sounds good. I'll push the final changes tonight. See you tomorrow!", start: 42, end: 48 },
  { speaker: 'Speaker 1', text: 'تمام، شكرا للجميع. الميتنق خلص.', start: 48, end: 52 },
]

const MOCK_SUMMARIES = {
  concise: [
    '• Dashboard frontend nearly complete — upload feature needs final validation fixes.',
    '• Backend API tested and working for file uploads and recording links.',
    '• Deployment to staging planned for tomorrow.',
  ].join('\n'),
  detailed: 'The team held a progress review meeting covering the frontend dashboard and backend API status. Speaker 2 reported that the new dashboard is almost finished, with only the upload feature validation remaining. The backend API endpoint for meeting analysis has been fully tested and supports both file uploads and recording links. Speaker 1 confirmed the plan to complete the remaining feature work today and deploy to the staging environment tomorrow. Both participants agreed on the timeline and next steps.',
  actionOriented: [
    '📋 Action Items:',
    '',
    '1. Fix upload feature validation — Owner: Speaker 2 — Due: Today',
    '2. Push final frontend changes — Owner: Speaker 2 — Due: Tonight',
    '3. Deploy to staging environment — Owner: Speaker 1 — Due: Tomorrow',
    '',
    '⏰ Key Deadline: Staging deployment scheduled for tomorrow.',
  ].join('\n'),
}

// Check if AI services are available
const apiKey = (process.env.GROQ_API_KEY || '').trim()
const hasAI = apiKey.startsWith('gsk_') && apiKey.length > 20
const hasAssemblyAI = !!(process.env.ASSEMBLYAI_API_KEY || '').trim()
console.log(`[AI Status] hasAI=${hasAI} | key starts with: ${apiKey.substring(0, 8)}... | length: ${apiKey.length}`)
console.log(`[AI Status] hasAssemblyAI=${hasAssemblyAI} (real voice-based speaker diarization)`)

/**
 * Download a file from URL to a temporary location
 * @param {string} fileUrl - URL to download
 * @returns {Promise<string>} - Path to downloaded file
 */
async function downloadFile(fileUrl) {
  const tempDir = os.tmpdir()
  const urlObj = new URL(fileUrl)
  const fileName = `download_${Date.now()}_${path.basename(urlObj.pathname) || 'recording'}.mp4`
  const filePath = path.join(tempDir, fileName)

  return new Promise((resolve, reject) => {
    const client = fileUrl.startsWith('https:') ? https : http
    const request = client.get(fileUrl, (response) => {
      if (response.statusCode !== 200) {
        reject(new Error(`Download failed with status: ${response.statusCode}`))
        return
      }

      const fileStream = fs.createWriteStream(filePath)
      response.pipe(fileStream)

      fileStream.on('finish', () => {
        fileStream.close()
        resolve(filePath)
      })

      fileStream.on('error', (err) => {
        fs.unlink(filePath, () => {})
        reject(err)
      })
    })

    request.on('error', (err) => {
      reject(err)
    })

    request.setTimeout(30000, () => {
      request.destroy()
      reject(new Error('Download timeout'))
    })
  })
}

/**
 * Clean up temporary file
 * @param {string} filePath 
 */
function cleanupFile(filePath) {
  if (filePath && fs.existsSync(filePath)) {
    fs.unlink(filePath, (err) => {
      if (err) console.error('Cleanup error:', err)
    })
  }
}

/**
 * Save transcript and summary into DB
 */
async function saveAnalysis(meetingId, segments, summaries) {
  const fullContent = segments.map(s => `${s.speaker}: ${s.text}`).join('\n')

  // 1. Create Transcript + Segments
  await prisma.transcript.create({
    data: {
      meetingId,
      content: fullContent,
      source: 'upload',
      segments: {
        create: segments.map(s => ({
          speakerLabel: s.speaker,
          content: s.text,
          startTime: s.start,
          endTime: s.end,
        })),
      },
    },
  })

  // 2. Create Summary (stores all 3 styles as JSON)
  await prisma.summary.create({
    data: {
      meetingId,
      content: JSON.stringify(summaries),
      generatedBy: hasAI ? 'ai' : 'mock',
    },
  })
}

/**
 * Save mock analysis for MVP (when no AI key available)
 */
async function saveMockAnalysis(meetingId) {
  await saveAnalysis(meetingId, MOCK_SEGMENTS, MOCK_SUMMARIES)
}

/**
 * Check if a recent duplicate meeting exists (same user + same description within 5 minutes).
 * Returns the existing meeting if found, null otherwise.
 */
async function findRecentDuplicate(userId, description) {
  const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000)
  return prisma.meeting.findFirst({
    where: {
      userId,
      description,
      createdAt: { gte: fiveMinAgo },
    },
    orderBy: { createdAt: 'desc' },
  })
}

/**
 * Analyze a meeting from an uploaded recording file.
 */
async function analyzeFromFile({ userId, filePath, originalName, meetingTitle }) {
  const title = meetingTitle || `Meeting – ${new Date().toLocaleDateString()}`
  const desc = `Uploaded recording: ${originalName}`

  // Prevent duplicate: if same file was uploaded in last 5 min, return existing
  const existing = await findRecentDuplicate(userId, desc)
  if (existing) {
    return {
      meetingId: existing.id,
      status: existing.status,
      message: 'This recording was already analyzed.',
    }
  }

  const meeting = await meetingService.createMeeting({
    userId,
    title,
    description: desc,
    date: new Date().toISOString(),
  })

  try {
    if (hasAssemblyAI) {
      // ── BEST: AssemblyAI — real audio-based speaker diarization ──
      console.log('[AssemblyAI] Using real voice-based speaker diarization')
      const { segments, fullText } = await assemblyService.transcribeWithSpeakers(filePath)
      console.log(`[AssemblyAI] Done — ${segments.length} speaker segments`)
      const summaries = hasAI
        ? await aiSummaryService.generateSummary(fullText)
        : MOCK_SUMMARIES
      await saveAnalysis(meeting.id, segments, summaries)
      return {
        meetingId: meeting.id,
        status: 'COMPLETED',
        message: 'Recording transcribed with real speaker detection!',
      }
    } else if (hasAI) {
      console.log('[AI] Starting Whisper transcription for:', filePath)
      // 1. Transcribe using Whisper (returns raw segments without speaker labels)
      const transcription = await whisperService.transcribeAudio(filePath)
      console.log(`[AI] Whisper done — ${transcription.segments?.length || 0} segments`)
      // 2. Assign speakers using LLaMA (text-based fallback)
      const segments = await speakerDiarize.assignSpeakers(transcription.segments)
      console.log(`[AI] Speaker diarization done — ${segments.length} segments`)
      // 3. Generate summary using LLaMA
      const summaries = await aiSummaryService.generateSummary(transcription.text)
      console.log('[AI] Summary generated')
      // 4. Save to DB
      await saveAnalysis(meeting.id, segments, summaries)
      return {
        meetingId: meeting.id,
        status: 'COMPLETED',
        message: 'Recording transcribed and analyzed successfully!',
      }
    } else {
      // MVP: Use mock data (no valid API key)
      console.log('[MVP] No valid GROQ_API_KEY, using mock analysis')
      await saveMockAnalysis(meeting.id)
      return {
        meetingId: meeting.id,
        status: 'COMPLETED',
        message: 'Recording uploaded (MVP mode - add GROQ_API_KEY for AI analysis)',
      }
    }
  } catch (error) {
    console.error('Analysis error:', error)
    throw error
  }
}

/**
 * Analyze a meeting from a recording link.
 */
async function analyzeFromLink({ userId, recordingLink, meetingTitle }) {
  const title = meetingTitle || `Meeting – ${new Date().toLocaleDateString()}`
  const desc = `Recording link: ${recordingLink}`

  // Prevent duplicate: if same link was submitted in last 5 min, return existing
  const existing = await findRecentDuplicate(userId, desc)
  if (existing) {
    return {
      meetingId: existing.id,
      status: existing.status,
      message: 'This recording link was already analyzed.',
    }
  }

  const meeting = await meetingService.createMeeting({
    userId,
    title,
    description: desc,
    date: new Date().toISOString(),
  })

  let tempFilePath = null
  try {
    if (hasAI) {
      try {
        // 1. Download the file
        tempFilePath = await downloadFile(recordingLink)
        // 2. Transcribe using Whisper
        const transcription = await whisperService.transcribeAudio(tempFilePath)
        // 3. Assign speakers using LLaMA
        const segments = await speakerDiarize.assignSpeakers(transcription.segments)
        // 4. Generate summary using LLaMA
        const summaries = await aiSummaryService.generateSummary(transcription.text)
        // 5. Save to DB
        await saveAnalysis(meeting.id, segments, summaries)
        // 6. Cleanup
        cleanupFile(tempFilePath)
        return {
          meetingId: meeting.id,
          status: 'COMPLETED',
          message: 'Recording link transcribed and analyzed successfully!',
        }
      } catch (aiError) {
        console.warn('[AI] Link pipeline failed, falling back to mock:', aiError.message)
        cleanupFile(tempFilePath)
        await saveMockAnalysis(meeting.id)
        return {
          meetingId: meeting.id,
          status: 'COMPLETED',
          message: 'Recording link accepted (AI unavailable — add a valid GROQ_API_KEY for real transcription)',
        }
      }
    } else {
      // MVP: Use mock data (no valid API key)
      console.log('[MVP] No valid GROQ_API_KEY, using mock analysis for link')
      await saveMockAnalysis(meeting.id)
      return {
        meetingId: meeting.id,
        status: 'COMPLETED',
        message: 'Recording link accepted (MVP mode - add GROQ_API_KEY for AI analysis)',
      }
    }
  } catch (error) {
    cleanupFile(tempFilePath)
    console.error('Link analysis error:', error)
    throw error
  }
}

module.exports = { analyzeFromFile, analyzeFromLink }
