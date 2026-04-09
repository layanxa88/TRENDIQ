const prisma = require('../lib/prisma')

async function upsertTranscript(meetingId, { content, source }) {
  // Save/update transcript
  const transcript = await prisma.transcript.upsert({
    where:  { meetingId },
    update: { content, source },
    create: { meetingId, content, source },
  })

  // Auto-process speaker diarization from text
  const processed = processTranscriptWithSpeakers(content)

  // Replace segments
  await prisma.transcriptSegment.deleteMany({ where: { transcriptId: transcript.id } })

  if (processed.segments.length > 0) {
    const avgDuration = 5
    await prisma.transcriptSegment.createMany({
      data: processed.segments.map((seg, idx) => ({
        transcriptId: transcript.id,
        speakerLabel:  seg.speaker,
        content:       seg.content,
        startTime:     idx * avgDuration,
        endTime:       (idx + 1) * avgDuration,
      })),
    })
  }

  return transcript
}

async function getTranscriptByMeeting(meetingId) {
  return prisma.transcript.findUnique({
    where: { meetingId },
    include: {
      segments: {
        orderBy: { startTime: 'asc' },
        include: { participant: { include: { user: { select: { name: true } } } } },
      },
    },
  })
}

/**
 * Check if text contains Arabic characters
 */
function containsArabic(text) {
  return /[\u0600-\u06FF]/.test(text)
}

/**
 * Check if text contains English characters
 */
function containsEnglish(text) {
  return /[a-zA-Z]/.test(text)
}

/**
 * Detect if a segment indicates a speaker change
 * Uses multiple heuristics: response words, pauses, context switches
 */
function isSpeakerChange(segment, previousSegment, isPause) {
  const trimmed = segment.trim()
  const lower = trimmed.toLowerCase()
  
  // Response indicators - strong signals of new speaker
  const responseStarters = [
    /^yes[\s,!.]/i,
    /^no[\s,!.]/i,
    /^yeah[\s,!.]/i,
    /^nah[\s,!.]/i,
    /^ok[\s,!.]?/i,
    /^okay[\s,!.]?/i,
    /^sure[\s,!.]/i,
    /^right[\s,!.]/i,
    /^exactly[\s,!.]/i,
    /^correct[\s,!.]/i,
    /^agreed[\s,!.]/i,
    /^true[\s,!.]/i,
    /^false[\s,!.]/i,
    /^wait[\s,!.]/i,
    /^hold on[\s,!.]?/i,
    /^well[\s,!.]/i,
    /^actually[\s,!.]/i,
    /^but[\s,!.]/i,
    /^however[\s,!.]/i,
    /^although[\s,!.]/i,
    /^though[\s,!.]/i,
    /^on the other hand[\s,!.]?/i,
    /^i think/i,
    /^i believe/i,
    /^i agree/i,
    /^i disagree/i,
    /^i see/i,
    /^i understand/i,
    /^i dont think/i,
    /^i don't think/i,
    /^in my opinion/i,
    /^from my perspective/i,
    /^as i see it/i,
    /^personally/i,
    /^frankly/i,
    /^honestly/i,
    /^basically/i,
    /^essentially/i,
    /^technically/i,
    /^practically/i,
    /^theoretically/i,
    /^ماشي/i,
    /^تمام/i,
    /^طيب/i,
    /^حلو/i,
    /^شكرا/i,
    /^آه/i,
    /^أه/i,
    /^اه/i,
    /^ايوه/i,
    /^ايه/i,
    /^لا/i,
    /^نعم/i,
    /^تم/i,
    /^اوكي/i,
    /^كويس/i,
    /^ممتاز/i,
    /^بالضبط/i,
    /^صح/i,
    /^غلط/i,
    /^فهمت/i,
    /^مفهمتش/i,
  ]
  
  // Question starters - usually new speaker
  const questionStarters = [
    /^(what|where|when|why|how|who|which|whose|whom)\s/i,
    /^(do|does|did|is|are|was|were|can|could|would|should|will|shall|have|has|had|am)\s/i,
    /^(can you|could you|would you|will you)\s/i,
    /^(what about|how about)\s/i,
    /^(any|anyone|someone|somebody|anybody)\s/i,
    /^(ايش|وش|وين|كم|كيف|ليش|ليه|من|ايه|هل)\s/i,
    /^(ممكن|عندك|عندكم|تقدر|تقدري)\s/i,
  ]
  
  // Check if it's a response
  const isResponse = responseStarters.some(pattern => pattern.test(trimmed))
  const isQuestion = questionStarters.some(pattern => pattern.test(trimmed))
  
  // Context switch indicators
  const contextSwitchers = [
    /^by the way/i,
    /^speaking of/i,
    /^regarding/i,
    /^about/i,
    /^concerning/i,
    /^moving on/i,
    /^next/i,
    /^also/i,
    /^additionally/i,
    /^furthermore/i,
    /^moreover/i,
    /^besides/i,
    /^alternatively/i,
    /^instead/i,
    /^otherwise/i,
    /^meanwhile/i,
    /^at the same time/i,
    /^in addition/i,
    /^as for/i,
    /^regarding that/i,
    /^عل فكرة/i,
    /^بخصوص/i,
    /^بالنسبة/i,
    /^كمان/i,
    /^اضافة/i,
    /^بدل/i,
    /^غير/i,
    /^لكن/i,
    /^بس/i,
  ]
  
  const isContextSwitch = contextSwitchers.some(pattern => pattern.test(lower))
  
  // Pause detection (if there's a significant pause, likely new speaker)
  const hasPause = isPause || /\n{2,}/.test(segment)
  
  // If it's a short response (1-3 words), likely a new speaker
  const wordCount = trimmed.split(/\s+/).length
  const isShortResponse = wordCount <= 3 && (isResponse || isQuestion)
  
  // Language switch might indicate new speaker (but not always)
  let languageSwitch = false
  if (previousSegment) {
    const prevArabic = containsArabic(previousSegment)
    const currArabic = containsArabic(trimmed)
    const prevEnglish = containsEnglish(previousSegment)
    const currEnglish = containsEnglish(trimmed)
    
    // If language switched significantly, might be new speaker
    if ((prevArabic && !currArabic && currEnglish) || (prevEnglish && !currEnglish && currArabic)) {
      languageSwitch = true
    }
  }
  
  // Combine signals
  return isShortResponse || (isResponse && hasPause) || (isQuestion && hasPause) || 
         (isContextSwitch && wordCount < 5) || (languageSwitch && isResponse)
}

