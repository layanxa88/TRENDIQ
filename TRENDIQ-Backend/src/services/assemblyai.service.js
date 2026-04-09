const { AssemblyAI } = require('assemblyai')
const Groq = require('groq-sdk')
const fs = require('fs')

let client = null
function getClient() {
  if (!client) {
    const apiKey = (process.env.ASSEMBLYAI_API_KEY || '').trim()
    if (!apiKey) throw new Error('ASSEMBLYAI_API_KEY is missing')
    client = new AssemblyAI({ apiKey })
  }
  return client
}

let groq = null
function getGroq() {
  if (!groq) {
    const apiKey = (process.env.GROQ_API_KEY || '').trim()
    if (apiKey) groq = new Groq({ apiKey })
  }
  return groq
}

/**
 * Fix Arabic-transliterated English words back to English using LLaMA.
 * e.g. "تاسك" → "task", "ميتنق" → "meeting"
 */
async function fixTransliteratedWords(segments) {
  const g = getGroq()
  if (!g) return segments

  const texts = segments.map(s => s.text)
  const combined = texts.map((t, i) => `[${i}] ${t}`).join('\n')

  const prompt = `The following transcript contains Arabic text mixed with English words that were accidentally written in Arabic script (transliterated).

Your task: for each line, rewrite it so that:
- Any English word written in Arabic letters → convert back to English (e.g. تاسك→task, ميتنق→meeting, داشبورد→dashboard, فيتشر→feature, ريكورد→record, ديبلوي→deploy, ابديت→update, بريزنتيشن→presentation)
- All actual Arabic words → keep as Arabic
- Keep the same meaning and structure

Lines:
${combined}

Respond with ONLY the corrected lines in the same format [0] ... [1] ... etc. No explanation.`

  try {
    const completion = await g.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.1,
      max_tokens: 2048,
    })
    const raw = completion.choices[0]?.message?.content?.trim() || ''
    const lines = raw.split('\n').filter(l => l.match(/^\[\d+\]/))

    return segments.map((seg, i) => {
      const line = lines.find(l => l.startsWith(`[${i}]`))
      if (line) {
        const fixed = line.replace(/^\[\d+\]\s*/, '').trim()
        return { ...seg, text: fixed }
      }
      return seg
    })
  } catch {
    return segments
  }
}

/**
 * Transcribe audio with REAL speaker diarization using AssemblyAI.
 * Returns segments with speaker labels based on actual voice analysis.
 *
 * @param {string} audioFilePath - Path to audio file
 * @returns {Promise<{ segments: { speaker: string, text: string, start: number, end: number }[], fullText: string }>}
 */
async function transcribeWithSpeakers(audioFilePath) {
  const aai = getClient()

  console.log('[AssemblyAI] Uploading audio file...')
  const audioData = fs.readFileSync(audioFilePath)
  const uploadUrl = await aai.files.upload(audioData)
  console.log('[AssemblyAI] Upload done, starting transcription with speaker diarization...')

  const transcript = await aai.transcripts.transcribe({
    audio_url: uploadUrl,
    speaker_labels: true,
    language_detection: true,
    speech_models: ['universal-2'],
  })

  if (transcript.status === 'error') {
    throw new Error(`AssemblyAI transcription failed: ${transcript.error}`)
  }

  console.log(`[AssemblyAI] Done — ${transcript.utterances?.length || 0} utterances, ${transcript.words?.length || 0} words`)

  // Map utterances to our segment format
  let segments = (transcript.utterances || []).map(u => ({
    speaker: `Speaker ${u.speaker}`,
    text:    u.text,
    start:   u.start / 1000,  // ms → seconds
    end:     u.end   / 1000,
  }))

  // Fix any English words written in Arabic script
  console.log('[AssemblyAI] Fixing transliterated English words...')
  segments = await fixTransliteratedWords(segments)

  const fullText = segments.map(s => `${s.speaker}: ${s.text}`).join('\n')

  return { segments, fullText }
}

module.exports = { transcribeWithSpeakers }
