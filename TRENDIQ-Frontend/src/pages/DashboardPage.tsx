import React, { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Video, Square } from 'lucide-react'
import {
  analyzeMeetingRecording,
  isFileTypeSupported,
  isValidLink,
} from '../services/meetingUploadService'
import { useLanguage } from '../contexts/LanguageContext'

const API = 'http://localhost:4000/api/v1'
const authHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem('token')}`,
  'Content-Type': 'application/json',
})

interface MeetingItem {
  id: string
  title: string
  date: string
  status: string
  _count: { tasks: number }
  summary: { id: string } | null
  transcript: { id: string } | null
}

const DashboardPage: React.FC = () => {
  const { t, language } = useLanguage()
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [meetings, setMeetings] = useState<MeetingItem[]>([])
  const [loading, setLoading] = useState(true)
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  // ── Upload state ──
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [recordingLink, setRecordingLink] = useState('')
  const [meetLink, setMeetLink] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const recordedChunksRef = useRef<Blob[]>([])
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const meetWindowRef = useRef<Window | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [dragActive, setDragActive] = useState(false)

  useEffect(() => {
    const fetchMeetings = async () => {
      try {
        const res = await fetch(`${API}/meetings`, { headers: authHeaders() })
        const json = await res.json()
        if (json.success) setMeetings(json.data)
      } catch { /* */ }
      finally { setLoading(false) }
    }
    fetchMeetings()
  }, [])

  // ── Google Meet Join & Record ──
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleJoinAndRecord = async () => {
    // Clear any previous messages
    setError('')
    setSuccess('')
    
    // Check if browser supports getDisplayMedia
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      setError('Your browser does not support audio recording. Please use Chrome, Edge, or Safari.')
      return
    }
    
    try {
      // STEP 1: Request permission FIRST (before any prompt)
      setSuccess('Step 1/3: Please click "Allow" when browser asks to record audio...')
      console.log('[DEBUG] Browser:', navigator.userAgent)
      
      let stream
      
      // Try getDisplayMedia first (for tab audio)
      if (navigator.mediaDevices.getDisplayMedia) {
        console.log('[DEBUG] Trying getDisplayMedia...')
        try {
          stream = await navigator.mediaDevices.getDisplayMedia({
            audio: true,
            video: false
          })
          console.log('[DEBUG] getDisplayMedia success')
        } catch (displayErr: any) {
          console.log('[DEBUG] getDisplayMedia failed:', displayErr.name)
        }
      }
      
      // Fallback to getUserMedia (microphone only)
      if (!stream && navigator.mediaDevices.getUserMedia) {
        console.log('[DEBUG] Trying getUserMedia as fallback...')
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            audio: true,
            video: false
          })
          console.log('[DEBUG] getUserMedia success')
          setSuccess('Using microphone recording (speak clearly near your device)')
        } catch (userErr: any) {
          console.log('[DEBUG] getUserMedia failed:', userErr.name)
        }
      }
      
      if (!stream) {
        throw new Error('Audio recording not supported. Please use Chrome or Edge, or upload a recording file instead.')
      }
      
      console.log('[DEBUG] Permission granted!')
      
      // STEP 2: Now ask for Google Meet link
      setSuccess('Step 2/3: Permission granted! Enter Google Meet link...')
      const link = window.prompt('Enter Google Meet link (e.g., https://meet.google.com/abc-defg-hij)')
      
      if (!link || !link.trim()) {
        // User cancelled, stop the stream
        stream.getTracks().forEach(track => track.stop())
        setSuccess('')
        return
      }
      
      // Validate Google Meet link
      if (!link.includes('meet.google.com')) {
        setError('Please enter a valid Google Meet link')
        stream.getTracks().forEach(track => track.stop())
        return
      }
      
      setMeetLink(link)
      
      // STEP 3: Open Google Meet
      setSuccess('Step 3/3: Opening Google Meet and starting recording...')
      console.log('[DEBUG] Opening Google Meet:', link)
      
      console.log('[DEBUG] Permission granted, stream:', stream)
      setSuccess('Permission granted! Opening Google Meet...')

      // Open Google Meet in new tab AFTER getting permission
      const meetWindow = window.open(link, '_blank')
      meetWindowRef.current = meetWindow
      
      if (!meetWindow) {
        setError('Popup blocked! Please allow popups for this site.')
        stream.getTracks().forEach(track => track.stop())
        return
      }
      
      console.log('[DEBUG] Google Meet opened, starting recording...')

      // Start recording
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      recordedChunksRef.current = []

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'audio/webm' })
        const file = new File([blob], `meeting-recording-${Date.now()}.webm`, { type: 'audio/webm' })
        
        // Auto-upload the recording
        setSelectedFile(file)
        setSuccess('Recording saved! Click "Analyze Meeting" to process.')
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop())
      }

      mediaRecorder.start(1000) // Capture every 1 second
      setIsRecording(true)
      setRecordingTime(0)

      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1)
      }, 1000)

      setSuccess('Recording started! Join the meeting in the new tab.')
    } catch (err: any) {
      console.error('[DEBUG] Recording error:', err)
      console.error('[DEBUG] Error name:', err.name)
      console.error('[DEBUG] Error message:', err.message)
      
      if (err.name === 'NotAllowedError') {
        setError('Permission denied. You clicked "Block" or closed the popup. Please try again and click "Allow".')
      } else if (err.name === 'NotFoundError') {
        setError('No audio source found. Please make sure you selected a tab with audio.')
      } else {
        setError(`Error: ${err.message || 'Unknown error. Please try again.'}`)
      }
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
    
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    
    setIsRecording(false)
    
    // Close meet window if open
    if (meetWindowRef.current && !meetWindowRef.current.closed) {
      meetWindowRef.current.close()
    }
  }

  // ── File selection ──
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!isFileTypeSupported(file)) {
      setError('Unsupported file type. Please use MP3, WAV, MP4, MOV, M4A, OGG, or WebM.')
      setSelectedFile(null)
      return
    }
    setSelectedFile(file)
    setError('')
    setSuccess('')
  }

  const handleSelectFilesClick = () => {
    fileInputRef.current?.click()
  }

  // ── Drag & drop ──
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true)
    else if (e.type === 'dragleave') setDragActive(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    const file = e.dataTransfer.files?.[0]
    if (!file) return
    if (!isFileTypeSupported(file)) {
      setError('Unsupported file type. Please use MP3, WAV, MP4, MOV, M4A, OGG, or WebM.')
      return
    }
    setSelectedFile(file)
    setError('')
    setSuccess('')
  }

  // ── Submit / Analyze ──
  const handleAnalyze = async () => {
    setError('')
    setSuccess('')

    const link = recordingLink.trim()

    // Validation
    if (!selectedFile && !link) {
      setError('Please select a recording file or paste a recording link.')
      return
    }
    if (!selectedFile && link && !isValidLink(link)) {
      setError('Please enter a valid URL (https://…).')
      return
    }

    setSubmitting(true)
    try {
      console.log('[DEBUG] Detected language:', language)
      const result = await analyzeMeetingRecording({
        file: selectedFile,
        recordingLink: link || undefined,
        language: language === 'ar' ? 'ar' : 'en',
      })
      console.log('[DEBUG] Analysis result:', result)
      setSelectedFile(null)
      setRecordingLink('')
      if (fileInputRef.current) fileInputRef.current.value = ''
      // Navigate to transcript page with the meeting data
      if (result.meetingId) {
        navigate(`/transcript/${result.meetingId}`)
        return
      }
      setSuccess(result.message || 'Recording submitted for analysis!')
    } catch (err: any) {
      console.error('[Dashboard] Analysis error:', err)
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleClearFile = () => {
    setSelectedFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <div className="min-h-screen bg-[#F5F7FA]" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {/* ── Main Content ─────────────────────────────────────────── */}
      <main className="p-10">

        {/* Page header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-[#1e3a8a] mb-2">{t('dashboard')}</h1>
            <p className="text-gray-500 text-sm">{t('welcomeBack')}{user.name ? `, ${user.name}` : ''}. {t('whatsHappeningToday')}</p>
          </div>

          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 text-gray-500 hover:text-gray-700 text-sm transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            {t('back')}
          </button>
        </div>

        {/* Upload card */}
        <div className="max-w-4xl mx-auto">
          <div
            className={`border-2 border-dashed rounded-3xl bg-gray-50/50 p-16 text-center transition-colors ${
              dragActive ? 'border-green-500 bg-green-50/30' : 'border-gray-300'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >

            {/* Upload icon */}
            <div className="w-20 h-20 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-8">
              <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>

            {/* Upload title */}
            <h2 className="text-3xl font-bold text-[#1e3a8a] mb-3">{t('uploadMeetingRecording')}</h2>

            {/* Upload description */}
            <p className="text-gray-500 text-sm mb-8 max-w-lg mx-auto leading-relaxed">
              {t('uploadDescription')}<br />
              {t('supportedFormats')}
            </p>

            {/* Selected file */}
            {selectedFile && (
              <div className="mb-6 bg-white border border-gray-200 rounded-xl p-4 max-w-lg mx-auto">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                      </svg>
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-gray-900 text-sm">{selectedFile.name}</p>
                      <p className="text-gray-500 text-xs">{(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</p>
                    </div>
                  </div>
                  <button onClick={handleClearFile} className="text-gray-400 hover:text-red-500 transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex items-center justify-center gap-6 mb-8">
              <button
                onClick={handleSelectFilesClick}
                className="bg-[#1e3a8a] hover:bg-[#15306e] text-white font-medium text-sm rounded-full px-8 py-3.5 flex items-center gap-2.5 shadow-md transition-colors btn-interactive"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                </svg>
                {t('selectFiles')}
              </button>
              <span className="text-gray-400 text-base">{t('or')}</span>
              <button
                onClick={() => navigate('/record')}
                className="bg-white border border-gray-300 text-gray-700 font-medium text-sm rounded-full px-8 py-3.5 flex items-center gap-2.5 hover:bg-gray-50 transition-colors btn-interactive"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
                {t('record')}
              </button>
            </div>

            {/* ── Google Meet Join & Record ── */}
            <div className="max-w-lg mx-auto mb-8">
              <div className="flex items-center gap-2 mb-4">
                <div className="flex-1 h-px bg-gray-200" />
                <span className="text-xs text-gray-400 uppercase tracking-wider">{t('or')}</span>
                <div className="flex-1 h-px bg-gray-200" />
              </div>
              
              {!isRecording ? (
                <button
                  onClick={handleJoinAndRecord}
                  disabled={submitting}
                  className="w-full bg-[#1e3a8a] hover:bg-[#15306e] disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold text-sm rounded-xl px-4 py-3 shadow-md transition-colors inline-flex items-center justify-center gap-2"
                >
                  <Video className="w-4 h-4" />
                  {t('joinRecordBtn')}
                </button>
              ) : (
                <div className="flex items-center gap-3">
                  <button
                    onClick={stopRecording}
                    className="flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold text-sm rounded-xl px-4 py-3 shadow-md transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <Square className="w-4 h-4" />
                    {t('stopRecording')} ({formatTime(recordingTime)})
                  </button>
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                    REC
                  </div>
                </div>
              )}
            </div>

            {/* ── Error / Success messages ── */}
            {error && (
              <div className="max-w-lg mx-auto mb-6 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3">
                {error}
              </div>
            )}
            {success && (
              <div className="max-w-lg mx-auto mb-6 bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl px-4 py-3">
                {success}
              </div>
            )}

            {/* ── Analyze button ── */}
            <button
              onClick={handleAnalyze}
              disabled={submitting || (!selectedFile && !recordingLink.trim())}
              className="bg-[#1e3a8a] hover:bg-[#15306e] disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold text-sm rounded-full px-10 py-3.5 shadow-md transition-colors inline-flex items-center gap-2"
            >
              {submitting ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  {t('analyzing')}
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  {t('analyzeMeeting')}
                </>
              )}
            </button>

            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept=".mp3,.wav,.mp4,.mov,.m4a,.ogg,.webm"
              onChange={handleFileSelect}
              style={{ display: 'none' }}
            />
          </div>
        </div>

      </main>

    </div>
  )
}

export default DashboardPage
