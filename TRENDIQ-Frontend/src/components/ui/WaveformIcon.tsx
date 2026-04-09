import React from 'react'

interface WaveformIconProps {
  className?: string
}

export const WaveformIcon: React.FC<WaveformIconProps> = ({ className = '' }) => {
  return (
    <div className={`flex items-center space-x-1 ${className}`}>
      <div className="w-0.5 h-4 bg-slate-300 rounded-full"></div>
      <div className="w-0.5 h-6 bg-slate-400 rounded-full"></div>
      <div className="w-0.5 h-8 bg-slate-500 rounded-full"></div>
      <div className="w-0.5 h-10 bg-slate-600 rounded-full"></div>
      <div className="w-0.5 h-8 bg-slate-500 rounded-full"></div>
      <div className="w-0.5 h-6 bg-slate-400 rounded-full"></div>
      <div className="w-0.5 h-4 bg-slate-300 rounded-full"></div>
    </div>
  )
}
