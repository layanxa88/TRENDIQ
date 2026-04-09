const Groq = require('groq-sdk')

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

const GAP_THRESHOLD = 0.5 // seconds — gap > this = potential new speaking turn

/**
 * Group Whisper segments into speaking "turns" based on time gaps.
 * A gap > GAP_THRESHOLD seconds between segments = new turn.
 */
function groupIntoTurns(segments) {
  if (!segments || segments.length === 0) return []
  const turns = []
  let current = { segments: [segments[0]], start: segments[0].start, end: segments[0].end }

  for (let i = 1; i < segments.length; i++) {
    const gap = segments[i].start - segments[i - 1].end
    if (gap > GAP_THRESHOLD) {
      turns.push(current)
      current = { segments: [segments[i]], start: segments[i].start, end: segments[i].end }
    } else {
      current.segments.push(segments[i])
      current.end = segments[i].end
    }
  }
  turns.push(current)
  return turns
}

/**
 * Use LLaMA to assign speakers to turns (not individual segments).
 * Much more reliable than per-segment assignment.
 */
async function assignSpeakersToTurns(turns) {
  const turnList = turns
    .map((t, i) => `Turn [${i}] (${t.start.toFixed(1)}s-${t.end.toFixed(1)}s):\n"${t.segments.map(s => s.text).join(' ')}"`)
    .join('\n\n')

  const prompt = `You are analyzing a recorded conversation. Below are speaking "turns" — each turn is a block of speech separated by a pause.

Your task: assign "Speaker 1", "Speaker 2", etc. to each turn based on the CONTENT and CONTEXT.

Rules:
- In a 2-person conversation, turns typically ALTERNATE between people
- If someone says a greeting and the next turn responds to it — those are 2 different speakers
- If 2 consecutive turns feel like the same person continuing their thought — they can be the same speaker
- Arabic/English mixing within a turn = same person
- Aim for the MINIMUM number of speakers that makes sense

Turns:
${turnList}

Respond ONLY with a JSON array — one object per turn, in order:
[{"turn":0,"speaker":"Speaker 1"},{"turn":1,"speaker":"Speaker 2"},...]
No explanation. No markdown. Just JSON.`

  const completion = await getGroqClient().chat.completions.create({
    model:       'llama-3.3-70b-versatile',
    messages:    [{ role: 'user', content: prompt }],
    temperature: 0.1,
    max_tokens:  1024,
  })

  const raw = completion.choices[0]?.message?.content?.trim() || '[]'
  const jsonMatch = raw.match(/\[[\s\S]*\]/)
  if (!jsonMatch) throw new Error('LLaMA did not return valid JSON')
  return JSON.parse(jsonMatch[0])
}

/**
 * Fallback: when no gaps detected, split text into sentences and ask LLaMA to label each.
 * Maps speaker labels back to segments proportionally.
 */
