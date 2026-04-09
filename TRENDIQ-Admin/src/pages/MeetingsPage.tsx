import React, { useEffect, useState, useCallback } from 'react'
import {
  Calendar, Search, ChevronLeft, ChevronRight, Trash2,
  RefreshCw, Clock, Users, CheckSquare, FileText, BookOpen,
  FolderOpen, Tag,
} from 'lucide-react'

const API = 'http://localhost:4000/api/v1'
const authHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'application/json' })

const STATUS_COLORS: Record<string, string> = {
  DRAFT: 'bg-gray-100 text-gray-700', IN_PROGRESS: 'bg-blue-100 text-blue-700',
  COMPLETED: 'bg-green-100 text-green-700', ARCHIVED: 'bg-amber-100 text-amber-700',
}
const STATUSES = ['DRAFT', 'IN_PROGRESS', 'COMPLETED', 'ARCHIVED']

// Meeting Categories
const CATEGORIES = [
  'Daily Standup',
  'CEO Meeting', 
  'Cross Department',
  'Sprint Planning',
  '1:1 Meeting',
  'Client Meeting',
]

const CATEGORY_COLORS: Record<string, string> = {
  'Daily Standup': 'bg-purple-100 text-purple-700',
  'CEO Meeting': 'bg-red-100 text-red-700',
  'Cross Department': 'bg-blue-100 text-blue-700',
  'Sprint Planning': 'bg-green-100 text-green-700',
  '1:1 Meeting': 'bg-pink-100 text-pink-700',
  'Client Meeting': 'bg-orange-100 text-orange-700',
}

interface MeetingRow {
  id: string; title: string; description: string | null; status: string; date: string; createdAt: string
  user: { id: string; name: string; email: string }
  _count: { tasks: number; participants: number }
  transcript: { id: string } | null
  summary: { id: string } | null
}

interface MeetingsResponse {
  meetings: MeetingRow[]; total: number; page: number; limit: number; totalPages: number
}

