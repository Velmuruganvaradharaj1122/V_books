import { escapeHtml } from '../utils/helpers.js';

export const NAV_ITEMS = [
  { path: '/', label: 'Home', icon: 'fa-home' },
  { path: '/categories', label: 'Categories', icon: 'fa-list' },
  { path: '/arrivals', label: 'Arrivals', icon: 'fa-tags' },
  { path: '/reviews', label: 'Reviews', icon: 'fa-comments' },
  { path: '/blogs', label: 'Blogs', icon: 'fa-blog' },
  { path: '/guide', label: 'Guide', icon: 'fa-circle-question' },
  { path: '/settings', label: 'Settings', icon: 'fa-sliders' },
];

export const MOBILE_NAV_ITEMS = NAV_ITEMS.slice(0, 5);

export function renderHeader({ searchQuery, cartCount, theme, user }) {
  return `
    <a href="#app-main" class="skip-link">Skip to main content</a>
    <header class="site-header" id="site-header">
      <div class="header-1">
        <a href="/" class="logo" data-nav="/" aria-label="V'Books Home">
          <i class="fas fa-book"></i>
          <span>V'Books</span>
        </a>

        <form class="search-form" id="header-search-form" role="search">
          <label for="global-search-input" class="sr-only">Search books by title, author, or genre</label>
          <input
            type="search"
            id="global-search-input"
            placeholder="Search books, authors, genres..."
            value="${escapeHtml(searchQuery)}"
            autocomplete="off"
          />
          <button type="submit" aria-label="Search">
            <i class="fas fa-search"></i>
          </button>
        </form>

        <div class="header-actions">
          <button type="button" class="icon-btn" id="search-toggle-btn" aria-label="Toggle search bar">
            <i class="fas fa-search"></i>
          </button>
          <button type="button" class="icon-btn" id="palette-btn" aria-label="Open command palette" title="Command Palette (Ctrl+K)">
            <i class="fas fa-terminal"></i>
            <span class="btn-label">Menu</span>
          </button>
          <button type="button" class="icon-btn" id="tour-btn" aria-label="Start spotlight tour" title="Start Spotlight Tour">
            <i class="fas fa-route"></i>
            <span class="btn-label">Tour</span>
          </button>
          <button type="button" class="icon-btn" id="theme-toggle-btn" aria-label="Toggle light or dark theme" title="Toggle Theme">
            <i class="fas ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}"></i>
          </button>
          <button type="button" class="icon-btn" id="cart-btn" aria-label="Open reading cart" title="Cart">
            <i class="fas fa-shopping-cart"></i>
            ${cartCount > 0 ? `<span class="count-pill" id="cart-count-pill">${cartCount}</span>` : `<span class="count-pill" id="cart-count-pill" hidden>0</span>`}
          </button>
          <button type="button" class="icon-btn" id="login-btn" aria-label="${user ? 'Account settings' : 'Sign in'}" title="${user ? escapeHtml(user.name) : 'Sign In'}">
            <i class="fas fa-user"></i>
          </button>
        </div>
      </div>

      <div class="header-2">
        <nav class="navbar" aria-label="Primary navigation">
          ${NAV_ITEMS.map(
            (item) => `<a href="${item.path}" data-nav="${item.path}">${item.label}</a>`,
          ).join('')}
        </nav>
      </div>
    </header>
  `;
}

export function renderMobileNav() {
  return `
    <nav class="bottom-navbar" id="mobile-bottom-nav" aria-label="Mobile navigation">
      ${MOBILE_NAV_ITEMS.map(
        (item) => `
        <a href="${item.path}" data-nav="${item.path}">
          <i class="fas ${item.icon}"></i>
          <span>${item.label}</span>
        </a>`,
      ).join('')}
      <button type="button" id="mobile-more-btn" aria-label="Open menu for Guide, Settings, and Tour">
        <i class="fas fa-ellipsis"></i>
        <span>More</span>
      </button>
    </nav>
  `;
}

export function renderFooter(profile) {
  const name = escapeHtml(profile.name);
  const handle = escapeHtml(profile.handle);
  const role = escapeHtml(profile.role);
  const location = escapeHtml(profile.location);
  const url = escapeHtml(profile.url);
  const linkedin = escapeHtml(profile.linkedin || 'https://www.linkedin.com/in/velmuruganv11/');
  const repos = Number(profile.stats?.repos ?? 62);
  const followers = Number(profile.stats?.followers ?? 7);
  const contributions = Number(profile.stats?.contributions ?? 179);

  return `
    <footer class="site-footer" id="site-footer">
      <div class="footer-inner">
        <div class="footer-credit-wrap">
          <a
            href="${url}"
            target="_blank"
            rel="noopener noreferrer"
            class="footer-credit-link"
            aria-describedby="creator-preview-card"
          >
            <i class="fab fa-github"></i>
            <span>&copy; 2026 ${name}</span>
          </a>

          <div class="profile-preview-card" id="creator-preview-card" role="tooltip">
            <div class="profile-preview-header">
              <div class="profile-avatar" aria-hidden="true">VV</div>
              <div>
                <div class="profile-name">${name}</div>
                <div class="profile-handle">@${handle}</div>
              </div>
            </div>
            <div class="profile-role">${role}</div>
            <div class="profile-location">
              <i class="fas fa-location-dot"></i>
              <span>${location}</span>
            </div>
            <div class="profile-stats">
              <div class="profile-stat">
                <strong>${repos}</strong>
                <span>Public Repos</span>
              </div>
              <div class="profile-stat">
                <strong>${followers}</strong>
                <span>Followers</span>
              </div>
              <div class="profile-stat">
                <strong>${contributions}</strong>
                <span>Contributions</span>
              </div>
            </div>
          </div>
        </div>

        <div class="footer-links">
          <a href="${url}" target="_blank" rel="noopener noreferrer" aria-label="GitHub profile">
            <i class="fab fa-github"></i> GitHub
          </a>
          <a href="${linkedin}" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile">
            <i class="fab fa-linkedin"></i> LinkedIn
          </a>
          <a href="/guide" data-nav="/guide">
            <i class="fas fa-circle-question"></i> Guide
          </a>
        </div>
      </div>
    </footer>
  `;
}

export function updateActiveNav(pathname) {
  const normalized = pathname === '' ? '/' : pathname;
  document.querySelectorAll('[data-nav]').forEach((el) => {
    const target = el.getAttribute('data-nav');
    if (el.closest('.navbar') || el.closest('.bottom-navbar')) {
      const isActive = target === normalized;
      el.classList.toggle('active', isActive);
      if (isActive) {
        el.setAttribute('aria-current', 'page');
      } else {
        el.removeAttribute('aria-current');
      }
    }
  });
}
