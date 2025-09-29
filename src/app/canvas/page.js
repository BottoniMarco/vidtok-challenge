'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { load, save } from '@/lib/storage'
import CanvasBoard from '@/components/CanvasBoard'
import EditImageModal from '@/components/EditImageModal'

export default function CanvasPage() {
  const router = useRouter()
  const [idea, setIdea] = useState('')
  const [images, setImages] = useState([])
  const [savedCanvas, setSavedCanvas] = useState(null)
  const [canvasJson, setCanvasJson] = useState(null)
  const [activeObject, setActiveObject] = useState(null)
  const [editModal, setEditModal] = useState({ isOpen: false, prompt: '', imageUrl: '' })
  const [activeTool, setActiveTool] = useState('hand')

  useEffect(() => {
    // Load data from localStorage
    const loadedIdea = load('VIDTOK_IDEA', '')
    const loadedImages = load('VIDTOK_IMAGES', [])
    const loadedCanvas = load('VIDTOK_CANVAS', null)

    // TEMP: Add test data if no images found
    if (!loadedImages || loadedImages.length === 0) {
      const testImages = [
        {
          id: 'test-1',
          url: 'https://via.placeholder.com/512x512/ef4444/ffffff?text=Test+Image+1',
          prompt: 'Test image 1'
        },
        {
          id: 'test-2',
          url: 'https://via.placeholder.com/512x512/3b82f6/ffffff?text=Test+Image+2',
          prompt: 'Test image 2'
        }
      ]
      setImages(testImages)
    } else {
      setImages(loadedImages)
    }

    setIdea(loadedIdea)
    setSavedCanvas(loadedCanvas)
  }, [])

  // Canvas change handler
  const handleCanvasChange = (json) => {
    setCanvasJson(json)
    save('VIDTOK_CANVAS', json)
    // Don't update savedCanvas here to avoid re-renders
  }

  const handleReset = () => {
    setSavedCanvas(null)
    save('VIDTOK_CANVAS', null)
    // Force canvas to reload with original images
    if (canvasRef.current) {
      canvasRef.current.resetCanvas()
    }
  }


  const handleEdit = () => {
    if (!activeObject || !activeObject.vidtokPrompt) {
      alert('Select an image to edit.')
      return
    }

    setEditModal({
      isOpen: true,
      prompt: activeObject.vidtokPrompt || '',
      imageUrl: activeObject.getSrc ? activeObject.getSrc() : ''
    })
  }

  const handleToolSelect = (toolId) => {
    setActiveTool(toolId)

    // Pass tool change to canvas
    if (canvasRef.current) {
      canvasRef.current.setTool(toolId)
    }
  }

  // Edit modal handlers
  const handleEditClose = () => {
    setEditModal({ isOpen: false, prompt: '', imageUrl: '' })
  }

  const handleEditReplace = () => {
    // Will be called via canvas ref to update the active image
    setEditModal({ isOpen: false, prompt: '', imageUrl: '' })
  }

  const canvasRef = useRef(null)

  // Tool sidebar actions
  const toolSidebarActions = {
    onReset: handleReset,
    onEdit: handleEdit,
    onSelectTool: handleToolSelect,
    activeTool: activeTool
  }

  // Show empty state if no data
  if (!images.length && !savedCanvas) {
    return (
      <div className="min-h-screen bg-[#0B0F14] text-gray-200 flex flex-col justify-center items-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">No Images Found</h1>
          <p className="text-gray-400 mb-6">Create some images first to use the canvas editor.</p>
          <button
            onClick={() => router.push('/')}
            className="px-6 py-3 bg-[#5046E4] hover:bg-[#4338CA] text-white font-semibold rounded-lg transition-colors"
          >
            Go Back to Home
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0B0F14] text-gray-200">
      <div className="min-h-screen flex items-center justify-center pl-20 pr-6">
        <CanvasBoard
          ref={canvasRef}
          images={images}
          savedCanvas={savedCanvas}
          onChange={handleCanvasChange}
          onActiveObjectChange={setActiveObject}
          onEditReplace={handleEditReplace}
          activeTool={activeTool}
          toolSidebarActions={toolSidebarActions}
        />
      </div>

      <EditImageModal
        isOpen={editModal.isOpen}
        onClose={handleEditClose}
        defaultPrompt={editModal.prompt}
        imageUrl={editModal.imageUrl}
        onReplace={(newUrl, newPrompt) => {
          if (canvasRef.current) canvasRef.current.setActiveImageSrc(newUrl, newPrompt)
          handleEditClose()
        }}
      />
    </div>
  )
}