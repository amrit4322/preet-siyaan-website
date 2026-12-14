const text = (value) => typeof value === 'string' ? value.trim() : ''

function httpsUrl(value) {
  try {
    const url = new URL(text(value))
    return url.protocol === 'https:' && !url.username && !url.password ? url : null
  } catch {
    return null
  }
}

function mediaUrl(value) {
  const path = text(value)
  if (path.startsWith('/') && !path.startsWith('//') && !path.includes('\\')) return path
  const url = httpsUrl(path)
  if (!url || /(^|\.)(drive\.google\.com|docs\.google\.com|drive\.usercontent\.google\.com)$/.test(url.hostname)) return ''
  return url.href
}

function prepare(items, transform) {
  const ids = new Set()
  return (Array.isArray(items) ? items : [])
    .map(transform)
    .filter((item) => {
      if (!item?.id || ids.has(item.id)) return false
      ids.add(item.id)
      return true
    })
    .sort((a, b) => Number(b.featured === true) - Number(a.featured === true)
      || (Number.isFinite(a.displayOrder) ? a.displayOrder : Infinity)
      - (Number.isFinite(b.displayOrder) ? b.displayOrder : Infinity))
}

export function getGalleryVideos(items) {
  return prepare(items, (item) => {
    if (item?.published !== true || item.type !== 'video') return null
    const videoUrl = mediaUrl(item.videoUrl || item.src)
    const title = text(item.title)
    if (!videoUrl || !title) return null
    return {
      ...item,
      id: text(item.id),
      title,
      category: text(item.category),
      caption: text(item.caption),
      videoUrl,
      posterUrl: mediaUrl(item.posterUrl || item.thumbnail),
      captionsUrl: mediaUrl(item.captionsUrl),
      instagramUrl: httpsUrl(item.instagramUrl)?.href || '',
    }
  })
}

export function getApprovedReviews(items) {
  return prepare(items, (item) => {
    if (item?.publicationStatus !== 'approved') return null
    const displayName = text(item.displayName || item.customerName)
    const review = text(item.reviewText || item.review)
    if (!displayName || !review) return null
    return {
      ...item,
      id: text(item.id),
      displayName,
      review,
      eventType: text(item.eventType),
      imageUrl: mediaUrl(item.imageUrl),
      imageAlt: text(item.imageAlt),
      screenshotUrl: item.screenshotApproved === true ? mediaUrl(item.screenshotUrl) : '',
      sourceUrl: httpsUrl(item.sourceUrl)?.href || '',
      rating: Number.isFinite(item.rating) && item.rating >= 0 && item.rating <= 5 ? item.rating : null,
    }
  })
}
