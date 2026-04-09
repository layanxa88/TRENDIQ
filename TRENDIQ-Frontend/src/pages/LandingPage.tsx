import React from 'react'

const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-white flex flex-col">

      {/* ── Hero ───────────────────────────────────────────────── */}
      <section className="flex-1 flex items-center px-10 lg:px-16 py-10 lg:py-0">
        <div className="w-full max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 xl:gap-24 items-center">

            {/* Left column – text */}
            <div className="space-y-8">
              {/* Headline */}
              <div className="space-y-0 leading-none">
                <h1
                  className="font-bold text-[#1e3a8a] block"
                  style={{ fontSize: 'clamp(56px, 7vw, 84px)', lineHeight: '1.0' }}
                >
                  Your
                </h1>
                <h1
                  className="font-bold text-[#1e3a8a] block"
                  style={{ fontSize: 'clamp(56px, 7vw, 84px)', lineHeight: '1.0' }}
                >
                  Meetings,
                </h1>
                <h1
                  className="font-bold text-[#22c55e] block"
                  style={{ fontSize: 'clamp(56px, 7vw, 84px)', lineHeight: '1.0' }}
                >
                  Elevated.
                </h1>
              </div>

              {/* Description */}
              <p
                className="text-gray-500 text-base lg:text-lg leading-relaxed"
                style={{ maxWidth: '440px' }}
              >
                Professional AI transcription that turns your conversations into structured, actionable data in real-time.
              </p>
            </div>

            {/* Right column – mockup card */}
            <div className="relative flex justify-center lg:justify-end">
              {/* Faint background blobs */}
              <div className="absolute -top-12 -right-8 w-72 h-72 bg-blue-50 rounded-full blur-3xl opacity-40 pointer-events-none" />
              <div className="absolute -bottom-8 -left-8 w-56 h-56 bg-green-50 rounded-full blur-3xl opacity-40 pointer-events-none" />

              {/* Card */}
              <div
                className="relative bg-white rounded-[20px] shadow-[0_8px_40px_rgba(0,0,0,0.08)] border border-gray-100 p-8"
                style={{ width: '100%', maxWidth: '460px', minHeight: '300px' }}
              >

                {/* 1) Waveform – centered */}
                <div className="flex justify-center mb-10">
                  <div className="flex items-center gap-[3px]">
                    <div className="w-[2px] h-3 bg-slate-300 rounded-full" />
                    <div className="w-[2px] h-5 bg-slate-300 rounded-full" />
                    <div className="w-[2px] h-7 bg-slate-400 rounded-full" />
                    <div className="w-[2px] h-9 bg-slate-500 rounded-full" />
                    <div className="w-[2px] h-10 bg-slate-500 rounded-full" />
                    <div className="w-[2px] h-9 bg-slate-500 rounded-full" />
                    <div className="w-[2px] h-7 bg-slate-400 rounded-full" />
                    <div className="w-[2px] h-5 bg-slate-300 rounded-full" />
                    <div className="w-[2px] h-3 bg-slate-300 rounded-full" />
                  </div>
                </div>

                {/* 2) Profile icon + gray text lines */}
                <div className="flex items-start gap-3 mb-7">
                  {/* Icon box */}
                  <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                    <div className="w-3.5 h-3.5 bg-gray-300 rounded-full" />
                  </div>
                  {/* Lines */}
                  <div className="flex-1 flex flex-col gap-2 pt-1">
                    <div className="h-1.5 bg-gray-100 rounded-full w-1/4" />
                    <div className="h-1.5 bg-gray-100 rounded-full w-full" />
                    <div className="h-1.5 bg-gray-100 rounded-full w-3/5" />
                  </div>
                </div>

                {/* 3) Green insight row */}
                <div className="bg-green-50 rounded-2xl px-4 py-4">
                  <div className="flex items-center justify-between gap-4">
                    {/* Left: icon + green lines */}
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <div className="w-3 h-3 bg-green-400 rounded-sm" />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <div className="h-1.5 bg-green-200 rounded-full w-16" />
                        <div className="h-1.5 bg-green-200 rounded-full w-28" />
                        <div className="h-1.5 bg-green-200 rounded-full w-12" />
                      </div>
                    </div>
                    {/* Right: INSIGHT label */}
                    <span className="text-green-600 text-[10px] font-semibold uppercase tracking-widest flex-shrink-0">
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

export default LandingPage
