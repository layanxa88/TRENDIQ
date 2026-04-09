import React, { useState } from 'react'
import {
  Globe, Lock, Cpu, Server, Save,
  ToggleLeft, ToggleRight,
} from 'lucide-react'

const SettingsPage: React.FC = () => {
  const [settings, setSettings] = useState({
    siteName: 'TREND IQ',
    siteDescription: 'AI-powered meeting documentation & Asana task tracking',
    maintenanceMode: false,
    allowRegistration: true,
    maxUploadSize: 50,
    defaultUserRole: 'USER',
    sessionTimeout: 7,
    emailNotifications: true,
    autoTranscription: true,
    asanaIntegration: true,
  })
  const [saved, setSaved] = useState(true)

  const update = (key: string, value: any) => {
    setSettings((s) => ({ ...s, [key]: value }))
    setSaved(false)
  }

  return (
    <div className="p-8 max-w-3xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#1a2b4f]">Site Settings</h1>
        <p className="text-sm text-gray-500 mt-1">Configure platform behavior, security, and integrations.</p>
      </div>

      <div className="space-y-6">

        <Section title="General" desc="Basic site information and branding." icon={<Globe className="w-5 h-5 text-blue-600" />} bg="bg-blue-100">
          <InputRow label="Site Name" value={settings.siteName} onChange={(v) => update('siteName', v)} />
          <InputRow label="Site Description" value={settings.siteDescription} onChange={(v) => update('siteDescription', v)} />
        </Section>

        <Section title="Security & Access" desc="Control registration, sessions, and permissions." icon={<Lock className="w-5 h-5 text-red-600" />} bg="bg-red-100">
          <ToggleRow label="Allow New Registration" desc="Enable or disable new user sign-ups."
            value={settings.allowRegistration} onChange={(v) => update('allowRegistration', v)} />
          <ToggleRow label="Maintenance Mode" desc="Only admins can access while enabled."
            value={settings.maintenanceMode} onChange={(v) => update('maintenanceMode', v)} />
          <div className="flex items-center justify-between py-3.5">
            <div><p className="text-sm font-medium text-gray-800">Default User Role</p><p className="text-[11px] text-gray-500 mt-0.5">Role assigned to new users.</p></div>
            <select value={settings.defaultUserRole} onChange={(e) => update('defaultUserRole', e.target.value)}
              className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 outline-none focus:ring-2 focus:ring-green-400 cursor-pointer">
              <option value="USER">User</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
          <div className="flex items-center justify-between py-3.5">
            <div><p className="text-sm font-medium text-gray-800">Session Timeout</p><p className="text-[11px] text-gray-500 mt-0.5">Days before JWT token expires.</p></div>
            <div className="flex items-center gap-2">
              <input type="number" min={1} max={90} value={settings.sessionTimeout}
                onChange={(e) => update('sessionTimeout', parseInt(e.target.value) || 7)}
                className="w-20 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 outline-none focus:ring-2 focus:ring-green-400 text-center" />
              <span className="text-xs text-gray-500">days</span>
            </div>
          </div>
        </Section>

        <Section title="Features & Integrations" desc="Toggle platform features and third-party integrations." icon={<Cpu className="w-5 h-5 text-purple-600" />} bg="bg-purple-100">
          <ToggleRow label="Email Notifications" desc="Send email notifications for important events."
            value={settings.emailNotifications} onChange={(v) => update('emailNotifications', v)} />
          <ToggleRow label="Auto Transcription" desc="Automatically transcribe meetings after recording."
            value={settings.autoTranscription} onChange={(v) => update('autoTranscription', v)} />
          <ToggleRow label="Asana Integration" desc="Enable Asana task syncing from meeting summaries."
            value={settings.asanaIntegration} onChange={(v) => update('asanaIntegration', v)} />
          <div className="flex items-center justify-between py-3.5">
            <div><p className="text-sm font-medium text-gray-800">Max Upload Size</p><p className="text-[11px] text-gray-500 mt-0.5">Maximum file upload size for recordings.</p></div>
            <div className="flex items-center gap-2">
              <input type="number" min={1} max={500} value={settings.maxUploadSize}
                onChange={(e) => update('maxUploadSize', parseInt(e.target.value) || 50)}
                className="w-20 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 outline-none focus:ring-2 focus:ring-green-400 text-center" />
              <span className="text-xs text-gray-500">MB</span>
            </div>
          </div>
        </Section>

        <Section title="System Information" desc="Current platform version and environment." icon={<Server className="w-5 h-5 text-green-600" />} bg="bg-green-100">
          <div className="grid grid-cols-2 gap-3 py-2">
            {[
              ['Platform', 'TREND IQ v1.0.0'], ['Environment', 'Development'],
              ['Database', 'PostgreSQL'], ['ORM', 'Prisma 7'],
              ['Runtime', 'Node.js'], ['Frontend', 'React 18 + TypeScript'],
              ['Styling', 'Tailwind CSS'], ['Auth', 'JWT (bcryptjs)'],
            ].map(([label, value]) => (
              <div key={label} className="bg-gray-50 rounded-xl p-3">
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">{label}</p>
                <p className="text-sm font-medium text-[#1a2b4f]">{value}</p>
              </div>
            ))}
          </div>
        </Section>

        <div className="flex justify-end pt-2 pb-8">
          <button onClick={() => setSaved(true)} disabled={saved}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold transition-all ${
              saved ? 'bg-gray-100 text-gray-400 cursor-default' : 'bg-green-500 hover:bg-green-600 text-white shadow-sm'
            }`}>
            <Save className="w-4 h-4" /> {saved ? 'All Changes Saved' : 'Save Settings'}
          </button>
        </div>

      </div>
    </div>
  )
}

/* ── Sub-components ─────────────────────────────────────────────── */

const Section: React.FC<{ title: string; desc: string; icon: React.ReactNode; bg: string; children: React.ReactNode }> = ({ title, desc, icon, bg, children }) => (
  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
    <div className="flex items-center gap-3 mb-5">
      <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center flex-shrink-0`}>{icon}</div>
      <div>
        <h3 className="text-base font-semibold text-[#1a2b4f]">{title}</h3>
        <p className="text-[11px] text-gray-500 mt-0.5">{desc}</p>
      </div>
    </div>
    <div className="divide-y divide-gray-100">{children}</div>
  </div>
)

const InputRow: React.FC<{ label: string; value: string; onChange: (v: string) => void }> = ({ label, value, onChange }) => (
  <div className="flex items-center justify-between py-3.5 gap-4">
    <p className="text-sm font-medium text-gray-800 flex-shrink-0">{label}</p>
    <input type="text" value={value} onChange={(e) => onChange(e.target.value)}
      className="flex-1 max-w-sm px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 outline-none focus:ring-2 focus:ring-green-400 transition-colors text-right" />
  </div>
)

const ToggleRow: React.FC<{ label: string; desc: string; value: boolean; onChange: (v: boolean) => void }> = ({ label, desc, value, onChange }) => (
  <div className="flex items-center justify-between py-3.5">
    <div><p className="text-sm font-medium text-gray-800">{label}</p><p className="text-[11px] text-gray-500 mt-0.5">{desc}</p></div>
    <button onClick={() => onChange(!value)} className="flex-shrink-0">
      {value ? <ToggleRight className="w-8 h-8 text-green-500" /> : <ToggleLeft className="w-8 h-8 text-gray-300" />}
    </button>
  </div>
)

export default SettingsPage
