import { escapeHtml, formatPrice, renderStars } from '../utils/helpers.js';

let activeBackdrop = null;
let onKeyHandler = null;
let onCloseCallback = null;
let lastFocusedEl = null;

export function closeModal() {
  if (!activeBackdrop) return;
  const el = activeBackdrop;
  const closeCb = onCloseCallback;
  const restoreEl = lastFocusedEl;
  activeBackdrop = null;
  onCloseCallback = null;
  lastFocusedEl = null;
  if (onKeyHandler) {
    document.removeEventListener('keydown', onKeyHandler);
    onKeyHandler = null;
  }
  el.classList.remove('open');
  window.setTimeout(() => el.remove(), 180);
  closeCb?.();
  if (restoreEl && typeof restoreEl.focus === 'function' && document.contains(restoreEl)) {
    restoreEl.focus({ preventScroll: true });
  }
}

function openModal({ title, bodyHtml, wide = false, onMount, onClose }) {
  closeModal();
  lastFocusedEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  onCloseCallback = typeof onClose === 'function' ? onClose : null;

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', title);

  backdrop.innerHTML = `
    <div class="modal-panel ${wide ? 'wide' : ''}">
      <div class="modal-header">
        <h3>${escapeHtml(title)}</h3>
        <button type="button" class="modal-close" aria-label="Close dialog">
          <i class="fas fa-times"></i>
        </button>
      </div>
      <div class="modal-body">${bodyHtml}</div>
    </div>
  `;

  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop || event.target.closest('.modal-close')) {
      closeModal();
    }
  });

  onKeyHandler = (event) => {
    if (event.key === 'Escape') closeModal();
  };
  document.addEventListener('keydown', onKeyHandler);

  document.body.appendChild(backdrop);
  activeBackdrop = backdrop;

  requestAnimationFrame(() => {
    backdrop.classList.add('open');
    onMount?.(backdrop);
    if (!backdrop.querySelector(':focus')) {
      backdrop.querySelector('.modal-close')?.focus({ preventScroll: true });
    }
  });
}

export function openBookPreviewModal(book, { onAddCart, isBookmarked = false, onToggleBookmark, onClose } = {}) {
  openModal({
    title: book.title,
    wide: true,
    onClose,
    bodyHtml: `
      <div class="reader-layout">
        <img src="${escapeHtml(book.image)}" alt="${escapeHtml(book.title)}" />
        <div>
          <span class="badge">${escapeHtml(book.category)}</span>
          <p class="book-author spaced-top-sm">
            By <strong>${escapeHtml(book.author)}</strong> · ${book.pages} pages · ${book.year}
          </p>
          <div class="spaced-top-sm">${renderStars(book.rating)}</div>
          <p class="spaced-top-sm">${escapeHtml(book.summary)}</p>
          <blockquote class="reader-excerpt">"${escapeHtml(book.excerpt)}"</blockquote>
          <div class="book-price-row spaced-top-md">
            <span class="book-price">${formatPrice(book.price)}</span>
            <span class="book-price-old">${formatPrice(book.originalPrice)}</span>
          </div>
          <div class="hero-cta-row spaced-top-md">
            <button type="button" class="btn" id="modal-add-cart">
              <i class="fas fa-cart-plus"></i> Add to Cart
            </button>
            <button
              type="button"
              class="btn btn-outline ${isBookmarked ? 'is-saved' : ''}"
              id="modal-bookmark-btn"
              aria-pressed="${isBookmarked}"
            >
              <i class="${isBookmarked ? 'fas' : 'far'} fa-bookmark"></i>
              <span>${isBookmarked ? 'Saved' : 'Bookmark'}</span>
            </button>
          </div>
        </div>
      </div>
    `,
    onMount: (root) => {
      root.querySelector('#modal-add-cart')?.addEventListener('click', () => {
        onAddCart?.(book);
      });
      const bookmarkBtn = root.querySelector('#modal-bookmark-btn');
      bookmarkBtn?.addEventListener('click', () => {
        const saved = onToggleBookmark?.(book.id);
        if (typeof saved === 'boolean') {
          bookmarkBtn.classList.toggle('is-saved', saved);
          bookmarkBtn.setAttribute('aria-pressed', String(saved));
          bookmarkBtn.innerHTML = `<i class="${saved ? 'fas' : 'far'} fa-bookmark"></i><span>${saved ? 'Saved' : 'Bookmark'}</span>`;
        }
      });
    },
  });
}

export function openBlogModal(blog, { onClose } = {}) {
  openModal({
    title: blog.title,
    wide: true,
    onClose,
    bodyHtml: `
      <img src="${escapeHtml(blog.image)}" alt="${escapeHtml(blog.title)}" class="blog-reader-img" />
      <div class="blog-meta spaced-bottom-sm">
        <span><i class="fas fa-user-pen"></i> ${escapeHtml(blog.author)}</span>
        <span><i class="far fa-calendar"></i> ${escapeHtml(blog.date)}</span>
        <span><i class="far fa-clock"></i> ${escapeHtml(blog.readTime)}</span>
      </div>
      <div class="blog-reader-body">
        ${(blog.content || []).map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
      </div>
    `,
  });
}

