import React from 'react'
import { Calendar, Edit3, Download, Bot, CheckSquare, Trash2, FileText } from 'lucide-react'

const RoadmapPage = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* TREND Logo */}
        <div className="flex justify-center mb-8">
          <img src="/src/assets/Container.svg" alt="TREND" className="h-12" />
        </div>

        {/* Main Page Title Section */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-blue-900 mb-4">
              Q3 Product Roadmap & Expansion Strategy
            </h1>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-gray-600">
                <Calendar className="w-4 h-4" />
                <span className="text-sm">October 24, 2023</span>
              </div>
              <div className="flex -space-x-2">
                <div className="w-6 h-6 rounded-full bg-blue-500 border-2 border-white"></div>
                <div className="w-6 h-6 rounded-full bg-green-500 border-2 border-white"></div>
                <div className="w-6 h-6 rounded-full bg-purple-500 border-2 border-white"></div>
                <div className="w-6 h-6 rounded-full bg-orange-500 border-2 border-white"></div>
              </div>
            </div>
          </div>
          <div className="flex gap-3">
            <button className="px-4 py-2 bg-white border border-gray-300 rounded-lg flex items-center gap-2 text-sm">
              <Edit3 className="w-4 h-4" />
              Edit All
            </button>
            <button className="px-4 py-2 bg-white border border-gray-300 rounded-lg flex items-center gap-2 text-sm">
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>

        {/* Section 1: AI-Generated Summaries */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-green-600" />
              <h2 className="text-lg font-medium text-blue-900">AI-Generated Summaries</h2>
            </div>
            <span className="text-xs text-gray-500">Editable Content</span>
          </div>

          <div className="space-y-4">
            {/* Card 1: Expansion Strategy */}
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-lg font-medium text-blue-900">Expansion Strategy</h3>
                <Edit3 className="w-4 h-4 text-gray-400" />
              </div>
              <p className="text-gray-600 leading-relaxed">
                Our strategic expansion focuses on entering new markets while strengthening our core offerings. 
                We prioritize sustainable growth through targeted partnerships and localized adaptations, 
                ensuring our solutions resonate with diverse customer segments across different regions.
              </p>
            </div>

            {/* Card 2: Infrastructure Upgrade */}
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-lg font-medium text-blue-900">Infrastructure Upgrade</h3>
                <Edit3 className="w-4 h-4 text-gray-400" />
              </div>
              <p className="text-gray-600 leading-relaxed">
                Modernizing our technical infrastructure to support increased demand and improve system reliability. 
                This includes cloud migration, implementing microservices architecture, and enhancing security protocols 
                to ensure optimal performance and scalability for future growth.
              </p>
            </div>
          </div>
        </div>

        {/* Section 2: Action Items & Task List */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <CheckSquare className="w-5 h-5 text-blue-900" />
            <h2 className="text-lg font-medium text-blue-900">Action Items & Task List</h2>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-6">
            <div className="space-y-4">
              {/* Task 1 */}
              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <input type="checkbox" className="w-4 h-4 rounded border-gray-300" />
                  <span className="text-gray-800">Market research and analysis for APAC expansion</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-medium rounded">HIGH</span>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-blue-500"></div>
                    <span className="text-sm text-gray-600">Sarah L</span>
                  </div>
                  <span className="text-sm text-gray-500">Oct 30</span>
                </div>
              </div>

              {/* Task 2 */}
              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <input type="checkbox" className="w-4 h-4 rounded border-gray-300" />
                  <span className="text-gray-800">Infrastructure security audit and updates</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded">MEDIUM</span>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-green-500"></div>
                    <span className="text-sm text-gray-600">Marcus T</span>
                  </div>
                  <span className="text-sm text-gray-500">Nov 02</span>
                </div>
              </div>

              {/* Task 3 */}
              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <input type="checkbox" className="w-4 h-4 rounded border-gray-300" />
                  <span className="text-gray-800">Documentation update for new features</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded">LOW</span>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-purple-500"></div>
                    <span className="text-sm text-gray-600">David K</span>
                  </div>
                  <span className="text-sm text-gray-500">Nov 05</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Action Bar */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex justify-between items-center">
            <button className="flex items-center gap-2 text-gray-500 hover:text-gray-700">
              <Trash2 className="w-4 h-4" />
              <span className="text-sm">Discard Draft</span>
            </button>
            <button className="px-4 py-2 border border-gray-300 rounded-lg flex items-center gap-2 text-sm">
              <FileText className="w-4 h-4" />
              Save as PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RoadmapPage
