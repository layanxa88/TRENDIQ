import React from 'react'
import { Button } from '../ui/Button'

export const HeroSection: React.FC = () => {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="font-bold" style={{ fontSize: '76px', lineHeight: '0.9', color: '#1e3a8a' }}>
          Your
        </h1>
        <h1 className="font-bold" style={{ fontSize: '76px', lineHeight: '0.9', color: '#1e3a8a' }}>
          Meetings,
        </h1>
        <h1 className="font-bold" style={{ fontSize: '76px', lineHeight: '0.9', color: '#22c55e' }}>
          Elevated.
        </h1>
      </div>

      <p className="text-gray-600 text-lg leading-relaxed" style={{ maxWidth: '420px' }}>
        Professional AI transcription that turns your conversations into structured, actionable data in real-time.
      </p>

      <div className="flex flex-col sm:flex-row gap-4">
        <Button variant="primary" size="lg">
          Start Free Trial
        </Button>
        <Button variant="secondary" size="lg">
          Watch Demo
        </Button>
      </div>
    </div>
  )
}
