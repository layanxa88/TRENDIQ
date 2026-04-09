import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import ContainerLogo from '../assets/Container.svg'
import { useUser } from '../contexts/UserContext'

const Sidebar: React.FC = () => {
  const navigate = useNavigate()
  const { user, setRole } = useUser()
  const storedUser = JSON.parse(localStorage.getItem('user') || '{}')
  const isAdmin = user.role === 'admin' || storedUser.role?.toUpperCase() === 'ADMIN'

  const navLink = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 font-medium text-sm transition-colors ${
      isActive ? 'text-green-500' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-100'
    }`

  return (
    <aside className="w-60 bg-white dark:bg-gray-800 h-screen flex flex-col p-6 border-r border-gray-200 dark:border-gray-700 flex-shrink-0">

      {/* Logo */}
      <div className="mb-6">
        <NavLink to="/dashboard">
          <img src={ContainerLogo} alt="TREND" className="h-8" />
        </NavLink>
      </div>

      {/* Status pill */}
      <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-100 text-green-700 text-xs font-medium rounded-full mb-8 w-fit">
        <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
        Connected to Asana
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-5">
        <NavLink to="/dashboard" className={navLink}>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          Dashboard
        </NavLink>

        <NavLink to="/history" className={navLink}>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          History
        </NavLink>

        <NavLink to="/settings" className={navLink}>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          Settings
        </NavLink>

        {/* Admin-only: Documentation */}
        {isAdmin && (
          <NavLink to="/documentation" className={navLink}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            <span>Documentation</span>
            <span className="ml-auto text-[10px] font-semibold px-1.5 py-0.5 bg-amber-100 text-amber-700 rounded-full leading-tight">
              Admin
            </span>
          </NavLink>
        )}
      </nav>

      {/* User card */}
      <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-white font-semibold text-sm">{user.initials}</span>
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-gray-900 dark:text-gray-100 text-sm truncate">{user.name}</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <p className="text-xs text-gray-500">{user.plan}</p>
              <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full leading-tight ${
                user.role === 'admin'
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-gray-200 text-gray-600'
              }`}>
                {user.role === 'admin' ? 'Admin' : 'User'}
              </span>
            </div>
          </div>
        </div>

        {/* Role toggle — visible only for admin users */}
        {isAdmin && (
          <button
            onClick={() => setRole(user.role === 'admin' ? 'user' : 'admin')}
            className="w-full bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 text-gray-700 dark:text-gray-200 text-xs font-medium rounded-full py-1.5 transition-colors mb-2"
          >
            Switch to {user.role === 'admin' ? 'User' : 'Admin'}
          </button>
        )}

        <button
          onClick={() => {
            localStorage.removeItem('token')
            localStorage.removeItem('user')
            navigate('/login')
          }}
          className="w-full bg-green-500 hover:bg-green-600 text-white text-xs font-medium rounded-full py-2 transition-colors"
        >
          Logout
        </button>
      </div>

    </aside>
  )
}

export default Sidebar
