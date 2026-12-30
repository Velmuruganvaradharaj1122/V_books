import { escapeHtml } from '../utils/helpers.js';

export function renderNotFoundPage({ pathname }) {
  return `
    <div class="view-enter">
      <section class="section-block" id="not-found">
        <div class="container">
          <div class="empty-state not-found-card">
            <i class="fas fa-compass"></i>
            <span class="badge">404 Not Found</span>
            <h1>Page not found</h1>
            <p>
              We could not find <code>${escapeHtml(pathname)}</code> on V'Books.
              Jump back to the homepage or browse the book collection.
            </p>
            <div class="hero-cta-row not-found-actions">
              <a href="/" class="btn" data-nav="/">
                <i class="fas fa-home"></i> Back to Home
              </a>
              <a href="/categories" class="btn btn-outline" data-nav="/categories">
                <i class="fas fa-book-open"></i> Browse Books
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;
}
