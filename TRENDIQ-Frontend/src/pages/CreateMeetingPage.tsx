import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bell, User, Calendar, Clock, Users, X, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react'
import ContainerLogo from '../assets/Container.svg'
import { useLanguage } from '../contexts/LanguageContext'

const FORM_STORAGE_KEY = 'meetingSetupForm'

const API = 'http://localhost:4000/api/v1'

// Helper to get only meeting title from localStorage
const getInitialState = () => {
  try {
    const saved = localStorage.getItem('meetingSetupForm')
    if (saved) {
      const parsed = JSON.parse(saved)
      // Only return meeting title, everything else should be empty/default
      return {
        meetingTitle: parsed.meetingTitle || '',
      }
    }
  } catch { /* */ }
  return null
}

const CreateMeetingPage: React.FC = () => {
  const { t, language } = useLanguage()
  const now = new Date()
  const navigate = useNavigate()
  const savedState = getInitialState()
  
  // Initialize state - only meetingTitle from localStorage, others default
  const [currentMonth, setCurrentMonth] = useState(now.getMonth())
  const [currentYear, setCurrentYear] = useState(now.getFullYear())
  const [selectedDate, setSelectedDate] = useState(now.getDate())
  const [startTime, setStartTime] = useState('09:00')
  const [endTime, setEndTime] = useState('10:00')
  const [aiEnabled, setAiEnabled] = useState(true)
  const [attendees, setAttendees] = useState<string[]>([])
  const [newAttendee, setNewAttendee] = useState('')
  const [meetingTitle, setMeetingTitle] = useState(savedState?.meetingTitle ?? '')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('')
  const [isCustomCategory, setIsCustomCategory] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  // Save only meetingTitle to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem(FORM_STORAGE_KEY, JSON.stringify({ meetingTitle }))
  }, [meetingTitle])

  // Load only meetingTitle from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(FORM_STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed.meetingTitle) {
          setMeetingTitle(parsed.meetingTitle)
        }
      }
    } catch { /* */ }
  }, [])
  
  // Clear form data after successful creation
  const clearSavedForm = () => {
    localStorage.removeItem(FORM_STORAGE_KEY)
  }

  const removeAttendee = (index: number) => {
    setAttendees(attendees.filter((_, i) => i !== index))
  }

  const addAttendee = () => {
    if (newAttendee.trim() && !attendees.includes(newAttendee.trim())) {
      setAttendees([...attendees, newAttendee.trim()])
      setNewAttendee('')
    }
  }

  const getDaysInMonth = () => {
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate()
    const firstDay = new Date(currentYear, currentMonth, 1).getDay()
    const days: (number | null)[] = Array(firstDay).fill(null)
    for (let i = 1; i <= daysInMonth; i++) days.push(i)
    return days
  }

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

  const prevMonth = () => {
    if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear((y: number) => y - 1) }
    else setCurrentMonth((m: number) => m - 1)
  }
  const nextMonth = () => {
    if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear((y: number) => y + 1) }
    else setCurrentMonth((m: number) => m + 1)
  }

  const handleCreate = async () => {
    if (!meetingTitle.trim()) { setError(t('meetingRequired')); return }
    if (!category.trim()) { setError(t('categoryRequired')); return }
    setError(''); setLoading(true)
    try {
      const [hours, minutes] = startTime.split(':').map(Number)
      const meetingDate = new Date(currentYear, currentMonth, selectedDate, hours, minutes)
      const res = await fetch(`${API}/meetings`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: meetingTitle.trim(),
          description: description.trim() || undefined,
          category: category || undefined,
          date: meetingDate.toISOString(),
        }),
      })
      const json = await res.json()
      if (json.success) {
        clearSavedForm() // Clear saved form after successful creation
        navigate('/dashboard')
      } else {
        setError(json.message || 'Failed to create meeting')
      }
    } catch {
      setError('Could not connect to server')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F6F7F9' }} dir={language === 'ar' ? 'rtl' : 'ltr'}>
      
      {/* Top Navigation Header */}
      <header className="bg-white border-b" style={{ height: '70px', borderBottomColor: '#E5E7EB' }}>
        <div className="flex items-center justify-between h-full px-10" style={{ paddingLeft: '40px', paddingRight: '40px' }}>
          <div className="flex items-center gap-2">
            <Link to="/dashboard">
              <img src={ContainerLogo} alt="TREND" style={{ height: '32px' }} />
            </Link>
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
      </header>

      {/* Page Title Section */}
      <div className="text-center pt-8" style={{ marginTop: '30px' }}>
        <h1 className="font-bold" style={{ fontSize: '32px', color: '#1E3A8A' }}>{t('setupMeeting')}</h1>
        <p className="mt-1" style={{ fontSize: '14px', color: '#6B7280', marginTop: '6px' }}>
          {t('setupMeetingDesc')}
        </p>
      </div>

      {/* Main Setup Card */}
      <div className="flex justify-center px-4">
        <div className="w-full bg-white shadow-sm" style={{ 
          maxWidth: '720px', 
          borderRadius: '16px', 
          padding: '32px',
          marginTop: '30px'
        }}>
          
          {/* Meeting Title Field */}
          <div style={{ marginBottom: '24px' }}>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center" style={{ width: '16px', height: '16px' }}>
                <div className="w-2 h-2 bg-white rounded-full"></div>
              </div>
              <span style={{ fontSize: '14px', color: '#374151' }}>{t('meetingTitle')}</span>
            </div>
            <input
              type="text"
              value={meetingTitle}
              onChange={(e) => setMeetingTitle(e.target.value)}
              style={{
                height: '42px',
                border: '1px solid #E5E7EB',
                borderRadius: '10px',
                paddingLeft: '14px',
                paddingRight: '14px',
                backgroundColor: 'white',
                width: '100%',
                outline: 'none'
              }}
            />
          </div>

          {/* Meeting Category */}
          <div style={{ marginBottom: '24px' }}>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center" style={{ width: '16px', height: '16px' }}>
                <svg className="w-2 h-2 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z" />
                </svg>
              </div>
              <span style={{ fontSize: '14px', color: '#374151' }}>{t('category')} <span style={{ color: '#EF4444' }}>*</span></span>
            </div>
            {isCustomCategory ? (
              <div className="flex gap-2">
                <input
                  type="text"
                  autoFocus
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder={t('typeCategoryName')}
                  style={{
                    height: '42px',
                    border: '1px solid #E5E7EB',
                    borderRadius: '10px',
                    paddingLeft: '14px',
                    paddingRight: '14px',
                    backgroundColor: 'white',
                    width: '100%',
                    outline: 'none',
                  }}
                />
                <button
                  onClick={() => { setIsCustomCategory(false); setCategory('') }}
                  style={{
                    height: '42px',
                    border: '1px solid #E5E7EB',
                    borderRadius: '10px',
                    paddingLeft: '12px',
                    paddingRight: '12px',
                    backgroundColor: 'white',
                    color: '#6B7280',
                    fontSize: '13px',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {t('cancel')}
                </button>
              </div>
            ) : (
              <select
                value={category}
                onChange={(e) => {
                  if (e.target.value === '__custom__') {
                    setIsCustomCategory(true)
                    setCategory('')
                  } else {
                    setCategory(e.target.value)
                  }
                }}
                style={{
                  height: '42px',
                  border: '1px solid #E5E7EB',
                  borderRadius: '10px',
                  paddingLeft: '14px',
                  paddingRight: '36px',
                  backgroundColor: 'white',
                  width: '100%',
                  outline: 'none',
                  color: category ? '#374151' : '#9CA3AF',
                  cursor: 'pointer',
                  appearance: 'none',
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239CA3AF' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'right 14px center',
                }}
              >
                <option value="" disabled>{t('selectCategoryPlaceholder')}</option>
                <option value="Daily Standup">{t('dailyStandup')}</option>
                <option value="CEO Meeting">{t('ceoMeeting')}</option>
                <option value="Cross Department">{t('crossDepartment')}</option>
                <option value="Sprint Planning">{t('sprintPlanning')}</option>
                <option value="1:1 Meeting">{t('oneOnOneMeeting')}</option>
                <option value="Client Meeting">{t('clientMeeting')}</option>
                <option value="__custom__">{t('addCustomCategory')}</option>
              </select>
            )}
          </div>

          {/* Date + Time Section */}
          <div className="flex" style={{ gap: '24px', marginBottom: '24px' }}>
            {/* Left Column — Calendar */}
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center" style={{ width: '16px', height: '16px' }}>
                  <Calendar className="w-2 h-2 text-white" />
                </div>
                <span style={{ fontSize: '14px', color: '#374151' }}>{t('selectDate')}</span>
              </div>
              <div style={{ 
                border: '1px solid #E5E7EB', 
                borderRadius: '12px', 
                padding: '16px',
                backgroundColor: 'white'
              }}>
                <div className="flex items-center justify-between mb-4">
                  <button onClick={prevMonth} className="text-gray-400 hover:text-gray-600">
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <h3 className="font-semibold text-gray-900">{monthNames[currentMonth]} {currentYear}</h3>
                  <button onClick={nextMonth} className="text-gray-400 hover:text-gray-600">
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
                <div className="grid grid-cols-7 gap-1 text-center">
                  {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
                    <div key={i} className="text-xs text-gray-500 font-medium py-1">{day}</div>
                  ))}
                  {getDaysInMonth().map((day, i) => (
                    <button
                      key={i}
                      className={`text-sm py-1 rounded ${
                        day === null ? '' :
                        day === selectedDate
                          ? 'bg-green-500 text-white'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                      onClick={() => day && setSelectedDate(day)}
                      disabled={day === null}
                    >
                      {day ?? ''}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column — Time Selectors */}
            <div className="flex-1">
              {/* Start Time */}
              <div style={{ marginBottom: '20px' }}>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center" style={{ width: '16px', height: '16px' }}>
                    <Clock className="w-2 h-2 text-white" />
                  </div>
                  <span style={{ fontSize: '14px', color: '#374151' }}>{t('startTime')}</span>
                </div>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  style={{
                    height: '42px',
                    border: '1px solid #E5E7EB',
                    borderRadius: '10px',
                    backgroundColor: 'white',
                    width: '100%',
                    paddingLeft: '14px',
                    paddingRight: '14px',
                    outline: 'none'
                  }}
                />
              </div>

              {/* End Time */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center" style={{ width: '16px', height: '16px' }}>
                    <Clock className="w-2 h-2 text-white" />
                  </div>
                  <span style={{ fontSize: '14px', color: '#374151' }}>{t('endTime')}</span>
                </div>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  style={{
                    height: '42px',
                    border: '1px solid #E5E7EB',
                    borderRadius: '10px',
                    backgroundColor: 'white',
                    width: '100%',
                    paddingLeft: '14px',
                    paddingRight: '14px',
                    outline: 'none'
                  }}
                />
              </div>

              {/* Description */}
              <div style={{ marginTop: '20px' }}>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center" style={{ width: '16px', height: '16px' }}>
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  </div>
                  <span style={{ fontSize: '14px', color: '#374151' }}>{t('description')} ({t('optional')})</span>
                </div>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t('whatMeetingAbout')}
                  rows={3}
                  style={{
                    border: '1px solid #E5E7EB',
                    borderRadius: '10px',
                    backgroundColor: 'white',
                    width: '100%',
                    paddingLeft: '14px',
                    paddingRight: '14px',
                    paddingTop: '10px',
                    outline: 'none',
                    resize: 'none',
                  }}
                />
              </div>
            </div>
          </div>

          {/* Attendees Section */}
          <div style={{ marginBottom: '24px' }}>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center" style={{ width: '16px', height: '16px' }}>
                <Users className="w-2 h-2 text-white" />
              </div>
              <span style={{ fontSize: '14px', color: '#374151' }}>{t('attendees')}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {attendees.map((attendee, index) => (
                <span key={index} className="inline-flex items-center gap-2 bg-green-100 text-green-800 text-xs font-medium rounded-full px-3 py-1.5">
                  <span className="w-5 h-5 bg-green-600 rounded-full flex items-center justify-center text-white text-[10px] font-bold">
                    {attendee.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                  </span>
                  {attendee}
                  <button 
                    onClick={() => removeAttendee(index)}
                    className="hover:text-green-600 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              <input
                type="text"
                value={newAttendee}
                onChange={(e) => setNewAttendee(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addAttendee() } }}
                placeholder={t('addAttendee')}
                className="text-xs text-gray-700 bg-transparent outline-none border-b border-gray-300 focus:border-green-500 px-1 py-1 w-40 transition-colors"
              />
            </div>
          </div>

          {/* AI Smart Features Card */}
          <div className="bg-green-50 rounded-xl p-4 flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-green-500 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <p className="font-semibold text-gray-900 text-sm">{t('aiSmartFeatures')}</p>
                <p className="text-xs text-gray-600">{t('enableSmartTranscriptionTaskExtraction')}</p>
              </div>
            </div>
            {/* Toggle switch */}
            <button
              onClick={() => setAiEnabled(!aiEnabled)}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                aiEnabled ? 'bg-green-500' : 'bg-gray-300'
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                  aiEnabled ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 bg-red-50 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">
              {error}
            </div>
          )}

          {/* Bottom Buttons */}
          <div className="flex justify-end" style={{ gap: '12px' }}>
            <button 
              onClick={() => navigate('/')}
              style={{
                height: '42px',
                borderRadius: '12px',
                backgroundColor: '#F3F4F6',
                color: '#374151',
                padding: '0 20px',
                fontSize: '14px',
                fontWeight: '500',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              {t('cancel')}
            </button>
            <button 
              onClick={handleCreate}
              disabled={loading}
              className="bg-green-500 hover:bg-green-600 disabled:opacity-60 text-white font-semibold text-sm rounded-full px-8 py-3 shadow-md transition-colors flex items-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? t('loading') : t('createMeetingBtn')}
            </button>
          </div>

        </div>
      </div>
    </div>
  )
}

export default CreateMeetingPage