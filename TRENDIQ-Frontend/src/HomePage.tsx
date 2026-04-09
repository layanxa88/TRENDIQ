import React from 'react'

function App() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="px-10 py-10">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center">
            <img src="/src/assets/Container.svg" alt="Trend Logo" className="h-12" />
          </div>
          
          {/* Navigation */}
          <div className="flex items-center space-x-6">
            <a href="#" className="text-gray-700 hover:text-gray-900 transition-colors font-medium">
              Log In
            </a>
            <button className="bg-green-500 text-white px-6 py-3 rounded-full hover:bg-green-600 transition-colors font-medium">
              Sign up
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="px-20 py-32">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center min-h-[600px]">
            {/* Left Column - Headline */}
            <div className="space-y-8">
              <div className="space-y-2">
                <h1 className="font-bold" style={{ fontSize: '76px', lineHeight: '0.9', color: '#1e3a8a' }}>
                  Your
                </h1>
                <h1 className="font-bold" style={{ fontSize: '76px', lineHeight: '0.9', color: '#1e3a8a' }}>
                  Meetings,
                </h1>
                <h1 className="font-bold" style={{ fontSize: '76px', lineHeight: '0.9', color: '#22c55e' }}>
                  Elevated.
                </h1>
              </div>
              
              <p className="text-gray-600 text-lg leading-relaxed" style={{ maxWidth: '420px' }}>
                Professional AI transcription that turns your conversations into structured, actionable data in real-time.
              </p>
            </div>

            {/* Right Column - Dashboard Card */}
            <div className="relative flex justify-center lg:justify-end">
              {/* Background decorative shapes */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full blur-3xl opacity-50"></div>
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-green-50 rounded-full blur-3xl opacity-50"></div>
              
              {/* Dashboard Card */}
              <div className="relative bg-white rounded-[20px] shadow-lg border border-gray-100 p-8" style={{ width: '480px', minHeight: '320px' }}>
                
                {/* 1) Top Center Waveform Icon */}
                <div className="flex justify-center mb-10">
                  <div className="flex items-center space-x-1">
                    <div className="w-0.5 h-4 bg-slate-300 rounded-full"></div>
                    <div className="w-0.5 h-6 bg-slate-400 rounded-full"></div>
                    <div className="w-0.5 h-8 bg-slate-500 rounded-full"></div>
                    <div className="w-0.5 h-10 bg-slate-600 rounded-full"></div>
                    <div className="w-0.5 h-8 bg-slate-500 rounded-full"></div>
                    <div className="w-0.5 h-6 bg-slate-400 rounded-full"></div>
                    <div className="w-0.5 h-4 bg-slate-300 rounded-full"></div>
                  </div>
                </div>

                {/* 2) Profile Icon and Text Lines */}
                <div className="flex items-start space-x-3 mb-8">
                  {/* Small rounded square icon box */}
                  <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <div className="w-4 h-4 bg-gray-400 rounded-full"></div>
                  </div>
                  {/* Text lines */}
                  <div className="flex-1 space-y-2">
                    <div className="h-1.5 bg-gray-100 rounded-full w-1/4"></div>
                    <div className="h-1.5 bg-gray-100 rounded-full w-full"></div>
                    <div className="h-1.5 bg-gray-100 rounded-full w-3/4"></div>
                  </div>
                </div>

                {/* 3) Green Insight Row */}
                <div className="bg-green-50 rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    {/* Left side: green square icon and lines */}
                    <div className="flex items-center space-x-3">
                      <div className="w-6 h-6 bg-green-200 rounded-lg flex items-center justify-center">
                        <div className="w-3 h-3 bg-green-500 rounded-sm"></div>
                      </div>
                      <div className="space-y-1.5">
                        <div className="h-1.5 bg-green-200 rounded-full w-20"></div>
                        <div className="h-1.5 bg-green-200 rounded-full w-32"></div>
                        <div className="h-1.5 bg-green-200 rounded-full w-16"></div>
                      </div>
                    </div>
                    {/* Right side: INSIGHT text */}
                    <span className="text-green-600 font-semibold text-xs uppercase tracking-wide">
                      INSIGHT
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default App