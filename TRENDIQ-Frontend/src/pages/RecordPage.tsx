import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'

const API = 'http://localhost:4000/api/v1'
const authHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` })

const LANG_CONFIGS = {
  ar: { code: 'ar-SA', label: 'العربية' },
  en: { code: 'en-US', label: 'English' },
}

const RecordPage: React.FC = () => {
  const navigate = useNavigate()
  const [isRecording, setIsRecording]   = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [liveText, setLiveText]         = useState('')      // Web Speech preview only
  const [interimText, setInterimText]   = useState('')
  const [audioBlob, setAudioBlob]       = useState<Blob | null>(null)
  const [language, setLanguage]         = useState<'ar' | 'en'>('ar')
  const [analyzing, setAnalyzing]       = useState(false)
  const [meetingTitle, setMeetingTitle] = useState('')
  const [error, setError]               = useState('')

  const timerRef        = useRef<number | null>(null)
  const recognitionRef  = useRef<any>(null)
  const mediaRecRef     = useRef<MediaRecorder | null>(null)
  const chunksRef       = useRef<Blob[]>([])
  const transcriptEndRef = useRef<HTMLDivElement>(null)
  const isRecordingRef  = useRef(false)
  const liveTextRef     = useRef('')
  const interimRef      = useRef('')

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [liveText, interimText])

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
      if (recognitionRef.current) { try { recognitionRef.current.stop() } catch {} }
    }
  }, [])

  // ── Live preview via Web Speech API (doesn't affect final AI analysis) ──
  const startSpeechPreview = useCallback((lang: string) => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SR) return
    const recognition = new SR()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = lang
    recognition.maxAlternatives = 1

    recognition.onresult = (event: any) => {
      let interim = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const r = event.results[i]
        if (r.isFinal && r[0]) { liveTextRef.current += r[0].transcript + ' '; setLiveText(liveTextRef.current); interim = '' }
        else if (r[0]) interim = r[0].transcript
      }
      interimRef.current = interim
      setInterimText(interim)
    }
    recognition.onerror = (e: any) => { if (e.error === 'no-speech') return }
    recognition.onend = () => {
      if (isRecordingRef.current) {
        setTimeout(() => { try { recognition.start() } catch {} }, 80)
      }
    }
    recognition.start()
    recognitionRef.current = recognition
  }, [])

  const startRecording = useCallback(async () => {
    setError('')
    setLiveText('')
    setInterimText('')
    setAudioBlob(null)
    setRecordingTime(0)
    liveTextRef.current = ''
    interimRef.current = ''
    isRecordingRef.current = true

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })

      // ── MediaRecorder: captures real audio for Whisper ──
      chunksRef.current = []
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : ''
      const mr = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
      mr.ondataavailable = e => { if (e.data.size > 0) chunksRef.current.push(e.data) }
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType || 'audio/webm' })
        setAudioBlob(blob)
        stream.getTracks().forEach(t => t.stop())
      }
      mr.start(1000)
      mediaRecRef.current = mr

      // ── Web Speech: live text preview only ──
      startSpeechPreview(LANG_CONFIGS[language].code)

      setIsRecording(true)
      timerRef.current = window.setInterval(() => setRecordingTime(p => p + 1), 1000)
    } catch {
      setError('Microphone access denied. Please allow microphone in browser settings.')
      isRecordingRef.current = false
    }
  }, [language, startSpeechPreview])

  const stopRecording = useCallback(() => {
    isRecordingRef.current = false
    setIsRecording(false)
    if (recognitionRef.current) { try { recognitionRef.current.stop() } catch {}; recognitionRef.current = null }
    if (mediaRecRef.current && mediaRecRef.current.state !== 'inactive') { mediaRecRef.current.stop() }
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null }
    setInterimText('')
  }, [])

  const handleAnalyze = async () => {
    if (!audioBlob) { setError('No recording found. Please record first.'); return }
    if (!meetingTitle.trim()) { setError('Please enter a meeting title.'); return }

    setError('')
    setAnalyzing(true)
    try {
      const form = new FormData()
      form.append('file', audioBlob, `recording_${Date.now()}.webm`)
      form.append('meetingTitle', meetingTitle.trim())

      const res = await fetch(`${API}/meetings/analyze`, {
        method: 'POST',
        headers: authHeaders(),
        body: form,
      })
      const json = await res.json()
      if (!json.success) { setError(json.message || 'Analysis failed'); return }
      navigate(`/transcript/${json.data.meetingId}`)
    } catch {
      setError('Could not connect to server. Make sure backend is running.')
    } finally {
      setAnalyzing(false)
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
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

      {/* ── Main Content ─────────────────────────────────────────── */}
      <main className="flex items-start justify-center px-4 pt-10 pb-16">
        <div className="max-w-4xl mx-auto w-full">

          {/* Title block */}
          <div className="mb-10">
            <h1 className="text-4xl font-bold text-[#1e3a8a] mb-3">Recording Studio</h1>
            <p className="text-gray-500 text-base">
              Record and transcribe in Arabic and English simultaneously. Mix languages naturally — technical terms stay in original language.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* Left — Recording Interface */}
            <div className="bg-white rounded-[20px] shadow-[0_4px_32px_rgba(0,0,0,0.06)] border border-gray-100 p-8 text-center">

              
              
              {/* Language Selector */}
              <div className="mb-4 text-left">
                <label className="text-sm text-gray-600 mb-2 block">Language</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setLanguage('ar')}
                    className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                      language === 'ar' 
                        ? 'bg-green-500 text-white' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    العربية
                  </button>
                  <button
                    onClick={() => setLanguage('en')}
                    className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                      language === 'en' 
                        ? 'bg-green-500 text-white' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    English
                  </button>
                </div>
              </div>

              {/* Meeting Title */}
              <div className="mb-6 text-left">
                <label className="text-sm text-gray-600 mb-1 block">Meeting Title</label>
                <input
                  type="text"
                  value={meetingTitle}
                  onChange={e => setMeetingTitle(e.target.value)}
                  placeholder={language === 'ar' ? 'مثال: اجتماع التخطيط الأسبوعي' : 'e.g. Sprint Planning Meeting'}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent"
                />
              </div>

              {/* Recording Visual */}
              <div className="py-8">
                <div className="flex justify-center mb-6">
                  <div className={`w-28 h-28 rounded-full flex items-center justify-center transition-colors ${
                    isRecording ? 'bg-red-500 animate-pulse' : 'bg-gray-100'
                  }`}>
                    <svg className={`w-10 h-10 ${isRecording ? 'text-white' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                    </svg>
                  </div>
                </div>

                {/* Timer */}
                <div className="text-4xl font-mono font-bold text-gray-900 mb-2">{formatTime(recordingTime)}</div>
                <div className="text-sm text-gray-500 mb-6">
                  {isRecording
                    ? language === 'ar' ? '🎤 يدعم العربي والإنجليزي المختلط' : '🎤 Supports Arabic and English mixed'
                    : audioBlob
                    ? '✅ Recording ready — analyze with AI'
                    : recordingTime > 0 ? 'Processing...' : 'Ready to record'
                  }
                </div>

                {/* Controls */}
                <div className="flex justify-center gap-4">
                  {!isRecording ? (
                    <button
                      onClick={startRecording}
                      className="bg-red-500 hover:bg-red-600 text-white font-semibold text-sm rounded-full px-8 py-3.5 flex items-center gap-2 transition-colors"
                    >
                      <div className="w-3 h-3 bg-white rounded-full"></div>
                      Start Recording
                    </button>
                  ) : (
                    <button
                      onClick={stopRecording}
                      className="bg-gray-800 hover:bg-gray-900 text-white font-semibold text-sm rounded-full px-8 py-3.5 flex items-center gap-2 transition-colors"
                    >
                      <div className="w-3 h-3 bg-white"></div>
                      Stop Recording
                    </button>
                  )}
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="bg-red-50 text-red-600 text-sm rounded-xl px-4 py-3 mt-4 text-left">{error}</div>
              )}

              {/* Instructions */}
              <div className="text-left bg-blue-50 rounded-lg p-4 mt-6">
                <h3 className="font-semibold text-gray-900 mb-2">🤖 كيف يعمل؟</h3>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• <strong>أثناء التسجيل:</strong> معاينة فورية بالبراوزر</li>
                  <li>• <strong>بعد الإيقاف:</strong> الصوت الحقيقي محفوظ</li>
                  <li>• <strong>Analyze with AI:</strong> Whisper يفرّغ ← LLaMA يميّز المتحدثين</li>
                  <li>• ✅ يدعم العربي + الإنجليزي المختلط</li>
                </ul>
              </div>
            </div>

            {/* Right — Live Transcript */}
            <div className="bg-white rounded-[20px] shadow-[0_4px_32px_rgba(0,0,0,0.06)] border border-gray-100 p-6 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900">Live Transcript</h2>
                {isRecording && (
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                    <span className="text-xs text-green-600 font-medium">🎤 LISTENING</span>
                  </span>
                )}
              </div>

              <div className="flex-1 bg-gray-50 rounded-xl p-4 min-h-[300px] max-h-[500px] overflow-y-auto">
                {!liveText && !interimText ? (
                  <p className="text-sm text-gray-400 text-center pt-20">
                    {isRecording
                      ? language === 'ar'
                        ? '🎤 تحدث بوضوح — معاينة فورية...'
                        : '🎤 Speak clearly — live preview...'
                      : audioBlob
                      ? '✅ Recording saved — click Analyze to process'
                      : 'Live preview will appear here while recording'}
                  </p>
                ) : (
                  <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap dir-auto">
                    <p className="text-xs text-gray-400 mb-2 italic">معاينة فورية (الـ AI سيحلل الصوت الحقيقي)</p>
                    {liveText}
                    {interimText && <span className="text-gray-400 italic">{interimText}</span>}
                    <div ref={transcriptEndRef} />
                  </div>
                )}
              </div>

              {/* Word count */}
              {liveText && (
                <div className="flex items-center justify-between mt-3 text-xs text-gray-400">
                  <span>{liveText.trim().split(/\s+/).length} words (preview)</span>
                  <span>{audioBlob ? `🎵 ${(audioBlob.size / 1024).toFixed(0)} KB audio` : ''}</span>
                </div>
              )}

              {/* Analyze with AI button */}
              {audioBlob && !isRecording && (
                <button
                  onClick={handleAnalyze}
                  disabled={analyzing}
                  className="mt-4 w-full bg-green-500 hover:bg-green-600 disabled:opacity-60 text-white font-semibold text-sm rounded-full py-3.5 shadow-lg flex items-center justify-center gap-2 transition-colors"
                >
                  {analyzing ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> جاري التحليل بـ Whisper + LLaMA...</>
                  ) : (
                    <>
                      🤖 Analyze with AI (Speaker Detection)
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    </>
                  )}
                </button>
              )}
            </div>

          </div>
        </div>
      </main>

    </div>
  )
}

export default RecordPage
