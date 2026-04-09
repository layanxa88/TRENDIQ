import React, { useState } from 'react'
import { Key, Eye, EyeOff, Link, ExternalLink } from 'lucide-react'

interface FigmaAuthProps {
  onAuth: (token: string) => void
  onFileUrl: (fileId: string) => void
}

export const FigmaAuth: React.FC<FigmaAuthProps> = ({ onAuth, onFileUrl }) => {
  const [token, setToken] = useState('')
  const [showToken, setShowToken] = useState(false)
  const [fileUrl, setFileUrl] = useState('')
  const [authMethod, setAuthMethod] = useState<'token' | 'url' | 'oauth'>('url')

  const handleTokenSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (token.trim()) {
      onAuth(token.trim())
    }
  }

  const handleFileUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (fileUrl.trim()) {
      // Extract file ID from Figma URL
      const match = fileUrl.match(/figma\.com\/file\/([a-zA-Z0-9]+)/)
      if (match && match[1]) {
        onFileUrl(match[1])
      } else {
        alert('Please enter a valid Figma file URL')
      }
    }
  }

  const handleOAuthLogin = () => {
    // Figma OAuth flow - for now we'll open the settings page
    window.open('https://www.figma.com/developers/api#access-tokens', '_blank')
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center mb-4">
          <Key className="w-6 h-6 text-purple-600 mr-2" />
          <h2 className="text-xl font-semibold text-gray-900">Connect to Figma</h2>
        </div>
        
        {/* Auth Method Tabs */}
        <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setAuthMethod('url')}
            className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
              authMethod === 'url'
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Link className="w-4 h-4 inline mr-1" />
            File URL
          </button>
          <button
            onClick={() => setAuthMethod('token')}
            className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
              authMethod === 'token'
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Key className="w-4 h-4 inline mr-1" />
            Access Token
          </button>
          <button
            onClick={() => setAuthMethod('oauth')}
            className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
              authMethod === 'oauth'
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <ExternalLink className="w-4 h-4 inline mr-1" />
            OAuth
          </button>
        </div>

        {/* File URL Method */}
        {authMethod === 'url' && (
          <div className="space-y-4">
            <p className="text-gray-600">
              Enter a Figma file URL to access a specific file directly.
            </p>
            <form onSubmit={handleFileUrlSubmit} className="space-y-4">
              <input
                type="url"
                value={fileUrl}
                onChange={(e) => setFileUrl(e.target.value)}
                placeholder="https://www.figma.com/file/..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                required
              />
              <button
                type="submit"
                className="w-full bg-purple-600 text-white py-2 px-4 rounded-lg hover:bg-purple-700 transition-colors"
              >
                Open File
              </button>
            </form>
            <div className="p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-700">
                <strong>Quick access:</strong> Just paste any Figma file URL and we'll extract the file ID automatically.
              </p>
            </div>
          </div>
        )}

        {/* Access Token Method */}
        {authMethod === 'token' && (
          <div className="space-y-4">
            <p className="text-gray-600">
              Enter your Figma Personal Access Token to browse all your files.
            </p>
            <form onSubmit={handleTokenSubmit} className="space-y-4">
              <div className="relative">
                <input
                  type={showToken ? 'text' : 'password'}
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="figd_xxxxxxxxxxxxxxxxxxxx"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowToken(!showToken)}
                  className="absolute right-2 top-2.5 text-gray-500 hover:text-gray-700"
                >
                  {showToken ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              <button
                type="submit"
                className="w-full bg-purple-600 text-white py-2 px-4 rounded-lg hover:bg-purple-700 transition-colors"
              >
                Connect to Figma
              </button>
            </form>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-2">
                <strong>How to get your token:</strong>
              </p>
              <ol className="text-sm text-gray-600 list-decimal list-inside space-y-1">
                <li>Go to Figma Settings</li>
                <li>Navigate to Account → Personal Access Tokens</li>
                <li>Click "Create new token"</li>
                <li>Copy and paste the token above</li>
              </ol>
            </div>
          </div>
        )}

        {/* OAuth Method */}
        {authMethod === 'oauth' && (
          <div className="space-y-4">
            <p className="text-gray-600">
              Use OAuth to securely connect your Figma account.
            </p>
            <button
              onClick={handleOAuthLogin}
              className="w-full bg-purple-600 text-white py-2 px-4 rounded-lg hover:bg-purple-700 transition-colors flex items-center justify-center"
            >
              <ExternalLink className="w-5 h-5 mr-2" />
              Login with Figma
            </button>
            <div className="p-3 bg-yellow-50 rounded-lg">
              <p className="text-sm text-yellow-700">
                <strong>Note:</strong> OAuth requires server-side setup. For now, this will open the Figma developers page where you can create an access token.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
