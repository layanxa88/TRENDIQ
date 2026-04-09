import React, { useEffect, useState, useCallback } from 'react'
import {
  CheckSquare, Search, ChevronLeft, ChevronRight, Trash2,
  RefreshCw, Clock,
} from 'lucide-react'

const API = 'http://localhost:4000/api/v1'
const authHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'application/json' })

const TASK_STATUSES = ['PENDING', 'APPROVED', 'IN_PROGRESS', 'DONE', 'CANCELLED']
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH']

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-700', APPROVED: 'bg-emerald-100 text-emerald-700',
  IN_PROGRESS: 'bg-blue-100 text-blue-700', DONE: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
}
const PRIORITY_COLORS: Record<string, string> = {
  LOW: 'bg-gray-200 text-gray-700', MEDIUM: 'bg-blue-100 text-blue-700', HIGH: 'bg-red-100 text-red-700',
}

interface TaskRow {
  id: string; title: string; description: string | null; assigneeName: string | null
  status: string; priority: string; dueDate: string | null; approved: boolean
  createdAt: string
  meeting: { id: string; title: string; user: { name: string } }
}

interface TasksResponse {
  tasks: TaskRow[]; total: number; page: number; limit: number; totalPages: number
}

const TasksPage: React.FC = () => {
  const [data, setData] = useState<TasksResponse | null>(null)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  const fetchTasks = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: String(page), limit: '10', search, status: statusFilter, priority: priorityFilter })
      const res = await fetch(`${API}/admin/tasks?${params}`, { headers: authHeaders() })
      const json = await res.json()
      if (json.success) setData(json.data)
    } catch { /* */ }
    finally { setLoading(false) }
  }, [page, search, statusFilter, priorityFilter])

  useEffect(() => { fetchTasks() }, [fetchTasks])

  const handleStatusChange = async (taskId: string, status: string) => {
    setActionLoading(taskId)
    try {
      await fetch(`${API}/admin/tasks/${taskId}/status`, {
        method: 'PATCH', headers: authHeaders(), body: JSON.stringify({ status }),
      })
      fetchTasks()
    } catch { /* */ }
    finally { setActionLoading(null) }
  }

  const handleDelete = async (taskId: string) => {
    setActionLoading(taskId)
    try {
      const res = await fetch(`${API}/admin/tasks/${taskId}`, { method: 'DELETE', headers: authHeaders() })
      const json = await res.json()
      if (json.success) { setConfirmDelete(null); fetchTasks() }
    } catch { /* */ }
    finally { setActionLoading(null) }
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-[#1a2b4f]">Task Management</h1>
          <p className="text-sm text-gray-500 mt-1">View and manage all tasks across all meetings.</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <CheckSquare className="w-4 h-4" />
          {data?.total || 0} total tasks
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input type="text" placeholder="Search by title or assignee..."
              value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-400 outline-none focus:ring-2 focus:ring-green-400 focus:bg-white transition-colors" />
          </div>
          <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
            className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 outline-none focus:ring-2 focus:ring-green-400 cursor-pointer">
            <option value="">All Statuses</option>
            {TASK_STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
          </select>
          <select value={priorityFilter} onChange={(e) => { setPriorityFilter(e.target.value); setPage(1) }}
            className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 outline-none focus:ring-2 focus:ring-green-400 cursor-pointer">
            <option value="">All Priorities</option>
            {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
          <button onClick={fetchTasks} className="p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-6 py-3">Task</th>
                <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-6 py-3">Meeting</th>
                <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-6 py-3">Status</th>
                <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-6 py-3">Priority</th>
                <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-6 py-3">Due</th>
                <th className="text-right text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-16 text-sm text-gray-400"><RefreshCw className="w-4 h-4 animate-spin inline mr-2" />Loading...</td></tr>
              ) : data?.tasks.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-16 text-sm text-gray-400">No tasks found</td></tr>
              ) : data?.tasks.map((t) => (
                <tr key={t.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium text-gray-900 truncate max-w-[200px]">{t.title}</p>
                    {t.assigneeName && <p className="text-[11px] text-gray-500">Assigned to: {t.assigneeName}</p>}
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-900 truncate max-w-[150px]">{t.meeting.title}</p>
                    <p className="text-[11px] text-gray-500">by {t.meeting.user.name}</p>
                  </td>
                  <td className="px-6 py-4">
                    <select value={t.status} onChange={(e) => handleStatusChange(t.id, e.target.value)}
                      disabled={actionLoading === t.id}
                      className="text-[11px] font-semibold px-2 py-1 rounded-lg bg-gray-50 border border-gray-200 text-gray-700 outline-none cursor-pointer hover:bg-gray-100 transition-colors">
                      {TASK_STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                    </select>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${PRIORITY_COLORS[t.priority]}`}>{t.priority}</span>
                  </td>
                  <td className="px-6 py-4">
                    {t.dueDate ? (
                      <span className="text-sm text-gray-500 flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-gray-400" />{new Date(t.dueDate).toLocaleDateString()}</span>
                    ) : (
                      <span className="text-[11px] text-gray-600">No due date</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end">
                      {confirmDelete === t.id ? (
                        <div className="flex items-center gap-1">
                          <button onClick={() => handleDelete(t.id)} disabled={actionLoading === t.id}
                            className="px-2.5 py-1 bg-red-500 text-white text-[11px] font-medium rounded-lg hover:bg-red-600 transition-colors">
                            {actionLoading === t.id ? '...' : 'Delete'}
                          </button>
                          <button onClick={() => setConfirmDelete(null)}
                            className="px-2.5 py-1 bg-gray-100 text-gray-600 text-[11px] font-medium rounded-lg hover:bg-gray-200 transition-colors">Cancel</button>
                        </div>
                      ) : (
                        <button onClick={() => setConfirmDelete(t.id)}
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
            <p className="text-xs text-gray-500">Page {data.page} of {data.totalPages} · {data.total} tasks</p>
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

export default TasksPage
