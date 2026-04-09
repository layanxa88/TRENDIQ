/// <reference path="../vite-env.d.ts" />
import React, { useEffect } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import ContainerLogo from '../assets/Container.svg'
import {
  LayoutDashboard,
  Users,
  Calendar,
  CheckSquare,
  Settings,
  ArrowLeft,
  LogOut,
  FolderOpen,
} from 'lucide-react'
import { useLanguage } from '../contexts/LanguageContext'

const NAV_ITEMS = [
  { to: '/admin',             icon: LayoutDashboard, label: 'Overview',   end: true },
  { to: '/admin/users',       icon: Users,           label: 'Users' },
  { to: '/admin/meetings',    icon: Calendar,        label: 'Meetings' },
  { to: '/admin/categories',  icon: FolderOpen,      label: 'Categories' },
  { to: '/admin/tasks',       icon: CheckSquare,     label: 'Tasks' },
  { to: '/admin/settings',    icon: Settings,        label: 'Settings' },
]

const AdminLayout: React.FC = () => {
  const { language } = useLanguage()
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  const isAdmin = user.role?.toUpperCase() === 'ADMIN'

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) { navigate('/login'); return }
    if (!isAdmin) { navigate('/dashboard'); return }
  }, [navigate, isAdmin])

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
      isActive
        ? 'text-green-500 bg-green-50'
        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
    }`

  return (
    <div className="flex h-screen bg-[#F5F7FA] overflow-hidden" dir={language === 'ar' ? 'rtl' : 'ltr'}>

      {/* ── Sidebar ──────────────────────────────────────────── */}
      <aside className="w-64 bg-white flex flex-col border-r border-gray-200 flex-shrink-0">

        {/* Logo */}
        <div className="p-6 pb-2">
          <NavLink to="/admin">
            <img src={ContainerLogo} alt="TREND" className="h-8" />
          </NavLink>
        </div>

        {/* Admin badge */}
        <div className="px-6 mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-red-50 text-red-600 text-xs font-semibold rounded-full w-fit">
            <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
            Admin Panel
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 space-y-1">
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest px-4 mb-3">Management</p>
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
              <item.icon className="w-[18px] h-[18px]" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200">
          {/* User info */}
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-9 h-9 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-white text-xs font-bold">
                {user.name ? user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) : 'AD'}
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{user.name || 'Admin'}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[10px] font-semibold px-1.5 py-0.5 bg-amber-100 text-amber-700 rounded-full">Admin</span>
              </div>
            </div>
          </div>

          {/* Back to app */}
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:text-gray-800 bg-gray-100 hover:bg-gray-200 transition-all mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to App
          </button>

          {/* Logout */}
          <button
            onClick={() => { localStorage.clear(); navigate('/login') }}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-white bg-green-500 hover:bg-green-600 transition-all"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>

      </aside>

      {/* ── Main Content ─────────────────────────────────────── */}
      <main className="flex-1 overflow-y-auto bg-[#F5F7FA]">
        <Outlet />
      </main>

    </div>
  )
}

export default AdminLayout
