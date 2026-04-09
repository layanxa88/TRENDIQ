import React, { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Edit3 } from 'lucide-react'
import ContainerLogo from '../assets/Container.svg'
import { showToast } from '../hooks/useToast'
import { useLanguage } from '../contexts/LanguageContext'

const API = 'http://localhost:4000/api/v1'
const authHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem('token')}`,
  'Content-Type': 'application/json',
})

interface TaskItem {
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
  date: string
  summary?: { content: string } | null
  tasks?: TaskItem[]
}

const PRIORITY_STYLES: Record<string, string> = {
  HIGH: 'bg-red-500',
  MEDIUM: 'bg-blue-500',
  LOW: 'bg-gray-500',
}

const AVATAR_COLORS = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-orange-500', 'bg-teal-500', 'bg-pink-500']

const MeetingSummaryPage: React.FC = () => {
  const { t, language } = useLanguage()
  const navigate = useNavigate()
  const { meetingId } = useParams<{ meetingId?: string }>()
  const [editMode, setEditMode] = useState(false)
  const [loading, setLoading] = useState(!!meetingId)

  const [meeting, setMeeting] = useState<MeetingData | null>(null)
  const [summaryText, setSummaryText] = useState('')
  const [summaryDraft, setSummaryDraft] = useState('')
  const [editingSummary, setEditingSummary] = useState(false)
  const [tasks, setTasks] = useState<TaskItem[]>([])
  const [summaryStyle, setSummaryStyle] = useState<'concise' | 'detailed' | 'action-oriented'>(
    () => (localStorage.getItem('ai_summary_style') as any) || 'concise'
  )
  const [isTranslated, setIsTranslated] = useState(false)
  const [translatedText, setTranslatedText] = useState('')

  const handleTranslate = async () => {
    if (!summaryText) return
    
    try {
      const res = await fetch(`${API}/translate`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ 
          text: summaryText,
          targetLanguage: isTranslated ? 'ar' : 'en' // Toggle between Arabic and English
        })
      })
      if (res.ok) {
        const data = await res.json()
        setTranslatedText(data.translatedText || data.translation || '')
        setIsTranslated(!isTranslated)
      }
    } catch (err) {
      console.error('Translation failed:', err)
      showToast('Translation failed')
    }
  }
  const [allSummaries, setAllSummaries] = useState<Record<string, string> | null>(null)
  const printRef = useRef<HTMLDivElement>(null)

  // Fetch meeting data
  useEffect(() => {
    if (!meetingId) return
    const fetchData = async () => {
      setLoading(true)
      try {
        const res = await fetch(`${API}/meetings/${meetingId}`, { headers: authHeaders() })
        const json = await res.json()
        if (json.success) {
          const m = json.data
          setMeeting(m)
          setTasks(m.tasks || [])
          // Parse summary: try JSON (multi-style) first, fall back to plain text
          const raw = m.summary?.content || ''
          try {
            const parsed = JSON.parse(raw)
            setAllSummaries(parsed)
            const style = localStorage.getItem('ai_summary_style') || 'concise'
            setSummaryStyle(style as any)
            setSummaryText(parsed[style] || parsed.concise || raw)
          } catch {
            setAllSummaries(null)
            setSummaryText(raw || 'No summary available for this meeting.')
          }
        }
      } catch (err) {
        console.error('Failed to load meeting:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [meetingId])

  const handleEditAll = () => setEditMode(prev => !prev)

  const startEditSummary = () => {
    setSummaryDraft(summaryText)
    setEditingSummary(true)
  }
  const saveEditSummary = () => {
    setSummaryText(summaryDraft)
    setEditingSummary(false)
    showToast('Summary updated')
  }
  const cancelEditSummary = () => setEditingSummary(false)

  const handleStyleChange = (style: 'concise' | 'detailed' | 'action-oriented') => {
    setSummaryStyle(style)
    if (allSummaries && allSummaries[style]) {
      setSummaryText(allSummaries[style])
    }
  }

  const handleSavePDF = async () => {
    const title = meeting?.title || 'Meeting Summary'
    const date = meeting?.date
      ? formatDate(meeting.date)
      : new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    const filename = `${title}.pdf`.replace(/[^a-zA-Z0-9\-_ \u0600-\u06FF]/g, '_')
    const styleLabel = summaryStyle === 'concise' ? 'Concise' : summaryStyle === 'detailed' ? 'Detailed' : 'Action Oriented'
    const pColor: Record<string, string> = { HIGH: '#dc2626', MEDIUM: '#2563eb', LOW: '#6b7280' }
    const pBg: Record<string, string> = { HIGH: '#fef2f2', MEDIUM: '#eff6ff', LOW: '#f1f5f9' }
    const avatarBgs = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981']

    const taskHTML = tasks.map((t, i) => {
      const init = t.assigneeName ? t.assigneeName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) : ''
      return `<div style="padding:14px 0;${i < tasks.length - 1 ? 'border-bottom:1px solid #f0f0f0;' : ''}">
        <table width="100%" cellpadding="0" cellspacing="0"><tr>
          <td width="30" style="vertical-align:top;padding-top:2px">
            <div style="width:18px;height:18px;border:2px solid ${t.status === 'DONE' ? '#22c55e' : '#d1d5db'};border-radius:4px;background:${t.status === 'DONE' ? '#22c55e' : '#fff'};text-align:center;line-height:16px;color:#fff;font-size:11px">${t.status === 'DONE' ? '&#10003;' : ''}</div>
          </td>
          <td style="vertical-align:top">
            <div style="font-size:13px;color:${t.status === 'DONE' ? '#9ca3af' : '#111827'};font-weight:500;${t.status === 'DONE' ? 'text-decoration:line-through;' : ''}">${t.title}</div>
            <div style="margin-top:5px">
              <span style="display:inline-block;padding:2px 10px;border-radius:10px;font-size:10px;font-weight:600;background:${pBg[t.priority] || '#f1f5f9'};color:${pColor[t.priority] || '#6b7280'}">${t.priority}</span>
              ${t.dueDate ? `<span style="margin-left:10px;font-size:11px;color:#9ca3af">Due ${formatDueDate(t.dueDate)}</span>` : ''}
            </div>
          </td>
          ${t.assigneeName ? `<td width="120" style="vertical-align:top;text-align:right">
            <table cellpadding="0" cellspacing="0" style="float:right"><tr>
              <td style="vertical-align:middle;padding-right:6px"><div style="width:24px;height:24px;border-radius:50%;background:${avatarBgs[i % 5]};text-align:center;line-height:24px;color:#fff;font-size:10px;font-weight:600">${init}</div></td>
              <td style="vertical-align:middle;font-size:11px;color:#64748b">${t.assigneeName}</td>
            </tr></table>
          </td>` : ''}
        </tr></table>
      </div>`
    }).join('')

    const html = `<div style="width:750px;font-family:Segoe UI,Roboto,Arial,sans-serif;background:#fff;color:#111">
      <div style="background:#0f172a;padding:40px 42px 30px;border-radius:0 0 20px 20px">
        <div style="font-size:26px;font-weight:800;color:#22c55e;letter-spacing:2px;margin-bottom:22px">TREND</div>
        <div style="font-size:24px;font-weight:700;color:#fff;margin-bottom:6px">${title}</div>
        <div style="font-size:12px;color:#94a3b8;margin-top:10px">${styleLabel} &nbsp;·&nbsp; ${date}${tasks.length ? ' &nbsp;·&nbsp; ' + tasks.length + ' Tasks' : ''}</div>
      </div>
      <div style="padding:30px 42px 20px">
        <div style="font-size:13px;font-weight:700;color:#0f172a;text-transform:uppercase;letter-spacing:1.2px;margin-bottom:14px">
          <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#22c55e;margin-right:8px;vertical-align:middle"></span>Meeting Summary
        </div>
        <div style="background:#f8fafc;border-left:4px solid #22c55e;border-radius:0 10px 10px 0;padding:20px 24px">
          <div style="font-size:13px;line-height:1.85;color:#374151;white-space:pre-wrap">${summaryText}</div>
        </div>
      </div>
      ${tasks.length > 0 ? `
      <div style="padding:10px 42px 24px">
        <div style="font-size:13px;font-weight:700;color:#0f172a;text-transform:uppercase;letter-spacing:1.2px;margin-bottom:14px">
          <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#3b82f6;margin-right:8px;vertical-align:middle"></span>Action Items
          <span style="float:right;font-size:11px;font-weight:400;color:#94a3b8;text-transform:none;letter-spacing:0">${tasks.filter(t => t.status === 'DONE').length}/${tasks.length} done</span>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:12px;padding:4px 20px;background:#fff">${taskHTML}</div>
      </div>` : ''}
      <div style="margin:10px 42px 0;padding:14px 0;border-top:1px solid #e5e7eb">
        <table width="100%" cellpadding="0" cellspacing="0"><tr>
          <td style="font-size:10px;color:#94a3b8"><b style="letter-spacing:1px;margin-right:6px">TREND</b> Generated ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</td>
          <td style="text-align:right;font-size:10px;color:#cbd5e1;letter-spacing:1px">CONFIDENTIAL</td>
        </tr></table>
      </div>
    </div>`

    // ── Load html2canvas and jsPDF directly (both ship with html2pdf.js) ──────
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let html2canvas: any
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let JsPDF: any
    try {
      const [h2cMod, jspdfMod] = await Promise.all([
        import('html2canvas'),
        import('jspdf'),
      ])
      html2canvas = h2cMod.default ?? h2cMod
      JsPDF = (jspdfMod as any).jsPDF ?? (jspdfMod as any).default?.jsPDF ?? (jspdfMod as any).default
    } catch (err) {
      console.error('[PDF] Failed to load libraries:', err)
      showToast('Failed to generate PDF')
      return
    }

    // ── Build off-screen capture element ─────────────────────────────────────
    // Place at document origin (top:0, left:0) so html2canvas always finds it
    // at a predictable coordinate. z-index:-1 keeps it visually behind the page.
    // Do NOT use position:fixed — html2canvas uses document coordinates, not
    // viewport coordinates, so fixed elements can be captured at wrong offsets.
    const wrap = document.createElement('div')
    wrap.style.cssText = [
      'position:absolute',
      'top:0',
      'left:0',
      'width:750px',
      'background:#fff',
      'z-index:-1',
      'pointer-events:none',
      'overflow:visible',
    ].join(';')
    wrap.innerHTML = html
    document.body.appendChild(wrap)

    try {
      // Two rAFs: first triggers layout, second triggers paint flush
      await new Promise<void>(resolve =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      )

      const elW = wrap.offsetWidth
      const elH = wrap.scrollHeight || wrap.offsetHeight
      if (!elW || !elH) {
        showToast('Failed to generate PDF: content not rendered')
        return
      }

      const canvas = await html2canvas(wrap, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        // Match element exactly so html2canvas does not clip or pad
        width: elW,
        height: elH,
        windowWidth: elW,
        // Element is at document origin so scroll offsets are both 0
        scrollX: 0,
        scrollY: 0,
        logging: false,
      })

      if (canvas.width === 0 || canvas.height === 0) {
        showToast('Failed to generate PDF: canvas is empty')
        return
      }

      // Lightweight blank-check: sample a few interior pixels; if all are
      // fully white (255,255,255,255) the capture almost certainly failed.
      const ctx = canvas.getContext('2d')
      if (ctx) {
        const sample = ctx.getImageData(canvas.width >> 1, canvas.height >> 2, 4, 4)
        const allWhite = sample.data.every((v: number, i: number) => (i % 4 === 3 ? v === 255 : v === 255))
        if (allWhite) {
          console.warn('[PDF] Sampled pixels are all white — canvas may be blank')
        }
      }

      // ── Build PDF with jsPDF, add extra pages if content overflows ──────────
      const pdf = new JsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' })
      const pageW = pdf.internal.pageSize.getWidth()
      const pageH = pdf.internal.pageSize.getHeight()
      const imgData = canvas.toDataURL('image/jpeg', 0.95)
      const imgW = pageW
      const imgH = (canvas.height * pageW) / canvas.width

      let remaining = imgH
      let yOffset = 0

      pdf.addImage(imgData, 'JPEG', 0, yOffset, imgW, imgH)
      remaining -= pageH

      while (remaining > 0) {
        yOffset = remaining - imgH
        pdf.addPage()
        pdf.addImage(imgData, 'JPEG', 0, yOffset, imgW, imgH)
        remaining -= pageH
      }

      pdf.save(filename)
      showToast('PDF saved successfully!')
    } catch (err) {
      console.error('[PDF] Generation failed:', err)
      showToast('Failed to generate PDF')
    } finally {
      if (document.body.contains(wrap)) document.body.removeChild(wrap)
    }
  }

  const handleApprove = async () => {
    if (meetingId) {
      try {
        await fetch(`${API}/meetings/${meetingId}`, {
          method: 'PUT',
          headers: authHeaders(),
          body: JSON.stringify({ status: 'COMPLETED' }),
        })
      } catch (err) {
        console.error('Failed to approve meeting:', err)
      }
    }
    showToast('Summary approved!')
    navigate('/dashboard')
  }

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    } catch { return dateStr }
  }

  const formatDueDate = (dateStr: string | null) => {
    if (!dateStr) return ''
    try {
      return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    } catch { return '' }
  }

  // Get unique speakers from tasks
  const speakers = [...new Set(tasks.map(t => t.assigneeName).filter(Boolean))] as string[]

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center">
        <div className="flex items-center gap-2">
          <svg className="w-5 h-5 animate-spin text-green-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span className="text-gray-500 text-sm">Loading meeting summary...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F5F7FA]" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      
      {/* Header with TREND logo */}
      <header className="pt-8 pb-6">
        <div className="text-center">
          <Link to="/dashboard">
            <img src={ContainerLogo} alt="TREND" className="h-8 mx-auto" />
          </Link>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-5xl mx-auto px-6 pb-8" ref={printRef}>
        
        {/* Title section with metadata */}
        <div className="flex items-center justify-between mb-8">
          
          {/* Left side - Title and metadata */}
          <div className="flex-1">
            <h1 className="text-[23px] font-semibold text-[#1a2b4f] mb-3">
              {meeting?.title || t('summary')}
            </h1>
            
            <div className="flex items-center gap-4">
              {/* Calendar icon and date */}
              <div className="flex items-center gap-2 text-gray-600 text-sm">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span>{meeting?.date ? formatDate(meeting.date) : 'Today'}</span>
              </div>
              
              {/* Participant avatars from speakers */}
              {speakers.length > 0 && (
                <div className="flex -space-x-2">
                  {speakers.map((name, i) => (
                    <div key={name} className={`w-7 h-7 ${AVATAR_COLORS[i % AVATAR_COLORS.length]} rounded-full border-2 border-white flex items-center justify-center`}>
                      <span className="text-white text-xs font-medium">
                        {name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right side - Action buttons */}
          <div className="flex gap-3">
            <button 
              onClick={handleEditAll}
              className={`flex items-center gap-2 px-4 py-2 border rounded-lg text-sm transition-colors ${
                editMode 
                  ? 'bg-green-500 border-green-500 text-white hover:bg-green-600' 
                  : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Edit All
            </button>
            <button 
              onClick={() => console.log('Export clicked')}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Export
            </button>
          </div>
        </div>

        {/* Section 1: AI-Generated Summary */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <h2 className="text-[16px] font-semibold text-[#1a2b4f]">{t('aiGeneratedSummary')}</h2>
            </div>
            <span className="text-xs text-gray-500">{t('editableContent')}</span>
          </div>

          {/* Style switcher tabs */}
          {allSummaries && (
            <div className="flex gap-2 mb-4">
              {([
                { key: 'concise', label: 'Concise' },
                { key: 'detailed', label: 'Detailed' },
                { key: 'action-oriented', label: 'Action Oriented' },
              ] as const).map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => handleStyleChange(key)}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    summaryStyle === key
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          {/* Summary card */}
          <div
            className="bg-white rounded-[16px] shadow-sm p-6"
            style={{
              border: editingSummary || editMode
                ? '1.5px solid #22c55e'
                : '1.5px solid transparent',
              transition: 'border-color 180ms ease',
            }}
          >
            <div className="flex items-start justify-between">
              <h3 className="text-[16px] font-semibold text-[#1a2b4f] mb-2">Meeting Summary</h3>
              {!editingSummary && !editMode && (
                <div className="flex gap-2">
                  <button
                    onClick={handleTranslate}
                    className="text-gray-400 hover:text-blue-600 transition-colors"
                    title={isTranslated ? 'Show Original' : 'Translate'}
                  >
                    <span className="text-xs font-medium">{isTranslated ? '🔄 Original' : '🌐 Translate'}</span>
                  </button>
                  <button
                    onClick={startEditSummary}
                    className="text-gray-400 hover:text-green-600 transition-colors"
                    title="Edit"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
            {editingSummary || editMode ? (
              <>
                <textarea
                  value={editMode ? summaryText : summaryDraft}
                  onChange={e =>
                    editMode ? setSummaryText(e.target.value) : setSummaryDraft(e.target.value)
                  }
                  rows={5}
                  autoFocus={editingSummary}
                  className="w-full text-gray-600 text-sm leading-relaxed resize-none bg-transparent border-none outline-none p-0"
                />
                {!editMode && (
                  <div className="flex justify-end gap-2 mt-3" style={{ transition: 'opacity 180ms ease' }}>
                    <button
                      onClick={cancelEditSummary}
                      className="px-3 py-1 text-xs text-gray-500 hover:text-gray-700 border border-gray-200 rounded-lg transition-colors btn-interactive"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={saveEditSummary}
                      className="px-3 py-1 text-xs text-white bg-green-500 hover:bg-green-600 rounded-lg transition-colors btn-interactive"
                    >
                      Save
                    </button>
                  </div>
                )}
              </>
            ) : (
              <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-wrap">{summaryText}</p>
            )}
          </div>
        </section>

        {/* Section 2: Action Items & Task List */}
        <section className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <svg className="w-5 h-5 text-[#1a2b4f]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
            <h2 className="text-[16px] font-semibold text-[#1a2b4f]">Action Items & Task List</h2>
          </div>

          {/* Task list card */}
          <div className="bg-white rounded-[16px] shadow-sm p-6">
            <div className="space-y-4">
              {tasks.length > 0 ? tasks.map((task, i) => (
                <div key={task.id} className={`flex items-center justify-between py-3 ${i < tasks.length - 1 ? 'border-b border-gray-100' : ''}`}>
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={task.status === 'DONE'}
                      onChange={() => {}}
                      className="w-4 h-4 text-blue-600 rounded border-gray-300"
                    />
                    <span className={`text-sm ${task.status === 'DONE' ? 'text-gray-400 line-through' : 'text-gray-800'}`}>
                      {task.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-1 text-xs font-medium text-white rounded ${PRIORITY_STYLES[task.priority] || 'bg-gray-500'}`}>
                      {task.priority}
                    </span>
                    {task.assigneeName && (
                      <div className="flex items-center gap-2">
                        <div className={`w-6 h-6 ${AVATAR_COLORS[speakers.indexOf(task.assigneeName) % AVATAR_COLORS.length] || 'bg-blue-500'} rounded-full flex items-center justify-center`}>
                          <span className="text-white text-xs font-medium">
                            {task.assigneeName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)}
                          </span>
                        </div>
                        <span className="text-sm text-gray-600">{task.assigneeName}</span>
                      </div>
                    )}
                    {task.dueDate && (
                      <span className="text-sm text-gray-500">{formatDueDate(task.dueDate)}</span>
                    )}
                  </div>
                </div>
              )) : (
                <p className="text-sm text-gray-400 text-center py-4">No tasks assigned for this meeting yet.</p>
              )}
            </div>
          </div>
        </section>

        {/* Bottom Action Bar */}
        <div className="bg-white rounded-[16px] shadow-sm p-4 flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-600 text-sm hover:text-gray-800"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>
          <div className="flex items-center gap-3">
            <button
              onClick={handleSavePDF}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 btn-interactive"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Save as PDF
            </button>
            <button 
              onClick={handleApprove}
              className="flex items-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg text-sm font-medium btn-interactive"
            >
              Approve & Go Home
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>
          </div>
        </div>

      </main>
    </div>
  )
}

export default MeetingSummaryPage
