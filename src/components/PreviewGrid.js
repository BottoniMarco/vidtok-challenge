'use client'

export default function PreviewGrid({ images = [] }) {
  // Always show 4 tiles in 2x2 grid
  const tiles = Array.from({ length: 4 }, (_, index) => {
    const image = images[index]
    return { id: index, image }
  })

  return (
    <div className="grid grid-cols-2 gap-4 h-full">
      {tiles.map(({ id, image }) => (
        <div
          key={id}
          className="relative rounded-xl border border-gray-800 bg-gray-800/40 overflow-hidden"
          style={{ aspectRatio: '16/9' }}
        >
          {image?.url ? (
            <img
              src={image.url}
              alt={`Generated image ${id + 1}`}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center animate-pulse">
              <span className="text-xs text-gray-400">Loading...</span>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}