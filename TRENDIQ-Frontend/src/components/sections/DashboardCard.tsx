import React from 'react'
import { Card } from '../ui/Card'
import { WaveformIcon } from '../ui/WaveformIcon'

export const DashboardCard: React.FC = () => {
  return (
    <Card className="p-8" style={{ width: '480px', minHeight: '320px' } as React.CSSProperties}>
      {/* Waveform Icon - centered at top */}
      <div className="flex justify-center mb-10">
        <WaveformIcon />
      </div>

      {/* Profile icon + text placeholder lines */}
      <div className="flex items-start space-x-3 mb-8">
        <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
          <div className="w-4 h-4 bg-gray-400 rounded-full"></div>
        </div>
        <div className="flex-1 space-y-2 pt-1">
          <div className="h-1.5 bg-gray-100 rounded-full w-1/4"></div>
          <div className="h-1.5 bg-gray-100 rounded-full w-full"></div>
          <div className="h-1.5 bg-gray-100 rounded-full w-3/4"></div>
        </div>
      </div>

      {/* Green Insight row */}
      <div className="bg-green-50 rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-6 h-6 bg-green-200 rounded-lg flex items-center justify-center">
              <div className="w-3 h-3 bg-green-500 rounded-sm"></div>
            </div>
            <div className="space-y-1.5">
              <div className="h-1.5 bg-green-200 rounded-full w-20"></div>
              <div className="h-1.5 bg-green-200 rounded-full w-32"></div>
              <div className="h-1.5 bg-green-200 rounded-full w-16"></div>
            </div>
          </div>
          <span className="text-green-600 font-semibold text-xs uppercase tracking-wide">
            INSIGHT
          </span>
        </div>
      </div>
    </Card>
  )
}
