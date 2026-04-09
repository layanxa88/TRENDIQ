import React, { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import { Footer } from '../components/shared/Footer'
import { Toaster } from '../components/shared/Toaster'
import { useLanguage } from '../contexts/LanguageContext'

const AppLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { language } = useLanguage()

  return (
    <div className="min-h-screen flex flex-col dark:bg-gray-900" dir={language === 'ar' ? 'rtl' : 'ltr'}>

      {/* ── Persistent top bar with hamburger ─────────────────── */}
      <div className="h-11 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center px-3 flex-shrink-0 z-40">
        <button
          onClick={() => setSidebarOpen(prev => !prev)}
          className="w-8 h-8 flex flex-col items-center justify-center gap-[5px] rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          title={sidebarOpen ? 'Close menu' : 'Open menu'}
        >
          <span className="w-5 h-[2px] bg-gray-600 dark:bg-gray-300 rounded-full block"></span>
          <span className="w-5 h-[2px] bg-gray-600 dark:bg-gray-300 rounded-full block"></span>
          <span className="w-5 h-[2px] bg-gray-600 dark:bg-gray-300 rounded-full block"></span>
        </button>
      </div>

      {/* ── Content row: sidebar + page ───────────────────────── */}
      <div className="flex flex-1 overflow-hidden">

        {/* Sidebar wrapper — animates width */}
        <div
          className={`overflow-hidden flex-shrink-0 transition-all duration-300 ease-in-out ${
            sidebarOpen ? 'w-60' : 'w-0'
          }`}
        >
          <Sidebar />
        </div>

        {/* Main content */}
        <div className="flex-1 flex flex-col min-w-0 overflow-auto">
          <Outlet />
        </div>

      </div>

      <Footer />
      <Toaster />
    </div>
  )
}

export default AppLayout
