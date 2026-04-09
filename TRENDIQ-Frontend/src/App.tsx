import React, { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'

import AppLayout from './layouts/AppLayout'
import PublicLayout from './layouts/PublicLayout'
import AdminLayout from './layouts/AdminLayout'
import { UserProvider } from './contexts/UserContext'
import ProtectedRoute from './components/ProtectedRoute'
import PublicOnlyRoute from './components/PublicOnlyRoute'

import AdminOverviewPage from './pages/admin/OverviewPage'
import AdminUsersPage from './pages/admin/UsersPage'
import AdminMeetingsPage from './pages/admin/MeetingsPage'
import AdminCategoriesPage from './pages/admin/CategoriesPage'
import AdminTasksPage from './pages/admin/TasksPage'
import AdminSettingsPage from './pages/admin/SettingsPage'

import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import SetupPage from './pages/SetupPage'
import DashboardPage from './pages/DashboardPage'
import RecordPage from './pages/RecordPage'
import CreateMeetingPage from './pages/CreateMeetingPage'
import TranscriptDashboardPage from './pages/TranscriptDashboardPage'
import MinutesVerifiedPage from './pages/MinutesVerifiedPage'
import MeetingSummaryPage from './pages/MeetingSummaryPage'
import HistoryPage from './pages/HistoryPage'
import ProfileSettingsPage from './pages/ProfileSettingsPage'
import AISettingsPage from './pages/AISettingsPage'
import SettingsPagesec from './pages/SettingsPagesec'
import RoadmapPage from './pages/RoadmapPage'
import InputTranscriptPage from './pages/InputTranscriptPage'
import SpeakerDiarizationPage from './pages/SpeakerDiarizationPage'
import { LanguageProvider } from './contexts/LanguageContext'

// Component that adds key to force remount on navigation
function CreateMeetingWithKey() {
  const location = useLocation()
  // Force remount by using pathname + search as key
  return <CreateMeetingPage key={location.key} />
}

function App() {
  return (
    <LanguageProvider>
    <UserProvider>
    <BrowserRouter>
      <Routes>

        {/* Public pages — no persistent sidebar */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/landing" element={<LandingPage />} />

          {/* Redirect to /dashboard if already logged in */}
          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signin" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/signup" element={<RegisterPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route path="/setup" element={<SetupPage />} />
          </Route>
        </Route>

        {/* App pages — persistent sidebar + footer */}
        <Route element={<AppLayout />}>
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/record" element={<RecordPage />} />
            <Route path="/create-meeting" element={<CreateMeetingWithKey />} />
            <Route path="/transcript" element={<TranscriptDashboardPage />} />
            <Route path="/transcript/:meetingId" element={<TranscriptDashboardPage />} />
            <Route path="/minutes-verified" element={<MinutesVerifiedPage />} />
            <Route path="/summary" element={<MeetingSummaryPage />} />
            <Route path="/summary/:meetingId" element={<MeetingSummaryPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/settings" element={<ProfileSettingsPage />} />
            <Route path="/settings/ai" element={<AISettingsPage />} />
            <Route path="/settings/security" element={<SettingsPagesec />} />
            <Route path="/roadmap" element={<RoadmapPage />} />
            <Route path="/input-transcript" element={<InputTranscriptPage />} />
            <Route path="/speaker-diarization" element={<SpeakerDiarizationPage />} />
          </Route>
        </Route>


        {/* Admin pages — sidebar + admin guard built into AdminLayout */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminOverviewPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/meetings" element={<AdminMeetingsPage />} />
            <Route path="/admin/categories" element={<AdminCategoriesPage />} />
            <Route path="/admin/tasks" element={<AdminTasksPage />} />
            <Route path="/admin/settings" element={<AdminSettingsPage />} />
          </Route>
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
    </UserProvider>
    </LanguageProvider>
  )
}

export default App