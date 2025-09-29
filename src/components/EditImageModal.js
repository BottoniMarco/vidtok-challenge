'use client'

import { useState, useEffect } from 'react'

export default function EditImageModal({ isOpen, onClose, defaultPrompt, imageUrl, onReplace }) {
  const [prompt, setPrompt] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  // Update prompt when modal opens
  useEffect(() => {
    if (isOpen) {
      setPrompt(defaultPrompt || '')
      setError('')
    }
  }, [isOpen, defaultPrompt])

  // Handle edit submission
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!prompt.trim()) {
      setError('Please enter an edit prompt')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const response = await fetch('/api/images/edit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageUrl,
          prompt: prompt.trim()
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to edit image')
      }

      const { url } = await response.json()

      if (!url) {
        throw new Error('No edited image URL received')
      }

      // Call parent callback with new URL and prompt
      onReplace(url, prompt.trim())

    } catch (err) {
      console.error('Error editing image:', err)
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen && !isLoading) {
        onClose()
      }
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen, isLoading, onClose])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <h2 className="text-xl font-semibold text-gray-200">Edit Image with AI</h2>
          <button
            onClick={onClose}
            disabled={isLoading}
            className="text-gray-400 hover:text-gray-200 disabled:opacity-50"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6">
          {/* Current image preview */}
          {imageUrl && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-300 mb-2">Current Image</label>
              <div className="w-full max-w-sm mx-auto">
                <img
                  src={imageUrl}
                  alt="Current image"
                  className="w-full h-auto rounded-lg border border-gray-600"
                />
              </div>
            </div>
          )}

          {/* Edit prompt */}
          <div className="mb-6">
            <label htmlFor="edit-prompt" className="block text-sm font-medium text-gray-300 mb-2">
              Edit Instructions
            </label>
            <textarea
              id="edit-prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe how you want to edit this image..."
              rows={4}
              disabled={isLoading}
              className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-gray-200 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#5046E4] focus:border-transparent resize-none disabled:opacity-50"
            />
            <p className="mt-2 text-xs text-gray-400">
              Examples: "Make the background blue", "Add a hat", "Change to nighttime", etc.
            </p>
          </div>

          {/* Error message */}
          {error && (
            <div className="mb-4 p-3 bg-red-900/50 border border-red-700 rounded-lg">
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-gray-200 font-medium rounded-lg transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || !prompt.trim()}
              className="px-6 py-2 bg-[#5046E4] hover:bg-[#4338CA] text-white font-medium rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Editing...
                </>
              ) : (
                'Apply Edit'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}