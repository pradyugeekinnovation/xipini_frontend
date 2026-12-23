# Xipini storefront

Start the MySQL-backed Express API using the [backend setup guide](../backend/README.md). In this directory run `npm ci` and `npm run dev`. The development proxy sends /api to localhost on port 4000. See .env.example. Never put provider or database secrets into Vite variables.

| Workspace | Sign in | Features |
|---|---|---|
| Customer | /login | Profile, addresses, wishlist, orders, design requests, consultations, support and notifications |
| Designer | /designer/login | Studio, catalog, inventory, assigned requests, orders, settlement requests and support |
| Admin | /admin/login | Designer approval, product publishing, orders, coupon and pricing rules, customer directory, support, reviews and homepage publishing |

Use registered accounts. The backend admin creation script provisions an administrator. Sample designs are for browsing until the first real publication. Only real products and approved custom studio designs can be ordered.

## Testing and release

Run `npm test` and `npm run build` here. From backend run `npm run test:integration` and `npm run test:designer` with MySQL and Chrome available. The browser suite serves the built dist files and creates disposable accounts. Tests stub provider requests or leave integrations disabled.

Serve dist with a fallback to index.html for client routes and proxy /api to the backend on the same HTTPS origin. Review the backend deployment checklist before enabling live payments, courier booking or real customer data.
