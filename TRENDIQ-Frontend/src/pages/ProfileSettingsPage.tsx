import React, { useState, useEffect, useRef } from 'react'
import { NavLink } from 'react-router-dom'
import { Camera, Edit3 } from 'lucide-react'
import { showToast } from '../hooks/useToast'
import { useLanguage } from '../contexts/LanguageContext'

const ProfileSettingsPage: React.FC = () => {
  const { language, setLanguage, t } = useLanguage()
  const [fullName, setFullName] = useState(() => localStorage.getItem('profile_fullName') ?? 'Mohamed saleh')
  const [email, setEmail] = useState(() => localStorage.getItem('profile_email') ?? 'moh.t@smartannotator.ai')
  const [profileImage, setProfileImage] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const [asanaEnabled, setAsanaEnabled] = useState(() => {
    const saved = localStorage.getItem('integration_asana')
    return saved !== null ? saved === 'true' : true
  })
  const [googleCalendarEnabled, setGoogleCalendarEnabled] = useState(() => {
    const saved = localStorage.getItem('integration_google_calendar')
    return saved !== null ? saved === 'true' : false
  })

  useEffect(() => { localStorage.setItem('integration_asana', String(asanaEnabled)) }, [asanaEnabled])
  useEffect(() => { localStorage.setItem('integration_google_calendar', String(googleCalendarEnabled)) }, [googleCalendarEnabled])

  const handleLanguageToggle = () => {
    setLanguage(language === 'en' ? 'ar' : 'en')
  }

  const handleChangePhoto = () => {
    fileInputRef.current?.click()
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setProfileImage(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleManageSubscription = () => {
    showToast('Opening subscription management...')
  }

  const handleAddMapping = () => {
    showToast('Add Voice Mapping — coming soon')
  }

  const handleEditMapping = (name: string) => {
    showToast(`Edit mapping for ${name} — coming soon`)
  }

  const handleCancel = () => {
    setFullName(localStorage.getItem('profile_fullName') ?? 'Mohamed saleh')
    setEmail(localStorage.getItem('profile_email') ?? 'moh.t@smartannotator.ai')
    showToast('Changes discarded')
  }

  const handleSaveChanges = () => {
    localStorage.setItem('profile_fullName', fullName)
    localStorage.setItem('profile_email', email)
    showToast('Profile saved successfully')
  }
  return (
    <div className="min-h-screen bg-[#F5F7FA]" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      
      {/* MAIN CONTENT AREA */}
      <main className="p-8">
        
        {/* Page Title */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-[#1a2b4f]">{t('settings')}</h1>
          <button
            onClick={handleLanguageToggle}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <span className="text-sm font-medium">{language === 'en' ? '🇺🇸 English' : '🇸🇦 العربية'}</span>
            <span className="text-xs text-gray-500">↔</span>
          </button>
        </div>
        
        {/* TABS */}
        <div className="flex gap-8 mb-8">
          <NavLink 
            to="/settings" 
            end
            className={({ isActive }) => 
              `text-sm font-medium pb-2 border-b-2 transition-colors ${
                isActive ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`
            }
          >
            Profile
          </NavLink>
          <NavLink 
            to="/settings/ai"
            className={({ isActive }) => 
              `text-sm font-medium pb-2 border-b-2 transition-colors ${
                isActive ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`
            }
          >
            AI Settings
          </NavLink>
          <NavLink 
            to="/settings/security"
            className={({ isActive }) => 
              `text-sm font-medium pb-2 border-b-2 transition-colors ${
                isActive ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`
            }
          >
            Security
          </NavLink>
        </div>

        {/* PROFILE TAB CONTENT */}
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
          
          {/* Profile Photo Section */}
          <div className="flex items-center gap-6 mb-8">
            <div className="relative">
              {profileImage ? (
                <img 
                  src={profileImage} 
                  alt="Profile" 
                  className="w-24 h-24 rounded-full object-cover border-4 border-gray-100"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-3xl font-bold">
                  {fullName.charAt(0).toUpperCase()}
                </div>
              )}
              <button
                onClick={handleChangePhoto}
                className="absolute bottom-0 right-0 w-8 h-8 bg-blue-600 hover:bg-blue-700 rounded-full flex items-center justify-center text-white shadow-lg transition-colors"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-1">{fullName}</h2>
              <p className="text-sm text-gray-500">{email}</p>
            </div>
          </div>

          {/* Form Fields */}
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter your full name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter your email"
              />
            </div>
          </div>

          {/* Integration Toggles */}
          <div className="mt-8 pt-8 border-t border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Integrations</h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h4 className="font-medium text-gray-900">Asana</h4>
                  <p className="text-sm text-gray-500">Sync tasks with Asana</p>
                </div>
                <button
                  onClick={() => setAsanaEnabled(!asanaEnabled)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    asanaEnabled ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      asanaEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h4 className="font-medium text-gray-900">Google Calendar</h4>
                  <p className="text-sm text-gray-500">Sync meetings with Google Calendar</p>
                </div>
                <button
                  onClick={() => setGoogleCalendarEnabled(!googleCalendarEnabled)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    googleCalendarEnabled ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      googleCalendarEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-8 flex gap-3">
            <button
              onClick={handleSaveChanges}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg py-3 transition-colors"
            >
              Save Changes
            </button>
            <button
              onClick={handleCancel}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg py-3 transition-colors"
            >
              Discard
            </button>
          </div>
        </div>

        {/* Hidden File Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/jpg,image/webp"
          onChange={handleFileSelect}
          className="hidden"
        />
        
      </main>
      
    </div>
  )
}

export default ProfileSettingsPage