export function openCartModal({ items, onUpdateQty, onRemove, onCheckout }) {
  const total = items.reduce((sum, item) => sum + Number(item.price) * Number(item.qty), 0);

  openModal({
    title: `Your Cart (${items.reduce((s, i) => s + i.qty, 0)})`,
    bodyHtml: items.length
      ? `
        <div class="cart-list">
          ${items
            .map(
              (item) => `
            <div class="cart-item">
              <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" />
              <div class="cart-item-info">
                <strong>${escapeHtml(item.title)}</strong>
                <span class="book-author">${formatPrice(item.price)} each</span>
                <div class="qty-controls" role="group" aria-label="Quantity for ${escapeHtml(item.title)}">
                  <button type="button" class="qty-btn" data-qty-delta="-1" data-qty-id="${escapeHtml(item.id)}" aria-label="Decrease quantity">−</button>
                  <span class="qty-value">${item.qty}</span>
                  <button type="button" class="qty-btn" data-qty-delta="1" data-qty-id="${escapeHtml(item.id)}" aria-label="Increase quantity">+</button>
                </div>
              </div>
              <button type="button" class="btn btn-outline btn-sm" data-remove-cart="${escapeHtml(item.id)}" aria-label="Remove ${escapeHtml(item.title)}">
                <i class="fas fa-trash"></i>
              </button>
            </div>`,
            )
            .join('')}
        </div>
        <div class="cart-total">
          <span>Total</span>
          <span>${formatPrice(total)}</span>
        </div>
        <button type="button" class="btn full-width spaced-top-md" id="cart-checkout-btn">
          Complete Demo Checkout
        </button>
      `
      : `
        <div class="empty-state">
          <i class="fas fa-shopping-bag"></i>
          <h3>Your cart is empty</h3>
          <p>Explore the book collection to add titles to your reading bag.</p>
        </div>
      `,
    onMount: (root) => {
      root.querySelectorAll('[data-qty-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-qty-id');
          const delta = Number(btn.getAttribute('data-qty-delta'));
          onUpdateQty?.(id, delta);
        });
      });
      root.querySelectorAll('[data-remove-cart]').forEach((btn) => {
        btn.addEventListener('click', () => {
          onRemove(btn.getAttribute('data-remove-cart'));
        });
      });
      root.querySelector('#cart-checkout-btn')?.addEventListener('click', () => {
        onCheckout();
        closeModal();
      });
    },
  });
}

export function openLoginModal({ user, onLogin, onLogout }) {
  if (user) {
    openModal({
      title: 'Reader Account',
      bodyHtml: `
        <p>Signed in as <strong>${escapeHtml(user.name)}</strong> (${escapeHtml(user.email)}).</p>
        <div class="hero-cta-row spaced-top-md">
          <a href="/settings" class="btn btn-sm" data-nav="/settings" id="modal-settings-link">Settings</a>
          <button type="button" class="btn btn-outline btn-sm" id="modal-signout-btn">Sign Out</button>
        </div>
      `,
      onMount: (root) => {
        root.querySelector('#modal-settings-link')?.addEventListener('click', () => {
          closeModal();
        });
        root.querySelector('#modal-signout-btn')?.addEventListener('click', () => {
          onLogout();
          closeModal();
        });
      },
    });
    return;
  }

  openModal({
    title: 'Sign In to V\'Books',
    bodyHtml: `
      <form id="login-modal-form">
        <div class="form-field">
          <label for="login-email">Email</label>
          <input id="login-email" type="email" name="email" placeholder="reader@example.com" required />
        </div>
        <div class="form-field">
          <label for="login-password">Password</label>
          <input id="login-password" type="password" name="password" placeholder="At least 4 characters" minlength="4" required />
        </div>
        <p class="book-author spaced-bottom-sm">Demo sign-in validated via the V'Books backend API.</p>
        <button type="submit" class="btn full-width">Sign In</button>
      </form>
    `,
    onMount: (root) => {
      const form = root.querySelector('#login-modal-form');
      form?.addEventListener('submit', async (event) => {
        event.preventDefault();
        const email = form.email.value.trim();
        const password = form.password.value;
        const ok = await onLogin(email, password);
        if (ok) closeModal();
      });
    },
  });
}

export function openCommandPalette({ actions }) {
  openModal({
    title: 'Command Palette',
    bodyHtml: `
      <div class="cmd-input-wrap">
        <i class="fas fa-search"></i>
        <input type="search" id="cmd-search-input" placeholder="Type a page or action..." aria-label="Search commands" />
      </div>
      <div class="cmd-list" id="cmd-results"></div>
    `,
    onMount: (root) => {
      const input = root.querySelector('#cmd-search-input');
      const listEl = root.querySelector('#cmd-results');

      const renderList = (query = '') => {
        const q = query.trim().toLowerCase();
        const filtered = actions.filter((action) =>
          `${action.label} ${action.hint || ''}`.toLowerCase().includes(q),
        );
        listEl.innerHTML = filtered.length
          ? filtered
              .map(
                (action, idx) => `
              <button type="button" class="cmd-item" data-cmd-idx="${idx}">
                <span class="cmd-item-left">
                  <i class="fas ${action.icon}"></i>
                  <span>${escapeHtml(action.label)}</span>
                </span>
                <span class="cmd-item-hint">${escapeHtml(action.hint || '')}</span>
              </button>`,
              )
              .join('')
          : `<p class="book-author empty-cmd">No matching commands found.</p>`;

        listEl.querySelectorAll('[data-cmd-idx]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const action = filtered[Number(btn.getAttribute('data-cmd-idx'))];
            closeModal();
            action?.run();
          });
        });
      };

      renderList();
      input?.addEventListener('input', () => renderList(input.value));
      input?.focus();
    },
  });
}
