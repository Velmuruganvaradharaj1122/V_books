const TOUR_STORAGE_KEY = 'vbooks_tour_v1';
const RING_PAD = 6;
const VIEWPORT_MARGIN = 12;
const CARD_GAP = 14;

export const TOUR_STEPS = [
  {
    view: '/',
    sel: '.header-1 .logo',
    parent: '.site-header',
    title: 'Welcome to V\'Books',
    text: 'Your organized, multi-page online reading platform with instant client-side navigation and persistent reading preferences.',
  },
  {
    view: '/',
    sel: '.header-1 .search-form',
    fallbackSel: '#search-toggle-btn',
    parent: '.site-header',
    title: 'Instant Book Search',
    text: 'Search any title, author, or genre from the header and jump straight to filtered results across the collection.',
  },
  {
    view: '/',
    sel: '#tour-btn',
    parent: '.site-header',
    title: 'Replay Tour & Quick Menu',
    text: 'Replay this walkthrough anytime from this button, press Ctrl+K for the Command Palette, or switch light/dark themes beside it.',
  },
  {
    view: '/categories',
    sel: '.categories-toolbar',
    parent: '#featured',
    title: 'Filter & Sort Collections',
    text: 'Slice the catalog by Comics, Manga, Romance, Fiction, Thriller, or Fantasy and sort by rating or price.',
  },
  {
    view: '/arrivals',
    sel: '.arrivals-grid .arrival-card',
    parent: '#arrivals',
    title: 'Explore New Arrivals',
    text: 'Tap any freshly added title to open a distraction-free book preview modal and add it directly to your reading bag.',
  },
  {
    view: '/reviews',
    sel: '.reviews-grid',
    parent: '#reviews',
    title: 'Community Reviews',
    text: 'Browse verified ratings and feedback from fellow readers across mobile, tablet, and desktop screens.',
  },
  {
    view: '/blogs',
    sel: '.blogs-grid .blog-card',
    parent: '#blogs',
    title: 'Editorial Reading Blogs',
    text: 'Read practical guides on daily reading habits, manga spotlights, and comfortable digital typography.',
  },
  {
    view: '/guide',
    sel: '#guide-start-tour-btn',
    parent: '#guide',
    title: 'Help, Shortcuts & Replay',
    text: 'Find keyboard shortcuts and relaunch this Spotlight Tour whenever you want. Hover the bottom copyright link to preview the creator card.',
    finishLabel: 'Explore books & finish',
    finishRoute: '/categories',
  },
];

export function isTourCompleted() {
  try {
    return localStorage.getItem(TOUR_STORAGE_KEY) === 'done';
  } catch {
    return false;
  }
}

export function markTourCompleted() {
  try {
    localStorage.setItem(TOUR_STORAGE_KEY, 'done');
  } catch {
    // ignore storage errors
  }
}

