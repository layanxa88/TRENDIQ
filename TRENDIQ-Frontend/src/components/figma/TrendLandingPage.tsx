import React from 'react'
import { FigmaButton } from './FigmaButton'

interface TrendLandingPageProps {
  logoUrl?: string
  heroImageUrl?: string
  primaryColor?: string
}

export const TrendLandingPage: React.FC<TrendLandingPageProps> = ({ 
  logoUrl, 
  heroImageUrl, 
  primaryColor = '#22C55E' 
}) => {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* TREND Logo - TEXT BASED */}
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="flex items-center">
                  <span className="text-2xl font-bold text-gray-900">TREND</span>
                  <div className="w-3 h-3 bg-emerald-500 rounded-full ml-2"></div>
                </div>
              </div>
            </div>
            
            {/* Navigation */}
            <nav className="hidden md:flex space-x-8">
              <a href="#" className="text-gray-600 hover:text-emerald-500 px-3 py-2 text-sm font-medium">Product</a>
              <a href="#" className="text-gray-600 hover:text-emerald-500 px-3 py-2 text-sm font-medium">Solutions</a>
              <a href="#" className="text-gray-600 hover:text-emerald-500 px-3 py-2 text-sm font-medium">Pricing</a>
              <a href="#" className="text-gray-600 hover:text-emerald-500 px-3 py-2 text-sm font-medium">Resources</a>
            </nav>
            
            {/* CTA Button */}
            <div className="flex items-center space-x-4">
              <FigmaButton variant="secondary" size="sm">Sign In</FigmaButton>
              <FigmaButton size="sm">Get Started</FigmaButton>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-gray-50 to-white py-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Hero Content */}
            <div className="space-y-8">
              <div className="space-y-6">
                <h1 className="text-5xl lg:text-6xl font-black leading-tight">
                  <span className="text-gray-900">Your Meetings,</span>
                  <br />
                  <span className="text-emerald-500 font-black">Elevated.</span>
                </h1>
                <p className="text-xl text-gray-600 leading-relaxed max-w-lg">
                  Transform your virtual meetings with intelligent scheduling, seamless collaboration, and powerful insights. 
                  The future of productive meetings is here.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <FigmaButton size="lg" className="text-lg px-8 py-4 bg-emerald-500 hover:bg-emerald-600 rounded-full">
                  Start Free Trial
                </FigmaButton>
                <FigmaButton variant="secondary" size="lg" className="text-lg px-8 py-4 border-gray-300 text-gray-700 hover:bg-gray-50 rounded-full">
                  Watch Demo
                </FigmaButton>
              </div>
            </div>
            
            {/* Hero Image - MATCHING REFERENCE */}
            <div className="relative">
              <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8">
                <div className="flex flex-col items-center justify-center space-y-8">
                  {/* Audio Waveform Visualization */}
                  <div className="w-full h-32 flex items-center justify-center">
                    <div className="flex items-end space-x-1 h-full justify-center">
                      <div className="w-2 bg-emerald-500 rounded-t" style={{ height: '40%' }}></div>
                      <div className="w-2 bg-emerald-500 rounded-t" style={{ height: '70%' }}></div>
                      <div className="w-2 bg-emerald-500 rounded-t" style={{ height: '50%' }}></div>
                      <div className="w-2 bg-emerald-500 rounded-t" style={{ height: '85%' }}></div>
                      <div className="w-2 bg-emerald-500 rounded-t" style={{ height: '60%' }}></div>
                      <div className="w-2 bg-emerald-500 rounded-t" style={{ height: '95%' }}></div>
                      <div className="w-2 bg-emerald-500 rounded-t" style={{ height: '35%' }}></div>
                      <div className="w-2 bg-emerald-500 rounded-t" style={{ height: '75%' }}></div>
                      <div className="w-2 bg-emerald-500 rounded-t" style={{ height: '80%' }}></div>
                      <div className="w-2 bg-emerald-500 rounded-t" style={{ height: '45%' }}></div>
                      <div className="w-2 bg-emerald-500 rounded-t" style={{ height: '90%' }}></div>
                      <div className="w-2 bg-emerald-500 rounded-t" style={{ height: '100%' }}></div>
                      <div className="w-2 bg-emerald-500 rounded-t" style={{ height: '55%' }}></div>
                      <div className="w-2 bg-emerald-500 rounded-t" style={{ height: '65%' }}></div>
                      <div className="w-2 bg-emerald-500 rounded-t" style={{ height: '85%' }}></div>
                      <div className="w-2 bg-emerald-500 rounded-t" style={{ height: '70%' }}></div>
                      <div className="w-2 bg-emerald-500 rounded-t" style={{ height: '95%' }}></div>
                      <div className="w-2 bg-emerald-500 rounded-t" style={{ height: '50%' }}></div>
                      <div className="w-2 bg-emerald-500 rounded-t" style={{ height: '80%' }}></div>
                      <div className="w-2 bg-emerald-500 rounded-t" style={{ height: '90%' }}></div>
                      <div className="w-2 bg-emerald-500 rounded-t" style={{ height: '100%' }}></div>
                      <div className="w-2 bg-emerald-500 rounded-t" style={{ height: '65%' }}></div>
                      <div className="w-2 bg-emerald-500 rounded-t" style={{ height: '85%' }}></div>
                      <div className="w-2 bg-emerald-500 rounded-t" style={{ height: '75%' }}></div>
                      <div className="w-2 bg-emerald-500 rounded-t" style={{ height: '95%' }}></div>
                    </div>
                  </div>
                  
                  {/* Central Audio Icon */}
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                    <svg className="w-8 h-8 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.415z" clipRule="evenodd" />
                    </svg>
                  </div>
                  
                  {/* Audio Controls */}
                  <div className="flex items-center justify-center space-x-6">
                    <button className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300 transition-colors">
                      <svg className="w-5 h-5 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M7.707 14.707a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l2.293 2.293a1 1 0 010 1.414z" clipRule="evenodd" />
                      </svg>
                    </button>
                    <button className="w-14 h-14 bg-emerald-500 rounded-full flex items-center justify-center hover:bg-emerald-600 transition-colors shadow-lg">
                      <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                      </svg>
                    </button>
                    <button className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300 transition-colors">
                      <svg className="w-5 h-5 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Everything you need to build amazing products
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Beautiful components, perfect typography, and thoughtful interactions that your users will love.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100">
              <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-6 bg-emerald-100">
                <div className="w-6 h-6 rounded bg-emerald-600"></div>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Beautiful Design</h3>
              <p className="text-gray-600">
                Carefully crafted components with attention to detail and pixel-perfect implementation.
              </p>
            </div>
            
            {/* Feature 2 */}
            <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100">
              <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-6 bg-blue-100">
                <div className="w-6 h-6 rounded bg-blue-600"></div>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Developer Experience</h3>
              <p className="text-gray-600">
                Built with developers in mind. Clean code, great documentation, and easy customization.
              </p>
            </div>
            
            {/* Feature 3 */}
            <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100">
              <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-6 bg-purple-100">
                <div className="w-6 h-6 rounded bg-purple-600"></div>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Accessible by Default</h3>
              <p className="text-gray-600">
                WCAG compliant components that work for everyone, including screen readers and keyboard navigation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-emerald-600">
        <div className="max-w-4xl mx-auto px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-6">
            Ready to build something amazing?
          </h2>
          <p className="text-xl text-emerald-100 mb-8">
            Join thousands of developers who are already creating beautiful products with our components.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <FigmaButton size="lg" className="text-lg px-8 py-4 bg-white text-emerald-600 hover:bg-gray-50 rounded-full">
              Get Started Now
            </FigmaButton>
            <FigmaButton variant="secondary" size="lg" className="text-lg px-8 py-4 border-white text-white hover:bg-emerald-700 rounded-full">
              View Examples
            </FigmaButton>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center mb-4">
                <div className="flex items-center">
                  <span className="text-2xl font-bold text-gray-900">TREND</span>
                  <div className="w-3 h-3 bg-emerald-500 rounded-full ml-2"></div>
                </div>
              </div>
              <p className="text-gray-400">
                Design like you mean it. Beautiful components for modern web applications.
              </p>
            </div>
            
            <div>
              <h4 className="text-white font-semibold mb-4">Product</h4>
              <ul className="space-y-2">
                <li><a href="#" className="hover:text-white">Components</a></li>
                <li><a href="#" className="hover:text-white">Templates</a></li>
                <li><a href="#" className="hover:text-white">Icons</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-white font-semibold mb-4">Resources</h4>
              <ul className="space-y-2">
                <li><a href="#" className="hover:text-white">Documentation</a></li>
                <li><a href="#" className="hover:text-white">Examples</a></li>
                <li><a href="#" className="hover:text-white">Support</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-white font-semibold mb-4">Company</h4>
              <ul className="space-y-2">
                <li><a href="#" className="hover:text-white">About</a></li>
                <li><a href="#" className="hover:text-white">Blog</a></li>
                <li><a href="#" className="hover:text-white">Careers</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-white font-semibold mb-4">Legal</h4>
              <ul className="space-y-2">
                <li><a href="#" className="hover:text-white">Privacy</a></li>
                <li><a href="#" className="hover:text-white">Terms</a></li>
                <li><a href="#" className="hover:text-white">Security</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center">
            <p className="text-gray-400">
              © 2024 TREND. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
