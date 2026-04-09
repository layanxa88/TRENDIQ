import React, { useEffect, useState } from 'react'

export const NodeSelector: React.FC = () => {
  const [nodes, setNodes] = useState<any[]>([])
  const [selectedLogo, setSelectedLogo] = useState<string>('')
  const [selectedHero, setSelectedHero] = useState<string>('')

  useEffect(() => {
    const checkNodes = () => {
      const storedNodes = localStorage.getItem('allFigmaNodes')
      const scanComplete = localStorage.getItem('figmaScanComplete')
      
      if (scanComplete === 'true' && storedNodes) {
        try {
          const parsedNodes = JSON.parse(storedNodes)
          setNodes(parsedNodes)
          
          // Auto-select based on current selections
          const currentLogo = localStorage.getItem('trendLogoUrl')
          const currentHero = localStorage.getItem('trendHeroImageUrl')
          
          if (currentLogo) setSelectedLogo(currentLogo)
          if (currentHero) setSelectedHero(currentHero)
        } catch (err) {
          console.error('Error parsing nodes:', err)
        }
      }
    }

    checkNodes()
    const interval = setInterval(checkNodes, 1000)
    
    return () => clearInterval(interval)
  }, [])

  const selectLogo = (nodeId: string, thumbnailUrl: string) => {
    const highResUrl = thumbnailUrl.replace('scale=0.5', 'scale=2')
    setSelectedLogo(highResUrl)
    localStorage.setItem('trendLogoUrl', highResUrl)
    console.log('🏷️ Manual logo selection:', nodeId, highResUrl)
    
    // Trigger update
    window.dispatchEvent(new Event('storage'))
  }

  const selectHero = (nodeId: string, thumbnailUrl: string) => {
    const highResUrl = thumbnailUrl.replace('scale=0.5', 'scale=2')
    setSelectedHero(highResUrl)
    localStorage.setItem('trendHeroImageUrl', highResUrl)
    console.log('🖼️ Manual hero selection:', nodeId, highResUrl)
    
    // Trigger update
    window.dispatchEvent(new Event('storage'))
  }

  if (nodes.length === 0) {
    return (
      <div className="fixed bottom-4 left-4 bg-white rounded-lg shadow-lg p-4 z-50 max-w-md">
        <div className="text-sm font-medium text-gray-900 mb-2">🔍 Loading Figma Nodes...</div>
        <div className="text-xs text-gray-500">Fetching all image-capable nodes...</div>
      </div>
    )
  }

  return (
    <div className="fixed bottom-4 left-4 bg-white rounded-lg shadow-lg p-4 z-50 max-w-lg max-h-96 overflow-y-auto">
      <div className="text-sm font-medium text-gray-900 mb-3">🎯 Select Figma Assets:</div>
      
      <div className="space-y-4">
        {/* Logo Selection */}
        <div>
          <div className="text-xs font-medium text-gray-700 mb-2">🏷️ LOGO:</div>
          <div className="grid grid-cols-2 gap-2">
            {nodes
              .filter(node => 
                node.name.toLowerCase().includes('logo') || 
                node.name.toLowerCase().includes('trend') ||
                node.name.toLowerCase().includes('brand')
              )
              .map((node, index) => (
                <button
                  key={node.id}
                  onClick={() => selectLogo(node.id, node.thumbnailUrl)}
                  className={`p-2 border rounded text-xs ${
                    selectedLogo === node.thumbnailUrl.replace('scale=0.5', 'scale=2')
                      ? 'border-green-500 bg-green-50' 
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  {node.thumbnailUrl ? (
                    <img 
                      src={node.thumbnailUrl} 
                      alt={node.name}
                      className="w-full h-12 object-contain mb-1"
                    />
                  ) : (
                    <div className="w-full h-12 bg-gray-200 mb-1 flex items-center justify-center text-gray-500">
                      No img
                    </div>
                  )}
                  <div className="truncate">{node.name}</div>
                  <div className="text-gray-500">{node.type}</div>
                </button>
              ))}
          </div>
        </div>

        {/* Hero Selection */}
        <div>
          <div className="text-xs font-medium text-gray-700 mb-2">🖼️ HERO:</div>
          <div className="grid grid-cols-2 gap-2">
            {nodes
              .filter(node => 
                node.name.toLowerCase().includes('hero') || 
                node.name.toLowerCase().includes('illustration') ||
                node.name.toLowerCase().includes('mockup')
              )
              .map((node, index) => (
                <button
                  key={node.id}
                  onClick={() => selectHero(node.id, node.thumbnailUrl)}
                  className={`p-2 border rounded text-xs ${
                    selectedHero === node.thumbnailUrl.replace('scale=0.5', 'scale=2')
                      ? 'border-green-500 bg-green-50' 
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  {node.thumbnailUrl ? (
                    <img 
                      src={node.thumbnailUrl} 
                      alt={node.name}
                      className="w-full h-12 object-contain mb-1"
                    />
                  ) : (
                    <div className="w-full h-12 bg-gray-200 mb-1 flex items-center justify-center text-gray-500">
                      No img
                    </div>
                  )}
                  <div className="truncate">{node.name}</div>
                  <div className="text-gray-500">{node.type}</div>
                </button>
              ))}
          </div>
        </div>

        {/* All Nodes */}
        <div className="pt-3 border-t border-gray-200">
          <div className="text-xs font-medium text-gray-700 mb-2">📋 ALL NODES ({nodes.length}):</div>
          <div className="max-h-32 overflow-y-auto space-y-1">
            {nodes.map((node, index) => (
              <div key={node.id} className="text-xs text-gray-600 flex justify-between">
                <span className="truncate">{node.name}</span>
                <span className="text-gray-400">{node.type}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
