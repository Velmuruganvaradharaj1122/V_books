import '@fortawesome/fontawesome-free/css/all.min.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/pages.css';
import './styles/components.css';
import './styles/tour.css';

import {
  fetchBlogs,
  fetchBooks,
  fetchProfile,
  fetchReviews,
  loginUser,
  subscribeNewsletter,
} from './data/api.js';
import {
  renderFooter,
  renderHeader,
  renderMobileNav,
  updateActiveNav,
} from './components/layout.js';
import {
  openBlogModal,
  openBookPreviewModal,
  openCartModal,
  openCommandPalette,
  openLoginModal,
} from './components/modals.js';
import {
  createSpotlightTour,
  isTourCompleted,
  resetTourCompletion,
} from './components/spotlightTour.js';
import { mountHomePage, renderHomePage } from './pages/homePage.js';
import { renderCategoriesPage } from './pages/categoriesPage.js';
import { renderArrivalsPage } from './pages/arrivalsPage.js';
import { renderReviewsPage } from './pages/reviewsPage.js';
import { renderBlogsPage } from './pages/blogsPage.js';
import { renderGuidePage } from './pages/guidePage.js';
import { renderSettingsPage } from './pages/settingsPage.js';
import { renderNotFoundPage } from './pages/notFoundPage.js';
import {
  applyTheme,
  getInitialTheme,
  loadBookmarks,
  loadCart,
  loadUser,
  saveBookmarks,
  saveCart,
  saveUser,
  showToast,
} from './utils/helpers.js';

const ROUTE_TITLES = {
  '/': "V'Books — Online Book Reading Platform",
  '/categories': "Categories — V'Books",
  '/arrivals': "New Arrivals — V'Books",
  '/reviews': "Reader Reviews — V'Books",
  '/blogs': "Blogs — V'Books",
  '/guide': "Help & Guide — V'Books",
  '/settings': "Settings — V'Books",
};

const state = {
  path: normalizePath(window.location.pathname),
  theme: applyTheme(getInitialTheme()),
  searchQuery: '',
  activeCategory: 'All',
  sortBy: 'featured',
  apiError: null,
  profile: {
    name: 'Velmurugan V',
    handle: 'Velmuruganvaradharaj1122',
    url: 'https://github.com/Velmuruganvaradharaj1122',
    linkedin: 'https://www.linkedin.com/in/velmuruganv11/',
    role: 'Software Development Engineer (SDE-1) at Walkaroo International',
    location: 'Coimbatore, Tamil Nadu, India',
    stats: { repos: 62, followers: 7, contributions: 179 },
  },
  books: [],
  reviews: [],
  blogs: [],
  bookmarks: loadBookmarks(),
  cart: loadCart(),
  user: loadUser(),
  cleanupPage: null,
};

let tour = null;
let searchDebounce = null;

function normalizePath(pathname) {
  let path = String(pathname || '/');
  const basePath = import.meta.env.BASE_URL.replace(/\\/+$/, '');
  if (basePath && (path === basePath || path.startsWith(`${basePath}/`))) {
    path = path.slice(basePath.length) || '/';
  }
  return path.replace(/\\/+$/, '') || '/';
}

function publicPath(path) {
  const route = normalizePath(path);
  return `${import.meta.env.BASE_URL}${route === '/' ? '' : route.slice(1)}`;
}

function isKnownRoute(path) {
  return Object.prototype.hasOwnProperty.call(ROUTE_TITLES, path);
}

function setQueryParam(key, value) {
  const url = new URL(window.location.href);
  if (value) {
    url.searchParams.set(key, value);
  } else {
    url.searchParams.delete(key);
  }
  const next = `${url.pathname}${url.search}${url.hash}`;
  window.history.replaceState({}, '', next);
}

function updateCartBadge() {
  const pill = document.getElementById('cart-count-pill');
  if (!pill) return;
  const total = state.cart.reduce((sum, item) => sum + Number(item.qty || 1), 0);
  pill.textContent = String(total);
  pill.hidden = total <= 0;
}

