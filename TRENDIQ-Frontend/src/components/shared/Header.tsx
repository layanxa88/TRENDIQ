import React from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../ui/Button'
import ContainerLogo from '../../assets/Container.svg'

export const Header: React.FC = () => {
  return (
    <header className="px-10 py-5 border-b border-gray-100">
      <div className="max-w-7xl mx-auto flex items-center justify-between">

        <Link to="/" className="flex items-center">
          <img src={ContainerLogo} alt="TREND" className="h-8" />
        </Link>

        <nav className="flex items-center gap-6">
          <Link
            to="/login"
            className="text-gray-600 hover:text-gray-900 transition-colors font-medium text-sm"
          >
            Log In
          </Link>
          <Link to="/register">
            <Button variant="primary" size="sm">Sign up</Button>
          </Link>
        </nav>

      </div>
    </header>
  )
}