const MeetingsPage: React.FC = () => {
  const [data, setData] = useState<MeetingsResponse | null>(null)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const [editingCategory, setEditingCategory] = useState<string | null>(null)

  const fetchMeetings = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: String(page), limit: '10', search, status: statusFilter, category: categoryFilter })
      const res = await fetch(`${API}/admin/meetings?${params}`, { headers: authHeaders() })
      const json = await res.json()
      if (json.success) setData(json.data)
    } catch { /* */ }
    finally { setLoading(false) }  
  }, [page, search, statusFilter, categoryFilter])

  useEffect(() => { fetchMeetings() }, [fetchMeetings])

  // Load categories from localStorage (sync with frontend)
  const getMeetingCategory = (meetingId: string): string => {
    const categories = JSON.parse(localStorage.getItem('meetingCategories') || '{}')
    return categories[meetingId] || ''
  }

  const setMeetingCategory = (meetingId: string, category: string) => {
    const categories = JSON.parse(localStorage.getItem('meetingCategories') || '{}')
    if (category) {
      categories[meetingId] = category
    } else {
      delete categories[meetingId]
    }
    localStorage.setItem('meetingCategories', JSON.stringify(categories))
    fetchMeetings()
  }

  const handleStatusChange = async (meetingId: string, status: string) => {
    setActionLoading(meetingId)
    try {
      await fetch(`${API}/admin/meetings/${meetingId}/status`, {
        method: 'PATCH', headers: authHeaders(), body: JSON.stringify({ status }),
      })
      fetchMeetings()
    } catch { /* */ }
    finally { setActionLoading(null) }
  }

  const handleDelete = async (meetingId: string) => {
    setActionLoading(meetingId)
    try {
      const res = await fetch(`${API}/admin/meetings/${meetingId}`, { method: 'DELETE', headers: authHeaders() })
      const json = await res.json()
      if (json.success) { setConfirmDelete(null); fetchMeetings() }
    } catch { /* */ }
    finally { setActionLoading(null) }
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-[#1a2b4f]">Meeting Management</h1>
          <p className="text-sm text-gray-500 mt-1">View and manage all meetings across the platform.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <FolderOpen className="w-4 h-4" />
            <select 
              value={categoryFilter}
              onChange={(e) => { setCategoryFilter(e.target.value); setPage(1) }}
              className="bg-transparent outline-none cursor-pointer"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Calendar className="w-4 h-4" />
            {data?.total || 0} total meetings
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input type="text" placeholder="Search by title or owner..."
              value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-400 outline-none focus:ring-2 focus:ring-green-400 focus:bg-white transition-colors" />
          </div>
          <select value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(1) }}
            className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 outline-none focus:ring-2 focus:ring-green-400 cursor-pointer">
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
            className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 outline-none focus:ring-2 focus:ring-green-400 cursor-pointer">
            <option value="">All Statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
          </select>
          <button onClick={fetchMeetings} className="p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-6 py-3">Meeting</th>
                <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-6 py-3">Category</th>
                <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-6 py-3">Owner</th>
                <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-6 py-3">Status</th>
                <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-6 py-3">Details</th>
                <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-6 py-3">Date</th>
                <th className="text-right text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="text-center py-16 text-sm text-gray-400"><RefreshCw className="w-4 h-4 animate-spin inline mr-2" />Loading...</td></tr>
              ) : data?.meetings.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-16 text-sm text-gray-400">No meetings found</td></tr>
              ) : data?.meetings.map((m) => (
                <tr key={m.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium text-gray-900 truncate max-w-[200px]">{m.title}</p>
                    {m.description && <p className="text-xs text-gray-500 truncate max-w-[200px]">{m.description}</p>}
                  </td>
                  <td className="px-6 py-4">
                    {editingCategory === m.id ? (
                      <select 
                        autoFocus
                        value={getMeetingCategory(m.id)}
                        onChange={(e) => { setMeetingCategory(m.id, e.target.value); setEditingCategory(null) }}
                        onBlur={() => setEditingCategory(null)}
                        className="text-[11px] font-semibold px-2 py-1 rounded-lg bg-white border border-green-400 text-gray-700 outline-none"
                      >
                        <option value="">No Category</option>
                        {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    ) : (
                      <button
                        onClick={() => setEditingCategory(m.id)}
                        className={`text-[11px] font-semibold px-2 py-1 rounded-lg transition-colors ${
                          getMeetingCategory(m.id) 
                            ? CATEGORY_COLORS[getMeetingCategory(m.id)] || 'bg-gray-100 text-gray-700'
                            : 'bg-gray-50 text-gray-400 hover:bg-gray-100'
                        }`}
                      >
                        <span className="flex items-center gap-1">
                          <Tag className="w-3 h-3" />
                          {getMeetingCategory(m.id) || 'Set Category'}
                        </span>
                      </button>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-900">{m.user.name}</p>
                    <p className="text-xs text-gray-500">{m.user.email}</p>
                  </td>
                  <td className="px-6 py-4">
                    <select value={m.status} onChange={(e) => handleStatusChange(m.id, e.target.value)}
                      disabled={actionLoading === m.id}
                      className="text-[11px] font-semibold px-2 py-1 rounded-lg bg-gray-50 border border-gray-200 text-gray-700 outline-none cursor-pointer hover:bg-gray-100 transition-colors">
                      {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                    </select>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3 text-xs text-gray-500">
                      <span className="flex items-center gap-1" title="Tasks"><CheckSquare className="w-3 h-3" />{m._count.tasks}</span>
                      <span className="flex items-center gap-1" title="Participants"><Users className="w-3 h-3" />{m._count.participants}</span>
                      {m.transcript && <span className="flex items-center gap-1 text-green-600" title="Has transcript"><FileText className="w-3 h-3" /></span>}
                      {m.summary && <span className="flex items-center gap-1 text-blue-600" title="Has summary"><BookOpen className="w-3 h-3" /></span>}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-500 flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-gray-400" />{new Date(m.date).toLocaleDateString()}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end">
                      {confirmDelete === m.id ? (
                        <div className="flex items-center gap-1">
                          <button onClick={() => handleDelete(m.id)} disabled={actionLoading === m.id}
                            className="px-2.5 py-1 bg-red-500 text-white text-[11px] font-medium rounded-lg hover:bg-red-600 transition-colors">
                            {actionLoading === m.id ? '...' : 'Delete'}
                          </button>
                          <button onClick={() => setConfirmDelete(null)}
                            className="px-2.5 py-1 bg-gray-100 text-gray-600 text-[11px] font-medium rounded-lg hover:bg-gray-200 transition-colors">Cancel</button>
                        </div>
                      ) : (
                        <button onClick={() => setConfirmDelete(m.id)}
                          className="p-2 rounded-lg text-red-500 hover:bg-red-50 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
            <p className="text-xs text-gray-500">Page {data.page} of {data.totalPages} · {data.total} meetings</p>
            <div className="flex items-center gap-1.5">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={data.page <= 1}
                className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: Math.min(data.totalPages, 5) }, (_, i) => i + 1).map((p) => (
                <button key={p} onClick={() => setPage(p)}
                  className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors ${p === data.page ? 'bg-green-500 text-white' : 'text-gray-500 hover:bg-gray-50'}`}>{p}</button>
              ))}
              <button onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))} disabled={data.page >= data.totalPages}
                className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default MeetingsPage
