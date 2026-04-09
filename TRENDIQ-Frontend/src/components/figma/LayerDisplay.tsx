import React, { useEffect, useState } from 'react'

export const LayerDisplay: React.FC = () => {
  const [status, setStatus] = useState<string>('Loading...')
  const [foundNodes, setFoundNodes] = useState<any[]>([])

  useEffect(() => {
    // Check scan status
    const checkStatus = () => {
      const scanComplete = localStorage.getItem('figmaScanComplete')
      const logoUrl = localStorage.getItem('trendLogoUrl')
      const heroUrl = localStorage.getItem('trendHeroImageUrl')
      const primaryColor = localStorage.getItem('trendPrimaryColor')
      
      if (scanComplete === 'true') {
        setStatus('✅ Scan Complete!')
        setFoundNodes([
          { name: 'Logo', found: !!logoUrl, url: logoUrl },
          { name: 'Hero', found: !!heroUrl, url: heroUrl },
          { name: 'Primary Color', found: !!primaryColor, value: primaryColor }
        ])
      } else {
        setStatus('🔄 Scanning Figma file...')
        setFoundNodes([])
      }
    }

    checkStatus()
    const interval = setInterval(checkStatus, 1000)
    
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="fixed bottom-4 left-4 bg-white rounded-lg shadow-lg p-4 z-50 max-w-md">
      <div className="text-sm font-medium text-gray-900 mb-2">🎯 Figma Assets Status:</div>
      <div className="text-xs text-gray-600 space-y-2">
        <div className="font-medium">{status}</div>
        
        {foundNodes.length > 0 && (
          <div className="space-y-1 pt-2 border-t border-gray-200">
            {foundNodes.map((node, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className={node.found ? 'text-green-600' : 'text-red-600'}>
                  {node.found ? '✅' : '❌'} {node.name}:
                </span>
                {node.value && (
                  <code className="text-xs bg-gray-100 px-1 rounded">{node.value}</code>
                )}
                {node.found && !node.value && (
                  <span className="text-xs text-green-600">Found</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
