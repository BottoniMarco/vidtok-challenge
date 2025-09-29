import { AbsoluteFill, Sequence, useCurrentFrame, interpolate } from 'remotion'

export default function Video({
  images = [],
  shotDurationFrames = 75,
  crossFadeFrames = 12,
  width = 1920,
  height = 1080,
  fps = 30
}) {
  const currentFrame = useCurrentFrame()

  // If no images, show black screen
  if (images.length === 0) {
    return (
      <AbsoluteFill style={{ backgroundColor: '#000000' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontSize: 48,
          fontFamily: 'Arial, sans-serif'
        }}>
          No images to display
        </div>
      </AbsoluteFill>
    )
  }

  return (
    <AbsoluteFill>
      {images.map((image, index) => {
        // Skip if no URL
        if (!image.url) return null

        const startFrame = index * (shotDurationFrames - crossFadeFrames)
        const durationInFrames = shotDurationFrames

        return (
          <Sequence
            key={index}
            from={startFrame}
            durationInFrames={durationInFrames}
          >
            <ImageShot
              image={image}
              index={index}
              shotDurationFrames={shotDurationFrames}
              crossFadeFrames={crossFadeFrames}
              totalImages={images.length}
            />
          </Sequence>
        )
      })}
    </AbsoluteFill>
  )
}

function ImageShot({
  image,
  index,
  shotDurationFrames,
  crossFadeFrames,
  totalImages
}) {
  const frame = useCurrentFrame()

  // Ken Burns effect - subtle zoom and pan
  const scale = interpolate(
    frame,
    [0, shotDurationFrames - 1],
    [1.03, 1.0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  )

  // Alternate pan direction based on index - subtle movement
  const panX = interpolate(
    frame,
    [0, shotDurationFrames - 1],
    index % 2 === 0 ? [-15, 0] : [15, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  )

  const panY = interpolate(
    frame,
    [0, shotDurationFrames - 1],
    index % 2 === 0 ? [-10, 0] : [10, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  )

  // Crossfade opacity
  let opacity = 1

  // Fade in at start (except first image)
  if (index > 0 && frame < crossFadeFrames) {
    opacity = interpolate(
      frame,
      [0, crossFadeFrames],
      [0, 1],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    )
  }

  // Fade out at end (except last image)
  if (index < totalImages - 1 && frame > shotDurationFrames - crossFadeFrames) {
    opacity = interpolate(
      frame,
      [shotDurationFrames - crossFadeFrames, shotDurationFrames],
      [1, 0],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    )
  }


  return (
    <AbsoluteFill style={{ opacity }}>
      {/* Image container with Ken Burns effect */}
      <div
        style={{
          width: '105%',
          height: '105%',
          marginLeft: '-2.5%',
          marginTop: '-2.5%',
          transform: `scale(${scale}) translate(${panX}px, ${panY}px)`,
          transformOrigin: 'center center',
          backgroundImage: `url(${image.url})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          transition: 'none'
        }}
      />

    </AbsoluteFill>
  )
}