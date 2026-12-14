import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight, Camera, Film } from 'lucide-react'
import MediaCarousel from '../components/media/MediaCarousel'
import VideoClip from '../components/media/VideoClip'
import VideoViewer from '../components/media/VideoViewer'
import SectionHeading from '../components/ui/SectionHeading'
import { getGalleryVideos } from '../utils/media'

export default function Gallery({ content }) {
  const videos = useMemo(() => getGalleryVideos(content.gallery), [content.gallery])
  const copy = content.gallerySection
  const instagram = content.socialMedia.instagram
  const playing = useRef(null)
  const trigger = useRef(null)
  const playback = useMemo(() => ({
    owns: (stop) => playing.current === stop,
    claim(stop) {
      if (playing.current !== stop) playing.current?.()
      playing.current = stop
    },
    release(stop) {
      if (playing.current === stop) playing.current = null
    },
    pause: () => playing.current?.(),
  }), [])
  const [selectedId, setSelectedId] = useState(null)
  const selectedIndex = videos.findIndex((item) => item.id === selectedId)
  const selected = videos[selectedIndex]

  useEffect(() => {
    const pauseOnHide = () => { if (document.hidden) playback.pause() }
    document.addEventListener('visibilitychange', pauseOnHide)
    return () => document.removeEventListener('visibilitychange', pauseOnHide)
  }, [playback])

  const open = (event, id) => {
    playback.pause()
    trigger.current = event.currentTarget
    setSelectedId(id)
  }

  const close = () => {
    playback.pause()
    setSelectedId(null)
    const button = trigger.current
    requestAnimationFrame(() => button?.focus({ preventScroll: true }))
  }

  const move = (direction) => {
    playback.pause()
    setSelectedId(videos[(selectedIndex + direction + videos.length) % videos.length].id)
  }

  return (
    <section className="section gallery-section live-gallery" id="gallery">
      <div className="page-shell">
        <div className="section-heading-row">
          <SectionHeading title={copy.title} description={copy.tagline} light />
          {videos.length > 0 && instagram.url && (
            <a className="social-pill" href={instagram.url} target="_blank" rel="noreferrer noopener">
              <Camera size={18} />{instagram.handle}<ArrowUpRight size={16} />
            </a>
          )}
        </div>
        {videos.length > 0 ? (
          <MediaCarousel label="Performance videos" variant="video" items={videos}>
            {(item) => (
              <article className="performance-card">
                <VideoClip item={item} playback={playback} onOpen={(event) => open(event, item.id)} />
                <div className="performance-card__copy">
                  {item.category && <span className="media-kicker">{item.category}</span>}
                  <h3>{item.title}</h3>
                  {item.caption && <p>{item.caption}</p>}
                  {item.instagramUrl && <a className="media-source-link" href={item.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label={`Watch ${item.title} on Instagram`}>Instagram Reel <ArrowUpRight size={15} /></a>}
                </div>
              </article>
            )}
          </MediaCarousel>
        ) : (
          <div className="live-gallery__empty">
            <img src={copy.emptyArtwork} alt="" loading="lazy" decoding="async" />
            <div className="live-gallery__empty-copy">
              <span className="media-emblem" aria-hidden="true"><Film size={25} /></span>
              <h3>{copy.emptyTitle}</h3>
              <p>{copy.emptyDescription}</p>
              {instagram.url && <a className="button button--gold" href={instagram.url} target="_blank" rel="noreferrer noopener">Visit Instagram <ArrowUpRight size={16} /></a>}
            </div>
          </div>
        )}
      </div>
      {selected && <VideoViewer item={selected} count={videos.length} playback={playback} onClose={close} onMove={move} />}
    </section>
  )
}
