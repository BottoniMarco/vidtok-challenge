'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import SimpleIdeaForm from '@/components/SimpleIdeaForm'
import ProgressList from '@/components/ProgressList'
import PreviewGrid from '@/components/PreviewGrid'

export default function HomePage() {
  const router = useRouter()
  const [isGenerating, setIsGenerating] = useState(false)
  const [progressItems, setProgressItems] = useState([])
  const [generatedImages, setGeneratedImages] = useState([])
  const [currentIdea, setCurrentIdea] = useState('')
  const [isComplete, setIsComplete] = useState(false)

  const handleIdeaSubmit = async (idea) => {
    setCurrentIdea(idea)
    setIsGenerating(true)
    setProgressItems([])
    setGeneratedImages([])

    try {
      // Stage 1: Generate prompts
      const initialProgressItems = [
        { label: 'Expanding idea...', status: 'working' }
      ]
      setProgressItems(initialProgressItems)

      const promptsResponse = await fetch('/api/prompts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idea: idea.trim() })
      })

      if (!promptsResponse.ok) {
        throw new Error('Failed to generate prompts')
      }

      const { prompts } = await promptsResponse.json()

      // Stage 2: Generate images
      const imageProgressItems = [
        { label: 'Expanding idea...', status: 'done' },
        { label: 'Generating images...', status: 'working' },
        ...prompts.map((_, i) => ({
          label: `Image ${i + 1}`,
          status: 'queued'
        }))
      ]
      setProgressItems(imageProgressItems)

      const imagesResponse = await fetch('/api/images', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompts })
      })

      if (!imagesResponse.ok) {
        throw new Error('Failed to generate images')
      }

      const { images } = await imagesResponse.json()

      setGeneratedImages(images)

      // Update progress to show completion
      const finalProgressItems = [
        { label: 'Expanding idea...', status: 'done' },
        { label: 'Generating images...', status: 'done' },
        ...prompts.map((_, i) => ({
          label: `Image ${i + 1}`,
          status: images[i]?.url ? 'done' : 'error'
        }))
      ]
      setProgressItems(finalProgressItems)

      // Save to localStorage
      const { save } = await import('@/lib/storage')
      save('VIDTOK_CANVAS', null)
      save('VIDTOK_IMAGES', images)
      save('VIDTOK_PROMPTS', prompts)
      save('VIDTOK_IDEA', idea.trim())

    } catch (err) {
      console.error('Error generating content:', err)
      // Handle error state
      setProgressItems([
        { label: 'Error occurred', status: 'error' }
      ])
    }
  }

  const handleGenerationComplete = () => {
    setIsComplete(true)
  }

  const handleOpenCanvas = () => {
    router.push('/canvas')
  }

  const handleStartOver = () => {
    setIsGenerating(false)
    setIsComplete(false)
    setProgressItems([])
    setGeneratedImages([])
    setCurrentIdea('')
  }

  // Show original landing page when not generating
  if (!isGenerating) {
    return (
      <div className="bg-[#0B0F14] text-gray-200 min-h-screen flex flex-col justify-center items-center px-6">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold mb-4">
            What do you want to create?
          </h1>
          <p className="text-gray-400 text-lg">
            Describe your video idea and watch it come to life
          </p>
        </div>

        <SimpleIdeaForm onSubmit={handleIdeaSubmit} />
      </div>
    )
  }

  // Show new generation layout when generating
  return (
    <main className="min-h-[100svh] bg-[#0B0F14]">
      <div className="h-[calc(100svh-48px)] max-w-[1200px] mx-auto mt-6 rounded-2xl border border-gray-800 bg-gray-900 overflow-hidden">
        {/* Header */}
        <div className="h-[88px] border-b border-gray-800 flex items-center justify-between px-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-200">
              Creating your video...
            </h1>
            {currentIdea && (
              <p className="text-sm text-gray-400 mt-1 truncate max-w-md">{currentIdea}</p>
            )}
          </div>
          <div className="flex items-center gap-3">
            {!isComplete && (
              <button
                disabled
                className="h-11 px-5 rounded-full bg-gray-700 text-gray-400 text-sm font-medium cursor-not-allowed"
              >
                Generating...
              </button>
            )}
            {isComplete && (
              <>
                <button
                  onClick={handleStartOver}
                  className="h-11 px-5 rounded-full border border-gray-600 text-gray-300 hover:bg-gray-800 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#5046E4]/70"
                >
                  Start over
                </button>
                <button
                  onClick={handleOpenCanvas}
                  className="h-11 px-5 rounded-full bg-[#5046E4] hover:bg-[#4338CA] text-white text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#5046E4]/70"
                >
                  Open Canvas
                </button>
              </>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="grid grid-cols-12 gap-6 h-[calc(100%-88px)] p-6">
          {/* Left Column - Progress */}
          <div className="col-span-5">
            <div className="rounded-xl bg-gray-800/40 border border-gray-800 p-4 h-full">
              <h2 className="text-sm uppercase tracking-wide text-gray-400 mb-4">Progress</h2>
              <ProgressList compact items={progressItems} onComplete={handleGenerationComplete} />
            </div>
          </div>

          {/* Right Column - Preview Grid */}
          <div className="col-span-7">
            <div className="rounded-xl bg-gray-800/40 border border-gray-800 p-4 h-full">
              <h2 className="text-sm uppercase tracking-wide text-gray-400 mb-4">Preview</h2>
              <PreviewGrid images={generatedImages.slice(0, 4)} />
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}