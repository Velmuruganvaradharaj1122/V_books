import Swiper from 'swiper';
import { Autoplay } from 'swiper/modules';
import 'swiper/css';
import { escapeHtml, formatPrice, renderStars } from '../utils/helpers.js';

export function renderHomePage({ books, bookmarks = [] }) {
  const sliderBooks = books.slice(0, 6);
  const featuredBooks = books.slice(0, 4);
  const dealBook = books.find((b) => b.deal) || books[0];
  const savedSet = new Set(bookmarks);

  return `
    <div class="view-enter">
      <section class="hero-section" id="home">
        <div class="container hero-grid">
          <div class="hero-content">
            <span class="badge"><i class="fas fa-sparkles"></i> Curated Reading Platform</span>
            <h1>Discover Your Next Favorite Book</h1>
            <p>
              Explore captivating stories across manga, romance, thrillers, comics, and modern fiction.
              Switch seamlessly between light and dark reading themes on any device.
            </p>
            <div class="hero-cta-row">
              <a href="/categories" class="btn" data-nav="/categories">
                <i class="fas fa-compass"></i> Browse Collection
              </a>
              <a href="/arrivals" class="btn btn-outline" data-nav="/arrivals">
                <i class="fas fa-bolt"></i> New Arrivals
              </a>
            </div>
          </div>
          <div class="hero-slider-wrap">
            <div class="swiper books-slider">
              <div class="swiper-wrapper">
                ${sliderBooks
                  .map(
                    (book) => `
                  <button type="button" class="swiper-slide slider-book-btn" data-open-book="${escapeHtml(book.id)}" aria-label="Preview ${escapeHtml(book.title)}">
                    <img src="${escapeHtml(book.image)}" alt="${escapeHtml(book.title)}" />
                  </button>`,
                  )
                  .join('')}
              </div>
            </div>
            <img src="/assets/images/stand.png" alt="" class="hero-stand" aria-hidden="true" />
          </div>
        </div>
      </section>

      <section class="section-block">
        <div class="container perks-grid">
          <div class="perk-card">
            <i class="fas fa-shipping-fast"></i>
            <div>
              <h3>Free Shipping</h3>
              <p>On orders over $100</p>
            </div>
          </div>
          <div class="perk-card">
            <i class="fas fa-lock"></i>
            <div>
              <h3>Secure Checkout</h3>
              <p>Protected reading access</p>
            </div>
          </div>
          <div class="perk-card">
            <i class="fas fa-rotate-left"></i>
            <div>
              <h3>Easy Returns</h3>
              <p>10-day return window</p>
            </div>
          </div>
          <div class="perk-card">
            <i class="fas fa-headset"></i>
            <div>
              <h3>24/7 Support</h3>
              <p>Here whenever you need</p>
            </div>
          </div>
        </div>
      </section>

      <section class="section-block" id="home-featured">
        <div class="container">
          <h2 class="section-heading"><span>Featured Picks</span></h2>
          <p class="section-subtitle">Handpicked reader favorites ready to preview or add to your shelf.</p>
          <div class="featured-grid">
            ${featuredBooks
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
                  <div class="book-author">${escapeHtml(book.author)}</div>
                  ${renderStars(book.rating)}
                  <div class="book-price-row">
                    <span class="book-price">${formatPrice(book.price)}</span>
                    <span class="book-price-old">${formatPrice(book.originalPrice)}</span>
                  </div>
                  <div class="book-card-actions">
                    <button type="button" class="btn btn-sm" data-open-book="${escapeHtml(book.id)}">Read Preview</button>
                    <button type="button" class="btn btn-outline btn-sm" data-add-cart="${escapeHtml(book.id)}" aria-label="Add ${escapeHtml(book.title)} to cart">
                      <i class="fas fa-cart-plus"></i>
                    </button>
                  </div>
                </div>
              </article>`,
              )
              .join('')}
          </div>
        </div>
      </section>

      ${
        dealBook
          ? `
      <section class="section-block">
        <div class="container">
          <div class="deal-card">
            <div class="deal-content">
              <h4>Deal of the Day</h4>
              <h2>Up to 50% Off — ${escapeHtml(dealBook.title)}</h2>
              <p>${escapeHtml(dealBook.summary)}</p>
              <div class="hero-cta-row">
                <button type="button" class="btn" data-open-book="${escapeHtml(dealBook.id)}">
                  <i class="fas fa-book-open"></i> Read Sample
                </button>
                <button type="button" class="btn btn-outline" data-add-cart="${escapeHtml(dealBook.id)}">
                  <i class="fas fa-cart-plus"></i> Add (${formatPrice(dealBook.price)})
                </button>
              </div>
            </div>
            <div class="deal-image">
              <img src="/assets/images/deal-img.jpg" alt="Deal of the day book collection" loading="lazy" />
            </div>
          </div>
        </div>
      </section>`
          : ''
      }

      <section class="newsletter-section">
        <div class="container">
          <form class="newsletter-form" id="newsletter-form">
            <h3>Get Weekly Book Updates</h3>
            <p>Receive handpicked recommendations, new arrivals, and exclusive reading lists.</p>
            <div class="newsletter-row">
              <label for="newsletter-email" class="sr-only">Email address</label>
              <input id="newsletter-email" name="email" type="email" placeholder="Enter your email address" required />
              <button type="submit" class="btn">Subscribe</button>
            </div>
          </form>
        </div>
      </section>
    </div>
  `;
}

export function mountHomePage() {
  const sliderEl = document.querySelector('.books-slider');
  if (!sliderEl) return () => {};
  const instance = new Swiper(sliderEl, {
    modules: [Autoplay],
    loop: true,
    centeredSlides: true,
    spaceBetween: 12,
    autoplay: {
      delay: 4200,
      disableOnInteraction: false,
    },
    breakpoints: {
      0: { slidesPerView: 1 },
      520: { slidesPerView: 2 },
      1024: { slidesPerView: 3 },
    },
  });
  return () => {
    instance.destroy(true, true);
  };
}
