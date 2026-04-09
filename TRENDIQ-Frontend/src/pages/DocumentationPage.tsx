import React, { useState, useEffect } from 'react'
import { showToast } from '../hooks/useToast'

const STORAGE_KEYS = {
  technical: 'doc_technical',
  ux: 'doc_ux',
  business: 'doc_business',
}

const DEFAULTS = {
  technical: `Architecture Overview
─────────────────────
The application is built as a single-page React 18 app using Vite 4 as the bundler. Routing is handled by React Router DOM v7 with a BrowserRouter setup. Pages are structured under src/pages/ and share a persistent sidebar via AppLayout.

Tech Stack
• Frontend: React 18, TypeScript 5, Vite 4
• Styling: Tailwind CSS 3.3
• Routing: React Router DOM 7
• HTTP: Axios 1.6
• Icons: Lucide React
• Testing: Vitest + React Testing Library

Integrations
• Asana: Task syncing via the Asana REST API
• AI Transcription: Meeting transcript generation and task extraction
• PDF Export: Summary export to PDF format

State Management
Local component state via useState/useContext. No global store (Redux/Zustand) is used. A UserContext manages role-based access control.`,

  ux: `User Flow Summary
─────────────────────
1. Landing → Login/Register → Setup (Asana connection)
2. Dashboard → Start Meeting (Record or Create Meeting)
3. Record Meeting → Auto-transcription in progress
4. Transcript Dashboard → Review AI-extracted tasks → Approve & Sync to Asana
5. Meeting Summary → Inline edit AI summaries → Approve & Export
6. History → Review past meetings and AI analyses
7. Settings → Configure profile, AI preferences, and security

UX Principles
• Minimal cognitive load: each screen focuses on a single action
• Inline editing: content can be edited in place without navigating away
• Progressive disclosure: AI analysis panel appears only when a meeting is selected
• Feedback loops: all save, sync, and approve actions fire toast notifications
• Role-based visibility: admin-only features are clearly badged and hidden from regular users

Key Interactions
• Meeting row click → AI analysis panel slides in from right
• Text selection in transcript → "Convert to Task" popup appears
• Checkbox toggle → enables/disables the Approve & Sync button
• Edit All toggle → opens all summary cards for simultaneous editing`,

  business: `Product Overview
─────────────────────
This platform automates the post-meeting workflow by turning raw meeting recordings into structured, actionable outputs — reducing the time spent on manual note-taking and task creation by up to 80%.

Problem Statement
Teams lose significant time after every meeting: writing notes, extracting action items, updating project management tools, and sharing summaries. This manual overhead compounds as meeting frequency scales.

Solution
An AI-powered meeting intelligence layer that:
• Transcribes meetings in real time
• Extracts and assigns action items automatically
• Syncs tasks directly to Asana with a single click
• Generates editable summaries for stakeholder distribution

Target Users
• Product teams running weekly syncs and sprint planning
• Client-facing teams that need professional meeting recaps
• Operations teams managing cross-functional projects
• Any team using Asana as their project management tool

Value Proposition
• Speed: Post-meeting workflow reduced from 45 minutes to under 5 minutes
• Accuracy: AI extraction eliminates missed action items
• Alignment: Everyone receives the same structured summary
• Integration: Native Asana sync eliminates manual task duplication`,
}

interface SectionProps {
  id: keyof typeof STORAGE_KEYS
  title: string
  description: string
  icon: React.ReactNode
  accentColor: string
}

