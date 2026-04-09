import React from 'react'
import { Link } from 'react-router-dom'

const SetupPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#f7f7f5] flex flex-col">

      {/* Thin divider */}
      <div className="h-px bg-gray-200" />

      {/* ── Main content ───────────────────────────────────────── */}
      <main className="flex-1 flex flex-col items-center px-4 pt-12 pb-16">

        <div className="w-full max-w-5xl mx-auto space-y-8">

          {/* Title block */}
          <div className="text-center">
            <h1 className="text-4xl font-bold text-[#1e3a8a] mb-3">Quick Setup</h1>
            <p className="text-gray-500 text-sm">
              Streamline your workflow by connecting your productivity tools.
            </p>
          </div>

          {/* Success banner */}
          <div className="bg-green-50 border border-green-200 rounded-xl px-6 py-4 flex items-start gap-4">
            <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <p className="text-green-800 font-semibold text-base">Asana Workspace Connected Successfully</p>
              <p className="text-green-600 text-sm mt-0.5">Your account is ready to sync meeting insights.</p>
            </div>
          </div>

          {/* Integration cards */}
          <div className="grid md:grid-cols-2 gap-6">

            {/* Asana Integration card */}
            <div className="bg-white rounded-[20px] shadow-[0_4px_32px_rgba(0,0,0,0.07)] border border-gray-100 p-8 flex flex-col items-center">
              {/* Icon area */}
              <div className="w-16 h-16 bg-gradient-to-br from-pink-100 to-orange-100 rounded-2xl flex items-center justify-center mb-5">
                <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="6.5" r="3.5" fill="#F06A6A"/>
                  <circle cx="5.5" cy="15.5" r="3.5" fill="#F06A6A"/>
                  <circle cx="18.5" cy="15.5" r="3.5" fill="#F06A6A"/>
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Asana Integration</h3>
              <p className="text-gray-500 text-sm text-center mb-6 leading-relaxed">
                Automatically create tasks from your meeting highlights.
              </p>
              <button className="bg-green-500 hover:bg-green-600 active:bg-green-700 text-white font-semibold text-sm rounded-full px-6 py-3 shadow-md transition-colors">
                Connect Asana
              </button>
            </div>

            {/* Google Calendar card */}
            <div className="bg-white rounded-[20px] shadow-[0_4px_32px_rgba(0,0,0,0.07)] border border-gray-100 p-8 flex flex-col items-center">
              {/* Icon area */}
              <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-5">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Google Calendar</h3>
              <p className="text-gray-500 text-sm text-center mb-6 leading-relaxed">
                Sync meeting schedules and automated summaries to your calendar.
              </p>
              <button className="bg-green-500 hover:bg-green-600 active:bg-green-700 text-white font-semibold text-sm rounded-full px-6 py-3 shadow-md transition-colors">
                Connect Google
              </button>
            </div>

          </div>

          {/* How it works section */}
          <div className="bg-gray-50 rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-[#1e3a8a] mb-6">How it works</h2>
            <div className="space-y-4">

              {/* Step 1 */}
              <div className="bg-white rounded-xl border border-gray-200 px-5 py-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Upload Meeting Audio</p>
                    <p className="text-sm text-gray-500">Drag and drop your MP3 or WAV recordings.</p>
                  </div>
                </div>
                <div className="w-7 h-7 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </div>

              {/* Step 2 */}
              <div className="bg-white rounded-xl border border-gray-200 px-5 py-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Review AI Summary & Tasks</p>
                    <p className="text-sm text-gray-500">Our AI extracts key insights and action items automatically.</p>
                  </div>
                </div>
                <div className="w-7 h-7 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </div>

              {/* Step 3 */}
              <div className="bg-white rounded-xl border border-gray-200 px-5 py-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Sync Directly to Asana</p>
                    <p className="text-sm text-gray-500">Action items appear in your project boards instantly.</p>
                  </div>
                </div>
                <div className="w-7 h-7 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </div>

            </div>
          </div>

          {/* Next Button */}
          <div className="flex justify-center">
            <Link 
              to="/create-meeting" 
              className="bg-green-500 hover:bg-green-600 active:bg-green-700 text-white font-semibold text-sm rounded-full px-8 py-3.5 transition-colors"
            >
              Continue to Create Meeting
            </Link>
          </div>

        </div>
      </main>

      {/* Skip Button */}
      <div className="px-10 pb-8 flex justify-end">
        <Link 
          to="/dashboard" 
          className="px-4 py-2 text-gray-500 hover:text-gray-700 rounded-lg border border-gray-200 text-sm font-medium transition-colors"
        >
          Skip
        </Link>
      </div>

    </div>
  )
}

export default SetupPage