async function textBasedDiarization(segments) {
  const fullText = segments.map(s => s.text).join(' ')

  // Split into sentences on Arabic/English punctuation
  const sentences = fullText
    .split(/(?<=[.?!؟،\n])\s+/)
    .map(s => s.trim())
    .filter(s => s.length > 2)

  if (sentences.length <= 1) {
    return [{ speaker: 'Speaker 1', text: fullText, start: segments[0].start, end: segments[segments.length - 1].end }]
  }

  const numbered = sentences.map((s, i) => `[${i}] ${s}`).join('\n')

  const prompt = `You are analyzing a conversation transcript. Below are numbered sentences.
Assign "Speaker 1" or "Speaker 2" to each sentence.

IMPORTANT: Look for dialogue patterns:
- A sentence that responds to the previous one = likely different speaker
- "لا" / "أيوه" / "صح" at start of sentence = response = different speaker  
- Direct questions followed by answers = two different people
- If a person is addressed by name or "أنتِ/أنت" = response sentence = different speaker

Sentences:
${numbered}

Respond ONLY with JSON array:
[{"i":0,"s":"Speaker 1"},{"i":1,"s":"Speaker 2"},...]
No explanation. Just JSON.`

  try {
    const completion = await getGroqClient().chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.1,
      max_tokens: 2048,
    })
    const raw = completion.choices[0]?.message?.content?.trim() || '[]'
    const jsonMatch = raw.match(/\[[\s\S]*\]/)
    if (!jsonMatch) throw new Error('no JSON')
    const assignments = JSON.parse(jsonMatch[0])

    // Map sentences back to segments by proportional time distribution
    const totalChars = sentences.reduce((a, s) => a + s.length, 0)
    const totalStart = segments[0].start
    const totalEnd = segments[segments.length - 1].end
    const totalDuration = totalEnd - totalStart

    let charOffset = 0
    const result = sentences.map((sent, i) => {
      const speaker = assignments.find(a => a.i === i)?.s || 'Speaker 1'
      const startRatio = charOffset / totalChars
      const endRatio = (charOffset + sent.length) / totalChars
      charOffset += sent.length
      return {
        speaker,
        text: sent,
        start: totalStart + startRatio * totalDuration,
        end: totalStart + endRatio * totalDuration,
      }
    })

    return mergeConsecutiveSpeakers(result)
  } catch (err) {
    console.warn('[SpeakerDiarize] Text fallback failed:', err.message)
    return [{ speaker: 'Speaker 1', text: fullText, start: segments[0].start, end: segments[segments.length - 1].end }]
  }
}

/**
 * Main diarization function.
 * Strategy: gap-based turn grouping → LLaMA assigns speakers to turns → merge back.
 * Fallback: sentence-level text analysis when no gaps found.
 */
async function assignSpeakers(segments) {
  if (!segments || segments.length === 0) return []

  // Group into speaking turns by time gaps
  const turns = groupIntoTurns(segments)
  console.log(`[SpeakerDiarize] ${segments.length} segments grouped into ${turns.length} turns`)

  // Single turn = try text-based fallback (no pauses in recording)
  if (turns.length === 1) {
    console.log('[SpeakerDiarize] Only 1 turn — trying text-based diarization')
    return textBasedDiarization(segments)
  }

  let turnSpeakers
  try {
    const assignments = await assignSpeakersToTurns(turns)
    turnSpeakers = turns.map((_, i) => {
      const found = assignments.find(a => a.turn === i)
      // Fallback: alternate speakers if LLaMA didn't assign
      return found?.speaker || (i % 2 === 0 ? 'Speaker 1' : 'Speaker 2')
    })
    console.log(`[SpeakerDiarize] LLaMA assigned: ${turnSpeakers.join(', ')}`)
  } catch (err) {
    console.warn('[SpeakerDiarize] LLaMA failed, alternating fallback:', err.message)
    // Fallback: alternate turns between Speaker 1 / Speaker 2
    turnSpeakers = turns.map((_, i) => i % 2 === 0 ? 'Speaker 1' : 'Speaker 2')
  }

  // Flatten turns back to segments with speaker labels, then merge consecutive same-speaker
  const labeled = turns.flatMap((turn, i) =>
    turn.segments.map(seg => ({ speaker: turnSpeakers[i], text: seg.text, start: seg.start, end: seg.end }))
  )

  return mergeConsecutiveSpeakers(labeled)
}

/**
 * Merge consecutive segments from the same speaker into one block.
 */
function mergeConsecutiveSpeakers(labeled) {
  if (!labeled || labeled.length === 0) return []
  const merged = []
  let current = { ...labeled[0] }
  for (let i = 1; i < labeled.length; i++) {
    if (labeled[i].speaker === current.speaker) {
      current.text += ' ' + labeled[i].text
      current.end = labeled[i].end
    } else {
      merged.push(current)
      current = { ...labeled[i] }
    }
  }
  merged.push(current)
  return merged
}

module.exports = { assignSpeakers }
