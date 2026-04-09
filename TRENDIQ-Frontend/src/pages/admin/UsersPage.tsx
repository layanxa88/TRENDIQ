import React, { useEffect, useState, useCallback } from 'react'
import {
  Users, Search, ChevronLeft, ChevronRight, Trash2,
  RefreshCw, Calendar,
} from 'lucide-react'

const API = 'http://localhost:4000/api/v1'
const authHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'application/json' })

interface UserRow {
  id: string; name: string; email: string; role: string
  createdAt: string; updatedAt: string
  _count: { meetings: number }
}

interface UsersResponse {
  users: UserRow[]; total: number; page: number; limit: number; totalPages: number
}

const UsersPage: React.FC = () => {
  const [data, setData] = useState<UsersResponse | null>(null)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  const currentUser = JSON.parse(localStorage.getItem('user') || '{}')

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: String(page), limit: '10', search, role: roleFilter })
      const res = await fetch(`${API}/admin/users?${params}`, { headers: authHeaders() })
      const json = await res.json()
      if (json.success) setData(json.data)
    } catch { /* */ }
    finally { setLoading(false) }
  }, [page, search, roleFilter])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  const handleRoleChange = async (userId: string, newRole: string) => {
    setActionLoading(userId)
    try {
      await fetch(`${API}/admin/users/${userId}/role`, {
        method: 'PATCH', headers: authHeaders(), body: JSON.stringify({ role: newRole }),
      })
      fetchUsers()
    } catch { /* */ }
    finally { setActionLoading(null) }
  }

  const handleDelete = async (userId: string) => {
    setActionLoading(userId)
    try {
      const res = await fetch(`${API}/admin/users/${userId}`, { method: 'DELETE', headers: authHeaders() })
      const json = await res.json()
      if (json.success) { setConfirmDelete(null); fetchUsers() }
    } catch { /* */ }
    finally { setActionLoading(null) }
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-[#1a2b4f]">User Management</h1>
          <p className="text-sm text-gray-500 mt-1">View, search, and manage all registered users.</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Users className="w-4 h-4" />
          {data?.total || 0} total users
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input type="text" placeholder="Search by name or email..."
              value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-400 outline-none focus:ring-2 focus:ring-green-400 focus:bg-white transition-colors" />
          </div>
          <select value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1) }}
            className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 outline-none focus:ring-2 focus:ring-green-400 cursor-pointer">
            <option value="">All Roles</option>
            <option value="USER">User</option>
            <option value="ADMIN">Admin</option>
          </select>
          <button onClick={fetchUsers} className="p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                {['User', 'Role', 'Meetings', 'Joined', 'Actions'].map((h, i) => (
                  <th key={h} className={`text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-6 py-3 ${i === 4 ? 'text-right' : 'text-left'}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="text-center py-16 text-sm text-gray-400"><RefreshCw className="w-4 h-4 animate-spin inline mr-2" />Loading...</td></tr>
              ) : data?.users.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-16 text-sm text-gray-400">No users found</td></tr>
              ) : data?.users.map((u) => (
                <tr key={u.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${u.role === 'ADMIN' ? 'bg-amber-500' : 'bg-blue-500'}`}>
                        <span className="text-white text-xs font-bold">{u.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{u.name}</p>
                        <p className="text-xs text-gray-500">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {u.id === currentUser.id ? (
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${u.role === 'ADMIN' ? 'bg-amber-100 text-amber-700' : 'bg-gray-200 text-gray-600'}`}>{u.role}</span>
                    ) : (
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        disabled={actionLoading === u.id}
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border outline-none cursor-pointer transition-colors ${
                          u.role === 'ADMIN'
                            ? 'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100'
                            : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                        } focus:ring-2 focus:ring-green-400 disabled:opacity-50 disabled:cursor-wait`}
                      >
                        <option value="USER">USER</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-700 flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-gray-400" />{u._count.meetings}</span>
                  </td>
                  <td className="px-6 py-4"><span className="text-sm text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</span></td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-1.5">
                      {confirmDelete === u.id ? (
                        <div className="flex items-center gap-1">
                          <button onClick={() => handleDelete(u.id)} disabled={actionLoading === u.id}
                            className="px-2.5 py-1 bg-red-500 text-white text-[11px] font-medium rounded-lg hover:bg-red-600 transition-colors">
                            {actionLoading === u.id ? '...' : 'Delete'}
                          </button>
                          <button onClick={() => setConfirmDelete(null)}
                            className="px-2.5 py-1 bg-gray-100 text-gray-600 text-[11px] font-medium rounded-lg hover:bg-gray-200 transition-colors">Cancel</button>
                        </div>
                      ) : (
                        <button onClick={() => setConfirmDelete(u.id)} disabled={u.id === currentUser.id}
                          className={`p-2 rounded-lg transition-colors ${u.id === currentUser.id ? 'text-gray-300 cursor-not-allowed' : 'text-red-500 hover:bg-red-50'}`}>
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
            <p className="text-xs text-gray-500">Page {data.page} of {data.totalPages} · {data.total} users</p>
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

export default UsersPage
