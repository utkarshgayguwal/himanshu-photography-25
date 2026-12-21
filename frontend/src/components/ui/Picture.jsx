import { useRef, useState } from 'react'
import { getImage } from '../../lib/media'
import { useNear } from '../../lib/useNear'

/**
 * Responsive photo with a blurred placeholder that fades out when the real image loads.
 * `sizes` tells the browser how wide the image is drawn, so phones download small files.
 * Photos start loading a little before they scroll into view; `priority` loads one immediately.
 * `fill` makes it cover its parent (parent needs a size); otherwise the photo keeps its own ratio.
 */
export default function Picture({
  image,
  alt = '',
  sizes = '100vw',
  fill = false,
  priority = false,
  className = '',
  imgClassName = '',
  position = 'center',
  style,
  ...rest
}) {
  const data = getImage(image)
  const [loaded, setLoaded] = useState(false)
  const boxRef = useRef(null)
  const near = useNear(boxRef)
  if (!data) return null

  return (
    <div
      ref={boxRef}
      className={`relative overflow-hidden ${fill ? 'h-full w-full' : ''} ${className}`}
      style={{
        aspectRatio: fill ? undefined : `${data.width} / ${data.height}`,
        backgroundImage: data.blur ? `url(${data.blur})` : undefined,
        backgroundSize: 'cover',
        backgroundPosition: position,
        ...style,
      }}
      {...rest}
    >
      <img
        src={data.src}
        srcSet={data.srcSet}
        sizes={sizes}
        width={data.width}
        height={data.height}
        alt={alt}
        loading={priority || near ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        draggable="false"
        onLoad={() => setLoaded(true)}
        ref={(el) => {
          if (el?.complete && el.naturalWidth) setLoaded(true)
        }}
        style={{ objectPosition: position }}
        className={`h-full w-full object-cover transition-opacity ${priority ? 'duration-700 max-md:duration-300' : 'duration-700'} ${loaded ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
      />
    </div>
  )
}
