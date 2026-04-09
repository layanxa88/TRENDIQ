import React, { useState, useEffect } from 'react'
import axios from 'axios'

interface FigmaImagesProps {
  accessToken: string
  fileId: string
  onLogoUrl: (url: string) => void
  onHeroImageUrl: (url: string) => void
  onPrimaryColor: (color: string) => void
}

export const FigmaImages: React.FC<FigmaImagesProps> = ({ 
  accessToken, 
  fileId, 
  onLogoUrl, 
  onHeroImageUrl,
  onPrimaryColor 
}) => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (accessToken && fileId) {
      // Clear any cached data
      localStorage.removeItem('trendPrimaryColor')
      localStorage.removeItem('trendLogoUrl')
      localStorage.removeItem('trendHeroImageUrl')
      
      fetchFigmaAssets()
    }
  }, [accessToken, fileId])

  const fetchFigmaAssets = async () => {
    setLoading(true)
    setError('')
    console.log('🔄 Fetching ALL image nodes with thumbnails...')

    try {
      // Get file structure
      const fileResponse = await axios.get(`https://api.figma.com/v1/files/${fileId}`, {
        headers: {
          'X-Figma-Token': accessToken
        }
      })

      console.log('✅ Figma file loaded:', fileResponse.data.document.name)
      
      // Find ALL nodes that can have images
      const allImageNodes: any[] = []
      const findAllImageNodes = (node: any) => {
        // Check if node can be exported as image
        if (node.type === 'FRAME' || 
            node.type === 'COMPONENT' || 
            node.type === 'INSTANCE' || 
            node.type === 'RECTANGLE' || 
            node.type === 'ELLIPSE' || 
            node.type === 'VECTOR' ||
            node.type === 'GROUP') {
          
          allImageNodes.push({
            id: node.id,
            name: node.name,
            type: node.type,
            width: node.absoluteBoundingBox?.width || node.width,
            height: node.absoluteBoundingBox?.height || node.height
          })
        }
        
        if (node.children) {
          node.children.forEach(findAllImageNodes)
        }
      }
      
      findAllImageNodes(fileResponse.data.document)
      
      console.log(`🔍 Found ${allImageNodes.length} image-capable nodes`)
      
      // Generate thumbnails for all nodes (smaller scale for thumbnails)
      if (allImageNodes.length > 0) {
        const nodeIds = allImageNodes.map(n => n.id)
        const imagesResponse = await axios.get(
          `https://api.figma.com/v1/images/${fileId}?ids=${nodeIds.join(',')}&format=png&scale=0.5`,
          {
            headers: {
              'X-Figma-Token': accessToken
            }
          }
        )
        
        console.log('🖼️ Thumbnails generated:', imagesResponse.data.images)
        
        // Store all nodes with thumbnails for manual selection
        const nodesWithThumbnails = allImageNodes.map(node => ({
          ...node,
          thumbnailUrl: imagesResponse.data.images[node.id] || null
        }))
        
        localStorage.setItem('allFigmaNodes', JSON.stringify(nodesWithThumbnails, null, 2))
        localStorage.setItem('figmaScanComplete', 'true')
        
        console.log('📋 All nodes with thumbnails:', nodesWithThumbnails)
        
        // Auto-select obvious candidates based on naming
        const logoNode = nodesWithThumbnails.find(n => 
          n.name.toLowerCase().includes('logo') || 
          n.name.toLowerCase().includes('trend') ||
          n.name.toLowerCase().includes('brand')
        )
        
        const heroNode = nodesWithThumbnails.find(n => 
          n.name.toLowerCase().includes('hero') || 
          n.name.toLowerCase().includes('illustration') ||
          n.name.toLowerCase().includes('mockup')
        )
        
        const buttonNode = nodesWithThumbnails.find(n => 
          n.name.toLowerCase().includes('sign up') || 
          n.name.toLowerCase().includes('button')
        )
        
        if (logoNode?.thumbnailUrl) {
          onLogoUrl(logoNode.thumbnailUrl.replace('scale=0.5', 'scale=2'))
          localStorage.setItem('trendLogoUrl', logoNode.thumbnailUrl.replace('scale=0.5', 'scale=2'))
          console.log('🏷️ Auto-selected logo:', logoNode.name)
        }
        
        if (heroNode?.thumbnailUrl) {
          onHeroImageUrl(heroNode.thumbnailUrl.replace('scale=0.5', 'scale=2'))
          localStorage.setItem('trendHeroImageUrl', heroNode.thumbnailUrl.replace('scale=0.5', 'scale=2'))
          console.log('🖼️ Auto-selected hero:', heroNode.name)
        }
        
        if (buttonNode) {
          const fullNode = findNodeById(fileResponse.data.document, buttonNode.id)
          if (fullNode?.fills?.[0]) {
            const fill = fullNode.fills[0]
            if (fill.type === 'SOLID' && fill.color) {
              const hex = rgbToHex(fill.color.r, fill.color.g, fill.color.b)
              onPrimaryColor(hex)
              localStorage.setItem('trendPrimaryColor', hex)
              console.log('🎨 Auto-selected color from:', buttonNode.name, hex)
            }
          }
        }
      }
      
    } catch (err: any) {
      console.error('❌ Error:', err.message || err)
      setError('Failed to fetch Figma assets')
    } finally {
      setLoading(false)
    }
  }

  const findNodeByName = (node: any, name: string): string | null => {
    const searchName = name.toLowerCase()
    
    const traverse = (currentNode: any): string | null => {
      if (currentNode.name && currentNode.name.toLowerCase() === searchName) {
        return currentNode.id
      }
      
      if (currentNode.name && currentNode.name.toLowerCase().includes(searchName)) {
        return currentNode.id
      }
      
      if (currentNode.children) {
        for (const child of currentNode.children) {
          const result = traverse(child)
          if (result) return result
        }
      }
      
      return null
    }
    
    return traverse(node)
  }

  const findNodeById = (node: any, id: string): any => {
    const traverse = (currentNode: any): any => {
      if (currentNode.id === id) {
        return currentNode
      }
      
      if (currentNode.children) {
        for (const child of currentNode.children) {
          const result = traverse(child)
          if (result) return result
        }
      }
      
      return null
    }
    
    return traverse(node)
  }

  const rgbToHex = (r: number, g: number, b: number) => {
    const toHex = (n: number) => {
      const hex = Math.round(n * 255).toString(16)
      return hex.length === 1 ? '0' + hex : hex
    }
    return '#' + toHex(r) + toHex(g) + toHex(b)
  }

  // This component is invisible - it just handles the data fetching
  return null
}
