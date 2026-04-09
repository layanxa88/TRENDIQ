import React, { useState, useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { showToast } from '../hooks/useToast'

const AISettingsPage: React.FC = () => {
  const [selectedSummaryStyle, setSelectedSummaryStyle] = useState<'concise' | 'detailed' | 'action-oriented'>(
    () => (localStorage.getItem('ai_summary_style') as 'concise' | 'detailed' | 'action-oriented') ?? 'concise'
  )
  const [meetingLanguage, setMeetingLanguage] = useState(
    () => localStorage.getItem('ai_meeting_language') ?? 'English (US)'
  )
  const [autoTaskComparison, setAutoTaskComparison] = useState(() => {
    const saved = localStorage.getItem('ai_auto_task_comparison')
    return saved !== null ? saved === 'true' : true
  })

  useEffect(() => { localStorage.setItem('ai_summary_style', selectedSummaryStyle) }, [selectedSummaryStyle])
  useEffect(() => { localStorage.setItem('ai_meeting_language', meetingLanguage) }, [meetingLanguage])
  useEffect(() => { localStorage.setItem('ai_auto_task_comparison', String(autoTaskComparison)) }, [autoTaskComparison])

  const handleSummaryStyleSelect = (style: 'concise' | 'detailed' | 'action-oriented') => {
    setSelectedSummaryStyle(style)
  }
  return (
    <div className="min-h-screen bg-[#F5F7FA]">
      
      {/* MAIN CONTENT AREA */}
      <main className="p-8">
        
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#1a2b4f] mb-2">AI Configuration</h1>
          <p className="text-gray-600">Customize your meeting analysis, language preferences, and automation settings.</p>
        </div>
        
        {/* MAIN SETTINGS CARD */}
        <div className="bg-white rounded-2xl shadow-sm p-8">
          
          {/* TOP TABS */}
          <div className="flex gap-8 mb-8">
            <NavLink 
              to="/settings" 
              end
              className={({ isActive }) => 
                `pb-2 transition-colors ${
                  isActive ? 'text-green-600 border-b-2 border-green-600 font-medium' : 'text-gray-500'
                }`
              }
            >
              General
            </NavLink>
            <NavLink 
              to="/settings/ai" 
              className={({ isActive }) => 
                `pb-2 transition-colors ${
                  isActive ? 'text-green-600 border-b-2 border-green-600 font-medium' : 'text-gray-500'
                }`
              }
            >
              AI Integration
            </NavLink>
            <NavLink 
              to="/settings/security" 
              className={({ isActive }) => 
                `pb-2 transition-colors ${
                  isActive ? 'text-green-600 border-b-2 border-green-600 font-medium' : 'text-gray-500'
                }`
              }
            >
              Security
            </NavLink>
          </div>
          
          {/* MEETING LANGUAGE SECTION */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-lg font-semibold text-[#1a2b4f] mb-2">Meeting Language</h3>
              <p className="text-sm text-gray-600">Set the primary language for AI transcription and analysis accuracy.</p>
            </div>
            <div className="relative">
              <select
                value={meetingLanguage}
                onChange={e => setMeetingLanguage(e.target.value)}
                className="appearance-none bg-gray-50 border border-gray-300 rounded-lg px-4 py-2 pr-10 text-gray-900"
              >
                <option>English (US)</option>
                <option>Arabic (AR)</option>
              </select>
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                <ChevronDown className="w-4 h-4 text-gray-500" />
              </div>
            </div>
          </div>
          
          {/* SUMMARY STYLE SECTION */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-[#1a2b4f] mb-2">Summary Style</h3>
            <p className="text-sm text-gray-600 mb-6">Choose how the AI should structure your meeting highlights.</p>
            
            {/* Three Option Cards */}
            <div className="grid grid-cols-3 gap-4">
              
              {/* OPTION 1 - Concise */}
              <div 
                onClick={() => handleSummaryStyleSelect('concise')}
                className={`rounded-xl p-4 cursor-pointer transition-all duration-200 ${
                  selectedSummaryStyle === 'concise' 
                    ? 'border-2 border-green-500 bg-green-50' 
                    : 'border border-gray-300 hover:border-gray-400'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center mt-1 ${
                    selectedSummaryStyle === 'concise' 
                      ? 'bg-green-500' 
                      : 'border-2 border-gray-300'
                  }`}>
                    {selectedSummaryStyle === 'concise' && (
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    )}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Concise</h4>
                    <p className="text-xs text-gray-600">Bullet points focused only on key decisions and outcomes.</p>
                  </div>
                </div>
              </div>
              
              {/* OPTION 2 - Detailed */}
              <div 
                onClick={() => handleSummaryStyleSelect('detailed')}
                className={`rounded-xl p-4 cursor-pointer transition-all duration-200 ${
                  selectedSummaryStyle === 'detailed' 
                    ? 'border-2 border-green-500 bg-green-50' 
                    : 'border border-gray-300 hover:border-gray-400'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center mt-1 ${
                    selectedSummaryStyle === 'detailed' 
                      ? 'bg-green-500' 
                      : 'border-2 border-gray-300'
                  }`}>
                    {selectedSummaryStyle === 'detailed' && (
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    )}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Detailed</h4>
                    <p className="text-xs text-gray-600">Full narrative summary including context and discussion points.</p>
                  </div>
                </div>
              </div>
              
              {/* OPTION 3 - Action Oriented */}
              <div 
                onClick={() => handleSummaryStyleSelect('action-oriented')}
                className={`rounded-xl p-4 cursor-pointer transition-all duration-200 ${
                  selectedSummaryStyle === 'action-oriented' 
                    ? 'border-2 border-green-500 bg-green-50' 
                    : 'border border-gray-300 hover:border-gray-400'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center mt-1 ${
                    selectedSummaryStyle === 'action-oriented' 
                      ? 'bg-green-500' 
                      : 'border-2 border-gray-300'
                  }`}>
                    {selectedSummaryStyle === 'action-oriented' && (
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    )}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Action Oriented</h4>
                    <p className="text-xs text-gray-600">Focuses primarily on tasks, owners, and upcoming deadlines.</p>
                  </div>
                </div>
              </div>
              
            </div>
          </div>
          
          {/* AUTOMATIC TASK COMPARISON SECTION */}
          <div className="flex items-center justify-between border-t border-gray-200 pt-8">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-lg font-semibold text-[#1a2b4f]">Automatic Task Comparison</h3>
                <span className="px-2 py-1 bg-green-100 text-green-600 text-xs font-medium rounded-full">RECOMMENDED</span>
              </div>
              <p className="text-sm text-gray-600">Automatically compare meeting outcomes with previous project tasks.</p>
            </div>
            <button
              onClick={() => setAutoTaskComparison(prev => !prev)}
              aria-label="Toggle Automatic Task Comparison"
              className={`w-12 h-6 rounded-full relative transition-colors flex-shrink-0 ${autoTaskComparison ? 'bg-green-500' : 'bg-gray-300'}`}
            >
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-200 ${autoTaskComparison ? 'right-1' : 'left-1'}`} />
            </button>
          </div>
          
          {/* BOTTOM ACTION BUTTONS */}
          <div className="flex justify-end gap-4 mt-8 pt-6 border-t border-gray-200">
            <button
              onClick={() => showToast('Changes discarded')}
              className="px-6 py-2 text-gray-600 hover:text-gray-800 btn-interactive"
            >
              Cancel
            </button>
            <button
              onClick={() => showToast('AI settings saved')}
              className="px-6 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium btn-interactive"
            >
              Save Changes
            </button>
          </div>
          
        </div>
        
      </main>
      
    </div>
  )
}

export default AISettingsPage
