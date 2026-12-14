import { useEffect, useId, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'

function slidePosition(slide, track) {
  return slide.offsetLeft - track.firstElementChild.offsetLeft
}

export default function MediaCarousel({ label, variant, items, children }) {
  const trackRef = useRef(null)
  const drag = useRef(null)
  const suppressClick = useRef(false)
  const trackId = useId()
  const [position, setPosition] = useState({ active: 0, atStart: true, atEnd: true })

  useEffect(() => {
    const track = trackRef.current
    let frame = 0
    const measure = () => {
      frame = 0
      const slides = [...track.children]
      const max = track.scrollWidth - track.clientWidth
      const atStart = track.scrollLeft < 2
      const atEnd = max - track.scrollLeft < 2
      const center = track.scrollLeft + track.clientWidth / 2
      const active = slides.reduce((nearest, slide, index) => {
        const distance = Math.abs(slide.offsetLeft + slide.offsetWidth / 2 - center)
        const previous = slides[nearest]
        return distance < Math.abs(previous.offsetLeft + previous.offsetWidth / 2 - center) ? index : nearest
      }, 0)
      setPosition((current) => (
        current.active === active && current.atStart === atStart && current.atEnd === atEnd
          ? current : { active, atStart, atEnd }
      ))
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    measure()
    const resize = new ResizeObserver(schedule)
    resize.observe(track)
    track.addEventListener('scroll', schedule, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      track.removeEventListener('scroll', schedule)
    }
  }, [items])

  const scrollTo = (left) => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    trackRef.current.scrollTo({ left, behavior: reduced ? 'instant' : 'smooth' })
  }

  const step = (direction) => {
    if (direction < 0 ? position.atStart : position.atEnd) return
    const track = trackRef.current
    const offsets = Array.from(track.children, (slide) => slidePosition(slide, track))
    if (direction > 0) scrollTo(offsets.find((offset) => offset > track.scrollLeft + 2) ?? track.scrollWidth)
    else scrollTo(offsets.findLast((offset) => offset < track.scrollLeft - 2) ?? 0)
  }

  const onKeyDown = (event) => {
    if (event.target !== event.currentTarget) return
    if (event.key === 'ArrowRight') step(1)
    else if (event.key === 'ArrowLeft') step(-1)
    else if (event.key === 'Home') scrollTo(0)
    else if (event.key === 'End') scrollTo(trackRef.current.scrollWidth)
    else return
    event.preventDefault()
  }

  const startDrag = (event) => {
    suppressClick.current = false
    const track = event.currentTarget
    if (event.pointerType !== 'mouse' || event.button !== 0 || track.scrollWidth <= track.clientWidth + 2) return
    drag.current = { id: event.pointerId, start: event.clientX, scroll: track.scrollLeft, moving: false }
  }

  const moveDrag = (event) => {
    const gesture = drag.current
    if (!gesture || gesture.id !== event.pointerId) return
    const distance = event.clientX - gesture.start
    if (!gesture.moving && Math.abs(distance) < 8) return
    const track = event.currentTarget
    if (!gesture.moving) {
      gesture.moving = true
      suppressClick.current = true
      track.setPointerCapture(event.pointerId)
      track.dataset.dragging = 'true'
    }
    track.scrollLeft = gesture.scroll - distance
  }

  const endDrag = () => {
    drag.current = null
    delete trackRef.current.dataset.dragging
  }

  return (
    <div className={`media-carousel media-carousel--${variant}`} role="region" aria-roledescription="carousel" aria-label={label}>
      <ul
        id={trackId}
        className="media-carousel__track"
        aria-label={`${label} items`}
        tabIndex={0}
        ref={trackRef}
        onKeyDown={onKeyDown}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
        onPointerLeave={() => { if (!drag.current?.moving) endDrag() }}
        onDragStart={(event) => event.preventDefault()}
        onClickCapture={(event) => {
          if (!suppressClick.current || event.detail === 0) return
          suppressClick.current = false
          event.preventDefault()
          event.stopPropagation()
        }}
      >
        {items.map((item, index) => (
          <li key={item.id} className="media-carousel__slide" data-active={position.active === index}>
            {children(item, index)}
          </li>
        ))}
      </ul>
      {items.length > 1 && !(position.atStart && position.atEnd) && (
        <div className="media-carousel__controls">
          <button type="button" className="media-icon-button" onClick={() => step(-1)} aria-disabled={position.atStart} aria-controls={trackId} aria-label={`Previous ${label.toLowerCase()}`}><ArrowLeft size={19} /></button>
          <button type="button" className="media-icon-button" onClick={() => step(1)} aria-disabled={position.atEnd} aria-controls={trackId} aria-label={`Next ${label.toLowerCase()}`}><ArrowRight size={19} /></button>
        </div>
      )}
    </div>
  )
}
