import { API_BASE_URL } from './api'

const API = API_BASE_URL

function getToken(): string {
  return localStorage.getItem('token') || ''
}

export interface AnalyzeResult {
  meetingId: string
  status: string
  message: string
  transcript?: { content: string; speakers: string[] }
  summary?: string
  tasks?: { title: string; assignee: string }[]
}

/**
 * Submit a meeting recording for analysis.
 * Sends file via multipart/form-data, or link via JSON.
 */
export async function analyzeMeetingRecording(options: {
  file?: File | null
  recordingLink?: string
  meetingTitle?: string
  language?: string
}): Promise<AnalyzeResult> {
  const { file, recordingLink, meetingTitle, language } = options

  if (file) {
    return await uploadFile(file, recordingLink, meetingTitle, language)
  }
  if (recordingLink) {
    return await submitLink(recordingLink, meetingTitle, language)
  }
  throw new Error('Please provide a recording file or a recording link.')
}

// ── File upload flow ──────────────────────────────────────────
async function uploadFile(
  file: File,
  recordingLink?: string,
  meetingTitle?: string,
  language?: string,
): Promise<AnalyzeResult> {
  const form = new FormData()
  form.append('file', file)
  if (meetingTitle) form.append('meetingTitle', meetingTitle)
  if (recordingLink) form.append('recordingLink', recordingLink)
  // Request summary in user's language (default to Arabic)
  form.append('language', language || 'ar')

  const res = await fetch(`${API}/meetings/analyze`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${getToken()}` },
    body: form,
  })

  const text = await res.text()
  let json: any
  try { json = JSON.parse(text) } catch {
    throw new Error(`Server returned non-JSON response (${res.status})`)
  }
  if (!res.ok || !json.success) {
    throw new Error(json.message || `Server error (${res.status})`)
  }
  return json.data as AnalyzeResult
}

// ── Link flow ─────────────────────────────────────────────────
async function submitLink(
  recordingLink: string,
  meetingTitle?: string,
  language?: string,
): Promise<AnalyzeResult> {
  const res = await fetch(`${API}/meetings/analyze`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${getToken()}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ recordingLink, meetingTitle, language: language || 'ar' }),
  })

  const text = await res.text()
  let json: any
  try { json = JSON.parse(text) } catch {
    throw new Error(`Server returned non-JSON response (${res.status})`)
  }
  if (!res.ok || !json.success) {
    throw new Error(json.message || `Server error (${res.status})`)
  }
  return json.data as AnalyzeResult
}

const ALLOWED_EXTENSIONS = ['.mp3', '.wav', '.mp4', '.mov', '.m4a', '.ogg', '.webm']

/**
 * Validate that the selected file has a supported extension.
 */
export function isFileTypeSupported(file: File): boolean {
  const ext = '.' + file.name.split('.').pop()?.toLowerCase()
  return ALLOWED_EXTENSIONS.includes(ext)
}

/**
 * Basic check that a string looks like a URL.
 */
export function isValidLink(link: string): boolean {
  try {
    const url = new URL(link.trim())
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}
