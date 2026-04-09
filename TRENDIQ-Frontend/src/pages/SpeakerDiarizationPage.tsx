import React, { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'

const API = 'http://localhost:4000/api/v1'
const authHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem('token')}`,
})

interface DiarizationSegment {
  id: string
  speaker: string
  startTime: number
  endTime: number
  duration: number
  confidence: number
}

interface AudioInfo {
  duration: number
  sampleRate: number
  channels: number
}

interface DiarizationResult {
  segments: DiarizationSegment[]
  audioInfo: AudioInfo
  speakerCount: number
  formatted: string
}

const SpeakerDiarizationPage: React.FC = () => {
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [audioFile, setAudioFile] = useState<File | null>(null)
  const [result, setResult] = useState<DiarizationResult | null>(null)
  const [nameMapping, setNameMapping] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [dragActive, setDragActive] = useState(false)

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setAudioFile(file)
      setResult(null)
      setError('')
    }
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    const file = e.dataTransfer.files?.[0]
    if (file && file.type.startsWith('audio/')) {
      setAudioFile(file)
      setResult(null)
      setError('')
    }
  }

  const handleAnalyze = async () => {
    if (!audioFile) {
      setError('Please select an audio file')
      return
    }

    setLoading(true)
    setError('')

    const formData = new FormData()
    formData.append('audio', audioFile)
    formData.append('minDuration', '0.5')
    formData.append('maxSpeakers', '4')

    try {
      const res = await fetch(`${API}/diarization/analyze`, {
        method: 'POST',
        headers: authHeaders(),
        body: formData,
      })

      const json = await res.json()

      if (json.success) {
        setResult(json.data)
        // Initialize name mapping
        const speakers = Array.from(new Set(json.data.segments.map((s: DiarizationSegment) => s.speaker))) as string[]
        const initialMapping: Record<string, string> = {}
        speakers.forEach((speaker) => {
          initialMapping[speaker] = 'Unknown'
        })
        setNameMapping(initialMapping)
      } else {
        setError(json.message || 'Failed to analyze audio')
      }
    } catch {
      setError('Could not connect to server')
    } finally {
      setLoading(false)
    }
  }

  const handleCopyToClipboard = () => {
    if (result) {
      const formattedWithNames = result.segments
        .map(seg => {
          const speakerName = nameMapping[seg.speaker] || seg.speaker
          return `${speakerName} (${formatTime(seg.startTime)} - ${formatTime(seg.endTime)})`
        })
        .join('\n')
      navigator.clipboard.writeText(formattedWithNames)
      alert('Copied to clipboard!')
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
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
        <h1 className="text-3xl font-bold text-[#1e3a8a] mb-6">🎙️ Speaker Diarization</h1>
        <p className="text-gray-600 mb-8">
          Upload an audio file and our system will automatically detect different speakers based on voice characteristics.
        </p>

        {/* Upload Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Upload Audio File</h2>
          
          <div
            className={`border-2 border-dashed rounded-2xl p-12 text-center transition-colors ${
              dragActive ? 'border-green-500 bg-green-50' : 'border-gray-300 bg-gray-50'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            </div>
            
            <p className="text-gray-600 mb-2">
              {audioFile ? `Selected: ${audioFile.name}` : 'Drag and drop your audio file here'}
            </p>
            <p className="text-gray-400 text-sm mb-4">
              Supports MP3, WAV, M4A, OGG (Max 100MB)
            </p>
            
            <button
              onClick={() => fileInputRef.current?.click()}
              className="bg-green-500 hover:bg-green-600 text-white font-medium text-sm rounded-full px-6 py-2.5 transition-colors"
            >
              {audioFile ? 'Change File' : 'Select Audio File'}
            </button>
            
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>

          {error && (
            <div className="mt-4 bg-red-50 text-red-600 text-sm rounded-lg px-4 py-3">
              {error}
            </div>
          )}

          {audioFile && (
            <button
              onClick={handleAnalyze}
              disabled={loading}
              className="mt-4 w-full bg-green-500 hover:bg-green-600 disabled:bg-gray-300 text-white font-medium text-sm rounded-full px-6 py-3 transition-colors"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Analyzing Audio...
                </span>
              ) : (
                'Analyze Speakers'
              )}
            </button>
          )}
        </div>

        {/* Results Section */}
        {result && (
          <>
            {/* Audio Info */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Audio Information</h2>
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs text-gray-500 mb-1">Duration</p>
                  <p className="text-lg font-semibold text-gray-900">{formatTime(result.audioInfo.duration)}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs text-gray-500 mb-1">Speakers Detected</p>
                  <p className="text-lg font-semibold text-gray-900">{result.speakerCount}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs text-gray-500 mb-1">Sample Rate</p>
                  <p className="text-lg font-semibold text-gray-900">{result.audioInfo.sampleRate} Hz</p>
                </div>
              </div>
            </div>

            {/* Speaker Mapping */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Speaker Names</h2>
              <p className="text-sm text-gray-500 mb-4">
                Assign actual names to the detected speakers:
              </p>
              
              <div className="space-y-3">
                {Object.keys(nameMapping).map((speaker) => (
                  <div key={speaker} className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <span className="text-sm font-bold text-green-600">
                        {speaker.split(' ')[1]}
                      </span>
                    </div>
                    <span className="text-sm font-medium text-gray-700 w-24">{speaker}</span>
                    <input
                      type="text"
                      value={nameMapping[speaker]}
                      onChange={(e) => setNameMapping({ ...nameMapping, [speaker]: e.target.value })}
                      placeholder="Enter name..."
                      className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-green-400 focus:border-transparent outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Timeline */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Speaker Timeline</h2>
                <button
                  onClick={handleCopyToClipboard}
                  className="text-sm text-green-600 hover:text-green-700 font-medium"
                >
                  Copy Results
                </button>
              </div>

              <div className="space-y-3">
                {result.segments.map((segment, index) => (
                  <div
                    key={segment.id}
                    className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl"
                  >
                    <div className="flex-shrink-0">
                      <div 
                        className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold ${
                          segment.speaker === 'Speaker 1' ? 'bg-blue-500' :
                          segment.speaker === 'Speaker 2' ? 'bg-green-500' :
                          segment.speaker === 'Speaker 3' ? 'bg-purple-500' :
                          'bg-orange-500'
                        }`}
                      >
                        {segment.speaker.split(' ')[1]}
                      </div>
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-gray-900">
                          {nameMapping[segment.speaker] || segment.speaker}
                        </span>
                        <span className="text-xs text-gray-500">
                          {formatTime(segment.startTime)} - {formatTime(segment.endTime)}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-green-500 rounded-full"
                            style={{ width: `${segment.confidence * 100}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-400">
                          {Math.round(segment.confidence * 100)}% confidence
                        </span>
                      </div>
                      
                      <p className="text-sm text-gray-500 mt-1">
                        Duration: {formatTime(segment.duration)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Visual Timeline */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Visual Timeline</h3>
                <div className="h-8 rounded-full overflow-hidden flex">
                  {result.segments.map((segment, index) => {
                    const totalDuration = result.audioInfo.duration
                    const widthPercent = (segment.duration / totalDuration) * 100
                    const bgColor = 
                      segment.speaker === 'Speaker 1' ? 'bg-blue-500' :
                      segment.speaker === 'Speaker 2' ? 'bg-green-500' :
                      segment.speaker === 'Speaker 3' ? 'bg-purple-500' :
                      'bg-orange-500'
                    
                    return (
                      <div
                        key={index}
                        className={`${bgColor} h-full flex items-center justify-center text-white text-xs font-medium`}
                        style={{ width: `${widthPercent}%` }}
                        title={`${nameMapping[segment.speaker] || segment.speaker} (${formatTime(segment.startTime)} - ${formatTime(segment.endTime)})`}
                      >
                        {widthPercent > 8 && (nameMapping[segment.speaker]?.charAt(0) || segment.speaker.split(' ')[1])}
                      </div>
                    )
                  })}
                </div>
                <div className="flex justify-between mt-2 text-xs text-gray-400">
                  <span>0:00</span>
                  <span>{formatTime(result.audioInfo.duration)}</span>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  )
}

export default SpeakerDiarizationPage
