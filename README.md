# V'Books

Online book reading platform built with a separated **`frontend/`** and **`backend/`** architecture, dynamic client-side routing, an interactive Spotlight Tour, dark/light themes, bookmarks, cart quantity controls, a fixed bottom footer with a GitHub profile hover preview card, and a hardened minified production build.

## Project Structure

```text
V_books/
├── backend/
│   ├── data/catalog.json        # Books, reviews, blogs, and creator profile data
│   ├── routes/api.js            # REST API endpoints with in-memory rate limiting
│   ├── tests/api.test.js        # Automated Node test suite (API, CSP, security)
│   ├── server.js                # Hardened Express server + SPA route fallback
│   └── package.json
├── frontend/
│   ├── public/
│   │   ├── assets/images/       # Optimized WebP book covers & active images
│   │   ├── favicon.svg
│   │   └── robots.txt
│   ├── src/
│   │   ├── components/          # layout.js, modals.js, spotlightTour.js
│   │   ├── data/api.js          # API client layer
│   │   ├── pages/               # Home, Categories, Arrivals, Reviews, Blogs, Guide, Settings, 404
│   │   ├── styles/              # base.css, layout.css, pages.css, components.css, tour.css
│   │   ├── utils/helpers.js     # Theme, bookmarks, cart, toast, formatting helpers
│   │   └── main.js              # History API router & app bootstrap
│   ├── index.html
│   ├── vite.config.js           # Terser minification, hashed bundles, sourcemap disabled
│   └── package.json
├── screenshots/                 # Updated screenshots of all pages & responsive views
└── package.json
```

## Dynamic Routes

- `/` — Home (hero book slider, perks, featured picks, deal of the day, newsletter, Spotlight Tour)
- `/categories` — Filterable & sortable book collection with bookmarks (`Saved` chip) & `?book=<id>` deep-links
- `/arrivals` — New arrivals with instant reading previews
- `/reviews` — Community reader reviews
- `/blogs` — Editorial blogs with article reader modal & `?article=<id>` deep-links
- `/guide` — Help, keyboard shortcuts, and manual Spotlight Tour replay
- `/settings` — Theme switcher, tour replay, account session, and data reset
- `*` — Dedicated 404 Not Found view

## Screenshots

### Home Page & Interactive Spotlight Tour (`/`)
![Home Page with Spotlight Tour](./screenshots/home.png)

### Categories / Book Collection (`/categories`)
![Categories Page](./screenshots/categories.png)

### New Arrivals (`/arrivals`)
![New Arrivals Page](./screenshots/arrivals.png)

### Reader Reviews (`/reviews`)
![Reader Reviews Page](./screenshots/reviews.png)

### Editorial Blogs (`/blogs`)
![Blogs Page](./screenshots/blogs.png)

### Help & Guide (`/guide`)
![Help and Guide Page](./screenshots/guide.png)

### Settings (`/settings`)
![Settings Page](./screenshots/settings.png)

### Responsive Tablet View (`768px`)
![Tablet View](./screenshots/tablet-view.png)

### Responsive Mobile View (`500px` breakpoint)
![Mobile View](./screenshots/mobile-view.png)

## Quick Start

```bash
# Install backend and frontend dependencies
npm run install:all

# Build hardened production bundle (frontend/dist)
npm run build

# Run automated backend & security test suite
npm test

# Start production server serving API + SPA at http://127.0.0.1:3000
npm start
```

### Development Mode

```bash
npm run dev:backend
npm run dev:frontend
```

## Production Security

- Source maps are disabled (`sourcemap: false`).
- Scripts and styles are bundled, minified, and mangled with **Terser** (`drop_console`, `drop_debugger`, comments stripped, top-level mangling) under opaque hashed filenames.
- Express enforces a strict **Content-Security-Policy**, disables `X-Powered-By`, sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy`, rate-limits `/api/newsletter` and `/api/auth/login`, and returns `404` for `.map`, `/src/`, `/node_modules/`, and dotfile requests.
