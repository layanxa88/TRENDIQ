import React from 'react'
import { FigmaButton } from './FigmaButton'

export const ButtonDemo: React.FC = () => {
  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Generated Button Component</h3>
      
      <div className="space-y-4">
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2">Primary Button</h4>
          <div className="flex gap-2">
            <FigmaButton size="sm">Small</FigmaButton>
            <FigmaButton size="md">Medium</FigmaButton>
            <FigmaButton size="lg">Large</FigmaButton>
          </div>
        </div>
        
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2">Secondary Button</h4>
          <div className="flex gap-2">
            <FigmaButton variant="secondary" size="sm">Small</FigmaButton>
            <FigmaButton variant="secondary" size="md">Medium</FigmaButton>
            <FigmaButton variant="secondary" size="lg">Large</FigmaButton>
          </div>
        </div>
        
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Usage Example:</h4>
          <pre className="text-xs bg-gray-900 text-gray-100 p-3 rounded overflow-x-auto">
{`import { FigmaButton } from './components/FigmaButton'

// Basic usage
<FigmaButton>Click me</FigmaButton>

// With variants
<FigmaButton variant="secondary">Secondary</FigmaButton>
<FigmaButton size="lg">Large Button</FigmaButton>

// With custom styles
<FigmaButton className="w-full">Full Width</FigmaButton>`}
          </pre>
        </div>
      </div>
    </div>
  )
}
