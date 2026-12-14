import { useId, useLayoutEffect, useRef } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react'
import VideoClip from './VideoClip'

export default function VideoViewer({ item, count, playback, onClose, onMove }) {
  const dialogRef = useRef(null)
  const closeRef = useRef(null)
  const titleId = useId()

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className="media-viewer"
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); onClose() }}
      onKeyDown={(event) => {
        if (count < 2 || event.altKey || event.ctrlKey || event.metaKey) return
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault()
          if (event.target.closest('.video-clip')) closeRef.current.focus()
          onMove(event.key === 'ArrowLeft' ? -1 : 1)
        }
      }}
    >
      <header className="media-viewer__header">
        <div aria-live="polite">
          {item.category && <span className="media-kicker">{item.category}</span>}
          <h2 id={titleId}>{item.title}</h2>
        </div>
        <button ref={closeRef} type="button" className="media-icon-button" onClick={onClose} aria-label="Close video viewer" autoFocus><X size={23} /></button>
      </header>
      <div className="media-viewer__stage">
        <VideoClip key={item.id} item={item} playback={playback} />
      </div>
      <footer className="media-viewer__footer">
        {(item.caption || item.instagramUrl) && <div>
          {item.caption && <p>{item.caption}</p>}
          {item.instagramUrl && <a className="media-source-link" href={item.instagramUrl} target="_blank" rel="noopener noreferrer">Watch on Instagram <ArrowUpRight size={15} /></a>}
        </div>}
        {count > 1 && <div className="media-viewer__arrows">
          <button type="button" className="media-icon-button" onClick={() => onMove(-1)} aria-label="Previous video"><ArrowLeft size={19} /></button>
          <button type="button" className="media-icon-button" onClick={() => onMove(1)} aria-label="Next video"><ArrowRight size={19} /></button>
        </div>}
      </footer>
    </dialog>
  )
}
