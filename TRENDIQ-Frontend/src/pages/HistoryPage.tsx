import React, { useState, useEffect, useCallback } from 'react'
import { Search, Users, Check, X, Calendar, Play, FileText, RefreshCw, Trash2, Loader2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useLanguage } from '../contexts/LanguageContext'

const API = 'http://localhost:4000/api/v1'
const authHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem('token')}`,
  'Content-Type': 'application/json',
})

interface Task {
  id: string
  title: string
  status: string
  priority: string
  dueDate: string | null
  assigneeName: string | null
}

interface MeetingListItem {
  id: string
  title: string
  description: string | null
  category: string | null
  date: string
  expiryDate: string | null
  status: string
  createdAt: string
  _count: { tasks: number }
  summary: { id: string } | null
  transcript: { id: string } | null
}

interface MeetingDetail {
  id: string
  title: string
  description: string | null
  date: string
  status: string
  summary: { id: string; content: string } | null
  transcript: { id: string; content: string } | null
  tasks: Task[]
}

const STATUS_BADGE: Record<string, string> = {
  PENDING: 'bg-orange-100 text-orange-700',
  APPROVED: 'bg-green-100 text-green-700',
  IN_PROGRESS: 'bg-blue-100 text-blue-700',
  DONE: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-gray-100 text-gray-700',
}

const PRIORITY_BADGE: Record<string, string> = {
  HIGH: 'bg-red-100 text-red-700',
  MEDIUM: 'bg-yellow-100 text-yellow-700',
  LOW: 'bg-gray-100 text-gray-700',
}

const HistoryPage: React.FC = () => {
  const { t, language } = useLanguage()
  const navigate = useNavigate()
  const [meetings, setMeetings] = useState<MeetingListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedMeetingId, setSelectedMeetingId] = useState<string | null>(null)
  const [detail, setDetail] = useState<MeetingDetail | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [statusFilter, setStatusFilter] = useState('')
  const [expiryFilter, setExpiryFilter] = useState<'all' | 'active' | 'expired'>('all')

  const fetchMeetings = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API}/meetings`, { headers: authHeaders() })
      const json = await res.json()
      if (json.success) setMeetings(json.data)
    } catch (err) {
      console.error('Failed to fetch meetings:', err)
    }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchMeetings() }, [fetchMeetings])

  const fetchDetail = async (id: string) => {
    setDetailLoading(true)
    try {
      const res = await fetch(`${API}/meetings/${id}`, { headers: authHeaders() })
      const json = await res.json()
      if (json.success) setDetail(json.data)
    } catch { /* */ }
    finally { setDetailLoading(false) }
  }

  const handleRowClick = (id: string) => {
    if (selectedMeetingId === id) {
      setSelectedMeetingId(null)
      setDetail(null)
    } else {
      setSelectedMeetingId(id)
      fetchDetail(id)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this meeting?')) return
    try {
      const res = await fetch(`${API}/meetings/${id}`, { method: 'DELETE', headers: authHeaders() })
      const json = await res.json()
      if (json.success) {
        if (selectedMeetingId === id) { setSelectedMeetingId(null); setDetail(null) }
        fetchMeetings()
      }
    } catch { /* */ }
  }

  const filtered = meetings.filter((m) => {
    const matchSearch = !search || m.title.toLowerCase().includes(search.toLowerCase())
    const matchStatus = !statusFilter || m.status === statusFilter
    
    // Expiry filter
    let matchExpiry = true
    if (expiryFilter === 'active') {
      matchExpiry = !m.expiryDate || new Date(m.expiryDate) > new Date()
    } else if (expiryFilter === 'expired') {
      matchExpiry = !!m.expiryDate && new Date(m.expiryDate) <= new Date()
    }
    
    return matchSearch && matchStatus && matchExpiry
  })

  const totalTasks = meetings.reduce((sum, m) => sum + m._count.tasks, 0)

  if (loading) {
    console.log('[HistoryPage] Loading state - showing loader')
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" dir={language === 'ar' ? 'rtl' : 'ltr'}>
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading history...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex" dir={language === 'ar' ? 'rtl' : 'ltr'}>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search meetings by title..."
              className="w-full pl-12 pr-4 py-3 bg-gray-100 rounded-full border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-orange-600" />
              </div>
            </div>
            <h3 className="text-gray-600 text-sm mb-1">Total Meetings</h3>
            <p className="text-3xl font-bold text-gray-900">{meetings.length}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Check className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <h3 className="text-gray-600 text-sm mb-1">Total Tasks</h3>
            <p className="text-3xl font-bold text-gray-900">{totalTasks}</p>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex gap-3 mb-8">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 outline-none focus:ring-2 focus:ring-green-400 cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
            <option value="ARCHIVED">Archived</option>
          </select>
          
          {/* Expiry Filter */}
          <select
            value={expiryFilter}
            onChange={(e) => setExpiryFilter(e.target.value as 'all' | 'active' | 'expired')}
            className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 outline-none focus:ring-2 focus:ring-green-400 cursor-pointer"
          >
            <option value="all">All Meetings</option>
            <option value="active">Active Only</option>
            <option value="expired">Expired Only</option>
          </select>
          
          <button onClick={fetchMeetings} className="p-2 bg-white border border-gray-200 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-50 transition-colors">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Meetings Table Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
          <div className="p-6">
            <div className="grid grid-cols-4 gap-4 mb-6">
              <h4 className="text-sm font-medium text-gray-600">Meeting Name</h4>
              <h4 className="text-sm font-medium text-gray-600">Date</h4>
              <h4 className="text-sm font-medium text-gray-600">Status</h4>
              <h4 className="text-sm font-medium text-gray-600 text-right">Actions</h4>
            </div>

            {loading ? (
              <div className="text-center py-16 text-sm text-gray-400">
                <Loader2 className="w-5 h-5 animate-spin inline mr-2" />Loading meetings...
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-sm text-gray-400 mb-4">
                  {meetings.length === 0 ? 'No meetings yet. Create your first meeting!' : 'No meetings match your filters.'}
                </p>
                {meetings.length === 0 && (
                  <button onClick={() => navigate('/create-meeting')} className="bg-green-500 hover:bg-green-600 text-white text-sm font-medium rounded-full px-6 py-2.5 transition-colors">
                    Create Meeting
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map((m) => (
                  <div
                    key={m.id}
                    className="grid grid-cols-4 gap-4 items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                    onClick={() => handleRowClick(m.id)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-green-600 rounded-lg flex items-center justify-center text-white font-semibold">
                        {m.title.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h5 className="text-sm font-medium text-gray-900">{m.title}</h5>
                        <p className="text-xs text-gray-500">{m.category || 'No category'}</p>
                      </div>
                    </div>
                    <div className="text-sm text-gray-600">{new Date(m.date).toLocaleDateString()}</div>
                    <div>
                      <span className={`px-2 py-1 text-[10px] font-semibold rounded-full ${STATUS_BADGE[m.status] || 'bg-gray-100 text-gray-600'}`}>
                        {m.status}
                      </span>
                    </div>
                    <div className="text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          setSelectedMeetingId(m.id)
                          setDetail(null)
                        }}
                        className={`text-xs px-3 py-1.5 rounded-lg transition-colors ${
                          selectedMeetingId === m.id
                            ? 'bg-green-500 text-white'
                            : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        View
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Detail Sidebar */}
      {selectedMeetingId && (
        <aside
          className={`bg-white border-l border-gray-200 h-screen flex-shrink-0 overflow-y-auto transition-all duration-200 ease-in-out ${
            selectedMeetingId ? 'w-80 opacity-100' : 'w-0 opacity-0'
          }`}
        >
          {selectedMeetingId && (
            <div className="w-80 p-6">

              {/* Panel Header */}
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-semibold text-gray-900">Meeting Details</h2>
                <button
                  onClick={() => { setSelectedMeetingId(null); setDetail(null) }}
                  aria-label="Close"
                  className="w-6 h-6 flex items-center justify-center hover:text-gray-600 transition-colors"
                >
                  <X className="w-4 h-4 text-gray-400" />
                </button>
              </div>

              {detailLoading ? (
                <div className="text-center py-10 text-sm text-gray-400">
                  <Loader2 className="w-5 h-5 animate-spin inline mr-2" />Loading...
                </div>
              ) : detail ? (
                <>
                  {/* Summary Section */}
                  <div className="mb-6">
                    <h3 className="text-sm font-medium text-gray-700 mb-3">Summary</h3>
                    <div className="bg-blue-50 rounded-xl p-4">
                      <p className="text-sm text-gray-700 leading-relaxed">
                        {detail.summary?.content || 'No summary generated yet.'}
                      </p>
                    </div>
                  </div>

                  {/* Tasks Section */}
                  <div className="mb-6">
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="text-sm font-medium text-gray-700">Tasks ({detail.tasks.length})</h3>
                    </div>

                    {detail.tasks.length === 0 ? (
                      <p className="text-xs text-gray-400">No tasks for this meeting.</p>
                    ) : (
                      <div className="space-y-3">
                        {detail.tasks.map((task) => (
                          <div key={task.id} className="bg-white border border-gray-200 rounded-lg p-3">
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="text-sm font-medium text-gray-900 pr-2">{task.title}</h4>
                              <span className={`px-2 py-0.5 text-[10px] font-semibold rounded-full flex-shrink-0 ${PRIORITY_BADGE[task.priority] || 'bg-gray-100 text-gray-600'}`}>{task.priority}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className={`px-1.5 py-0.5 text-[10px] font-medium rounded-full ${STATUS_BADGE[task.status] || 'bg-gray-100 text-gray-600'}`}>{task.status}</span>
                              {task.assigneeName && <span className="text-xs text-gray-500">{task.assigneeName}</span>}
                              {task.dueDate && <span className="text-xs text-gray-400">Due {new Date(task.dueDate).toLocaleDateString()}</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Bottom Button */}
                  {detail.transcript && (
                    <div className="mt-auto">
                      <button
                        onClick={() => navigate(`/transcript/${detail.id}`)}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg py-3 flex items-center justify-center gap-2 transition-colors"
                      >
                        <FileText className="w-4 h-4" />
                        Open Full Transcript
                      </button>
                    </div>
                  )}
                </>
              ) : null}

            </div>
          )}
        </aside>
      )}

    </div>
  )
}

export default HistoryPage
