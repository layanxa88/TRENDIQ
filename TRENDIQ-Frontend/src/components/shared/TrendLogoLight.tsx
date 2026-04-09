import React from 'react'

interface TrendLogoLightProps {
  className?: string
}

const TrendLogoLight: React.FC<TrendLogoLightProps> = ({ className = '' }) => {
  return (
    <svg
      width="120"
      height="32"
      viewBox="0 0 120 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <text
        fontFamily="Inter, ui-sans-serif, system-ui, sans-serif"
        fontWeight="800"
        fontSize="26"
        letterSpacing="2"
      >
        <tspan x="0" y="26" fill="#ffffff">TRE</tspan>
        <tspan fill="#22c55e">N</tspan>
        <tspan fill="#ffffff">D</tspan>
      </text>
      <circle cx="113" cy="6" r="4" fill="#22c55e" />
    </svg>
  )
}

export default TrendLogoLight
