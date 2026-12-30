import catalog from '../../../backend/data/catalog.json';

const DEFAULT_PROFILE = catalog.profile;

function withBasePath(items) {
  return items.map((item) => ({
    ...item,
    ...(item.image ? {
      image: item.image.startsWith('http')
        ? item.image
        : `${import.meta.env.BASE_URL}${item.image.replace(/^\\/+/, '')}`,
    } : {}),
  }));
}

async function requestItems(endpoint, key, fallback) {
  try {
    const res = await fetch(`/api/${endpoint}`);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.items)) return withBasePath(data.items);
    }
  } catch {
    // GitHub Pages is static, so use the bundled catalog below.
  }
  return withBasePath(fallback);
}

export async function fetchProfile() {
  try {
    const res = await fetch('/api/profile');
    if (res.ok) return await res.json();
  } catch {
    // Static profile fallback below.
  }
  return DEFAULT_PROFILE;
}

export function fetchBooks() {
  return requestItems('books', 'books', catalog.books);
}

export function fetchReviews() {
  return requestItems('reviews', 'reviews', catalog.reviews);
}

export function fetchBlogs() {
  return requestItems('blogs', 'blogs', catalog.blogs);
}

export async function subscribeNewsletter(email) {
  const res = await fetch('/api/newsletter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Newsletter signup needs the V’Books API server.');
  }
  return data;
}

export async function loginUser(email, password) {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Sign-in needs the V’Books API server.');
  }
  return data;
}