const SECTIONS: SectionProps[] = [
  {
    id: 'technical',
    title: 'Technical Documentation',
    description: 'Architecture, tech stack, integrations, and system design decisions.',
    accentColor: 'bg-blue-500',
    icon: (
      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
      </svg>
    ),
  },
  {
    id: 'ux',
    title: 'UX Documentation',
    description: 'User flows, interaction patterns, and UX design decisions.',
    accentColor: 'bg-purple-500',
    icon: (
      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
    ),
  },
  {
    id: 'business',
    title: 'Business Documentation',
    description: 'Product vision, problem statement, value proposition, and target users.',
    accentColor: 'bg-green-500',
    icon: (
      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
]

function useDocSection(id: keyof typeof STORAGE_KEYS) {
  const storageKey = STORAGE_KEYS[id]
  const [content, setContent] = useState<string>(() => {
    return localStorage.getItem(storageKey) ?? DEFAULTS[id]
  })
  const [saved, setSaved] = useState(true)

  const handleChange = (value: string) => {
    setContent(value)
    setSaved(false)
  }

  const handleSave = () => {
    localStorage.setItem(storageKey, content)
    setSaved(true)
    showToast(`${id.charAt(0).toUpperCase() + id.slice(1)} documentation saved`)
  }

  return { content, saved, handleChange, handleSave }
}

interface DocSectionCardProps extends SectionProps {
  content: string
  saved: boolean
  onChange: (v: string) => void
  onSave: () => void
}

const DocSectionCard: React.FC<DocSectionCardProps> = ({
  title,
  description,
  icon,
  accentColor,
  content,
  saved,
  onChange,
  onSave,
}) => (
  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
    {/* Card header */}
    <div className="flex items-start gap-4 p-6 pb-4">
      <div className={`w-10 h-10 ${accentColor} rounded-xl flex items-center justify-center flex-shrink-0`}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <h2 className="text-base font-semibold text-[#1a2b4f]">{title}</h2>
          {!saved && (
            <span className="text-[10px] font-medium px-1.5 py-0.5 bg-amber-100 text-amber-600 rounded-full">
              Unsaved
            </span>
          )}
          {saved && (
            <span className="text-[10px] font-medium px-1.5 py-0.5 bg-green-100 text-green-600 rounded-full">
              Saved
            </span>
          )}
        </div>
        <p className="text-xs text-gray-500">{description}</p>
      </div>
    </div>

    {/* Divider */}
    <div className="h-px bg-gray-100 mx-6" />

    {/* Textarea */}
    <div className="p-6 pt-4">
      <textarea
        value={content}
        onChange={e => onChange(e.target.value)}
        rows={12}
        className="w-full text-sm text-gray-700 leading-relaxed bg-gray-50 border border-gray-200 rounded-xl p-4 resize-none focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent transition font-mono"
        placeholder={`Write ${title.toLowerCase()} here...`}
        spellCheck={false}
      />
    </div>

    {/* Footer */}
    <div className="flex items-center justify-between px-6 pb-6 pt-0">
      <p className="text-xs text-gray-400">{content.length} characters</p>
      <button
        onClick={onSave}
        disabled={saved}
        className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-colors ${
          saved
            ? 'bg-gray-100 text-gray-400 cursor-default'
            : 'bg-green-500 hover:bg-green-600 text-white cursor-pointer'
        }`}
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
        {saved ? 'Saved' : 'Save Changes'}
      </button>
    </div>
  </div>
)

const DocumentationPage: React.FC = () => {
  const technical = useDocSection('technical')
  const ux = useDocSection('ux')
  const business = useDocSection('business')

  const sectionData = [
    { ...SECTIONS[0], ...technical, onChange: technical.handleChange, onSave: technical.handleSave },
    { ...SECTIONS[1], ...ux, onChange: ux.handleChange, onSave: ux.handleSave },
    { ...SECTIONS[2], ...business, onChange: business.handleChange, onSave: business.handleSave },
  ]

  const handleSaveAll = () => {
    technical.handleSave()
    ux.handleSave()
    business.handleSave()
  }

  const anyUnsaved = !technical.saved || !ux.saved || !business.saved

  return (
    <div className="min-h-screen bg-[#F5F7FA]">
      <main className="p-8 max-w-4xl mx-auto">

        {/* Page header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-9 h-9 bg-amber-500 rounded-xl flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-bold text-[#1a2b4f]">Documentation</h1>
                  <span className="text-xs font-semibold px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full">
                    Admin Only
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-0.5">
                  Internal documentation for technical, UX, and business reference.
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={handleSaveAll}
            disabled={!anyUnsaved}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              anyUnsaved
                ? 'bg-[#1a2b4f] hover:bg-[#243b6b] text-white'
                : 'bg-gray-100 text-gray-400 cursor-default'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
            </svg>
            Save All
          </button>
        </div>

        {/* Notice banner */}
        <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl px-5 py-3 mb-8">
          <svg className="w-4 h-4 text-amber-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <p className="text-xs text-amber-700 font-medium">
            This page is only accessible to users with the <strong>Admin</strong> role. Content is persisted in browser localStorage.
          </p>
        </div>

        {/* Documentation sections */}
        <div className="space-y-6">
          {sectionData.map(section => (
            <DocSectionCard key={section.id} {...section} />
          ))}
        </div>

      </main>
    </div>
  )
}

export default DocumentationPage
