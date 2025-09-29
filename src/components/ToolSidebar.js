'use client'

import { useState } from 'react'

export default function ToolSidebar({
  onReset,
  onEdit,
  onSelectTool,
  activeTool = 'hand'
}) {
  const [isOpen, setIsOpen] = useState(false)

  const tools = [
    {
      id: 'hand',
      name: 'Move',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11" />
        </svg>
      ),
      tooltip: 'Move and select objects'
    },
    {
      id: 'brush',
      name: 'Brush',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
        </svg>
      ),
      tooltip: 'Draw and scribble'
    },
    {
      id: 'edit',
      name: 'Edit',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 011-1h1a2 2 0 100-4H7a1 1 0 01-1-1V7a1 1 0 011-1h3a1 1 0 001-1V4z" />
        </svg>
      ),
      tooltip: 'Edit selected image with AI'
    },
    {
      id: 'reset',
      name: 'Reset',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      ),
      tooltip: 'Reset canvas'
    }
  ]

  const handleToolClick = (toolId) => {
    if (toolId === 'reset') {
      onReset?.()
    } else if (toolId === 'edit') {
      onEdit?.()
    } else {
      onSelectTool?.(toolId)
    }

    // Keep sidebar open for non-action tools
    if (toolId === 'reset') {
      setIsOpen(false)
    }
  }

  return (
    <div>
      {/* Main toggle button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-12 h-12 bg-gray-800 hover:bg-gray-700 border border-gray-600 rounded-full flex items-center justify-center text-gray-300 hover:text-white transition-all duration-200 shadow-lg mb-2"
        title="Toggle tools"
      >
        <svg
          className={`w-6 h-6 transition-transform duration-200 ${isOpen ? 'rotate-45' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
      </button>

      {/* Tool panel */}
      <div className={`
        transition-all duration-300 ease-in-out origin-top
        ${isOpen ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 -translate-y-4 pointer-events-none'}
      `}>
        <div className="bg-gray-800 border border-gray-600 rounded-lg p-2 shadow-xl">
          <div className="space-y-1">
            {tools.map((tool) => (
              <button
                key={tool.id}
                onClick={() => handleToolClick(tool.id)}
                className={`
                  w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-200 group relative
                  ${activeTool === tool.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-700 hover:bg-gray-600 text-gray-300 hover:text-white'
                  }
                `}
                title={tool.tooltip}
              >
                {tool.icon}

                {/* Tooltip */}
                <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap">
                  {tool.tooltip}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}