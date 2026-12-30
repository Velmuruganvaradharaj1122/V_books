import { escapeHtml, formatPrice, renderStars } from '../utils/helpers.js';

export function renderCategoriesPage({ books, activeCategory, searchQuery, sortBy, bookmarks = [] }) {
  const savedSet = new Set(bookmarks);
  const categories = ['All', 'Saved', ...new Set(books.map((b) => b.category))];
  const q = searchQuery.trim().toLowerCase();

  let filtered = books.filter((book) => {
    if (activeCategory === 'Saved' && !savedSet.has(book.id)) return false;
    if (activeCategory !== 'All' && activeCategory !== 'Saved' && book.category !== activeCategory) return false;
    if (!q) return true;
    return `${book.title} ${book.author} ${book.category} ${book.summary}`.toLowerCase().includes(q);
  });

  if (sortBy === 'price-asc') {
    filtered = [...filtered].sort((a, b) => a.price - b.price);
  } else if (sortBy === 'price-desc') {
    filtered = [...filtered].sort((a, b) => b.price - a.price);
  } else if (sortBy === 'rating') {
    filtered = [...filtered].sort((a, b) => b.rating - a.rating);
  }

  return `
    <div class="view-enter">
      <section class="section-block" id="featured">
        <div class="container">
          <h1 class="section-heading"><span>Book Collection</span></h1>
          <p class="section-subtitle">
            Filter by genre or saved bookmarks, sort by reader rating or price, and open an instant preview of any title.
          </p>

          <div class="categories-toolbar">
            <div class="filter-chips" role="tablist" aria-label="Filter books by category">
              ${categories
                .map((cat) => {
                  const label = cat === 'Saved' ? `Saved (${bookmarks.length})` : cat;
                  return `
                <button
                  type="button"
                  class="chip ${cat === activeCategory ? 'active' : ''}"
                  data-category="${escapeHtml(cat)}"
                  role="tab"
                  aria-selected="${cat === activeCategory}"
                >${escapeHtml(label)}</button>`;
                })
                .join('')}
            </div>

            <div class="toolbar-right">
              <span class="result-count" aria-live="polite">
                ${filtered.length} ${filtered.length === 1 ? 'book' : 'books'}
              </span>
              <label class="sr-only" for="sort-books">Sort books</label>
              <select id="sort-books" class="sort-select" aria-label="Sort books">
                <option value="featured" ${sortBy === 'featured' ? 'selected' : ''}>Sort: Featured</option>
                <option value="rating" ${sortBy === 'rating' ? 'selected' : ''}>Sort: Highest Rated</option>
                <option value="price-asc" ${sortBy === 'price-asc' ? 'selected' : ''}>Sort: Price Low to High</option>
                <option value="price-desc" ${sortBy === 'price-desc' ? 'selected' : ''}>Sort: Price High to Low</option>
              </select>
            </div>
          </div>

          ${
            filtered.length
              ? `
          <div class="featured-grid">
            ${filtered
              .map(
                (book) => `
              <article class="book-card">
                <div class="book-card-media">
                  <span class="badge">${escapeHtml(book.category)}</span>
                  <button
                    type="button"
                    class="bookmark-btn ${savedSet.has(book.id) ? 'active' : ''}"
                    data-toggle-bookmark="${escapeHtml(book.id)}"
                    aria-pressed="${savedSet.has(book.id)}"
                    aria-label="${savedSet.has(book.id) ? 'Remove bookmark for' : 'Bookmark'} ${escapeHtml(book.title)}"
                    title="${savedSet.has(book.id) ? 'Saved' : 'Save book'}"
                  >
                    <i class="${savedSet.has(book.id) ? 'fas' : 'far'} fa-bookmark"></i>
                  </button>
                  <img src="${escapeHtml(book.image)}" alt="${escapeHtml(book.title)}" loading="lazy" />
                </div>
                <div class="book-card-body">
                  <h3>${escapeHtml(book.title)}</h3>
                  <div class="book-author">${escapeHtml(book.author)} · ${book.pages} pages</div>
                  ${renderStars(book.rating)}
                  <div class="book-price-row">
                    <span class="book-price">${formatPrice(book.price)}</span>
                    <span class="book-price-old">${formatPrice(book.originalPrice)}</span>
                  </div>
                  <div class="book-card-actions">
                    <button type="button" class="btn btn-sm" data-open-book="${escapeHtml(book.id)}">Read More</button>
                    <button type="button" class="btn btn-outline btn-sm" data-add-cart="${escapeHtml(book.id)}" aria-label="Add ${escapeHtml(book.title)} to cart">
                      <i class="fas fa-cart-plus"></i>
                    </button>
                  </div>
                </div>
              </article>`,
              )
              .join('')}
          </div>`
              : `
          <div class="empty-state">
            <i class="fas ${activeCategory === 'Saved' ? 'fa-bookmark' : 'fa-book-open'}"></i>
            <h3>${activeCategory === 'Saved' ? 'No saved books yet' : 'No books match your search'}</h3>
            <p>${
              activeCategory === 'Saved'
                ? 'Tap the bookmark icon on any book to build your personal reading list.'
                : 'Try clearing your filter or searching for another title or author.'
            }</p>
            <button type="button" class="btn btn-sm spaced-top-md" data-reset-filters>Show All Books</button>
          </div>`
          }
        </div>
      </section>
    </div>
  `;
}