function updateThemeButton() {
  const icon = document.querySelector('#theme-toggle-btn i');
  if (icon) {
    icon.className = `fas ${state.theme === 'dark' ? 'fa-sun' : 'fa-moon'}`;
  }
}

function updateAccountButton() {
  const btn = document.getElementById('login-btn');
  if (!btn) return;
  if (state.user) {
    btn.setAttribute('aria-label', 'Account settings');
    btn.setAttribute('title', state.user.name);
  } else {
    btn.setAttribute('aria-label', 'Sign in');
    btn.setAttribute('title', 'Sign In');
  }
}

function toggleTheme() {
  state.theme = applyTheme(state.theme === 'dark' ? 'light' : 'dark');
  updateThemeButton();
  if (state.path === '/settings') renderRouteView({ skipScrollTop: true });
}

function toggleBookmark(bookId) {
  const idx = state.bookmarks.indexOf(bookId);
  let saved;
  if (idx >= 0) {
    state.bookmarks.splice(idx, 1);
    saved = false;
    showToast('Removed from saved bookmarks.');
  } else {
    state.bookmarks.push(bookId);
    saved = true;
    showToast('Book saved to your reading list.');
  }
  saveBookmarks(state.bookmarks);

  if (state.path === '/' || state.path === '/categories') {
    renderRouteView({ skipScrollTop: true });
  }
  return saved;
}

function openCartDialog() {
  openCartModal({
    items: state.cart,
    onUpdateQty: updateCartQty,
    onRemove: removeFromCart,
    onCheckout: () => {
      state.cart = [];
      saveCart([]);
      updateCartBadge();
      showToast('Demo checkout complete! Happy reading.');
    },
  });
}

function addToCart(bookId) {
  const book = state.books.find((item) => item.id === bookId);
  if (!book) return;
  const existing = state.cart.find((item) => item.id === bookId);
  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({
      id: book.id,
      title: book.title,
      image: book.image,
      price: book.price,
      qty: 1,
    });
  }
  saveCart(state.cart);
  updateCartBadge();
  showToast(`Added "${book.title}" to cart.`);
}

function updateCartQty(bookId, delta) {
  const item = state.cart.find((entry) => entry.id === bookId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    state.cart = state.cart.filter((entry) => entry.id !== bookId);
  }
  saveCart(state.cart);
  updateCartBadge();
  openCartDialog();
}

function removeFromCart(bookId) {
  state.cart = state.cart.filter((item) => item.id !== bookId);
  saveCart(state.cart);
  updateCartBadge();
  openCartDialog();
}

function showBookModal(book, { syncUrl = true } = {}) {
  if (!book) return;
  if (syncUrl) setQueryParam('book', book.id);
  openBookPreviewModal(book, {
    onAddCart: (b) => addToCart(b.id),
    isBookmarked: state.bookmarks.includes(book.id),
    onToggleBookmark: (id) => toggleBookmark(id),
    onClose: () => {
      if (new URLSearchParams(window.location.search).get('book') === book.id) {
        setQueryParam('book', null);
      }
    },
  });
}

function showBlogModal(blog, { syncUrl = true } = {}) {
  if (!blog) return;
  if (syncUrl) setQueryParam('article', blog.id);
  openBlogModal(blog, {
    onClose: () => {
      if (new URLSearchParams(window.location.search).get('article') === blog.id) {
        setQueryParam('article', null);
      }
    },
  });
}

function openDeepLinkedItem() {
  const params = new URLSearchParams(window.location.search);
  const bookId = params.get('book');
  if (bookId) {
    const book = state.books.find((item) => item.id === bookId);
    if (book) showBookModal(book, { syncUrl: false });
    return;
  }
  const articleId = params.get('article');
  if (articleId) {
    const blog = state.blogs.find((item) => item.id === articleId);
    if (blog) showBlogModal(blog, { syncUrl: false });
  }
}

