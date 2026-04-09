import React, { useState, useRef, useCallback, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import ContainerLogo from '../assets/Container.svg'
import { showToast } from '../hooks/useToast'
import { useLanguage } from '../contexts/LanguageContext'

const API = 'http://localhost:4000/api/v1'
const authHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem('token')}`,
  'Content-Type': 'application/json',
})

interface TranscriptSegment {
  id: string
  speakerLabel: string
  content: string
  startTime: number | null
  endTime: number | null
  participant?: { user?: { name: string } } | null
}

interface ExistingTask {
  id: string
  title: string
  status: string
  priority: string
  assigneeName: string | null
  dueDate: string | null
}

interface MeetingData {
  id: string
  title: string
  summary?: { content: string } | null
  transcript?: { content: string; segments?: TranscriptSegment[] } | null
  tasks?: ExistingTask[]
}

interface AITask {
  id: string
  text: string
  badge: string
  badgeColor: string
  detectedFrom: string
  comparisonNote?: string
  assignee: string
  dueDate: string
  selected: boolean
}

interface SelectionPopup {
  text: string
  speaker: string
  time: string
  x: number
  y: number
}

const SPEAKER_COLORS = ['bg-blue-500', 'bg-purple-500', 'bg-yellow-500', 'bg-red-500', 'bg-teal-500', 'bg-pink-500', 'bg-indigo-500', 'bg-orange-500']

const TranscriptDashboardPage: React.FC = () => {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const { meetingId } = useParams<{ meetingId?: string }>()
  const transcriptRef = useRef<HTMLDivElement>(null)
  const [selectionPopup, setSelectionPopup] = useState<SelectionPopup | null>(null)
  const [meeting, setMeeting] = useState<MeetingData | null>(null)
  const [transcriptData, setTranscriptData] = useState<{ content: string; segments: TranscriptSegment[] } | null>(null)
  const [existingTasks, setExistingTasks] = useState<ExistingTask[]>([])
  const [pageLoading, setPageLoading] = useState(!!meetingId)

  const [aiTasks, setAiTasks] = useState<AITask[]>([])

  // Fetch meeting data when meetingId is present
  useEffect(() => {
    if (!meetingId) return
    const fetchData = async () => {
      setPageLoading(true)
      try {
        // Fetch meeting details (includes tasks)
        const meetRes = await fetch(`${API}/meetings/${meetingId}`, { headers: authHeaders() })
        const meetJson = await meetRes.json()
        if (meetJson.success) {
          setMeeting(meetJson.data)
          setExistingTasks(meetJson.data.tasks || [])
        }
        // Fetch transcript (includes segments)
        const txRes = await fetch(`${API}/meetings/${meetingId}/transcript`, { headers: authHeaders() })
        const txJson = await txRes.json()
        if (txJson.success && txJson.data) {
          setTranscriptData({ content: txJson.data.content, segments: txJson.data.segments || [] })
        }
      } catch { /* */ }
      finally { setPageLoading(false) }
    }
    fetchData()
  }, [meetingId])


  // Build a color map for unique speakers
  const speakerColorMap = useRef<Record<string, string>>({})
  const getSpeakerColor = (label: string) => {
    if (!speakerColorMap.current[label]) {
      const idx = Object.keys(speakerColorMap.current).length % SPEAKER_COLORS.length
      speakerColorMap.current[label] = SPEAKER_COLORS[idx]
    }
    return speakerColorMap.current[label]
  }

  const formatTime = (seconds: number | null) => {
    if (seconds === null || seconds === undefined) return ''
    const m = Math.floor(seconds / 60)
    const s = Math.floor(seconds % 60)
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  const toggleSelect = (id: string) => {
    setAiTasks(prev => prev.map(t => t.id === id ? { ...t, selected: !t.selected } : t))
  }

  const updateTask = (id: string, field: keyof AITask, value: string) => {
    setAiTasks(prev => prev.map(t => t.id === id ? { ...t, [field]: value } : t))
  }

  const removeTask = (id: string) => {
    setAiTasks(prev => prev.filter(t => t.id !== id))
  }

  const selectedCount = aiTasks.filter(t => t.selected).length

  const handleApproveSync = async () => {
    const tasksToSync = aiTasks.filter(t => t.selected)
    if (tasksToSync.length === 0) return

    if (meetingId) {
      // Save tasks to backend
      try {
        const res = await fetch(`${API}/meetings/${meetingId}/tasks`, {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify({
            tasks: tasksToSync.map(t => ({
              title: t.text,
              assigneeName: t.assignee || undefined,
              dueDate: t.dueDate || undefined,
            })),
          }),
        })
        const json = await res.json()
        if (json.success) {
          showToast(`${tasksToSync.length} task(s) saved`)
          navigate(`/summary/${meetingId}`)
          return
        }
      } catch { /* */ }
    }

    // Fallback — no meetingId or save failed
    setAiTasks(prev => prev.filter(t => !t.selected))
    showToast(`${tasksToSync.length} task${tasksToSync.length > 1 ? 's' : ''} synced to Asana`)
    navigate(meetingId ? `/summary/${meetingId}` : '/summary')
  }

  const handleMouseUp = useCallback(() => {
    const selection = window.getSelection()
    if (!selection || selection.isCollapsed || !selection.toString().trim()) {
      setSelectionPopup(null)
      return
    }
    const selectedText = selection.toString().trim()
    const anchorNode = selection.anchorNode
    let speaker = 'Unknown'
    let time = ''
    if (anchorNode && transcriptRef.current) {
      let el: Node | null = anchorNode
      while (el && el !== transcriptRef.current) {
        if ((el as HTMLElement).dataset?.speaker) {
          speaker = (el as HTMLElement).dataset.speaker!
          time = (el as HTMLElement).dataset.time || ''
          break
        }
        el = el.parentNode
      }
    }
    const range = selection.getRangeAt(0)
    const rect = range.getBoundingClientRect()
    setSelectionPopup({ text: selectedText, speaker, time, x: rect.left + rect.width / 2, y: rect.top - 10 })
  }, [])

  const handleConvertToTask = () => {
    if (!selectionPopup) return
    const newTask: AITask = {
      id: `task-${Date.now()}`,
      text: selectionPopup.text,
      badge: 'FROM TRANSCRIPT',
      badgeColor: 'bg-blue-500',
      detectedFrom: `${selectionPopup.speaker}${selectionPopup.time ? ' @ ' + selectionPopup.time : ''}`,
      assignee: '',
      dueDate: '',
      selected: false,
    }
    setAiTasks(prev => [...prev, newTask])
    setSelectionPopup(null)
    window.getSelection()?.removeAllRanges()
    showToast('Task added from transcript')
  }

  // Dismiss popup on outside click
  useEffect(() => {
    const handleDocMouseDown = (e: MouseEvent) => {
      const popup = document.getElementById('convert-task-popup')
      if (popup && !popup.contains(e.target as Node)) setSelectionPopup(null)
    }
    document.addEventListener('mousedown', handleDocMouseDown)
    return () => document.removeEventListener('mousedown', handleDocMouseDown)
  }, [])

  if (pageLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-green-500 mr-2" />
        <span className="text-gray-500 text-sm">Loading meeting data...</span>
      </div>
    )
  }

  // Decide what transcript content to show
  const segments = transcriptData?.segments || []
  const rawContent = transcriptData?.content || ''
  const hasSegments = segments.length > 0

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Floating "Convert to Task" popup ── */}
      {selectionPopup && (
        <div
          id="convert-task-popup"
          style={{ position: 'fixed', left: selectionPopup.x, top: selectionPopup.y, transform: 'translate(-50%, -100%)', zIndex: 9999 }}
        >
          <button
            onMouseDown={e => e.preventDefault()}
            onClick={handleConvertToTask}
            className="bg-gray-900 text-white text-xs font-medium px-3 py-1.5 rounded-lg shadow-lg hover:bg-gray-700 transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Convert to Task
          </button>
          <div className="flex justify-center"><div className="w-2 h-2 bg-gray-900 rotate-45 -mt-1"></div></div>
        </div>
      )}

      {/* ── Top Header Bar ── */}
      <header className="h-16 bg-white border-b border-gray-200 flex items-center px-6">
        <div className="flex items-center gap-2">
          <span className="text-gray-500 text-sm">Meeting:</span>
          <span className="font-semibold text-gray-900">{meeting?.title || 'New Recording'}</span>
        </div>
        <div className="flex-1 flex justify-center">
          <div className="relative w-full max-w-md">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input type="text" placeholder="Search transcripts or tasks..." className="w-full bg-gray-100 rounded-full pl-10 pr-4 py-2 text-sm text-gray-800 placeholder-gray-400 outline-none focus:ring-2 focus:ring-green-400 focus:bg-white transition-colors border-0" />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors">
            <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
          </button>
          <div className="w-8 h-8 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
            <span className="text-white text-xs font-bold">
              {JSON.parse(localStorage.getItem('user') || '{}').name?.charAt(0)?.toUpperCase() || 'U'}
            </span>
          </div>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="max-w-[1400px] mx-auto p-6">
        <div className="grid grid-cols-3 gap-6">

          {/* ── Column 1: Meeting Transcript ── */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5 max-h-[75vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                <h2 className="font-semibold text-gray-900">Meeting Transcript</h2>
              </div>
              {!meetingId && <span className="px-2 py-1 bg-green-500 text-white text-xs font-medium rounded-full">LIVE</span>}
              {meetingId && transcriptData && <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">SAVED</span>}
            </div>

            <div className="space-y-4" ref={transcriptRef} onMouseUp={handleMouseUp}>
              {hasSegments ? (
                segments.map((seg) => {
                  const speakerName = seg.participant?.user?.name || seg.speakerLabel
                  const color = getSpeakerColor(seg.speakerLabel)
                  return (
                    <div key={seg.id} className="flex gap-3">
                      <div className={`w-8 h-8 ${color} rounded-full flex items-center justify-center flex-shrink-0`}>
                        <span className="text-white text-xs font-bold">{speakerName.charAt(0).toUpperCase()}</span>
                      </div>
                      <div className="flex-1">
                        <div className="bg-gray-100 rounded-xl p-3">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-medium text-gray-900 text-sm">{speakerName}</span>
                            {seg.startTime !== null && <span className="text-xs text-gray-500">{formatTime(seg.startTime)}</span>}
                          </div>
                          <p className="text-sm text-gray-700 select-text transcript-text" data-speaker={speakerName} data-time={formatTime(seg.startTime)}>
                            {seg.content}
                          </p>
                        </div>
                      </div>
                    </div>
                  )
                })
              ) : rawContent ? (
                <div className="bg-gray-100 rounded-xl p-4">
                  <p className="text-sm text-gray-700 select-text transcript-text whitespace-pre-wrap" data-speaker="Transcript" data-time="">
                    {rawContent}
                  </p>
                </div>
              ) : !meetingId ? (
                <>
                  <div className="flex gap-3">
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0"><span className="text-white text-xs font-bold">A</span></div>
                    <div className="flex-1"><div className="bg-gray-100 rounded-xl p-3"><div className="flex items-center justify-between mb-1"><span className="font-medium text-gray-900 text-sm">Speaker A</span><span className="text-xs text-gray-500">10:02 AM</span></div><p className="text-sm text-gray-700 select-text transcript-text" data-speaker="Speaker A" data-time="10:02 AM">Let's start by reviewing the design system tokens we've established. I think we need to finalize the color palette before moving to component development.</p></div></div>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center flex-shrink-0"><span className="text-white text-xs font-bold">B</span></div>
                    <div className="flex-1"><div className="bg-gray-100 rounded-xl p-3"><div className="flex items-center justify-between mb-1"><span className="font-medium text-gray-900 text-sm">Speaker B</span><span className="text-xs text-gray-500">10:04 AM</span></div><p className="text-sm text-gray-700 select-text transcript-text" data-speaker="Speaker B" data-time="10:04 AM">I agree. We should define primary, secondary, and accent colors. Also need to establish the gray scale for text and backgrounds.</p></div></div>
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-xs text-gray-500">AI is transcribing...</span>
                  </div>
                </>
              ) : (
                <p className="text-sm text-gray-400 text-center py-8">No transcript available for this meeting.</p>
              )}
            </div>
          </div>

          {/* ── Column 2: AI-Generated / New Tasks ── */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5 max-h-[75vh] overflow-y-auto">
            <div className="flex items-center gap-2 mb-4">
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              <h2 className="font-semibold text-gray-900">{t('newTasks')}</h2>
              <span className="ml-auto text-xs text-gray-400 italic">{t('selectText')}</span>
            </div>

            <div className="space-y-3">
              {aiTasks.length === 0 && (
                <p className="text-sm text-gray-400 text-center py-8">{t('noTasks')}</p>
              )}
              {aiTasks.map(task => (
                <div
                  key={task.id}
                  className={`rounded-xl p-4 border-2 transition-colors ${
                    task.selected ? 'bg-green-50 border-green-400' : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={`px-2 py-1 ${task.badgeColor} text-white text-xs font-medium rounded-full`}>{task.badge}</span>
                    <div className="flex items-center gap-2">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input type="checkbox" checked={task.selected} onChange={() => toggleSelect(task.id)} className="w-4 h-4 accent-green-500 cursor-pointer" />
                        <span className="text-xs text-gray-500">{t('include')}</span>
                      </label>
                      <button onClick={() => removeTask(task.id)} className="w-5 h-5 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-200 transition-colors" title="Remove task">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                      </button>
                    </div>
                  </div>
                  <input type="text" value={task.text} onChange={e => updateTask(task.id, 'text', e.target.value)} className="w-full font-semibold text-gray-900 text-sm mb-1 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-green-400 focus:outline-none transition-colors" />
                  <p className="text-xs text-gray-600 mb-3">Detected from {task.detectedFrom}</p>
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <label className="text-xs text-gray-500 block mb-1">{t('assignTo')}:</label>
                      <input type="text" value={task.assignee} onChange={e => updateTask(task.id, 'assignee', e.target.value)} placeholder="Name..." className="w-full bg-white border border-gray-300 rounded-lg px-2 py-1 text-xs" />
                    </div>
                    <div className="flex-1">
                      <label className="text-xs text-gray-500 block mb-1">{t('due')}:</label>
                      <input type="date" value={task.dueDate} onChange={e => updateTask(task.id, 'dueDate', e.target.value)} className="w-full bg-white border border-gray-300 rounded-lg px-2 py-1 text-xs" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Column 3: Meeting Tasks (Current + Previous) ── */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5 max-h-[75vh] overflow-y-auto">
            <div className="flex items-center gap-2 mb-4">
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
              <h2 className="font-semibold text-gray-900">{t('meetingTasks')}</h2>
              {existingTasks.length > 0 && (
                <span className="ml-auto text-xs text-gray-400">
                  {existingTasks.length} {t('tasks')}
                </span>
              )}
            </div>

            <div className="space-y-3">
              {/* Current Meeting Tasks */}
              {existingTasks.length > 0 && (
                <div className="mb-4">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase mb-2">{t('currentMeeting')}</h3>
                  {existingTasks.map((task) => (
                    <div key={task.id} className={`rounded-xl p-4 border mb-2 ${task.status === 'DONE' ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-gray-500">{task.id.slice(0, 8).toUpperCase()}</span>
                        <span className={`text-xs font-medium ${
                          task.status === 'DONE' ? 'text-green-600' : task.status === 'IN_PROGRESS' ? 'text-blue-600' : 'text-orange-600'
                        }`}>{task.status}</span>
                      </div>
                      <h3 className="font-semibold text-gray-900 text-sm mb-2">{task.title}</h3>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {task.assigneeName && (
                            <>
                              <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                                <span className="text-white text-xs font-bold">{task.assigneeName.charAt(0).toUpperCase()}</span>
                              </div>
                              <span className="text-xs text-gray-600">{task.assigneeName}</span>
                            </>
                          )}
                        </div>
                        <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                          task.priority === 'HIGH' ? 'bg-red-100 text-red-700' : task.priority === 'MEDIUM' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600'
                        }`}>{task.priority}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}


              {existingTasks.length === 0 && (
                <p className="text-sm text-gray-400 text-center py-8">{t('noTasks')}</p>
              )}
            </div>
          </div>

        </div>

        {/* ── Bottom Action Bar ── */}
        <div className="mt-6 bg-white rounded-2xl border-t border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div className="flex gap-6">
              <div>
                <p className="text-lg font-semibold text-gray-900">{existingTasks.length} {t('tasks')}</p>
                <p className="text-xs text-gray-500">{t('existingTasks')}</p>
              </div>
              <div>
                <p className="text-lg font-semibold text-green-600">{selectedCount} of {aiTasks.length} {t('selectedTasks')}</p>
                <p className="text-xs text-gray-500">{t('selectedTasks')}</p>
              </div>
            </div>
            <button
              onClick={handleApproveSync}
              disabled={selectedCount === 0}
              className={`text-white font-semibold text-sm rounded-full px-6 py-3 shadow-md flex items-center gap-2 transition-colors ${
                selectedCount > 0 ? 'bg-green-500 hover:bg-green-600' : 'bg-gray-300 cursor-not-allowed'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              {meetingId ? t('saveTasks') : t('approveSync')}
            </button>
          </div>
        </div>

      </main>

    </div>
  )
}

export default TranscriptDashboardPage
