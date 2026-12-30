import { escapeHtml } from '../utils/helpers.js';

export function renderBlogsPage({ blogs }) {
  return `
    <div class="view-enter">
      <section class="section-block" id="blogs">
        <div class="container">
          <h1 class="section-heading"><span>Our Blogs</span></h1>
          <p class="section-subtitle">
            Reading habits, graphic novel spotlights, and notes on designing calm digital reading experiences.
          </p>

          <div class="blogs-grid">
            ${blogs
              .map(
                (blog) => `
              <article class="blog-card">
                <div class="blog-card-media">
                  <img src="${escapeHtml(blog.image)}" alt="${escapeHtml(blog.title)}" loading="lazy" />
                </div>
                <div class="blog-card-body">
                  <div class="blog-meta">
                    <span><i class="far fa-calendar"></i> ${escapeHtml(blog.date)}</span>
                    <span><i class="far fa-clock"></i> ${escapeHtml(blog.readTime)}</span>
                  </div>
                  <h3>${escapeHtml(blog.title)}</h3>
                  <p>${escapeHtml(blog.excerpt)}</p>
                  <button type="button" class="btn btn-sm" data-open-blog="${escapeHtml(blog.id)}">
                    Read Article
                  </button>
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
