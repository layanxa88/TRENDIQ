import React from 'react'
import { useColors } from '../../contexts/ColorContext'

export const ColorDisplay: React.FC = () => {
  const { primaryColor } = useColors()

  return (
    <div className="fixed bottom-4 left-4 bg-white rounded-lg shadow-lg p-4 z-50">
      <div className="text-sm font-medium text-gray-900 mb-2">Current TREND Color:</div>
      <div className="flex items-center space-x-2">
        <div 
          className="w-8 h-8 rounded border border-gray-300"
          style={{ backgroundColor: primaryColor }}
        ></div>
        <code className="text-xs bg-gray-100 px-2 py-1 rounded">{primaryColor}</code>
      </div>
      <div className="text-xs text-gray-500 mt-1">
        Extracted from Figma file
      </div>
    </div>
  )
}
