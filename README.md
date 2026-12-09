# Prime Shop · پرایم شاپ

**A premium, fully RTL Persian e-commerce storefront built with React and a Django REST API.**

Product discovery, OTP authentication, a persistent cart, order tracking, and a complete customer dashboard — designed with the spacing, typography, and motion of a high-end retail brand.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Django](https://img.shields.io/badge/Django-6-092E20?logo=django&logoColor=white)](https://www.djangoproject.com)
[![DRF](https://img.shields.io/badge/DRF-REST_API-A30000)](https://www.django-rest-framework.org)

[Live demo](https://p-shop.ir) · [Backend repository](https://github.com/cod-F123/drf_shop) · [Report an issue](https://github.com/cod-F123/React_OnlineShop/issues)

---

## Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [API Documentation](#api-documentation)
- [Available Scripts](#available-scripts)
- [Deployment](#deployment)
- [Integration Notes](#integration-notes)
- [Contributing](#contributing)
- [License](#license)

## Overview

Prime Shop is a Persian-first online store. The frontend in this repository is a single-page application that consumes a Django REST Framework backend (maintained separately in [drf_shop](https://github.com/cod-F123/drf_shop)).

The interface is entirely right-to-left, uses the Vazirmatn typeface, and relies on Tailwind logical properties (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`) so every layout mirrors correctly. Motion is handled with Framer Motion, including scroll reveals, page transitions, card hovers, and toast entrances. All prices are formatted in Persian digits with the «تومان» suffix, and dates are rendered in the Jalali calendar.

The application covers the full customer journey: landing page, catalog browsing with filters and pagination, product details with gallery and reviews, cart and order creation, email or phone OTP login, and a dashboard for orders, addresses, profile, and support tickets.

## Key Features

- **Premium RTL storefront** — glassmorphism navigation, split hero, trust indicators, category showcase, and a responsive featured-products grid.
- **Catalog with real filtering** — server-side search, category and tag filters, a client-side price range filter, sorting by newest/cheapest/most expensive, and paginated results.
- **Rich product pages** — image gallery with thumbnails, discount pricing with strikethrough, stock and low-stock states, specifications, star ratings, and customer comments.
- **Persistent cart** — quantity controls, per-item subtotals, order summary, and checkout that creates an order through the API. The cart survives refreshes via `localStorage`.
- **Two-step OTP authentication** — email or Iranian mobile number, six split OTP inputs with auto-advance and paste support, a 60-second resend timer, and a back-to-identifier action.
- **JWT session handling** — access and refresh tokens stored in `localStorage`, an Axios interceptor that refreshes expired access tokens, and protected dashboard routes.
- **Customer dashboard** — overview statistics, order history with Persian status badges, order details with a visual status stepper, address CRUD, profile editing, and a support center.
- **Support tickets** — create tickets, browse ticket history, and continue the conversation in a chat-style ticket view with message bubbles and a sticky composer.
- **Marketing pages** — brand story, mission and values, statistics, contact form, and contact information cards.
- **Production-minded UX** — skeleton loaders, empty states, accessible forms, reduced-motion support, Persian toast notifications, and a custom 404 page.

## Tech Stack

| Layer | Technology | Used for |
| --- | --- | --- |
| ⚛️ UI | **React 19** | Component architecture and state |
| ⚡ Build | **Vite 8** | Dev server, bundling, environment variables |
| 🎨 Styling | **Tailwind CSS 4** | Utility-first design system via `@tailwindcss/vite` |
| 🎞️ Motion | **Framer Motion 14** | Step transitions, reveals, layout animations |
| 🧭 Routing | **React Router 7** | Nested routes, protected routes, query-string filters |
| 🔌 HTTP | **Axios** | API client with JWT request/response interceptors |
| 🖼️ Icons | **Lucide React** | Consistent icon set |
| 🔤 Type | **Vazirmatn** | Persian typography (Google Fonts + local fallback) |
| 🔎 SEO | **react-helmet-async** | Per-page titles and meta tags |
| 🐍 API | **Django 6 + DRF 3.17** | REST API in the companion repository |
| 🔐 Auth | **SimpleJWT** | Access/refresh tokens |
| 🗄️ Data | **SQLite (default) / PostgreSQL** | Database via `dj-database-url` |
| 📧 Email | **django-anymail + Resend** | OTP and transactional email |
| ☁️ Media | **Cloudinary** (optional) | Product image storage in production |
| 📚 Docs | **drf-yasg** | Swagger and ReDoc schemas |
| 🐳 Deploy | **Docker, Gunicorn, WhiteNoise** | Backend container and static serving |

## Architecture

The frontend is a client-rendered SPA. `App.jsx` composes three context providers — alerts, cart, and authentication — around a `BrowserRouter`. Every page renders inside `AppLayout`, which supplies the sticky navigation, footer, and global toast hub. The home page uses its own landing chrome for a full-bleed hero.

```mermaid
flowchart LR
    U[Browser · RTL Persian UI] --> R[React 19 SPA]
    R -->|Axios + Bearer JWT| A[Django REST API]
    A --> D[(SQLite / PostgreSQL)]
    A --> M[Resend · OTP email]
    A --> C[Cloudinary · media]
    A --> S[Swagger / ReDoc]
```

State is intentionally split by concern:

- `AuthContext` hydrates the signed-in user from `localStorage` and exposes `logout`.
- `CartContext` persists cart items and computes the running total.
- `AlertContext` plus `AlertHub` render a single animated toast that auto-dismisses after 4.5 seconds.

API access goes through one Axios instance in `src/service/api.js`. Requests attach the access token automatically; a `401` triggers a refresh-token call and replays the original request. Domain-specific UI lives in folders such as `components/shop`, `components/dashboard`, `components/product`, and `components/ticket`, while `pages/` handles data fetching and composition.

### Routes

| Path | Page | Access |
| --- | --- | --- |
| `/` | Landing page | Public |
| `/shop` | Product listing and filters | Public |
| `/product/:id` | Product details (the parameter is the product slug) | Public |
| `/cart` | Cart and order summary | Public |
| `/login` | Email or phone OTP login | Public |
| `/about` | Brand story and values | Public |
| `/contact-us` | Contact form and details | Public |
| `/dashboard` | Customer dashboard | Protected |
| `/dashboard/order/:order_id` | Order details | Protected |
| `/dashboard/ticket/:ticket_id` | Ticket conversation | Protected |
| `*` | Custom 404 | Public |

## Project Structure

```text
React_OnlineShop/
├── public/
│   └── Logo.png
├── src/
│   ├── assets/                  # Local font and image assets
│   ├── components/
│   │   ├── about/               # Hero, story, values, stats, CTA
│   │   ├── auth/                # LoginAuthCard, legacy AuthCard
│   │   ├── contact/             # Hero, form, contact information
│   │   ├── dashboard/           # Sidebar, header, overview, orders, support
│   │   ├── landing/             # Nav, hero, trust bar, categories, footer
│   │   ├── order/               # Order items, status stepper, information
│   │   ├── product/             # Gallery, specifications, star rating
│   │   ├── shop/                # Filters, grid, cards, pagination
│   │   ├── ticket/              # Chat header and message composer
│   │   └── ...                  # Shared cart, alert, loading, comment UI
│   ├── context/                 # Alert, Auth, and Cart providers
│   ├── hooks/                   # useAlert, useAuth, useCart
│   ├── lib/                     # Currency, Jalali date, phone helpers
│   ├── pages/                   # Route-level screens
│   ├── service/api.js           # Axios instance and interceptors
│   ├── App.jsx                  # Providers and route table
│   ├── index.css                # Tailwind import, font, design tokens
│   └── main.jsx                 # React root and Helmet provider
├── index.html
├── vite.config.js
├── eslint.config.js
└── package.json
```

The companion backend follows a conventional Django project layout:

```text
drf_shop/
├── core/
│   ├── accounts/                # Custom user, OTP, addresses, JWT
│   ├── shop/                    # Products, categories, comments
│   ├── payment/                 # Orders and order items
│   ├── tickets/                 # Support tickets and replies
│   └── core/settings.py         # Configuration and environment variables
├── docker-compose.yml
├── dockerfile
└── requirements.txt
```

## Getting Started

### Prerequisites

| Requirement | Version |
| --- | --- |
| Node.js | `^20.19.0` or `>=22.12.0` (required by Vite 8) |
| npm | 10+ recommended |
| Python | 3.13 (backend Docker image); 3.10+ per backend docs |
| Git | Any recent version |
| Database | SQLite works out of the box; PostgreSQL for production |

### 1. Frontend

```bash
git clone https://github.com/cod-F123/React_OnlineShop.git
cd React_OnlineShop
npm install
```

Create a `.env` file in the project root (it is gitignored):

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the development server:

```bash
npm run dev
```

Vite serves the app on `http://localhost:5173` and listens on all interfaces (`host: 0.0.0.0` in `vite.config.js`).

### 2. Backend

The API lives in a separate repository. Clone it next to this project:

```bash
git clone https://github.com/cod-F123/drf_shop.git
cd drf_shop
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Create `drf_shop/.env`:

```env
SECRET_KEY=change-me
DEBUG=True
ALLOWED_HOSTS=127.0.0.1,localhost
DATABASE_URL=sqlite:///core/db.sqlite3
CORS_ALLOWED_ORIGINS=http://localhost:5173

# Required: OTP email delivery
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxx
DEFAULT_FROM_EMAIL=no-reply@your-domain.com

# Optional: Cloudinary media storage
USE_CLOUDINARY=False
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Run migrations and start the API:

```bash
python core/manage.py migrate
python core/manage.py createsuperuser   # optional, for /admin/
python core/manage.py runserver
```

The API is available at `http://127.0.0.1:8000`, with interactive documentation at `/swagger/` and `/redoc/`.

### Environment Variables

**Frontend**

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_URL` | No | API origin. Defaults to `http://127.0.0.1:8000`. Vite embeds this value at build time. |

**Backend**

| Variable | Required | Description |
| --- | --- | --- |
| `SECRET_KEY` | Yes (production) | Django secret key. |
| `DEBUG` | No | Defaults to `True`. Set to `False` in production. |
| `ALLOWED_HOSTS` | Yes (production) | Comma-separated hostnames. |
| `DATABASE_URL` | No | Defaults to SQLite at `core/db.sqlite3`. Use a PostgreSQL URL in production. |
| `CORS_ALLOWED_ORIGINS` | Yes | Comma-separated frontend origins, e.g. `http://localhost:5173`. |
| `RESEND_API_KEY` | Yes | Resend API key used by Anymail for OTP email. |
| `DEFAULT_FROM_EMAIL` | Yes | Sender address for transactional email. |
| `USE_CLOUDINARY` | No | Enables Cloudinary storage when `True`. |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Only with Cloudinary | Media storage credentials. |
| `[Insert SMS provider credentials]` | Pending | Phone OTP delivery is not implemented yet (see [Integration notes](#integration-notes)). |

## API Documentation

All endpoints return JSON and are prefixed by the API origin. Authenticated requests send:

```http
Authorization: Bearer <access_token>
```

### Accounts

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/accounts/api/v1/send-verify-code/` | Send an OTP. Body: `{ "email": "..." }` or `{ "phone": "09..." }` |
| `POST` | `/accounts/api/v1/login-otp/` | Verify an OTP. Body: `{ "email" \| "phone", "otp_code": "123456" }` → `{ access, refresh }` |
| `POST` | `/accounts/api/v1/token/refresh/` | Exchange a refresh token for a new access token |
| `GET` / `PUT` | `/accounts/api/v1/user/` | Read or update the current profile |
| `GET` / `POST` | `/accounts/api/v1/address/` | List or create addresses |
| `PUT` / `DELETE` | `/accounts/api/v1/address/{id}/` | Update or delete an address |

### Shop

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/shop/api/v1/product/` | Paginated products. Query: `search`, `tag`, `category__name`, `ordering`, `page` |
| `GET` | `/shop/api/v1/product/{slug}/` | Product details, gallery, specifications, and comments |
| `GET` | `/shop/api/v1/special-suggestion/` | Active special-offer collection |
| `POST` | `/shop/api/v1/comment/create/` | Create a review (authenticated) |

Supported ordering values include `added_at`, `price`, `-price`, and `-discount`. The storefront expects paginated responses shaped as `{ count, next, previous, results }`.

### Orders, Tickets, and Contact

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` / `POST` | `/payment/api/v1/order/` | List orders or create one from cart items |
| `GET` | `/payment/api/v1/order/{order_id}/` | Order details |
| `GET` / `POST` | `/tickets/api/v1/ticket/` | List or create support tickets |
| `GET` | `/tickets/api/v1/ticket/{id}/` | Ticket details and replies |
| `POST` | `/tickets/api/v1/reply-ticket/` | Reply to a ticket |
| `POST` | `/contact/` | Contact form submission (see [Integration notes](#integration-notes)) |

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite with hot module replacement |
| `npm run build` | Create a production bundle in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint across the project |

The frontend does not include an automated test runner. Backend tests use `pytest` and `pytest-django`:

```bash
cd drf_shop/core
pytest -q
```

## Deployment

### Frontend

```bash
npm ci
VITE_API_URL=https://api.your-domain.com npm run build
```

Upload `dist/` to any static host — Vercel, Netlify, Cloudflare Pages, or Nginx. Because routing is client-side, configure a SPA fallback that serves `index.html` for unknown paths. For Nginx:

```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

Set `VITE_API_URL` before building; Vite inlines environment variables at build time. Add the deployed frontend origin to the backend's `CORS_ALLOWED_ORIGINS`. No platform-specific deployment configuration (such as `vercel.json`) is included in this repository — `[Insert deployment config]`.

### Backend

The backend repository ships a `Dockerfile` and `docker-compose.yml`:

```bash
cd drf_shop
docker compose up --build
```

For production, run Gunicorn behind a reverse proxy instead of Django's development server:

```bash
python core/manage.py collectstatic --noinput
python core/manage.py migrate
gunicorn core.wsgi:application --bind 0.0.0.0:8000
```

Set `DEBUG=False`, a strong `SECRET_KEY`, explicit `ALLOWED_HOSTS`, and a managed PostgreSQL `DATABASE_URL`. The settings already enable secure cookies and honor `X-Forwarded-Proto` when `DEBUG` is off. Serve media through Cloudinary or a configured object store. Hosting target: `[Insert backend host]`.

## Integration Notes

These gaps are visible in the current code and should be resolved before a production launch:

- **Phone OTP delivery is a stub.** `OTPService.send_otp` handles email through Resend but its `"phone"` branch is empty, so no SMS is sent. Connect `[Insert SMS provider]` in the backend before exposing phone login.
- **The contact form has no matching backend route.** The frontend posts to `/contact/`, while the companion backend's URL configuration exposes only `accounts`, `shop`, `payment`, and `tickets`. Wire this to `[Insert contact endpoint]`.
- **Pagination shape differs between layers.** The backend's `DefaultPagination` returns `result` plus `links.next` / `links.previous`, while the storefront reads top-level `next` / `previous`. Align one side before relying on page navigation.
- **Checkout stops at order creation.** `POST /payment/api/v1/order/` records the order and the user is redirected to the dashboard; no payment gateway redirect is implemented. Add `[Insert payment gateway]` for online payment.
- **Cart extras are placeholders.** Shipping is a fixed 50,000 Toman constant in the cart UI, and the coupon field currently shows an informational toast.

## Contributing

Contributions are welcome.

1. Fork the repository and create a feature branch: `git checkout -b feature/my-change`.
2. Keep the UI RTL and Persian, and use Tailwind logical properties for spacing and alignment.
3. Run `npm run lint` and `npm run build` before opening a pull request.
4. Describe the user-facing change, the motivation, and any API contract changes in the pull request.

For backend changes, open an issue or pull request in [drf_shop](https://github.com/cod-F123/drf_shop).

## Contributors

- **Mohammad** — [@cod-F123](https://github.com/cod-F123) — frontend and backend

## License

Frontend repository: `[Insert License]` — add a `LICENSE` file to this repository.

Companion backend: [MIT License](https://github.com/cod-F123/drf_shop/blob/main/LICENSE).
