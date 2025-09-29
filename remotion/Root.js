import { Composition } from 'remotion'
import Video from './Video'

// Default props for the composition
const defaultProps = {
  images: [],
  shotDurationFrames: 75,
  crossFadeFrames: 12,
  width: 1920,
  height: 1080,
  fps: 30
}

// Calculate total duration based on images
const getDurationInFrames = (images, shotDurationFrames, crossFadeFrames) => {
  if (!images || images.length === 0) return 1
  return images.length * (shotDurationFrames - crossFadeFrames) + crossFadeFrames
}

export const RemotionRoot = () => {
  return (
    <>
      <Composition
        id="VideoComposition"
        component={Video}
        durationInFrames={getDurationInFrames(defaultProps.images, defaultProps.shotDurationFrames, defaultProps.crossFadeFrames)}
        fps={defaultProps.fps}
        width={defaultProps.width}
        height={defaultProps.height}
        defaultProps={defaultProps}
      />
    </>
  )
}