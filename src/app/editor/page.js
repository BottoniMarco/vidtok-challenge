'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Player } from '@remotion/player'
import { load } from '@/lib/storage'
import Video from '../../../remotion/Video'
import ViewToggle from '@/components/ViewToggle'

export default function EditorPage() {
  const router = useRouter()
  const [images, setImages] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const shotDurationFrames = 75
  const crossFadeFrames = 12
  const fps = 30
  const width = 1920
  const height = 1080

  const getDurationInFrames = (imageCount) => {
    if (imageCount === 0) return 1
    return imageCount * (shotDurationFrames - crossFadeFrames) + crossFadeFrames
  }

  useEffect(() => {
    try {
      // Load original images to maintain order
      const originalImages = load('VIDTOK_IMAGES', [])

      if (!originalImages || originalImages.length === 0) {
        setImages([])
        setIsLoading(false)
        return
      }

      // Load canvas state to get edited images
      const canvasData = load('VIDTOK_CANVAS', null)
      let videoImages = []

      if (canvasData && canvasData.objects) {
        // Create a map of canvas images by their original index for matching
        const canvasImageMap = new Map()
        const imageObjects = canvasData.objects.filter(obj => obj.type === 'image')

        imageObjects.forEach(obj => {
          if (obj.vidtokOriginalIndex !== undefined) {
            canvasImageMap.set(obj.vidtokOriginalIndex, obj.src)
          }
        })

        // Maintain original order, but use edited images where available
        videoImages = originalImages.map((originalImg, index) => {
          const editedUrl = canvasImageMap.get(index)
          let finalUrl = editedUrl || originalImg.url

          // Add cache busting for edited images to ensure fresh load
          if (editedUrl) {
            finalUrl = finalUrl + (finalUrl.includes('?') ? '&' : '?') + 't=' + Date.now()
          }

          return {
            url: finalUrl,
            caption: originalImg.prompt || ''
          }
        })
      } else {
        // No canvas data, use original images
        videoImages = originalImages.map(img => ({
          url: img.url,
          caption: img.prompt || ''
        }))
      }

      setImages(videoImages)
      setIsLoading(false)

    } catch (err) {
      console.error('Error loading canvas data:', err)
      setError('Failed to load canvas data')
      setIsLoading(false)
    }
  }, [])

  const handleBackToCanvas = () => {
    router.push('/canvas')
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0B0F14] text-gray-200 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-4"></div>
          <p>Loading video preview...</p>
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-[#0B0F14] text-gray-200 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4 text-red-400">Error</h1>
          <p className="text-gray-400 mb-6">{error}</p>
          <button
            onClick={handleBackToCanvas}
            className="px-6 py-3 bg-[#5046E4] hover:bg-[#4338CA] text-white font-semibold rounded-lg transition-colors"
          >
            Back to Canvas
          </button>
        </div>
      </div>
    )
  }

  // Empty state
  if (images.length === 0) {
    return (
      <div className="min-h-screen bg-[#0B0F14] text-gray-200">
        {/* View Toggle */}
        <div className="absolute top-4 right-4">
          <ViewToggle current="editor" />
        </div>

        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h1 className="text-3xl font-bold mb-4">No Images Found</h1>
            <p className="text-gray-400 mb-6">Create and arrange images in the canvas to generate a video preview.</p>
            <button
              onClick={handleBackToCanvas}
              className="px-6 py-3 bg-[#5046E4] hover:bg-[#4338CA] text-white font-semibold rounded-lg transition-colors"
            >
              Go to Canvas
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0B0F14] text-gray-200">
      {/* View Toggle */}
      <div className="absolute top-4 right-4">
        <ViewToggle current="editor" />
      </div>

      <div className="min-h-screen flex items-center justify-center p-6">
        {/* Video Player Container */}
        <div className="max-w-5xl w-full">
          <div className="bg-gray-800 rounded-lg p-4">
            <div style={{
              position: 'relative',
              width: '100%',
              paddingBottom: '56.25%',
              backgroundColor: '#000',
              borderRadius: '8px',
              overflow: 'hidden'
            }}>
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%'
              }}>
                <Player
                  key={images.map(img => img.url).join(',')} // Force re-render when URLs change
                  component={Video}
                  inputProps={{
                    images,
                    shotDurationFrames,
                    crossFadeFrames,
                    width,
                    height,
                    fps
                  }}
                  durationInFrames={getDurationInFrames(images.length)}
                  fps={fps}
                  compositionWidth={width}
                  compositionHeight={height}
                  style={{
                    width: '100%',
                    height: '100%'
                  }}
                  controls
                  loop
                />
              </div>
            </div>

            {/* Video Info */}
            <div className="mt-4 text-sm text-gray-400">
              <p>
                {images.length} image{images.length !== 1 ? 's' : ''} • {(getDurationInFrames(images.length) / fps).toFixed(1)}s duration • {width}×{height} @ {fps}fps
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="mt-6 flex justify-center">
            <button
              onClick={handleBackToCanvas}
              className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-gray-200 font-medium rounded-lg transition-colors"
            >
              Back to Canvas
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}