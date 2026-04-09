import React from 'react'
import { useColors } from '../../contexts/ColorContext'

interface FigmaButtonProps {
  children: React.ReactNode
  variant?: 'primary' | 'secondary'
  size?: 'sm' | 'md' | 'lg'
  className?: string
  onClick?: () => void
}

export const FigmaButton: React.FC<FigmaButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'md',
  className = '',
  onClick 
}) => {
  const { primaryColor, secondaryColor, textColor } = useColors()
  
  const baseClasses = 'font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2'
  
  const variantClasses = {
    primary: `hover:opacity-90 focus:ring-offset-2`,
    secondary: `hover:opacity-90 focus:ring-offset-2`
  }
  
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg'
  }

  const buttonStyle = variant === 'primary' 
    ? { backgroundColor: primaryColor, color: '#FFFFFF' }
    : { backgroundColor: secondaryColor, color: textColor || '#000000' }

  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      style={buttonStyle}
      onClick={onClick}
    >
      {children}
    </button>
  )
}
