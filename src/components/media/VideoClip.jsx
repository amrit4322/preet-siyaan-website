import { useCallback, useEffect, useRef, useState } from 'react'
import { Film, Maximize, Pause, Play, Volume2, VolumeX } from 'lucide-react'

export default function VideoClip({ item, playback, onOpen }) {
  const videoRef = useRef(null)
  const request = useRef(0)
  const [status, setStatus] = useState('idle')
  const [muted, setMuted] = useState(true)
  const [posterFailed, setPosterFailed] = useState(false)
  const isViewer = !onOpen
  const active = status === 'playing' || status === 'loading'
  const poster = !posterFailed ? item.posterUrl : ''

  const stop = useCallback(function stopClip(update = true, nextStatus = 'idle') {
    request.current += 1
    playback.release(stopClip)
    const video = videoRef.current
    if (video) {
      video.pause()
      video.muted = true
    }
    if (update) {
      setMuted(true)
      setStatus(nextStatus)
    }
  }, [playback])

  const start = useCallback((withSound = false) => {
    if (document.hidden) return
    const video = videoRef.current
    playback.claim(stop)
    const attempt = ++request.current
    if (!video.getAttribute('src') || video.error) {
      video.src = item.videoUrl
      video.load()
    }
    video.muted = !withSound
    setMuted(video.muted)
    setStatus(video.paused || video.readyState < 3 ? 'loading' : 'playing')
    video.play()?.catch((error) => {
      if (request.current !== attempt) return
      stop(true, error.name === 'NotAllowedError' || error.name === 'AbortError' ? 'blocked' : 'error')
    })
  }, [item.videoUrl, playback, stop])

  useEffect(() => {
    const video = videoRef.current
    if (isViewer && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) start()
    return () => {
      stop(false)
      if (video.hasAttribute('src')) {
        video.removeAttribute('src')
        video.load()
      }
    }
  }, [isViewer, start, stop])

  useEffect(() => {
    if (!active) return undefined
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.25) stop()
    }, { threshold: 0.25 })
    observer.observe(videoRef.current)
    return () => observer.disconnect()
  }, [active, stop])

  const beginPreview = (event) => {
    if (isViewer || event.pointerType !== 'mouse' || navigator.connection?.saveData
      || !window.matchMedia('(any-hover: hover) and (prefers-reduced-motion: no-preference)').matches
      || status === 'error' || active) return
    start()
  }

  const toggleSound = () => {
    if (!active) {
      start(true)
      return
    }
    const video = videoRef.current
    video.muted = !video.muted
    setMuted(video.muted)
  }

  return (
    <div className="video-clip" onPointerEnter={beginPreview} onPointerLeave={() => {
      if (!isViewer && playback.owns(stop)) stop()
    }}>
      <div className="video-clip__poster" aria-hidden="true">
        {poster
          ? <img src={poster} alt="" loading={isViewer ? 'eager' : 'lazy'} decoding="async" onError={() => setPosterFailed(true)} />
          : <Film size={38} />}
      </div>
      <video
        ref={videoRef}
        className="video-clip__video"
        data-playing={status === 'playing'}
        muted={muted}
        playsInline
        preload="none"
        crossOrigin={isViewer && item.captionsUrl ? 'anonymous' : undefined}
        aria-hidden="true"
        onPlaying={() => { if (playback.owns(stop)) setStatus('playing') }}
        onWaiting={() => { if (playback.owns(stop)) setStatus('loading') }}
        onEnded={() => { if (playback.owns(stop)) stop() }}
        onError={() => { if (playback.owns(stop)) stop(true, 'error') }}
      >
        {isViewer && item.captionsUrl && <track kind="captions" src={item.captionsUrl} srcLang="en" label="English" default />}
      </video>
      <button
        className="video-clip__action"
        type="button"
        onClick={isViewer ? () => active ? stop() : start() : onOpen}
        aria-label={isViewer ? `${active ? 'Pause' : 'Play'} ${item.title}` : `Open video: ${item.title}`}
      >
        <span className="video-clip__play-icon" aria-hidden="true">
          {isViewer && active ? <Pause size={22} /> : !isViewer && active ? <Maximize size={22} /> : <Play size={22} />}
        </span>
      </button>
      {status !== 'idle' && status !== 'playing' && (
        <span className="video-clip__message" role="status">
          {status === 'loading' ? 'Loading video…' : status === 'blocked'
            ? (isViewer ? 'Press play to start' : 'Open the video to play')
            : (isViewer ? 'Video unavailable. Press play to retry.' : 'Preview unavailable')}
        </span>
      )}
      <button
        type="button"
        className="media-icon-button video-clip__sound"
        aria-label={`${muted ? 'Unmute' : 'Mute'} ${item.title}`}
        onClick={toggleSound}
      >
        {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
      </button>
    </div>
  )
}
