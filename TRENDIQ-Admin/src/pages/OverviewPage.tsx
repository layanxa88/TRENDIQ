import React, { useEffect, useState, useCallback } from 'react'
import {
  Users, Calendar, CheckSquare, FileText, ArrowUpRight, Clock,
  Activity, RefreshCw, AlertTriangle,
} from 'lucide-react'

const API = 'http://localhost:4000/api/v1'
const authHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` })

interface Stats {
  counts: { users: number; meetings: number; tasks: number; transcripts: number }
  usersByRole: Record<string, number>
  meetingsByStatus: Record<string, number>
  tasksByStatus: Record<string, number>
  tasksByPriority: Record<string, number>
  recentUsers: { id: string; name: string; email: string; role: string; createdAt: string }[]
  recentMeetings: {
    id: string; title: string; status: string; date: string; createdAt: string
    user: { name: string; email: string }
    _count: { tasks: number; participants: number }
  }[]
}

const STATUS_COLORS: Record<string, string> = {
  DRAFT: 'bg-gray-100 text-gray-700', IN_PROGRESS: 'bg-blue-100 text-blue-700',
  COMPLETED: 'bg-green-100 text-green-700', ARCHIVED: 'bg-amber-100 text-amber-700',
  PENDING: 'bg-yellow-100 text-yellow-700', APPROVED: 'bg-emerald-100 text-emerald-700',
  DONE: 'bg-green-100 text-green-700', CANCELLED: 'bg-red-100 text-red-700',
}

const OverviewPage: React.FC = () => {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchStats = useCallback(async () => {
    setLoading(true); setError(null)
    try {
      const res = await fetch(`${API}/admin/stats`, { headers: authHeaders() })
      const data = await res.json()
      if (data.success) setStats(data.data)
      else setError(data.message || 'Failed to load')
    } catch { setError('Could not connect to server') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchStats() }, [fetchStats])

  if (loading) return <Loader text="Loading overview..." />
  if (error || !stats) return <ErrorBox message={error || 'Unknown error'} onRetry={fetchStats} />

  const { counts, usersByRole, meetingsByStatus, tasksByStatus, tasksByPriority, recentUsers, recentMeetings } = stats

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-[#1a2b4f]">Overview</h1>
          <p className="text-sm text-gray-500 mt-1">System-wide statistics and recent activity.</p>
        </div>
        <button onClick={fetchStats} className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-5 mb-8">
        <KpiCard icon={<Users className="w-6 h-6 text-blue-600" />} bgIcon="bg-blue-100" label="Total Users" value={counts.users} />
        <KpiCard icon={<Calendar className="w-6 h-6 text-purple-600" />} bgIcon="bg-purple-100" label="Meetings" value={counts.meetings} />
        <KpiCard icon={<CheckSquare className="w-6 h-6 text-green-600" />} bgIcon="bg-green-100" label="Tasks" value={counts.tasks} />
        <KpiCard icon={<FileText className="w-6 h-6 text-amber-600" />} bgIcon="bg-amber-100" label="Transcripts" value={counts.transcripts} />
      </div>

      {/* Breakdowns */}
      <div className="grid grid-cols-3 gap-5 mb-8">
        <BreakdownCard title="Users by Role" icon={<Users className="w-4 h-4 text-gray-500" />} data={usersByRole} total={counts.users}
          colorFn={(k) => k === 'ADMIN' ? 'bg-amber-500' : 'bg-blue-500'} />
        <BreakdownCard title="Meetings by Status" icon={<Calendar className="w-4 h-4 text-gray-500" />} data={meetingsByStatus} total={counts.meetings}
          colorFn={(k) => k === 'COMPLETED' ? 'bg-green-500' : k === 'IN_PROGRESS' ? 'bg-blue-500' : k === 'ARCHIVED' ? 'bg-amber-500' : 'bg-gray-500'} />
        <BreakdownCard title="Tasks by Priority" icon={<Activity className="w-4 h-4 text-gray-500" />} data={tasksByPriority} total={counts.tasks}
          colorFn={(k) => k === 'HIGH' ? 'bg-red-500' : k === 'MEDIUM' ? 'bg-blue-500' : 'bg-gray-500'} />
      </div>

      {/* Task Status */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
        <h3 className="text-sm font-semibold text-[#1a2b4f] mb-4 flex items-center gap-2">
          <CheckSquare className="w-4 h-4 text-gray-400" /> Task Status Overview
        </h3>
        <div className="grid grid-cols-5 gap-4">
          {['PENDING', 'APPROVED', 'IN_PROGRESS', 'DONE', 'CANCELLED'].map((s) => (
            <div key={s} className="text-center bg-gray-50 rounded-xl py-4">
              <div className="text-2xl font-bold text-[#1a2b4f]">{tasksByStatus[s] || 0}</div>
              <span className={`inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${STATUS_COLORS[s]}`}>{s.replace('_', ' ')}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Tables */}
      <div className="grid grid-cols-2 gap-5">
        {/* Recent Users */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-sm font-semibold text-[#1a2b4f] mb-5 flex items-center gap-2"><Users className="w-4 h-4 text-gray-400" /> Recent Users</h3>
          <div className="space-y-2">
            {recentUsers.map((u) => (
              <div key={u.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${u.role === 'ADMIN' ? 'bg-amber-500' : 'bg-blue-500'}`}>
                  <span className="text-white text-[10px] font-bold">{u.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{u.name}</p>
                  <p className="text-[11px] text-gray-500 truncate">{u.email}</p>
                </div>
                <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${u.role === 'ADMIN' ? 'bg-amber-100 text-amber-700' : 'bg-gray-200 text-gray-600'}`}>{u.role}</span>
              </div>
            ))}
            {recentUsers.length === 0 && <p className="text-xs text-gray-400 text-center py-4">No users</p>}
          </div>
        </div>

        {/* Recent Meetings */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-sm font-semibold text-[#1a2b4f] mb-5 flex items-center gap-2"><Calendar className="w-4 h-4 text-gray-400" /> Recent Meetings</h3>
          <div className="space-y-2">
            {recentMeetings.map((m) => (
              <div key={m.id} className="p-3 bg-gray-50 rounded-xl">
                <div className="flex items-start justify-between mb-1.5">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{m.title}</p>
                    <p className="text-[11px] text-gray-500">by {m.user.name}</p>
                  </div>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0 ml-2 ${STATUS_COLORS[m.status]}`}>{m.status.replace('_', ' ')}</span>
                </div>
                <div className="flex items-center gap-4 text-[11px] text-gray-500">
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{new Date(m.date).toLocaleDateString()}</span>
                  <span>{m._count.tasks} tasks</span>
                  <span>{m._count.participants} attendees</span>
                </div>
              </div>
            ))}
            {recentMeetings.length === 0 && <p className="text-xs text-gray-400 text-center py-4">No meetings</p>}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── Shared Sub-components ──────────────────────────────────────── */

