'use client'

import { useState } from 'react'

export default function IdeaForm({ compact = false, onSubmit }) {
  const [idea, setIdea] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!idea.trim()) {
      setError('Please enter your video idea')
      return
    }

    setError('')

    if (onSubmit) {
      onSubmit(idea.trim())
    }
  }


  // Compact inline variant for header
  if (compact) {
    return (
      <form onSubmit={handleSubmit} className="flex items-center gap-3">
        <input
          type="text"
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
          placeholder="Describe your video idea..."
          className="h-11 rounded-full bg-gray-800 px-4 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#5046E4]/70 min-w-[300px]"
        />
        <button
          type="submit"
          disabled={!idea.trim()}
          className="h-11 rounded-full px-5 bg-[#5046E4] hover:bg-[#4338CA] text-white text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-[#5046E4]/70"
        >
          Create
        </button>
        {error && (
          <span className="text-red-400 text-sm">{error}</span>
        )}
      </form>
    )
  }

  // Full form variant
  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl">
      <div className="space-y-4">
        <textarea
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
          placeholder="Describe your video idea..."
          rows={4}
          className="w-full px-6 py-4 rounded-lg bg-gray-900 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#5046E4] resize-none"
        />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={!idea.trim()}
            className="px-6 py-3 rounded-full bg-[#5046E4] hover:bg-[#4338CA] text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Create
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-4 text-center">
          <p className="text-red-400 mb-2">{error}</p>
          <button
            onClick={() => setError('')}
            className="text-blue-400 hover:text-blue-300 underline"
          >
            Try again
          </button>
        </div>
      )}
    </form>
  )
}