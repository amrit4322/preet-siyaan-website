import { useMemo, useState } from 'react'
import { ArrowUpRight, Quote, Star } from 'lucide-react'
import MediaCarousel from '../components/media/MediaCarousel'
import SectionHeading from '../components/ui/SectionHeading'
import { getApprovedReviews } from '../utils/media'

function ReviewPhoto({ src, alt }) {
  const [failed, setFailed] = useState(false)
  return failed ? null : <img className="review-card__photo" src={src} alt={alt} loading="lazy" decoding="async" onError={() => setFailed(true)} />
}

function ReviewCard({ review }) {
  return (
    <article className="review-card">
      {review.imageUrl && <ReviewPhoto key={review.imageUrl} src={review.imageUrl} alt={review.imageAlt} />}
      <figure>
        <Quote size={26} aria-hidden="true" className="review-card__quote" />
        {review.rating !== null && (
          <span className="review-card__rating" aria-label={`${review.rating} out of 5 stars`}>
            <Star size={15} fill="currentColor" aria-hidden="true" /> {review.rating}/5
          </span>
        )}
        <blockquote>{review.review}</blockquote>
        <figcaption>
          <strong>{review.displayName}</strong>
          {review.eventType && <span>{review.eventType}</span>}
        </figcaption>
      </figure>
      {(review.screenshotUrl || review.sourceUrl) && <div className="review-card__links">
        {review.screenshotUrl && <a className="media-source-link" href={review.screenshotUrl} target="_blank" rel="noreferrer noopener" aria-label={`View review screenshot for ${review.displayName}`}>Review screenshot <ArrowUpRight size={15} /></a>}
        {review.sourceUrl && <a className="media-source-link" href={review.sourceUrl} target="_blank" rel="noreferrer noopener" aria-label={`Read original review by ${review.displayName}`}>Original review <ArrowUpRight size={15} /></a>}
      </div>}
    </article>
  )
}

export default function Testimonials({ content }) {
  const reviews = useMemo(() => getApprovedReviews(content.testimonials), [content.testimonials])
  const copy = content.testimonialsSection
  return (
    <section className="section testimonials-section client-reviews" id="testimonials">
      <div className="page-shell">
        <SectionHeading title={copy.title} description={copy.tagline} align="center" />
        {reviews.length > 0 ? (
          <MediaCarousel label="Client reviews" variant="review" items={reviews}>
            {(review) => <ReviewCard review={review} />}
          </MediaCarousel>
        ) : (
          <div className="client-reviews__empty">
            <span className="media-emblem" aria-hidden="true"><Quote size={23} /></span>
            <p>{copy.emptyDescription}</p>
          </div>
        )}
      </div>
    </section>
  )
}

