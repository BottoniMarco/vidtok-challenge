'use client'

import { useEffect, useRef, useImperativeHandle, forwardRef, useState } from 'react'
import { fabric } from 'fabric'
import { save } from '@/lib/storage'
import ViewToggle from './ViewToggle'
import ToolSidebar from './ToolSidebar'

// Configure fabric.js to include custom properties
const _toObject = fabric.Object.prototype.toObject
fabric.Object.prototype.toObject = function(props) {
  return _toObject.call(this, ['vidtokPrompt', 'vidtokOriginalIndex', 'vidtokOriginalUrl'].concat(props || []))
}

const CanvasBoard = forwardRef(({ images, savedCanvas, onChange, onActiveObjectChange, onEditReplace, activeTool = 'hand', toolSidebarActions }, ref) => {
  const canvasRef = useRef(null)
  const fabricCanvasRef = useRef(null)
  const containerRef = useRef(null)

  // Initialize fabric canvas
  useEffect(() => {
    if (!canvasRef.current) return

    // Add a small delay to ensure DOM is ready
    const initCanvas = () => {
      try {
        const canvas = new fabric.Canvas(canvasRef.current, {
          width: 1280,
          height: 720,
          backgroundColor: '#1f2937'
        })

        fabricCanvasRef.current = canvas

        // Handle object selection
        canvas.on('selection:created', (e) => {
          onActiveObjectChange?.(e.selected?.[0] || null)
        })

        canvas.on('selection:updated', (e) => {
          onActiveObjectChange?.(e.selected?.[0] || null)
        })

        canvas.on('selection:cleared', () => {
          onActiveObjectChange?.(null)
        })


        // Auto-save on canvas changes with throttling
        let saveTimeout = null
        const persist = () => {
          if (saveTimeout) clearTimeout(saveTimeout)
          saveTimeout = setTimeout(() => {
            const json = canvas.toJSON()
            save('VIDTOK_CANVAS', json)
            onChange?.(json)
          }, 500) // Throttle saves to every 500ms
        }

        canvas.on('object:added', persist)
        canvas.on('object:modified', persist)
        canvas.on('object:removed', persist)
        canvas.on('path:created', persist) // For brush drawings

        // Keyboard handlers
        const handleKeyDown = (e) => {
          if (!canvas.getActiveObject()) return

          const activeObj = canvas.getActiveObject()
          let moved = false

          // Delete/Backspace
          if (e.key === 'Delete' || e.key === 'Backspace') {
            canvas.remove(activeObj)
            e.preventDefault()
            return
          }

          // Arrow keys for movement
          const step = e.shiftKey ? 10 : 1
          switch (e.key) {
            case 'ArrowLeft':
              activeObj.left -= step
              moved = true
              break
            case 'ArrowRight':
              activeObj.left += step
              moved = true
              break
            case 'ArrowUp':
              activeObj.top -= step
              moved = true
              break
            case 'ArrowDown':
              activeObj.top += step
              moved = true
              break
          }

          if (moved) {
            activeObj.setCoords()
            canvas.requestRenderAll()
            persist()
            e.preventDefault()
          }
        }

        document.addEventListener('keydown', handleKeyDown)

        // Resize handler
        const handleResize = () => {
          resizeCanvas()
        }

        window.addEventListener('resize', handleResize)
        resizeCanvas()

        if (savedCanvas) {
          canvas.loadFromJSON(savedCanvas, () => {
            canvas.requestRenderAll()
          })
        } else if (images && images.length) {
          loadImages()
        }

        return () => {
          document.removeEventListener('keydown', handleKeyDown)
          window.removeEventListener('resize', handleResize)
          if (canvas) {
            canvas.dispose()
          }
        }
      } catch (error) {
        console.error('Error initializing fabric canvas:', error)
      }
    }

    // Use setTimeout to ensure DOM is ready
    const timeoutId = setTimeout(initCanvas, 0)

    return () => {
      clearTimeout(timeoutId)
    }
  }, [])

  // React to changes in images and savedCanvas (only when canvas is first created)
  const [hasLoadedInitialData, setHasLoadedInitialData] = useState(false)

  useEffect(() => {
    if (!fabricCanvasRef.current || hasLoadedInitialData) {
      return
    }

    const canvas = fabricCanvasRef.current

    canvas.clear()
    canvas.backgroundColor = '#1f2937'

    if (savedCanvas) {
      canvas.loadFromJSON(savedCanvas, () => {
        canvas.requestRenderAll()
        setHasLoadedInitialData(true)
      })
    } else if (images && images.length) {
      setTimeout(() => {
        loadImages()
        setHasLoadedInitialData(true)
      }, 100)
    }
  }, [images, savedCanvas, hasLoadedInitialData])

  // Update tool when activeTool prop changes
  useEffect(() => {
    if (fabricCanvasRef.current) {
      const canvas = fabricCanvasRef.current

      canvas.isDrawingMode = false
      canvas.selection = true

      switch (activeTool) {
        case 'hand':
          canvas.defaultCursor = 'default'
          canvas.hoverCursor = 'move'
          canvas.forEachObject(obj => {
            obj.selectable = true
            obj.evented = true
          })
          break

        case 'brush':
          canvas.isDrawingMode = true
          canvas.freeDrawingBrush.width = 5
          canvas.freeDrawingBrush.color = '#ffffff'
          canvas.defaultCursor = 'crosshair'
          break


        default:
          canvas.defaultCursor = 'default'
      }

      canvas.requestRenderAll()
    }
  }, [activeTool])

  // Resize canvas to container
  const resizeCanvas = () => {
    if (!fabricCanvasRef.current || !containerRef.current) return

    const container = containerRef.current
    const canvas = fabricCanvasRef.current
    const containerWidth = container.clientWidth
    const baseWidth = 1280

    const scale = containerWidth / baseWidth
    canvas.setZoom(scale)
    canvas.setWidth(containerWidth)
    canvas.setHeight(Math.min(window.innerHeight * 0.70, 680) * scale)
  }

  const loadImages = () => {
    if (!fabricCanvasRef.current || !images) return

    const canvas = fabricCanvasRef.current

    images.forEach((image, index) => {
      if (!image.url) return

      fabric.Image.fromURL(
        image.url,
        (img) => {
          if (!fabricCanvasRef.current) return
          const maxWidth = 200
          const maxHeight = 200
          const scale = Math.min(maxWidth / img.width, maxHeight / img.height)
          const cols = 4
          const row = Math.floor(index / cols)
          const col = index % cols
          const spacing = 250

          img.set({
            left: 50 + (col * spacing),
            top: 50 + (row * spacing),
            scaleX: scale,
            scaleY: scale,
            cornerStyle: 'circle',
            vidtokPrompt: image.prompt || '',
            vidtokOriginalIndex: index,
            vidtokOriginalUrl: image.url
          })

          canvas.add(img)
          canvas.requestRenderAll()
        },
        { crossOrigin: 'anonymous' }
      )
    })
  }

  // Expose methods to parent
  useImperativeHandle(ref, () => ({
    deleteSelected: () => {
      const canvas = fabricCanvasRef.current
      const activeObj = canvas?.getActiveObject()
      if (activeObj) {
        canvas.remove(activeObj)
      }
    },

    duplicateSelected: () => {
      const canvas = fabricCanvasRef.current
      const activeObj = canvas?.getActiveObject()
      if (activeObj) {
        activeObj.clone((cloned) => {
          cloned.set({
            left: activeObj.left + 20,
            top: activeObj.top + 20
          })
          canvas.add(cloned)
          canvas.setActiveObject(cloned)
        })
      }
    },


    resetCanvas: () => {
      const canvas = fabricCanvasRef.current
      if (canvas) {
        canvas.clear()
        canvas.backgroundColor = '#1f2937'
        if (images && images.length) {
          loadImages()
        }
      }
    },

    getActiveObject: () => {
      return fabricCanvasRef.current?.getActiveObject() || null
    },

    setActiveImageSrc: (newUrl, newPrompt) => {
      const canvas = fabricCanvasRef.current
      const activeObj = canvas?.getActiveObject()
      if (activeObj && activeObj.type === 'image') {
        // Add cache busting to ensure fresh image load
        const cacheBustedUrl = newUrl + (newUrl.includes('?') ? '&' : '?') + 't=' + Date.now()

        fabric.Image.fromURL(cacheBustedUrl, (newImg) => {
          if (!newImg) {
            console.error('Failed to create new image from URL:', newUrl)
            return
          }

          newImg.set({
            left: activeObj.left,
            top: activeObj.top,
            scaleX: activeObj.scaleX,
            scaleY: activeObj.scaleY,
            angle: activeObj.angle,
            vidtokPrompt: newPrompt,
            vidtokOriginalIndex: activeObj.vidtokOriginalIndex,
            vidtokOriginalUrl: activeObj.vidtokOriginalUrl,
            cornerStyle: 'circle'
          })

          // Remove old image and add new one
          canvas.remove(activeObj)
          canvas.add(newImg)
          canvas.setActiveObject(newImg)
          canvas.requestRenderAll()

          // Save to localStorage and notify parent
          const json = canvas.toJSON()
          save('VIDTOK_CANVAS', json)
          onChange?.(json)
        },
        (error) => {
          console.error('Error loading new image:', error, 'URL:', newUrl)
        },
        { crossOrigin: 'anonymous' })
      }
    },

    setTool: (toolId) => {
      const canvas = fabricCanvasRef.current
      if (!canvas) return

      canvas.isDrawingMode = false
      canvas.selection = true

      switch (toolId) {
        case 'hand':
          canvas.defaultCursor = 'default'
          canvas.hoverCursor = 'move'
          canvas.forEachObject(obj => {
            obj.selectable = true
            obj.evented = true
          })
          break

        case 'brush':
          canvas.isDrawingMode = true
          canvas.freeDrawingBrush.width = 5
          canvas.freeDrawingBrush.color = '#ffffff'
          canvas.defaultCursor = 'crosshair'
          break


        default:
          canvas.defaultCursor = 'default'
      }

      canvas.requestRenderAll()
    },

  }))

  return (
    <div ref={containerRef} className="w-full relative">
      {/* Tool Sidebar positioned relative to the canvas container */}
      <div className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-full z-50 pr-4">
        <ToolSidebar {...toolSidebarActions} />
      </div>

      <div className="bg-gray-800 rounded-lg p-4 overflow-hidden relative flex items-center justify-center">

        <div className="absolute top-6 right-4 z-10">
          <ViewToggle current="canvas" />
        </div>
        <canvas ref={canvasRef} className="rounded" />
      </div>
    </div>
  )
})

CanvasBoard.displayName = 'CanvasBoard'

export default CanvasBoard