import React, { useState, useEffect } from 'react'
import { Image, Download, Eye, Loader2, Layers } from 'lucide-react'
import axios from 'axios'
import { FigmaButton } from './FigmaButton'

interface FigmaNode {
  id: string
  name: string
  type: string
  fills?: any[]
  strokes?: any[]
  absoluteBoundingBox?: {
    x: number
    y: number
    width: number
    height: number
  }
  styles?: {
    fill?: string
    stroke?: string
    fontSize?: number
    fontFamily?: string
    fontWeight?: number
    textAlignHorizontal?: string
    paddingLeft?: number
    paddingRight?: number
    paddingTop?: number
    paddingBottom?: number
    backgroundColor?: string
    hexColor?: string
    borderColor?: string
    hexBorderColor?: string
    color?: string
    hexTextColor?: string
    opacity?: number
    borderWidth?: string
    borderRadius?: string
    width?: string
    height?: string
    fontSizeString?: string
    textAlign?: string
    letterSpacing?: string
    lineHeight?: string
  }
  children?: any[]
}

interface FigmaAssetPreviewProps {
  accessToken: string
  fileId: string | null
}

export const FigmaAssetPreview: React.FC<FigmaAssetPreviewProps> = ({ 
  accessToken, 
  fileId 
}) => {
  const [nodes, setNodes] = useState<FigmaNode[]>([])
  const [selectedNode, setSelectedNode] = useState<FigmaNode | null>(null)
  const [imageUrl, setImageUrl] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>('')
  const [buttonStyles, setButtonStyles] = useState<any>(null)
  const [extractedColors, setExtractedColors] = useState<any>(null)

  useEffect(() => {
    if (fileId) {
      fetchFileNodes()
    } else {
      setNodes([])
      setSelectedNode(null)
      setImageUrl('')
    }
  }, [fileId, accessToken])

  const fetchFileNodes = async () => {
    if (!fileId) return
    
    setLoading(true)
    setError('')
    
    try {
      const headers: any = {}
      if (accessToken) {
        headers['X-Figma-Token'] = accessToken
      }
      
      const response = await axios.get(`https://api.figma.com/v1/files/${fileId}`, {
        headers
      })
      
      const allNodes: FigmaNode[] = []
      const traverseNodes = (node: any) => {
        if (node.type === 'COMPONENT' || node.type === 'FRAME' || node.type === 'RECTANGLE' || node.type === 'TEXT' || node.type === 'GROUP') {
          const nodeData = {
            id: node.id,
            name: node.name,
            type: node.type,
            fills: node.fills,
            strokes: node.strokes,
            absoluteBoundingBox: node.absoluteBoundingBox,
            styles: {},
            children: node.children
          }

          // Extract styles for all components
          if (node.name.toLowerCase().includes('button') || 
              node.name.toLowerCase().includes('header') ||
              node.name.toLowerCase().includes('hero') ||
              node.name.toLowerCase().includes('section') ||
              node.name.toLowerCase().includes('text') ||
              node.name.toLowerCase().includes('title') ||
              node.name.toLowerCase().includes('heading')) {
            nodeData.styles = extractComponentStyles(node)
          }

          // Collect all colors from the design - specifically target sign up button
          if (node.fills && node.fills.length > 0) {
            const fill = node.fills[0]
            if (fill.type === 'SOLID' && fill.color) {
              const hex = rgbToHex(fill.color.r, fill.color.g, fill.color.b)
              
              // Look specifically for "sign up" button
              if (node.name && node.name.toLowerCase().includes('sign up')) {
                console.log('Found sign up button with color:', hex)
                setExtractedColors({
                  primary: hex,
                  background: hex,
                  text: hex
                })
                // Store in localStorage for immediate use
                localStorage.setItem('trendPrimaryColor', hex)
              }
              
              // Also look for "elevate" text
              if (node.name && node.name.toLowerCase().includes('elevate')) {
                console.log('Found elevate text with color:', hex)
                setExtractedColors({
                  primary: hex,
                  background: hex,
                  text: hex
                })
                localStorage.setItem('trendPrimaryColor', hex)
              }
              
              // Look for TREND logo
              if (node.name && node.name.toLowerCase().includes('trend')) {
                console.log('Found TREND element with color:', hex)
                setExtractedColors({
                  primary: hex,
                  background: hex,
                  text: hex
                })
                localStorage.setItem('trendPrimaryColor', hex)
              }
            }
          }

          allNodes.push(nodeData)
        }
        
        if (node.children) {
          node.children.forEach(traverseNodes)
        }
      }

      const rgbToHex = (r: number, g: number, b: number) => {
        const toHex = (n: number) => {
          const hex = Math.round(n * 255).toString(16)
          return hex.length === 1 ? '0' + hex : hex
        }
        return '#' + toHex(r) + toHex(g) + toHex(b)
      }

      const extractComponentStyles = (node: any) => {
        const styles: any = {}
        
        // Extract fill color
        if (node.fills && node.fills.length > 0) {
          const fill = node.fills[0]
          if (fill.type === 'SOLID' && fill.color) {
            const hex = rgbToHex(fill.color.r, fill.color.g, fill.color.b)
            styles.backgroundColor = hex
            styles.hexColor = hex
            if (fill.opacity) {
              styles.opacity = fill.opacity
            }
          }
        }

        // Extract stroke
        if (node.strokes && node.strokes.length > 0) {
          const stroke = node.strokes[0]
          if (stroke.type === 'SOLID' && stroke.color) {
            const hex = rgbToHex(stroke.color.r, stroke.color.g, stroke.color.b)
            styles.borderColor = hex
            styles.hexBorderColor = hex
          }
          if (stroke.weight) {
            styles.borderWidth = `${stroke.weight}px`
          }
        }

        // Extract corner radius
        if (node.cornerRadius) {
          styles.borderRadius = `${node.cornerRadius}px`
        } else if (node.rectangleCornerRadii) {
          styles.borderRadius = `${node.rectangleCornerRadii[0]}px`
        }

        // Extract padding from auto layout
        if (node.layoutMode === 'HORIZONTAL' || node.layoutMode === 'VERTICAL') {
          if (node.paddingLeft) styles.paddingLeft = `${node.paddingLeft}px`
          if (node.paddingRight) styles.paddingRight = `${node.paddingRight}px`
          if (node.paddingTop) styles.paddingTop = `${node.paddingTop}px`
          if (node.paddingBottom) styles.paddingBottom = `${node.paddingBottom}px`
        }

        // Extract text styles
        if (node.type === 'TEXT' || node.style) {
          const textStyle = node.style || {}
          if (textStyle.fontSize) {
            styles.fontSize = textStyle.fontSize
            styles.fontSizeString = `${textStyle.fontSize}px`
          }
          if (textStyle.fontFamily) styles.fontFamily = textStyle.fontFamily
          if (textStyle.fontWeight) styles.fontWeight = textStyle.fontWeight
          if (textStyle.textAlignHorizontal) styles.textAlign = textStyle.textAlignHorizontal.toLowerCase()
          if (textStyle.letterSpacing) styles.letterSpacing = `${textStyle.letterSpacing}px`
          if (textStyle.lineHeight) styles.lineHeight = textStyle.lineHeight.unit === 'PIXELS' ? `${textStyle.lineHeight.value}px` : textStyle.lineHeight.value
          
          // Extract text color
          if (node.fills && node.fills.length > 0) {
            const fill = node.fills[0]
            if (fill.type === 'SOLID' && fill.color) {
              const hex = rgbToHex(fill.color.r, fill.color.g, fill.color.b)
              styles.color = hex
              styles.hexTextColor = hex
            }
          }
        }

        // Extract dimensions
        if (node.absoluteBoundingBox) {
          styles.width = `${Math.round(node.absoluteBoundingBox.width)}px`
          styles.height = `${Math.round(node.absoluteBoundingBox.height)}px`
        }

        return styles
      }
      
      if (response.data.document) {
        traverseNodes(response.data.document)
      }
      
      setNodes(allNodes)
    } catch (err) {
      setError('Failed to fetch file content. Please check the file ID and permissions.')
      console.error('Error fetching Figma file:', err)
    } finally {
      setLoading(false)
    }
  }

  const generateImage = async (nodeId: string) => {
    if (!fileId) return
    
    setLoading(true)
    setError('')
    
    try {
      const headers: any = {}
      if (accessToken) {
        headers['X-Figma-Token'] = accessToken
      }
      
      const response = await axios.get(
        `https://api.figma.com/v1/images/${fileId}?ids=${nodeId}&format=png&scale=2`,
        { headers }
      )
      
      if (response.data.images[nodeId]) {
        setImageUrl(response.data.images[nodeId])
      }
    } catch (err) {
      setError('Failed to generate image. Please check your permissions.')
      console.error('Error generating image:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleNodeSelect = (node: FigmaNode) => {
    setSelectedNode(node)
    generateImage(node.id)
  }

  const downloadImage = () => {
    if (imageUrl) {
      const link = document.createElement('a')
      link.href = imageUrl
      link.download = `${selectedNode?.name || 'figma-asset'}.png`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  if (!fileId) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center mb-4">
          <Eye className="w-6 h-6 text-purple-600 mr-2" />
          <h2 className="text-xl font-semibold text-gray-900">Asset Preview</h2>
        </div>
        <p className="text-gray-500 text-center py-8">
          Select a file from the browser to preview its assets.
        </p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center mb-4">
        <Eye className="w-6 h-6 text-purple-600 mr-2" />
        <h2 className="text-xl font-semibold text-gray-900">Asset Preview</h2>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
          <span className="ml-2 text-gray-600">Loading...</span>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      {!loading && !error && (
        <div className="space-y-4">
          <div className="max-h-48 overflow-y-auto space-y-2">
            {nodes.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No components found in this file.</p>
            ) : (
              nodes.map((node) => (
                <div
                  key={node.id}
                  onClick={() => handleNodeSelect(node)}
                  className={`flex items-center p-2 border rounded-lg cursor-pointer transition-colors ${
                    selectedNode?.id === node.id
                      ? 'border-purple-500 bg-purple-50'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <Layers className="w-4 h-4 text-gray-400 mr-2" />
                  <span className="text-sm font-medium text-gray-900">{node.name}</span>
                  <span className="ml-auto text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                    {node.type}
                  </span>
                </div>
              ))
            )}
          </div>

          {selectedNode && imageUrl && (
            <div className="border-t pt-4">
              <div className="mb-3">
                <h3 className="font-medium text-gray-900 mb-1">{selectedNode.name}</h3>
                <p className="text-sm text-gray-500">
                  {selectedNode.type} • 
                  {selectedNode.absoluteBoundingBox && 
                    ` ${Math.round(selectedNode.absoluteBoundingBox.width)}×${Math.round(selectedNode.absoluteBoundingBox.height)}px`
                  }
                </p>
              </div>
              
              {/* Show extracted styles for Button component */}
              {selectedNode.name.toLowerCase().includes('button') && selectedNode.styles && Object.keys(selectedNode.styles).length > 0 && (
                <div className="mb-4 p-3 bg-purple-50 rounded-lg">
                  <h4 className="text-sm font-medium text-purple-900 mb-2">Extracted Styles:</h4>
                  <div className="text-xs text-purple-700 space-y-1">
                    {Object.entries(selectedNode.styles).map(([key, value]) => (
                      <div key={key}>
                        <span className="font-medium">{key}:</span> {value}
                      </div>
                    ))}
                  </div>
                  {selectedNode.styles.hexColor && (
                    <div className="mt-3 p-2 bg-white rounded border border-purple-200">
                      <p className="text-xs font-medium text-purple-900">Primary Color: {selectedNode.styles.hexColor}</p>
                    </div>
                  )}
                </div>
              )}
              
              <div className="relative bg-gray-50 rounded-lg p-4 mb-3">
                <img
                  src={imageUrl}
                  alt={selectedNode.name}
                  className="max-w-full h-auto rounded shadow-sm"
                />
              </div>
              
              <div className="flex gap-2">
                <FigmaButton onClick={downloadImage}>
                  <Download className="w-4 h-4 mr-2" />
                  Download PNG
                </FigmaButton>
                <button
                  onClick={() => setImageUrl('')}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Clear
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