function navigate(path, { replace = false, skipScrollTop = false } = {}) {
  const targetPath = normalizePath(path);
  state.path = targetPath;
  if (replace) {
    window.history.replaceState({}, '', publicPath(targetPath));
  } else if (window.location.pathname !== publicPath(targetPath) || window.location.search) {
    window.history.pushState({}, '', publicPath(targetPath));
  }
  renderRouteView({ skipScrollTop });
}

function renderApiErrorState() {
  return `
    <div class="view-enter">
      <section class="section-block">
        <div class="container">
          <div class="empty-state not-found-card">
            <i class="fas fa-plug-circle-exclamation"></i>
            <h1>Unable to load catalog</h1>
            <p>We could not connect to the V'Books API right now. Ensure the backend server is running and try again.</p>
            <button type="button" class="btn spaced-top-md" id="retry-load-btn">
              <i class="fas fa-rotate-right"></i> Retry
            </button>
          </div>
        </div>
      </section>
    </div>
  `;
}

function bindPageEvents() {
  const main = document.getElementById('app-main');
  if (!main) return;

  main.querySelector('#retry-load-btn')?.addEventListener('click', loadCatalogData);

  main.querySelectorAll('[data-category]').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.activeCategory = chip.getAttribute('data-category') || 'All';
      renderRouteView({ skipScrollTop: true });
    });
  });

  main.querySelector('#sort-books')?.addEventListener('change', (event) => {
    state.sortBy = event.target.value;
    renderRouteView({ skipScrollTop: true });
  });

  main.querySelector('[data-reset-filters]')?.addEventListener('click', () => {
    state.activeCategory = 'All';
    state.searchQuery = '';
    const input = document.getElementById('global-search-input');
    if (input) input.value = '';
    renderRouteView({ skipScrollTop: true });
  });

  main.querySelector('#newsletter-form')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const email = form.email.value.trim();
    try {
      const result = await subscribeNewsletter(email);
      showToast(result.message || 'Subscribed to updates!');
      form.reset();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  main.querySelector('#guide-start-tour-btn')?.addEventListener('click', () => tour.start(0));
  main.querySelector('#settings-replay-tour')?.addEventListener('click', () => tour.start(0));
  main.querySelector('#settings-toggle-theme')?.addEventListener('click', toggleTheme);
  main.querySelector('#settings-sign-in')?.addEventListener('click', () => openAccountDialog());
  main.querySelector('#settings-sign-out')?.addEventListener('click', () => {
    state.user = null;
    saveUser(null);
    updateAccountButton();
    showToast('Signed out.');
    renderRouteView({ skipScrollTop: true });
  });
  main.querySelector('#settings-reset-data')?.addEventListener('click', () => {
    state.cart = [];
    state.bookmarks = [];
    saveCart([]);
    saveBookmarks([]);
    updateCartBadge();
    resetTourCompletion();
    showToast('Saved cart, bookmarks, and tour progress reset.');
    renderRouteView({ skipScrollTop: true });
  });
}