const Loader: React.FC<{ text: string }> = ({ text }) => (
  <div className="flex items-center justify-center h-full min-h-[400px]">
    <div className="flex items-center gap-3 text-gray-500"><RefreshCw className="w-5 h-5 animate-spin" /><span className="text-sm">{text}</span></div>
  </div>
)

const ErrorBox: React.FC<{ message: string; onRetry: () => void }> = ({ message, onRetry }) => (
  <div className="flex items-center justify-center h-full min-h-[400px]">
    <div className="bg-white rounded-2xl shadow-sm border border-red-100 p-8 max-w-md text-center">
      <AlertTriangle className="w-10 h-10 text-red-500 mx-auto mb-4" />
      <h2 className="text-lg font-bold text-gray-900 mb-2">Error</h2>
      <p className="text-sm text-gray-500 mb-6">{message}</p>
      <button onClick={onRetry} className="bg-green-500 hover:bg-green-600 text-white text-sm font-medium rounded-lg px-6 py-2.5 transition-colors">Retry</button>
    </div>
  </div>
)

const KpiCard: React.FC<{ icon: React.ReactNode; bgIcon: string; label: string; value: number }> = ({ icon, bgIcon, label, value }) => (
  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
    <div className="flex items-center justify-between mb-4">
      <div className={`w-12 h-12 ${bgIcon} rounded-xl flex items-center justify-center`}>{icon}</div>
      <ArrowUpRight className="w-4 h-4 text-gray-300" />
    </div>
    <p className="text-sm text-gray-500 mb-1">{label}</p>
    <p className="text-3xl font-bold text-[#1a2b4f]">{value}</p>
  </div>
)

const BreakdownCard: React.FC<{ title: string; icon: React.ReactNode; data: Record<string, number>; total: number; colorFn: (k: string) => string }> = ({ title, icon, data, total, colorFn }) => (
  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
    <h3 className="text-sm font-semibold text-[#1a2b4f] mb-4 flex items-center gap-2">{icon} {title}</h3>
    <div className="space-y-3">
      {Object.entries(data).map(([key, count]) => {
        const pct = total > 0 ? Math.round((count / total) * 100) : 0
        return (
          <div key={key}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-medium text-gray-700">{key.replace('_', ' ')}</span>
              <span className="text-xs text-gray-500">{count} ({pct}%)</span>
            </div>
            <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
              <div className={`h-full rounded-full ${colorFn(key)} transition-all duration-500`} style={{ width: `${pct}%` }} />
            </div>
          </div>
        )
      })}
      {Object.keys(data).length === 0 && <p className="text-xs text-gray-400">No data</p>}
    </div>
  </div>
)

export default OverviewPage
