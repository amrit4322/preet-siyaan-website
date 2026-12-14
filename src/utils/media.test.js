import { describe, expect, it } from 'vitest'
import { getApprovedReviews, getGalleryVideos } from './media'

const cloudVideo = 'https://res.cloudinary.com/example/video/upload/clip.mp4'
const video = (id, fields = {}) => ({ id, title: id, type: 'video', published: true, videoUrl: cloudVideo, ...fields })
const review = (id, fields = {}) => ({ id, displayName: 'Approved display label', reviewText: 'Test fixture', publicationStatus: 'approved', ...fields })

describe('gallery publishing', () => {
  it('returns approved playable videos in featured and display order', () => {
    const items = [
      video('later', { displayOrder: 40 }),
      video('draft', { published: false }),
      video('no-approval', { published: undefined }),
      video('drive', { videoUrl: 'https://drive.google.com/file/d/example/view' }),
      video('bad-local', { videoUrl: '//example.com/video.mp4' }),
      video('first', { displayOrder: 3 }),
      video('feature', { featured: true, videoUrl: '/media/performance.mp4' }),
      video('first', { displayOrder: 5 }),
    ]
    const result = getGalleryVideos(items)
    expect(result.map(({ id }) => id)).toEqual(['feature', 'first', 'later'])
    expect(result[1].videoUrl).toBe(cloudVideo)
    expect(result[0].videoUrl).toBe('/media/performance.mp4')
  })

  it('keeps approved legacy video paths and rejects unsafe optional URLs', () => {
    const [item] = getGalleryVideos([video('legacy', {
      videoUrl: undefined,
      src: '/clips/legacy.mp4',
      thumbnail: '/images/legacy.webp',
      instagramUrl: 'javascript:alert(1)',
    })])
    expect(item).toMatchObject({ videoUrl: '/clips/legacy.mp4', posterUrl: '/images/legacy.webp', instagramUrl: '' })
  })
})

describe('review publishing', () => {
  it('requires approval, review text and a display name', () => {
    const items = [
      review('pending', { publicationStatus: 'pending' }),
      review('missing-status', { publicationStatus: undefined }),
      review('missing-name', { displayName: ' ' }),
      review('missing-text', { reviewText: '' }),
      review('approved'),
    ]
    expect(getApprovedReviews(items).map(({ id }) => id)).toEqual(['approved'])
  })

  it('keeps genuine numerical ratings and requires approval for screenshots separately', () => {
    const screenshotUrl = 'https://res.cloudinary.com/example/image/upload/review.webp'
    const [approved, textOnly, invalid] = getApprovedReviews([
      review('approved', { screenshotApproved: true, screenshotUrl, rating: 4.5 }),
      review('text-only', { screenshotUrl }),
      review('invalid', { rating: '5', sourceUrl: 'http://example.com/' }),
    ])
    expect(approved).toMatchObject({ screenshotUrl, rating: 4.5 })
    expect(textOnly).toMatchObject({ screenshotUrl: '', rating: null })
    expect(invalid).toMatchObject({ rating: null, sourceUrl: '' })
  })
})
