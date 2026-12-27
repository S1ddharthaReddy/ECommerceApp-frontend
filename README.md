# ECommerceApp frontend

React, TypeScript, Vite and Tailwind client for the ECommerceApp ASP.NET Core API.

## Run
1. Start the API with the HTTP profile: `dotnet run --launch-profile http` (port 5027).
2. Here:
```bash
cp .env.example .env
npm install
npm run dev        # http://localhost:5173
```
The dev server proxies `/api` to the API, so no backend changes are needed.
The `https` profile redirects to port 7074, which breaks the proxy; use `http`.

## Admin access
Registration only grants the `Customer` role. To make an admin, add a role row, then sign in again:
```sql
INSERT INTO UserRoles (CustomerId, RoleId) VALUES (<your customer id>, 1);
```

## Deploying
The proxy exists only in `dev` and `preview`. In production, serve `/api` from the same origin
through a reverse proxy, or set `VITE_API_URL` at build time and add CORS to the API.

## Limits that come from the API
- Product browsing needs sign-in.
- Customers cannot list cancellations or refunds. Cancellation IDs are remembered per browser;
  refunds are looked up by ID.
- Admins have no customer list or payment list (lookup by ID), and cannot edit or delete feedback.
- Catalogue search, sort, filters and pagination run in the browser.
- Payments are simulated by the backend; the UI shows whatever status it returns.
