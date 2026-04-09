import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const API = 'http://localhost:4000/api/v1'
const authHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem('token')}`,
  'Content-Type': 'application/json',
})

interface SpeakerSegment {
  speaker: string
  content: string
  language: string
}

interface ProcessedResult {
  formatted: string
  segments: SpeakerSegment[]
  speakerMapping: Record<string, string>
  speakerCount: number
}

const InputTranscriptPage: React.FC = () => {
  const navigate = useNavigate()
  const [rawTranscript, setRawTranscript] = useState('')
  const [processedResult, setProcessedResult] = useState<ProcessedResult | null>(null)
  const [nameMapping, setNameMapping] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleProcess = async () => {
    if (!rawTranscript.trim()) {
      setError('Please enter a transcript')
      return
    }

    setLoading(true)
    setError('')

    try {
      const res = await fetch(`${API}/transcripts/process`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ transcript: rawTranscript }),
      })

      const json = await res.json()

      if (json.success) {
        setProcessedResult(json.data)
        // Initialize name mapping
        const initialMapping: Record<string, string> = {}
        Object.keys(json.data.speakerMapping).forEach((speaker) => {
          initialMapping[speaker] = json.data.speakerMapping[speaker]
        })
        setNameMapping(initialMapping)
      } else {
        setError(json.message || 'Failed to process transcript')
      }
    } catch {
      setError('Could not connect to server')
    } finally {
      setLoading(false)
    }
  }

  const handleRenameSpeakers = async () => {
    if (!processedResult) return

    setLoading(true)
    setError('')

    try {
      const res = await fetch(`${API}/transcripts/rename-speakers`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          processedTranscript: processedResult,
          nameMapping,
        }),
      })

      const json = await res.json()

      if (json.success) {
        setProcessedResult({
          ...processedResult,
          formatted: json.data.formatted,
          segments: json.data.segments,
          speakerMapping: json.data.speakerMapping,
        })
      } else {
        setError(json.message || 'Failed to rename speakers')
      }
    } catch {
      setError('Could not connect to server')
    } finally {
      setLoading(false)
    }
  }

  const handleCopyToClipboard = () => {
    if (processedResult) {
      navigator.clipboard.writeText(processedResult.formatted)
      alert('Copied to clipboard!')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── Back Button ── */}
      <div className="px-10 pt-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-gray-500 hover:text-gray-700 text-sm transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>
      </div>

      {/* ── Main Content ── */}
      <main className="max-w-4xl mx-auto px-4 pt-6 pb-16">
        <h1 className="text-3xl font-bold text-[#1e3a8a] mb-6">Input Transcript</h1>

        {/* Input Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Enter Raw Transcript</h2>
          
          <textarea
            value={rawTranscript}
            onChange={(e) => setRawTranscript(e.target.value)}
            placeholder="Paste your transcript here...&#10;Example:&#10;Hello, let's start the meeting. We need to finish the backend.&#10;Yes, I already completed the API part."
            rows={8}
            className="w-full border border-gray-200 rounded-xl p-4 text-sm resize-none focus:ring-2 focus:ring-green-400 focus:border-transparent outline-none"
          />

          {error && (
            <div className="mt-4 bg-red-50 text-red-600 text-sm rounded-lg px-4 py-3">
              {error}
            </div>
          )}

          <button
            onClick={handleProcess}
            disabled={loading || !rawTranscript.trim()}
            className="mt-4 bg-green-500 hover:bg-green-600 disabled:bg-gray-300 text-white font-medium text-sm rounded-full px-6 py-3 transition-colors"
          >
            {loading ? 'Processing...' : 'Process with Speaker Segmentation'}
          </button>
        </div>

        {/* Results Section */}
        {processedResult && (
          <>
            {/* Speaker Mapping */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Speaker Mapping</h2>
              <p className="text-sm text-gray-500 mb-4">
                Rename speakers to actual names:
              </p>
              
              <div className="space-y-3 mb-4">
                {Object.keys(processedResult.speakerMapping).map((speaker) => (
                  <div key={speaker} className="flex items-center gap-3">
                    <span className="text-sm font-medium text-gray-700 w-24">{speaker}:</span>
                    <input
                      type="text"
                      value={nameMapping[speaker] || ''}
                      onChange={(e) => setNameMapping({ ...nameMapping, [speaker]: e.target.value })}
                      placeholder="Enter name..."
                      className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-green-400 focus:border-transparent outline-none"
                    />
                  </div>
                ))}
              </div>

              <button
                onClick={handleRenameSpeakers}
                disabled={loading}
                className="bg-blue-500 hover:bg-blue-600 text-white font-medium text-sm rounded-full px-6 py-2 transition-colors"
              >
                Apply Names
              </button>
            </div>

            {/* Processed Output */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Processed Transcript</h2>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-500">
                    {processedResult.speakerCount} speakers detected
                  </span>
                  <button
                    onClick={handleCopyToClipboard}
                    className="text-sm text-green-600 hover:text-green-700 font-medium"
                  >
                    Copy
                  </button>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-4">
                <pre className="text-sm text-gray-800 whitespace-pre-wrap font-sans leading-relaxed">
                  {processedResult.formatted}
                </pre>
              </div>

              {/* Segments List */}
              <div className="mt-6 space-y-3">
                <h3 className="text-sm font-semibold text-gray-700">By Segments:</h3>
                {processedResult.segments.map((segment, index) => (
                  <div
                    key={index}
                    className="border-l-4 border-green-400 bg-gray-50 rounded-r-xl p-4"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-green-600 uppercase">
                        {segment.speaker}
                      </span>
                      <span className="text-[10px] text-gray-400">
                        {segment.language === 'ar' ? 'Arabic' : 'English'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-800">{segment.content}</p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  )
}

export default InputTranscriptPage
