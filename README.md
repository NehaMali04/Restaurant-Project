# Restaurant Analytics Dashboard

Full-stack analytics dashboard — Laravel API + Next.js frontend.

## Project Structure

```
restaurant-analytics/
├── backend/     Laravel 10 API (PHP 8.1+)
└── frontend/    Next.js 14 (React + Tailwind + Recharts)
```

---

## Backend Setup (Laravel)

### Requirements
- PHP 8.1+
- Composer
- (Optional) Redis for production caching — file cache works out of the box

```bash
cd restaurant-analytics/backend

# Install dependencies
composer install

# Copy env
cp .env.example .env

# Generate app key
php artisan key:generate

# Start dev server
php artisan serve
# → http://localhost:8000
```

The JSON data files are already in `storage/data/`. No database needed.

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/restaurants` | List restaurants (search, filter, sort, paginate) |
| GET | `/api/v1/restaurants/{id}` | Single restaurant |
| GET | `/api/v1/restaurants/{id}/analytics` | Daily trends for a restaurant |
| GET | `/api/v1/orders` | List orders with filters |
| GET | `/api/v1/analytics/top-restaurants` | Top 3 by revenue |

#### Common Query Params
- `date_from`, `date_to` — date range (YYYY-MM-DD)
- `amount_min`, `amount_max` — order amount range
- `hour_min`, `hour_max` — hour of day range (0–23)
- `search` — text search (restaurants only)
- `cuisine` — filter by cuisine
- `sort_by`, `sort_dir` — sorting
- `page`, `per_page` — pagination

---

## Frontend Setup (Next.js)

### Requirements
- Node.js 18+

```bash
cd restaurant-analytics/frontend

# Install dependencies
npm install

# Copy env
cp .env.local.example .env.local

# Start dev server
npm run dev
# → http://localhost:3000
```

---

## Features

- Restaurant list with search, sort, filter, and pagination
- Per-restaurant analytics page with date range + amount/hour filters
  - Daily order count (bar chart)
  - Daily revenue (line chart)
  - Average order value (line chart)
  - Peak order hour per day (bar chart)
  - Daily breakdown table
- Top 3 restaurants by revenue widget with filters
- All data cached server-side (1hr TTL for static data, 5min for aggregations)

---

## Performance Notes

- JSON data loaded once and cached in Laravel's file cache (configurable to Redis)
- All aggregations done in-memory on filtered datasets — no N+1 queries
- Next.js uses `revalidate: 60` for ISR-style caching on API calls
- Pagination on all list endpoints to handle larger datasets
