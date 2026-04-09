const Groq = require('groq-sdk')

// Lazy initialization - only create client when needed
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
 * Generate meeting summary using Groq LLaMA
 * Returns 3 styles: concise, detailed, action-oriented
 * @param {string} transcript - Full transcript text
 * @returns {Promise<{concise: string, detailed: string, actionOriented: string}>}
 */
async function generateSummary(transcript) {
  if (!transcript || transcript.trim().length === 0) {
    throw new Error('Transcript is empty')
  }

  // Truncate if too long (Groq has context limits)
  const maxLength = 15000
  const truncatedTranscript = transcript.length > maxLength
    ? transcript.substring(0, maxLength) + '\n...[truncated]'
    : transcript

  const prompt = `You are an AI assistant that generates meeting summaries. 
Analyze this meeting transcript and provide THREE different summary styles.

TRANSCRIPT:
"""
${truncatedTranscript}
"""

Generate exactly these 3 sections:

===CONCISE===
A brief 2-3 bullet point summary of key takeaways.

===DETAILED===
A comprehensive paragraph covering all main discussion points, decisions made, and context.

===ACTIONS===
List specific action items with owners (if mentioned) and deadlines. Use format:
- [Action description] — Owner: [Name] — Due: [Date/Timeframe]
If no actions, state "No specific action items identified."

IMPORTANT: The transcript may contain MIXED Arabic and English. Preserve the original language in your summary.

Respond ONLY with the three sections marked exactly as shown above.`

  try {
    const completion = await getGroqClient().chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: 'You are a professional meeting summarizer.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.3,
      max_tokens: 2048,
    })

    const response = completion.choices[0]?.message?.content || ''

    // Parse the three sections
    const conciseMatch = response.match(/===CONCISE===\n([\s\S]*?)(?=\n===DETAILED===|$)/)
    const detailedMatch = response.match(/===DETAILED===\n([\s\S]*?)(?=\n===ACTIONS===|$)/)
    const actionsMatch = response.match(/===ACTIONS===\n([\s\S]*?)$/)

    return {
      concise: conciseMatch?.[1]?.trim() || 'No concise summary available.',
      detailed: detailedMatch?.[1]?.trim() || 'No detailed summary available.',
      actionOriented: actionsMatch?.[1]?.trim() || 'No action items identified.',
    }
  } catch (error) {
    console.error('AI summary generation error:', error)
    throw new Error(`Summary generation failed: ${error.message}`)
  }
}

module.exports = { generateSummary }
