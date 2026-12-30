const DEFAULT_PROFILE = {
  name: 'Velmurugan V',
  handle: 'Velmuruganvaradharaj1122',
  url: 'https://github.com/Velmuruganvaradharaj1122',
  linkedin: 'https://www.linkedin.com/in/velmuruganv11/',
  email: 'velmuruganvaradharaj@gmail.com',
  role: 'Software Development Engineer (SDE-1) at Walkaroo International',
  location: 'Coimbatore, Tamil Nadu, India',
  stats: {
    repos: 62,
    followers: 7,
    contributions: 179,
  },
};

export async function fetchProfile() {
  try {
    const res = await fetch('/api/profile');
    if (res.ok) return await res.json();
  } catch {
    // fallback below
  }
  return DEFAULT_PROFILE;
}

export async function fetchBooks() {
  const res = await fetch('/api/books');
  if (!res.ok) throw new Error('Unable to load books.');
  const data = await res.json();
  return data.items || [];
}

export async function fetchReviews() {
  const res = await fetch('/api/reviews');
  if (!res.ok) throw new Error('Unable to load reviews.');
  const data = await res.json();
  return data.items || [];
}

export async function fetchBlogs() {
  const res = await fetch('/api/blogs');
  if (!res.ok) throw new Error('Unable to load blogs.');
  const data = await res.json();
  return data.items || [];
}

export async function subscribeNewsletter(email) {
  const res = await fetch('/api/newsletter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Subscription failed.');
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
    throw new Error(data.error || 'Sign-in failed.');
  }
  return data;
}