/**
 * Process raw transcript with speaker segmentation
 * Detects speaker changes and formats output with speaker labels
 * Preserves original language (Arabic/English) without transliteration
 */
function processTranscriptWithSpeakers(rawTranscript) {
  if (!rawTranscript || typeof rawTranscript !== 'string') {
    return {
      formatted: '',
      segments: [],
      speakers: [],
      mapping: {}
    }
  }

  // Clean the transcript but preserve original language
  // Remove excessive whitespace but keep structure
  const cleaned = rawTranscript
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

  // Split into potential segments (sentences and natural breaks)
  // Use multiple delimiters to catch different speech patterns
  const rawSegments = cleaned
    .split(/(?<=[.!?؟]\s+)|(?=\n)|(?<=\n)|(?<=[.!?؟]\n)|(?<=\s{2,})/)
    .map(s => s.trim())
    .filter(s => s.length > 0)

  // Merge very short segments with previous ones
  const segments = []
  for (let i = 0; i < rawSegments.length; i++) {
    const seg = rawSegments[i]
    if (seg.length < 10 && segments.length > 0 && !/[.!?؟]$/.test(segments[segments.length - 1])) {
      segments[segments.length - 1] += ' ' + seg
    } else {
      segments.push(seg)
    }
  }

  // Group segments by speaker
  const speakerSegments = []
  let currentSpeaker = 1
  let currentContent = []

  for (let i = 0; i < segments.length; i++) {
    const segment = segments[i]
    const previousSegment = i > 0 ? segments[i - 1] : null
    const isPause = i > 0 && segments[i - 1].endsWith('\n')
    
    const shouldChangeSpeaker = isSpeakerChange(segment, previousSegment, isPause)

    if (shouldChangeSpeaker && currentContent.length > 0) {
      speakerSegments.push({
        speaker: `Speaker ${currentSpeaker}`,
        content: currentContent.join(' ').trim(),
        language: containsArabic(currentContent.join(' ')) ? 'ar' : 'en'
      })
      currentSpeaker++
      currentContent = [segment]
    } else {
      currentContent.push(segment)
    }
  }

  // Push remaining content
  if (currentContent.length > 0) {
    const content = currentContent.join(' ').trim()
    speakerSegments.push({
      speaker: `Speaker ${currentSpeaker}`,
      content: content,
      language: containsArabic(content) ? 'ar' : 'en'
    })
  }

  // Format output with proper line breaks
  const formatted = speakerSegments
    .map(seg => {
      const lines = seg.content
        .split(/\n/)
        .map(l => l.trim())
        .filter(l => l.length > 0)
      return `${seg.speaker}:\n${lines.join('\n')}`
    })
    .join('\n\n')

  // Create speaker mapping
  const uniqueSpeakers = [...new Set(speakerSegments.map(s => s.speaker))]
  const mapping = {}
  uniqueSpeakers.forEach(speaker => {
    mapping[speaker] = 'Unknown'
  })

  return {
    formatted,
    segments: speakerSegments,
    speakers: uniqueSpeakers,
    mapping
  }
}

/**
 * Rename speakers in processed transcript
 */
function renameSpeakers(processedTranscript, nameMapping) {
  let { formatted, segments, mapping } = processedTranscript

  // Update mapping with new names
  const updatedMapping = { ...mapping }
  for (const [speaker, name] of Object.entries(nameMapping)) {
    if (updatedMapping[speaker] !== undefined) {
      updatedMapping[speaker] = name
    }
  }

  // Replace speaker labels in formatted output
  let updatedFormatted = formatted
  for (const [speaker, name] of Object.entries(nameMapping)) {
    const regex = new RegExp(`^${speaker}:`, 'gm')
    updatedFormatted = updatedFormatted.replace(regex, `${name}:`)
  }

  // Update segments
  const updatedSegments = segments.map(seg => ({
    ...seg,
    speaker: nameMapping[seg.speaker] || seg.speaker
  }))

  return {
    formatted: updatedFormatted,
    segments: updatedSegments,
    speakers: Object.values(updatedMapping),
    mapping: updatedMapping
  }
}

module.exports = {
  upsertTranscript,
  getTranscriptByMeeting,
  processTranscriptWithSpeakers,
  renameSpeakers
}
