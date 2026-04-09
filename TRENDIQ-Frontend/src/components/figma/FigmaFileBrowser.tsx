import React, { useState, useEffect } from 'react'
import { Folder, File, Search, Loader2 } from 'lucide-react'
import axios from 'axios'

interface FigmaFile {
  key: string
  name: string
  thumbnail_url?: string
  last_modified: string
}

interface FigmaFileBrowserProps {
  accessToken: string
  onSelectFile: (fileId: string) => void
}

export const FigmaFileBrowser: React.FC<FigmaFileBrowserProps> = ({ 
  accessToken, 
  onSelectFile 
}) => {
  const [files, setFiles] = useState<FigmaFile[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>('')
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    fetchFiles()
  }, [accessToken])

  const fetchFiles = async () => {
    setLoading(true)
    setError('')
    
    try {
      const response = await axios.get('https://api.figma.com/v1/me/files', {
        headers: {
          'X-Figma-Token': accessToken
        }
      })
      
      setFiles(response.data.files || [])
    } catch (err) {
      setError('Failed to fetch files. Please check your access token.')
      console.error('Error fetching Figma files:', err)
    } finally {
      setLoading(false)
    }
  }

  const filteredFiles = files.filter(file =>
    file.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center mb-4">
        <Folder className="w-6 h-6 text-purple-600 mr-2" />
        <h2 className="text-xl font-semibold text-gray-900">Your Figma Files</h2>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search files..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        />
      </div>

      {loading && (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
          <span className="ml-2 text-gray-600">Loading files...</span>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      {!loading && !error && (
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {filteredFiles.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              {searchTerm ? 'No files found matching your search.' : 'No files found.'}
            </p>
          ) : (
            filteredFiles.map((file) => (
              <div
                key={file.key}
                onClick={() => onSelectFile(file.key)}
                className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <File className="w-5 h-5 text-gray-400 mr-3" />
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{file.name}</p>
                  <p className="text-sm text-gray-500">
                    Last modified: {new Date(file.last_modified).toLocaleDateString()}
                  </p>
                </div>
                {file.thumbnail_url && (
                  <img
                    src={file.thumbnail_url}
                    alt={file.name}
                    className="w-12 h-12 object-cover rounded border border-gray-200"
                  />
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
