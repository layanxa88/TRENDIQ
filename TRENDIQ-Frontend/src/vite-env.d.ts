/// <reference types="vite/client" />

declare module '*.svg' {
  const svgUrl: string
  export default svgUrl
}

declare module '*.png' {
  const pngUrl: string
  export default pngUrl
}

declare module '*.jpg' {
  const jpgUrl: string
  export default jpgUrl
}
