import React from 'react'
import { AlertTriangle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const MinutesVerifiedPage: React.FC = () => {
  const navigate = useNavigate()
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 flex items-center justify-center">
      
      {/* Main Card */}
      <div className="w-96 bg-white rounded-2xl shadow-lg p-10 text-center">
        
        {/* Top Icon - Asana 3-dot logo */}
        <div className="flex justify-center mb-6">
          <div className="relative w-8 h-6">
            {/* Bottom two dots */}
            <div className="flex gap-1.5 absolute bottom-0 left-1/2 -translate-x-1/2">
              <div className="w-2.5 h-2.5 bg-red-500 rounded-full"></div>
              <div className="w-2.5 h-2.5 bg-red-500 rounded-full"></div>
            </div>
            {/* Top dot */}
            <div className="w-2.5 h-2.5 bg-red-500 rounded-full absolute top-1 left-1/2 -translate-x-1/2"></div>
          </div>
        </div>

        {/* Main Title */}
        <h1 className="text-2xl font-bold text-blue-900 mb-4">Minutes Verified.</h1>

        {/* Description */}
        <p className="text-gray-600 text-sm leading-relaxed mb-8">
          Tasks have been successfully dispatched to<br />
          <span className="text-red-500 font-medium">Asana</span>. Your workspace is now updated.
        </p>

        {/* Action Button */}
        <div className="flex justify-center">
          <button className="bg-blue-900 hover:bg-blue-800 text-white font-medium text-sm rounded-full h-11 px-8 flex items-center justify-center gap-2.5 transition-colors shadow-sm">
            <AlertTriangle className="w-4 h-4" />
            View in Asana
          </button>
        </div>

        {/* Continue Button */}
        <div className="flex justify-center mt-4">
          <button 
            onClick={() => navigate('/summary')}
            className="bg-green-500 hover:bg-green-600 text-white font-medium text-sm rounded-full h-11 px-8 flex items-center justify-center gap-2.5 transition-colors shadow-sm"
          >
            View Meeting Minutes
          </button>
        </div>

      </div>

    </div>
  )
}

export default MinutesVerifiedPage