function renderRouteView({ skipScrollTop = false } = {}) {
  const main = document.getElementById('app-main');
  if (!main) return;

  if (typeof state.cleanupPage === 'function') {
    state.cleanupPage();
    state.cleanupPage = null;
  }

  const known = isKnownRoute(state.path);
  document.title = known ? ROUTE_TITLES[state.path] : "Page Not Found — V'Books";
  updateActiveNav(known ? state.path : '');

  if (state.apiError && !['/', '/guide', '/settings'].includes(state.path) && known) {
    main.innerHTML = renderApiErrorState();
  } else if (!known) {
    main.innerHTML = renderNotFoundPage({ pathname: state.path });
  } else if (state.path === '/categories') {
    main.innerHTML = state.apiError
      ? renderApiErrorState()
      : renderCategoriesPage({
          books: state.books,
          activeCategory: state.activeCategory,
          searchQuery: state.searchQuery,
          sortBy: state.sortBy,
          bookmarks: state.bookmarks,
        });
  } else if (state.path === '/arrivals') {
    main.innerHTML = renderArrivalsPage({ books: state.books });
  } else if (state.path === '/reviews') {
    main.innerHTML = renderReviewsPage({ reviews: state.reviews });
  } else if (state.path === '/blogs') {
    main.innerHTML = renderBlogsPage({ blogs: state.blogs });
  } else if (state.path === '/guide') {
    main.innerHTML = renderGuidePage();
  } else if (state.path === '/settings') {
    main.innerHTML = renderSettingsPage({
      theme: state.theme,
      user: state.user,
      tourCompleted: isTourCompleted(),
      bookmarkCount: state.bookmarks.length,
    });
  } else if (state.apiError) {
    main.innerHTML = renderApiErrorState();
  } else {
    main.innerHTML = renderHomePage({ books: state.books, bookmarks: state.bookmarks });
    state.cleanupPage = mountHomePage();
  }

  bindPageEvents();

  if (!skipScrollTop) {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
}

function openAccountDialog() {
  openLoginModal({
    user: state.user,
    onLogin: async (email, password) => {
      try {
        const result = await loginUser(email, password);
        state.user = result.user;
        saveUser(result.user);
        updateAccountButton();
        showToast(result.message || 'Signed in successfully.');
        if (state.path === '/settings') renderRouteView({ skipScrollTop: true });
        return true;
      } catch (err) {
        showToast(err.message, 'error');
        return false;
      }
    },
    onLogout: () => {
      state.user = null;
      saveUser(null);
      updateAccountButton();
      showToast('Signed out.');
      if (state.path === '/settings') renderRouteView({ skipScrollTop: true });
    },
  });
}

function openPalette() {
  openCommandPalette({
    actions: [
      { label: 'Start Spotlight Tour', hint: 'Walkthrough', icon: 'fa-route', run: () => tour.start(0) },
      { label: 'Go to Home', hint: '/', icon: 'fa-home', run: () => navigate('/') },
      { label: 'Go to Categories', hint: '/categories', icon: 'fa-list', run: () => navigate('/categories') },
      {
        label: 'View Saved Bookmarks',
        hint: `${state.bookmarks.length} saved`,
        icon: 'fa-bookmark',
        run: () => {
          state.activeCategory = 'Saved';
          navigate('/categories');
        },
      },
      { label: 'Go to New Arrivals', hint: '/arrivals', icon: 'fa-tags', run: () => navigate('/arrivals') },
      { label: 'Go to Reviews', hint: '/reviews', icon: 'fa-comments', run: () => navigate('/reviews') },
      { label: 'Go to Blogs', hint: '/blogs', icon: 'fa-blog', run: () => navigate('/blogs') },
      { label: 'Go to Help & Guide', hint: '/guide', icon: 'fa-circle-question', run: () => navigate('/guide') },
      { label: 'Go to Settings', hint: '/settings', icon: 'fa-sliders', run: () => navigate('/settings') },
      {
        label: `Switch to ${state.theme === 'dark' ? 'Light' : 'Dark'} Theme`,
        hint: 'Appearance',
        icon: state.theme === 'dark' ? 'fa-sun' : 'fa-moon',
        run: toggleTheme,
      },
      {
        label: 'Open Cart',
        hint: `${state.cart.reduce((s, i) => s + i.qty, 0)} items`,
        icon: 'fa-shopping-cart',
        run: openCartDialog,
      },
    ],
  });
}

function renderShell() {
  const app = document.getElementById('app');
  app.innerHTML = `
    ${renderHeader({
      searchQuery: state.searchQuery,
      cartCount: state.cart.reduce((s, i) => s + i.qty, 0),
      theme: state.theme,
      user: state.user,
    })}
    <main class="app-main" id="app-main" tabindex="-1"></main>
    ${renderMobileNav()}
    ${renderFooter(state.profile)}
  `;
}

function wireGlobalEvents() {
  document.addEventListener('click', (event) => {
    const navLink = event.target.closest('[data-nav]');
    if (navLink) {
      event.preventDefault();
      document.getElementById('header-search-form')?.classList.remove('active');
      navigate(navLink.getAttribute('data-nav'));
      return;
    }

    const bookmarkTrigger = event.target.closest('[data-toggle-bookmark]');
    if (bookmarkTrigger) {
      toggleBookmark(bookmarkTrigger.getAttribute('data-toggle-bookmark'));
      return;
    }

    const bookTrigger = event.target.closest('[data-open-book]');
    if (bookTrigger) {
      const book = state.books.find((item) => item.id === bookTrigger.getAttribute('data-open-book'));
      showBookModal(book);
      return;
    }

    const cartTrigger = event.target.closest('[data-add-cart]');
    if (cartTrigger) {
      addToCart(cartTrigger.getAttribute('data-add-cart'));
      return;
    }

    const blogTrigger = event.target.closest('[data-open-blog]');
    if (blogTrigger) {
      const blog = state.blogs.find((item) => item.id === blogTrigger.getAttribute('data-open-blog'));
      showBlogModal(blog);
    }
  });

  document.addEventListener('keydown', (event) => {
    const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName || '');
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      openPalette();
      return;
    }
    if (event.key === '/' && !isTyping) {
      event.preventDefault();
      const form = document.getElementById('header-search-form');
      form?.classList.add('active');
      document.getElementById('global-search-input')?.focus();
    }
    if (event.key === 'Enter' && event.target?.matches?.('.arrival-card[data-open-book]')) {
      const book = state.books.find((item) => item.id === event.target.getAttribute('data-open-book'));
      showBookModal(book);
    }
  });

  const searchInput = document.getElementById('global-search-input');
  searchInput?.addEventListener('input', () => {
    if (searchDebounce) clearTimeout(searchDebounce);
    searchDebounce = window.setTimeout(() => {
      state.searchQuery = searchInput.value || '';
      if (state.path === '/categories') {
        renderRouteView({ skipScrollTop: true });
      }
    }, 180);
  });

  document.getElementById('header-search-form')?.addEventListener('submit', (event) => {
    event.preventDefault();
    state.searchQuery = searchInput?.value || '';
    state.activeCategory = 'All';
    document.getElementById('header-search-form')?.classList.remove('active');
    navigate('/categories');
  });

  document.getElementById('search-toggle-btn')?.addEventListener('click', () => {
    const form = document.getElementById('header-search-form');
    form?.classList.toggle('active');
    if (form?.classList.contains('active')) {
      document.getElementById('global-search-input')?.focus();
    }
  });

  document.getElementById('palette-btn')?.addEventListener('click', openPalette);
  document.getElementById('mobile-more-btn')?.addEventListener('click', openPalette);
  document.getElementById('tour-btn')?.addEventListener('click', () => tour.start(0));
  document.getElementById('theme-toggle-btn')?.addEventListener('click', toggleTheme);
  document.getElementById('cart-btn')?.addEventListener('click', openCartDialog);
  document.getElementById('login-btn')?.addEventListener('click', openAccountDialog);

  window.addEventListener('popstate', () => {
    state.path = normalizePath(window.location.pathname);
    renderRouteView({ skipScrollTop: false });
    openDeepLinkedItem();
  });
}

async function loadCatalogData() {
  try {
    const [profile, books, reviews, blogs] = await Promise.all([
      fetchProfile(),
      fetchBooks(),
      fetchReviews(),
      fetchBlogs(),
    ]);
    state.apiError = null;
    state.profile = profile;
    state.books = books;
    state.reviews = reviews;
    state.blogs = blogs;

    const existingFooter = document.getElementById('site-footer');
    if (existingFooter) {
      existingFooter.outerHTML = renderFooter(profile);
    }
  } catch (err) {
    state.apiError = err.message || 'API unreachable';
    showToast('Could not reach the backend API. Start the backend server.', 'error');
  }

  renderRouteView({ skipScrollTop: true });
  openDeepLinkedItem();
}

async function bootstrap() {
  renderShell();
  wireGlobalEvents();

  tour = createSpotlightTour({
    navigate,
    getCurrentPath: () => state.path,
  });

  await loadCatalogData();
  if (!window.location.search && !state.apiError && isKnownRoute(state.path)) {
    tour.maybeAutoLaunch();
  }
}

bootstrap();
