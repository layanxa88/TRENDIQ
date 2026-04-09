import React from 'react'
import { TrendLandingPage } from './TrendLandingPage'

interface TrendLandingPageWithColorsProps {
  logoUrl?: string
  heroImageUrl?: string
}

export const TrendLandingPageWithColors: React.FC<TrendLandingPageWithColorsProps> = ({ 
  logoUrl, 
  heroImageUrl 
}) => {
  return (
    <TrendLandingPage 
      logoUrl="/assets/logo.png"
      heroImageUrl="/assets/hero.png"
    />
  )
}
