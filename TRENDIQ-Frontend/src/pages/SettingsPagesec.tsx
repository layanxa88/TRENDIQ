import React, { useState, useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import { Shield, Mail, Moon } from 'lucide-react'
import { showToast } from '../hooks/useToast'

const SettingsPage = () => {
  const [twoFAEnabled, setTwoFAEnabled] = useState(() => {
    const saved = localStorage.getItem('security_2fa')
    return saved !== null ? saved === 'true' : false
  })
  const [emailNotifications, setEmailNotifications] = useState(() => {
    const saved = localStorage.getItem('security_email_notifications')
    return saved !== null ? saved === 'true' : true
  })
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('security_dark_mode')
    return saved !== null ? saved === 'true' : false
  })

  useEffect(() => { localStorage.setItem('security_2fa', String(twoFAEnabled)) }, [twoFAEnabled])
  useEffect(() => { localStorage.setItem('security_email_notifications', String(emailNotifications)) }, [emailNotifications])
  useEffect(() => {
    localStorage.setItem('security_dark_mode', String(darkMode))
    document.documentElement.classList.toggle('dark', darkMode)
  }, [darkMode])

  const handleCancel = () => {
    showToast('Changes discarded')
  }

  const handleSaveChanges = () => {
    showToast('Security settings saved')
  }
  return (
    <div className="min-h-screen bg-[#F7F8FC]">
      
      {/* Main Content */}
      <main className="p-8">
        
        {/* Page Title */}
        <div className="mb-2">
          <h1 className="text-3xl font-bold text-[#1F3A78]">Settings</h1>
          <p className="text-sm text-[#64748B]">Manage your account, AI preferences, and tool integrations.</p>
        </div>
        
        {/* Tabs */}
        <div className="flex gap-8 mb-8 mt-8">
          <NavLink 
            to="/settings" 
            end
            className={({ isActive }) => 
              `pb-2 transition-colors ${
                isActive ? 'text-green-600 border-b-2 border-green-600 font-medium' : 'text-[#64748B]'
              }`
            }
          >
            General
          </NavLink>
          <NavLink 
            to="/settings/ai" 
            className={({ isActive }) => 
              `pb-2 transition-colors ${
                isActive ? 'text-green-600 border-b-2 border-green-600 font-medium' : 'text-[#64748B]'
              }`
            }
          >
            AI Integration
          </NavLink>
          <NavLink 
            to="/settings/security" 
            className={({ isActive }) => 
              `pb-2 transition-colors ${
                isActive ? 'text-green-600 border-b-2 border-green-600 font-medium' : 'text-[#64748B]'
              }`
            }
          >
            Security
          </NavLink>
        </div>
        
        {/* Main Settings Card */}
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
          
          <div className="grid grid-cols-2 gap-8">
            {/* Left Column - Security Settings */}
            <div>
              <h3 className="text-lg font-semibold text-[#1F3A78] mb-2">Security Settings</h3>
              <p className="text-sm text-[#64748B] mb-6">Manage your authentication and account safety.</p>
              
              {/* Change Password Section */}
              <div className="mb-8">
                <h4 className="text-sm font-medium text-[#64748B] mb-4">CHANGE PASSWORD</h4>
                
                <div className="space-y-4">
                  <div>
                    <input 
                      type="password" 
                      placeholder="Current Password"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#16A34A]"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <input 
                        type="password" 
                        placeholder="New Password"
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#16A34A]"
                      />
                    </div>
                    <div>
                      <input 
                        type="password" 
                        placeholder="Confirm Password"
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#16A34A]"
                      />
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Two-Factor Authentication Card */}
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-200 rounded-lg flex items-center justify-center">
                      <Shield className="w-5 h-5 text-gray-600" />
                    </div>
                    <div>
                      <h4 className="font-medium text-[#1F3A78]">Two-Factor Authentication</h4>
                      <p className="text-sm text-[#64748B]">Add an extra layer of security.</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setTwoFAEnabled(prev => !prev)}
                    aria-label="Toggle Two-Factor Authentication"
                    className={`w-12 h-6 rounded-full relative transition-colors flex-shrink-0 ${twoFAEnabled ? 'bg-green-500' : 'bg-gray-300'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-200 ${twoFAEnabled ? 'right-1' : 'left-1'}`} />
                  </button>
                </div>
              </div>
            </div>
            
            {/* Right Column - Appearance & Alerts */}
            <div>
              <h3 className="text-lg font-semibold text-[#1F3A78] mb-2">Appearance & Alerts</h3>
              <p className="text-sm text-[#64748B] mb-6">Customize your interface and notification flow.</p>
              
              <div className="space-y-4">
                {/* Email Notifications Row */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-[#16A34A] bg-opacity-20 rounded-lg flex items-center justify-center">
                        <Mail className="w-5 h-5 text-[#16A34A]" />
                      </div>
                      <div>
                        <h4 className="font-medium text-[#1F3A78]">Email Notifications</h4>
                        <p className="text-sm text-[#64748B]">Send automated reports and summaries.</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setEmailNotifications(prev => !prev)}
                      aria-label="Toggle Email Notifications"
                      className={`w-12 h-6 rounded-full relative transition-colors flex-shrink-0 ${emailNotifications ? 'bg-green-500' : 'bg-gray-300'}`}
                    >
                      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-200 ${emailNotifications ? 'right-1' : 'left-1'}`} />
                    </button>
                  </div>
                </div>
                
                {/* Dark Mode Row */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-200 rounded-lg flex items-center justify-center">
                        <Moon className="w-5 h-5 text-gray-600" />
                      </div>
                      <div>
                        <h4 className="font-medium text-[#1F3A78]">Dark Mode</h4>
                        <p className="text-sm text-[#64748B]">Enable high contrast dark theme.</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setDarkMode(prev => !prev)}
                      aria-label="Toggle Dark Mode"
                      className={`w-12 h-6 rounded-full relative transition-colors flex-shrink-0 ${darkMode ? 'bg-green-500' : 'bg-gray-300'}`}
                    >
                      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-200 ${darkMode ? 'right-1' : 'left-1'}`} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Bottom Actions */}
          <div className="flex justify-end gap-4 mt-12">
            <button 
              onClick={handleCancel}
              className="px-6 py-2 text-[#64748B] hover:text-gray-700"
            >
              Cancel
            </button>
            <button 
              onClick={handleSaveChanges}
              className="px-6 py-2 bg-[#16A34A] hover:bg-green-600 text-white rounded-lg font-medium"
            >
              Save Changes
            </button>
          </div>
          
        </div>
        
      </main>
      
    </div>
  )
}

export default SettingsPage
