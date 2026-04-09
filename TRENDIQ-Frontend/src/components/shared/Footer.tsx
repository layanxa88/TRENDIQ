import React, { useState } from 'react'
import ContainerLogo from '../../assets/Container.svg'

export const Footer: React.FC = () => {
  const [aboutOpen, setAboutOpen] = useState(false)

  return (
    <footer className="px-10 py-12" style={{ background: 'linear-gradient(180deg, #0B3A78 0%, #0E5E74 50%, #0FA36B 100%)' }}>
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start gap-10 mb-10">

          {/* Left — Logo + tagline */}
          <div className="max-w-xs">
            <div
              className="mb-3 inline-flex items-center"
              style={{
                background: 'rgba(255,255,255,0.15)',
                backdropFilter: 'blur(6px)',
                borderRadius: '40px',
                padding: '10px 18px',
              }}
            >
              <img src={ContainerLogo} alt="TREND" className="h-8" />
            </div>
            <p className="text-blue-100 text-sm leading-relaxed opacity-80">
              AI-powered meeting transcription and task extraction platform.
            </p>
          </div>

          {/* Right — columns */}
          <div className="flex gap-16 flex-shrink-0">

            {/* About — expandable */}
            <div>
              <button
                onClick={() => setAboutOpen(prev => !prev)}
                className="flex items-center gap-1.5 text-white font-semibold text-sm tracking-wide mb-4 hover:text-green-300 transition-colors"
              >
                About
                <svg
                  className={`w-3 h-3 transition-transform duration-200 ${aboutOpen ? 'rotate-180' : ''}`}
                  fill="none" stroke="currentColor" viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {aboutOpen && (
                <p className="text-blue-100 text-sm leading-relaxed max-w-[260px] opacity-80">
                  TREND is an AI-powered meeting transcription and task management platform that helps teams convert meeting conversations into structured summaries, actionable tasks, and approved Asana sync workflows.
                </p>
              )}
            </div>

            {/* Platform */}
            <div>
              <h4 className="text-white font-semibold mb-4 text-sm tracking-wide">Platform</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-blue-100 opacity-80 hover:opacity-100 hover:text-white transition-all text-sm">Pricing</a></li>
                <li><a href="#" className="text-blue-100 opacity-80 hover:opacity-100 hover:text-white transition-all text-sm">Contact</a></li>
              </ul>
            </div>

          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-blue-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-blue-200 text-sm opacity-60">© 2026 TREND IQ. All rights reserved.</p>
          <div className="flex space-x-6">
            <a
              href="#"
              title="Covers meeting recordings, transcript handling, user account data, and third-party integration data privacy"
              className="text-blue-200 opacity-60 hover:opacity-100 hover:text-white transition-all text-sm"
            >
              Privacy Policy
            </a>
            <a
              href="#"
              title="Covers platform usage rules, user responsibilities, and meeting and task workflow usage"
              className="text-blue-200 opacity-60 hover:opacity-100 hover:text-white transition-all text-sm"
            >
              Terms of Service
            </a>
          </div>
        </div>

      </div>
    </footer>
  )
}
