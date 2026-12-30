import { escapeHtml, formatPrice, renderStars } from '../utils/helpers.js';

export function renderArrivalsPage({ books }) {
  const arrivals = books.filter((b) => b.arrival);

  return `
    <div class="view-enter">
      <section class="section-block" id="arrivals">
        <div class="container">
          <h1 class="section-heading"><span>New Arrivals</span></h1>
          <p class="section-subtitle">
            Freshly added editions across comics, manga, contemporary romance, and literary fiction.
          </p>

          <div class="arrivals-grid">
            ${arrivals
              .map(
                (book) => `
              <article class="arrival-card" data-open-book="${escapeHtml(book.id)}" role="button" tabindex="0">
                <img src="${escapeHtml(book.image)}" alt="${escapeHtml(book.title)}" loading="lazy" />
                <div class="arrival-info">
                  <span class="badge">${escapeHtml(book.category)}</span>
                  <h3>${escapeHtml(book.title)}</h3>
                  <p>${escapeHtml(book.author)} · ${book.year}</p>
                  ${renderStars(book.rating)}
                  <div class="book-price-row">
                    <span class="book-price">${formatPrice(book.price)}</span>
                    <span class="book-price-old">${formatPrice(book.originalPrice)}</span>
                  </div>
                </div>
              </article>`,
              )
              .join('')}
          </div>
        </div>
      </section>
    </div>
  `;
}
