import { Router } from 'express';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const catalogPath = path.resolve(__dirname, '..', 'data', 'catalog.json');

const router = Router();
const subscribers = new Set();
let cachedCatalog = null;

function createRateLimiter({ windowMs = 60_000, max = 10 } = {}) {
  const hits = new Map();
  return (req, res, next) => {
    const key = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    const record = hits.get(key);
    if (!record || now >= record.resetAt) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    record.count += 1;
    if (record.count > max) {
      const retryAfterSec = Math.max(1, Math.ceil((record.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        error: 'Too many requests. Please wait a moment and try again.',
      });
    }
    return next();
  };
}

const newsletterLimiter = createRateLimiter({ windowMs: 60_000, max: 10 });
const loginLimiter = createRateLimiter({ windowMs: 60_000, max: 10 });

async function getCatalog() {
  if (!cachedCatalog) {
    const raw = await readFile(catalogPath, 'utf-8');
    cachedCatalog = JSON.parse(raw);
  }
  return cachedCatalog;
}

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'vbooks-api', timestamp: new Date().toISOString() });
});

router.get('/profile', async (_req, res, next) => {
  try {
    const { profile } = await getCatalog();
    res.json(profile);
  } catch (err) {
    next(err);
  }
});

router.get('/books', async (req, res, next) => {
  try {
    const { books } = await getCatalog();
    const { q = '', category = '', featured, arrival, deal } = req.query;
    const query = String(q).trim().toLowerCase();
    const cat = String(category).trim().toLowerCase();

    const filtered = books.filter((book) => {
      if (featured === 'true' && !book.featured) return false;
      if (arrival === 'true' && !book.arrival) return false;
      if (deal === 'true' && !book.deal) return false;
      if (cat && cat !== 'all' && book.category.toLowerCase() !== cat) return false;
      if (query) {
        const haystack = `${book.title} ${book.author} ${book.category} ${book.summary}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    res.json({ count: filtered.length, items: filtered });
  } catch (err) {
    next(err);
  }
});

router.get('/books/:id', async (req, res, next) => {
  try {
    const { books } = await getCatalog();
    const book = books.find((item) => item.id === req.params.id);
    if (!book) {
      return res.status(404).json({ error: 'Book not found' });
    }
    return res.json(book);
  } catch (err) {
    return next(err);
  }
});

router.get('/reviews', async (_req, res, next) => {
  try {
    const { reviews } = await getCatalog();
    res.json({ count: reviews.length, items: reviews });
  } catch (err) {
    next(err);
  }
});

router.get('/blogs', async (_req, res, next) => {
  try {
    const { blogs } = await getCatalog();
    res.json({ count: blogs.length, items: blogs });
  } catch (err) {
    next(err);
  }
});

router.get('/blogs/:id', async (req, res, next) => {
  try {
    const { blogs } = await getCatalog();
    const blog = blogs.find((item) => item.id === req.params.id);
    if (!blog) {
      return res.status(404).json({ error: 'Article not found' });
    }
    return res.json(blog);
  } catch (err) {
    return next(err);
  }
});

router.post('/newsletter', newsletterLimiter, (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!validEmail) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }
  const alreadySubscribed = subscribers.has(email);
  subscribers.add(email);
  return res.status(alreadySubscribed ? 200 : 201).json({
    message: alreadySubscribed
      ? 'You are already subscribed to V\'Books updates!'
      : 'Subscribed! Weekly book picks will land in your inbox.',
    email,
  });
});

router.post('/auth/login', loginLimiter, (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Enter a valid email address.' });
  }
  if (password.length < 4) {
    return res.status(400).json({ error: 'Password must be at least 4 characters.' });
  }
  const name = email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  return res.json({
    message: `Welcome back, ${name}!`,
    user: { name, email },
  });
});

export default router;