export function resetTourCompletion() {
  try {
    localStorage.removeItem(TOUR_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function createSpotlightTour({ navigate, getCurrentPath }) {
  let active = false;
  let stepIndex = 0;
  let layerEl = null;
  let ringEl = null;
  let cardEl = null;
  let settleTimer = null;
  let rafId = null;
  let restoreFocusEl = null;

  function resolveTarget(step) {
    const primary = document.querySelector(step.sel);
    if (primary && isVisible(primary)) return primary;
    if (step.fallbackSel) {
      const fallback = document.querySelector(step.fallbackSel);
      if (fallback && isVisible(fallback)) return fallback;
    }
    if (step.parent) {
      const parent = document.querySelector(step.parent);
      if (parent && isVisible(parent)) return parent;
    }
    return null;
  }

  function isVisible(el) {
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
      return false;
    }
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function getSafeBounds() {
    const header = document.getElementById('site-header');
    const footer = document.getElementById('site-footer');
    const mobileNav = document.getElementById('mobile-bottom-nav');

    const topSafe = header ? header.getBoundingClientRect().bottom + 8 : VIEWPORT_MARGIN;
    let bottomEdge = window.innerHeight;
    if (footer && isVisible(footer)) {
      bottomEdge = Math.min(bottomEdge, footer.getBoundingClientRect().top);
    }
    if (mobileNav && isVisible(mobileNav)) {
      bottomEdge = Math.min(bottomEdge, mobileNav.getBoundingClientRect().top);
    }
    return {
      top: Math.max(VIEWPORT_MARGIN, topSafe),
      bottom: Math.max(VIEWPORT_MARGIN + 120, bottomEdge - 8),
      left: VIEWPORT_MARGIN,
      right: window.innerWidth - VIEWPORT_MARGIN,
    };
  }

  function positionElements() {
    if (!active || !layerEl || !ringEl || !cardEl) return;
    const step = TOUR_STEPS[stepIndex];
    const target = resolveTarget(step);
    const safe = getSafeBounds();
    const cardRect = cardEl.getBoundingClientRect();

    if (!target) {
      ringEl.style.width = '0px';
      ringEl.style.height = '0px';
      ringEl.style.top = `${window.innerHeight / 2}px`;
      ringEl.style.left = `${window.innerWidth / 2}px`;
      const centeredTop = Math.max(safe.top, (safe.top + safe.bottom - cardRect.height) / 2);
      const centeredLeft = Math.max(safe.left, (window.innerWidth - cardRect.width) / 2);
      cardEl.style.top = `${centeredTop}px`;
      cardEl.style.left = `${centeredLeft}px`;
      return;
    }

    const rect = target.getBoundingClientRect();
    const isFixedHeaderTarget = Boolean(target.closest('#site-header'));

    const ringTop = Math.max(
      isFixedHeaderTarget ? 4 : safe.top - 4,
      rect.top - RING_PAD,
    );
    const ringLeft = Math.max(4, rect.left - RING_PAD);
    const ringRight = Math.min(window.innerWidth - 4, rect.right + RING_PAD);
    const ringBottom = Math.min(
      isFixedHeaderTarget ? window.innerHeight - 4 : safe.bottom + 4,
      rect.bottom + RING_PAD,
    );

    ringEl.style.top = `${ringTop}px`;
    ringEl.style.left = `${ringLeft}px`;
    ringEl.style.width = `${Math.max(24, ringRight - ringLeft)}px`;
    ringEl.style.height = `${Math.max(24, ringBottom - ringTop)}px`;

    // Smart card placement: prefer below target (always clearing sticky header), otherwise above, clamped clear of footer
    const minCardTop = isFixedHeaderTarget ? safe.top : safe.top;
    const anchorBottom = isFixedHeaderTarget ? Math.max(ringBottom, safe.top - 8) : ringBottom;
    const spaceBelow = safe.bottom - (anchorBottom + CARD_GAP);
    const spaceAbove = ringTop - CARD_GAP - minCardTop;
    let cardTop;

    if (spaceBelow >= cardRect.height || isFixedHeaderTarget) {
      cardTop = anchorBottom + CARD_GAP;
    } else if (spaceAbove >= cardRect.height) {
      cardTop = ringTop - CARD_GAP - cardRect.height;
    } else if (spaceBelow >= spaceAbove) {
      cardTop = Math.min(safe.bottom - cardRect.height, anchorBottom + CARD_GAP);
    } else {
      cardTop = minCardTop;
    }

    cardTop = Math.max(minCardTop, Math.min(safe.bottom - cardRect.height, cardTop));

    const maxLeft = Math.max(safe.left, safe.right - cardRect.width);
    const cardLeft = Math.max(safe.left, Math.min(maxLeft, ringLeft));

    cardEl.style.top = `${cardTop}px`;
    cardEl.style.left = `${cardLeft}px`;
  }

  function scheduleMeasure() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(() => positionElements());
  }

  function handleKeyDown(event) {
    if (!active) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      stop(true);
    }
  }

  function renderCard() {
    const step = TOUR_STEPS[stepIndex];
    const isFirst = stepIndex === 0;
    const isLast = stepIndex === TOUR_STEPS.length - 1;
    const nextLabel = isLast ? step.finishLabel || 'Finish' : 'Next';

    cardEl.innerHTML = `
      <div class="tour-card-top">
        <span class="tour-step-badge">Step ${stepIndex + 1} of ${TOUR_STEPS.length}</span>
        <button type="button" class="tour-skip-btn" data-tour-action="skip">Skip</button>
      </div>
      <h2 class="tour-title" id="tour-dialog-title">${step.title}</h2>
      <p class="tour-text">${step.text}</p>
      <div class="tour-actions">
        <button type="button" class="tour-btn" data-tour-action="back" ${isFirst ? 'hidden' : ''}>Back</button>
        <button type="button" class="tour-btn primary" data-tour-action="next">${nextLabel}</button>
      </div>
    `;

    cardEl.querySelector('[data-tour-action="skip"]')?.addEventListener('click', () => stop(true));
    cardEl.querySelector('[data-tour-action="back"]')?.addEventListener('click', () => goToStep(stepIndex - 1));
    cardEl.querySelector('[data-tour-action="next"]')?.addEventListener('click', () => {
      if (isLast) {
        const dest = step.finishRoute;
        stop(true);
        if (dest && getCurrentPath() !== dest) navigate(dest);
      } else {
        goToStep(stepIndex + 1);
      }
    });

    cardEl.querySelector('[data-tour-action="next"]')?.focus({ preventScroll: true });
  }

  function goToStep(index) {
    if (!active) return;
    stepIndex = Math.max(0, Math.min(TOUR_STEPS.length - 1, index));
    const step = TOUR_STEPS[stepIndex];

    const routeChanged = getCurrentPath() !== step.view;
    if (routeChanged) {
      navigate(step.view, { skipScrollTop: true });
    }

    renderCard();

    if (settleTimer) clearTimeout(settleTimer);
    const delay = routeChanged ? 160 : 40;
    settleTimer = window.setTimeout(() => {
      const target = resolveTarget(step);
      if (target && !target.closest('#site-header')) {
        target.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
      positionElements();
      window.setTimeout(positionElements, 300);
    }, delay);
  }

  function start(startIndex = 0) {
    if (active) {
      goToStep(startIndex);
      return;
    }
    active = true;
    restoreFocusEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    layerEl = document.createElement('div');
    layerEl.className = 'tour-layer';
    layerEl.innerHTML = `
      <div class="tour-ring" aria-hidden="true"></div>
      <div class="tour-card" role="dialog" aria-modal="false" aria-labelledby="tour-dialog-title"></div>
    `;
    ringEl = layerEl.querySelector('.tour-ring');
    cardEl = layerEl.querySelector('.tour-card');
    document.body.appendChild(layerEl);

    window.addEventListener('resize', scheduleMeasure);
    window.addEventListener('scroll', scheduleMeasure, true);
    document.addEventListener('keydown', handleKeyDown);

    goToStep(startIndex);
  }

  function stop(persist = true) {
    if (!active) return;
    active = false;
    if (persist) markTourCompleted();
    if (settleTimer) clearTimeout(settleTimer);
    if (rafId) cancelAnimationFrame(rafId);

    window.removeEventListener('resize', scheduleMeasure);
    window.removeEventListener('scroll', scheduleMeasure, true);
    document.removeEventListener('keydown', handleKeyDown);

    layerEl?.remove();
    layerEl = null;
    ringEl = null;
    cardEl = null;

    const el = restoreFocusEl;
    restoreFocusEl = null;
    if (el && typeof el.focus === 'function' && document.contains(el)) {
      el.focus({ preventScroll: true });
    }
  }

  return {
    start,
    stop,
    isActive: () => active,
    maybeAutoLaunch() {
      // Only auto-launch once for first-time users on the default Home route (never override deep links)
      const path = getCurrentPath();
      if (path === '/' && !isTourCompleted()) {
        window.setTimeout(() => {
          if (getCurrentPath() === '/' && !isTourCompleted()) {
            start(0);
          }
        }, 420);
      }
    },
  };
}
