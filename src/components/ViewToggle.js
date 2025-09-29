'use client'

import { useRouter } from 'next/navigation'

export default function ViewToggle({ current = 'canvas' }) {
  const router = useRouter()

  const handleToggle = (view) => {
    if (view !== current) {
      router.push(`/${view}`)
    }
  }

  return (
    <div className="flex space-x-2 bg-gray-900/90 backdrop-blur-sm border border-gray-700 rounded-full p-1 shadow-lg">
      <button
        onClick={() => handleToggle('canvas')}
        className={`px-4 py-1 rounded-full transition-colors ${
          current === 'canvas'
            ? 'bg-[#5046E4] text-white'
            : 'text-gray-300 hover:bg-gray-600'
        }`}
      >
        Canvas
      </button>
      <button
        onClick={() => handleToggle('editor')}
        className={`px-4 py-1 rounded-full transition-colors ${
          current === 'editor'
            ? 'bg-[#5046E4] text-white'
            : 'text-gray-300 hover:bg-gray-600'
        }`}
      >
        Editor
      </button>
    </div>
  )
}