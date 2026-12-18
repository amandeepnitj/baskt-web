# Baskt — Web Frontend

React frontend for **Baskt**, a hyperlocal grocery discovery platform.

- **Backend repo:** [amandeepnitj/Baskt](https://github.com/amandeepnitj/Baskt) — Java 21 / Spring Boot 4 / PostgreSQL + PostGIS / Redis / RabbitMQ
- **Stack:** React 18, Vite, React Router

## What it does

| Role | Screen | Calls |
|---|---|---|
| Customer | `/login` | `POST /api/auth/login`, `POST /api/auth/register` |
| Customer | `/search` | `GET /api/search`, `GET /api/stores/{id}/whatsapp-link` |
| Customer | `/stores/:id` | `GET /api/stores/{id}`, `GET /api/stores/{id}/inventory`, `POST /api/inquiries` |
| Store owner | `/owner` | `GET /api/stores/mine`, `POST /api/stores` |
| Store owner | `/owner/stores/:id` | `GET /api/stores/{id}/inventory`, `PUT /api/stores/{id}/inventory/{productId}`, `POST /api/stores/{id}/inventory/upload` |
| Store owner | `/owner/inquiries` | `GET /api/inquiries/mine` |
| Admin | `/admin/products` | `GET /api/products`, `POST /api/products` |
| Admin | `/admin/stores` | `GET /api/admin/stores`, `PATCH /api/admin/stores/{id}/verify` |

JWT from `/api/auth/login` is stored in `localStorage` and attached to every request as `Authorization: Bearer <token>`. The UI routes by the JWT `role` claim: `CUSTOMER` → `/search`, `STORE_OWNER` → `/owner`, `ADMIN` → `/admin/products`.

## Run locally

Prerequisites: the backend running on `http://localhost:8080` (see the backend repo README).

```bash
npm install
cp .env.example .env        # Windows: copy .env.example .env
npm run dev
