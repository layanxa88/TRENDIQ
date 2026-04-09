import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface ColorContextType {
  primaryColor: string
  secondaryColor: string
  backgroundColor: string
  textColor: string
  setColors: (colors: { primary?: string; secondary?: string; background?: string; text?: string }) => void
}

const ColorContext = createContext<ColorContextType | undefined>(undefined)

export const useColors = () => {
  const context = useContext(ColorContext)
  if (!context) {
    throw new Error('useColors must be used within a ColorProvider')
  }
  return context
}

interface ColorProviderProps {
  children: ReactNode
}

export const ColorProvider: React.FC<ColorProviderProps> = ({ children }) => {
  // Load exact color from localStorage if available, otherwise use default
  const getStoredColor = () => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('trendPrimaryColor') || '#22C55E'
    }
    return '#22C55E'
  }
  
  const [primaryColor, setPrimaryColor] = useState(getStoredColor())
  const [secondaryColor, setSecondaryColor] = useState('#6B7280') // Default gray
  const [backgroundColor, setBackgroundColor] = useState('#FFFFFF') // Default white
  const [textColor, setTextColor] = useState('#111827') // Default dark gray

  // Update localStorage when primary color changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('trendPrimaryColor', primaryColor)
    }
  }, [primaryColor])

  const setColors = (colors: { primary?: string; secondary?: string; background?: string; text?: string }) => {
    if (colors.primary) {
      setPrimaryColor(colors.primary)
      if (typeof window !== 'undefined') {
        localStorage.setItem('trendPrimaryColor', colors.primary)
      }
    }
    if (colors.secondary) setSecondaryColor(colors.secondary)
    if (colors.background) setBackgroundColor(colors.background)
    if (colors.text) setTextColor(colors.text)
  }

  return (
    <ColorContext.Provider value={{
      primaryColor,
      secondaryColor,
      backgroundColor,
      textColor,
      setColors
    }}>
      {children}
    </ColorContext.Provider>
  )
}
