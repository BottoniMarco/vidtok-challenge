'use client'

import { useEffect } from 'react'

const statusColors = {
  queued: 'bg-gray-700 text-gray-300',
  working: 'bg-amber-600/80 text-amber-100',
  done: 'bg-emerald-600/80 text-emerald-100',
  error: 'bg-rose-600/80 text-rose-100'
}

export default function ProgressList({ items = [], compact = false, onComplete }) {
  // Check if all items are done and trigger completion callback
  useEffect(() => {
    if (compact && onComplete && items.length > 0) {
      const allDone = items.every(item => item.status === 'done' || item.status === 'error')
      if (allDone) {
        onComplete()
      }
    }
  }, [items, compact, onComplete])

  if (compact) {
    // Get summary status for the two main phases
    const expandingStatus = items.find(item => item.label === 'Expanding idea...')?.status || 'queued'
    const generatingStatus = items.find(item => item.label === 'Generating images...')?.status || 'queued'

    // Get image items (exclude the main phase items)
    const imageItems = items.filter(item =>
      !item.label.includes('Expanding idea') &&
      !item.label.includes('Generating images')
    )

    return (
      <div className="space-y-2 h-full overflow-auto">
        {/* Fixed header rows */}
        <div className="h-10 flex items-center justify-between px-3 rounded bg-gray-800/60">
          <span className="text-sm font-medium text-gray-200 truncate">Expanding idea...</span>
          <span className={`px-2 py-1 text-xs font-medium rounded ${statusColors[expandingStatus]}`}>
            {expandingStatus}
          </span>
        </div>

        <div className="h-10 flex items-center justify-between px-3 rounded bg-gray-800/60">
          <span className="text-sm font-medium text-gray-200 truncate">Generating images...</span>
          <span className={`px-2 py-1 text-xs font-medium rounded ${statusColors[generatingStatus]}`}>
            {generatingStatus}
          </span>
        </div>

        {/* Image progress items */}
        {imageItems.map((item, index) => (
          <div key={index} className="h-10 flex items-center justify-between px-3 rounded bg-gray-800/60">
            <span className="text-sm font-medium text-gray-200 truncate">{item.label}</span>
            <span className={`px-2 py-1 text-xs font-medium rounded ${statusColors[item.status]}`}>
              {item.status}
            </span>
          </div>
        ))}
      </div>
    )
  }

  // Original full layout
  return (
    <div className="space-y-3 w-full max-w-md">
      {items.map((item, index) => (
        <div key={index} className="flex items-center justify-between p-3 bg-gray-800 rounded-lg">
          <span className="text-gray-300 font-medium">{item.label}</span>
          <span className={`px-3 py-1 text-xs font-semibold rounded-full ${statusColors[item.status] || statusColors.queued}`}>
            {item.status}
          </span>
        </div>
      ))}
    </div>
  )
}