import { escapeHtml, renderStars } from '../utils/helpers.js';

export function renderReviewsPage({ reviews }) {
  return `
    <div class="view-enter">
      <section class="section-block" id="reviews">
        <div class="container">
          <h1 class="section-heading"><span>Reader Reviews</span></h1>
          <p class="section-subtitle">
            What our community of bookworms, students, and designers say about reading on V'Books.
          </p>

          <div class="reviews-grid">
            ${reviews
              .map(
                (review) => `
              <article class="review-card">
                <img src="${escapeHtml(review.image)}" alt="${escapeHtml(review.name)}" loading="lazy" />
                <h3>${escapeHtml(review.name)}</h3>
                <span class="review-role">${escapeHtml(review.role)}</span>
                ${renderStars(review.rating)}
                <p>"${escapeHtml(review.quote)}"</p>
              </article>`,
              )
              .join('')}
          </div>
        </div>
      </section>
    </div>
  `;
}
